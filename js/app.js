/* familyhouse.64. Тексты лежат в начале файла, цены в js/core.js */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = core.P, rub = n => n.toLocaleString('ru-RU') + ' ₽';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fd = s => s.split('-').reverse().slice(0, 2).join('.');
const plural = n => (n % 10 === 1 && n % 100 !== 11 ? 'ночь' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'ночи' : 'ночей');
const SS = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } } };

const C = {
  hero: [77],
  info: [['Заезд', 'с 15:00', 'inn'], ['Выезд', 'до 12:00', 'out'], ['Гостей', 'до 6 человек', 'users'], ['Арендатор', 'от 25 лет', 'id'], ['Тишина', 'с 21:00 до 9:00', 'moon']],
  houses: {
    1: { name: 'Дом с баней', spaT: 'Правила бани',
      lead: 'Новый дом 2021 года с баней на территории. Светлые стены, гостиная, две спальни и терраса.',
      text: 'На кухне есть вся посуда, чай, кофе, соль, сахар и специи. В доме вас ждут постельное бельё, полотенца и всё для душа, а на террасе в прохладную погоду лежат тёплые пледы. Вечером можно греться у костровой чаши или готовить на гриле.',
      facts: ['90 м²', 'Терраса', '2 спальни', 'Гостиная', 'Санузел', 'Кондиционер', 'Телевизор', 'Проигрыватель пластинок', 'Капельная кофеварка', 'Баня'],
      cover: 89, cpos: '72% 40%', photos: [60, 57, 53, 55, 54, 52, 49, 80, 43, 59],
      extra: [`Баня стоит ${rub(P.spa)} без ограничения по времени. Её сдают на сутки проживания, с 15:00 до 12:00 следующего дня, дальше начинаются вторые сутки.`,
        'Дополнительная топка стоит 1 000 ₽, заказывать её нужно не позднее чем за сутки. Баню оплачивают полностью заранее.',
        'Баня сдаётся только вместе с домом. Дрова, банные полотенца, тапочки, масла и чай входят в стоимость. Веник стоит 500 ₽, париться с вениками можно только зимой.'] },
    2: { name: 'Дом с чаном', spaT: 'Правила чана',
      lead: 'Новый дом 2023 года с банным чаном во дворе. Тёплое дерево внутри, гостиная, две спальни и терраса.',
      text: 'Дом, где стены и потолок отделаны тёплым деревом, а места хватает и для тихих вечеров, и для семейного стола. На кухне есть посуда, чай, кофе и специи, в доме бельё, полотенца и всё для душа. На террасе удобная мебель из искусственного ротанга и качели.',
      facts: ['90 м²', 'Терраса', '2 спальни', 'Гостиная', 'Санузел', 'Кондиционер', 'Телевизор', 'Проигрыватель пластинок', 'Капельная кофеварка', 'Чан'],
      cover: 38, cpos: '88% 50%', photos: [42, 29, 14, 31, 24, 16, 20, 67, 22, 33, 5],
      extra: [`Чан стоит ${rub(P.spa)} без ограничения по времени. Дополнительная топка стоит 1 000 ₽, заказывать её нужно не позднее чем за сутки.`,
        'Чан оплачивают полностью заранее и сдают только вместе с домом.',
        'Воду запаривают с пихтой, ароматными травами и цитрусовыми. Дрова, банные полотенца, тапочки, халаты, чай и мёд входят в стоимость.'] }
  },
  spa: {
    bath: { t: 'Баня', s: 'Парная из тёплого дерева. Дрова, полотенца, тапочки и чай уже включены.', ph: [4, 93, 2, 63, 1, 64], c: [rub(P.spa), 'Без ограничения по времени', 'Дрова, полотенца, тапочки, чай включены'],
      p: `Парная из тёплого дерева с широкими полками. Баня есть в доме с баней: её сдают на сутки проживания без ограничения по часам, стоимость ${rub(P.spa)}. Дрова, банные полотенца, тапочки, масла и чай входят в цену. Веник стоит 500 ₽, париться с вениками можно зимой.` },
    chan: { t: 'Чан', s: 'Горячая вода под открытым небом, запаренная с пихтой, травами и цитрусовыми.', pos: '85% 50%', ph: [[91, '50% 50%'], 7], c: [rub(P.spa), 'Без ограничения по времени', 'Халаты, чай и мёд включены'],
      p: `Чан стоит во дворе дома с чаном, вокруг сосны. Воду запаривают с пихтой, ароматными травами и цитрусовыми. В стоимость ${rub(P.spa)} входят дрова, банные полотенца, тапочки, халаты, чай и мёд. Время не ограничено.` },
    yard: { t: 'Двор', ph: [40, 39, 94, 90, 9], c: ['Бассейн летом', 'Костровая чаша', 'Гриль-мангал'],
      p: 'Круглый бассейн с шезлонгами работает летом. Рядом гриль-мангал, костровая чаша с удобными креслами и зелёная лужайка. В мангале нельзя жечь дрова.' }
  }
};
const LAND = [
  { e: 'Лужайка', t: 'Живая зелёная трава', p: 'Трава на участке живая, зелёная и аккуратно подстрижена. Вокруг домов много места, чтобы пройтись, поиграть или просто посидеть на свежем воздухе.', c: [['leaf', 'Живая трава'], ['check', 'Аккуратная стрижка'], ['sun', 'Простор и свежий воздух']], ph: [62, 61] },
  { e: 'Огонь', t: 'Костровая чаша и дрова', p: 'Рядом с костровой чашей сложены дрова, вокруг стоят удобные деревянные кресла. Вечером здесь можно греться у огня, разговаривать и никуда не спешить. В мангале дрова жечь нельзя, для живого огня есть чаша.', c: [['flame', 'Костровая чаша'], ['check', 'Дрова рядом'], ['sofa', 'Деревянные кресла']], ph: [96, 97, 76] },
  { e: 'Вечер', t: 'Гирлянды и мягкий свет', p: 'Над двором натянуты гирлянды. Когда темнеет, лужайка и терраса наполняются тёплым светом, и вечер становится особенно уютным.', c: [['bulb', 'Гирлянды над двором'], ['moon', 'Тёплый вечерний свет']], ph: [92] },
  { e: 'Вода', t: 'Бассейн и чан', p: 'Летом можно освежиться в круглом бассейне и отдохнуть на шезлонгах. А чан с горячей водой, запаренной травами и цитрусовыми, согреет после долгой прогулки.', c: [['waves', 'Бассейн летом'], ['tub', 'Чан с травами'], ['sun', 'Шезлонги']], ph: [6, 8] },
  { e: 'Детали', t: 'Мелочи, которые создают уют', p: 'Проигрыватель с пластинками, живые растения, мягкие пледы и тёплое дерево. Мы продумали каждую мелочь, чтобы в доме хотелось остаться подольше.', c: [['vinyl', 'Пластинки'], ['leaf', 'Живые растения'], ['sofa', 'Мягкие пледы']], ph: [98, 68, 21] },
  { e: 'Зима', t: 'Зимняя атмосфера', p: 'Зимой в доме стоит наряженная ёлка и появляется новогоднее настроение. А после прогулки по морозу приятно погреться в бане.', c: [['snow', 'Ёлка в доме'], ['flame', 'Баня после мороза']], ph: [99], cls: 'pt' }
];
const RULES = [
  'Дома сдаются только для семейного и тихого отдыха.',
  'Арендатору должно быть не менее 25 лет. Если арендатор младше, заселить не можем, даже под поручительство родителей.',
  'Не больше 6 человек, дети тоже входят в это число. Дополнительных гостей принять нельзя, даже без ночёвки.',
  'Заезд с 15:00, выезд до 12:00.',
  'Тишина с 21:00 до 9:00 в любой день недели, как требует закон Саратовской области.',
  'Проживание с животными запрещено. При самовольном заселении с питомцем депозит не возвращается.',
  'В доме и на террасе курить нельзя. Кальян запрещён.',
  'Караоке запрещено полностью: ни днём, ни ночью.',
  'Мебель в доме и на террасе переставлять нельзя. Москитные сетки с окон не снимаем.',
  'В мангале нельзя жечь дрова.',
  'Оплата в два этапа: 50% при бронировании и 50% при заселении.',
  'Бесплатно отменить бронь можно не позднее чем за 7 суток до заезда. При более поздней отмене предоплата не возвращается.',
  'Дату проживания можно перенести не позднее чем за 7 суток до заезда, если на новые даты есть свободные места. Число гостей можно изменить в те же сроки.',
  'При заселении вносится возвратный депозит 5 000 ₽ за сохранность имущества. Если правила нарушены, он не возвращается.',
  'Бассейн работает только летом.',
  'Дополнительные услуги: мытьё посуды, шампуров и решётки за 1 000 ₽, вывоз мусора за 1 000 ₽.'
];
const IC = {
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', inn: 'M4 12h11M11 8l4 4-4 4M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4', out: 'M20 12H9M13 8l-4 4 4 4M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4',
  users: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  id: 'M3 6h18v12H3zM8 11.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM5.5 16c.4-1.5 1.5-2.2 2.5-2.2s2.1.7 2.5 2.2M14 10h4M14 14h4', moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  flame: 'M12 3c.8 3 4 4.6 4 8.2A4 4 0 0 1 8 11.2c0-1.4.6-2.4 1.4-3.2.3 1 .9 1.6 1.6 1.8C11 7.4 11.3 5.2 12 3z', tub: 'M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM8 4c0 2 2 2 2 4M13 4c0 2 2 2 2 4',
  waves: 'M3 15c2 0 2-1.5 4.5-1.5s2.5 1.5 4.5 1.5 2.5-1.5 4.5-1.5 2.5 1.5 4.5 1.5M3 19.5c2 0 2-1.5 4.5-1.5s2.5 1.5 4.5 1.5 2.5-1.5 4.5-1.5 2.5 1.5 4.5 1.5M8 4v8M14 4v8M8 7h6',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5', bed: 'M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-8v6M6.5 11.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0',
  sofa: 'M5 11V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v4H3zM6 17v2M18 17v2', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z', snow: 'M12 3v18M5 7.5l14 9M19 7.5l-14 9',
  tv: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 21h8M12 17v4', vinyl: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 6a6 6 0 0 1 6 6',
  coffee: 'M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2 2 0 0 1 0 4H16M8 3v3M12 3v3', grill: 'M4 10h16a8 8 0 0 1-16 0zM9 18l-2 3M15 18l2 3M8 6c0 1.5 1.5 1.5 1.5 3M13 6c0 1.5 1.5 1.5 1.5 3',
  area: 'M4 4h16v16H4zM4 9h3M4 14h3M9 4v3M14 4v3', tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01', check: 'M5 12.5l4.5 4.5L19 7.5', leaf: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19c3-5 6-8 10-10', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const FI = { '90 м²': 'area', 'Терраса': 'sun', '2 спальни': 'bed', 'Гостиная': 'sofa', 'Санузел': 'drop', 'Кондиционер': 'snow', 'Телевизор': 'tv', 'Проигрыватель пластинок': 'vinyl', 'Капельная кофеварка': 'coffee', 'Баня': 'flame', 'Чан': 'tub', 'Бассейн летом': 'waves', 'Костровая чаша': 'flame', 'Гриль-мангал': 'grill' };
const chip = t => `<li>${ic(FI[t] || (/₽/.test(t) ? 'tag' : /времени/.test(t) ? 'clock' : 'check'))}${t}</li>`;
const chip2 = ([i, t]) => `<li>${ic(i)}${t}</li>`;
const H = C.houses, img = (n, a = '') => `<img src="images/p${n}.jpg" alt="${a}" loading="lazy">`;

/* ---------- Хранилище: сервер (если запущен) или демо-режим в браузере ---------- */
const store = (() => {
  let mode = 'demo', busy = { 1: {}, 2: {} }, db = null, pw = SS.get('fhp'); const cbs = [], note = () => cbs.forEach(f => f());
  const ld = () => { try { db = JSON.parse(localStorage.getItem('fh_db')) || core.empty(); } catch (e) { db = core.empty(); } busy = db.busy; core.setDatePrices(db.datePrices || {}); };
  const sv = () => { try { localStorage.setItem('fh_db', JSON.stringify(db)); } catch (e) { } note(); };
  const post = async (u, b) => { try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-token': pw }, body: JSON.stringify(b || {}) }); const j = await r.json().catch(() => ({})); return r.ok ? j : { error: j.error || 'Ошибка сервера.' }; } catch (e) { return { error: 'Нет связи с сервером. Попробуйте ещё раз.' }; } };
  const set = j => { busy = { 1: Object.fromEntries((j[1] || []).map(d => [d, 1])), 2: Object.fromEntries((j[2] || []).map(d => [d, 1])) }; core.setDatePrices(j.datePrices || {}); note(); };
  return {
    on: f => cbs.push(f), get mode() { return mode; }, busy: h => busy[h] || {},
    async init() {
      if (/^https?:/.test(location.protocol)) {
        try { const r = await fetch('/api/busy'); if (r.ok) { mode = 'server'; set(await r.json()); new EventSource('/api/events').onmessage = e => set(JSON.parse(e.data)); return; } } catch (e) { }
      }
      ld(); addEventListener('storage', e => { if (e.key === 'fh_db') { ld(); note(); } }); note();
    },
    async book(b) { if (mode === 'server') return post('/api/book', b); ld(); const r = core.add(db, b); if (!r.error) sv(); return r; },
    async login(p) {
      if (mode === 'server') { pw = p; const r = await post('/api/admin/login'); if (r.error) { pw = ''; return false; } SS.set('fhp', p); return true; }
      if (p !== 'demo') return false; pw = p; SS.set('fhp', p); return true;
    },
    async datePrices() { if (mode === 'server') { try { const r = await fetch('/api/busy'); const j = await r.json(); return j.datePrices || {}; } catch (e) { return {}; } } ld(); return db.datePrices || {}; },
    async setDatePrice(date, price) { if (mode === 'server') return post('/api/admin/price', { date, price }); ld(); db.datePrices = db.datePrices || {}; if (price === null) delete db.datePrices[date]; else db.datePrices[date] = price; core.setDatePrices(db.datePrices); sv(); return {}; },
    async list() { if (mode === 'server') { try { const r = await (await fetch('/api/admin/data', { headers: { 'x-token': pw } })).json(); return r.bookings || []; } catch (e) { return []; } } ld(); return db.bookings; },
    async setBusy(h, a, b, on) { if (mode === 'server') return post('/api/admin/busy', { house: h, from: a, to: b, on }); ld(); core.setBusy(db, h, a, b, on); sv(); return {}; },
    async status(id, s) { if (mode === 'server') return post('/api/admin/status', { id, status: s }); ld(); const r = core.setStatus(db, id, s); if (!r.error) sv(); return r; }
  };
})();

/* ---------- Шаблоны ---------- */
const ul = a => `<ul class="rules">${a.map(r => `<li>${r}</li>`).join('')}</ul>`;
const keyHTML = `<div class="key">${C.info.map(([a, b, i]) => `<div>${ic(i)}<small>${a}</small><b>${b}</b></div>`).join('')}</div>`;
const priceBlock = `<div class="price"><div><b>${rub(P.weekday)}</b><span><em>пн–чт</em>будни</span></div><div><b>${rub(P.weekend)}</b><span><em>пт–вс</em>выходные</span></div></div><p><small>Стоимость считается за каждые сутки по дню заезда.</small></p>`;
const gallery = a => `<div class="gal">${a.map(n => `<figure data-n="${n}">${img(n)}</figure>`).join('')}</div>`;
const calHTML = id => `<div class="cal" data-cal="${id}"></div>`;
const formHTML = `<form class="bk" novalidate><div class="bs"></div>
  <div class="row"><input name="nm" placeholder="Ваше имя" autocomplete="name"><input name="ph" type="tel" placeholder="Телефон" autocomplete="tel"></div>
  <div class="row g2"><label>Гостей <select name="guests">${[1, 2, 3, 4, 5, 6].map(n => `<option>${n}</option>`).join('')}</select></label><label class="tg"><input type="checkbox" name="spa"><span class="ti"></span><span class="tt"><b class="ol"></b><small class="ts"></small></span><em class="tp"></em><span class="sw"><i></i></span></label></div>
  <textarea name="cm" rows="2" placeholder="Пожелания (необязательно)"></textarea>
  <label class="ck"><input type="checkbox" name="agree"><span>Мне исполнилось 25 лет, нас будет не больше 6 человек, с <a href="#rules">правилами проживания</a> согласен</span></label>
  <button class="btn fill" type="submit">Отправить заявку</button><p class="msg"></p></form>`;
const soon = '<span>Баня</span><span>·</span><span>Чан</span><span>·</span><span>Бассейн</span><span>·</span><span>Костровая зона</span><span>·</span><span>Терраса</span><span>·</span>';

const slider = (inner, cls = '') => `<div class="sl ${cls}" tabindex="0"><div class="st">${inner}</div><button class="a p" type="button" aria-label="Назад">‹</button><button class="a n" type="button" aria-label="Вперёд">›</button><div class="bar"><i></i></div><span class="ct"></span></div>`;
const slides = (a, alt = '', pos = '') => a.map(n => { const [id, ps = pos] = [].concat(n); return `<div class="sd"><img data-s="images/p${id}.jpg" alt="${alt}"${ps ? ` style="object-position:${ps}"` : ''}></div>`; }).join('');
const houseSlide = i => `<div class="sd"><img data-s="images/p${H[i].cover}.jpg" alt="${H[i].name}"${H[i].cpos ? ` style="object-position:${H[i].cpos}"` : ''}><div class="cap"><small class="eb2">${i === 1 ? 'Баня на территории' : 'Чан во дворе'}</small><h3>${H[i].name}</h3><p>${H[i].lead}</p><p><b>от ${rub(P.weekday)} за сутки</b></p><a class="btn fill" href="#house${i}">Смотреть дом</a></div></div>`;

const V = {
  home: `<header class="hero"><div class="bg">${C.hero.map((n, i) => `<img class="${i ? '' : 'on'}" src="images/p${n}.jpg" alt="">`).join('')}</div>
    <div class="in"><small class="eb">familyhouse.64, Саратов</small><h1><span><b>Два дома,</b></span><span><b>баня и чан</b></span></h1>
    <p>Посуточная аренда двух семейных домов в Саратове. Своя зелёная территория, баня, чан, тишина.</p>
    <div class="acts"><a class="btn fill" href="#booking">Забронировать</a><a class="btn" href="#house1">Смотреть дома</a></div></div>
    <div class="hp"><small>Стоимость за сутки</small><div class="hr"><div><b>${rub(P.weekday)}</b><span>пн–чт</span></div><div><b>${rub(P.weekend)}</b><span>пт–вс</span></div></div></div></header>
    <div class="mq"><div>${soon.repeat(6)}</div></div>
    <section class="wrap sec"><small class="ey">Дома</small><h2>Выберите дом</h2>${slider([1, 2].map(houseSlide).join(''), 'lg hs')}</section>
    <section class="wrap sec"><small class="ey">Территория</small><h2>Всё для спокойного отдыха</h2><div class="tiles">${[['flame', 'Баня', 'Парная из тёплого дерева'], ['tub', 'Чан', 'Горячая вода под открытым небом'], ['waves', 'Бассейн', 'Работает летом'], ['grill', 'Костровая зона', 'Чаша, кресла и гриль-мангал']].map(([i, t, d]) => `<div class="tile">${ic(i)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div><p style="margin-top:1.8rem"><a class="btn" href="#territory">Смотреть территорию</a></p></section>
    <section class="band"><div class="wrap sec split"><div><small class="ey">Тепло в любую погоду</small><h2>Баня и чан</h2><p>${C.spa.bath.s}</p><p style="margin:1rem 0 1.6rem">${C.spa.chan.s}</p><a class="btn" href="#spa">Подробнее</a></div>
      <div class="duo"><figure class="pic"><img src="images/p3.jpg" style="object-position:0% 50%" alt="Баня снаружи"><figcaption>Баня</figcaption></figure><figure class="pic"><img src="images/p11.jpg" style="object-position:62% 50%" alt="Чан"><figcaption>Чан</figcaption></figure></div></div></section>
    <section class="wrap sec" style="padding-top:5rem"><small class="ey">Бронирование</small><h2>Забронировать</h2>${calHTML('home')}</section>`,
  spa: `<div class="wrap">${Object.values(C.spa).map(s => `<section class="sec split"><div><h2>${s.t}</h2><p>${s.p}</p><ul class="facts">${s.c.map(chip).join('')}</ul></div>${slider(slides(s.ph, s.t, s.pos), 'sm')}</section>`).join('')}</div>`,
  territory: `<div class="wrap"><small class="ey">Территория</small><h2>Территория и мелочи</h2><p style="margin-bottom:3rem">Здесь хочется остаться подольше: живая трава, огонь, гирлянды и много приятных мелочей.</p>${LAND.map(b => `<section class="sec split"><div><small class="ey">${b.e}</small><h3 class="bt">${b.t}</h3><p>${b.p}</p><ul class="facts">${b.c.map(chip2).join('')}</ul></div>${slider(slides(b.ph, b.t), 'sm ' + (b.cls || ''))}</section>`).join('')}
    <section class="sec"><small class="ey">Забота о гостях</small><h2>Чистота и безопасность</h2><p>Мы заботимся о вашем здоровье и безопасности.</p><div class="tiles" style="margin-top:1.6rem">${[['spark', 'Уборка после каждого гостя', 'Сухая и влажная уборка, смена постельного белья и полотенец.'], ['drop', 'Дезинфекция', 'В доме есть дезинфицирующее средство и одноразовые маски.'], ['shield', 'Пожарная безопасность', 'В доме и на террасе есть огнетушители.']].map(([i, t, d]) => `<div class="tile">${ic(i)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div><p class="sig">Пусть ваш отдых у нас несёт только положительные эмоции.</p></section></div>`,
  booking: `<div class="wrap sec"><h2>Бронирование</h2><p style="margin-bottom:1.5rem">Выберите дом и даты, оставьте контакты, и мы подтвердим бронь по телефону.</p>${calHTML('main')}</div>`,
  rules: `<div class="wrap sec"><h2>Правила проживания</h2>${keyHTML}<h3 style="margin:2rem 0 1rem">Общие правила</h3>${ul(RULES)}${[1, 2].map(i => `<h3 style="margin:2.5rem 0 1rem">${H[i].spaT}</h3>${ul(H[i].extra)}`).join('')}</div>`,
  admin: '<div class="wrap sec" id="adm"></div>'
};
[1, 2].forEach(i => V['house' + i] = `<div class="wrap"><section class="sec">${slider(slides(H[i].photos, H[i].name), 'lg')}</section>
  <section class="sec split"><div><h2>${H[i].name}</h2><p>${H[i].lead}</p><p style="margin-top:1rem">${H[i].text}</p><div class="acts" style="margin-top:1.6rem"><button class="btn fill" data-sc="b${i}">Забронировать</button></div></div><div><ul class="facts">${H[i].facts.map(chip).join('')}</ul>${priceBlock}</div></section>
  <section class="sec">${keyHTML}</section><section class="sec" id="b${i}"><h2>Забронировать ${H[i].name.toLowerCase()}</h2>${calHTML('h' + i)}</section></div>`);

const nav = [['home', 'Главная'], ['house1', 'Дом с баней'], ['house2', 'Дом с чаном'], ['spa', 'Баня и чан'], ['territory', 'Территория'], ['booking', 'Бронирование'], ['rules', 'Правила']];
$('#nav').innerHTML = nav.map(([k, t], n) => `<li style="--k:${n}"><a class="t" href="#${k}" data-k="${k}">${t}</a></li>`).join('');
$('#views').innerHTML = Object.keys(V).map(k => `<main class="view" id="v-${k}">${V[k]}</main>`).join('');
$('#burger').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#burger').classList.toggle('x', o); $('#burger').setAttribute('aria-expanded', o); };

/* ---------- Анимации: появление при прокрутке, шапка, параллакс ---------- */
const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
function reveal() {
  $$('.view.on h2:not(.sp)').forEach(h => { h.classList.add('sp'); h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w"><b style="--i:${i}">${w}</b></span>`).join(' '); io.observe(h); });
  $$('.view.on :is(.ey,h3,.pic,.sl,.key div,.facts li,.rules li,.cal,.price,.tile)').forEach(e => {
    if (e.parentNode.closest('.cap,.tile') || e.classList.contains('rv')) return; e.classList.add('rv');
    e.style.setProperty('--d', Math.min([...e.parentNode.children].indexOf(e), 8) * .07 + 's'); io.observe(e);
  });
}
const nv = $('nav'); let lastY = 0, tick = 0;
addEventListener('scroll', () => {
  if (tick) return; tick = requestAnimationFrame(() => {
    tick = 0; const y = scrollY, bg = $('.hero .bg');
    if (bg && y < innerHeight) bg.style.transform = `translateY(${y * .22}px)`;
    nv.classList.toggle('sc', y > 40); nv.classList.toggle('hd', y > lastY && y > 320 && !$('#nav.open')); lastY = y;
  });
}, { passive: true });
const hs = $$('.hero .bg img'); let hi = 0;
if (hs.length > 1) setInterval(() => { hs[hi].classList.remove('on'); hi = (hi + 1) % hs.length; hs[hi].classList.add('on'); }, 6500);

function route() {
  const k = V[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + k));
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.k === k));
  $('#nav').classList.remove('open'); $('#burger').classList.remove('x'); $('#burger').setAttribute('aria-expanded', false); nv.classList.remove('hd'); document.body.classList.toggle('on-home', k === 'home'); scrollTo(0, 0); reveal(); $$('.view.on .sl:not(.ok)').forEach(x => { x.classList.add('ok'); go(x, 0); }); if (k === 'admin') adm();
}
addEventListener('hashchange', route);

/* ---------- Слайдеры ---------- */
const pad2 = n => String(n).padStart(2, '0');
function go(sl, i) {
  const s = $$('.sd', sl), n = s.length; i = (i + n) % n; sl._i = i; sl.classList.toggle('one', n < 2);
  s.forEach((x, k) => { x.classList.toggle('on', k === i); const im = $('im  g', x); if (im && !im.getAttribute('src') && [i, (i + 1) % n, (i + n - 1) % n].includes(k)) im.src = im.dataset.s; });
  $('.bar i', sl).style.width = (i + 1) / n * 100 + '%'; $('.ct', sl).textContent = `${pad2(i + 1)} / ${pad2(n)}`;
}
let x0 = null;
document.addEventListener('pointerdown', e => { if (e.target.closest('.st')) x0 = e.clientX; });
document.addEventListener('pointerup', e => {
  const sl = e.target.closest('.sl'); if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
  if (sl && Math.abs(dx) > 45) go(sl, sl._i + (dx < 0 ? 1 : -1));
});
document.addEventListener('keydown', e => { const sl = e.target.closest && e.target.closest('.sl'); if (sl && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) go(sl, sl._i + (e.key === 'ArrowRight' ? 1 : -1)); });

/* ---------- Календарь и бронирование ---------- */
function mount(el) {
  const id = el.dataset.cal; el._s = { h: id === 'h2' ? 2 : 1, off: 0, a: null, b: null };
  el.innerHTML = '<div class="cv"></div>' + (id === 'adm' ? '' : formHTML); draw(el, 1);
}
function draw(el, anim) {
  const id = el.dataset.cal, ad = id === 'adm', fx = /^h\d$/.test(id), st = el._s, bz = store.busy(st.h), now = core.fmt(new Date());
  const okOut = t => !ad && st.a && !st.b && t > st.a && core.days(st.a, t).every(s => !bz[s]);
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + st.off);
  const grid = k => {
    const d = new Date(base); d.setMonth(d.getMonth() + k); const y = d.getFullYear(), m = d.getMonth(), f = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
    let h = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((x, k) => `<i${k > 3 ? ' class="we"' : ''}>${x}</i>`).join('') + '<span></span>'.repeat(f);
    for (let i = 1; i <= n; i++) {
      const t = core.fmt(new Date(y, m, i)), b = bz[t], c = [b && 'busy', (t === st.a || t === st.b) && 'sel', st.a && st.b && t > st.a && t < st.b && 'mid'].filter(Boolean).join(' ');
      h += `<button type="button" data-d="${t}" class="${c}" style="--i:${i}" ${t < now || (b && !ad && !okOut(t)) ? 'disabled' : ''}>${i}</button>`;
    }
    return `<div class="m"><h4>${d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</h4><div class="g">${h}</div></div>`;
  };
  const cv = $('.cv', el); cv.classList.toggle('fresh', !!anim);
  cv.innerHTML = `<div class="top">${fx ? `<strong>${H[st.h].name}</strong>` : `<div class="seg sw2"><i class="th" style="--i:${(el._ph || st.h) - 1}"></i>${[1, 2].map(i => `<button type="button" data-h="${i}" class="${st.h === i ? 'on' : ''}">${H[i].name}</button>`).join('')}</div>`}
    <div class="seg"><button type="button" data-o="-1" aria-label="Предыдущий месяц">‹</button><button type="button" data-o="1" aria-label="Следующий месяц">›</button></div></div>
    <div class="months">${grid(0)}${grid(1)}</div>
    <div class="legend"><span><s></s>Свободно</span><span><s style="background:#8a3b3b"></s>Занято</span><span><s style="background:var(--brass)"></s>${ad ? 'Выбранный период' : 'Ваш выбор'}</span><span class="lw">Пт–Вс: выходные цены</span></div>
    ${ad ? `<div class="sum"><span>${st.a ? 'Выбрано: ' + fd(st.a) + (st.b ? ' – ' + fd(st.b) : '') : 'Период не выбран'}</span><button class="btn fill" type="button" data-x="1">Закрыть даты</button><button class="btn" type="button" data-x="0">Открыть даты</button></div>` : ''}`;
  const th = $('.th', cv); if (th && el._ph && el._ph !== st.h) requestAnimationFrame(() => requestAnimationFrame(() => th.style.setProperty('--i', st.h - 1)));
  el._ph = st.h; upd(el);
}
function upd(el) {
  const f = $('form', el); if (!f) return; const st = el._s, out = $('.bs', f), sp = st.h === 1 ? 'баню' : 'чан';
  if (f.dataset.hh !== String(st.h)) { f.dataset.hh = st.h; $('.ol', f).textContent = `Добавить ${sp}`; $('.tp', f).textContent = `+${rub(P.spa)}`; $('.ti', f).innerHTML = ic(st.h === 1 ? 'flame' : 'tub'); $('.ts', f).textContent = st.h === 1 ? 'Дрова, полотенца, тапочки и чай включены' : 'Дрова, халаты, чай и мёд включены'; }
  if (!(st.a && st.b)) { out.textContent = 'Выберите в календаре дату заезда и дату выезда.'; return; }
  const p = core.price(st.a, st.b, f.spa.checked);
  out.innerHTML = `<b>${fd(st.a)} → ${fd(st.b)}</b>, ${p.nights} ${plural(p.nights)}<br>Проживание: ${rub(p.house)}${p.spa ? `<br>${st.h === 1 ? 'Баня' : 'Чан'}: ${rub(p.spa)}` : ''}<br><strong>Итого: ${rub(p.total)}</strong><br><small>Предоплата после подтверждения: ${rub(p.prepay)}</small>`;
}
const redraw = () => $$('.cal').forEach(e => e._s && draw(e));

document.addEventListener('click', async e => {
  const g = s => e.target.closest(s);
  if (g('.sl .a')) { const sl = g('.sl'); go(sl, sl._i + (g('.a').classList.contains('n') ? 1 : -1)); return; }
  if (g('[data-sc]')) { document.getElementById(g('[data-sc]').dataset.sc).scrollIntoView({ behavior: 'smooth' }); return; }
  if (g('[data-s]')) { const b = g('[data-s]'), r = await store.status(b.dataset.id, b.dataset.s); if (r.error) alert(r.error); bl(); redraw(); return; }
  const el = g('.cal'); if (!el) return; const st = el._s;
  if (g('[data-h]')) { st.h = +g('[data-h]').dataset.h; st.a = st.b = null; draw(el, 1); return; }
  if (g('[data-o]')) { st.off = Math.max(0, st.off + +g('[data-o]').dataset.o); draw(el, 1); return; }
  if (g('[data-x]')) { if (!st.a) return; await store.setBusy(st.h, st.a, st.b || st.a, g('[data-x]').dataset.x === '1'); st.a = st.b = null; draw(el); return; }
  const d = g('[data-d]'); if (!d) return; const t = d.dataset.d;
  if (!st.a || st.b || t <= st.a) { st.a = t; st.b = null; } else st.b = t;
  draw(el);
});
document.addEventListener('change', e => { const el = e.target.closest('.cal'); if (el && e.target.name === 'spa') { e.target.closest('.tg').classList.toggle('on', e.target.checked); upd(el); } });
document.addEventListener('submit', async e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'lg') { if (await store.login(f.p.value)) adm(); else $('.msg', f).textContent = 'Неверный пароль.'; return; }
  if (f.id === 'priceForm') {
  const date = f.date.value;
  const price = f.price.value;
  const r = await store.setDatePrice(date, Number(price));
  const msg = $('.msg', f);
  if (r.error) {
    msg.textContent = r.error;
    msg.className = 'msg err';
  } else {
    msg.textContent = 'Цена сохранена!';
    msg.className = 'msg';
    f.reset();
  }
  return;
}
  const el = f.closest('.cal'), st = el._s, msg = $('.msg', f); msg.className = 'msg';
  if (!(st.a && st.b)) { msg.classList.add('err'); msg.textContent = 'Сначала выберите даты в календаре.'; return; }
  const btn = $('[type=submit]', f); btn.disabled = true;
  const r = await store.book({ house: st.h, from: st.a, to: st.b, guests: +f.guests.value, name: f.nm.value, phone: f.ph.value, comment: f.cm.value, spa: f.spa.checked, agree: f.agree.checked });
  btn.disabled = false;
  if (r.error) { msg.classList.add('err'); msg.textContent = r.error; return; }
  const info = `${H[st.h].name}, ${fd(st.a)} – ${fd(st.b)}, ${rub(core.price(st.a, st.b, f.spa.checked).total)}`;
  f.reset(); $('.tg', f).classList.remove('on'); st.a = st.b = null; redraw(); msg.textContent = ''; showOk(info);
});

/* ---------- Уведомление о брони ---------- */
const okm = document.createElement('div'); okm.className = 'ok-ov'; okm.setAttribute('role', 'dialog'); okm.setAttribute('aria-modal', 'true');
okm.innerHTML = `<div class="ok-card"><div class="ok-ic"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><path d="M26 41l10 10 19-21"/></svg><span class="ok-sp">${[...Array(10)].map((_, k) => `<i style="--a:${k * 36}deg"></i>`).join('')}</span></div><h3>Бронь создана!</h3><p>В ближайшее время позвоним вам на указанный телефон.</p><small class="ok-s"></small><button class="btn fill" type="button">Отлично</button></div>`;
document.body.append(okm);
const closeOk = () => okm.classList.remove('on');
okm.onclick = e => { if (e.target === okm || e.target.closest('button')) closeOk(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeOk(); });
function showOk(info) { $('.ok-s', okm).textContent = info; okm.classList.add('on'); setTimeout(() => $('button', okm).focus({ preventScroll: true }), 700); }

/* ---------- Панель владельца (адрес сайта + #admin) ---------- */
async function adm() {
  const A = $('#adm'); if (!A) return; await ready;
  if (!(await store.login(SS.get('fhp')))) {
    A.innerHTML = `<h2>Панель владельца</h2><form id="lg" class="bk"><input type="password" name="p" placeholder="Пароль" autocomplete="current-password"><button class="btn fill" type="submit">Войти</button><p class="msg err"></p>${store.mode === 'demo' ? '<p><small>Демо-режим: пароль demo. Данные хранятся только в этом браузере.</small></p>' : ''}</form>`; return;
  }
  A.innerHTML = `<h2>Панель владельца</h2><p>${store.mode === 'demo' ? 'Демо-режим: данные хранятся только в этом браузере. Откройте сайт в соседней вкладке, и он обновится сразу.' : 'Изменения сразу видны всем посетителям, обновлять страницу им не нужно.'}</p>
    <h3 style="margin:2rem 0 .8rem">Занятые даты</h3><p style="margin-bottom:1rem">Нажмите на первый и на последний день периода, затем выберите действие.</p><div class="cal" data-cal="adm"></div>
    <h3 style="margin:3rem 0 1rem">Цена на отдельную дату</h3>
    <p>Укажите дату и новую стоимость проживания за сутки. Цена будет действовать для обоих домов вместо обычного тарифа будни/выходные.</p>
    <form id="priceForm" class="bk">
      <label>Дата <input type="date" name="date" required></label>
      <label>Цена за сутки, ₽ <input type="number" name="priceValue" min="1" max="1000000" step="1" placeholder="Например, 20000" required></label>
      <button class="btn fill" type="submit">Сохранить цену</button>
      <p class="msg" id="priceMsg"></p>
    </form>
    <div id="datePriceList"></div>
    <h3 style="margin:3rem 0 1rem">Заявки</h3><div id="bl"></div>`;
  mount($('.cal', A)); priceAdmin(); bl();
}
async function priceAdmin() {
  const form = $('#priceForm'), list = $('#datePriceList'), msg = $('#priceMsg');
  if (!form || !list) return;
  const render = async () => {
    const prices = await store.datePrices();
    const entries = Object.entries(prices).sort(([a], [b]) => a.localeCompare(b));
    list.innerHTML = entries.length ? `<h4 style="margin:1rem 0 .5rem">Установленные цены</h4>` + entries.map(([date, price]) =>
      `<div class="req"><div><b>${fd(date)}</b> — ${rub(Number(price))} / сутки</div><div class="acts"><button class="btn" type="button" data-del-price="${date}">Удалить</button></div></div>`
    ).join('') : '<p><small>Пока нет отдельных цен на даты.</small></p>';
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const date = form.date.value, price = Number(form.price.value);
    if (!date || !Number.isInteger(price) || price < 1) { msg.textContent = 'Проверьте дату и цену.'; return; }
    const result = await store.setDatePrice(date, price);
    if (result.error) { msg.textContent = result.error; msg.classList.add('err'); return; }
    msg.textContent = 'Цена сохранена.'; msg.classList.remove('err'); form.price.value = '';
    await render();
  });
  list.addEventListener('click', async e => {
    const btn = e.target.closest('[data-del-price]');
    if (!btn) return;
    const result = await store.setDatePrice(btn.dataset.delPrice, null);
    if (result.error) { msg.textContent = result.error; return; }
    msg.textContent = 'Отдельная цена удалена. Вернулся обычный тариф.';
    await render();
  });
  await render();
}

async function bl() {
  const box = $('#bl'); if (!box) return; const L = await store.list(), T = { new: 'Новая', confirmed: 'Подтверждена', rejected: 'Отклонена' };
  box.innerHTML = L.length ? L.map(r => `<div class="req ${r.status}"><div><b>${esc(r.name)}</b>, <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a><br>${H[r.house].name}: ${fd(r.from)} → ${fd(r.to)}, гостей: ${r.guests}${r.spa ? ', ' + (r.house === 1 ? 'баня' : 'чан') : ''}<br>Сумма ${rub(r.total)}, предоплата ${rub(r.prepay)}${r.comment ? `<br><i>${esc(r.comment)}</i>` : ''}</div>
    <div class="acts"><span class="tag">${T[r.status]}</span>${r.status !== 'confirmed' ? `<button class="btn fill" data-s="confirmed" data-id="${r.id}">Подтвердить</button>` : ''}${r.status !== 'rejected' ? `<button class="btn" data-s="rejected" data-id="${r.id}">Отклонить</button>` : ''}</div></div>`).join('') : '<p>Заявок пока нет.</p>';
}

/* ---------- Запуск ---------- */
const ready = store.init();
route(); $$('.cal').forEach(mount);
store.on(() => { redraw(); bl(); }); setInterval(bl, 15000);
for (let i = 0; i < 14; i++) {
  const f = document.createElement('i'); f.className = 'ff';
  f.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--y:${(35 + Math.random() * 55).toFixed(1)}%;--dx:${Math.round((Math.random() - .5) * 90)}px;--dy:-${Math.round(20 + Math.random() * 70)}px;--t:${(6 + Math.random() * 6).toFixed(1)}s;--dl:-${(Math.random() * 8).toFixed(1)}s`;
  $('.hero').append(f);
}
