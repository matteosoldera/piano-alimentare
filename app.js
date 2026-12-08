'use strict';

// ================= Stato e salvataggio =================
const KEY = 'pianoAlimentare.v1';
const DEF = {
  obiettivo: { k: 2000, p: 120, g: 65, c: 230 },
  mensa: { attiva: false, nome: 'Pranzo fuori casa', k: 650, p: 25, g: 18, c: 95, giorni: [1, 2, 3, 4, 5] },
  spuntini: 2, tempoFeriale: 25, tempoWeekend: 45, diffMax: 2, congela: true,
  comboEsclusi: [], pref: {}
};
const clone = (o) => JSON.parse(JSON.stringify(o));

function carica() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
  return sistema(s || {});
}
function sistema(s) {
  const base = clone(DEF);
  const st = s.settings || {};
  s.settings = Object.assign(base, st);
  s.settings.obiettivo = Object.assign(clone(DEF.obiettivo), st.obiettivo || {});
  s.settings.mensa = Object.assign(clone(DEF.mensa), st.mensa || {});
  s.settings.pref = st.pref || {};
  s.settings.comboEsclusi = st.comboEsclusi || [];
  s.plan = s.plan || null;
  s.check = s.check || {};
  s.custom = s.custom || [];
  return s;
}
function salva() { localStorage.setItem(KEY, JSON.stringify(state)); }

let state = carica();
let ING = {};
function indicizza() { ING = {}; INGREDIENTI.concat(state.custom).forEach((i) => { ING[i.id] = i; }); }
indicizza();
const RIC = {}; RICETTE.forEach((r) => { RIC[r.id] = r; });
const CMB = {}; COMBO.forEach((c) => { CMB[c.id] = c; });

const ui = { tab: 'piano', giorno: 0, det: null, foglio: null, cerca: '', spesa: 'grande', msg: '', conferma: '' };

// ================= Utilità =================
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const zero = () => ({ k: 0, p: 0, g: 0, c: 0 });
const somma = (a, b) => ({ k: a.k + b.k, p: a.p + b.p, g: a.g + b.g, c: a.c + b.c });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function nutr(id, g) { const i = ING[id]; if (!i) return zero(); const f = g / 100; return { k: i.k * f, p: i.p * f, g: i.g * f, c: i.c * f }; }
const pref = (id) => state.settings.pref[id] || '';
const art = (i) => i.a || i.n.toLowerCase();
const breve = (i) => art(i).replace(/^(il|lo|la|i|gli|le) /, '').replace(/^l'/, '');
// Nome della ricetta con gli ingredienti scelti; senza slots usa quelli di partenza.
function nomeRicetta(r, slots) {
  return cap(r.n.replace(/\{(\w+)\}/g, (_, sid) => {
    const id = slots && slots[sid] ? slots[sid].ing : (r.slot.find((s) => s.id === sid) || {}).def;
    return ING[id] ? breve(ING[id]) : '';
  }));
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function dataDa(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
function isoDi(dt) { return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); }
function piuGiorni(iso, n) { const d = dataDa(iso); d.setDate(d.getDate() + n); return isoDi(d); }
const GSETT = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
function etichettaData(iso, lunga) {
  return dataDa(iso).toLocaleDateString('it-IT', lunga ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' });
}
function stagioneDi(iso) { const m = dataDa(iso).getMonth(); return (m >= 4 && m <= 8) ? 'estate' : 'inverno'; }

function arrotonda(id, g) {
  const i = ING[id];
  if (i && i.pz) return Math.max(1, Math.round(g / i.pz)) * i.pz;
  if (g >= 20) return Math.round(g / 5) * 5;
  return Math.max(5, Math.round(g / 5) * 5);
}
function qta(id, g) {
  const i = ING[id];
  if (i && i.pz) { const n = Math.round(g / i.pz); return n + (n === 1 ? ' pezzo' : ' pezzi') + ' · ' + Math.round(g) + ' g'; }
  return Math.round(g) + ' g';
}
const REGOLA = { peso: null, proteine: 'p', carbo: 'c', kcal: 'k' };
const REGOLA_TESTO = { peso: 'stesso peso', proteine: 'stesse proteine', carbo: 'stessi carboidrati', kcal: 'stesse calorie' };
function converti(daId, aId, g, regola) {
  const key = REGOLA[regola]; const a = ING[daId]; const b = ING[aId];
  if (!key || !a || !b || !a[key] || !b[key]) return g;
  return g * clamp(a[key] / b[key], 0.4, 3);
}
function durata(i) { return (i.cong && state.settings.congela) ? Math.max(i.d, 90) : i.d; }

// ================= Ricette a schema =================
const METODI = ['padella', 'forno', 'lessare', 'piastra'];
const TOKEN = /\{(\w+)(?:\.(\w+))?\}/g;
RICETTE.forEach((r) => {
  r._req = {};
  r.slot.forEach((s) => { r._req[s.id] = []; });
  r.passi.forEach((p) => {
    for (const m of p.matchAll(TOKEN)) {
      if (m[2] && METODI.includes(m[2]) && r._req[m[1]] && !r._req[m[1]].includes(m[2])) r._req[m[1]].push(m[2]);
    }
  });
});

function compatibile(r, slot, i) {
  if (!slot.f.includes(i.f)) return false;
  if (slot.ok && !slot.ok.includes(i.id)) return false;
  return r._req[slot.id].every((m) => i.cot && i.cot[m]);
}
function candidati(r, slot) { return Object.values(ING).filter((i) => compatibile(r, slot, i)); }

function valoreToken(slots, sid, prop) {
  const s = slots[sid]; if (!s) return null;
  const i = ING[s.ing]; if (!i) return null;
  if (!prop) return art(i);
  if (prop === 'prep') return i.prep ? i.prep[1] : null;
  if (prop === 'note') return i.note || null;
  if (METODI.includes(prop)) return (i.cot && i.cot[prop]) ? i.cot[prop][1] : null;
  return null;
}
function passiDi(r, slots) {
  const out = [];
  r.passi.forEach((p) => {
    let manca = false;
    const t = p.replace(TOKEN, (_, sid, prop) => { const v = valoreToken(slots, sid, prop); if (v == null) { manca = true; return ''; } return v; });
    if (!manca && t.trim()) out.push(cap(t.trim()));
  });
  return out;
}
function tempoDi(r, slots) {
  let prep = 0; let cott = 0;
  r.passi.forEach((p) => {
    for (const m of p.matchAll(TOKEN)) {
      const s = slots[m[1]]; const i = s && ING[s.ing]; if (!i) continue;
      if (m[2] === 'prep' && i.prep) prep += i.prep[0];
      if (METODI.includes(m[2]) && i.cot && i.cot[m[2]]) cott = Math.max(cott, i.cot[m[2]][0]);
    }
  });
  return r.base + prep + cott;
}

function pesca(lista) {
  const tot = lista.reduce((t, x) => t + x.w, 0);
  let n = Math.random() * tot;
  for (const x of lista) { n -= x.w; if (n <= 0) return x.i; }
  return lista[lista.length - 1].i;
}
// Riempie i posti della ricetta con gli ingredienti preferiti; offset = giorni dall'ultima spesa.
function riempi(r, offset, forzati) {
  const slots = {}; const usati = new Set();
  for (const s of r.slot) {
    let i = forzati && forzati[s.id] ? ING[forzati[s.id]] : null;
    if (!i) {
      const c = candidati(r, s).filter((x) => pref(x.id) !== 'no' && !usati.has(x.id) && durata(x) > offset);
      if (!c.length) return null;
      i = pesca(c.map((x) => ({ i: x, w: (pref(x.id) === 'si' ? 4 : 1) + (x.id === s.def ? 1 : 0) })));
    }
    usati.add(i.id);
    const g = converti(s.def, i.id, s.g, s.r);
    slots[s.id] = { ing: i.id, base: g, g: arrotonda(i.id, g) };
  }
  return slots;
}
function punteggio(slots) { return Object.values(slots).filter((s) => pref(s.ing) === 'si').length; }

function scegliRicetta(tipo, giorno, offset, giorniPrima, escludi, forzati) {
  const s = state.settings; const iso = giorno.date; const wd = dataDa(iso).getDay();
  const weekend = wd === 0 || wd === 6;
  const limite = weekend ? s.tempoWeekend : s.tempoFeriale;
  const stag = stagioneDi(iso);
  const recenti = (n) => giorniPrima.slice(-n).flatMap((d) => d.meals.filter((m) => m.kind === 'ricetta').map((m) => m.id));
  const r4 = recenti(4); const r6 = recenti(6);
  const oggi = giorno.meals.filter((m) => m.kind === 'ricetta' && m.id).map((m) => m.id);
  const prove = [
    (r) => !r4.includes(r.id) && !(r.rara && r6.includes(r.id)),
    (r) => !(r.rara && r6.includes(r.id)),
    () => true
  ];
  for (const ok of prove) {
    const scelte = [];
    for (const r of RICETTE) {
      if (!r.pasti.includes(tipo) || (escludi && escludi.includes(r.id)) || oggi.includes(r.id)) continue;
      if (r.stag !== 'tutte' && r.stag !== stag) continue;
      if (r.diff > s.diffMax || !ok(r)) continue;
      const slots = riempi(r, offset, forzati);
      if (!slots || tempoDi(r, slots) > limite) continue;
      scelte.push({ r, slots, w: Math.random() + 0.6 * punteggio(slots) });
    }
    if (scelte.length) { scelte.sort((a, b) => b.w - a.w); return scelte[0]; }
  }
  return null;
}

// ================= Dosi =================
function totPasto(m) {
  if (m.kind === 'mensa') { const x = state.settings.mensa; return { k: x.k, p: x.p, g: x.g, c: x.c }; }
  if (m.kind === 'combo') { const c = CMB[m.id]; return c ? c.items.reduce((t, [id, g]) => somma(t, nutr(id, g)), zero()) : zero(); }
  if (m.kind === 'ricetta' && m.slots) return Object.values(m.slots).reduce((t, s) => somma(t, nutr(s.ing, s.g)), zero());
  return zero();
}
const totGiorno = (day) => day.meals.reduce((t, m) => somma(t, totPasto(m)), zero());

// Ridimensiona le parti "prot" e "carbo" della ricetta per avvicinarsi a calorie e proteine richieste.
function scala(m, target) {
  const r = RIC[m.id]; if (!r || !m.slots) return;
  const tk = Math.max(250, target.k); const tp = Math.max(10, target.p);
  let F = zero(); let P = zero(); let C = zero();
  r.slot.forEach((s) => {
    const x = m.slots[s.id]; if (!x) return; const n = nutr(x.ing, x.base);
    if (s.sc === 'prot') P = somma(P, n); else if (s.sc === 'carbo') C = somma(C, n); else F = somma(F, n);
  });
  let a = 1; let b = 1;
  if (P.k > 0 && C.k > 0) {
    const det = P.p * C.k - C.p * P.k;
    if (Math.abs(det) > 1e-6) a = ((tp - F.p) * C.k - C.p * (tk - F.k)) / det;
    a = clamp(isFinite(a) ? a : 1, 0.6, 1.6);
    b = clamp((tk - F.k - a * P.k) / C.k, 0.4, 1.5);
  } else if (P.k > 0) {
    a = clamp((tp - F.p) / Math.max(P.p, 1), 0.6, 1.6);
  } else if (C.k > 0) {
    b = clamp((tk - F.k) / C.k, 0.4, 1.5);
  }
  // Le proteine non possono sfondare le calorie: oltre il 10% in più si riduce la parte proteica.
  if (P.k > 0 && F.k + a * P.k + b * C.k > tk * 1.1) a = clamp((tk * 1.1 - F.k - b * C.k) / P.k, 0.6, a);
  r.slot.forEach((s) => {
    const x = m.slots[s.id]; if (!x) return;
    const f = s.sc === 'prot' ? a : s.sc === 'carbo' ? b : 1;
    const i = ING[x.ing];
    x.g = arrotonda(x.ing, Math.min(x.base * f, (i && i.max) || Infinity));
  });
}
function dosaGiorno(day) {
  const o = state.settings.obiettivo;
  const fissi = day.meals.filter((m) => m.kind !== 'ricetta').reduce((t, m) => somma(t, totPasto(m)), zero());
  let rest = { k: o.k - fissi.k, p: o.p - fissi.p };
  const idx = day.meals.map((m, i) => (m.kind === 'ricetta' && m.id ? i : -1)).filter((i) => i >= 0);
  idx.forEach((mi, j) => {
    const quota = j === idx.length - 1 ? 1 : 0.45;
    scala(day.meals[mi], { k: rest.k * quota, p: rest.p * quota });
    const t = totPasto(day.meals[mi]);
    rest = { k: rest.k - t.k, p: rest.p - t.p };
  });
}
function dosaPasto(day, mi) {
  const o = state.settings.obiettivo;
  const altri = day.meals.filter((m, i) => i !== mi).reduce((t, m) => somma(t, totPasto(m)), zero());
  scala(day.meals[mi], { k: o.k - altri.k, p: o.p - altri.p });
}

// ================= Piano =================
function comboAmmesse(tipo) {
  return COMBO.filter((c) => c.tipo === tipo && !state.settings.comboEsclusi.includes(c.id) && c.items.every(([id]) => ING[id] && pref(id) !== 'no'));
}
function mescola(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function generaPiano(inizio) {
  const s = state.settings; const days = [];
  const col = mescola(comboAmmesse('colazione')); const spu = mescola(comboAmmesse('spuntino'));
  let ns = 0;
  for (let d = 0; d < 14; d++) {
    const date = piuGiorni(inizio, d); const wd = dataDa(date).getDay();
    const offset = d % 7;
    const day = { date, meals: [] };
    const sp = () => { if (spu.length) day.meals.push({ tipo: 'spuntino', kind: 'combo', id: spu[ns++ % spu.length].id }); };
    if (col.length) day.meals.push({ tipo: 'colazione', kind: 'combo', id: col[d % col.length].id });
    if (s.spuntini >= 1) sp();
    if (s.mensa.attiva && s.mensa.giorni.includes(wd)) day.meals.push({ tipo: 'pranzo', kind: 'mensa' });
    else day.meals.push({ tipo: 'pranzo', kind: 'ricetta' });
    if (s.spuntini >= 2) sp();
    day.meals.push({ tipo: 'cena', kind: 'ricetta' });
    if (s.spuntini >= 3) sp();
    day.meals.forEach((m) => {
      if (m.kind !== 'ricetta') return;
      const sc = scegliRicetta(m.tipo, day, offset, days, null, null);
      if (sc) { m.id = sc.r.id; m.slots = sc.slots; } else { m.kind = 'vuoto'; }
    });
    dosaGiorno(day);
    days.push(day);
  }
  state.plan = { start: inizio, days };
  state.check = {};
  ui.giorno = 0; ui.det = null; ui.foglio = null;
  salva();
}
function indiceOggi() {
  if (!state.plan) return 0;
  const i = state.plan.days.findIndex((d) => d.date === isoDi(new Date()));
  return i >= 0 ? i : 0;
}

// ================= Lista della spesa =================
function vociPasto(m) {
  if (m.kind === 'combo' && CMB[m.id]) return CMB[m.id].items;
  if (m.kind === 'ricetta' && m.slots) return Object.values(m.slots).map((s) => [s.ing, s.g]);
  return [];
}
function listaSpesa() {
  const out = { grande: {}, reintegro: {} };
  if (!state.plan) return out;
  state.plan.days.forEach((day, d) => day.meals.forEach((m) => vociPasto(m).forEach(([id, g]) => {
    const i = ING[id]; if (!i) return;
    let quando = 'grande'; let off = d;
    if (d >= 7 && i.d <= d) { quando = 'reintegro'; off = d - 7; }
    const v = out[quando][id] || (out[quando][id] = { id, g: 0, congela: false });
    v.g += g;
    if (i.cong && off >= i.d) v.congela = true;
  })));
  return out;
}
function repartoDi(i) {
  if (i.base) return 'Da controllare in dispensa';
  if (i.s === 'surgelato') return 'Surgelati';
  return (FAMIGLIE[i.f] && FAMIGLIE[i.f].rep) || 'Altro';
}
function qtaSpesa(v) {
  const i = ING[v.id]; const g = Math.ceil(v.g / 10) * 10;
  if (i.pz) { const n = Math.ceil(v.g / i.pz - 0.15); return Math.max(1, n) + (n === 1 ? ' pezzo' : ' pezzi'); }
  if (i.conf) { const n = Math.max(1, Math.ceil(v.g / i.conf - 0.1)); return g + ' g · ' + n + ' conf.'; }
  return g + ' g';
}
function gruppiSpesa(quando) {
  const voci = Object.values(listaSpesa()[quando]);
  const ordine = REPARTI.concat(['Altro', 'Da controllare in dispensa']);
  return ordine.map((rep) => ({ rep, voci: voci.filter((v) => repartoDi(ING[v.id]) === rep).sort((a, b) => ING[a.id].n.localeCompare(ING[b.id].n)) })).filter((x) => x.voci.length);
}

// ================= Viste =================
const NOMI_PASTO = { colazione: 'Colazione', spuntino: 'Spuntino', pranzo: 'Pranzo', cena: 'Cena' };
const DIFF = ['', 'facile', 'media', 'impegnativa'];
const app = document.getElementById('app');
const foglio = document.getElementById('foglio');

function barra(nome, val, obj, unita) {
  const pct = obj > 0 ? Math.min(100, (val / obj) * 100) : 0;
  const diff = val - obj; const fuori = Math.abs(diff) > obj * 0.1;
  return `<div class="macro${fuori ? ' fuori' : ''}"><div class="macro-top"><span>${nome}</span><span><b>${Math.round(val)}</b> / ${obj}${unita}</span></div><div class="track"><div style="width:${pct}%"></div></div></div>`;
}
function riepilogo(t) {
  const o = state.settings.obiettivo;
  return `<div class="riepilogo">${barra('Calorie', t.k, o.k, ' kcal')}${barra('Proteine', t.p, o.p, ' g')}${barra('Grassi', t.g, o.g, ' g')}${barra('Carboidrati', t.c, o.c, ' g')}</div>`;
}
function infoPasto(m) {
  const t = totPasto(m);
  if (m.kind === 'ricetta') { const r = RIC[m.id]; return `${tempoDi(r, m.slots)} min · ${DIFF[r.diff]} · ${Math.round(t.k)} kcal · ${Math.round(t.p)} g prot.`; }
  return `${Math.round(t.k)} kcal · ${Math.round(t.p)} g prot.`;
}
function nomePasto(m) {
  if (m.kind === 'ricetta') return nomeRicetta(RIC[m.id], m.slots);
  if (m.kind === 'combo') return CMB[m.id] ? CMB[m.id].n : '—';
  if (m.kind === 'mensa') return state.settings.mensa.nome;
  return 'Nessuna ricetta adatta';
}

function vistaPiano() {
  const p = state.plan;
  if (!p) {
    return `<section class="vuoto"><h1>Piano alimentare</h1>
      <p>Crea un piano di 14 giorni a partire dal giorno della spesa grande. Prima conviene sistemare <b>Obiettivo</b> e <b>Ingredienti</b>.</p>
      <label class="campo">Giorno della spesa grande<input type="date" id="inizio" value="${isoDi(new Date())}"></label>
      <button class="primario" data-act="crea">Crea il piano</button></section>`;
  }
  const g = clamp(ui.giorno, 0, p.days.length - 1); const day = p.days[g];
  const strip = p.days.map((d, i) => {
    const dt = dataDa(d.date);
    return `<button class="giorno${i === g ? ' attivo' : ''}${i === 7 ? ' reint' : ''}" data-act="giorno" data-i="${i}"><span>${GSETT[dt.getDay()]}</span><b>${dt.getDate()}</b></button>`;
  }).join('');
  const nota = g === 0 ? '<span class="badge">Spesa grande</span>' : g === 7 ? '<span class="badge">Reintegro</span>' : '';
  const pasti = day.meals.map((m, mi) => `<button class="pasto" data-act="apri" data-m="${mi}">
      <span class="pasto-tipo">${NOMI_PASTO[m.tipo]}</span>
      <span class="pasto-nome">${esc(nomePasto(m))}${m.mod ? ' <i class="mod">modificata</i>' : ''}</span>
      <span class="pasto-info">${m.kind === 'vuoto' ? 'Allarga i limiti di tempo o le preferenze' : infoPasto(m)}</span></button>`).join('');
  return `<header class="testa"><h1>${cap(etichettaData(day.date, true))}</h1>${nota}</header>
    <div class="strip">${strip}</div>
    ${riepilogo(totGiorno(day))}
    <div class="pasti">${pasti}</div>`;
}

function vistaDettaglio() {
  const day = state.plan.days[ui.giorno]; const m = day.meals[ui.det];
  let corpo = '';
  if (m.kind === 'ricetta') {
    const r = RIC[m.id];
    const ingr = r.slot.map((s) => {
      const x = m.slots[s.id]; const i = ING[x.ing];
      return `<li><span>${esc(i.n)}</span><span class="q">${qta(x.ing, x.g)}</span><button class="link" data-act="cambia" data-slot="${s.id}">Cambia</button></li>`;
    }).join('');
    const passi = passiDi(r, m.slots).map((t) => `<li>${esc(t)}</li>`).join('');
    corpo = `<p class="meta">${infoPasto(m)}</p>
      ${ui.msg ? `<p class="avviso">${esc(ui.msg)}</p>` : ''}
      <h2>Ingredienti</h2><ul class="ingr">${ingr}</ul>
      <h2>Preparazione</h2><ol class="passi">${passi}</ol>
      <div class="azioni"><button data-act="altra">Un'altra ricetta</button></div>`;
  } else if (m.kind === 'combo') {
    const c = CMB[m.id];
    corpo = `<p class="meta">${infoPasto(m)}</p><ul class="ingr">${c.items.map(([id, g]) => `<li><span>${esc(ING[id].n)}</span><span class="q">${qta(id, g)}</span></li>`).join('')}</ul>
      <div class="azioni"><button data-act="combo">Scegli un'altra combinazione</button></div>`;
  } else if (m.kind === 'mensa') {
    corpo = `<p class="meta">${infoPasto(m)}</p><p>Pasto fisso: le calorie si cambiano in <b>Obiettivo</b>.</p>`;
  } else {
    corpo = `<p>Nessuna ricetta rispetta insieme tempo, difficoltà, stagione e preferenze. Prova ad allargare i limiti in <b>Obiettivo</b>.</p><div class="azioni"><button data-act="altra">Riprova</button></div>`;
  }
  return `<div class="dettaglio"><button class="indietro" data-act="chiudi">‹ ${cap(etichettaData(day.date, true))}</button>
    <span class="pasto-tipo">${NOMI_PASTO[m.tipo]}</span><h1>${esc(nomePasto(m))}</h1>${corpo}</div>`;
}

function vistaSpesa() {
  const p = state.plan;
  if (!p) return '<section class="vuoto"><h1>Spesa</h1><p>La lista si crea insieme al piano.</p></section>';
  const gruppi = gruppiSpesa(ui.spesa);
  const quando = ui.spesa === 'grande' ? p.days[0].date : p.days[7].date;
  const html = gruppi.map((gr) => `<h2>${gr.rep}</h2><ul class="spesa">${gr.voci.map((v) => {
    const k = ui.spesa + ':' + v.id; const ok = state.check[k];
    return `<li class="${ok ? 'preso' : ''}" data-act="spunta" data-k="${k}"><span class="box">${ok ? '✓' : ''}</span><span class="nome">${esc(ING[v.id].n)}${v.congela ? ' <i class="cong">da congelare</i>' : ''}</span><span class="q">${qtaSpesa(v)}</span></li>`;
  }).join('')}</ul>`).join('');
  return `<header class="testa"><h1>Spesa</h1></header>
    <div class="seg"><button class="${ui.spesa === 'grande' ? 'attivo' : ''}" data-act="spesa" data-v="grande">Spesa grande</button><button class="${ui.spesa === 'reintegro' ? 'attivo' : ''}" data-act="spesa" data-v="reintegro">Reintegro</button></div>
    <p class="meta">${cap(etichettaData(quando, true))}. ${ui.spesa === 'grande' ? 'Tutto quello che dura, più i freschi della prima settimana.' : 'I freschi della seconda settimana.'}</p>
    ${html || '<p>Niente da comprare.</p>'}
    <div class="azioni"><button data-act="copia">Copia la lista</button></div>`;
}

function righeIngredienti() {
  const q = ui.cerca.trim().toLowerCase();
  return Object.keys(FAMIGLIE).map((f) => {
    const voci = Object.values(ING).filter((i) => i.f === f && (!q || i.n.toLowerCase().includes(q)));
    if (!voci.length) return '';
    return `<h2>${FAMIGLIE[f].n}</h2><ul class="pref">${voci.map((i) => {
      const p = pref(i.id);
      return `<li data-act="pref" data-id="${i.id}" class="${p}"><span>${esc(i.n)}</span><span class="stato">${p === 'si' ? 'Lo uso' : p === 'no' ? 'Non mi piace' : ''}</span></li>`;
    }).join('')}</ul>`;
  }).join('');
}
function vistaIngredienti() {
  const n = Object.values(state.settings.pref);
  return `<header class="testa"><h1>Ingredienti</h1></header>
    <p class="meta">Tocca un ingrediente: una volta <b>Lo uso</b> (lo propone più spesso), due volte <b>Non mi piace</b> (non lo propone mai), tre volte torna neutro. ${n.filter((x) => x === 'si').length} usati, ${n.filter((x) => x === 'no').length} esclusi.</p>
    <input type="search" id="cerca" placeholder="Cerca un ingrediente" value="${esc(ui.cerca)}">
    <div id="lista">${righeIngredienti()}</div>
    ${state.plan ? `<div class="azioni"><button data-act="rigenera">${ui.conferma === 'rigenera' ? 'Conferma: il piano attuale verrà sostituito' : 'Rifai il piano con queste preferenze'}</button></div>` : ''}`;
}

function num(path, val, etich, unita) {
  return `<label class="campo riga">${etich}<span><input type="number" inputmode="numeric" data-set="${path}" value="${val}">${unita || ''}</span></label>`;
}
function vistaObiettivo() {
  const s = state.settings; const o = s.obiettivo; const me = s.mensa;
  const giorni = [1, 2, 3, 4, 5, 6, 0].map((d) => `<label class="chip"><input type="checkbox" data-giorno="${d}" ${me.giorni.includes(d) ? 'checked' : ''}>${GSETT[d]}</label>`).join('');
  const combo = (tipo) => COMBO.filter((c) => c.tipo === tipo).map((c) => `<label class="spunta"><input type="checkbox" data-combo="${c.id}" ${s.comboEsclusi.includes(c.id) ? '' : 'checked'}>${esc(c.n)}</label>`).join('');
  return `<header class="testa"><h1>Obiettivo</h1></header>
    <h2>Obiettivo giornaliero</h2>
    ${num('obiettivo.k', o.k, 'Calorie', ' kcal')}${num('obiettivo.p', o.p, 'Proteine', ' g')}${num('obiettivo.g', o.g, 'Grassi', ' g')}${num('obiettivo.c', o.c, 'Carboidrati', ' g')}
    <h2>Pranzo fisso fuori casa</h2>
    <label class="spunta"><input type="checkbox" data-set="mensa.attiva" ${me.attiva ? 'checked' : ''}>Nei giorni indicati il pranzo è fisso (mensa)</label>
    <label class="campo">Nome<input type="text" data-set="mensa.nome" value="${esc(me.nome)}"></label>
    ${num('mensa.k', me.k, 'Calorie stimate', ' kcal')}${num('mensa.p', me.p, 'Proteine', ' g')}${num('mensa.g', me.g, 'Grassi', ' g')}${num('mensa.c', me.c, 'Carboidrati', ' g')}
    <div class="chips">${giorni}</div>
    <h2>Pasti e tempi</h2>
    ${num('spuntini', s.spuntini, 'Spuntini al giorno (0-3)', '')}
    ${num('tempoFeriale', s.tempoFeriale, 'Tempo massimo nei giorni feriali', ' min')}
    ${num('tempoWeekend', s.tempoWeekend, 'Tempo massimo nel weekend', ' min')}
    <label class="campo riga">Difficoltà massima<select data-set="diffMax">${[1, 2, 3].map((d) => `<option value="${d}" ${s.diffMax === d ? 'selected' : ''}>${DIFF[d]}</option>`).join('')}</select></label>
    <label class="spunta"><input type="checkbox" data-set="congela" ${s.congela ? 'checked' : ''}>Congelo carne e pesce freschi se non li uso subito</label>
    <h2>Colazioni</h2>${combo('colazione')}
    <h2>Spuntini</h2>${combo('spuntino')}
    <h2>Nuovo piano</h2>
    <label class="campo">Giorno della spesa grande<input type="date" id="inizio" value="${isoDi(new Date())}"></label>
    <div class="azioni"><button class="primario" data-act="crea">${state.plan && ui.conferma === 'crea' ? 'Conferma: il piano attuale verrà sostituito' : 'Crea un nuovo piano di 14 giorni'}</button></div>
    <h2>Copia di sicurezza</h2>
    <p class="meta">I dati stanno solo su questo telefono. Esporta ogni tanto un file da tenere da parte.</p>
    <div class="azioni"><button data-act="esporta">Esporta</button><label class="bottone">Importa<input type="file" id="importa" accept=".json,application/json" hidden></label></div>`;
}

function vistaFoglio() {
  const f = ui.foglio; const day = state.plan.days[ui.giorno]; const m = day.meals[ui.det];
  if (f.tipo === 'combo') {
    const voci = comboAmmesse(m.tipo).map((c) => { const t = c.items.reduce((s, [id, g]) => somma(s, nutr(id, g)), zero());
      return `<li data-act="scegliCombo" data-id="${c.id}" class="${c.id === m.id ? 'attuale' : ''}"><span>${esc(c.n)}</span><span class="q">${Math.round(t.k)} kcal · ${Math.round(t.p)} g prot.</span></li>`; }).join('');
    return `<div class="foglio-testa"><h2>Scegli la combinazione</h2><button class="link" data-act="chiudiFoglio">Chiudi</button></div><ul class="scelte">${voci}</ul>`;
  }
  const r = RIC[m.id]; const s = r.slot.find((x) => x.id === f.slot); const att = m.slots[s.id];
  if (f.tipo === 'sub') {
    const cand = candidati(r, s).filter((i) => i.id !== att.ing && pref(i.id) !== 'no')
      .sort((a, b) => (pref(b.id) === 'si') - (pref(a.id) === 'si') || a.n.localeCompare(b.n));
    const voci = cand.map((i) => `<li data-act="sostituisci" data-id="${i.id}"><span>${esc(i.n)}${pref(i.id) === 'si' ? ' <i class="mod">lo uso</i>' : ''}</span><span class="q">${qta(i.id, arrotonda(i.id, converti(att.ing, i.id, att.g, s.r)))}</span></li>`).join('');
    return `<div class="foglio-testa"><h2>Al posto di: ${esc(ING[att.ing].n)}</h2><button class="link" data-act="chiudiFoglio">Chiudi</button></div>
      <p class="meta">Sostituzioni previste per questa ricetta (${REGOLA_TESTO[s.r]}): l'app riscrive dosi, preparazione e cottura.</p>
      <ul class="scelte">${voci || '<li>Nessuna alternativa compatibile.</li>'}</ul>
      <h2>Un altro ingrediente</h2>
      <input type="search" id="cercaAltro" placeholder="Cerca tra tutti gli ingredienti" value="${esc(ui.cerca)}">
      <ul class="scelte" id="altri">${righeAltri(r, s)}</ul>`;
  }
  if (f.tipo === 'altro') {
    const i = ING[f.ing];
    const opz = RICETTE.filter((x) => x.pasti.includes(m.tipo) && x.diff <= state.settings.diffMax && x.slot.some((sl) => compatibile(x, sl, i)));
    const voci = opz.map((x) => `<li data-act="usaRicetta" data-id="${x.id}"><span>${esc(nomeRicetta(x, { [x.slot.find((sl) => compatibile(x, sl, i)).id]: { ing: i.id } }))}</span></li>`).join('');
    return `<div class="foglio-testa"><h2>${esc(i.n)}</h2><button class="link" data-act="chiudiFoglio">Chiudi</button></div>
      <p class="avviso">Non è una sostituzione prevista per «${esc(nomeRicetta(r, m.slots))}»: non la riscrivo a caso. Queste ricette usano ${esc(art(i))}:</p>
      <ul class="scelte">${voci || '<li>Nessuna ricetta usa questo ingrediente per questo pasto.</li>'}</ul>`;
  }
  return '';
}
function righeAltri(r, s) {
  const q = ui.cerca.trim().toLowerCase(); if (q.length < 2) return '';
  return Object.values(ING).filter((i) => !compatibile(r, s, i) && i.n.toLowerCase().includes(q)).slice(0, 12)
    .map((i) => `<li data-act="altroIng" data-id="${i.id}"><span>${esc(i.n)}</span><span class="q">${esc(FAMIGLIE[i.f] ? FAMIGLIE[i.f].n : '')}</span></li>`).join('');
}

function disegna() {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('attivo', b.dataset.tab === ui.tab));
  if (ui.tab === 'piano') app.innerHTML = (state.plan && ui.det != null) ? vistaDettaglio() : vistaPiano();
  else if (ui.tab === 'spesa') app.innerHTML = vistaSpesa();
  else if (ui.tab === 'ingredienti') app.innerHTML = vistaIngredienti();
  else app.innerHTML = vistaObiettivo();
  if (ui.foglio && state.plan && ui.det != null) { foglio.innerHTML = vistaFoglio(); foglio.classList.remove('nascosto'); }
  else { foglio.innerHTML = ''; foglio.classList.add('nascosto'); }
}

// ================= Azioni =================
function pastoCorrente() { return state.plan.days[ui.giorno].meals[ui.det]; }
const AZ = {
  tab: (el) => { ui.tab = el.dataset.tab; ui.det = null; ui.foglio = null; ui.conferma = ''; ui.msg = ''; window.scrollTo(0, 0); },
  giorno: (el) => { ui.giorno = Number(el.dataset.i); },
  apri: (el) => { ui.det = Number(el.dataset.m); ui.msg = ''; window.scrollTo(0, 0); },
  chiudi: () => { ui.det = null; ui.msg = ''; },
  chiudiFoglio: () => { ui.foglio = null; ui.cerca = ''; },
  crea: () => {
    if (state.plan && ui.conferma !== 'crea') { ui.conferma = 'crea'; return; }
    const v = document.getElementById('inizio'); generaPiano(v && v.value ? v.value : isoDi(new Date()));
    ui.conferma = ''; ui.tab = 'piano'; ui.giorno = indiceOggi();
  },
  rigenera: () => {
    if (ui.conferma !== 'rigenera') { ui.conferma = 'rigenera'; return; }
    generaPiano(state.plan.start); ui.conferma = ''; ui.tab = 'piano'; ui.giorno = indiceOggi();
  },
  cambia: (el) => { ui.foglio = { tipo: 'sub', slot: el.dataset.slot }; ui.cerca = ''; },
  sostituisci: (el) => {
    const m = pastoCorrente(); const r = RIC[m.id]; const s = r.slot.find((x) => x.id === ui.foglio.slot);
    const x = m.slots[s.id]; const prima = ING[x.ing]; const dopo = ING[el.dataset.id];
    x.base = converti(prima.id, dopo.id, x.base, s.r);
    x.g = arrotonda(dopo.id, converti(prima.id, dopo.id, x.g, s.r));
    x.ing = dopo.id; m.mod = true;
    ui.msg = `${prima.n} → ${dopo.n}: ${REGOLA_TESTO[s.r]}, ricetta e lista della spesa aggiornate.`;
    ui.foglio = null; ui.cerca = ''; salva();
  },
  altroIng: (el) => { ui.foglio = { tipo: 'altro', slot: ui.foglio.slot, ing: el.dataset.id }; },
  usaRicetta: (el) => {
    const day = state.plan.days[ui.giorno]; const m = pastoCorrente(); const r = RIC[el.dataset.id]; const ing = ING[ui.foglio.ing];
    const sl = r.slot.find((s) => compatibile(r, s, ing));
    const slots = riempi(r, ui.giorno % 7, { [sl.id]: ing.id });
    if (!slots) { ui.msg = 'Per questa ricetta mancano altri ingredienti compatibili con le tue preferenze.'; ui.foglio = null; return; }
    m.id = r.id; m.slots = slots; m.kind = 'ricetta'; m.mod = true;
    dosaPasto(day, ui.det);
    ui.msg = `Ricetta cambiata per usare ${art(ing)}.`; ui.foglio = null; ui.cerca = ''; salva();
  },
  altra: () => {
    const day = state.plan.days[ui.giorno]; const m = pastoCorrente();
    const giorniPrima = state.plan.days.slice(Math.max(0, ui.giorno - 4), ui.giorno);
    const finto = { date: day.date, meals: day.meals.filter((x, i) => i !== ui.det) };
    const sc = scegliRicetta(m.tipo, finto, ui.giorno % 7, giorniPrima, m.id ? [m.id] : null, null);
    if (!sc) { ui.msg = 'Non ho trovato altre ricette adatte.'; return; }
    m.kind = 'ricetta'; m.id = sc.r.id; m.slots = sc.slots; m.mod = false;
    dosaPasto(day, ui.det); ui.msg = ''; salva();
  },
  combo: () => { ui.foglio = { tipo: 'combo' }; },
  scegliCombo: (el) => { pastoCorrente().id = el.dataset.id; ui.foglio = null; salva(); },
  spesa: (el) => { ui.spesa = el.dataset.v; },
  spunta: (el) => { const k = el.dataset.k; if (state.check[k]) delete state.check[k]; else state.check[k] = true; salva(); },
  copia: () => {
    const testo = gruppiSpesa(ui.spesa).map((g) => g.rep.toUpperCase() + '\n' + g.voci.filter((v) => !state.check[ui.spesa + ':' + v.id]).map((v) => '- ' + ING[v.id].n + ' (' + qtaSpesa(v) + ')').join('\n')).join('\n\n');
    const fatto = () => { ui.msg = 'Lista copiata.'; toast('Lista copiata'); };
    if (navigator.clipboard) navigator.clipboard.writeText(testo).then(fatto, () => toast('Copia non riuscita'));
    else toast('Copia non disponibile');
  },
  pref: (el) => {
    const id = el.dataset.id; const p = pref(id);
    const nuovo = p === '' ? 'si' : p === 'si' ? 'no' : '';
    if (nuovo) state.settings.pref[id] = nuovo; else delete state.settings.pref[id];
    salva();
  },
  esporta: () => {
    const dati = JSON.stringify({ tipo: 'piano-alimentare', versione: 1, esportato: new Date().toISOString(), settings: state.settings, plan: state.plan, check: state.check, custom: state.custom }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([dati], { type: 'application/json' }));
    a.download = 'piano-alimentare-' + isoDi(new Date()) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
  }
};

function toast(t) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
  document.body.appendChild(el); setTimeout(() => el.remove(), 1800);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = AZ[el.dataset.act]; if (!f) return;
  if (el.dataset.act !== 'crea' && el.dataset.act !== 'rigenera') ui.conferma = '';
  f(el); disegna();
});

document.addEventListener('change', (e) => {
  const el = e.target; const s = state.settings;
  if (el.id === 'importa' && el.files[0]) {
    el.files[0].text().then((t) => {
      try {
        const d = JSON.parse(t); if (!d.settings) throw new Error('formato');
        const nuovo = sistema({ settings: d.settings, plan: d.plan || state.plan, check: d.plan ? (d.check || {}) : state.check, custom: d.custom || state.custom });
        state = nuovo; indicizza(); salva(); toast('Importato'); disegna();
      } catch (err) { toast('File non valido'); }
    });
    return;
  }
  if (el.dataset.giorno) {
    const d = Number(el.dataset.giorno); const g = s.mensa.giorni.filter((x) => x !== d);
    if (el.checked) g.push(d); s.mensa.giorni = g; salva(); return;
  }
  if (el.dataset.combo) {
    const id = el.dataset.combo; s.comboEsclusi = s.comboEsclusi.filter((x) => x !== id);
    if (!el.checked) s.comboEsclusi.push(id); salva(); return;
  }
  if (el.dataset.set) {
    const parti = el.dataset.set.split('.'); let obj = s;
    while (parti.length > 1) obj = obj[parti.shift()];
    const k = parti[0];
    if (el.type === 'checkbox') obj[k] = el.checked;
    else if (el.type === 'number' || el.tagName === 'SELECT') { const n = Number(el.value); if (isFinite(n)) obj[k] = n; }
    else obj[k] = el.value;
    if (k === 'spuntini') s.spuntini = clamp(Math.round(s.spuntini), 0, 3);
    if (state.plan && /^(obiettivo|mensa)\./.test(el.dataset.set)) state.plan.days.forEach(dosaGiorno);
    salva();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'cerca') { ui.cerca = e.target.value; document.getElementById('lista').innerHTML = righeIngredienti(); }
  if (e.target.id === 'cercaAltro') {
    ui.cerca = e.target.value; const m = pastoCorrente(); const r = RIC[m.id];
    document.getElementById('altri').innerHTML = righeAltri(r, r.slot.find((x) => x.id === ui.foglio.slot));
  }
});

ui.giorno = indiceOggi();
disegna();
