// Общая логика для сайта и сервера: цены, проверка дат, заявки.
(function (g) {
  // Цены в рублях. Будни: пн–чт. Выходные: пт–вс (weekendDays: 5 = пт, 6 = сб, 0 = вс), считается по дню заезда каждых суток
  const P = { weekday: 12000, weekend: 14000, spa: 6000, weekendDays: [5, 6, 0] };
  const pad = n => String(n).padStart(2, '0'), RE = /^\d{4}-\d{2}-\d{2}$/;
  const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = s => new Date(s + 'T00:00:00');
  const next = s => { const d = at(s); d.setDate(d.getDate() + 1); return fmt(d); };
  // Ночи с даты заезда включительно до даты выезда, которая не входит
  const days = (a, b) => { const r = []; if (!RE.test(a) || !RE.test(b)) return r; for (let s = a; s < b && r.length < 400; s = next(s)) r.push(s); return r; };

  let datePrices = {};
  const setDatePrices = prices => { datePrices = prices && typeof prices === 'object' ? prices : {}; };
  const price = (a, b, spa) => {
    const n = days(a, b), wk = n.filter(s => P.weekendDays.includes(at(s).getDay())).length;
    const house = n.reduce((sum, s) => sum + (Number(datePrices[s]) > 0 ? Number(datePrices[s]) : (P.weekendDays.includes(at(s).getDay()) ? P.weekend : P.weekday)), 0), sp = spa ? P.spa : 0;
    return { nights: n.length, house, spa: sp, total: house + sp, prepay: Math.round(house / 2) + sp };
  };

  const check = (db, b) => {
    const h = +b.house;
    if (![1, 2].includes(h)) return 'Выберите дом.';
    if (!RE.test(b.from) || !RE.test(b.to) || b.to <= b.from) return 'Проверьте даты заезда и выезда.';
    if (b.from < fmt(new Date())) return 'Эти даты уже прошли.';
    if (days(b.from, b.to).some(s => db.busy[h][s])) return 'На эти даты дом уже занят. Выберите другие.';
    if (!Number.isInteger(+b.guests) || +b.guests < 1 || +b.guests > 6) return 'В доме можно разместить от 1 до 6 гостей.';
    if (String(b.name || '').trim().length < 2) return 'Укажите ваше имя.';
    if (String(b.phone || '').replace(/\D/g, '').length < 10) return 'Укажите телефон полностью.';
    if (!b.agree) return 'Подтвердите возраст и согласие с правилами.';
    return '';
  };

  const add = (db, b) => {
    const e = check(db, b); if (e) return { error: e };
    const p = price(b.from, b.to, b.spa);
    const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), house: +b.house, from: b.from, to: b.to, guests: +b.guests,
      name: String(b.name).trim().slice(0, 60), phone: String(b.phone).trim().slice(0, 30), comment: String(b.comment || '').trim().slice(0, 500),
      spa: !!b.spa, total: p.total, prepay: p.prepay, status: 'new', created: Date.now() };
    db.bookings.unshift(r); return { ok: true };
  };

  // Закрыть или открыть ночи с даты a по дату b включительно
  const setBusy = (db, h, a, b, on) => {
    h = +h; if (![1, 2].includes(h) || !RE.test(a) || !RE.test(b) || b < a) return false;
    for (const s of days(a, next(b))) on ? (db.busy[h][s] = 'manual') : delete db.busy[h][s];
    return true;
  };

  const setStatus = (db, id, st) => {
    const r = db.bookings.find(x => x.id === id);
    if (!r || !['new', 'confirmed', 'rejected'].includes(st)) return { error: 'Заявка не найдена.' };
    const bz = db.busy[r.house], n = days(r.from, r.to);
    if (st === 'confirmed') { if (n.some(s => bz[s] && bz[s] !== r.id)) return { error: 'Эти даты уже заняты.' }; n.forEach(s => bz[s] = r.id); }
    else Object.keys(bz).forEach(s => { if (bz[s] === r.id) delete bz[s]; });
    r.status = st; return { ok: true };
  };

  const api = { P, fmt, days, price, setDatePrices, add, setBusy, setStatus, empty: () => ({ busy: { 1: {}, 2: {} }, bookings: [] }) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.core = api;
})(typeof window !== 'undefined' ? window : this);

