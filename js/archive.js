// Archive Botanique: cabinets, sheets, checkout and herbarium.
/* global Drawing, i18n */
(function () {
  'use strict';

  // Texts the visitor reads: i18n/<lang>.json through i18n.t, content data ({ fr, en }) through i18n.pick
  const tr = (key, vars) => i18n.t(key, vars);
  const pick = (v) => i18n.pick(v);
  const plural = (key, n, vars) => tr(`${key}.${(i18n.lang === 'fr' ? n > 1 : n !== 1) ? 'other' : 'one'}`, Object.assign({ n }, vars));

  // Data not loaded (script blocked or network cut): say so instead of leaving a blank cabinet
  if (!window.ARMOIRES || !window.SPECIMENS || !window.TIROIR_SECRET || !window.FOURNITURES || !window.RARETES || !window.GRAINES || !window.Drawing) {
    const host = document.querySelector('main') || document.body;
    const show = () => host.insertAdjacentHTML('afterbegin', `<div class="caisse-vide" role="alert"><p>${tr('load.fail')}</p><button type="button" class="btn btn-creux" onclick="location.reload()">${tr('load.reload')}</button></div>`);
    i18n.ready.then(show, show);
    return;
  }

  const A = window.ARMOIRES, S = window.SPECIMENS, SECRET_SPECIMENS = window.TIROIR_SECRET, F = window.FOURNITURES, R = window.RARETES;
  const ALL_SPECIMENS = S.concat(SECRET_SPECIMENS);
  const byId = Object.fromEntries(ALL_SPECIMENS.map((p) => [p.id, p]));
  const GR = window.GRAINES;
  const supplyById = Object.fromEntries(F.map((x) => [x.id, x]));
  const seedById = Object.fromEntries(GR.map((x) => [x.id, x]));
  // Goods without stock or herbarium (supplies, seed sachets) share the same cart lines
  const goodsById = Object.assign({}, supplyById, seedById);
  const isGoods = (format) => format === 'fourniture' || format === 'graine';
  // Cuttings are no longer sold as such: common ones are gifts slipped into a seed order,
  // the rare ones (4 and 5) stay as collector's pieces, on sale.
  const isGift = (p) => !p.secret && p.rarity <= 3;
  const seedsInCart = () => state.cart.some((l) => l.format === 'graine');
  const giftInCart = () => state.cart.some((l) => l.format === 'cadeau');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Shelf positions in the cabinet image (in % of the height)
  const SHELVES = { 1: 27.7, 2: 44.1, 3: 59.4 };
  const COLUMNS = [32, 50, 68];
  const BELL_JAR = { x: 50, base: 75.2 };
  const GLASS_BOTTOM = 87.6;
  const DRAWER_THRESHOLD = 5;
  const FREE_SHIPPING = 75, SHIPPING = 7.9;
  const QUARANTINE_END = new Date(2026, 10, 14, 18, 0);
  const TIERS = [{ sap: 100, key: 'tier.1' }, { sap: 250, key: 'tier.2' }, { sap: 500, key: 'tier.3' }];
  const ROMAN_NUMERALS = ['I', 'II', 'III'];

  // ---------- State, stored in this browser ----------

  const STORE_KEY = 'archive-botanique-v1';
  const state = { cabinet: 0, neons: true, filter: 'tout', cart: [], herbarium: {}, taken: {}, sap: 0, reminders: [] };
  // Storage written before the keys went English: both forms are read, only the new one is written.
  const OLD_KEYS = { armoire: 'cabinet', panier: 'cart', herbier: 'herbarium', pris: 'taken', seve: 'sap', rappels: 'reminders' };
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (stored && typeof stored === 'object') {
      for (const [old, key] of Object.entries(OLD_KEYS)) if (stored[key] === undefined && stored[old] !== undefined) stored[key] = stored[old];
      for (const key of Object.keys(OLD_KEYS).map((o) => OLD_KEYS[o]).concat('neons')) if (stored[key] !== undefined) state[key] = stored[key];
    }
  } catch (e) { /* storage unavailable: start from scratch */ }
  if (!(state.cabinet >= 0 && state.cabinet < A.length)) state.cabinet = 0;
  state.cart = (Array.isArray(state.cart) ? state.cart : []).map((l) => (l.qty === undefined && l.qte !== undefined ? { id: l.id, format: l.format, qty: l.qte } : l));
  state.cart = (state.cart || []).filter((l) => byId[l.id] || goodsById[l.id]);
  // Old carts: a common cutting priced as a cutting is no longer sold
  state.cart = state.cart.filter((l) => isGoods(l.format) || l.format === 'cadeau' || !isGift(byId[l.id]));
  if (!seedsInCart()) state.cart = state.cart.filter((l) => l.format !== 'cadeau');

  function save() {
    try {
      const { cabinet, neons, cart, herbarium, taken, sap, reminders } = state;
      localStorage.setItem(STORE_KEY, JSON.stringify({ cabinet, neons, cart, herbarium, taken, sap, reminders }));
    } catch (e) { /* never mind */ }
  }

  // ---------- Helpers ----------

  const money = (digits) => new Intl.NumberFormat(i18n.locale(), { style: 'currency', currency: 'EUR', maximumFractionDigits: digits });
  const fmt = { format: (n) => money(2).format(n) };
  const euros = (n) => (Number.isInteger(n) ? money(0) : money(2)).format(n);
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stripAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const number = (p) => tr('num', { n: String(p.n).padStart(2, '0') });

  const stock = (p) => Math.max(0, p.stock - (state.taken[p.id] || 0));
  const inCart = (id) => state.cart.filter((l) => l.id === id).reduce((t, l) => t + l.qty, 0);
  const ownedList = () => ALL_SPECIMENS.filter((p) => state.herbarium[p.id] > 0);
  const ownedCount = () => S.filter((p) => state.herbarium[p.id] > 0).length;
  const drawerOpen = () => ownedCount() >= DRAWER_THRESHOLD;

  function nameHtml(p) {
    return `<i>${escapeHtml(p.latin)}</i>${p.cultivar ? ` <span class="fiche-cultivar">‘${escapeHtml(p.cultivar)}’</span>` : ''}`;
  }
  const nameText = (p) => p.latin + (p.cultivar ? ` ‘${p.cultivar}’` : '');

  function rarityHtml(p) {
    let pips = '';
    for (let i = 1; i <= 5; i++) pips += `<i class="${i <= p.rarity ? 'on' : ''}"></i>`;
    return `<span class="rarete r${p.rarity}"><span class="pips" aria-hidden="true">${pips}</span><span class="rarete-nom">${pick(R[p.rarity].name)}</span></span>`;
  }

  function stockText(p) {
    const n = stock(p);
    if (!n) return tr('stock.out');
    if (n === 1) return tr('stock.last');
    if (n <= 3) return tr('stock.few', { n });
    return tr('stock.many', { n });
  }

  function placeText(p) {
    if (p.secret) return tr('place.secret');
    const a = A[p.cabinet];
    if (p.place[0] === 'cloche') return tr('place.bell', { num: a.numeral });
    return tr('place.shelf', { num: a.numeral, shelf: ROMAN_NUMERALS[p.place[0] - 1] });
  }

  function nextShipping() {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    do d.setDate(d.getDate() + 1); while (d.getDay() !== 1 && d.getDay() !== 2);
    return d.toLocaleDateString(i18n.locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  }
  const isWinter = () => [10, 11, 0, 1, 2].includes(new Date().getMonth());

  function isMatch(p) {
    switch (state.filter) {
      case 'dispo': return stock(p) > 0;
      case 'eclat': return !!p.sparkle;
      case 'petit': return p.price < 20;
      case 'rare': return p.rarity >= 3;
      default: return true;
    }
  }

  // A link (address hash) that points to nothing: say so, drop the dead parameter, stay usable. Returns false.
  function unknownLink(message, fallback) {
    toast(message);
    if (window.archiveRoute) ['fiche', 'vue', 'tiroir'].forEach((k) => window.archiveRoute.clear(k));
    if (fallback) fallback();
    return false;
  }

  function toast(html) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = html;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 4300);
  }

  // ---------- Ornaments set on the shelves ----------

  const ORNAMENTS = {
    livres: `<svg viewBox="0 0 90 64"><rect x="4" y="46" width="82" height="16" rx="1" fill="#5a1e1a"/><rect x="80" y="47" width="5" height="14" fill="#e6dcc0"/><path d="M14 46v16M70 46v16" stroke="#c9a35b" stroke-width="1.2"/><rect x="10" y="32" width="70" height="14" rx="1" fill="#24402c"/><rect x="74" y="33" width="5" height="12" fill="#e6dcc0"/><path d="M18 32v14M62 32v14" stroke="#c9a35b" stroke-width="1"/><rect x="6" y="20" width="74" height="12" rx="1" fill="#6a4a1e"/><rect x="74" y="21" width="5" height="10" fill="#efe4c8"/><text x="40" y="29" text-anchor="middle" font-family="system-ui, sans-serif" font-size="6.5" fill="#e8cf8f">FLORA</text><rect x="14" y="2" width="9" height="18" fill="#3a2a4a"/><path d="M14 6h9M14 16h9" stroke="#c9a35b" stroke-width=".8"/></svg>`,
    loupe: `<svg viewBox="0 0 80 50"><path d="M36 36L76 44" stroke="#3a2412" stroke-width="7" stroke-linecap="round"/><path d="M36 36L76 44" stroke="#7a5030" stroke-width="3" stroke-linecap="round"/><ellipse cx="22" cy="34" rx="18" ry="11" fill="rgba(200,230,255,.14)" stroke="#c9a35b" stroke-width="3.2"/><ellipse cx="17" cy="31" rx="7" ry="3" fill="#fff" opacity=".25"/><circle cx="38" cy="37" r="2.4" fill="#e8cf8f"/></svg>`,
    bocal: `<svg viewBox="0 0 44 66"><rect x="10" y="2" width="24" height="10" rx="2" fill="#a47a4a"/><path d="M8 14h28v42a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6Z" fill="rgba(210,235,225,.12)" stroke="rgba(230,250,240,.45)" stroke-width="1.2"/><path d="M9 40h26v16a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5Z" fill="#6a4a24"/><g fill="#d8b878"><circle cx="14" cy="45" r="1.4"/><circle cx="20" cy="43" r="1.2"/><circle cx="27" cy="46" r="1.5"/><circle cx="31" cy="42" r="1.1"/><circle cx="17" cy="52" r="1.3"/><circle cx="24" cy="54" r="1.4"/></g><rect x="12" y="22" width="20" height="10" fill="#e8dcc0"/><text x="22" y="29.5" text-anchor="middle" font-family="ui-monospace, monospace" font-size="5" fill="#3a2a1a">Semina</text><rect x="11" y="16" width="2" height="36" rx="1" fill="#fff" opacity=".25"/></svg>`
  };

  function ornament(name, x, base, boxWidth) {
    return `<div class="ornement" style="left:${x}%;bottom:${100 - base}%;width:${boxWidth}%">${ORNAMENTS[name]}</div>`;
  }

  function glitter(p) {
    const pos = [[10, 18, 0], [82, 36, 1.1], [18, 62, 2.2], [76, 8, .6]];
    return `<span class="paillettes" aria-hidden="true">${pos.map(([x, y, d]) => `<i style="left:${x}%;top:${y}%;animation-delay:${d + (p.n % 3) * .4}s"></i>`).join('')}</span>`;
  }

  function ariaSpec(p) {
    // Starts with the visible label text (N° and the sold-out badge) so the name matches what is seen.
    const out = !stock(p);
    return `${number(p).replace(/ /g, '')}${out ? ' ' + tr('stock.out') : ''}, ${nameText(p)}, ${pick(R[p.rarity].name)}${p.sparkle ? ', ' + tr('spec.sparkle') : ''}, ${isGift(p) ? tr('spec.giftNoSale') : tr('spec.collector', { price: euros(p.price) })}${out ? '' : ', ' + stockText(p)}`;
  }

  // ---------- The cabinet ----------

  const cabinetEl = $('#armoire'), imgEl = $('#armoire-img'), contentEl = $('#contenu');

  function renderCabinet() {
    const specs = S.filter((p) => p.cabinet === state.cabinet);
    let h = '';
    for (const e of [1, 2, 3]) {
      h += `<div class="ratelier" style="bottom:${100 - SHELVES[e]}%"><span class="socle"></span><span class="pied g"></span><span class="pied d"></span><span class="rail"></span></div>`;
    }
    h += ornament('livres', 83.5, SHELVES[1], 10);
    h += ornament('loupe', 16.5, SHELVES[2], 9);
    h += ornament('bocal', 83, SHELVES[3], 5.6);

    for (const p of specs) {
      const classes = `${p.sparkle ? ' eclat' : ''}${stock(p) ? '' : ' epuise'}${isMatch(p) ? '' : ' estompe'}`;
      if (p.place[0] === 'cloche') {
        h += `<div class="faisceau" style="top:62.4%;height:${BELL_JAR.base - 62.4 - 6}%"></div>`;
        h += `<button type="button" class="cloche-btn${classes}" data-id="${p.id}" style="left:${BELL_JAR.x}%;bottom:${100 - BELL_JAR.base}%" aria-label="${escapeHtml(tr('spec.bellAria', { spec: ariaSpec(p) }))}">${Drawing.cloche(p)}</button>`;
        h += `<span class="cartel" style="left:50%;top:76.9%">${tr('cab.cartel')}</span>`;
      } else {
        const [e, c] = p.place;
        h += `<button type="button" class="tube r${p.rarity}${classes}" data-id="${p.id}" style="left:${COLUMNS[c]}%;bottom:${100 - SHELVES[e]}%" aria-label="${escapeHtml(ariaSpec(p))}"><span class="halo"></span>${Drawing.tube(p)}${p.sparkle ? glitter(p) : ''}${stock(p) ? '' : ` <span class="badge-epuise">${tr('stock.out')}</span>`}</button>`;
        // no price tag in the cabinet for now (ticket #27): the price is on the sheet
      }
    }

    // Quarantine specimens lying on the bottom pane
    h += `<span class="carton" style="left:13.5%;top:81.6%">${tr('cab.carton')}</span>`;
    [35, 50, 65].forEach((x, i) => {
      const q = { id: `quarantaine-${state.cabinet}-${i}`, n: 0, rarity: 1, drawing: {} };
      h += `<button type="button" class="couche" data-quarantaine="1" style="left:${x}%;bottom:${100 - GLASS_BOTTOM}%" aria-label="${tr('cab.quarantineTube')}">${Drawing.tube(q, { mystere: true, couche: true, sansEtiquette: true })}</button>`;
    });

    contentEl.innerHTML = h;
    $('#tiroir-d-label').textContent = drawerOpen() ? tr('place.secret') : tr('cab.drawerLocked', { n: Math.min(ownedCount(), DRAWER_THRESHOLD), max: DRAWER_THRESHOLD });
  }

  function applyNeon() {
    document.documentElement.style.setProperty('--neon', A[state.cabinet].neon);
  }

  // Cabinet transition: the current one slides to one side, the next arrives from the other (ticket #30)
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  let change = 0;
  function switchCabinet(i, { instant = false, direction = 0 } = {}) {
    if (!(Number.isInteger(i) && i >= 0 && i < A.length)) return unknownLink(tr('link.cabinet'), () => switchCabinet(0, { instant: true }));
    if (i === state.cabinet && !instant) return Promise.resolve();
    if (!direction) direction = i > state.cabinet ? 1 : -1;
    state.cabinet = i;
    save();
    if (window.archiveRoute) window.archiveRoute.set('armoire', i);
    renderChoice();
    renderIntro();
    showLabel(null);
    const token = ++change;
    const a = A[i];
    return new Promise((endAt) => {
      const ready = () => {
        if (token !== change) return endAt();
        setImage(imgEl, a);
        imgEl.alt = pick(a.alt);
        applyNeon();
        renderCabinet();
        if (!instant && !calme.matches && cabinetEl.animate) {
          cabinetEl.getAnimations().forEach((x) => x.cancel());
          cabinetEl.animate([{ transform: `translateX(${direction * 18}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
        cabinetEl.classList.remove('extinction');
        cabinetEl.classList.remove('allumage');
        void cabinetEl.offsetWidth;
        cabinetEl.classList.add('allumage');
        setTimeout(() => cabinetEl.classList.remove('allumage'), 1150);
        endAt();
      };
      if (instant) return ready();
      cabinetEl.classList.add('extinction');
      if (!calme.matches && cabinetEl.animate) {
        cabinetEl.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-direction * 18}%)`, opacity: 0 }], { duration: 230, easing: 'ease-in', fill: 'forwards' });
      }
      const preload = new Image();
      let loaded = false, awaited = false;
      const tryReady = () => { if (loaded && awaited) ready(); };
      preload.onload = preload.onerror = () => { loaded = true; tryReady(); };
      setImage(preload, a);
      setTimeout(() => { awaited = true; tryReady(); }, 230);
    });
  }

  // ---------- Console: cabinet tabs ----------

  function renderChoice() {
    $('#choix-armoires').innerHTML = A.map((a, i) => {
      const specs = S.filter((p) => p.cabinet === i);
      const pressedCount = specs.filter((p) => state.herbarium[p.id] > 0).length;
      return `<button type="button" class="choix" role="tab" aria-selected="${i === state.cabinet}" data-armoire="${i}" style="--c:${a.neon}" title="${tr('choice.title', { n: pressedCount, total: specs.length })}">
        <span class="choix-num">${a.numeral}</span>
        <span class="choix-nom">${pick(a.name)}</span>
        <span class="choix-compte">${tr('choice.count', { n: pressedCount, total: specs.length })}</span>
        <span class="choix-barre"><i style="width:${(pressedCount / specs.length) * 100}%"></i></span>
      </button>`;
    }).join('');
  }

  function renderIntro() {
    const a = A[state.cabinet];
    const specs = S.filter((x) => x.cabinet === state.cabinet);
    const tubes = specs.reduce((t, x) => t + stock(x), 0);
    const sparkles = specs.filter((x) => x.sparkle).length;
    $('#armoire-intro').innerHTML = `<div class="intro-in">
      <h2 class="intro-titre"><span>${tr('cab.name', { num: a.numeral })}</span> ${pick(a.name)}</h2>
      <p class="intro-texte">${pick(a.text)}</p>
      <p class="intro-chiffres">${tr('intro.counts', { specs: specs.length, tubes, sparkles: plural('count.sparkle', sparkles) })}</p>
    </div>`;
  }

  const FILTERS = [['tout', 'filter.all'], ['dispo', 'filter.available'], ['eclat', 'filter.sparkles'], ['petit', 'filter.cheap'], ['rare', 'filter.rare']];
  function renderFilters() {
    $('#filtres').innerHTML = FILTERS.map(([k, l]) => `<button type="button" class="puce" data-filtre="${k}" aria-pressed="${state.filter === k}">${tr(l)}</button>`).join('');
  }

  function setFilter(f) {
    if (!f || !FILTERS.some(([k]) => k === f)) f = 'tout';
    state.filter = f;
    renderFilters();
    $$('[data-id]', contentEl).forEach((t) => t.classList.toggle('estompe', !isMatch(byId[t.dataset.id])));
    $$('[data-tag]', contentEl).forEach((t) => t.classList.toggle('estompe', !isMatch(byId[t.dataset.tag])));
    renderRegistry();
    if (window.archiveRoute) window.archiveRoute.set('filtre', f === 'tout' ? null : f);
  }

  // ---------- Table: clicked tube with its card on leaf paper (ticket #27) ----------
  // On a large screen, clicking a tube displays it on the table: the cabinet slides left to make room.
  // While the table is active, hovering another tube changes the card. A second click opens the full sheet.
  // On a phone, no table: clicking directly opens the sheet.

  const sceneEl = $('.scene'), tableEl = $('#table');
  const wideScreen = matchMedia('(min-width: 1000px) and (hover: hover)');
  let onTable = null;

  function showLabel(p) {
    $$('.tube.choisi, .cloche-btn.choisi', contentEl).forEach((t) => t.classList.remove('choisi'));
    if (!p) {
      onTable = null;
      sceneEl.classList.remove('avec-table');
      tableEl.inert = true;
      return;
    }
    onTable = p.id;
    const t = contentEl.querySelector(`[data-id="${p.id}"]`);
    if (t) t.classList.add('choisi');
    const n = stock(p);
    $('#table-tube').innerHTML = p.place[0] === 'cloche' ? Drawing.cloche(p) : Drawing.tube(p);
    $('#table-tube').classList.toggle('est-cloche', p.place[0] === 'cloche');
    $('#carte').innerHTML = `<p class="etq-num">${number(p)} · ${placeText(p)}</p>
      <p class="etq-latin">${nameHtml(p)}</p>
      <p class="etq-fr">${pick(p.common)}</p>
      <div class="etq-ligne">${rarityHtml(p)}${p.sparkle ? `<span class="marque-eclat">${tr('spec.sparkle')}</span>` : ''}</div>
      <p class="etq-texte">${pick(p.text)}</p>
      <p class="etq-origine"><b>${tr('label.origin')}</b> · ${pick(p.origin)}</p>
      <div class="etq-ligne"><span class="etq-stock${n && n <= 2 ? ' bas' : ''}">${stockText(p)}</span><span class="etq-stock">${p.family}</span></div>
      <button type="button" class="btn etq-ouvrir" data-fiche="${p.id}">${tr('sheet.open')}</button>`;
    tableEl.classList.toggle('eclat', !!p.sparkle);
    sceneEl.classList.add('avec-table');
    tableEl.inert = false;
  }

  tableEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-ranger]')) return showLabel(null);
    const f = e.target.closest('[data-fiche]');
    if (f) openSheet(f.dataset.fiche);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && onTable && !document.querySelector('dialog[open]')) showLabel(null);
  });

  // ---------- Sheet ----------

  const sheetEl = $('#fiche');
  let currentSheet = null;

  function neighbours(p) {
    const itemList = p.secret ? SECRET_SPECIMENS : S.filter((x) => x.cabinet === p.cabinet);
    const i = itemList.indexOf(p);
    return [itemList[(i - 1 + itemList.length) % itemList.length], itemList[(i + 1) % itemList.length]];
  }

  function openSheet(id) {
    const p = byId[id];
    if (!p) return unknownLink(tr('link.sheet'));
    currentSheet = p;
    if (window.archiveRoute) window.archiveRoute.set('fiche', id);
    const neon = p.secret ? '#ead08f' : A[p.cabinet].neon;
    const n = stock(p);
    const alreadyTaken = inCart(p.id);
    const owned = state.herbarium[p.id] || 0;
    const care = ['care.light', 'care.humidity', 'care.watering', 'care.growth'].map((key, i) => {
      let pts = '';
      for (let k = 1; k <= 5; k++) pts += `<i class="${k <= p.care[i] ? 'on' : ''}"></i>`;
      return `<div><dt>${tr(key)}</dt><dd aria-label="${tr('care.of5', { n: p.care[i] })}">${pts}</dd></div>`;
    }).join('');
    const gift = isGift(p);
    const formats = [`<label class="format"><input type="radio" name="format" id="format-bouture" value="bouture" checked><span>${tr('format.piece')}<small>${tr('format.pieceNote')}</small></span><b>${euros(p.price)}</b></label>`];
    if (p.rooted && !gift) formats.push(`<label class="format"><input type="radio" name="format" id="format-racinee" value="racinee"><span>${tr('format.rooted')}<small>${tr('format.rootedNote')}</small></span><b>${euros(p.rooted)}</b></label>`);
    const underBell = p.place && p.place[0] === 'cloche'
      ? `<div class="grande-cloche">${Drawing.cloche(p)}</div>`
      : `<div class="grand-tube">${Drawing.tube(p)}</div>`;

    sheetEl.innerHTML = `<div class="fiche-corps" style="--neon:${neon}">
      <button type="button" class="fermer" data-fermer aria-label="${tr('sheet.close')}">×</button>
      <div class="visionneuse">
        <button type="button" class="nav-fiche prec" data-voisin="-1" aria-label="${tr('sheet.prev')}">‹</button>
        ${underBell}
        <button type="button" class="nav-fiche suiv" data-voisin="1" aria-label="${tr('sheet.next')}">›</button>
        <p class="visionneuse-legende">${placeText(p)}</p>
      </div>
      <div class="feuille-fiche${p.sparkle ? ' eclat' : ''}">
        <p class="fiche-ref">${tr('sheet.ref', { num: number(p), family: p.family })}</p>
        <span class="tampon r${p.rarity}" aria-hidden="true">${pick(R[p.rarity].name)}</span>
        <h2 class="fiche-latin" id="fiche-titre">${nameHtml(p)}</h2>
        <p class="fiche-fr">${pick(p.common)}</p>
        <div class="fiche-meta">${rarityHtml(p)}${p.sparkle ? `<span class="marque-eclat" title="${tr('sheet.sparkleTitle')}">${tr('sheet.sparkleMark')}</span>` : ''}</div>
        <p class="fiche-texte">${pick(p.text)}</p>
        <p class="fiche-origine"><b>${tr('label.origin')}</b> · ${pick(p.origin)}</p>
        <dl class="soins">${care}</dl>
        ${gift ? `<p class="fiche-statut">${tr('sheet.giftStatus')}</p>` : (n ? `<fieldset class="formats"><legend>${tr('format.legend')}</legend>${formats.join('')}</fieldset>` : '')}
        <div class="fiche-actions">
          ${n
            ? (gift
              ? `<button type="button" class="btn" id="fiche-ajout">${tr('sheet.chooseGift')} · <span id="fiche-ajout-prix">${tr('free')}</span></button>`
              : `<button type="button" class="btn" id="fiche-ajout">${tr('sheet.addToParcel')} · <span id="fiche-ajout-prix">${euros(p.price)}</span></button>`)
            : `<button type="button" class="btn btn-creux" id="fiche-rappel">${tr('sheet.remind')}</button>`}
          <span class="fiche-stock${n && n <= 2 ? ' bas' : ''}">${stockText(p)}${alreadyTaken ? ` · ${tr('sheet.alreadyIn', { n: alreadyTaken })}` : ''}</span>
        </div>
        <p class="fiche-herbier${owned ? '' : ' manque'}">${owned ? tr('sheet.owned', { n: owned }) : tr('sheet.notOwned')}</p>
      </div>
    </div>`;
    if (!sheetEl.open) sheetEl.showModal();
    const first = $('#fiche-ajout, #fiche-rappel', sheetEl);
    if (first) first.focus({ preventScroll: true });
  }

  function closeSheet() {
    sheetEl.close();
    currentSheet = null;
    if (window.archiveRoute) window.archiveRoute.clear('fiche');
  }

  sheetEl.addEventListener('click', (e) => {
    if (e.target === sheetEl || e.target.closest('[data-fermer]')) return closeSheet();
    const v = e.target.closest('[data-voisin]');
    if (v && currentSheet) return openSheet(neighbours(currentSheet)[v.dataset.voisin === '-1' ? 0 : 1].id);
    if (e.target.closest('#fiche-ajout')) {
      const format = isGift(currentSheet) ? 'cadeau' : (($('input[name="format"]:checked', sheetEl) || {}).value || 'bouture');
      if (addToCart(currentSheet.id, format)) closeSheet();
      return;
    }
    if (e.target.closest('#fiche-rappel')) {
      if (!state.reminders.includes(currentSheet.id)) state.reminders.push(currentSheet.id);
      save();
      toast(tr('toast.remind', { name: escapeHtml(currentSheet.latin) }));
      e.target.closest('#fiche-rappel').disabled = true;
    }
  });
  sheetEl.addEventListener('change', (e) => {
    if (e.target.name !== 'format' || !currentSheet) return;
    const price = e.target.value === 'racinee' ? currentSheet.rooted : currentSheet.price;
    $('#fiche-ajout-prix', sheetEl).textContent = euros(price);
  });
  sheetEl.addEventListener('keydown', (e) => {
    if (!currentSheet || e.target.matches('input[type="radio"]')) return;
    if (e.key === 'ArrowLeft') openSheet(neighbours(currentSheet)[0].id);
    if (e.key === 'ArrowRight') openSheet(neighbours(currentSheet)[1].id);
  });
  sheetEl.addEventListener('pointermove', (e) => {
    const f = e.target.closest('.feuille-fiche.eclat');
    if (!f) return;
    const r = f.getBoundingClientRect();
    f.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    f.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });

  // ---------- Checkout ----------

  const checkoutEl = $('#caisse');
  let checkoutMode = 'liste';

  function linePrice(l) {
    if (isGoods(l.format)) return goodsById[l.id].price;
    if (l.format === 'cadeau') return 0;
    const p = byId[l.id];
    return l.format === 'racinee' ? p.rooted : p.price;
  }

  function addToCart(id, format) {
    if (format === 'cadeau') {
      if (!seedsInCart()) { toast(tr('toast.giftNeedSeeds')); return false; }
      if (giftInCart()) { toast(tr('toast.giftOnce')); return false; }
    }
    if (!isGoods(format)) {
      const p = byId[id];
      const remaining = stock(p) - inCart(id);
      if (remaining <= 0) {
        toast(stock(p) ? tr('toast.allInParcel', { name: escapeHtml(p.latin) }) : tr('toast.soldOut', { name: escapeHtml(p.latin) }));
        return false;
      }
    }
    const l = state.cart.find((x) => x.id === id && x.format === format);
    if (l) l.qty += 1; else state.cart.push({ id, format, qty: 1 });
    save();
    updateCounter(true);
    const name = isGoods(format) ? pick(goodsById[id].name) : byId[id].latin;
    toast(tr('toast.added', { name: escapeHtml(name) }));
    return true;
  }

  function updateCounter(typed) {
    const n = state.cart.reduce((t, l) => t + l.qty, 0);
    const el = $('#caisse-nb');
    el.textContent = n;
    if (typed) { el.classList.remove('tape'); void el.offsetWidth; el.classList.add('tape'); }
    $('#seve-nb').textContent = Math.round(state.sap);
  }

  function totals() {
    const subtotal = state.cart.reduce((t, l) => t + linePrice(l) * l.qty, 0);
    const shippingCost = !state.cart.length || subtotal >= FREE_SHIPPING ? 0 : SHIPPING;
    return { subtotal, shipping: shippingCost, total: subtotal + shippingCost };
  }

  function sapOf(cart) {
    return cart.reduce((t, l) => {
      if (isGoods(l.format) || l.format === 'cadeau') return t;
      return t + linePrice(l) * l.qty * (byId[l.id].sparkle ? 2 : 1);
    }, 0);
  }

  function renderCheckout() {
    const { subtotal, shipping: shippingCost, total } = totals();
    let mainBody = '';
    if (checkoutMode === 'scelle') {
      mainBody = `<div class="scelle">${SEAL}<h3>${tr('checkout.sealed')}</h3><p>${tr(lastReport.key, lastReport.vars)}</p><button type="button" class="btn" data-herbier>${tr('checkout.seeHerbarium')}</button></div>`;
      checkoutEl.innerHTML = `<div class="caisse-corps"><div class="caisse-tete"><h2 id="caisse-titre">${tr('checkout.title')}</h2></div><div class="caisse-lignes">${mainBody}</div><div></div><button type="button" class="fermer" data-fermer aria-label="${tr('checkout.close')}">×</button></div>`;
      return;
    }
    if (!state.cart.length) {
      mainBody = `<div class="caisse-vide"><p>${tr('checkout.empty')}</p><button type="button" class="btn btn-creux" data-fermer>${tr('checkout.home')}</button></div>`;
    } else if (checkoutMode === 'commande') {
      mainBody = `<form class="commande" id="form-commande">
        <label for="c-nom">${tr('form.name')}<input id="c-nom" name="nom" autocomplete="name" required></label>
        <label for="c-mail">${tr('form.email')}<input id="c-mail" name="mail" type="email" autocomplete="email" required></label>
        <label for="c-adresse">${tr('form.address')}<textarea id="c-adresse" name="adresse" autocomplete="street-address" required></textarea></label>
        <div class="duo">
          <label for="c-cp">${tr('form.zip')}<input id="c-cp" name="cp" autocomplete="postal-code" inputmode="numeric" required></label>
          <label for="c-ville">${tr('form.city')}<input id="c-ville" name="ville" autocomplete="address-level2" required></label>
        </div>
        <p class="caisse-note">${tr('checkout.proto')}</p>
      </form>`;
    } else {
      mainBody = state.cart.map((l, i) => {
        const isSupply = isGoods(l.format);
        const p = isSupply ? null : byId[l.id];
        const max = isSupply ? 99 : (l.format === 'cadeau' ? 1 : stock(p) - inCart(l.id) + l.qty);
        const underBell = isSupply ? `<span class="ligne-vis fourniture" aria-hidden="true">${l.format === 'graine' ? '❦' : '✦'}</span>` : `<span class="ligne-vis">${Drawing.tube(p, { sansEtiquette: true })}</span>`;
        const name = isSupply
          ? `${escapeHtml(pick(goodsById[l.id].name))}<small>${escapeHtml(pick(goodsById[l.id].detail))}</small>`
          : `${nameHtml(p)}<small>${number(p)} · ${tr(l.format === 'cadeau' ? 'line.gift' : (l.format === 'racinee' ? 'line.rooted' : 'line.piece'))}</small>`;
        return `<div class="ligne">${underBell}<div class="ligne-nom">${name}</div><div class="ligne-droite"><span class="ligne-prix">${l.format === 'cadeau' ? tr('free') : euros(linePrice(l) * l.qty)}</span><span class="qte"><button type="button" data-moins="${i}" aria-label="${tr('qty.remove')}">−</button><span>${l.qty}</span><button type="button" data-plus="${i}" aria-label="${tr('qty.add')}"${l.qty >= max ? ' disabled' : ''}>+</button></span></div></div>`;
      }).join('');
    }

    let foot = '';
    if (state.cart.length) {
      const missing = FREE_SHIPPING - subtotal;
      foot = `<div class="caisse-pied">
        <div class="total-ligne"><span>${tr('total.subtotal')}</span><span>${fmt.format(subtotal)}</span></div>
        <div class="total-ligne${shippingCost ? '' : ' offert'}"><span>${tr('total.shipping')}</span><span>${shippingCost ? fmt.format(shippingCost) : tr('free')}</span></div>
        ${isWinter() ? `<div class="total-ligne offert"><span>${tr('total.heater')}</span><span>${tr('free')}</span></div>` : ''}
        <div class="total-ligne grand"><span>${tr('total.total')}</span><span>${fmt.format(total)}</span></div>
        <p class="caisse-note">${missing > 0 ? tr('total.missing', { amount: fmt.format(missing) }) : ''}${tr('total.note', { date: nextShipping(), n: Math.round(sapOf(state.cart)) })}</p>
        ${checkoutMode === 'commande'
          ? `<div class="fiche-actions"><button type="submit" class="btn" form="form-commande">${tr('checkout.seal', { total: fmt.format(total) })}</button><button type="button" class="btn btn-creux" data-retour>${tr('checkout.back')}</button></div>`
          : `<button type="button" class="btn" data-commander>${tr('checkout.order')}</button>`}
      </div>`;
    }
    const n = state.cart.reduce((t, l) => t + l.qty, 0);
    checkoutEl.innerHTML = `<div class="caisse-corps">
      <div class="caisse-tete"><h2 id="caisse-titre">${tr(checkoutMode === 'commande' ? 'checkout.shipTitle' : 'checkout.title')}</h2><p>${n ? tr('checkout.headFull', { items: plural('count.item', n) }) : tr('checkout.headEmpty')}</p></div>
      <div class="caisse-lignes">${mainBody}</div>
      ${foot || '<div></div>'}
      <button type="button" class="fermer" data-fermer aria-label="${tr('checkout.close')}">×</button>
    </div>`;
  }

  const SEAL = `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 6c10 0 14 8 22 10s16-2 21 6-1 15 2 23 10 12 8 21-11 11-14 19 0 16-8 21-15-1-23 2-12 10-21 8-11-11-19-14-16 0-21-8 1-15-2-23S-1 71 1 62s11-11 14-19S15 27 23 22s15 1 23-2S50 6 60 6Z" fill="#8f2b22"/><circle cx="60" cy="60" r="36" fill="none" stroke="#5a1410" stroke-width="2"/><circle cx="60" cy="60" r="30" fill="none" stroke="#c4584a" stroke-width="1" stroke-dasharray="2 3"/><path d="M60 84V44" stroke="#f0c0b0" stroke-width="2.5"/><path d="M60 72c-14-3-18-16-12-26 9 5 13 15 12 26Z" fill="#f0c0b0"/><path d="M60 60c12-3 15-14 10-22-8 4-11 13-10 22Z" fill="#f0c0b0" opacity=".75"/></svg>`;
  let lastReport = { key: 'report.none', vars: {} };

  function seal() {
    const cart = state.cart.slice();
    const ownedBefore = ownedCount();
    const cabinetsBefore = A.map((_, i) => cabinetComplete(i));
    const fresh = [];
    for (const l of cart) {
      if (isGoods(l.format)) continue;
      if (!state.herbarium[l.id]) fresh.push(byId[l.id]);
      state.herbarium[l.id] = (state.herbarium[l.id] || 0) + l.qty;
      state.taken[l.id] = (state.taken[l.id] || 0) + l.qty;
    }
    const gained = sapOf(cart);
    const sapBefore = state.sap;
    state.sap += gained;
    state.cart = [];
    save();

    const k = fresh.length;
    const vars = { k, gained: Math.round(gained), date: nextShipping() };
    lastReport = k ? { key: k === 1 ? 'report.new.one' : 'report.new.other', vars } : { key: 'report.none', vars };
    checkoutMode = 'scelle';
    renderCheckout();
    renderAll();

    let delay = 600;
    const queueToast = (html) => { setTimeout(() => toast(html), delay); delay += 900; };
    A.forEach((a, i) => { if (!cabinetsBefore[i] && cabinetComplete(i)) queueToast(tr('toast.cabinetDone', { num: a.numeral })); });
    if (ownedBefore < DRAWER_THRESHOLD && ownedCount() >= DRAWER_THRESHOLD) queueToast(tr('toast.drawerUnlocked'));
    TIERS.forEach((pl) => { if (sapBefore < pl.sap && state.sap >= pl.sap) queueToast(tr('toast.tier', { text: tr(pl.key).toLowerCase() })); });
  }

  checkoutEl.addEventListener('click', (e) => {
    if (e.target === checkoutEl || e.target.closest('[data-fermer]')) return checkoutEl.close();
    const less = e.target.closest('[data-moins]'), queueToast = e.target.closest('[data-plus]');
    if (less || queueToast) {
      const l = state.cart[+(less || queueToast).dataset[less ? 'moins' : 'plus']];
      if (!l) return;
      l.qty += queueToast ? 1 : -1;
      if (l.qty <= 0) state.cart.splice(state.cart.indexOf(l), 1);
      if (!seedsInCart() && giftInCart()) {
        state.cart = state.cart.filter((x) => x.format !== 'cadeau');
        toast(tr('toast.giftRemoved'));
      }
      save(); updateCounter(); renderCheckout();
      return;
    }
    if (e.target.closest('[data-commander]')) { checkoutMode = 'commande'; renderCheckout(); $('#c-nom').focus(); return; }
    if (e.target.closest('[data-retour]')) { checkoutMode = 'liste'; renderCheckout(); return; }
    if (e.target.closest('[data-herbier]')) { checkoutEl.close(); openView('herbier'); }
  });
  checkoutEl.addEventListener('submit', (e) => {
    e.preventDefault();
    seal();
  });
  checkoutEl.addEventListener('close', () => {
    if (checkoutMode !== 'commande') checkoutMode = 'liste';
    if (window.archiveRoute) window.archiveRoute.clear('caisse');
  });

  function openCheckout() {
    if (checkoutMode === 'scelle') checkoutMode = 'liste';
    renderCheckout();
    checkoutEl.showModal();
    if (window.archiveRoute) window.archiveRoute.set('caisse', 'ouverte');
  }

  function closeCheckout() {
    checkoutEl.close();
  }

  // ---------- Drawers and quarantine ----------

  const drawerEl = $('#tiroir');
  let currentDrawer = null;

  function openDrawer(html, name) {
    drawerEl.innerHTML = `<div class="tiroir-corps">${html}<button type="button" class="fermer" data-fermer aria-label="${tr('drawer.close')}">×</button></div>`;
    drawerEl.showModal();
    currentDrawer = name;
    if (window.archiveRoute) window.archiveRoute.set('tiroir', name);
  }

  function closeDrawer() {
    drawerEl.close();
    currentDrawer = null;
    if (window.archiveRoute) window.archiveRoute.clear('tiroir');
  }

  function suppliesDrawer() {
    openDrawer(`<h2 id="tiroir-titre">${tr('supplies.title')}</h2><p>${tr('supplies.lead')}</p>
      <div class="fournitures">${F.map((x) => `<div class="fourniture"><span><b>${pick(x.name)}</b><small>${pick(x.detail)}</small></span><span class="prix">${euros(x.price)}</span><button type="button" class="btn" data-fourniture="${x.id}">${tr('supplies.add')}</button></div>`).join('')}</div>`, 'fournitures');
  }

  const PADLOCK = `<svg viewBox="0 0 70 80" aria-hidden="true"><path d="M18 34V24a17 17 0 0 1 34 0v10" fill="none" stroke="currentColor" stroke-width="6"/><rect x="8" y="34" width="54" height="42" rx="5" fill="currentColor"/><circle cx="35" cy="52" r="6" fill="#1a120a"/><path d="M35 56v10" stroke="#1a120a" stroke-width="4"/></svg>`;

  function collectionDrawer() {
    const n = ownedCount();
    if (!drawerOpen()) {
      openDrawer(`<h2 id="tiroir-titre">${tr('collector.title')}</h2><p>${tr('collector.lockedLead', { max: DRAWER_THRESHOLD })}</p>
        <div class="cadenas">${PADLOCK}<div class="cadenas-barre"><i style="width:${(n / DRAWER_THRESHOLD) * 100}%"></i></div><p>${tr('collector.progress', { n, max: DRAWER_THRESHOLD })}</p></div>`, 'collection');
      return;
    }
    openDrawer(`<h2 id="tiroir-titre">${tr('collector.title')}</h2><p>${tr('collector.openLead', { max: DRAWER_THRESHOLD })}</p>
      <div class="secrets">${SECRET_SPECIMENS.map((p) => `<button type="button" class="secret" data-ouvrir="${p.id}"><span class="mini">${Drawing.tube(p, { sansEtiquette: true })}</span><span><b>${nameHtml(p)}</b><span>${pick(R[p.rarity].name)} · ${euros(p.price)} · ${stockText(p)}</span></span></button>`).join('')}</div>`, 'collection');
  }

  let timer = null;
  function quarantineDrawer() {
    openDrawer(`<h2 id="tiroir-titre">${tr('quarantine.title')}</h2><p>${tr('quarantine.lead')}</p>
      <div class="decompte" id="decompte"></div>
      <form class="rappel" id="form-rappel"><input id="rappel-mail" type="email" aria-label="${tr('form.email')}" placeholder="${tr('quarantine.placeholder')}" autocomplete="email" required><button type="submit" class="btn">${tr('quarantine.notify')}</button></form>`, 'quarantaine');
    const refresh = () => {
      const el = $('#decompte');
      if (!el) return clearInterval(timer);
      let ms = Math.max(0, QUARANTINE_END - new Date());
      const j = Math.floor(ms / 864e5); ms -= j * 864e5;
      const h = Math.floor(ms / 36e5); ms -= h * 36e5;
      const m = Math.floor(ms / 6e4);
      el.innerHTML = [[j, 'unit.days'], [h, 'unit.hours'], [m, 'unit.minutes']].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><span>${tr(l)}</span></div>`).join('');
    };
    clearInterval(timer);
    refresh();
    timer = setInterval(refresh, 30000);
  }

  drawerEl.addEventListener('click', (e) => {
    if (e.target === drawerEl || e.target.closest('[data-fermer]')) return closeDrawer();
    const f = e.target.closest('[data-fourniture]');
    if (f) return addToCart(f.dataset.fourniture, 'fourniture');
    const o = e.target.closest('[data-ouvrir]');
    if (o) { closeDrawer(); openSheet(o.dataset.ouvrir); }
  });
  drawerEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.reminders.includes('quarantaine')) state.reminders.push('quarantaine');
    save();
    toast(tr('toast.quarantine'));
    closeDrawer();
  });
  drawerEl.addEventListener('close', () => {
    clearInterval(timer);
    if (window.archiveRoute && currentDrawer) window.archiveRoute.clear('tiroir');
    currentDrawer = null;
  });

  // ---------- Registry ----------

  let sortBy = { key: 'n', dir: 1 };
  function renderRegistry() {
    const lines = S.slice().sort((a, b) => (a[sortBy.key] - b[sortBy.key]) * sortBy.dir || a.n - b.n);
    let h = '', lastOne = null;
    if (!lines.some(isMatch)) {
      h += `<tr><td colspan="7"><div class="caisse-vide"><p>${tr('reg.empty')}</p><button type="button" class="btn btn-creux" data-filtre-raz>${tr('reg.showAll')}</button></div></td></tr>`;
    }
    for (const p of lines) {
      if (sortBy.key === 'n' && p.cabinet !== lastOne) {
        lastOne = p.cabinet;
        h += `<tr class="armoire-sep"><td colspan="7">${tr('cab.name', { num: A[p.cabinet].numeral })} · ${pick(A[p.cabinet].name)}</td></tr>`;
      }
      const n = stock(p);
      h += `<tr class="${isMatch(p) ? '' : 'estompe'}">
        <td class="num">${String(p.n).padStart(2, '0')}</td>
        <td><button type="button" class="lien-spec" data-ouvrir="${p.id}">${nameHtml(p)}</button>${p.sparkle ? ` <span class="marque-eclat">${tr('spec.sparkle')}</span>` : ''}</td>
        <td class="col-fr">${pick(p.common)}</td>
        <td class="col-famille">${p.family}</td>
        <td>${rarityHtml(p)}</td>
        <td class="col-stock${n ? '' : ' zero'}">${n ? n : tr('reg.soldOut')}</td>
        <td class="col-prix">${isGift(p) ? tr('free') : euros(p.price)}</td>
      </tr>`;
    }
    $('#registre-corps').innerHTML = h;
    $$('#registre-table th button').forEach((b) => {
      if (b.dataset.tri === sortBy.key) b.dataset.actif = sortBy.dir > 0 ? 'asc' : 'desc';
      else delete b.dataset.actif;
    });
  }
  $('#registre-corps').addEventListener('click', (e) => {
    if (e.target.closest('[data-filtre-raz]')) setFilter('tout');
  });
  $('#registre-table thead').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tri]');
    if (!b) return;
    sortBy = b.dataset.tri === sortBy.key ? { key: sortBy.key, dir: -sortBy.dir } : { key: b.dataset.tri, dir: b.dataset.tri === 'n' ? 1 : -1 };
    renderRegistry();
  });

  // ---------- Herbarium ----------

  const cabinetComplete = (i) => S.filter((p) => p.cabinet === i).every((p) => state.herbarium[p.id] > 0);

  // "Monstera deliciosa" becomes "M. deliciosa", as on herbarium plates
  function abbreviate(latin) {
    const words = latin.split(' ');
    return words.length > 1 ? `${words[0][0]}. ${words.slice(1).join(' ')}` : latin;
  }

  function cellHtml(p, isHidden) {
    if (isHidden) {
      return `<div class="case cachee" role="img" aria-label="${tr('herb.secret')}"><span class="case-num">··</span>${Drawing.pressee({ id: p.id, drawing: { shape: 'ovale', w: .5 } }, false)}<span class="case-nom">? ? ?</span></div>`;
    }
    const n = state.herbarium[p.id] || 0;
    return `<button type="button" class="case${n ? ' possede' : ''}${p.sparkle ? ' eclat' : ''}" data-ouvrir="${p.id}" aria-label="${escapeHtml(nameText(p))}, ${tr(n ? 'herb.owned' : 'herb.missing')}">
      <span class="case-num">${String(p.n).padStart(2, '0')}</span>${n > 1 ? `<span class="case-compte">×${n}</span>` : ''}
      ${Drawing.pressee(p, n > 0)}
      <span class="case-nom">${escapeHtml(abbreviate(p.latin))}${p.cultivar ? ` ‘${escapeHtml(p.cultivar)}’` : ''}</span>
    </button>`;
  }

  function renderHerbarium() {
    const total = S.length;
    const n = ownedCount();
    const sparkles = ownedList().filter((p) => p.sparkle).length;
    const max = TIERS[TIERS.length - 1].sap;
    const next = TIERS.find((pl) => state.sap < pl.sap);
    $('#herbier-bilan').innerHTML = `
      <div class="bilan-compte"><b>${n}<small style="font-size:.45em;color:var(--texte-doux)"> / ${total}</small></b><span>${tr('herb.count', { sparkles: plural('count.sparkle', sparkles) })}</span></div>
      <div class="seve-jauge">
        <div class="seve-titre"><span>${tr('herb.sapBook', { n: Math.round(state.sap) })}</span><span>${next ? tr('herb.next', { n: Math.ceil(next.sap - state.sap) }) : tr('herb.allTiers')}</span></div>
        <div class="seve-tube" role="img" aria-label="${tr('herb.gauge', { n: Math.round(state.sap), max })}"><i style="width:calc(${Math.min(1, state.sap / max) * 100}% - 4px)"></i></div>
        <div class="paliers">${TIERS.map((pl) => `<div class="palier${state.sap >= pl.sap ? ' atteint' : ''}"><b>${tr('herb.drops', { n: pl.sap })}</b>${tr(pl.key)}</div>`).join('')}</div>
      </div>`;
    let h = A.map((a, i) => {
      const specs = S.filter((p) => p.cabinet === i);
      const pressedCount = specs.filter((p) => state.herbarium[p.id] > 0).length;
      return `<section class="planche${pressedCount === specs.length ? ' complete' : ''}" aria-label="${tr('herb.plate', { num: a.numeral })}">
        <header class="planche-tete"><h3>${a.numeral} · ${pick(a.name)}</h3><span>${pressedCount} / ${specs.length}</span></header>
        <div class="cases">${specs.map((p) => cellHtml(p)).join('')}</div>
      </section>`;
    }).join('');
    const isOpen = drawerOpen();
    h += `<section class="planche planche-secret" aria-label="${tr('herb.secretPlate')}">
      <header class="planche-tete"><h3>${tr('place.secret')}</h3><span>${isOpen ? `${SECRET_SPECIMENS.filter((p) => state.herbarium[p.id]).length} / ${SECRET_SPECIMENS.length}` : tr('herb.opensAt', { n: DRAWER_THRESHOLD })}</span></header>
      <div class="cases">${SECRET_SPECIMENS.map((p) => cellHtml(p, !isOpen)).join('')}</div>
    </section>`;
    $('#planches').innerHTML = h;
    $('#invite-herbier').textContent = plural('herb.invite', n, { total, sap: Math.round(state.sap) });
  }

  // ---------- Herbarium and registry: opened separately, full screen (ticket #30) ----------

  function openView(name) {
    const v = $(`#vue-${name}`);
    if (!v) return unknownLink(tr('link.view'));
    if (!v.open) v.showModal();
    v.scrollTop = 0;
    if (window.archiveRoute) window.archiveRoute.set('vue', name);
    return true;
  }

  function closeView(name) {
    const v = $(`#vue-${name}`);
    if (v) v.close();
  }

  $$('dialog.vue').forEach((v) => {
    v.addEventListener('click', (e) => {
      if (e.target === v || e.target.closest('[data-fermer]')) v.close();
    });
    v.addEventListener('close', () => {
      if (window.archiveRoute) window.archiveRoute.clear('vue');
    });
  });
  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-vue], a[href="#herbier"], a[href="#registre"]');
    if (!l) return;
    e.preventDefault();
    openView(l.dataset.vue || l.getAttribute('href').slice(1));
  });

  // ---------- Seed library: sachets of medicinal plants (same plants as the Jardin de demain pharmacopoeia) ----------

  function sachet(g) {
    return `<svg viewBox="0 0 60 80" class="sachet-svg" aria-hidden="true" focusable="false"><path d="M6 8h48l-2 66H8Z" fill="#c9a574"/><path d="M6 8h48v8H6Z" fill="#a98450"/><path d="M8 11h44" stroke="#6a4a2a" stroke-width="1" stroke-dasharray="2 2"/><rect x="12" y="26" width="36" height="34" fill="#efe4c8"/><circle cx="30" cy="38" r="7" fill="${g.color}"/><path d="M30 45v10" stroke="#3a5a30" stroke-width="1.4"/><path d="M30 52c-5-1-6-5-4-8 4 1 5 4 4 8Z" fill="#4f7a3a"/><text x="30" y="68" text-anchor="middle" font-family="ui-monospace, monospace" font-size="4.6" fill="#3a2a1a">SEMINA</text></svg>`;
  }

  function renderSeeds() {
    $('#graines').innerHTML = GR.map((g) => `<article class="graine" style="--c:${g.color}">
      <div class="graine-vis">${sachet(g)}</div>
      <div class="graine-corps">
        <h3>${escapeHtml(pick(g.name))} <small><i>${escapeHtml(g.latin)}</i></small></h3>
        <p>${escapeHtml(pick(g.usage))}</p>
        <p class="graine-semis"><b>${tr('seedcard.culture')}</b> · ${escapeHtml(pick(g.sowing))}</p>
        <p class="graine-prec"><b>${tr('seedcard.precautions')}</b> · ${escapeHtml(pick(g.precautions))}</p>
        <div class="graine-achat"><span>${escapeHtml(pick(g.detail))} · <b>${euros(g.price)}</b></span><button type="button" class="btn" data-graine="${g.id}">${tr('sheet.addToParcel')}</button></div>
      </div>
    </article>`).join('');
  }
  $('#graines').addEventListener('click', (e) => {
    const b = e.target.closest('[data-graine]');
    if (b) addToCart(b.dataset.graine, 'graine');
  });

  // ---------- Opening statistics ----------

  function renderFigures() {
    const gifts = S.filter(isGift).reduce((t, p) => t + stock(p), 0);
    const pieces = S.filter((p) => !isGift(p)).length;
    $('#chiffres').innerHTML = [
      [GR.length, 'stats.seeds'],
      [gifts, 'stats.gifts'],
      [pieces, 'stats.collection'],
      [nextShipping(), 'stats.next']
    ].map(([v, l]) => `<div><dt>${tr(l)}</dt><dd>${v}</dd></div>`).join('');
  }

  // ---------- Search ----------

  const field = $('#recherche'), results = $('#recherche-res');
  function search() {
    const q = stripAccents(field.value.trim());
    if (q.length < 2) { results.hidden = true; return; }
    const base = drawerOpen() ? ALL_SPECIMENS : S;
    const found = base.filter((p) => stripAccents(`${p.latin} ${p.cultivar || ''} ${pick(p.common)} ${p.family}`).includes(q)).slice(0, 7);
    results.innerHTML = found.length
      ? found.map((p) => `<li><button type="button" data-cherche="${p.id}"><span class="l">${nameHtml(p)}</span><span class="s">${number(p)} · ${pick(p.common)} · ${placeText(p)}</span></button></li>`).join('')
      : `<li><span class="s vide">${tr('search.none')}</span></li>`;
    results.hidden = false;
  }
  function pickSearchResult(id) {
    const p = byId[id];
    results.hidden = true;
    field.value = '';
    if (p.secret) return openSheet(id);
    switchCabinet(p.cabinet).then(() => openSheet(id));
  }
  field.addEventListener('input', search);
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { results.hidden = true; return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      const b = $('[data-cherche]', results);
      if (b) pickSearchResult(b.dataset.cherche);
    }
    if (e.key === 'ArrowDown') { const b = $('[data-cherche]', results); if (b) { e.preventDefault(); b.focus(); } }
  });
  results.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cherche]');
    if (b) pickSearchResult(b.dataset.cherche);
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.recherche')) results.hidden = true; });

  // ---------- Global events ----------

  $('#choix-armoires').addEventListener('click', (e) => {
    const b = e.target.closest('[data-armoire]');
    if (b) switchCabinet(+b.dataset.cabinet);
  });
  $('#choix-armoires').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const i = (state.cabinet + step + A.length) % A.length;
    switchCabinet(i).then(() => $(`[data-armoire="${i}"]`).focus());
  });

  $('#filtres').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filtre]');
    if (!b) return;
    setFilter(b.dataset.filtre);
  });

  contentEl.addEventListener('click', (e) => {
    const t = e.target.closest('[data-id]');
    if (t) {
      if (!wideScreen.matches || onTable === t.dataset.id) return openSheet(t.dataset.id);
      return showLabel(byId[t.dataset.id]);
    }
    if (e.target.closest('[data-quarantaine]')) quarantineDrawer();
  });
  // Table active: hovering another tube changes the card without moving the cabinet
  const hovered = (e) => {
    const t = e.target.closest('[data-id]');
    if (t && onTable && onTable !== t.dataset.id) showLabel(byId[t.dataset.id]);
  };
  contentEl.addEventListener('pointerover', hovered);
  contentEl.addEventListener('focusin', hovered);

  // Cabinet navigation: console arrows, keyboard arrows, touch swipe, horizontal wheel
  const neighbour = (step) => switchCabinet((state.cabinet + step + A.length) % A.length, { dir: step });
  $$('.fleche[data-pas]').forEach((b) => b.addEventListener('click', () => neighbour(+b.dataset.pas)));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (document.querySelector('dialog[open]') || e.target.closest('input, textarea, [role="tablist"]')) return;
    const r = cabinetEl.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    e.preventDefault();
    neighbour(e.key === 'ArrowRight' ? 1 : -1);
  });
  let startAt = null;
  cabinetEl.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') startAt = { x: e.clientX, y: e.clientY }; });
  cabinetEl.addEventListener('pointerup', (e) => {
    if (!startAt) return;
    const dx = e.clientX - startAt.x, dy = e.clientY - startAt.y;
    startAt = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) neighbour(dx < 0 ? 1 : -1);
  });
  let wheel = 0, rest = 0;
  sceneEl.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (Date.now() < rest) return;
    wheel += e.deltaX;
    if (Math.abs(wheel) > 80) { neighbour(wheel > 0 ? 1 : -1); wheel = 0; rest = Date.now() + 700; }
  }, { passive: false });

  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-ouvrir]');
    if (o && !o.closest('dialog:not(.vue)')) openSheet(o.dataset.ouvrir);
  });

  $('#tiroir-g').addEventListener('click', suppliesDrawer);
  $('#tiroir-d').addEventListener('click', collectionDrawer);
  $('#btn-caisse').addEventListener('click', openCheckout);

  $('#btn-neons').addEventListener('click', () => {
    state.neons = !state.neons;
    save();
    applyNeons();
    if (!state.neons) toast(tr('toast.dark'));
  });
  function applyNeons() {
    $('#btn-neons').setAttribute('aria-pressed', String(state.neons));
    cabinetEl.classList.toggle('nuit', !state.neons);
  }

  function renderAll() {
    renderChoice();
    renderIntro();
    renderCabinet();
    renderRegistry();
    renderHerbarium();
    renderFigures();
    renderSeeds();
    showLabel(null);
    updateCounter();
  }

  // ---------- Public API for routing ----------

  window.archiveSwitchCabinet = switchCabinet;
  window.archiveSetFilter = setFilter;
  window.archiveOpenSheet = openSheet;
  window.archiveCloseSheet = closeSheet;
  window.archiveOpenView = openView;
  window.archiveCloseView = closeView;
  window.archiveOpenDrawer = (name) => {
    if (name === 'fournitures') suppliesDrawer();
    else if (name === 'collection') collectionDrawer();
    else if (name === 'quarantaine') quarantineDrawer();
    else return unknownLink(tr('link.drawer'));
    return true;
  };
  window.archiveCloseDrawer = closeDrawer;
  window.archiveOpenCheckout = openCheckout;
  // the cabinet photo in two widths: 750 px for phones, 1400 px beyond
  const SIZES = '(min-width: 760px) 640px, 100vw';
  const SMALL = '-750';
  const srcsetOf = (a) => `${a.image.replace(/\.webp$/, SMALL + '.webp')} 750w, ${a.image} 1400w`;
  const setImage = (el, a) => { el.sizes = SIZES; el.srcset = srcsetOf(a); el.src = a.image; };

  window.archiveCloseCheckout = closeCheckout;

  // ---------- Start ----------

  // Everything is drawn once the dictionary is loaded, and again when the visitor switches language
  function start() {
    imgEl.alt = pick(A[state.cabinet].alt);
    renderFilters();
    renderIntro();
    renderAll();
  }
  setImage(imgEl, A[state.cabinet]);
  applyNeon();
  applyNeons();
  i18n.ready.then(start);
  document.addEventListener('i18n:change', () => {
    start();
    if (checkoutEl.open) renderCheckout();
    if (drawerEl.open && currentDrawer) window.archiveOpenDrawer(currentDrawer);
    if (sheetEl.open && currentSheet) openSheet(currentSheet.id);
    if (!field.value) results.hidden = true; else search();
  });
  // Neons light up once the image is loaded
  const lightUp = () => {
    cabinetEl.classList.add('allumage');
    setTimeout(() => cabinetEl.classList.remove('allumage'), 1150);
  };
  if (imgEl.complete) lightUp(); else imgEl.addEventListener('load', lightUp, { once: true });

  // Preload other cabinet images once the page has settled, so they do not compete with the first paint
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1));
  window.addEventListener('load', () => setTimeout(() => idle(() => A.forEach((a) => setImage(new Image(), a))), 3000));
  // ambient loops start once the page has settled (see html.vivant in css/archive.css)
  window.addEventListener('load', () => setTimeout(() => idle(() => document.documentElement.classList.add('vivant')), 2500));
})();
