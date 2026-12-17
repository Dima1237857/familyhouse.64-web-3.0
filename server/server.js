const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');
const core = require('../js/core.js');

const ROOT = path.join(__dirname, '..');
const DBF = path.join(__dirname, 'db.json');
const PORT = process.env.PORT || 3000;
const PASS = process.env.ADMIN_PASSWORD || crypto.randomBytes(4).toString('hex');
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TG_CHAT_ID = '1287364075';

if (!process.env.DATABASE_URL) {
  throw new Error('Не задана переменная DATABASE_URL');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

function notifyTelegram(text) {
  if (!TG_TOKEN) {
    console.log('Telegram не настроен: нет TELEGRAM_BOT_TOKEN');
    return;
  }

  fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT_ID, text })
  }).then(r => {
    if (!r.ok) console.error('Ошибка отправки Telegram:', r.status);
  }).catch(e => console.error('Ошибка Telegram:', e.message));
}

function loadOldData() {
  try {
    const old = JSON.parse(fs.readFileSync(DBF, 'utf8'));
    if (old && old.busy && old.bookings) return old;
  } catch (e) {}

  return core.empty();
}

let db;

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_state (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL
    )
  `);

  const result = await pool.query(
    'SELECT data FROM app_state WHERE id = 1'
  );

  if (result.rows.length) {
    db = result.rows[0].data;
    console.log('Данные загружены из PostgreSQL');
  } else {
    db = loadOldData();

    await pool.query(
      `INSERT INTO app_state (id, data)
       VALUES (1, $1::jsonb)
       ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(db)]
    );

    const saved = await pool.query(
      'SELECT data FROM app_state WHERE id = 1'
    );
    db = saved.rows[0].data;
    console.log('Начальные данные сохранены в PostgreSQL');
  }

  if (!db.busy) db.busy = { 1: {}, 2: {} };
  if (!db.busy[1]) db.busy[1] = {};
  if (!db.busy[2]) db.busy[2] = {};
  if (!Array.isArray(db.bookings)) db.bookings = [];
  if (!db.datePrices || typeof db.datePrices !== 'object') db.datePrices = {};
  core.setDatePrices(db.datePrices);

  await save();
}

async function save() {
  await pool.query(
    `INSERT INTO app_state (id, data)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id)
     DO UPDATE SET data = EXCLUDED.data`,
    [JSON.stringify(db)]
  );
}

const clients = new Set();

function busy() {
  return {
    1: Object.keys(db.busy[1]),
    2: Object.keys(db.busy[2]),
    datePrices: db.datePrices || {}
  };
}

function push() {
  const message = `data: ${JSON.stringify(busy())}\n\n`;

  clients.forEach(r => {
    if (!r.destroyed) r.write(message);
  });
}

setInterval(() => {
  clients.forEach(r => {
    if (!r.destroyed) r.write(': ping\n\n');
  });
}, 25000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const send = (res, code, o) => {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8'
  });
  res.end(JSON.stringify(o));
};

const body = req => new Promise((resolve, reject) => {
  let b = '';

  req.on('data', c => {
    b += c;
    if (b.length > 1e5) {
      reject(new Error('Слишком большой запрос'));
      req.destroy();
    }
  });

  req.on('end', () => {
    try {
      resolve(JSON.parse(b || '{}'));
    } catch (e) {
      resolve({});
    }
  });

  req.on('error', reject);
});

const isAdmin = req => {
  const a = Buffer.from(String(req.headers['x-token'] || ''));
  const b = Buffer.from(PASS);

  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

async function handle(req, res) {
  const p = new URL(req.url, 'http://localhost').pathname;

  if (p === '/api/busy') return send(res, 200, busy());

  if (p === '/api/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });

    res.write(`data: ${JSON.stringify(busy())}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (p === '/api/book' && req.method === 'POST') {
    const r = core.add(db, await body(req));
    if (r.error) return send(res, 400, r);

    try {
      await save();
    } catch (e) {
      console.error('Ошибка сохранения заявки:', e);
      return send(res, 500, { error: 'Не удалось сохранить заявку. Попробуйте позже.' });
    }

    notifyTelegram(
      '🏡 Новая заявка на familyhouse.64!\nПроверьте подробности в панели владельца.'
    );

    return send(res, 200, r);
  }

  if (p.startsWith('/api/admin/')) {
    if (!isAdmin(req)) {
      return send(res, 401, { error: 'Неверный пароль.' });
    }

    if (p === '/api/admin/login') {
      return send(res, 200, { ok: true });
    }

    if (p === '/api/admin/data') {
      return send(res, 200, { bookings: db.bookings });
    }

    const b = await body(req);

    if (p === '/api/admin/busy') {
      if (!core.setBusy(db, b.house, b.from, b.to, !!b.on)) {
        return send(res, 400, { error: 'Проверьте даты.' });
      }

      await save();
      push();
      return send(res, 200, { ok: true });
    }

    if (p === '/api/admin/status') {
      const r = core.setStatus(db, b.id, b.status);
      if (r.error) return send(res, 400, r);

      await save();
      push();
      return send(res, 200, r);
    }

    if (p === '/api/admin/price') {
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(b.date || ''))) {
        return send(res, 400, { error: 'Укажите корректную дату.' });
      }
      const price = Number(b.price);
      if (b.price !== null && (!Number.isInteger(price) || price < 1 || price > 10000000)) {
        return send(res, 400, { error: 'Цена должна быть целым числом от 1 до 10 000 000.' });
      }
      if (b.price === null) delete db.datePrices[b.date];
      else db.datePrices[b.date] = price;
      core.setDatePrices(db.datePrices);
      await save();
      push();
      return send(res, 200, { ok: true });
    }

    return send(res, 404, {});
  }

  const f = path.join(
    ROOT,
    p === '/' ? 'index.html' : decodeURIComponent(p)
  );

  if (
    !f.startsWith(ROOT + path.sep) ||
    f.startsWith(path.join(ROOT, 'server'))
  ) {
    res.writeHead(403);
    return res.end();
  }

  fs.readFile(f, (e, d) => {
    if (e) {
      res.writeHead(404);
      return res.end('Не найдено');
    }

    res.writeHead(200, {
      'Content-Type': MIME[path.extname(f)] || 'application/octet-stream',
      'Cache-Control': f.endsWith('.jpg') ? 'public, max-age=86400' : 'no-cache'
    });

    res.end(d);
  });
}

async function start() {
  await initDatabase();

  http.createServer(async (req, res) => {
    try {
      await handle(req, res);
    } catch (e) {
      console.error('Ошибка запроса:', e);
      if (!res.headersSent) {
        send(res, 500, { error: 'Внутренняя ошибка сервера.' });
      } else {
        res.end();
      }
    }
  }).listen(PORT, '0.0.0.0', () => {
    console.log(`Сервер запущен на порту ${PORT}`);
  });
}

start().catch(e => {
  console.error('Не удалось запустить сервер:', e);
  process.exit(1);
});
