/* Ampumapäiväkirja – sovelluslogiikka (vanilla JS, ei ulkoisia riippuvuuksia). */
(function () {
  'use strict';

  const STORAGE_KEY = 'ampumapaivakirja';
  const DATA_VERSION = 2;
  const APP_VERSION = '1.1.1';
  const APP_URL = 'https://vdy8qdbddj-creator.github.io/Ampumapaivakirja/';
  const NEAR_RANGE_KM = 25;

  // ---------------------------------------------------------------------------
  // Vakiot
  // ---------------------------------------------------------------------------
  const TYPES = {
    training: { label: 'Ratatreeni', short: 'Treeni', icon: 'target' },
    match: { label: 'Kilpailu', short: 'Kisa', icon: 'trophy' },
    dry: { label: 'Kuivaharjoittelu', short: 'Kuiva', icon: 'timer' }
  };
  const TRAINING_DISCIPLINES = ['SRA', 'IPSC', 'Muu'];
  const MATCH_DISCIPLINES = ['IPSC', 'SRA'];
  const DIVISIONS = ['Production', 'Production Optics', 'Standard', 'Open', 'Classic', 'Revolver', 'PCC', 'TST', 'Avoin', 'Optics'];
  const MATCH_LEVELS = ['Level I', 'Level II', 'Level III', 'Kansallinen', 'Muu'];
  const WEAPON_TYPES = ['Pistooli', 'Kivääri', 'Haulikko', 'PCC', 'Muu'];
  const CALIBERS = ['9x19', '.22 LR', '.40 S&W', '.45 ACP', '.223 Rem', '5,56x45', '7,62x39', '.308 Win', '6,5 Creedmoor', '12/70', '12/76'];
  const DRILL_TEMPLATES = [
    { name: 'Bill Drill', distance: 7 },
    { name: 'El Presidente', distance: 10 },
    { name: 'Veto + 1. laukaus', distance: 7 },
    { name: 'Lippaanvaihto', distance: 7 },
    { name: 'Blake Drill', distance: 7 },
    { name: 'Doubles', distance: 7 },
    { name: 'Mozambique', distance: 7 }
  ];
  const DRY_TOPICS = ['Vedot', 'Lippaanvaihdot', 'Liipaisunhallinta', 'Siirtymät', 'Asentojen vaihdot', 'Tähtäinkuva', 'Liikkeestä ampuminen'];
  const MONTHS = ['tammikuu', 'helmikuu', 'maaliskuu', 'huhtikuu', 'toukokuu', 'kesäkuu', 'heinäkuu', 'elokuu', 'syyskuu', 'lokakuu', 'marraskuu', 'joulukuu'];
  const MONTHS_SHORT = ['tammi', 'helmi', 'maalis', 'huhti', 'touko', 'kesä', 'heinä', 'elo', 'syys', 'loka', 'marras', 'joulu'];
  const WEEKDAYS = ['sunnuntai', 'maanantai', 'tiistai', 'keskiviikko', 'torstai', 'perjantai', 'lauantai'];
  const COLORS = { amber: '#e9a23b', blue: '#5aa9e6', green: '#5cc98f', purple: '#b48ef0', red: '#ef6a6a', grey: '#6c7581' };
  const PALETTE = ['#e9a23b', '#5aa9e6', '#5cc98f', '#b48ef0', '#ef6a6a', '#e6d36a', '#6ad3d3', '#f08fc0'];

  const TABS = [
    { id: 'paivakirja', label: 'Päiväkirja', icon: 'book' },
    { id: 'asekaappi', label: 'Asekaappi', icon: 'cabinet' },
    { id: 'tilastot', label: 'Tilastot', icon: 'chart' },
    { id: 'vienti', label: 'Vienti', icon: 'export' }
  ];

  const ICONS = {
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6M9 11h4"/>',
    cabinet: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M12 3v18"/><path d="M9.5 10.5v3M14.5 10.5v3"/><path d="M6.5 21v1M17.5 21v1"/>',
    chart: '<path d="M4 20h16"/><rect x="5.5" y="12" width="3" height="5.5" rx="1"/><rect x="10.5" y="7.5" width="3" height="10" rx="1"/><rect x="15.5" y="4" width="3" height="13.5" rx="1"/>',
    export: '<path d="M12 3.5v11"/><path d="M8 7.5l4-4 4 4"/><path d="M5 12.5v6A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-6"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M16 5.5h3v1a3.5 3.5 0 0 1-3.2 3.5M8 5.5H5v1a3.5 3.5 0 0 0 3.2 3.5"/><path d="M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.8M9.8 2.8h4.4M18.6 6.9l1.4-1.4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4.5h6V7"/>',
    chevron: '<path d="M9.5 6l6 6-6 6"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/>',
    clipboard: '<rect x="5.5" y="4.5" width="13" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M9 3.5h6v2.5H9z"/><path d="M9 11h6M9 15h4"/>',
    share: '<path d="M12 3.5v11"/><path d="M8 7.5l4-4 4 4"/><path d="M5 12.5v6A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-6"/>',
    ammo: '<path d="M6 21V11c0-3 1-5.5 2-7 1 1.5 2 4 2 7v10z"/><path d="M14 21V11c0-3 1-5.5 2-7 1 1.5 2 4 2 7v10z"/><path d="M6 17h4M14 17h4"/>',
    gun: '<path d="M3 7.5h17v4h-7.5l-1 2.5H9l-1.2 6H4.3l1.4-6.5L3 11.5z"/><path d="M9 14l.6-2.5"/><path d="M20 7.5V6"/>',
    archive: '<rect x="3.5" y="4" width="17" height="4.5" rx="1"/><path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4"/>',
    cart: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
    file: '<path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/>',
    pin: '<path d="M12 21s6.5-5.2 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.8 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>',
    weather: '<path d="M8.5 17.5h9.2a3.8 3.8 0 0 0 .4-7.6 5.2 5.2 0 0 0-9.9-1.2A3.6 3.6 0 0 0 8.5 17.5z"/><path d="M8 20.5h2M12 20.5h2M16 20.5h1.5"/>',
    range: '<circle cx="12" cy="12" r="8"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'
  };

  // ---------------------------------------------------------------------------
  // Apufunktiot
  // ---------------------------------------------------------------------------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const pad = (n) => String(n).padStart(2, '0');
  const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => toISO(new Date());
  const parseISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const dateMs = (s) => parseISO(s).getTime();
  const fmtDate = (s) => { if (!s) return ''; const [y, m, d] = String(s).split('-'); return `${Number(d)}.${Number(m)}.${y}`; };
  const fmtDateLong = (d) => `${WEEKDAYS[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`;
  const addMonths = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth() + n, d.getDate()); return r; };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const nfCache = {};
  const nf = (min, max) => (nfCache[min + '-' + max] ||= new Intl.NumberFormat('fi-FI', { minimumFractionDigits: min, maximumFractionDigits: max }));
  const fmtInt = (n) => nf(0, 0).format(Math.round(Number(n) || 0));
  const fmtDec = (n, d = 1) => nf(d, d).format(Number(n) || 0);
  const fmtNumFlex = (n, max = 2) => (n == null || n === '' ? '' : nf(0, max).format(Number(n)));
  const parseNum = (v) => {
    if (v == null) return null;
    const s = String(v).trim().replace(/[\s\u00a0\u202f]/g, '').replace('%', '').replace(',', '.').replace('\u2212', '-');
    if (s === '') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  };
  const parseIntSafe = (v) => { const n = parseNum(v); return n == null ? null : Math.round(n); };
  const numInput = (n) => (n == null || n === '' ? '' : String(n).replace('.', ','));
  const norm = (s) => String(s ?? '').trim().toLowerCase();
  const sum = (arr, f) => arr.reduce((a, x) => a + (Number(f ? f(x) : x) || 0), 0);
  const uniq = (arr) => Array.from(new Set(arr.filter((x) => x != null && x !== '')));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  function parseFlexDate(input) {
    const s = String(input ?? '').trim();
    if (!s) return null;
    let y, m, d, mm;
    if ((mm = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) { y = +mm[1]; m = +mm[2]; d = +mm[3]; }
    else if ((mm = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})$/))) { d = +mm[1]; m = +mm[2]; y = +mm[3]; if (y < 100) y += 2000; }
    else return null;
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return toISO(dt);
  }

  // ---------------------------------------------------------------------------
  // Tietovarasto (localStorage, versioitu)
  // ---------------------------------------------------------------------------
  function emptyData() {
    return { version: DATA_VERSION, weapons: [], ammo: [], entries: [], purchases: [], drillTemplates: [], ranges: [], updatedAt: null };
  }

  function migrate(raw) {
    const base = emptyData();
    if (!raw || typeof raw !== 'object') return base;
    const out = { ...base, ...raw };
    for (const k of ['weapons', 'ammo', 'entries', 'purchases', 'drillTemplates', 'ranges']) {
      if (!Array.isArray(out[k])) out[k] = [];
    }
    out.version = DATA_VERSION;
    out.entries.forEach((e) => { if (!Array.isArray(e.drills)) e.drills = []; });
    out.ranges.forEach((r) => {
      if (r.lat != null) r.lat = Number(r.lat);
      if (r.lon != null) r.lon = Number(r.lon);
    });
    return out;
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? migrate(JSON.parse(raw)) : emptyData();
    } catch (err) {
      console.warn('Tietojen lataus epäonnistui', err);
      return emptyData();
    }
  }

  function saveData() {
    db.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      toast('Tallennus epäonnistui – selaimen muisti voi olla täynnä.', true);
    }
  }

  let db = loadData();

  const findWeapon = (id) => db.weapons.find((w) => w.id === id);
  const findAmmo = (id) => db.ammo.find((a) => a.id === id);
  const findRange = (id) => db.ranges.find((r) => r.id === id);
  const weaponName = (id) => (id ? (findWeapon(id)?.name || 'Poistettu ase') : '');
  const ammoName = (id) => (id ? (findAmmo(id)?.name || 'Poistettu patruuna') : '');
  const rangeName = (id) => (id ? (findRange(id)?.name || 'Poistettu rata') : '');
  const firesRounds = (e) => e.type === 'training' || e.type === 'match';
  const activeRanges = () => db.ranges.filter((r) => !r.archived);

  function sortedEntries() {
    return db.entries.slice().sort((a, b) => (b.date === a.date ? String(b.createdAt || '').localeCompare(String(a.createdAt || '')) : b.date.localeCompare(a.date)));
  }

  function weaponStats(id) {
    const w = findWeapon(id);
    const es = db.entries.filter((e) => e.weaponId === id);
    const fired = sum(es.filter(firesRounds), (e) => e.rounds);
    const last = es.reduce((m, e) => (e.date > m ? e.date : m), '');
    return {
      total: (Number(w?.baseRounds) || 0) + fired,
      fired,
      sessions: es.filter((e) => e.type === 'training').length,
      matches: es.filter((e) => e.type === 'match').length,
      dry: es.filter((e) => e.type === 'dry').length,
      last
    };
  }

  function ammoUsage(id) {
    return sum(db.entries.filter((e) => firesRounds(e) && e.ammoId === id), (e) => e.rounds);
  }

  // Varastosaldon automaattinen päivitys: jokaiseen kirjaukseen tallennetaan,
  // paljonko saldosta on vähennetty, jotta muokkaus/poisto voidaan oikaista tarkasti.
  function revertStock(entry) {
    if (!entry || !entry.stock) return;
    const a = findAmmo(entry.stock.ammoId);
    if (a && a.stock != null) a.stock += entry.stock.n;
    entry.stock = null;
  }
  function applyStock(entry) {
    entry.stock = null;
    if (!firesRounds(entry) || !entry.ammoId || !(entry.rounds > 0)) return;
    const a = findAmmo(entry.ammoId);
    if (a && a.stock != null) {
      a.stock -= entry.rounds;
      entry.stock = { ammoId: a.id, n: entry.rounds };
    }
  }

  // ---------------------------------------------------------------------------
  // UI-tila
  // ---------------------------------------------------------------------------
  const ui = {
    tab: 'paivakirja',
    diary: { q: '', type: '', disc: '', weapon: '', ammo: '', from: '', to: '', showFilters: false, limit: 60 },
    armory: { seg: 'weapons', showArchived: false },
    stats: { period: 'year', matchDisc: '', matchDiv: '', matchWeapon: '', drill: '', drillMetric: 'time', roundsBin: 'auto' },
    exp: { type: '', from: '', to: '', notes: true, selected: new Set() },
    imp: { match: null, ammo: null, diary: null }
  };

  // ---------------------------------------------------------------------------
  // Toast & dialogit
  // ---------------------------------------------------------------------------
  let toastTimer;
  function toast(msg, isError = false) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), isError ? 4200 : 2600);
  }

  function confirmDialog({ title, text = '', ok = 'OK', cancel = 'Peruuta', danger = false }) {
    return new Promise((resolve) => {
      const bd = $('#dialog-backdrop');
      const dlg = $('#dialog');
      dlg.innerHTML = `<div class="d-body"><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}</div>
        <div class="d-actions"><button type="button" data-r="0">${esc(cancel)}</button><button type="button" data-r="1" class="${danger ? 'danger' : 'strong'}">${esc(ok)}</button></div>`;
      bd.classList.add('open');
      const done = (v) => { bd.classList.remove('open'); bd.onclick = null; resolve(v); };
      bd.onclick = (e) => {
        const b = e.target.closest('button[data-r]');
        if (b) done(b.dataset.r === '1');
        else if (e.target === bd) done(false);
      };
      setTimeout(() => dlg.querySelector('button[data-r="1"]').focus(), 30);
    });
  }

  // ---------------------------------------------------------------------------
  // Alapaneeli (sheet)
  // ---------------------------------------------------------------------------
  let sheetCtx = null;
  function openSheet({ title, body, saveLabel = 'Tallenna', onSave, onMount, footer = '', ctx = {} }) {
    sheetCtx = { onSave, ...ctx };
    const sheet = $('#sheet');
    sheet.innerHTML = `
      <div class="sheet-grab"></div>
      <div class="sheet-head">
        <button type="button" class="link" data-act="sheet-close">${onSave ? 'Peruuta' : 'Sulje'}</button>
        <h2>${esc(title)}</h2>
        ${onSave ? `<button type="button" class="link strong" data-act="sheet-save">${esc(saveLabel)}</button>` : '<span class="link-spacer"></span>'}
      </div>
      <form class="sheet-body" id="sheet-form" novalidate autocomplete="off">
        ${body}
        ${onSave ? `<button type="button" class="btn primary block sheet-save" data-act="sheet-save">${esc(saveLabel)}</button>` : ''}
        ${footer ? `<div class="sheet-footer">${footer}</div>` : ''}
      </form>`;
    const form = $('#sheet-form');
    form.addEventListener('submit', (e) => { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); });
    document.body.classList.add('sheet-open');
    sheet.setAttribute('aria-hidden', 'false');
    sheet.classList.add('open');
    $('#sheet-backdrop').classList.add('open');
    if (onMount) onMount(form);
  }
  function closeSheet() {
    const sheet = $('#sheet');
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    $('#sheet-backdrop').classList.remove('open');
    document.body.classList.remove('sheet-open');
    sheetCtx = null;
  }
  async function saveSheet() {
    if (!sheetCtx || !sheetCtx.onSave || sheetCtx.saving) return;
    sheetCtx.saving = true;
    try {
      const res = await sheetCtx.onSave($('#sheet-form'));
      if (res !== false) closeSheet();
    } finally {
      if (sheetCtx) sheetCtx.saving = false;
    }
  }
  function invalid(form, name, msg) {
    const el = form.elements[name];
    if (el && el.classList) { el.classList.add('invalid'); el.focus(); el.addEventListener('input', () => el.classList.remove('invalid'), { once: true }); }
    toast(msg, true);
    return false;
  }

  // ---------------------------------------------------------------------------
  // Lomake-apurit
  // ---------------------------------------------------------------------------
  const field = (label, control, cls = '') => `<label class="field ${cls}"><span class="label">${esc(label)}</span>${control}</label>`;
  const fieldDiv = (label, control, cls = '') => `<div class="field ${cls}"><span class="label">${esc(label)}</span>${control}</div>`;
  const options = (list, value, empty) => (empty != null ? `<option value="">${esc(empty)}</option>` : '') +
    list.map((o) => { const v = typeof o === 'object' ? o.v : o; const l = typeof o === 'object' ? o.l : o; return `<option value="${esc(v)}"${String(v) === String(value ?? '') ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
  const radioSeg = (name, list, value) => `<div class="seg">${list.map((o) => `<label><input type="radio" name="${name}" value="${esc(o)}"${o === value ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
  const seg = (act, list, value) => `<div class="seg">${list.map((o) => `<button type="button" class="${o.v === value ? 'on' : ''}" data-act="${act}" data-v="${esc(o.v)}">${esc(o.l)}</button>`).join('')}</div>`;
  const datalist = (id, list) => `<datalist id="${id}">${list.map((v) => `<option value="${esc(v)}"></option>`).join('')}</datalist>`;
  const quickNums = (target, nums, withReset = true) => `<div class="quick-nums">${nums.map((n) => `<button type="button" data-act="num-add" data-target="${target}" data-n="${n}">+${n}</button>`).join('')}${withReset ? `<button type="button" class="reset" data-act="num-reset" data-target="${target}">Nollaa</button>` : ''}</div>`;

  function weaponOptions(selected, empty = '— Ei valittu —') {
    const list = db.weapons.filter((w) => !w.archived || w.id === selected);
    return options(list.map((w) => ({ v: w.id, l: `${w.name}${w.caliber ? ' (' + w.caliber + ')' : ''}${w.archived ? ' – arkistoitu' : ''}` })), selected, empty);
  }
  function ammoOptions(selected, empty = '— Ei valittu —') {
    const list = db.ammo.filter((a) => !a.archived || a.id === selected);
    return options(list.map((a) => ({ v: a.id, l: `${a.name}${a.caliber ? ' · ' + a.caliber : ''}${a.stock != null ? ' (saldo ' + fmtInt(a.stock) + ')' : ''}` })), selected, empty);
  }

  // ---------------------------------------------------------------------------
  // Renderöinti
  // ---------------------------------------------------------------------------
  function renderTabbar() {
    $('#tabbar').innerHTML = `<div class="tabbar-inner">${TABS.map((t) => `
      <button type="button" class="tab${ui.tab === t.id ? ' active' : ''}" data-act="tab" data-tab="${t.id}" aria-label="${t.label}"${ui.tab === t.id ? ' aria-current="page"' : ''}>
        ${icon(t.icon)}<span>${t.label}</span>
      </button>`).join('')}</div>`;
  }

  function render() {
    renderTabbar();
    const view = $('#view');
    if (ui.tab === 'paivakirja') { view.innerHTML = viewDiary(); renderDiaryList(); }
    else if (ui.tab === 'asekaappi') view.innerHTML = viewArmory();
    else if (ui.tab === 'tilastot') { view.innerHTML = viewStats(); drawCharts(); }
    else if (ui.tab === 'vienti') { view.innerHTML = viewExport(); renderExportPicker(); }
  }

  function setTab(tab) {
    if (!TABS.some((t) => t.id === tab)) tab = 'paivakirja';
    const changed = ui.tab !== tab;
    ui.tab = tab;
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
    render();
    if (changed) window.scrollTo(0, 0);
  }

  // ===========================================================================
  // 1. PÄIVÄKIRJA
  // ===========================================================================
  function viewDiary() {
    const now = new Date();
    const yearStart = `${now.getFullYear()}-01-01`;
    const thisYear = db.entries.filter((e) => e.date >= yearStart && e.date <= todayISO());
    const f = ui.diary;
    const activeFilters = ['type', 'disc', 'weapon', 'ammo', 'from', 'to'].filter((k) => f[k]).length;
    const hasSample = db.entries.some((e) => e.sample) || db.weapons.some((w) => w.sample);

    return `
      <header class="page-head">
        <div><p class="eyebrow">${esc(fmtDateLong(now))}</p><h1>Päiväkirja</h1></div>
      </header>

      <section class="quick-add" aria-label="Uusi kirjaus">
        ${['training', 'match', 'dry'].map((t) => `
          <button type="button" class="qa t-${t}" data-act="new-entry" data-type="${t}">
            <span class="qa-ico">${icon(TYPES[t].icon)}</span>
            <span>${TYPES[t].label}<small>${t === 'training' ? 'SRA / IPSC' : t === 'match' ? 'IPSC / SRA' : 'Ilman patruunoita'}</small></span>
          </button>`).join('')}
      </section>

      ${hasSample ? `<div class="banner"><span>${icon('sparkle', 'sm')}</span><span style="flex:1">Esimerkkidata on käytössä.</span><button type="button" class="btn small ghost" data-act="sample-clear">Poista</button></div>` : ''}

      ${db.entries.length ? `<div class="strip">
        <div class="pill">Vuonna ${now.getFullYear()}: <b>${fmtInt(thisYear.filter(firesRounds).length)}</b> ampumakertaa</div>
        <div class="pill"><b>${fmtInt(sum(thisYear.filter(firesRounds), (e) => e.rounds))}</b> laukausta</div>
        <div class="pill"><b>${fmtInt(thisYear.filter((e) => e.type === 'match').length)}</b> kisaa</div>
        <div class="pill"><b>${fmtInt(sum(thisYear.filter((e) => e.type === 'dry'), (e) => e.duration))}</b> min kuivaa</div>
      </div>` : ''}

      ${db.entries.length ? `
      <div class="search-row">
        <label class="search">${icon('search', 'sm')}<input type="search" placeholder="Hae kirjauksista" value="${esc(f.q)}" data-bind="diary.q" enterkeyhint="search" aria-label="Hae kirjauksista"></label>
        <button type="button" class="icon-btn${f.showFilters || activeFilters ? ' on' : ''}" data-act="toggle-filters" aria-label="Suodattimet">${icon('filter')}${activeFilters ? `<span class="dot">${activeFilters}</span>` : ''}</button>
      </div>
      ${f.showFilters ? diaryFilters() : ''}` : ''}

      <div id="diary-list"></div>
    `;
  }

  function diaryFilters() {
    const f = ui.diary;
    return `<div class="filters">
      ${field('Tyyppi', `<select data-bind="diary.type">${options(Object.entries(TYPES).map(([v, t]) => ({ v, l: t.label })), f.type, 'Kaikki')}</select>`)}
      ${field('Laji', `<select data-bind="diary.disc">${options(['IPSC', 'SRA', 'Muu'], f.disc, 'Kaikki')}</select>`)}
      ${field('Ase', `<select data-bind="diary.weapon">${options(db.weapons.map((w) => ({ v: w.id, l: w.name })), f.weapon, 'Kaikki')}</select>`)}
      ${field('Patruuna', `<select data-bind="diary.ammo">${options(db.ammo.map((a) => ({ v: a.id, l: a.name })), f.ammo, 'Kaikki')}</select>`)}
      ${field('Alkaen', `<input type="date" value="${esc(f.from)}" data-bind="diary.from">`)}
      ${field('Päättyen', `<input type="date" value="${esc(f.to)}" data-bind="diary.to">`)}
      <button type="button" class="btn small full" data-act="clear-filters">Tyhjennä suodattimet</button>
    </div>`;
  }

  function entrySearchText(e) {
    return [TYPES[e.type]?.label, e.discipline, weaponName(e.weaponId), ammoName(e.ammoId), e.location, e.notes, e.name, e.division, e.level, e.topic, fmtDate(e.date),
      ...(e.drills || []).map((d) => d.name)].filter(Boolean).join(' ').toLowerCase();
  }

  function filterEntries(list, f) {
    const q = norm(f.q);
    return list.filter((e) => {
      if (f.type && e.type !== f.type) return false;
      if (f.disc && e.discipline !== f.disc) return false;
      if (f.weapon && e.weaponId !== f.weapon) return false;
      if (f.ammo && e.ammoId !== f.ammo) return false;
      if (f.from && e.date < f.from) return false;
      if (f.to && e.date > f.to) return false;
      if (q && !entrySearchText(e).includes(q)) return false;
      return true;
    });
  }

  function drillSummary(d) {
    const parts = [];
    if (d.time != null) parts.push(`${fmtNumFlex(d.time, 2)} s`);
    if (d.hf != null) parts.push(`HF ${fmtNumFlex(d.hf, 2)}`);
    return `${d.name}${parts.length ? ' ' + parts.join(' / ') : ''}`;
  }

  function entryRow(e) {
    const t = TYPES[e.type] || TYPES.training;
    let title, end = '', sub = '';
    const meta = [fmtDate(e.date)];
    if (e.type === 'training') {
      title = `Ratatreeni${e.discipline ? ' · ' + e.discipline : ''}`;
      if (e.weaponId) meta.push(weaponName(e.weaponId));
      if (e.location) meta.push(e.location);
      end = `<div class="big">${fmtInt(e.rounds)}</div><div class="unit">laukausta</div>`;
      if (e.drills?.length) sub = e.drills.map(drillSummary).join(' · ');
      else if (e.notes) sub = e.notes;
      if (e.weather && AmpumaGeo.weatherLabel(e.weather)) sub = [sub, AmpumaGeo.weatherLabel(e.weather)].filter(Boolean).join(' · ');
    } else if (e.type === 'match') {
      title = e.name || 'Kilpailu';
      meta.push(`${e.discipline || ''}${e.division ? ' ' + e.division : ''}`.trim());
      if (e.level) meta.push(e.level);
      if (e.location) meta.push(e.location);
      end = e.percent != null ? `<div class="big">${fmtDec(e.percent, 2)} %</div><div class="unit">${e.place ? `${e.place}${e.competitors ? ' / ' + e.competitors : ''}` : 'tulos'}</div>`
        : `<div class="big">${fmtInt(e.rounds)}</div><div class="unit">laukausta</div>`;
      sub = [weaponName(e.weaponId), e.notes, e.weather ? AmpumaGeo.weatherLabel(e.weather) : ''].filter(Boolean).join(' · ');
    } else {
      title = e.topic ? `Kuiva · ${e.topic}` : 'Kuivaharjoittelu';
      if (e.weaponId) meta.push(weaponName(e.weaponId));
      end = `<div class="big">${fmtInt(e.duration)}</div><div class="unit">min</div>`;
      sub = e.notes || '';
    }
    return `<button type="button" class="row" data-act="edit-entry" data-id="${esc(e.id)}">
      <span class="bubble t-${e.type}">${icon(t.icon)}</span>
      <span class="row-main">
        <span class="row-title" style="display:block">${esc(title)}${e.sample ? '<span class="tag purple">esim.</span>' : ''}</span>
        <span class="row-meta" style="display:block">${esc(meta.filter(Boolean).join(' · '))}</span>
        ${sub ? `<span class="row-sub" style="display:block">${esc(sub)}</span>` : ''}
      </span>
      <span class="row-end">${end}</span>
    </button>`;
  }

  function renderDiaryList() {
    const host = $('#diary-list');
    if (!host) return;
    if (!db.entries.length) {
      host.innerHTML = `<div class="card empty" style="margin-top:18px">
        ${icon('book')}
        <h3>Päiväkirja on tyhjä</h3>
        <p>Aloita kirjaamalla ensimmäinen ratatreeni, kilpailu tai kuivaharjoitus yllä olevista painikkeista. Lisää aseet ja patruunat Asekaappiin.</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn" data-act="goto-armory">${icon('cabinet', 'sm')} Asekaappiin</button>
          <button type="button" class="btn" data-act="sample-load">${icon('sparkle', 'sm')} Lataa esimerkkidata</button>
        </div>
      </div>`;
      return;
    }
    const list = filterEntries(sortedEntries(), ui.diary);
    if (!list.length) {
      host.innerHTML = `<div class="card empty" style="margin-top:18px">${icon('search')}<h3>Ei osumia</h3><p>Yksikään kirjaus ei vastaa hakua tai suodattimia.</p><button type="button" class="btn" data-act="clear-filters">Tyhjennä haku ja suodattimet</button></div>`;
      return;
    }
    const shown = list.slice(0, ui.diary.limit);
    const groups = [];
    for (const e of shown) {
      const key = e.date.slice(0, 7);
      let g = groups[groups.length - 1];
      if (!g || g.key !== key) { g = { key, items: [] }; groups.push(g); }
      g.items.push(e);
    }
    const monthTotals = {};
    for (const e of list) {
      const k = e.date.slice(0, 7);
      monthTotals[k] ||= { n: 0, r: 0 };
      monthTotals[k].n++;
      if (firesRounds(e)) monthTotals[k].r += Number(e.rounds) || 0;
    }
    host.innerHTML = groups.map((g) => {
      const [y, m] = g.key.split('-').map(Number);
      const tot = monthTotals[g.key];
      return `<div class="month-head"><span>${MONTHS[m - 1]} ${y}</span><span>${tot.n} kirjausta · ${fmtInt(tot.r)} ls</span></div>
        <div class="list">${g.items.map(entryRow).join('')}</div>`;
    }).join('') + (list.length > shown.length
      ? `<button type="button" class="btn block more" data-act="more-entries">Näytä lisää (${fmtInt(list.length - shown.length)} jäljellä)</button>`
      : `<p class="faint small" style="text-align:center;margin-top:16px">${fmtInt(list.length)} kirjausta</p>`);
  }

  // ---------- Kirjauslomake ----------
  function lastEntryOfType(type) {
    return sortedEntries().find((e) => e.type === type);
  }
  function recentLocations() {
    return uniq(sortedEntries().map((e) => e.location)).slice(0, 30);
  }

  function newEntryDefaults(type) {
    const last = lastEntryOfType(type) || sortedEntries().find((e) => e.weaponId);
    const e = { type, date: todayISO(), drills: [] };
    if (last) {
      e.weaponId = last.weaponId && findWeapon(last.weaponId) && !findWeapon(last.weaponId).archived ? last.weaponId : '';
      if (type !== 'dry') e.ammoId = last.ammoId && findAmmo(last.ammoId) && !findAmmo(last.ammoId).archived ? last.ammoId : '';
      if (type === 'training') e.discipline = last.discipline;
      if (type === 'match') { e.discipline = last.discipline; e.division = last.division; }
    }
    if (type === 'training') { e.discipline ||= 'IPSC'; e.rounds = 0; }
    if (type === 'match') { e.discipline ||= 'IPSC'; e.level = 'Level I'; }
    if (type === 'dry') e.duration = 15;
    return e;
  }

  function openEntrySheet(type, entry, opts = {}) {
    const isEdit = !!(entry && entry.id) && !opts.copy;
    const e = entry ? JSON.parse(JSON.stringify(entry)) : newEntryDefaults(type);
    if (opts.copy) { delete e.id; e.date = todayISO(); e.sample = false; e.stock = null; }
    const drills = (e.drills || []).map((d) => ({ ...d }));
    const t = TYPES[type];

    let body = `<input type="hidden" name="type" value="${type}">`;
    body += field('Päivämäärä', `<input type="date" name="date" value="${esc(e.date)}" required>`);

    if (type === 'training') {
      body += fieldDiv('Laji', radioSeg('discipline', TRAINING_DISCIPLINES, e.discipline || 'IPSC'));
      body += weaponAmmoFields(e);
      body += roundsField(e.rounds);
      body += locationWeatherFields(e);
      body += `<div class="field"><span class="label">Mitatut vakioharjoitteet (drillit)</span><div class="drills" id="drills"></div>
        <div class="drill-add">
          <select id="drill-pick" aria-label="Valitse harjoite">${drillPickOptions()}</select>
          <button type="button" class="btn" data-act="drill-add">${icon('plus', 'sm')} Lisää</button>
        </div>
        <input type="text" id="drill-custom" class="hidden" placeholder="Oman harjoitteen nimi" style="margin-top:8px">
      </div>`;
    } else if (type === 'match') {
      const names = uniq(db.entries.filter((x) => x.type === 'match').map((x) => x.name));
      body += field('Kisan nimi', `<input type="text" name="name" list="dl-mname" value="${esc(e.name || '')}" placeholder="esim. Hyvinkää Open">${datalist('dl-mname', names)}`);
      body += fieldDiv('Laji', radioSeg('discipline', MATCH_DISCIPLINES, e.discipline || 'IPSC'));
      body += `<div class="grid-2">
        ${field('Divisioona / luokka', `<input type="text" name="division" list="dl-div" value="${esc(e.division || '')}" placeholder="Production">${datalist('dl-div', uniq([...DIVISIONS, ...db.entries.map((x) => x.division)]))}`)}
        ${field('Kisataso', `<select name="level">${options(MATCH_LEVELS, e.level || '', '—')}</select>`)}
      </div>`;
      body += `<div class="grid-2">
        ${field('Tulosprosentti', `<div class="input-suffix"><input type="text" inputmode="decimal" name="percent" value="${esc(numInput(e.percent))}" placeholder="78,45"><span>%</span></div>`)}
        ${field('Sijoitus / osallistujat', `<div class="pair"><input type="text" inputmode="numeric" name="place" value="${esc(e.place ?? '')}" placeholder="12" aria-label="Sijoitus"><span>/</span><input type="text" inputmode="numeric" name="competitors" value="${esc(e.competitors ?? '')}" placeholder="48" aria-label="Osallistujat"></div>`)}
      </div>`;
      body += weaponAmmoFields(e);
      body += roundsField(e.rounds);
      body += locationWeatherFields(e, { optionalPlace: true });
    } else {
      body += `<div class="field"><span class="label">Kesto (min)</span><input type="text" inputmode="numeric" name="duration" value="${esc(e.duration ?? '')}" placeholder="15">${quickNums('duration', [5, 10, 15, 30])}</div>`;
      body += field('Ase', `<select name="weaponId">${weaponOptions(e.weaponId)}</select>`);
      const topics = uniq([...db.entries.filter((x) => x.type === 'dry').map((x) => x.topic), ...DRY_TOPICS]);
      body += field('Harjoite / teema', `<input type="text" name="topic" list="dl-topic" value="${esc(e.topic || '')}" placeholder="esim. Vedot ja lippaanvaihdot">${datalist('dl-topic', topics)}`);
      body += `<p class="faint small" style="margin:-6px 2px 14px">Kuivaharjoittelu ei kuluta patruunoita eikä kasvata aseen laukausmäärää.</p>`;
    }
    body += field('Muistiinpanot', `<textarea name="notes" rows="3" placeholder="Mikä toimi, mitä kehitettävää?">${esc(e.notes || '')}</textarea>`);

    const footer = isEdit ? `
      <button type="button" class="btn" data-act="entry-copy">${icon('copy', 'sm')} Kopioi uudeksi</button>
      <button type="button" class="btn danger" data-act="entry-delete">${icon('trash', 'sm')} Poista</button>` : '';

    openSheet({
      title: isEdit ? `Muokkaa: ${t.label}` : opts.copy ? `Kopio: ${t.label}` : `Uusi ${t.label.toLowerCase()}`,
      body,
      footer,
      ctx: {
        kind: 'entry', type, id: isEdit ? e.id : null, drills,
        entry: isEdit ? entry : null,
        geo: e.geo ? { ...e.geo } : null,
        weather: e.weather ? { ...e.weather } : null,
        askedLocation: !!(e.geo || e.rangeId || opts.copy)
      },
      onSave: (form) => saveEntryFromForm(form),
      onMount: () => { renderDrills(); updateLocStatus(); }
    });
  }

  function rangeOptions(selected, empty = '— Ei tallennettua rataa —') {
    const list = db.ranges.filter((r) => !r.archived || r.id === selected);
    return options(list.map((r) => ({
      v: r.id,
      l: `${r.name}${r.lat != null ? '' : ' (ei koordinaatteja)'}${r.archived ? ' – arkistoitu' : ''}`
    })), selected, empty);
  }

  function locationWeatherFields(e, { optionalPlace = false } = {}) {
    const locs = recentLocations();
    const weatherTxt = e.weather ? AmpumaGeo.weatherLabel(e.weather) : '';
    return `
      <div class="loc-panel" id="loc-panel">
        <span class="label">Ampumarata & sijainti</span>
        ${field('Tallennettu rata', `<select name="rangeId" data-act-change="range-pick">${rangeOptions(e.rangeId)}</select>`)}
        ${field(optionalPlace ? 'Paikka (vapaaehtoinen)' : 'Rata / paikka', `<input type="text" name="location" list="dl-loc" value="${esc(e.location || '')}" placeholder="esim. Hyvinkään ampumarata">${datalist('dl-loc', uniq([...locs, ...activeRanges().map((r) => r.name)]))}`)}
        ${locs.length ? `<div class="chips" style="margin:-4px 0 10px">${locs.slice(0, 5).map((l) => `<button type="button" class="chip" data-act="set-field" data-name="location" data-v="${esc(l)}">${esc(l)}</button>`).join('')}</div>` : ''}
        <div class="btn-row" style="margin-top:0">
          <button type="button" class="btn" data-act="use-location">${icon('pin', 'sm')} Käytä sijaintiani</button>
          <button type="button" class="btn" data-act="fetch-weather">${icon('weather', 'sm')} Hae sää</button>
        </div>
        <div class="loc-status" id="loc-status"></div>
        <div id="nearby-ranges" class="nearby-list"></div>
        <div id="weather-view">${weatherTxt ? `<div class="weather-pill">${icon('weather', 'sm')}<span>${esc(weatherTxt)}</span></div>` : ''}</div>
        <input type="hidden" name="geoLat" value="${esc(e.geo?.lat ?? '')}">
        <input type="hidden" name="geoLon" value="${esc(e.geo?.lon ?? '')}">
        <input type="hidden" name="geoAcc" value="${esc(e.geo?.accuracy ?? '')}">
        <input type="hidden" name="wxTemp" value="${esc(numInput(e.weather?.tempC))}">
        <input type="hidden" name="wxWind" value="${esc(numInput(e.weather?.windMs))}">
        <input type="hidden" name="wxDir" value="${esc(e.weather?.windDir ?? '')}">
        <input type="hidden" name="wxAt" value="${esc(e.weather?.fetchedAt || '')}">
        <input type="hidden" name="wxSrc" value="${esc(e.weather?.source || '')}">
        <p class="faint tiny" style="margin:8px 2px 0">Sijainti kysytään tallentaessa, jos et ole vielä jakanut sitä. Sää haetaan Open-Meteosta (lämpö + tuuli).</p>
      </div>`;
  }

  function updateLocStatus() {
    const el = $('#loc-status');
    if (!el || !sheetCtx) return;
    const form = $('#sheet-form');
    const g = sheetCtx.geo;
    const parts = [];
    if (g && g.lat != null) {
      parts.push(`Sijainti: ${Number(g.lat).toFixed(5)}, ${Number(g.lon).toFixed(5)}`);
      if (g.accuracy) parts.push(`±${Math.round(g.accuracy)} m`);
    }
    const rid = form?.elements.rangeId?.value;
    if (rid && findRange(rid)) parts.push(`Rata: ${findRange(rid).name}`);
    el.innerHTML = parts.length ? `<strong>${esc(parts.join(' · '))}</strong>` : 'Sijaintia ei ole vielä liitetty.';
    const wv = $('#weather-view');
    if (wv) {
      const label = AmpumaGeo.weatherLabel(sheetCtx.weather);
      wv.innerHTML = label ? `<div class="weather-pill">${icon('weather', 'sm')}<span>${esc(label)}</span></div>` : '';
    }
  }

  function writeGeoToForm(geo) {
    const form = $('#sheet-form');
    if (!form) return;
    form.elements.geoLat.value = geo?.lat ?? '';
    form.elements.geoLon.value = geo?.lon ?? '';
    form.elements.geoAcc.value = geo?.accuracy ?? '';
    sheetCtx.geo = geo ? { ...geo } : null;
  }

  function writeWeatherToForm(w) {
    const form = $('#sheet-form');
    if (!form) return;
    form.elements.wxTemp.value = w?.tempC != null ? String(w.tempC).replace('.', ',') : '';
    form.elements.wxWind.value = w?.windMs != null ? String(w.windMs).replace('.', ',') : '';
    form.elements.wxDir.value = w?.windDir ?? '';
    form.elements.wxAt.value = w?.fetchedAt || '';
    form.elements.wxSrc.value = w?.source || '';
    sheetCtx.weather = w ? { ...w } : null;
    updateLocStatus();
  }

  function applyRangeToForm(range, { setLocation = true } = {}) {
    const form = $('#sheet-form');
    if (!form || !range) return;
    form.elements.rangeId.value = range.id;
    if (setLocation) form.elements.location.value = range.name;
    if (range.lat != null && range.lon != null) {
      writeGeoToForm({ lat: range.lat, lon: range.lon, accuracy: null, fromRange: true });
    }
    updateLocStatus();
  }

  async function useCurrentLocation({ askWeather = true } = {}) {
    const form = $('#sheet-form');
    if (!form || !sheetCtx) return false;
    const panel = $('#loc-panel');
    panel?.classList.add('busy');
    try {
      toast('Haetaan sijaintia…');
      const pos = await AmpumaGeo.getPosition();
      writeGeoToForm(pos);
      sheetCtx.askedLocation = true;
      updateLocStatus();

      const nearby = AmpumaGeo.nearestRanges(pos, db.ranges, { maxKm: NEAR_RANGE_KM, limit: 5 });
      const host = $('#nearby-ranges');
      if (host) {
        host.innerHTML = nearby.length
          ? nearby.map(({ range, km }) => `<button type="button" class="nearby-item" data-act="pick-nearby" data-id="${esc(range.id)}"><span>${esc(range.name)}</span><span class="km">${esc(AmpumaGeo.fmtKm(km))}</span></button>`).join('')
            + `<button type="button" class="btn small" style="margin-top:4px" data-act="save-as-range">${icon('plus', 'sm')} Tallenna tämä paikka uutena ratana</button>`
          : `<p class="faint small" style="margin:4px 0">Ei tallennettuja ratoja ${NEAR_RANGE_KM} km säteellä.</p>
             <button type="button" class="btn small" data-act="save-as-range">${icon('plus', 'sm')} Tallenna tämä paikka uutena ratana</button>`;
      }

      if (nearby[0] && nearby[0].km <= 8) {
        const top = nearby[0];
        const use = await confirmDialog({
          title: 'Lähin ampumarata',
          text: `${top.range.name}\nEtäisyys noin ${AmpumaGeo.fmtKm(top.km)}.\n\nKäytetäänkö tätä rataa kirjauksessa?`,
          ok: 'Käytä',
          cancel: 'Ei'
        });
        if (use) applyRangeToForm(top.range);
      }

      if (askWeather) {
        const date = form.elements.date?.value || todayISO();
        await fetchWeatherForForm(pos.lat, pos.lon, date);
      } else {
        toast('Sijainti liitetty');
      }
      return true;
    } catch (err) {
      toast(err.message || 'Sijaintia ei saatu.', true);
      return false;
    } finally {
      panel?.classList.remove('busy');
      updateLocStatus();
    }
  }

  async function fetchWeatherForForm(lat, lon, date) {
    try {
      toast('Haetaan säätä…');
      const w = await AmpumaGeo.fetchWeather(lat, lon, date);
      writeWeatherToForm(w);
      toast(`Sää: ${AmpumaGeo.weatherLabel(w)}`);
      return w;
    } catch (err) {
      toast(err.message || 'Säätä ei saatu (tarvitaan netti).', true);
      return null;
    }
  }

  async function ensureLocationOnSave(form, type) {
    if (type !== 'training' && type !== 'match') return true;
    if (sheetCtx.askedLocation) return true;
    if (sheetCtx.geo || form.elements.rangeId?.value || form.elements.geoLat?.value) {
      sheetCtx.askedLocation = true;
      return true;
    }
    const ask = await confirmDialog({
      title: 'Liitetäänkö sijainti?',
      text: 'Sijainnin perusteella ehdotetaan lähintä tallennettua ampumarataa ja haetaan sää (lämpö + tuuli). Voit ohittaa.',
      ok: 'Kysy sijainti',
      cancel: 'Ohita'
    });
    sheetCtx.askedLocation = true;
    if (!ask) return true;
    await useCurrentLocation({ askWeather: true });
    return true;
  }

  function weaponAmmoFields(e) {
    const noW = !db.weapons.some((w) => !w.archived);
    const noA = !db.ammo.some((a) => !a.archived);
    return `<div class="grid-2">
      ${field('Ase', `<select name="weaponId" data-auto-ammo="1">${weaponOptions(e.weaponId)}</select>`)}
      ${field('Patruuna', `<select name="ammoId">${ammoOptions(e.ammoId)}</select>`)}
    </div>${noW || noA ? `<p class="faint small" style="margin:-6px 2px 14px">Vinkki: lisää ${noW ? 'aseet' : ''}${noW && noA ? ' ja ' : ''}${noA ? 'patruunat' : ''} Asekaappi-välilehdellä, niin laukausmäärät ja saldot päivittyvät automaattisesti.</p>` : ''}`;
  }

  function roundsField(v) {
    return `<div class="field"><span class="label">Laukausmäärä</span><input type="text" inputmode="numeric" name="rounds" value="${esc(v ?? '')}" placeholder="0">${quickNums('rounds', [10, 25, 50, 100])}</div>`;
  }

  function drillNames() {
    return uniq([...DRILL_TEMPLATES.map((d) => d.name), ...db.drillTemplates.map((d) => d.name)]);
  }
  function drillPickOptions() {
    return `<optgroup label="Valmiit pohjat">${DRILL_TEMPLATES.map((d) => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('')}</optgroup>
      ${db.drillTemplates.length ? `<optgroup label="Omat harjoitteet">${db.drillTemplates.map((d) => `<option value="${esc(d.name)}">${esc(d.name)}</option>`).join('')}</optgroup>` : ''}
      <option value="__custom">+ Oma harjoite…</option>`;
  }

  function renderDrills() {
    const host = $('#drills');
    if (!host || !sheetCtx) return;
    const ds = sheetCtx.drills;
    host.innerHTML = ds.length ? ds.map((d, i) => `
      <div class="drill">
        <div class="drill-head"><strong>${esc(d.name)}</strong><button type="button" class="icon-btn sm" data-act="drill-remove" data-idx="${i}" aria-label="Poista harjoite">${icon('close', 'sm')}</button></div>
        <div class="grid-4">
          <label class="mini">Aika (s)<input type="text" inputmode="decimal" data-drill="${i}" data-field="time" value="${esc(numInput(d.time))}" placeholder="2,35"></label>
          <label class="mini">Osumat / pisteet<input type="text" inputmode="decimal" data-drill="${i}" data-field="points" value="${esc(numInput(d.points))}" placeholder="30"></label>
          <label class="mini">Hit Factor<input type="text" inputmode="decimal" data-drill="${i}" data-field="hf" value="${esc(numInput(d.hf))}" placeholder="12,8"><button type="button" class="hf-calc" data-act="calc-hf" data-idx="${i}">= pisteet / aika</button></label>
          <label class="mini">Etäisyys (m)<input type="text" inputmode="decimal" data-drill="${i}" data-field="distance" value="${esc(numInput(d.distance))}" placeholder="7"></label>
        </div>
      </div>`).join('') : '<p class="faint small" style="margin:0 2px 10px">Ei harjoitteita. Valitse pohja ja paina Lisää.</p>';
  }

  async function saveEntryFromForm(form) {
    const fd = new FormData(form);
    const g = (k) => (fd.get(k) ?? '').toString().trim();
    const type = g('type');
    const date = g('date');
    if (!parseFlexDate(date)) return invalid(form, 'date', 'Anna päivämäärä.');

    await ensureLocationOnSave(form, type);

    const e = { type, date, notes: g('notes'), weaponId: g('weaponId') };
    if (type === 'training' || type === 'match') {
      e.discipline = g('discipline');
      e.ammoId = g('ammoId');
      const r = g('rounds');
      e.rounds = r === '' ? 0 : parseIntSafe(r);
      if (e.rounds == null || e.rounds < 0) return invalid(form, 'rounds', 'Laukausmäärän pitää olla positiivinen luku.');
      e.location = g('location');
      e.rangeId = g('rangeId') || null;
      if (e.rangeId && !e.location && findRange(e.rangeId)) e.location = findRange(e.rangeId).name;
      const lat = parseNum(g('geoLat'));
      const lon = parseNum(g('geoLon'));
      e.geo = (lat != null && lon != null) ? { lat, lon, accuracy: parseNum(g('geoAcc')) } : (sheetCtx.geo || null);
      const tempC = parseNum(g('wxTemp'));
      const windMs = parseNum(g('wxWind'));
      if (tempC != null || windMs != null || sheetCtx.weather) {
        e.weather = {
          tempC: tempC ?? sheetCtx.weather?.tempC ?? null,
          windMs: windMs ?? sheetCtx.weather?.windMs ?? null,
          windDir: parseIntSafe(g('wxDir')) ?? sheetCtx.weather?.windDir ?? null,
          fetchedAt: g('wxAt') || sheetCtx.weather?.fetchedAt || null,
          source: g('wxSrc') || sheetCtx.weather?.source || null
        };
      } else e.weather = null;
    }
    if (type === 'training') {
      e.drills = sheetCtx.drills
        .map((d) => ({ name: d.name, time: parseNum(d.time), points: parseNum(d.points), hf: parseNum(d.hf), distance: parseNum(d.distance) }))
        .filter((d) => d.name);
    }
    if (type === 'match') {
      e.name = g('name');
      if (!e.name) return invalid(form, 'name', 'Anna kisan nimi.');
      e.division = g('division');
      e.level = g('level');
      const p = g('percent');
      e.percent = p === '' ? null : parseNum(p);
      if (p !== '' && (e.percent == null || e.percent < 0 || e.percent > 100)) return invalid(form, 'percent', 'Tulosprosentin pitää olla 0–100.');
      e.place = g('place') === '' ? null : parseIntSafe(g('place'));
      e.competitors = g('competitors') === '' ? null : parseIntSafe(g('competitors'));
      if (e.place != null && e.competitors != null && e.place > e.competitors) return invalid(form, 'place', 'Sijoitus ei voi olla suurempi kuin osallistujamäärä.');
    }
    if (type === 'dry') {
      e.duration = parseIntSafe(g('duration')) || 0;
      if (e.duration <= 0) return invalid(form, 'duration', 'Anna kesto minuutteina.');
      e.topic = g('topic');
    }

    const nowIso = new Date().toISOString();
    let msg;
    if (sheetCtx.id) {
      const idx = db.entries.findIndex((x) => x.id === sheetCtx.id);
      const old = db.entries[idx];
      revertStock(old);
      const merged = { ...e, id: old.id, createdAt: old.createdAt, updatedAt: nowIso, sample: old.sample || undefined };
      applyStock(merged);
      db.entries[idx] = merged;
      msg = 'Kirjaus päivitetty';
      if (merged.stock) msg += ` · saldo ${fmtInt(findAmmo(merged.stock.ammoId).stock)} kpl`;
    } else {
      const ne = { ...e, id: uid(), createdAt: nowIso, updatedAt: nowIso };
      applyStock(ne);
      db.entries.push(ne);
      msg = `${TYPES[type].label} tallennettu`;
      if (ne.stock) msg += ` · saldo ${fmtInt(findAmmo(ne.stock.ammoId).stock)} kpl`;
    }
    saveData();
    toast(msg);
    render();
    return true;
  }

  async function deleteEntry(id) {
    const e = db.entries.find((x) => x.id === id);
    if (!e) return;
    const ok = await confirmDialog({ title: 'Poistetaanko kirjaus?', text: `${TYPES[e.type].label} ${fmtDate(e.date)}${e.stock ? `\nPatruunasaldoon palautetaan ${fmtInt(e.stock.n)} kpl.` : ''}`, ok: 'Poista', danger: true });
    if (!ok) return;
    revertStock(e);
    db.entries = db.entries.filter((x) => x.id !== id);
    saveData();
    closeSheet();
    toast('Kirjaus poistettu');
    render();
  }

  // ===========================================================================
  // 2. ASEKAAPPI
  // ===========================================================================
  function viewArmory() {
    const a = ui.armory;
    const nW = db.weapons.filter((w) => !w.archived).length;
    const nA = db.ammo.filter((x) => !x.archived).length;
    const nR = db.ranges.filter((r) => !r.archived).length;
    const addAct = a.seg === 'weapons' ? 'new-weapon' : a.seg === 'ammo' ? 'new-ammo' : 'new-range';
    const addLabel = a.seg === 'weapons' ? 'Lisää ase' : a.seg === 'ammo' ? 'Lisää patruuna' : 'Lisää rata';
    return `
      <header class="page-head">
        <div><p class="eyebrow">Kalusto & inventaario</p><h1>Asekaappi</h1></div>
        <button type="button" class="icon-btn on" data-act="${addAct}" aria-label="${addLabel}">${icon('plus')}</button>
      </header>
      ${seg('armory-seg', [
        { v: 'weapons', l: `Aseet (${nW})` },
        { v: 'ammo', l: `Patruunat (${nA})` },
        { v: 'ranges', l: `Radat (${nR})` }
      ], a.seg)}
      <div style="height:14px"></div>
      ${a.seg === 'weapons' ? weaponList() : a.seg === 'ammo' ? ammoList() : rangeList()}
    `;
  }

  function archivedToggle(count) {
    if (!count) return '';
    return `<button type="button" class="btn small ghost block" style="margin-top:4px" data-act="toggle-archived">${ui.armory.showArchived ? 'Piilota arkistoidut' : `Näytä arkistoidut (${count})`}</button>`;
  }

  function weaponList() {
    const list = db.weapons.filter((w) => ui.armory.showArchived || !w.archived);
    const archived = db.weapons.filter((w) => w.archived).length;
    if (!db.weapons.length) {
      return `<div class="card empty">${icon('gun')}<h3>Ei vielä aseita</h3><p>Lisää omat aseesi, niin sovellus laskee automaattisesti jokaisen aseen kokonaislaukausmäärän.</p><button type="button" class="btn primary" data-act="new-weapon">${icon('plus', 'sm')} Lisää ase</button></div>`;
    }
    const sorted = list.slice().sort((x, y) => (x.archived - y.archived) || x.name.localeCompare(y.name, 'fi'));
    return sorted.map((w) => {
      const s = weaponStats(w.id);
      return `<div class="card item-card" data-act="edit-weapon" data-id="${esc(w.id)}" role="button" tabindex="0">
        <div class="item-head">
          <span class="bubble neutral">${icon('gun')}</span>
          <div class="row-main">
            <div class="row-title">${esc(w.name)}${w.archived ? '<span class="tag">arkistoitu</span>' : ''}${w.sample ? '<span class="tag purple">esim.</span>' : ''}</div>
            <div class="row-meta">${esc([w.type, w.caliber].filter(Boolean).join(' · '))}</div>
          </div>
          ${icon('chevron', 'sm chev')}
        </div>
        <div class="kv">
          <div><b>${fmtInt(s.total)}</b><span>laukausta yht.</span></div>
          <div><b>${s.last ? fmtDate(s.last) : '–'}</b><span>viimeksi käytetty</span></div>
          <div><b>${fmtInt(s.sessions + s.matches)}</b><span>${s.matches ? `kertaa · ${s.matches} kisaa` : 'ampumakertaa'}</span></div>
        </div>
      </div>`;
    }).join('') + archivedToggle(archived);
  }

  function ammoList() {
    const list = db.ammo.filter((a) => ui.armory.showArchived || !a.archived);
    const archived = db.ammo.filter((a) => a.archived).length;
    if (!db.ammo.length) {
      return `<div class="card empty">${icon('ammo')}<h3>Ei vielä patruunoita</h3><p>Lisää käyttämäsi patruunat. Jos annat varastosaldon, ammutut laukaukset vähennetään siitä automaattisesti.</p><button type="button" class="btn primary" data-act="new-ammo">${icon('plus', 'sm')} Lisää patruuna</button></div>`;
    }
    const sorted = list.slice().sort((x, y) => (x.archived - y.archived) || x.name.localeCompare(y.name, 'fi'));
    return sorted.map((a) => {
      const used = ammoUsage(a.id);
      return `<div class="card item-card" data-act="edit-ammo" data-id="${esc(a.id)}" role="button" tabindex="0">
        <div class="item-head">
          <span class="bubble neutral">${icon('ammo')}</span>
          <div class="row-main">
            <div class="row-title">${esc(a.name)}${a.archived ? '<span class="tag">arkistoitu</span>' : ''}${a.sample ? '<span class="tag purple">esim.</span>' : ''}</div>
            <div class="row-meta">${esc([a.caliber, a.bullet].filter(Boolean).join(' · ') || '—')}</div>
          </div>
          <div class="row-end">
            ${a.stock != null ? `<div class="stock-big${a.stock < 0 ? ' neg' : ''}">${fmtInt(a.stock)}</div><div class="unit muted tiny">kpl varastossa</div>` : '<div class="muted small">Ei saldo-<br>seurantaa</div>'}
          </div>
        </div>
        <div class="btn-row">
          <span class="muted small" style="flex:1;align-self:center">Ammuttu yht. ${fmtInt(used)} kpl</span>
          <button type="button" class="btn small" data-act="purchase" data-id="${esc(a.id)}">${icon('cart', 'sm')} Lisää saldoa</button>
        </div>
      </div>`;
    }).join('') + archivedToggle(archived);
  }

  function rangeList() {
    const list = db.ranges.filter((r) => ui.armory.showArchived || !r.archived);
    const archived = db.ranges.filter((r) => r.archived).length;
    if (!db.ranges.length) {
      return `<div class="card empty">${icon('range')}<h3>Ei vielä ampumaratoja</h3><p>Tallenna käyttämäsi radat. Kirjauksen yhteydessä sijainti ehdottaa lähintä rataa ja hakee sään.</p><button type="button" class="btn primary" data-act="new-range">${icon('plus', 'sm')} Lisää rata</button></div>`;
    }
    const sorted = list.slice().sort((x, y) => (x.archived - y.archived) || x.name.localeCompare(y.name, 'fi'));
    return sorted.map((r) => {
      const used = db.entries.filter((e) => e.rangeId === r.id || (!e.rangeId && e.location && norm(e.location) === norm(r.name))).length;
      const last = db.entries.filter((e) => e.rangeId === r.id || (!e.rangeId && e.location && norm(e.location) === norm(r.name)))
        .reduce((m, e) => (e.date > m ? e.date : m), '');
      return `<div class="card item-card" data-act="edit-range" data-id="${esc(r.id)}" role="button" tabindex="0">
        <div class="item-head">
          <span class="bubble neutral">${icon('range')}</span>
          <div class="row-main">
            <div class="row-title">${esc(r.name)}${r.archived ? '<span class="tag">arkistoitu</span>' : ''}${r.sample ? '<span class="tag purple">esim.</span>' : ''}</div>
            <div class="row-meta">${r.lat != null ? `${Number(r.lat).toFixed(4)}, ${Number(r.lon).toFixed(4)}` : 'Ei koordinaatteja'}${r.notes ? ' · ' + esc(r.notes) : ''}</div>
          </div>
          ${icon('chevron', 'sm chev')}
        </div>
        <div class="kv">
          <div><b>${fmtInt(used)}</b><span>kirjausta</span></div>
          <div><b>${last ? fmtDate(last) : '–'}</b><span>viimeksi</span></div>
          <div><b>${r.lat != null ? 'GPS' : '—'}</b><span>koordinaatit</span></div>
        </div>
      </div>`;
    }).join('') + archivedToggle(archived);
  }

  function openRangeSheet(r, preset = null) {
    const isEdit = !!(r && r.id);
    r = r || { name: preset?.name || '', lat: preset?.lat ?? null, lon: preset?.lon ?? null, notes: '' };
    const body = `
      ${field('Nimi', `<input type="text" name="name" value="${esc(r.name || '')}" placeholder="esim. Hyvinkään ampumarata" required>`)}
      <div class="grid-2">
        ${field('Leveysaste (lat)', `<input type="text" inputmode="decimal" name="lat" value="${esc(numInput(r.lat))}" placeholder="60,6308">`)}
        ${field('Pituusaste (lon)', `<input type="text" inputmode="decimal" name="lon" value="${esc(numInput(r.lon))}" placeholder="24,8586">`)}
      </div>
      <div class="btn-row" style="margin-top:-4px">
        <button type="button" class="btn small" data-act="range-fill-gps">${icon('pin', 'sm')} Täytä nykyisellä sijainnilla</button>
      </div>
      ${field('Muistiinpanot', `<textarea name="notes" rows="2" placeholder="esim. rataosuus, porttikoodi">${esc(r.notes || '')}</textarea>`)}
      <p class="faint small">Koordinaatit mahdollistavat lähimmän radan ehdotuksen ja sään haun kirjauksessa.</p>
    `;
    const footer = isEdit ? `
      <button type="button" class="btn" data-act="range-archive">${icon('archive', 'sm')} ${r.archived ? 'Palauta' : 'Arkistoi'}</button>
      <button type="button" class="btn danger" data-act="range-delete">${icon('trash', 'sm')} Poista</button>` : '';
    openSheet({
      title: isEdit ? 'Muokkaa rataa' : 'Uusi ampumarata',
      body, footer,
      ctx: { kind: 'range', id: isEdit ? r.id : null },
      onSave: (form) => {
        const fd = new FormData(form);
        const g = (k) => (fd.get(k) ?? '').toString().trim();
        const name = g('name');
        if (!name) return invalid(form, 'name', 'Anna radalle nimi.');
        let lat = g('lat') === '' ? null : parseNum(g('lat'));
        let lon = g('lon') === '' ? null : parseNum(g('lon'));
        if ((lat == null) !== (lon == null)) return invalid(form, lat == null ? 'lat' : 'lon', 'Anna sekä leveys- että pituusaste, tai jätä molemmat tyhjiksi.');
        if (lat != null && (lat < -90 || lat > 90 || lon < -180 || lon > 180)) return invalid(form, 'lat', 'Koordinaatit eivät ole kelvollisia.');
        const data = { name, lat, lon, notes: g('notes') };
        if (isEdit) Object.assign(findRange(r.id), data, { updatedAt: new Date().toISOString() });
        else db.ranges.push({ id: uid(), ...data, archived: false, createdAt: new Date().toISOString() });
        saveData();
        toast(isEdit ? 'Rata päivitetty' : 'Rata lisätty');
        render();
        return true;
      }
    });
  }

  function openWeaponSheet(w) {
    const isEdit = !!w;
    w = w || { type: 'Pistooli', baseRounds: 0 };
    const s = isEdit ? weaponStats(w.id) : null;
    const body = `
      ${isEdit ? `<div class="kv" style="margin:0 0 16px">
        <div><b>${fmtInt(s.total)}</b><span>laukausta yht.</span></div>
        <div><b>${fmtInt(s.fired)}</b><span>kirjattu sovellukseen</span></div>
        <div><b>${s.last ? fmtDate(s.last) : '–'}</b><span>viimeksi käytetty</span></div>
      </div>` : ''}
      ${field('Nimi', `<input type="text" name="name" value="${esc(w.name || '')}" placeholder="esim. CZ Shadow 2" required>`)}
      <div class="grid-2">
        ${field('Kaliiperi', `<input type="text" name="caliber" list="dl-cal" value="${esc(w.caliber || '')}" placeholder="9x19">${datalist('dl-cal', uniq([...CALIBERS, ...db.weapons.map((x) => x.caliber), ...db.ammo.map((x) => x.caliber)]))}`)}
        ${field('Tyyppi', `<select name="wtype">${options(WEAPON_TYPES, w.type)}</select>`)}
      </div>
      ${field('Lähtölaukausmäärä ennen sovellusta', `<input type="text" inputmode="numeric" name="baseRounds" value="${esc(w.baseRounds ?? 0)}" placeholder="0">`)}
      ${field('Muistiinpanot', `<textarea name="notes" rows="3" placeholder="esim. sarjanumero, huollot, tähtäimet">${esc(w.notes || '')}</textarea>`)}
    `;
    const footer = isEdit ? `
      <button type="button" class="btn" data-act="weapon-archive">${icon('archive', 'sm')} ${w.archived ? 'Palauta käyttöön' : 'Arkistoi'}</button>
      <button type="button" class="btn danger" data-act="weapon-delete">${icon('trash', 'sm')} Poista</button>` : '';
    openSheet({
      title: isEdit ? 'Muokkaa asetta' : 'Uusi ase',
      body, footer,
      ctx: { kind: 'weapon', id: isEdit ? w.id : null },
      onSave: (form) => {
        const fd = new FormData(form);
        const g = (k) => (fd.get(k) ?? '').toString().trim();
        const name = g('name');
        if (!name) return invalid(form, 'name', 'Anna aseelle nimi.');
        const base = g('baseRounds') === '' ? 0 : parseIntSafe(g('baseRounds'));
        if (base == null || base < 0) return invalid(form, 'baseRounds', 'Lähtölaukausmäärän pitää olla 0 tai enemmän.');
        const data = { name, caliber: g('caliber'), type: g('wtype'), baseRounds: base, notes: g('notes') };
        if (isEdit) Object.assign(findWeapon(w.id), data, { updatedAt: new Date().toISOString() });
        else db.weapons.push({ id: uid(), ...data, archived: false, createdAt: new Date().toISOString() });
        saveData();
        toast(isEdit ? 'Ase päivitetty' : 'Ase lisätty');
        render();
        return true;
      }
    });
  }

  function openAmmoSheet(a) {
    const isEdit = !!a;
    a = a || { stock: 0 };
    const purchases = isEdit ? db.purchases.filter((p) => p.ammoId === a.id).sort((x, y) => y.date.localeCompare(x.date)) : [];
    const tracked = a.stock != null;
    const body = `
      ${field('Merkki / malli', `<input type="text" name="name" value="${esc(a.name || '')}" placeholder="esim. Sellier & Bellot 9mm FMJ">`)}
      <div class="grid-2">
        ${field('Kaliiperi', `<input type="text" name="caliber" list="dl-cal2" value="${esc(a.caliber || '')}" placeholder="9x19">${datalist('dl-cal2', uniq([...CALIBERS, ...db.weapons.map((x) => x.caliber), ...db.ammo.map((x) => x.caliber)]))}`)}
        ${field('Luoti / paino / erä', `<input type="text" name="bullet" value="${esc(a.bullet || '')}" placeholder="124 gr FMJ, erä 2311">`)}
      </div>
      <div class="switch-row"><span><b>Varastosaldon seuranta</b><br><span class="muted small">Ammutut laukaukset vähennetään automaattisesti.</span></span>
        <label class="switch"><input type="checkbox" name="track" ${tracked ? 'checked' : ''} data-act-change="toggle-track" aria-label="Varastosaldon seuranta"><span></span></label></div>
      <div id="stock-wrap" class="${tracked ? '' : 'hidden'}">
        ${field('Varastosaldo (kpl)', `<input type="text" inputmode="numeric" name="stock" value="${esc(a.stock ?? 0)}">`)}
      </div>
      ${field('Muistiinpanot', `<textarea name="notes" rows="2">${esc(a.notes || '')}</textarea>`)}
      ${isEdit ? `<div class="field"><span class="label">Ammuttu kirjauksissa</span><div class="muted">${fmtInt(ammoUsage(a.id))} kpl</div></div>` : ''}
      ${purchases.length ? `<div class="field"><span class="label">Ostohistoria</span><div class="list">${purchases.slice(0, 8).map((p) => `<div class="row"><div class="row-main"><div class="row-title" style="font-size:15px">+${fmtInt(p.qty)} kpl</div><div class="row-meta">${fmtDate(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></div></div>`).join('')}</div></div>` : ''}
    `;
    const footer = isEdit ? `
      <button type="button" class="btn" data-act="purchase" data-id="${esc(a.id)}">${icon('cart', 'sm')} Lisää saldoa</button>
      <button type="button" class="btn" data-act="ammo-archive">${icon('archive', 'sm')} ${a.archived ? 'Palauta' : 'Arkistoi'}</button>
      <button type="button" class="btn danger" data-act="ammo-delete">${icon('trash', 'sm')} Poista</button>` : '';
    openSheet({
      title: isEdit ? 'Muokkaa patruunaa' : 'Uusi patruuna',
      body, footer,
      ctx: { kind: 'ammo', id: isEdit ? a.id : null },
      onSave: (form) => {
        const fd = new FormData(form);
        const g = (k) => (fd.get(k) ?? '').toString().trim();
        const name = g('name');
        if (!name) return invalid(form, 'name', 'Anna patruunalle nimi.');
        let stock = null;
        if (form.elements.track.checked) {
          stock = g('stock') === '' ? 0 : parseIntSafe(g('stock'));
          if (stock == null) return invalid(form, 'stock', 'Varastosaldon pitää olla luku.');
        }
        const data = { name, caliber: g('caliber'), bullet: g('bullet'), notes: g('notes'), stock };
        if (isEdit) {
          const cur = findAmmo(a.id);
          if (stock == null && cur.stock != null) {
            // Seuranta pois: unohdetaan aiemmat vähennykset, jotta niitä ei palauteta myöhemmin.
            db.entries.forEach((e) => { if (e.stock && e.stock.ammoId === cur.id) e.stock = null; });
          }
          Object.assign(cur, data, { updatedAt: new Date().toISOString() });
        } else db.ammo.push({ id: uid(), ...data, archived: false, createdAt: new Date().toISOString() });
        saveData();
        toast(isEdit ? 'Patruuna päivitetty' : 'Patruuna lisätty');
        render();
        return true;
      }
    });
  }

  function openPurchaseSheet(ammoId) {
    const a = findAmmo(ammoId);
    if (!a) return;
    const body = `
      <p class="muted" style="margin-top:0">${esc(a.name)}${a.caliber ? ' · ' + esc(a.caliber) : ''}<br>Nykyinen saldo: <b>${a.stock != null ? fmtInt(a.stock) + ' kpl' : 'ei seurantaa'}</b></p>
      <div class="field"><span class="label">Lisättävä määrä (kpl)</span><input type="text" inputmode="numeric" name="qty" value="" placeholder="esim. 1000">${quickNums('qty', [50, 100, 250, 500, 1000])}</div>
      ${field('Ostopäivä', `<input type="date" name="date" value="${todayISO()}">`)}
      ${field('Huomio', `<input type="text" name="note" placeholder="esim. kauppa, hinta, erä">`)}
    `;
    openSheet({
      title: 'Lisää saldoa',
      body,
      saveLabel: 'Lisää',
      ctx: { kind: 'purchase', id: ammoId },
      onSave: (form) => {
        const fd = new FormData(form);
        const qty = parseIntSafe(fd.get('qty'));
        if (!qty || qty <= 0) return invalid(form, 'qty', 'Anna lisättävä määrä.');
        const date = parseFlexDate(fd.get('date')) || todayISO();
        a.stock = (a.stock ?? 0) + qty;
        db.purchases.push({ id: uid(), ammoId: a.id, date, qty, note: String(fd.get('note') || '').trim(), createdAt: new Date().toISOString() });
        saveData();
        toast(`+${fmtInt(qty)} kpl · saldo ${fmtInt(a.stock)} kpl`);
        render();
        return true;
      }
    });
  }

  // ===========================================================================
  // 3. TILASTOT
  // ===========================================================================
  const PERIODS = [
    { v: 'month', l: 'Kuukausi', desc: 'Viimeinen kuukausi' },
    { v: 'year', l: 'Vuosi', desc: 'Viimeiset 12 kuukautta' },
    { v: '3y', l: '3 vuotta', desc: 'Viimeiset 3 vuotta' },
    { v: 'all', l: 'Kaikki', desc: 'Koko historia' }
  ];

  function periodStart(p) {
    const t = new Date();
    const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    if (p === 'month') return addMonths(today, -1);
    if (p === 'year') return addMonths(today, -12);
    if (p === '3y') return addMonths(today, -36);
    return null;
  }

  function periodRange() {
    const start = periodStart(ui.stats.period);
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    let s = start;
    if (!s) {
      const first = db.entries.reduce((m, e) => (!m || e.date < m ? e.date : m), '');
      s = first ? parseISO(first) : addMonths(end, -12);
    }
    return { start: s, end, startISO: toISO(s), endISO: toISO(end) };
  }

  function entriesInPeriod() {
    const { startISO, endISO } = periodRange();
    return db.entries.filter((e) => e.date >= startISO && e.date <= endISO);
  }

  function viewStats() {
    const st = ui.stats;
    const es = entriesInPeriod();
    const fired = es.filter(firesRounds);
    const matches = es.filter((e) => e.type === 'match');
    const pcts = matches.filter((m) => m.percent != null).map((m) => m.percent);
    const dry = es.filter((e) => e.type === 'dry');
    const p = PERIODS.find((x) => x.v === st.period);

    const matchAll = db.entries.filter((e) => e.type === 'match');
    const divs = uniq(matchAll.map((m) => m.division)).sort((a, b) => a.localeCompare(b, 'fi'));
    const mWeapons = uniq(matchAll.map((m) => m.weaponId)).map((id) => ({ v: id, l: weaponName(id) }));
    const dnames = drillNamesInData();
    if (!st.drill || !dnames.includes(st.drill)) st.drill = dnames[0] || '';

    return `
      <header class="page-head"><div><p class="eyebrow">${esc(p.desc)}</p><h1>Tilastot</h1></div></header>
      ${seg('stats-period', PERIODS, st.period)}
      <div style="height:14px"></div>
      <div class="stat-grid">
        <div class="stat"><div class="k">${icon('target')}Ampumakerrat</div><div class="v">${fmtInt(fired.length)}</div><div class="s">${fmtInt(es.filter((e) => e.type === 'training').length)} treeniä</div></div>
        <div class="stat"><div class="k">${icon('ammo')}Laukaukset</div><div class="v">${fmtInt(sum(fired, (e) => e.rounds))}</div><div class="s">${fired.length ? 'ka ' + fmtInt(sum(fired, (e) => e.rounds) / fired.length) + ' / kerta' : '–'}</div></div>
        <div class="stat"><div class="k">${icon('trophy')}Kilpailut</div><div class="v">${fmtInt(matches.length)}</div><div class="s">${pcts.length ? 'ka ' + fmtDec(sum(pcts) / pcts.length, 1) + ' %' : '–'}</div></div>
        <div class="stat"><div class="k">${icon('timer')}Kuiva (min)</div><div class="v">${fmtInt(sum(dry, (e) => e.duration))}</div><div class="s">${fmtInt(dry.length)} harjoituskertaa</div></div>
      </div>

      <div class="section-title">Kisaprosenttien trendi</div>
      <div class="card chart-card">
        <div class="chart-controls">
          <select data-bind="stats.matchDisc" aria-label="Laji">${options(MATCH_DISCIPLINES, st.matchDisc, 'Kaikki lajit')}</select>
          <select data-bind="stats.matchDiv" aria-label="Divisioona">${options(divs, st.matchDiv, 'Kaikki divisioonat')}</select>
          <select data-bind="stats.matchWeapon" aria-label="Ase">${options(mWeapons, st.matchWeapon, 'Kaikki aseet')}</select>
        </div>
        <div class="chart" data-chart="match"></div>
        <div class="chart-tip">Napauta pistettä nähdäksesi tiedot.</div>
        <div class="legend"><span><i style="background:${COLORS.amber}"></i>IPSC</span><span><i style="background:${COLORS.blue}"></i>SRA</span><span><i class="line" style="background:${COLORS.green}"></i>Liukuva ka (5 kisaa)</span></div>
        <div class="chart-summary" id="match-summary"></div>
      </div>

      <div class="section-title">Vakioharjoitteiden kehitys</div>
      <div class="card chart-card">
        <div class="chart-controls">
          <select data-bind="stats.drill" aria-label="Harjoite">${dnames.length ? options(dnames, st.drill) : '<option value="">Ei mitattuja harjoitteita</option>'}</select>
          ${seg('drill-metric', [{ v: 'time', l: 'Aika (s)' }, { v: 'hf', l: 'Hit Factor' }], st.drillMetric)}
        </div>
        <div class="chart" data-chart="drill"></div>
        <div class="chart-tip">${st.drillMetric === 'time' ? 'Pienempi aika on parempi.' : 'Suurempi Hit Factor on parempi.'}</div>
        <div class="chart-summary" id="drill-summary"></div>
      </div>

      <div class="section-title">Laukausmäärät</div>
      <div class="card chart-card">
        <div class="chart-controls">${seg('rounds-bin', [{ v: 'month', l: 'Kuukausittain' }, { v: 'year', l: 'Vuosittain' }], roundsBin())}</div>
        <div class="chart" data-chart="rounds"></div>
        <div class="chart-tip">Napauta pylvästä nähdäksesi tiedot.</div>
        <div class="legend"><span><i style="background:${COLORS.amber}"></i>Ratatreenit</span><span><i style="background:${COLORS.blue}"></i>Kilpailut</span></div>
      </div>

      <div class="card chart-card">
        <h3>Laukaukset aseittain</h3>
        <p class="muted small" style="margin:0 0 12px">Valitulla aikavälillä kirjatut laukaukset.</p>
        <div class="chart" data-chart="weapons"></div>
      </div>

      <div class="card chart-card">
        <h3>Harjoittelurytmi</h3>
        <p class="muted small" style="margin:0 0 4px">Ratapäivät (treenit + kisat) vs. kuivaharjoituskerrat.</p>
        <div class="chart" data-chart="rhythm"></div>
        <div class="chart-tip">Napauta pylvästä nähdäksesi tiedot.</div>
        <div class="legend"><span><i style="background:${COLORS.amber}"></i>Ratapäivät</span><span><i style="background:${COLORS.green}"></i>Kuivaharjoittelu</span></div>
      </div>

      <div class="section-title">Patruunavarasto</div>
      <div class="card chart-card">
        <p class="muted small" style="margin:0 0 12px">Riittävyysarvio perustuu viimeisen 90 päivän kulutukseen.</p>
        <div class="chart" data-chart="ammo"></div>
        <div class="chart-tip"></div>
      </div>
    `;
  }

  function roundsBin() {
    const st = ui.stats;
    if (st.roundsBin !== 'auto') return st.roundsBin;
    return st.period === 'all' ? 'year' : 'month';
  }

  function drillNamesInData() {
    const counts = {};
    db.entries.forEach((e) => (e.drills || []).forEach((d) => { counts[d.name] = (counts[d.name] || 0) + 1; }));
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  }

  function drillHF(d) {
    if (d.hf != null) return d.hf;
    return null;
  }

  function movingAverage(points, win) {
    return points.map((p, i) => {
      const slice = points.slice(Math.max(0, i - win + 1), i + 1);
      return { x: p.x, y: sum(slice, (q) => q.y) / slice.length };
    });
  }

  function summaryBoxes(items) {
    return items.map(([v, k]) => `<div><b>${v}</b><span>${esc(k)}</span></div>`).join('');
  }

  function drawCharts() {
    if (ui.tab !== 'tilastot') return;
    const st = ui.stats;
    const { start, end, startISO, endISO } = periodRange();
    const t0 = st.period === 'all' ? null : start.getTime();
    const t1 = st.period === 'all' ? null : end.getTime();
    const inP = (e) => e.date >= startISO && e.date <= endISO;

    // --- Kisaprosentit ---
    const matches = db.entries
      .filter((e) => e.type === 'match' && e.percent != null && inP(e))
      .filter((e) => (!st.matchDisc || e.discipline === st.matchDisc) && (!st.matchDiv || e.division === st.matchDiv) && (!st.matchWeapon || e.weaponId === st.matchWeapon))
      .sort((a, b) => a.date.localeCompare(b.date));
    const mPts = matches.map((m) => ({
      x: dateMs(m.date), y: m.percent,
      color: m.discipline === 'SRA' ? COLORS.blue : COLORS.amber,
      tip: `${fmtDate(m.date)} · ${m.name} · ${m.discipline}${m.division ? ' ' + m.division : ''} · ${fmtDec(m.percent, 2)} %${m.place ? ` · ${m.place}${m.competitors ? '/' + m.competitors : ''}` : ''}`
    }));
    const el = $('[data-chart="match"]');
    Charts.lineChart(el, {
      label: 'Kisaprosenttien trendi',
      series: [
        { points: movingAverage(mPts, 5), color: COLORS.green, line: mPts.length > 2, width: 2.5 },
        { points: mPts, color: COLORS.amber, dots: true, line: false }
      ],
      t0, t1, clamp: [0, 100], ySuffix: ' %',
      emptyText: 'Ei kisatuloksia valitulla aikavälillä ja suodattimilla.'
    });
    const ms = $('#match-summary');
    if (mPts.length) {
      const ys = mPts.map((p) => p.y);
      const last3 = ys.slice(-3);
      const best = matches.reduce((b, m) => (m.percent > b.percent ? m : b), matches[0]);
      ms.innerHTML = summaryBoxes([
        [fmtDec(sum(ys) / ys.length, 1) + ' %', `keskiarvo (${ys.length} kisaa)`],
        [fmtDec(best.percent, 1) + ' %', `paras · ${fmtDate(best.date)}`],
        [fmtDec(sum(last3) / last3.length, 1) + ' %', `${last3.length} viimeisintä ka`]
      ]);
    } else ms.innerHTML = '';

    // --- Drillit ---
    const dEl = $('[data-chart="drill"]');
    const dPts = [];
    db.entries.filter((e) => e.type === 'training' && inP(e)).forEach((e) => {
      (e.drills || []).forEach((d) => {
        if (d.name !== st.drill) return;
        const v = st.drillMetric === 'time' ? d.time : drillHF(d);
        if (v == null) return;
        dPts.push({ x: dateMs(e.date), y: v, date: e.date, d, tip: `${fmtDate(e.date)} · ${d.name} · ${d.time != null ? fmtNumFlex(d.time, 2) + ' s' : ''}${d.hf != null ? ' · HF ' + fmtNumFlex(d.hf, 2) : ''}${d.points != null ? ' · ' + fmtNumFlex(d.points, 1) + ' p' : ''}${d.distance != null ? ' · ' + fmtNumFlex(d.distance, 1) + ' m' : ''}` });
      });
    });
    dPts.sort((a, b) => a.x - b.x);
    const dColor = st.drillMetric === 'time' ? COLORS.blue : COLORS.purple;
    Charts.lineChart(dEl, {
      label: 'Vakioharjoitteen kehitys',
      series: [
        { points: movingAverage(dPts, 5), color: COLORS.green, line: dPts.length > 2, width: 2.5 },
        { points: dPts, color: dColor, dots: true, line: dPts.length <= 40, width: 1.2, opacity: 0.5 }
      ],
      t0, t1, clamp: [0, Infinity], ySuffix: st.drillMetric === 'time' ? ' s' : '',
      emptyText: st.drill ? `Ei mittauksia (${st.drillMetric === 'time' ? 'aika' : 'Hit Factor'}) harjoitteelle ${st.drill} valitulla aikavälillä.` : 'Lisää ratatreeniin mitattu vakioharjoite (esim. Bill Drill), niin kehityskäyrä näkyy tässä.'
    });
    const ds = $('#drill-summary');
    if (dPts.length) {
      const ys = dPts.map((p) => p.y);
      const lowerBetter = st.drillMetric === 'time';
      const bestP = dPts.reduce((b, p) => ((lowerBetter ? p.y < b.y : p.y > b.y) ? p : b), dPts[0]);
      const n = Math.min(5, Math.ceil(ys.length / 2));
      const firstAvg = sum(ys.slice(0, n)) / n;
      const lastAvg = sum(ys.slice(-n)) / n;
      const change = firstAvg ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0;
      const improved = lowerBetter ? change < 0 : change > 0;
      const unit = lowerBetter ? ' s' : '';
      ds.innerHTML = summaryBoxes([
        [fmtNumFlex(bestP.y, 2) + unit, `paras · ${fmtDate(bestP.date)}`],
        [fmtNumFlex(dPts[dPts.length - 1].y, 2) + unit, 'viimeisin'],
        [ys.length > 1 ? `<span class="${improved ? 'ok-text' : 'danger-text'}">${change > 0 ? '+' : ''}${fmtDec(change, 1)} %</span>` : '–', ys.length > 1 ? `muutos (${n} ensimm. vs. viim.)` : `${ys.length} mittaus`]
      ]);
    } else ds.innerHTML = '';

    // --- Laukausmäärät ---
    const bin = roundsBin();
    const bins = makeBins(start, end, bin);
    const idx = (iso) => bins.index[bin === 'year' ? iso.slice(0, 4) : iso.slice(0, 7)];
    const trainV = bins.labels.map(() => 0);
    const matchV = bins.labels.map(() => 0);
    const rangeDays = bins.labels.map(() => 0);
    const dryN = bins.labels.map(() => 0);
    const dryMin = bins.labels.map(() => 0);
    db.entries.filter(inP).forEach((e) => {
      const i = idx(e.date);
      if (i == null) return;
      if (e.type === 'training') { trainV[i] += Number(e.rounds) || 0; rangeDays[i]++; }
      if (e.type === 'match') { matchV[i] += Number(e.rounds) || 0; rangeDays[i]++; }
      if (e.type === 'dry') { dryN[i]++; dryMin[i] += Number(e.duration) || 0; }
    });
    Charts.barChart($('[data-chart="rounds"]'), {
      label: 'Laukausmäärät',
      labels: bins.labels,
      series: [{ name: 'Treenit', color: COLORS.amber, values: trainV }, { name: 'Kisat', color: COLORS.blue, values: matchV }],
      tips: bins.full.map((l, i) => `${l}: ${fmtInt(trainV[i] + matchV[i])} laukausta (treenit ${fmtInt(trainV[i])}, kisat ${fmtInt(matchV[i])})`),
      hideIfZero: true,
      emptyText: 'Ei laukauksia valitulla aikavälillä.'
    });
    Charts.barChart($('[data-chart="rhythm"]'), {
      label: 'Harjoittelurytmi',
      labels: bins.labels,
      stacked: false,
      series: [{ name: 'Ratapäivät', color: COLORS.amber, values: rangeDays }, { name: 'Kuiva', color: COLORS.green, values: dryN }],
      tips: bins.full.map((l, i) => `${l}: ${rangeDays[i]} ratapäivää · ${dryN[i]} kuivaharjoitusta (${fmtInt(dryMin[i])} min)`),
      hideIfZero: true,
      emptyText: 'Ei harjoituksia valitulla aikavälillä.'
    });

    // --- Aseittain ---
    const byW = {};
    db.entries.filter((e) => firesRounds(e) && inP(e)).forEach((e) => {
      const k = e.weaponId || '';
      byW[k] = (byW[k] || 0) + (Number(e.rounds) || 0);
    });
    const wItems = Object.entries(byW).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([id, v], i) => ({
      label: id ? weaponName(id) : 'Ase ei valittu', value: v, valueLabel: `${fmtInt(v)} ls`, color: PALETTE[i % PALETTE.length]
    }));
    Charts.hbarChart($('[data-chart="weapons"]'), { label: 'Laukaukset aseittain', items: wItems, emptyText: 'Ei laukauksia valitulla aikavälillä.' });

    // --- Patruunavarasto ---
    const since = toISO(addDays(new Date(), -90));
    const aItems = db.ammo.filter((a) => a.stock != null && !a.archived).map((a) => {
      const used90 = sum(db.entries.filter((e) => firesRounds(e) && e.ammoId === a.id && e.date >= since && e.date <= todayISO()), (e) => e.rounds);
      const perDay = used90 / 90;
      let sub, subColor, color;
      if (a.stock <= 0) { sub = 'Varasto loppu'; subColor = COLORS.red; color = COLORS.red; }
      else if (perDay > 0) {
        const days = a.stock / perDay;
        const until = addDays(new Date(), Math.round(days));
        const span = days > 120 ? `${fmtDec(days / 30.4, 0)} kk` : days > 21 ? `${fmtInt(days / 7)} viikkoa` : `${fmtInt(days)} päivää`;
        sub = `Riittää n. ${span} (≈ ${fmtDate(toISO(until))}) · kulutus ${fmtInt(perDay * 30.4)} kpl/kk`;
        color = days < 30 ? COLORS.red : days < 90 ? COLORS.amber : COLORS.green;
        subColor = days < 30 ? COLORS.red : undefined;
      } else { sub = 'Ei kulutusta viimeisen 90 päivän aikana'; color = COLORS.green; }
      return { label: `${a.name}${a.caliber ? ' · ' + a.caliber : ''}`, value: Math.max(0, a.stock), valueLabel: `${fmtInt(a.stock)} kpl`, color, sub, subColor, tip: `${a.name}: ${fmtInt(a.stock)} kpl · ${fmtInt(used90)} kpl ammuttu 90 pv:ssä` };
    });
    Charts.hbarChart($('[data-chart="ammo"]'), { label: 'Patruunavarasto', items: aItems, emptyText: 'Ei patruunoita saldoseurannassa. Lisää patruuna ja varastosaldo Asekaapissa.' });
  }

  function makeBins(start, end, bin) {
    const labels = [], full = [], index = {};
    if (bin === 'year') {
      for (let y = start.getFullYear(); y <= end.getFullYear(); y++) {
        index[String(y)] = labels.length; labels.push(String(y)); full.push(String(y));
      }
    } else {
      let d = new Date(start.getFullYear(), start.getMonth(), 1);
      const multiYear = start.getFullYear() !== end.getFullYear();
      while (d <= end) {
        const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
        index[k] = labels.length;
        const short = MONTHS_SHORT[d.getMonth()];
        labels.push(multiYear && d.getMonth() === 0 ? String(d.getFullYear()) : (labels.length === 0 && multiYear ? `${short} ${String(d.getFullYear()).slice(2)}` : short));
        full.push(`${MONTHS[d.getMonth()]} ${d.getFullYear()}`);
        d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      }
    }
    return { labels, full, index };
  }

  // ===========================================================================
  // 4. VIENTI & VARMUUSKOPIO
  // ===========================================================================
  const MATCH_CSV_HEADER = ['paiva', 'kisa', 'laji', 'divisioona', 'ase', 'prosentti', 'sijoitus', 'osallistujat', 'laukaukset', 'huomiot'];
  const AMMO_CSV_HEADER = ['paiva', 'merkki_malli', 'kaliiperi', 'luoti', 'maara', 'huomiot'];

  function viewExport() {
    const ex = ui.exp;
    const hasSample = db.entries.some((e) => e.sample) || db.weapons.some((w) => w.sample) || db.ammo.some((a) => a.sample) || db.ranges.some((r) => r.sample);
    let bytes = 0;
    try { bytes = (localStorage.getItem(STORAGE_KEY) || '').length * 2; } catch (e) { /* ei saatavilla */ }
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
    return `
      <header class="page-head"><div><p class="eyebrow">Jakaminen & tietoturva</p><h1>Vienti</h1></div></header>

      <div class="card">
        <h3>Asenna puhelimeen</h3>
        ${standalone
          ? `<p class="muted small">Sovellus on jo kotinäytöllä. Tiedot tallentuvat tähän laitteeseen – ota säännöllisesti JSON-varmuuskopio alla.</p>`
          : `<p class="muted small">Lisää Ampumapäiväkirja kotinäyttöön, niin se aukeaa kuin sovellus (toimii myös offline).</p>
        <p class="small" style="margin:10px 0 6px"><b>iPhone (Safari)</b></p>
        <ol class="install-steps">
          <li>Avaa tämä sivu Safarilla.</li>
          <li>Napauta <b>Jaa</b> (neliö + nuoli).</li>
          <li>Valitse <b>Lisää Kotinäyttöön</b> → <b>Lisää</b>.</li>
        </ol>
        <p class="small" style="margin:12px 0 6px"><b>Android (Chrome)</b></p>
        <ol class="install-steps">
          <li>Avaa tämä sivu Chromella.</li>
          <li>Napauta <b>⋮</b>-valikkoa.</li>
          <li>Valitse <b>Asenna sovellus</b> tai <b>Lisää aloitusnäyttöön</b>.</li>
        </ol>
        <p class="faint small" style="margin:10px 0 0">Julkinen osoite: <a class="inline-link" href="${esc(APP_URL)}">${esc(APP_URL.replace('https://', ''))}</a></p>`}
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Vie treenit arvioitavaksi</h3><p class="muted small" style="margin:2px 0 0">KUAS Sihteeri -vienti: siisti suomenkielinen Markdown-yhteenveto valituista kirjauksista.</p></div></div>
        <div class="grid-2">
          ${field('Tyyppi', `<select data-bind="exp.type">${options(Object.entries(TYPES).map(([v, t]) => ({ v, l: t.label })), ex.type, 'Kaikki')}</select>`)}
          <div></div>
          ${field('Alkaen', `<input type="date" value="${esc(ex.from)}" data-bind="exp.from">`)}
          ${field('Päättyen', `<input type="date" value="${esc(ex.to)}" data-bind="exp.to">`)}
        </div>
        <div class="btn-row" style="margin-top:0;margin-bottom:10px">
          <button type="button" class="btn small" data-act="exp-select-all">Valitse suodatetut</button>
          <button type="button" class="btn small" data-act="exp-select-none">Tyhjennä valinta</button>
        </div>
        <div id="exp-picker"></div>
        <label class="check-row"><input type="checkbox" data-bind-check="exp.notes" ${ex.notes ? 'checked' : ''}> Sisällytä muistiinpanot</label>
        <textarea class="code report" id="exp-report" readonly aria-label="Yhteenvedon esikatselu"></textarea>
        <div class="btn-row">
          <button type="button" class="btn primary" data-act="exp-copy">${icon('clipboard', 'sm')} Kopioi</button>
          <button type="button" class="btn" data-act="exp-share">${icon('share', 'sm')} Jaa</button>
          <button type="button" class="btn" data-act="exp-download">${icon('download', 'sm')} Lataa .md</button>
        </div>
      </div>

      <div class="card">
        <h3>Varmuuskopio (JSON)</h3>
        <p class="muted small">Tiedot ovat vain tämän laitteen selaimessa. Ota säännöllisesti varmuuskopio ja tallenna se esim. iCloudiin tai Google Driveen.</p>
        <div class="btn-row">
          <button type="button" class="btn primary" data-act="backup-export">${icon('download', 'sm')} Vie varmuuskopio</button>
          <label class="btn file-btn">${icon('upload', 'sm')} Palauta tiedostosta<input type="file" accept=".json,application/json" data-file="backup"></label>
        </div>
      </div>

      <div class="card" id="imp-diary">
        <h3>Tekoälytuonti (vanha päiväkirja)</h3>
        <p class="muted small">Muunna omat vanhat päiväkirjat millä tahansa tekoälyllä JSON-muotoon ohjeen mukaan, ja tuo tulos tähän. Ohje on myös repossa: <code>docs/tekoaly-tuontiohje.md</code>.</p>
        <div class="btn-row">
          <button type="button" class="btn" data-act="ai-prompt-copy">${icon('clipboard', 'sm')} Kopioi tekoälyohje</button>
          <button type="button" class="btn" data-act="ai-prompt-open">${icon('file', 'sm')} Avaa ohje</button>
        </div>
        <div class="btn-row">
          <label class="btn file-btn primary">${icon('upload', 'sm')} Tuo tekoälyn JSON<input type="file" accept=".json,application/json,text/plain" data-file="ai-import"></label>
        </div>
        <details class="paste"${ui.imp.diary?.pasted ? ' open' : ''}>
          <summary>…tai liitä JSON tähän</summary>
          <textarea class="code" id="imp-text-diary" rows="6" placeholder='{"format":"ampumapaivakirja-import","version":2,"entries":[…]}'>${esc(ui.imp.diary?.pasted || '')}</textarea>
          <button type="button" class="btn small" style="margin-top:8px" data-act="imp-parse" data-kind="diary">Esikatsele</button>
        </details>
        <div id="imp-preview-diary">${importPreview('diary')}</div>
      </div>

      <div class="card">
        <h3>CSV-vienti</h3>
        <p class="muted small">Puolipiste-eroteltu CSV, avautuu suoraan Excelissä ja Numbersissa.</p>
        <div class="btn-row">
          <button type="button" class="btn" data-act="csv-export" data-kind="entries">Kaikki kirjaukset</button>
          <button type="button" class="btn" data-act="csv-export" data-kind="matches">Kisatulokset</button>
          <button type="button" class="btn" data-act="csv-export" data-kind="purchases">Patruunaostot</button>
          <button type="button" class="btn" data-act="csv-export" data-kind="inventory">Patruunavarasto</button>
        </div>
      </div>

      ${importCard('match', 'CSV-tuonti: kisatulokset', 'Tuo esim. 10 vuoden kisahistoria kerralla. Erottimeksi käy puolipiste, pilkku tai sarkain. Päivämäärä muodossa 13.12.2026 tai 2026-12-13. Ase yhdistetään nimellä – puuttuva ase luodaan automaattisesti.',
        `${MATCH_CSV_HEADER.join(';')}\n14.6.2025;Hyvinkää Open;IPSC;Production;CZ Shadow 2;78,45;12;48;180;Hyvä kisa\n2.9.2024;SRA-mestaruus;SRA;Avoin;Glock 17;64,2;21;55;120;`)}

      ${importCard('ammo', 'CSV-tuonti: patruunaostot', 'Kirjaa kuittien ostorivit. Jos patruuna (merkki/malli + kaliiperi) on jo inventaariossa, määrä lisätään sen saldoon – muuten luodaan uusi patruuna.',
        `${AMMO_CSV_HEADER.join(';')}\n12.12.2026;Sellier & Bellot 9mm FMJ;9x19;124 gr FMJ;1000;Asekauppa, erä 2311\n3.11.2026;Lapua .223 Rem FMJ;.223 Rem;55 gr FMJ;200;`)}

      <div class="card">
        <h3>Esimerkkidata</h3>
        <p class="muted small">Lataa noin 10 vuoden esimerkkihistoria (aseet, patruunat, treenit, drillit, kisat ja kuivaharjoittelu), jotta voit kokeilla kaavioita heti. Esimerkkidata on merkitty ja poistettavissa erikseen – omat kirjauksesi säilyvät.</p>
        <div class="btn-row">
          <button type="button" class="btn" data-act="sample-load">${icon('sparkle', 'sm')} Lataa esimerkkidata</button>
          <button type="button" class="btn" data-act="sample-clear" ${hasSample ? '' : 'disabled'}>Poista esimerkkidata</button>
        </div>
      </div>

      <div class="card">
        <h3>Tietoja</h3>
        <ul class="info-list">
          <li><span>Kirjauksia</span><span class="num">${fmtInt(db.entries.length)}</span></li>
          <li><span>Aseita / patruunoita / ratoja</span><span class="num">${fmtInt(db.weapons.length)} / ${fmtInt(db.ammo.length)} / ${fmtInt(db.ranges.length)}</span></li>
          <li><span>Tallennettu tila</span><span class="num">${fmtDec(bytes / 1024, 0)} kt</span></li>
          <li><span>Tietorakenteen versio</span><span class="num">${DATA_VERSION}</span></li>
          <li><span>Sovelluksen versio</span><span class="num">${APP_VERSION}</span></li>
        </ul>
        <div class="btn-row"><button type="button" class="btn danger" data-act="wipe-all">${icon('trash', 'sm')} Tyhjennä kaikki tiedot</button></div>
      </div>
    `;
  }

  function importCard(kind, title, desc, example) {
    const st = ui.imp[kind];
    return `<div class="card" id="imp-${kind}">
      <h3>${esc(title)}</h3>
      <p class="muted small">${esc(desc)}</p>
      <div class="lbl" style="margin-top:10px">Esimerkki sarakeotsikoista:</div>
      <pre class="code">${esc(example)}</pre>
      <div class="btn-row">
        <label class="btn file-btn">${icon('file', 'sm')} Valitse CSV-tiedosto<input type="file" accept=".csv,.txt,text/csv,text/plain" data-file="csv-${kind}"></label>
        <button type="button" class="btn" data-act="csv-template" data-kind="${kind}">${icon('download', 'sm')} Lataa pohja</button>
      </div>
      <details class="paste"${st && st.pasted ? ' open' : ''}>
        <summary>…tai liitä CSV-teksti</summary>
        <textarea class="code" id="imp-text-${kind}" rows="5" placeholder="${esc(example.split('\n')[0])}">${esc(st?.pasted || '')}</textarea>
        <button type="button" class="btn small" style="margin-top:8px" data-act="imp-parse" data-kind="${kind}">Esikatsele</button>
      </details>
      <div id="imp-preview-${kind}">${importPreview(kind)}</div>
    </div>`;
  }

  function renderExportPicker() {
    const host = $('#exp-picker');
    if (!host) return;
    const list = exportFiltered();
    const sel = ui.exp.selected;
    host.innerHTML = list.length ? `<div class="pick-list">${list.slice(0, 300).map((e) => {
      const t = TYPES[e.type];
      const title = e.type === 'match' ? (e.name || 'Kilpailu') : e.type === 'dry' ? `Kuiva${e.topic ? ' · ' + e.topic : ''}` : `Ratatreeni${e.discipline ? ' · ' + e.discipline : ''}`;
      const right = e.type === 'match' && e.percent != null ? `${fmtDec(e.percent, 2)} %` : e.type === 'dry' ? `${fmtInt(e.duration)} min` : `${fmtInt(e.rounds)} ls`;
      return `<label class="pick"><input type="checkbox" data-pick="${esc(e.id)}" ${sel.has(e.id) ? 'checked' : ''}>
        <span class="bubble t-${e.type}" style="width:32px;height:32px;border-radius:9px">${icon(t.icon, 'sm')}</span>
        <span class="row-main"><span class="row-title" style="display:block">${esc(title)}</span><span class="row-meta" style="display:block">${fmtDate(e.date)}${e.weaponId ? ' · ' + esc(weaponName(e.weaponId)) : ''}</span></span>
        <span class="muted small num">${right}</span></label>`;
    }).join('')}</div>
    <p class="muted small" style="margin:8px 2px 0"><b>${sel.size}</b> valittu · ${fmtInt(list.length)} suodatettua${list.length > 300 ? ' (300 uusinta näytetään – käytä aikaväliä)' : ''}</p>`
      : '<div class="chart-empty">Ei kirjauksia valituilla suodattimilla.</div>';
    updateReport();
  }

  function exportFiltered() {
    return filterEntries(sortedEntries(), { q: '', type: ui.exp.type, from: ui.exp.from, to: ui.exp.to });
  }

  function selectedEntries() {
    return db.entries.filter((e) => ui.exp.selected.has(e.id)).sort((a, b) => a.date.localeCompare(b.date));
  }

  function updateReport() {
    const ta = $('#exp-report');
    if (!ta) return;
    const es = selectedEntries();
    ta.value = es.length ? buildReport(es, { notes: ui.exp.notes }) : 'Valitse yllä olevasta listasta treenit ja kisat, jotka haluat viedä arvioitavaksi.';
  }

  function buildReport(es, { notes }) {
    const L = [];
    const first = es[0].date, last = es[es.length - 1].date;
    const tr = es.filter((e) => e.type === 'training');
    const ma = es.filter((e) => e.type === 'match');
    const dr = es.filter((e) => e.type === 'dry');
    L.push('# Ampumapäiväkirja – yhteenveto arvioitavaksi');
    L.push('');
    L.push(`Laadittu ${fmtDate(todayISO())} · ${es.length} kirjausta · ajalta ${fmtDate(first)}–${fmtDate(last)}`);
    L.push('');
    L.push('## Yhteenveto');
    if (tr.length) L.push(`- Ratatreenit: ${tr.length} kertaa, ${fmtInt(sum(tr, (e) => e.rounds))} laukausta`);
    if (ma.length) {
      const p = ma.filter((m) => m.percent != null).map((m) => m.percent);
      L.push(`- Kilpailut: ${ma.length} kpl${p.length ? `, keskiarvo ${fmtDec(sum(p) / p.length, 2)} %` : ''}, ${fmtInt(sum(ma, (e) => e.rounds))} laukausta`);
    }
    if (dr.length) L.push(`- Kuivaharjoittelu: ${dr.length} kertaa, yhteensä ${fmtInt(sum(dr, (e) => e.duration))} min`);
    const drillMap = {};
    tr.forEach((e) => (e.drills || []).forEach((d) => { (drillMap[d.name] ||= []).push(d); }));
    const dn = Object.keys(drillMap);
    if (dn.length) {
      L.push('');
      L.push('### Vakioharjoitteet (paras tulos)');
      dn.forEach((n) => {
        const times = drillMap[n].map((d) => d.time).filter((v) => v != null);
        const hfs = drillMap[n].map((d) => d.hf).filter((v) => v != null);
        const parts = [`${drillMap[n].length} suoritusta`];
        if (times.length) parts.push(`paras aika ${fmtNumFlex(Math.min(...times), 2)} s`);
        if (hfs.length) parts.push(`paras HF ${fmtNumFlex(Math.max(...hfs), 2)}`);
        L.push(`- ${n}: ${parts.join(', ')}`);
      });
    }
    L.push('');
    L.push('## Kirjaukset');
    es.forEach((e) => {
      L.push('');
      if (e.type === 'training') {
        L.push(`### ${fmtDate(e.date)} – Ratatreeni${e.discipline ? ` (${e.discipline})` : ''}`);
        if (e.weaponId) L.push(`- Ase: ${weaponName(e.weaponId)}${findWeapon(e.weaponId)?.caliber ? ` (${findWeapon(e.weaponId).caliber})` : ''}`);
        if (e.ammoId) L.push(`- Patruuna: ${ammoName(e.ammoId)}`);
        L.push(`- Laukaukset: ${fmtInt(e.rounds)}`);
        if (e.location) L.push(`- Paikka: ${e.location}`);
        if (e.weather && AmpumaGeo.weatherLabel(e.weather)) L.push(`- Sää: ${AmpumaGeo.weatherLabel(e.weather)}`);
        if (e.drills?.length) {
          L.push('- Mitatut harjoitteet:');
          e.drills.forEach((d) => {
            const p = [];
            if (d.time != null) p.push(`${fmtNumFlex(d.time, 2)} s`);
            if (d.points != null) p.push(`${fmtNumFlex(d.points, 1)} osumaa/pistettä`);
            if (d.hf != null) p.push(`HF ${fmtNumFlex(d.hf, 2)}`);
            if (d.distance != null) p.push(`${fmtNumFlex(d.distance, 1)} m`);
            L.push(`  - ${d.name}${p.length ? ': ' + p.join(' · ') : ''}`);
          });
        }
      } else if (e.type === 'match') {
        L.push(`### ${fmtDate(e.date)} – Kilpailu: ${e.name || ''}`);
        L.push(`- Laji: ${e.discipline || '–'}${e.division ? ` · ${e.division}` : ''}${e.level ? ` · ${e.level}` : ''}`);
        if (e.percent != null) L.push(`- Tulos: ${fmtDec(e.percent, 2)} %`);
        if (e.place) L.push(`- Sijoitus: ${e.place}${e.competitors ? ` / ${e.competitors}` : ''}`);
        if (e.weaponId) L.push(`- Ase: ${weaponName(e.weaponId)}`);
        if (e.ammoId) L.push(`- Patruuna: ${ammoName(e.ammoId)}`);
        if (e.rounds) L.push(`- Laukaukset: ${fmtInt(e.rounds)}`);
        if (e.location) L.push(`- Paikka: ${e.location}`);
        if (e.weather && AmpumaGeo.weatherLabel(e.weather)) L.push(`- Sää: ${AmpumaGeo.weatherLabel(e.weather)}`);
      } else {
        L.push(`### ${fmtDate(e.date)} – Kuivaharjoittelu`);
        L.push(`- Kesto: ${fmtInt(e.duration)} min`);
        if (e.topic) L.push(`- Harjoite / teema: ${e.topic}`);
        if (e.weaponId) L.push(`- Ase: ${weaponName(e.weaponId)}`);
      }
      if (notes && e.notes) L.push(`- Muistiinpanot: ${e.notes.replace(/\s*\n\s*/g, ' ')}`);
    });
    L.push('');
    L.push('---');
    L.push('Pyydän arviota: mihin kannattaisi keskittyä seuraavaksi?');
    return L.join('\n');
  }

  // ---------- Jakaminen / lataus ----------
  function downloadFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function shareOrDownload(filename, text, mime) {
    try {
      const file = new File([text], filename, { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: filename });
        return 'shared';
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
    }
    downloadFile(filename, text, mime);
    return 'downloaded';
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* varavaihtoehto alla */ }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  const stamp = () => todayISO();

  // ---------- CSV ----------
  function csvCell(v) {
    const s = v == null ? '' : String(v);
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  function toCSV(rows) {
    return '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
  }
  const decCsv = (n, d = 2) => (n == null ? '' : String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ','));

  function exportCSV(kind) {
    let rows, name;
    const es = sortedEntries().reverse();
    if (kind === 'entries') {
      rows = [['tyyppi', 'paiva', 'laji', 'ase', 'patruuna', 'laukaukset', 'paikka', 'kisa', 'divisioona', 'taso', 'prosentti', 'sijoitus', 'osallistujat', 'kesto_min', 'harjoite', 'drillit', 'huomiot']];
      es.forEach((e) => rows.push([TYPES[e.type].label, fmtDate(e.date), e.discipline || '', weaponName(e.weaponId), ammoName(e.ammoId), firesRounds(e) ? e.rounds : '', e.location || '', e.name || '', e.division || '', e.level || '',
        decCsv(e.percent), e.place ?? '', e.competitors ?? '', e.type === 'dry' ? e.duration : '', e.topic || '',
        (e.drills || []).map((d) => [d.name, d.time != null ? decCsv(d.time) + ' s' : '', d.points != null ? decCsv(d.points, 1) + ' p' : '', d.hf != null ? 'HF ' + decCsv(d.hf, 4) : '', d.distance != null ? decCsv(d.distance, 1) + ' m' : ''].filter(Boolean).join(' ')).join(' | '),
        e.notes || '']));
      name = `ampumapaivakirja-kirjaukset-${stamp()}.csv`;
    } else if (kind === 'matches') {
      rows = [[...MATCH_CSV_HEADER, 'taso', 'patruuna']];
      es.filter((e) => e.type === 'match').forEach((e) => rows.push([fmtDate(e.date), e.name || '', e.discipline || '', e.division || '', weaponName(e.weaponId), decCsv(e.percent), e.place ?? '', e.competitors ?? '', e.rounds || '', e.notes || '', e.level || '', ammoName(e.ammoId)]));
      name = `ampumapaivakirja-kisatulokset-${stamp()}.csv`;
    } else if (kind === 'purchases') {
      rows = [AMMO_CSV_HEADER.slice()];
      db.purchases.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((p) => {
        const a = findAmmo(p.ammoId);
        rows.push([fmtDate(p.date), a?.name || '', a?.caliber || '', a?.bullet || '', p.qty, p.note || '']);
      });
      name = `ampumapaivakirja-patruunaostot-${stamp()}.csv`;
    } else {
      rows = [['merkki_malli', 'kaliiperi', 'luoti', 'saldo', 'ammuttu_yhteensa', 'arkistoitu', 'huomiot']];
      db.ammo.forEach((a) => rows.push([a.name, a.caliber || '', a.bullet || '', a.stock ?? '', ammoUsage(a.id), a.archived ? 'kyllä' : '', a.notes || '']));
      name = `ampumapaivakirja-patruunavarasto-${stamp()}.csv`;
    }
    if (rows.length <= 1 && kind !== 'inventory') { toast('Ei vietävää dataa.', true); return; }
    shareOrDownload(name, toCSV(rows), 'text/csv').then((r) => { if (r !== 'cancelled') toast(r === 'shared' ? 'CSV jaettu' : `CSV ladattu: ${name}`); });
  }

  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    const firstLine = (text.split(/\r?\n/).find((l) => l.trim()) || '');
    const count = (ch) => firstLine.split(ch).length - 1;
    const delim = count(';') > 0 ? ';' : count('\t') > 0 ? '\t' : ',';
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"' && cell === '') q = true;
      else if (c === delim) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
  }

  const normHeader = (h) => String(h).toLowerCase().replace(/[äå]/g, 'a').replace(/ö/g, 'o').replace(/[^a-z0-9]/g, '');
  const MATCH_ALIASES = {
    date: ['paiva', 'pvm', 'paivamaara', 'date'],
    name: ['kisa', 'kilpailu', 'nimi', 'kisannimi', 'match'],
    discipline: ['laji'],
    division: ['divisioona', 'luokka', 'divisioonaluokka', 'division'],
    weapon: ['ase'],
    percent: ['prosentti', 'tulos', 'tulosprosentti', 'pct', 'tulosprosentti'],
    place: ['sijoitus', 'sija'],
    competitors: ['osallistujat', 'osallistujia', 'osallistujamaara'],
    rounds: ['laukaukset', 'laukausmaara', 'ls'],
    notes: ['huomiot', 'muistiinpanot', 'kommentit', 'huomio'],
    level: ['taso', 'kisataso'],
    ammo: ['patruuna']
  };
  const AMMO_ALIASES = {
    date: ['paiva', 'pvm', 'paivamaara', 'ostopaiva'],
    name: ['merkkimalli', 'merkki', 'malli', 'patruuna', 'nimi'],
    caliber: ['kaliiperi', 'cal'],
    bullet: ['luoti', 'luotipaino', 'era', 'luotipainoera'],
    qty: ['maara', 'kpl', 'lukumaara', 'kappaletta'],
    notes: ['huomiot', 'huomio', 'muistiinpanot']
  };

  function mapRows(rows, aliases, defaultOrder) {
    if (!rows.length) return [];
    const head = rows[0].map(normHeader);
    const map = {};
    head.forEach((h, i) => { for (const [k, al] of Object.entries(aliases)) if (al.includes(h) && map[k] == null) map[k] = i; });
    let data = rows.slice(1);
    if (Object.keys(map).length < 2) {
      defaultOrder.forEach((k, i) => { map[k] = i; });
      data = rows;
    }
    return data.map((r, i) => {
      const o = { _line: i + (data === rows ? 1 : 2) };
      for (const [k, idx] of Object.entries(map)) o[k] = r[idx] ?? '';
      return o;
    });
  }

  function analyzeMatchCSV(text) {
    const recs = mapRows(parseCSV(text), MATCH_ALIASES, ['date', 'name', 'discipline', 'division', 'weapon', 'percent', 'place', 'competitors', 'rounds', 'notes']);
    const existing = new Set(db.entries.filter((e) => e.type === 'match').map((e) => `${e.date}|${norm(e.name)}|${norm(e.division)}`));
    const seen = new Set();
    return recs.map((r) => {
      const out = { line: r._line, raw: r, status: 'ok', msg: '' };
      out.date = parseFlexDate(r.date);
      out.name = (r.name || '').trim();
      let disc = (r.discipline || '').trim().toUpperCase();
      out.division = (r.division || '').trim();
      out.weapon = (r.weapon || '').trim();
      out.percent = r.percent === '' || r.percent == null ? null : parseNum(r.percent);
      let place = (r.place || '').trim(), comp = (r.competitors || '').trim();
      const pm = place.match(/^(\d+)\s*\/\s*(\d+)$/);
      if (pm) { place = pm[1]; if (!comp) comp = pm[2]; }
      out.place = place ? parseIntSafe(place) : null;
      out.competitors = comp ? parseIntSafe(comp) : null;
      out.rounds = r.rounds ? parseIntSafe(r.rounds) : 0;
      out.notes = (r.notes || '').trim();
      out.level = (r.level || '').trim();
      const notes = [];
      if (!out.date) { out.status = 'err'; out.msg = 'Virheellinen päivämäärä'; return out; }
      if (!out.name) { out.status = 'err'; out.msg = 'Kisan nimi puuttuu'; return out; }
      if (out.percent != null && (out.percent < 0 || out.percent > 100)) { out.status = 'err'; out.msg = 'Prosentti ei ole 0–100'; return out; }
      if (r.percent && out.percent == null) { out.status = 'err'; out.msg = 'Prosentti ei ole luku'; return out; }
      if (disc !== 'IPSC' && disc !== 'SRA') { notes.push(disc ? `laji "${r.discipline}" → IPSC` : 'laji → IPSC'); disc = 'IPSC'; }
      out.discipline = disc;
      if (out.weapon) {
        const w = db.weapons.find((x) => norm(x.name) === norm(out.weapon));
        if (w) out.weaponId = w.id; else notes.push('uusi ase');
      }
      const key = `${out.date}|${norm(out.name)}|${norm(out.division)}`;
      if (existing.has(key) || seen.has(key)) { out.status = 'skip'; out.msg = 'Duplikaatti – ohitetaan'; return out; }
      seen.add(key);
      out.msg = notes.length ? 'OK · ' + notes.join(', ') : 'OK';
      return out;
    });
  }

  function analyzeAmmoCSV(text) {
    const recs = mapRows(parseCSV(text), AMMO_ALIASES, ['date', 'name', 'caliber', 'bullet', 'qty', 'notes']);
    const pending = {};
    return recs.map((r) => {
      const out = { line: r._line, status: 'ok', msg: '' };
      out.date = r.date ? parseFlexDate(r.date) : todayISO();
      out.name = (r.name || '').trim();
      out.caliber = (r.caliber || '').trim();
      out.bullet = (r.bullet || '').trim();
      out.qty = parseIntSafe(r.qty);
      out.notes = (r.notes || '').trim();
      if (!out.date) { out.status = 'err'; out.msg = 'Virheellinen päivämäärä'; return out; }
      if (!out.name) { out.status = 'err'; out.msg = 'Merkki/malli puuttuu'; return out; }
      if (!out.qty || out.qty <= 0) { out.status = 'err'; out.msg = 'Määrä puuttuu tai ei ole positiivinen'; return out; }
      const key = `${norm(out.name)}|${norm(out.caliber)}`;
      const ex = db.ammo.find((a) => `${norm(a.name)}|${norm(a.caliber)}` === key);
      if (ex) out.msg = `Lisätään saldoon (${ex.stock != null ? fmtInt(ex.stock) : 'ei seurantaa'} → +${fmtInt(out.qty)})`;
      else if (pending[key]) out.msg = 'Lisätään uuteen patruunaan';
      else { out.msg = 'Uusi patruuna'; pending[key] = true; }
      return out;
    });
  }

  function stripJsonFences(text) {
    let s = String(text || '').trim();
    const m = s.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
    if (m) s = m[1].trim();
    return s;
  }

  const AI_PROMPT_TEXT = `Olet tiedonmuunnin. Muunna käyttäjän vanhat ampumapäiväkirjat Ampumapäiväkirja-sovelluksen tuontimuotoon. Palauta VAIN yksi kelvollinen JSON-objekti (ei markdown-aitoja, ei selitystä).

Säännöt:
- Kieli: suomi kenttien sisällössä (nimet, muistiinpanot).
- Päivämäärät ISO-muodossa YYYY-MM-DD (esim. 2024-06-15).
- Käytä desimaalipisteitä numeroissa (78.45), ei pilkkuja.
- Älä keksi kilpailuja, laukausmääriä tai tuloksia. Jos tieto puuttuu, jätä kenttä pois tai null.
- Yhdistä samannimiset aseet ja patruunat (yksi id per uniikki nimi).
- Tyypit: "training" = ratatreeni, "match" = kilpailu, "dry" = kuivaharjoittelu.
- Ratatreenissä location = ampumaradan / paikan nimi. Jos tiedät koordinaatit, lisää ranges[].
- Kuivaharjoittelussa ei rounds-kenttää; duration on minuutteja.
- Hit Factor = points / time, jos molemmat tiedossa ja hf puuttuu.

JSON-skeema (esimerkki):
{
  "format": "ampumapaivakirja-import",
  "version": 2,
  "weapons": [{ "id": "w1", "name": "CZ Shadow 2", "caliber": "9x19", "type": "Pistooli", "baseRounds": 0, "notes": "" }],
  "ammo": [{ "id": "a1", "name": "Sellier & Bellot 9mm FMJ", "caliber": "9x19", "bullet": "124 gr FMJ", "stock": null, "notes": "" }],
  "ranges": [{ "id": "r1", "name": "Hyvinkään ampumarata", "lat": 60.6308, "lon": 24.8586, "notes": "" }],
  "entries": [
    { "type": "training", "date": "2024-06-15", "discipline": "IPSC", "weaponId": "w1", "ammoId": "a1", "rounds": 200, "location": "Hyvinkään ampumarata", "rangeId": "r1", "notes": "", "drills": [{ "name": "Bill Drill", "time": 2.35, "points": 30, "hf": 12.766, "distance": 7 }] },
    { "type": "match", "date": "2024-08-03", "name": "Hyvinkää Open", "discipline": "IPSC", "division": "Production", "level": "Level I", "weaponId": "w1", "ammoId": "a1", "percent": 78.45, "place": 12, "competitors": 48, "rounds": 180, "notes": "" },
    { "type": "dry", "date": "2024-09-01", "duration": 20, "weaponId": "w1", "topic": "Vedot", "notes": "" }
  ],
  "purchases": [{ "date": "2024-05-01", "ammoId": "a1", "qty": 1000, "note": "Asekauppa" }]
}

Sallitut arvot:
- weapon.type: Pistooli | Kivääri | Haulikko | PCC | Muu
- training.discipline: SRA | IPSC | Muu
- match.discipline: IPSC | SRA
- match.level: Level I | Level II | Level III | Kansallinen | Muu

Aloita muunnos, kun käyttäjä liittää lähdeaineiston. Täysi ohje: docs/tekoaly-tuontiohje.md`;

  function analyzeDiaryImport(text) {
    let data;
    try { data = JSON.parse(stripJsonFences(text)); } catch (e) { throw new Error('JSON ei ole kelvollista.'); }
    if (!data || typeof data !== 'object') throw new Error('Tuontitiedosto on tyhjä.');
    // Hyväksy myös täysi varmuuskopio / import-skeema.
    if (data.format && data.format !== 'ampumapaivakirja-import' && !Array.isArray(data.entries)) {
      throw new Error('Tiedoston format-kentän pitäisi olla "ampumapaivakirja-import".');
    }
    if (!Array.isArray(data.entries)) throw new Error('Tiedostosta puuttuu entries-taulukko.');
    const weapons = Array.isArray(data.weapons) ? data.weapons : [];
    const ammo = Array.isArray(data.ammo) ? data.ammo : [];
    const ranges = Array.isArray(data.ranges) ? data.ranges : [];
    const purchases = Array.isArray(data.purchases) ? data.purchases : [];
    const rows = [];
    data.entries.forEach((e, i) => {
      const line = i + 1;
      if (!e || typeof e !== 'object') { rows.push({ ok: false, line, error: 'Rivi ei ole objekti' }); return; }
      const date = parseFlexDate(e.date);
      if (!date) { rows.push({ ok: false, line, error: 'Virheellinen päivämäärä', raw: e }); return; }
      const type = e.type === 'training' || e.type === 'match' || e.type === 'dry' ? e.type : null;
      if (!type) { rows.push({ ok: false, line, error: 'Tyyppi ei ole training/match/dry', raw: e }); return; }
      rows.push({
        ok: true, line, type, date,
        name: e.name || e.topic || e.location || TYPES[type].label,
        discipline: e.discipline || '',
        weapon: e.weaponId || e.weapon || '',
        rounds: e.rounds ?? e.duration ?? '',
        raw: e
      });
    });
    return { data: { weapons, ammo, ranges, purchases, entries: data.entries }, rows };
  }

  function importPreview(kind) {
    const st = ui.imp[kind];
    if (!st || !st.rows) return '';
    const rows = st.rows;
    if (kind === 'diary') {
      const ok = rows.filter((r) => r.ok).length;
      const err = rows.length - ok;
      const d = st.payload || {};
      return `<div class="lbl" style="margin-top:14px">Esikatselu${st.fileName ? ': ' + esc(st.fileName) : ''}</div>
        <p class="small" style="margin:4px 2px 0"><span class="ok-text">${ok} kirjausta</span>${err ? ` · <span class="danger-text">${err} virheellistä</span>` : ''}</p>
        <ul class="info-list">
          <li><span>Aseita tiedostossa</span><span>${fmtInt((d.weapons || []).length)}</span></li>
          <li><span>Patruunoita</span><span>${fmtInt((d.ammo || []).length)}</span></li>
          <li><span>Ampumaratoja</span><span>${fmtInt((d.ranges || []).length)}</span></li>
          <li><span>Ostotapahtumia</span><span>${fmtInt((d.purchases || []).length)}</span></li>
        </ul>
        <div class="table-wrap"><table class="preview"><thead><tr><th>Päivä</th><th>Tyyppi</th><th>Nimi / paikka</th><th>Laji</th><th></th></tr></thead>
          <tbody>${rows.slice(0, 200).map((r) => r.ok
            ? `<tr><td>${esc(fmtDate(r.date))}</td><td>${esc(TYPES[r.type]?.label || r.type)}</td><td>${esc(r.name)}</td><td>${esc(r.discipline)}</td><td class="ok-text">OK</td></tr>`
            : `<tr class="err"><td colspan="4">Rivi ${r.line}: ${esc(r.error)}</td><td></td></tr>`).join('')}
        </tbody></table></div>
        <div class="btn-row">
          <button type="button" class="btn primary" data-act="imp-save" data-kind="diary" ${ok ? '' : 'disabled'}>Tuo ja yhdistä</button>
          <button type="button" class="btn" data-act="imp-cancel" data-kind="diary">Peruuta</button>
        </div>`;
    }
    const ok = rows.filter((r) => r.status === 'ok').length;
    const err = rows.filter((r) => r.status === 'err').length;
    const skip = rows.filter((r) => r.status === 'skip').length;
    let table;
    if (kind === 'match') {
      table = `<table class="preview"><thead><tr><th>Rivi</th><th>Päivä</th><th>Kisa</th><th>Laji</th><th>Divisioona</th><th>Ase</th><th>%</th><th>Sij.</th><th>Ls</th><th>Tila</th></tr></thead><tbody>
        ${rows.slice(0, 200).map((r) => `<tr class="${r.status}"><td>${r.line}</td><td>${r.date ? fmtDate(r.date) : esc(r.raw?.date || '')}</td><td>${esc(r.name)}</td><td>${esc(r.discipline || '')}</td><td>${esc(r.division)}</td><td>${esc(r.weapon)}</td><td>${r.percent != null ? fmtDec(r.percent, 2) : ''}</td><td>${r.place ?? ''}${r.competitors ? '/' + r.competitors : ''}</td><td>${r.rounds || ''}</td><td>${esc(r.msg)}</td></tr>`).join('')}
      </tbody></table>`;
    } else {
      table = `<table class="preview"><thead><tr><th>Rivi</th><th>Päivä</th><th>Merkki / malli</th><th>Kaliiperi</th><th>Luoti</th><th>Määrä</th><th>Tila</th></tr></thead><tbody>
        ${rows.slice(0, 200).map((r) => `<tr class="${r.status}"><td>${r.line}</td><td>${r.date ? fmtDate(r.date) : ''}</td><td>${esc(r.name)}</td><td>${esc(r.caliber)}</td><td>${esc(r.bullet)}</td><td>${r.qty ?? ''}</td><td>${esc(r.msg)}</td></tr>`).join('')}
      </tbody></table>`;
    }
    return `<div class="lbl" style="margin-top:14px">Esikatselu${st.fileName ? ': ' + esc(st.fileName) : ''}</div>
      <p class="small" style="margin:4px 2px 0"><span class="ok-text">${ok} tuodaan</span>${skip ? ` · <span class="faint">${skip} ohitetaan</span>` : ''}${err ? ` · <span class="danger-text">${err} virheellistä</span>` : ''}</p>
      <div class="table-wrap">${table}</div>
      ${rows.length > 200 ? `<p class="faint small">Näytetään 200 ensimmäistä riviä.</p>` : ''}
      <div class="btn-row">
        <button type="button" class="btn primary" data-act="imp-save" data-kind="${kind}" ${ok ? '' : 'disabled'}>Tallenna ${ok} riviä</button>
        <button type="button" class="btn" data-act="imp-cancel" data-kind="${kind}">Peruuta</button>
      </div>`;
  }

  function runImportParse(kind, text, fileName, pasted) {
    if (kind === 'diary') {
      try {
        const analyzed = analyzeDiaryImport(text);
        if (!analyzed.rows.length) { toast('Tuontitiedostosta ei löytynyt kirjauksia.', true); return; }
        ui.imp.diary = { rows: analyzed.rows, payload: analyzed.data, fileName, pasted: pasted || '' };
        $('#imp-preview-diary').innerHTML = importPreview('diary');
        $('#imp-preview-diary').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        toast(`Esikatselu: ${analyzed.rows.filter((r) => r.ok).length} kirjausta`);
      } catch (err) {
        toast(err.message || 'Tuonnin esikatselu epäonnistui.', true);
      }
      return;
    }
    const rows = kind === 'match' ? analyzeMatchCSV(text) : analyzeAmmoCSV(text);
    if (!rows.length) { toast('CSV-tiedostosta ei löytynyt rivejä.', true); return; }
    ui.imp[kind] = { rows, fileName, pasted: pasted || '' };
    $(`#imp-preview-${kind}`).innerHTML = importPreview(kind);
    $(`#imp-preview-${kind}`).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function mergeByName(list, incoming, keyFields, build) {
    let added = 0;
    const idMap = {};
    (incoming || []).forEach((item) => {
      if (!item) return;
      const oldId = item.id;
      let found = list.find((x) => keyFields.every((k) => norm(x[k]) === norm(item[k] || '')));
      if (!found && oldId) found = list.find((x) => x.id === oldId);
      if (found) {
        if (oldId) idMap[oldId] = found.id;
      } else {
        const neu = build(item);
        list.push(neu);
        if (oldId) idMap[oldId] = neu.id;
        added++;
      }
    });
    return { added, idMap };
  }

  function saveDiaryImport() {
    const st = ui.imp.diary;
    if (!st?.payload) return;
    const now = new Date().toISOString();
    const p = st.payload;
    const wMap = mergeByName(db.weapons, p.weapons, ['name'], (w) => ({
      id: uid(), name: String(w.name || 'Ase').trim(), caliber: w.caliber || '', type: WEAPON_TYPES.includes(w.type) ? w.type : 'Muu',
      baseRounds: Number(w.baseRounds) || 0, notes: w.notes || '', archived: false, createdAt: now, imported: true
    }));
    const aMap = mergeByName(db.ammo, p.ammo, ['name', 'caliber'], (a) => ({
      id: uid(), name: String(a.name || 'Patruuna').trim(), caliber: a.caliber || '', bullet: a.bullet || '', notes: a.notes || '',
      stock: a.stock == null || a.stock === '' ? null : Number(a.stock), archived: false, createdAt: now, imported: true
    }));
    const rMap = mergeByName(db.ranges, p.ranges, ['name'], (r) => ({
      id: uid(), name: String(r.name || 'Rata').trim(), lat: r.lat == null ? null : Number(r.lat), lon: r.lon == null ? null : Number(r.lon),
      notes: r.notes || '', archived: false, createdAt: now, imported: true
    }));
    let entriesAdded = 0;
    st.rows.filter((r) => r.ok).forEach((row) => {
      const e = row.raw || {};
      const type = row.type;
      const mapId = (map, id) => (id && map.idMap[id]) || id || '';
      const weaponId = mapId(wMap, e.weaponId) || (e.weapon ? (db.weapons.find((x) => norm(x.name) === norm(e.weapon))?.id || '') : '');
      const ammoId = mapId(aMap, e.ammoId) || '';
      const rangeId = mapId(rMap, e.rangeId) || null;
      const ne = {
        id: uid(), type, date: row.date, notes: e.notes || '', weaponId, createdAt: now, updatedAt: now, imported: true, drills: []
      };
      if (type === 'training' || type === 'match') {
        ne.discipline = e.discipline || '';
        ne.ammoId = ammoId;
        ne.rounds = Number(e.rounds) || 0;
        ne.location = e.location || (rangeId ? rangeName(rangeId) : '');
        ne.rangeId = rangeId;
        if (e.geo && e.geo.lat != null) ne.geo = { lat: Number(e.geo.lat), lon: Number(e.geo.lon), accuracy: e.geo.accuracy ?? null };
        if (e.weather) ne.weather = { tempC: e.weather.tempC ?? null, windMs: e.weather.windMs ?? null, windDir: e.weather.windDir ?? null, fetchedAt: e.weather.fetchedAt || null, source: e.weather.source || 'import' };
      }
      if (type === 'training') {
        ne.drills = Array.isArray(e.drills) ? e.drills.map((d) => ({
          name: d.name, time: d.time == null ? null : Number(d.time), points: d.points == null ? null : Number(d.points),
          hf: d.hf == null ? null : Number(d.hf), distance: d.distance == null ? null : Number(d.distance)
        })).filter((d) => d.name) : [];
      }
      if (type === 'match') {
        ne.name = e.name || 'Kilpailu';
        ne.division = e.division || '';
        ne.level = e.level || '';
        ne.percent = e.percent == null || e.percent === '' ? null : Number(e.percent);
        ne.place = e.place == null || e.place === '' ? null : Number(e.place);
        ne.competitors = e.competitors == null || e.competitors === '' ? null : Number(e.competitors);
      }
      if (type === 'dry') {
        ne.duration = Number(e.duration) || 0;
        ne.topic = e.topic || '';
      }
      applyStock(ne);
      db.entries.push(ne);
      entriesAdded++;
    });
    (p.purchases || []).forEach((pu) => {
      const ammoId = (pu.ammoId && aMap.idMap[pu.ammoId]) || pu.ammoId;
      if (!ammoId || !findAmmo(ammoId)) return;
      const qty = Number(pu.qty) || 0;
      if (qty <= 0) return;
      const a = findAmmo(ammoId);
      if (a.stock != null) a.stock += qty;
      db.purchases.push({ id: uid(), ammoId, date: parseFlexDate(pu.date) || todayISO(), qty, note: pu.note || 'Tekoälytuonti', createdAt: now, imported: true });
    });
    saveData();
    ui.imp.diary = null;
    toast(`Tuotu ${entriesAdded} kirjausta · ${wMap.added} asetta · ${aMap.added} patruunaa · ${rMap.added} rataa`);
    render();
  }

  function saveImport(kind) {
    if (kind === 'diary') { saveDiaryImport(); return; }
    const st = ui.imp[kind];
    if (!st) return;
    const rows = st.rows.filter((r) => r.status === 'ok');
    const now = new Date().toISOString();
    let created = 0, newThings = 0;
    if (kind === 'match') {
      rows.forEach((r) => {
        let wid = r.weaponId || '';
        if (!wid && r.weapon) {
          let w = db.weapons.find((x) => norm(x.name) === norm(r.weapon));
          if (!w) {
            w = { id: uid(), name: r.weapon, caliber: '', type: r.division === 'PCC' ? 'PCC' : 'Pistooli', baseRounds: 0, notes: 'Luotu CSV-tuonnissa', archived: false, createdAt: now };
            db.weapons.push(w); newThings++;
          }
          wid = w.id;
        }
        db.entries.push({
          id: uid(), type: 'match', date: r.date, name: r.name, discipline: r.discipline, division: r.division, level: MATCH_LEVELS.find((l) => norm(l) === norm(r.level)) || r.level || '',
          weaponId: wid, ammoId: '', percent: r.percent, place: r.place, competitors: r.competitors, rounds: r.rounds || 0, notes: r.notes,
          drills: [], stock: null, createdAt: now, updatedAt: now, imported: true
        });
        created++;
      });
      toast(`${created} kisatulosta tuotu${newThings ? ` · ${newThings} uutta asetta` : ''}`);
    } else {
      rows.forEach((r) => {
        let a = db.ammo.find((x) => norm(x.name) === norm(r.name) && norm(x.caliber) === norm(r.caliber));
        if (!a) {
          a = { id: uid(), name: r.name, caliber: r.caliber, bullet: r.bullet, notes: '', stock: 0, archived: false, createdAt: now };
          db.ammo.push(a); newThings++;
        }
        a.stock = (a.stock ?? 0) + r.qty;
        db.purchases.push({ id: uid(), ammoId: a.id, date: r.date, qty: r.qty, note: r.notes, createdAt: now, imported: true });
        created++;
      });
      toast(`${created} ostoriviä tuotu${newThings ? ` · ${newThings} uutta patruunaa` : ''}`);
    }
    saveData();
    ui.imp[kind] = null;
    render();
  }

  // ---------- JSON-varmuuskopio ----------
  function exportBackup() {
    const data = { app: 'Ampumapäiväkirja', exportedAt: new Date().toISOString(), ...db };
    const name = `ampumapaivakirja-varmuuskopio-${stamp()}.json`;
    shareOrDownload(name, JSON.stringify(data, null, 2), 'application/json').then((r) => { if (r !== 'cancelled') toast(r === 'shared' ? 'Varmuuskopio jaettu' : `Varmuuskopio ladattu: ${name}`); });
  }

  async function restoreBackup(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { toast('Tiedosto ei ole kelvollista JSONia.', true); return; }
    if (!data || typeof data !== 'object' || !Array.isArray(data.entries)) { toast('Tiedosto ei ole Ampumapäiväkirjan varmuuskopio.', true); return; }
    const inc = migrate(data);
    const summary = `${inc.entries.length} kirjausta, ${inc.weapons.length} asetta, ${inc.ammo.length} patruunaa, ${(inc.ranges || []).length} rataa`;
    const replace = await confirmDialog({
      title: 'Palauta varmuuskopio',
      text: `Varmuuskopiossa: ${summary}.\n\nYhdistä = lisää puuttuvat tiedot nykyisiin.\nKorvaa = poistaa nykyiset tiedot ja käyttää varmuuskopiota.`,
      ok: 'Korvaa', cancel: 'Yhdistä…'
    });
    if (replace) {
      const sure = await confirmDialog({ title: 'Korvataanko kaikki tiedot?', text: 'Nykyiset tiedot poistetaan pysyvästi.', ok: 'Korvaa', danger: true });
      if (!sure) return;
      delete inc.app; delete inc.exportedAt;
      db = migrate(inc);
      saveData();
      toast(`Varmuuskopio palautettu (${summary})`);
    } else {
      const merge = await confirmDialog({ title: 'Yhdistetäänkö tiedot?', text: 'Varmuuskopiosta lisätään ne kirjaukset, aseet, patruunat ja radat, joita ei vielä ole.', ok: 'Yhdistä' });
      if (!merge) return;
      let added = 0;
      for (const k of ['weapons', 'ammo', 'entries', 'purchases', 'ranges']) {
        const ids = new Set(db[k].map((x) => x.id));
        (inc[k] || []).forEach((x) => { if (x && x.id && !ids.has(x.id)) { db[k].push(x); added++; } });
      }
      const dn = new Set(db.drillTemplates.map((d) => d.name));
      (inc.drillTemplates || []).forEach((d) => { if (d && d.name && !dn.has(d.name)) db.drillTemplates.push(d); });
      saveData();
      toast(`Yhdistetty: ${added} uutta tietuetta`);
    }
    render();
  }

  // ---------- Esimerkkidata ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeSampleData() {
    const rnd = mulberry32(20261213);
    const R = (a, b) => a + rnd() * (b - a);
    const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
    const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = addMonths(today, -120);
    const total = today - start;
    const ts = new Date().toISOString();

    const weapons = [
      { id: 'ex-w1', name: 'CZ Shadow 2', caliber: '9x19', type: 'Pistooli', baseRounds: 6000, notes: 'Kilpa-ase, Production.' },
      { id: 'ex-w2', name: 'Glock 17 MOS', caliber: '9x19', type: 'Pistooli', baseRounds: 1500, notes: 'Punapiste, Production Optics.' },
      { id: 'ex-w3', name: 'AR-15 16"', caliber: '.223 Rem', type: 'Kivääri', baseRounds: 800, notes: 'SRA-kivääri, 1–6x kiikari.' },
      { id: 'ex-w4', name: 'CZ Scorpion EVO3 S1 Carbine', caliber: '9x19', type: 'PCC', baseRounds: 0, notes: '' }
    ].map((w) => ({ ...w, archived: false, sample: true, createdAt: ts }));
    const ammo = [
      { id: 'ex-a1', name: 'Sellier & Bellot 9mm FMJ', caliber: '9x19', bullet: '124 gr FMJ', stock: 1450 },
      { id: 'ex-a2', name: 'Geco 9mm FMJ', caliber: '9x19', bullet: '124 gr FMJ, erä 2311', stock: 260 },
      { id: 'ex-a3', name: 'Lapua .223 Rem FMJ', caliber: '.223 Rem', bullet: '55 gr FMJ', stock: 380 },
      { id: 'ex-a4', name: 'Oma lataus 9mm', caliber: '9x19', bullet: '147 gr, VV N320', stock: null }
    ].map((a) => ({ ...a, notes: '', archived: false, sample: true, createdAt: ts }));

    const entries = [];
    const ranges = [
      { id: 'ex-r1', name: 'Hyvinkään ampumarata', lat: 60.6308, lon: 24.8586, notes: 'Ulkorata' },
      { id: 'ex-r2', name: 'Seuran halli, Vantaa', lat: 60.2941, lon: 25.0408, notes: 'Sisähalli' },
      { id: 'ex-r3', name: 'Santahamina', lat: 60.1405, lon: 25.0520, notes: '' },
      { id: 'ex-r4', name: 'Lahden ampumakeskus', lat: 60.9826, lon: 25.6615, notes: '' },
      { id: 'ex-r5', name: 'Kouvolan rata', lat: 60.8667, lon: 26.7000, notes: '' }
    ].map((r) => ({ ...r, archived: false, sample: true, createdAt: ts }));
    const locs = ranges.map((r) => r.name);
    const ipscNames = ['Kevät-IPSC', 'Hyvinkää Open', 'Seuran IPSC-kisa', 'Pohjola Cup', 'Syys-Classic', 'Tampere Open', 'Kouvola Shoot', 'SM-kilpailu', 'Helsinki Handgun'];
    const sraNames = ['SRA-mestaruus', 'Reserviläiskisa', 'SRA-cup', 'Syysottelu SRA'];
    const notesPool = ['Vedot sujuivat hyvin.', 'Tuuli haittasi.', 'Keskity katseen siirtoon.', 'Liikaa kiirettä lippaanvaihdoissa.', 'Hyvä rytmi koko päivän.', '', '', '', ''];
    const dryTopics = ['Vedot', 'Lippaanvaihdot', 'Liipaisunhallinta', 'Siirtymät', 'Asentojen vaihdot'];
    let n = 0;
    const id = () => 'ex-e' + (++n);

    for (let d = new Date(start); d <= today; d = addDays(d, 1)) {
      const p = (d - start) / total;
      const iso = toISO(d);
      const m = d.getMonth();
      const season = m >= 3 && m <= 9 ? 1.35 : 0.7;
      const w2ok = p > 0.6, w3ok = p > 0.4, w4ok = p > 0.8;

      if (rnd() < (0.06 + 0.06 * p) * season) {
        const r = rnd();
        const disc = r < 0.62 ? 'IPSC' : r < 0.92 ? 'SRA' : 'Muu';
        let weaponId = 'ex-w1';
        if (disc === 'SRA' && w3ok && rnd() < 0.6) weaponId = 'ex-w3';
        else if (w2ok && rnd() < 0.35) weaponId = 'ex-w2';
        else if (w4ok && rnd() < 0.15) weaponId = 'ex-w4';
        const ammoId = weaponId === 'ex-w3' ? 'ex-a3' : pick(['ex-a1', 'ex-a1', 'ex-a2', 'ex-a4']);
        const drills = [];
        if (disc === 'IPSC' && weaponId !== 'ex-w3') {
          if (rnd() < 0.65) { const t = round(Math.max(1.6, 3.3 - 1.1 * p + R(-0.25, 0.25)), 2); const pts = rnd() < 0.3 ? 28 : 30; drills.push({ name: 'Bill Drill', time: t, points: pts, hf: round(pts / t, 4), distance: 7 }); }
          if (rnd() < 0.3) { const t = round(Math.max(4, 7.8 - 2.4 * p + R(-0.5, 0.5)), 2); const pts = Math.round(R(52, 60)); drills.push({ name: 'El Presidente', time: t, points: pts, hf: round(pts / t, 4), distance: 10 }); }
          if (rnd() < 0.4) drills.push({ name: 'Veto + 1. laukaus', time: round(Math.max(0.85, 1.65 - 0.5 * p + R(-0.1, 0.1)), 2), points: 5, hf: null, distance: 7 });
          if (rnd() < 0.3) drills.push({ name: 'Lippaanvaihto', time: round(Math.max(0.9, 2.1 - 0.6 * p + R(-0.12, 0.12)), 2), points: null, hf: null, distance: 7 });
        }
        const locName = pick(locs);
        const range = ranges.find((r) => r.name === locName);
        entries.push({
          id: id(), type: 'training', date: iso, discipline: disc, weaponId, ammoId,
          rounds: Math.round(R(6, 30)) * 10, location: locName, rangeId: range?.id || null,
          notes: pick(notesPool), drills,
          weather: rnd() < 0.45 ? { tempC: round(R(-8, 24), 1), windMs: round(R(0.5, 8), 1), windDir: Math.round(R(0, 359)), source: 'sample' } : null
        });
      }
      if (rnd() < (m >= 3 && m <= 9 ? 0.035 : 0.006)) {
        const pct = Math.min(97, Math.max(35, 52 + 28 * Math.pow(p, 0.8) + R(-8, 8)));
        const comp = Math.round(R(30, 120));
        const place = Math.max(1, Math.min(comp, Math.round(comp * (1 - pct / 100) * 1.7 + R(-2, 3))));
        const useW2 = w2ok && rnd() < 0.3, useW4 = w4ok && rnd() < 0.15;
        const weaponId = useW4 ? 'ex-w4' : useW2 ? 'ex-w2' : 'ex-w1';
        entries.push({ id: id(), type: 'match', date: iso, name: pick(ipscNames), discipline: 'IPSC', division: useW4 ? 'PCC' : useW2 ? 'Production Optics' : 'Production',
          level: rnd() < 0.6 ? 'Level I' : rnd() < 0.8 ? 'Level II' : rnd() < 0.9 ? 'Level III' : 'Kansallinen',
          weaponId, ammoId: 'ex-a1', percent: round(pct, 2), place, competitors: comp, rounds: Math.round(R(12, 22)) * 10, notes: pick(notesPool), drills: [] });
      }
      if (rnd() < (m >= 4 && m <= 9 ? 0.012 : 0.002)) {
        const pct = Math.min(96, Math.max(30, 48 + 26 * Math.pow(p, 0.9) + R(-9, 9)));
        const comp = Math.round(R(25, 80));
        const rifle = w3ok && rnd() < 0.6;
        entries.push({ id: id(), type: 'match', date: iso, name: pick(sraNames), discipline: 'SRA', division: rifle ? 'Avoin' : 'TST', level: rnd() < 0.7 ? 'Level I' : 'Kansallinen',
          weaponId: rifle ? 'ex-w3' : 'ex-w1', ammoId: rifle ? 'ex-a3' : 'ex-a1', percent: round(pct, 2), place: Math.max(1, Math.round(comp * (1 - pct / 100) * 1.6)), competitors: comp,
          rounds: Math.round(R(8, 15)) * 10, notes: '', drills: [] });
      }
      if (p > 0.45 && rnd() < (p > 0.8 ? 0.16 : 0.08)) {
        entries.push({ id: id(), type: 'dry', date: iso, duration: pick([10, 15, 15, 20, 30, 45]), weaponId: w2ok && rnd() < 0.4 ? 'ex-w2' : 'ex-w1', topic: pick(dryTopics), notes: '', drills: [] });
      }
    }
    // Varmistetaan, että viimeisimmältä kuukaudelta löytyy treeni ja drill.
    const recent = toISO(addDays(today, -2));
    entries.push({
      id: id(), type: 'training', date: recent, discipline: 'IPSC', weaponId: 'ex-w1', ammoId: 'ex-a1', rounds: 200,
      location: 'Hyvinkään ampumarata', rangeId: 'ex-r1', notes: 'Hyvä treeni, Bill Drill parani.',
      weather: { tempC: 4.2, windMs: 3.1, windDir: 210, source: 'sample' },
      drills: [{ name: 'Bill Drill', time: 2.12, points: 30, hf: round(30 / 2.12, 4), distance: 7 }, { name: 'El Presidente', time: 5.35, points: 58, hf: round(58 / 5.35, 4), distance: 10 }]
    });
    entries.forEach((e) => { e.sample = true; e.stock = null; e.createdAt = ts; e.updatedAt = ts; });
    const purchases = [
      { id: 'ex-p1', ammoId: 'ex-a1', date: toISO(addDays(today, -40)), qty: 1000, note: 'Esimerkkiosto', sample: true },
      { id: 'ex-p2', ammoId: 'ex-a3', date: toISO(addDays(today, -75)), qty: 400, note: 'Esimerkkiosto', sample: true }
    ];
    return { weapons, ammo, entries, purchases, ranges };
  }

  async function loadSample() {
    if (db.entries.some((e) => e.sample) || db.weapons.some((w) => w.sample)) { toast('Esimerkkidata on jo ladattu.'); return; }
    const s = makeSampleData();
    db.weapons.push(...s.weapons);
    db.ammo.push(...s.ammo);
    db.ranges.push(...s.ranges);
    db.entries.push(...s.entries);
    db.purchases.push(...s.purchases);
    saveData();
    toast(`Esimerkkidata ladattu: ${s.entries.length} kirjausta`);
    render();
  }

  async function clearSample() {
    const ok = await confirmDialog({ title: 'Poistetaanko esimerkkidata?', text: 'Vain esimerkiksi merkityt aseet, patruunat, radat ja kirjaukset poistetaan. Omat tietosi säilyvät.', ok: 'Poista', danger: true });
    if (!ok) return;
    db.entries.filter((e) => e.sample).forEach(revertStock);
    db.entries = db.entries.filter((e) => !e.sample);
    db.weapons = db.weapons.filter((w) => !w.sample);
    db.ammo = db.ammo.filter((a) => !a.sample);
    db.ranges = db.ranges.filter((r) => !r.sample);
    db.purchases = db.purchases.filter((p) => !p.sample);
    ui.exp.selected.clear();
    saveData();
    toast('Esimerkkidata poistettu');
    render();
  }

  async function wipeAll() {
    const ok = await confirmDialog({ title: 'Tyhjennetäänkö kaikki tiedot?', text: 'Kaikki kirjaukset, aseet, patruunat ja radat poistetaan tästä laitteesta. Ota ensin varmuuskopio!', ok: 'Tyhjennä', danger: true });
    if (!ok) return;
    db = emptyData();
    ui.exp.selected.clear();
    saveData();
    toast('Kaikki tiedot poistettu');
    render();
  }

  // ===========================================================================
  // Tapahtumat
  // ===========================================================================
  function setPath(path, value) {
    const [a, b] = path.split('.');
    ui[a][b] = value;
  }

  function afterBind(path) {
    const scope = path.split('.')[0];
    if (scope === 'diary') { ui.diary.limit = 60; renderDiaryList(); }
    else if (scope === 'stats') { const y = window.scrollY; render(); window.scrollTo(0, y); }
    else if (scope === 'exp') { if (path === 'exp.notes') updateReport(); else renderExportPicker(); }
  }

  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.bind && t.type !== 'date' && t.tagName !== 'SELECT') {
      setPath(t.dataset.bind, t.value);
      afterBind(t.dataset.bind);
    }
    if (t.dataset.drill != null && sheetCtx && sheetCtx.drills) {
      sheetCtx.drills[Number(t.dataset.drill)][t.dataset.field] = t.value;
    }
  });

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.bind && (t.type === 'date' || t.tagName === 'SELECT')) {
      setPath(t.dataset.bind, t.value);
      afterBind(t.dataset.bind);
    }
    if (t.dataset.bindCheck) {
      setPath(t.dataset.bindCheck, t.checked);
      afterBind(t.dataset.bindCheck);
    }
    if (t.dataset.pick) {
      if (t.checked) ui.exp.selected.add(t.dataset.pick); else ui.exp.selected.delete(t.dataset.pick);
      renderExportPicker();
    }
    if (t.id === 'drill-pick') {
      $('#drill-custom').classList.toggle('hidden', t.value !== '__custom');
      if (t.value === '__custom') $('#drill-custom').focus();
    }
    if (t.dataset.actChange === 'toggle-track') {
      $('#stock-wrap').classList.toggle('hidden', !t.checked);
    }
    if (t.dataset.actChange === 'range-pick' && sheetCtx?.kind === 'entry') {
      const r = findRange(t.value);
      if (r) {
        const form = t.form;
        if (form?.elements.location && (!form.elements.location.value || activeRanges().some((x) => norm(x.name) === norm(form.elements.location.value)))) {
          form.elements.location.value = r.name;
        }
        if (r.lat != null) writeGeoToForm({ lat: r.lat, lon: r.lon, accuracy: null, fromRange: true });
        sheetCtx.askedLocation = true;
        updateLocStatus();
      }
    }
    if (t.dataset.autoAmmo && sheetCtx && sheetCtx.kind === 'entry') {
      const form = t.form;
      if (form && form.elements.ammoId && !form.elements.ammoId.value && t.value) {
        const last = sortedEntries().find((e) => e.weaponId === t.value && e.ammoId && findAmmo(e.ammoId) && !findAmmo(e.ammoId).archived);
        if (last) form.elements.ammoId.value = last.ammoId;
      }
    }
    if (t.dataset.file) handleFile(t);
  });

  function handleFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const kind = input.dataset.file;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (kind === 'backup') restoreBackup(text);
      else if (kind === 'ai-import') runImportParse('diary', text, file.name);
      else runImportParse(kind.replace('csv-', ''), text, file.name);
      input.value = '';
    };
    reader.onerror = () => toast('Tiedoston lukeminen epäonnistui.', true);
    reader.readAsText(file, 'utf-8');
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if ($('#dialog-backdrop').classList.contains('open')) return;
      if (sheetCtx) closeSheet();
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('.item-card')) {
      ev.preventDefault();
      ev.target.click();
    }
  });

  document.addEventListener('click', (ev) => {
    const tipEl = ev.target.closest('[data-tip]');
    if (tipEl) {
      const card = tipEl.closest('.chart-card');
      const tip = card && card.querySelector('.chart-tip');
      if (tip) tip.innerHTML = `<b>${esc(tipEl.getAttribute('data-tip'))}</b>`;
    }
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;
    switch (act) {
      case 'tab': setTab(el.dataset.tab); break;
      case 'goto-armory': setTab('asekaappi'); break;
      case 'new-entry': openEntrySheet(el.dataset.type); break;
      case 'edit-entry': { const e = db.entries.find((x) => x.id === id); if (e) openEntrySheet(e.type, e); break; }
      case 'entry-copy': { const e = db.entries.find((x) => x.id === sheetCtx?.id); if (e) { closeSheet(); setTimeout(() => openEntrySheet(e.type, e, { copy: true }), 60); } break; }
      case 'entry-delete': if (sheetCtx?.id) deleteEntry(sheetCtx.id); break;
      case 'sheet-close': closeSheet(); break;
      case 'sheet-save': saveSheet(); break;
      case 'toggle-filters': ui.diary.showFilters = !ui.diary.showFilters; render(); break;
      case 'clear-filters': Object.assign(ui.diary, { q: '', type: '', disc: '', weapon: '', ammo: '', from: '', to: '', limit: 60 }); render(); break;
      case 'more-entries': ui.diary.limit += 100; renderDiaryList(); break;
      case 'num-add': {
        const input = $('#sheet-form').elements[el.dataset.target];
        input.value = (parseIntSafe(input.value) || 0) + Number(el.dataset.n);
        input.classList.remove('invalid');
        break;
      }
      case 'num-reset': $('#sheet-form').elements[el.dataset.target].value = '0'; break;
      case 'set-field': $('#sheet-form').elements[el.dataset.name].value = el.dataset.v; break;
      case 'drill-add': {
        const sel = $('#drill-pick');
        let name = sel.value;
        if (name === '__custom') {
          name = $('#drill-custom').value.trim();
          if (!name) { toast('Anna oman harjoitteen nimi.', true); $('#drill-custom').focus(); break; }
          if (!drillNames().some((n) => norm(n) === norm(name))) {
            db.drillTemplates.push({ id: uid(), name });
            saveData();
            sel.innerHTML = drillPickOptions();
          }
          sel.value = name;
          $('#drill-custom').value = '';
          $('#drill-custom').classList.add('hidden');
        }
        const tpl = DRILL_TEMPLATES.find((d) => d.name === name);
        const prev = sortedEntries().flatMap((e) => e.drills || []).find((d) => d.name === name);
        sheetCtx.drills.push({ name, time: '', points: prev?.points ?? '', hf: '', distance: tpl?.distance ?? prev?.distance ?? '' });
        renderDrills();
        const inputs = $$('#drills input[data-field="time"]');
        if (inputs.length) inputs[inputs.length - 1].focus();
        break;
      }
      case 'drill-remove': sheetCtx.drills.splice(Number(el.dataset.idx), 1); renderDrills(); break;
      case 'calc-hf': {
        const d = sheetCtx.drills[Number(el.dataset.idx)];
        const t = parseNum(d.time), p = parseNum(d.points);
        if (!t || p == null) { toast('Anna ensin aika ja pisteet.', true); break; }
        d.hf = String(Math.round((p / t) * 10000) / 10000).replace('.', ',');
        renderDrills();
        break;
      }
      case 'armory-seg': ui.armory.seg = el.dataset.v; render(); break;
      case 'toggle-archived': ui.armory.showArchived = !ui.armory.showArchived; render(); break;
      case 'new-weapon': openWeaponSheet(null); break;
      case 'edit-weapon': openWeaponSheet(findWeapon(id)); break;
      case 'weapon-archive': {
        const w = findWeapon(sheetCtx?.id);
        if (w) { w.archived = !w.archived; saveData(); closeSheet(); toast(w.archived ? 'Ase arkistoitu' : 'Ase palautettu käyttöön'); render(); }
        break;
      }
      case 'weapon-delete': deleteWeapon(sheetCtx?.id); break;
      case 'new-ammo': openAmmoSheet(null); break;
      case 'edit-ammo': openAmmoSheet(findAmmo(id)); break;
      case 'ammo-archive': {
        const a = findAmmo(sheetCtx?.id);
        if (a) { a.archived = !a.archived; saveData(); closeSheet(); toast(a.archived ? 'Patruuna arkistoitu' : 'Patruuna palautettu'); render(); }
        break;
      }
      case 'ammo-delete': deleteAmmo(sheetCtx?.id); break;
      case 'new-range': openRangeSheet(null); break;
      case 'edit-range': openRangeSheet(findRange(id)); break;
      case 'range-archive': {
        const r = findRange(sheetCtx?.id);
        if (r) { r.archived = !r.archived; saveData(); closeSheet(); toast(r.archived ? 'Rata arkistoitu' : 'Rata palautettu'); render(); }
        break;
      }
      case 'range-delete': deleteRange(sheetCtx?.id); break;
      case 'range-fill-gps': {
        AmpumaGeo.getPosition().then((pos) => {
          const form = $('#sheet-form');
          if (!form) return;
          form.elements.lat.value = String(pos.lat).replace('.', ',');
          form.elements.lon.value = String(pos.lon).replace('.', ',');
          toast('Koordinaatit täytetty');
        }).catch((err) => toast(err.message || 'Sijaintia ei saatu.', true));
        break;
      }
      case 'use-location': useCurrentLocation({ askWeather: true }); break;
      case 'fetch-weather': {
        const form = $('#sheet-form');
        if (!form) break;
        let lat = parseNum(form.elements.geoLat?.value);
        let lon = parseNum(form.elements.geoLon?.value);
        const rid = form.elements.rangeId?.value;
        if ((lat == null || lon == null) && rid && findRange(rid)?.lat != null) {
          lat = findRange(rid).lat; lon = findRange(rid).lon;
        }
        if (lat == null || lon == null) {
          useCurrentLocation({ askWeather: true });
          break;
        }
        fetchWeatherForForm(lat, lon, form.elements.date?.value || todayISO());
        break;
      }
      case 'pick-nearby': {
        const r = findRange(id);
        if (r) { applyRangeToForm(r); toast(`Rata: ${r.name}`); }
        break;
      }
      case 'save-as-range': {
        const g = sheetCtx?.geo;
        const form = $('#sheet-form');
        if (!g || !form) { toast('Ei sijaintia tallennettavaksi.', true); break; }
        let name = (form.elements.location?.value || '').trim();
        if (!name) name = `Rata ${Number(g.lat).toFixed(3)}, ${Number(g.lon).toFixed(3)}`;
        const existing = activeRanges().find((r) => norm(r.name) === norm(name));
        if (existing) {
          applyRangeToForm(existing);
          toast('Rata oli jo tallennettu – valittiin se.');
          break;
        }
        const neu = { id: uid(), name, lat: g.lat, lon: g.lon, notes: '', archived: false, createdAt: new Date().toISOString() };
        db.ranges.push(neu);
        saveData();
        const sel = form.elements.rangeId;
        if (sel) {
          sel.innerHTML = rangeOptions(neu.id);
          sel.value = neu.id;
        }
        applyRangeToForm(neu);
        toast(`Rata tallennettu: ${name}`);
        break;
      }
      case 'ai-prompt-copy':
        copyText(AI_PROMPT_TEXT).then((ok) => toast(ok ? 'Tekoälyohje kopioitu – liitä se ChatGPT/Claudeen tms.' : 'Kopiointi epäonnistui.', !ok));
        break;
      case 'ai-prompt-open':
        window.open('docs/tekoaly-tuontiohje.md', '_blank', 'noopener');
        break;
      case 'purchase': ev.stopPropagation(); if (sheetCtx) closeSheet(); setTimeout(() => openPurchaseSheet(id), sheetCtx ? 60 : 0); break;
      case 'stats-period': ui.stats.period = el.dataset.v; render(); break;
      case 'drill-metric': ui.stats.drillMetric = el.dataset.v; { const y = window.scrollY; render(); window.scrollTo(0, y); } break;
      case 'rounds-bin': ui.stats.roundsBin = el.dataset.v; { const y = window.scrollY; render(); window.scrollTo(0, y); } break;
      case 'exp-select-all': exportFiltered().slice(0, 300).forEach((e) => ui.exp.selected.add(e.id)); renderExportPicker(); break;
      case 'exp-select-none': ui.exp.selected.clear(); renderExportPicker(); break;
      case 'exp-copy': {
        const es = selectedEntries();
        if (!es.length) { toast('Valitse vähintään yksi kirjaus.', true); break; }
        copyText(buildReport(es, { notes: ui.exp.notes })).then((ok) => toast(ok ? 'Yhteenveto kopioitu leikepöydälle' : 'Kopiointi ei onnistunut – valitse teksti ja kopioi käsin.', !ok));
        break;
      }
      case 'exp-share': {
        const es = selectedEntries();
        if (!es.length) { toast('Valitse vähintään yksi kirjaus.', true); break; }
        const text = buildReport(es, { notes: ui.exp.notes });
        if (navigator.share) {
          navigator.share({ title: 'Ampumapäiväkirja – yhteenveto', text }).catch((err) => { if (err && err.name !== 'AbortError') downloadFile(`ampumapaivakirja-yhteenveto-${stamp()}.md`, text, 'text/markdown'); });
        } else {
          downloadFile(`ampumapaivakirja-yhteenveto-${stamp()}.md`, text, 'text/markdown');
          toast('Jakaminen ei ole tuettu – yhteenveto ladattiin tiedostona.');
        }
        break;
      }
      case 'exp-download': {
        const es = selectedEntries();
        if (!es.length) { toast('Valitse vähintään yksi kirjaus.', true); break; }
        const name = `ampumapaivakirja-yhteenveto-${stamp()}.md`;
        downloadFile(name, buildReport(es, { notes: ui.exp.notes }), 'text/markdown');
        toast(`Ladattu: ${name}`);
        break;
      }
      case 'backup-export': exportBackup(); break;
      case 'csv-export': exportCSV(el.dataset.kind); break;
      case 'csv-template': {
        const kind = el.dataset.kind;
        const rows = kind === 'match'
          ? [MATCH_CSV_HEADER, ['14.6.2025', 'Hyvinkää Open', 'IPSC', 'Production', 'CZ Shadow 2', '78,45', '12', '48', '180', 'Hyvä kisa']]
          : [AMMO_CSV_HEADER, [fmtDate(todayISO()), 'Sellier & Bellot 9mm FMJ', '9x19', '124 gr FMJ', '1000', 'Kuitti 123']];
        downloadFile(`pohja-${kind === 'match' ? 'kisatulokset' : 'patruunaostot'}.csv`, toCSV(rows), 'text/csv');
        break;
      }
      case 'imp-parse': {
        const kind = el.dataset.kind;
        const text = $(`#imp-text-${kind}`).value;
        if (!text.trim()) { toast('Liitä ensin CSV-teksti.', true); break; }
        runImportParse(kind, text, '', text);
        break;
      }
      case 'imp-save': saveImport(el.dataset.kind); break;
      case 'imp-cancel': ui.imp[el.dataset.kind] = null; $(`#imp-preview-${el.dataset.kind}`).innerHTML = ''; break;
      case 'sample-load': loadSample(); break;
      case 'sample-clear': clearSample(); break;
      case 'wipe-all': wipeAll(); break;
      default: break;
    }
  });

  async function deleteWeapon(id) {
    const w = findWeapon(id);
    if (!w) return;
    const n = db.entries.filter((e) => e.weaponId === id).length;
    const ok = await confirmDialog({ title: `Poistetaanko ${w.name}?`, text: n ? `Aseella on ${n} kirjausta. Kirjaukset säilyvät, mutta ase poistuu niistä. Suosittelemme arkistointia.` : 'Asetta ei ole käytetty kirjauksissa.', ok: 'Poista', danger: true });
    if (!ok) return;
    db.weapons = db.weapons.filter((x) => x.id !== id);
    saveData(); closeSheet(); toast('Ase poistettu'); render();
  }

  async function deleteAmmo(id) {
    const a = findAmmo(id);
    if (!a) return;
    const n = db.entries.filter((e) => e.ammoId === id).length;
    const ok = await confirmDialog({ title: `Poistetaanko ${a.name}?`, text: n ? `Patruunaa on käytetty ${n} kirjauksessa. Kirjaukset säilyvät. Suosittelemme arkistointia.` : '', ok: 'Poista', danger: true });
    if (!ok) return;
    db.ammo = db.ammo.filter((x) => x.id !== id);
    db.entries.forEach((e) => { if (e.stock && e.stock.ammoId === id) e.stock = null; });
    db.purchases = db.purchases.filter((p) => p.ammoId !== id);
    saveData(); closeSheet(); toast('Patruuna poistettu'); render();
  }

  async function deleteRange(id) {
    const r = findRange(id);
    if (!r) return;
    const n = db.entries.filter((e) => e.rangeId === id).length;
    const ok = await confirmDialog({ title: `Poistetaanko ${r.name}?`, text: n ? `Rataan on liitetty ${n} kirjausta. Kirjaukset säilyvät, rata-viittaus poistuu.` : '', ok: 'Poista', danger: true });
    if (!ok) return;
    db.ranges = db.ranges.filter((x) => x.id !== id);
    db.entries.forEach((e) => { if (e.rangeId === id) e.rangeId = null; });
    saveData(); closeSheet(); toast('Rata poistettu'); render();
  }

  window.addEventListener('hashchange', () => setTab(location.hash.slice(1)));
  window.addEventListener('resize', debounce(() => { if (ui.tab === 'tilastot') drawCharts(); }, 180));
  window.addEventListener('storage', (e) => { if (e.key === STORAGE_KEY) { db = loadData(); render(); } });

  // ---------------------------------------------------------------------------
  // Käynnistys
  // ---------------------------------------------------------------------------
  ui.tab = TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'paivakirja';
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch((err) => console.warn('Service worker -rekisteröinti epäonnistui', err));
    });
  }

  // Testaus- ja vianetsintäkäyttöön.
  window.Ampumapaivakirja = { get data() { return db; }, version: APP_VERSION };
})();
