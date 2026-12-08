'use strict';

// ================= Stato e salvataggio =================
const KEY = 'pianoAlimentare.v2';
const KEY_V1 = 'pianoAlimentare.v1';
const DEF = {
  obiettivo: { p: 120, g: 65, c: 230 },
  tempo: 'poco',
  pranzoPrep: true, giorniLavoro: [1, 2, 3, 4, 5],
  spuntini: 2, congela: true, pref: {}, impostato: false
};
const TEMPI = {
  zero: { n: 'Zero tempo', d: 'Assemblaggi di pochi minuti: in settimana 10, nel weekend 20.', feriale: 10, weekend: 20, diff: 1 },
  poco: { n: 'Poco tempo', d: 'Ricette brevi: in settimana 20 minuti, nel weekend 40.', feriale: 20, weekend: 40, diff: 2 },
  medio: { n: "Un po' di tempo", d: 'In settimana fino a 35 minuti, nel weekend fino a un’ora.', feriale: 35, weekend: 60, diff: 3 }
};
const clone = (o) => JSON.parse(JSON.stringify(o));
const numero = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);

function sistema(s) {
  const st = s.settings || {};
  const out = clone(DEF);
  if (st.obiettivo) out.obiettivo = { p: numero(st.obiettivo.p, 120), g: numero(st.obiettivo.g, 65), c: numero(st.obiettivo.c, 230) };
  ['tempo', 'pranzoPrep', 'giorniLavoro', 'spuntini', 'congela', 'impostato'].forEach((k) => { if (st[k] !== undefined) out[k] = st[k]; });
  out.pref = st.pref || {};
  // Impostazioni della prima versione
  if (st.mensa && st.pranzoPrep === undefined) { out.pranzoPrep = !!st.mensa.attiva; if (st.mensa.giorni) out.giorniLavoro = st.mensa.giorni; }
  if (st.tempoFeriale !== undefined && st.tempo === undefined) out.tempo = st.tempoFeriale <= 12 ? 'zero' : st.tempoFeriale <= 25 ? 'poco' : 'medio';
  if (st.obiettivo && st.impostato === undefined) out.impostato = true;
  if (!TEMPI[out.tempo]) out.tempo = 'poco';
  s.settings = out;
  s.plan = s.plan && s.plan.v === 2 ? s.plan : null;
  s.check = s.plan ? (s.check || {}) : {};
  s.custom = s.custom || [];
  return s;
}
function carica() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
  if (!s) { try { const v1 = JSON.parse(localStorage.getItem(KEY_V1)); if (v1) s = { settings: v1.settings, custom: v1.custom }; } catch (e) { s = null; } }
  return sistema(s || {});
}
function salva() { localStorage.setItem(KEY, JSON.stringify(state)); }

let state = carica();
let ING = {};
function indicizza() { ING = {}; INGREDIENTI.concat(state.custom).forEach((i) => { ING[i.id] = i; }); }
indicizza();
const RIC = {}; RICETTE.forEach((r) => { RIC[r.id] = r; });
const CMB = {}; COMBO.forEach((c) => { CMB[c.id] = c; });
const FUO = {}; FUORI.concat(FUORI_GENERICI).forEach((x) => { FUO[x.id] = x; });

const ui = { tab: 'piano', giorno: 0, det: null, prep: null, foglio: null, cerca: '', spesa: 'grande', msg: '', conferma: '', sel: [] };

// ================= Utilità =================
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const zero = () => ({ k: 0, p: 0, g: 0, c: 0 });
const somma = (a, b) => ({ k: a.k + b.k, p: a.p + b.p, g: a.g + b.g, c: a.c + b.c });
const meno = (a, b) => ({ k: a.k - b.k, p: a.p - b.p, g: a.g - b.g, c: a.c - b.c });
const per = (a, f) => ({ k: a.k * f, p: a.p * f, g: a.g * f, c: a.c * f });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const kcalDi = (o) => 4 * o.p + 4 * o.c + 9 * o.g;
function nutr(id, g) { const i = ING[id]; if (!i) return zero(); const f = g / 100; return { k: i.k * f, p: i.p * f, g: i.g * f, c: i.c * f }; }
const pref = (id) => state.settings.pref[id] || '';
const PESO_PREF = { si: 4, '': 1, evito: 0.2 };
const pesoPref = (id) => PESO_PREF[pref(id)] || 0;
const art = (i) => i.a || i.n.toLowerCase();
const breve = (i) => art(i).replace(/^(il|lo|la|i|gli|le) /, '').replace(/^l'/, '').replace(/^l’/, '');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function elenco(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
function nomeRicetta(r, slots) {
  return cap(r.n.replace(/\{(\w+)\}/g, (_, sid) => {
    const id = slots && slots[sid] ? slots[sid].ing : (r.slot.find((s) => s.id === sid) || {}).def;
    return ING[id] ? breve(ING[id]) : '';
  }));
}

function dataDa(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
function isoDi(dt) { return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); }
function piuGiorni(iso, n) { const d = dataDa(iso); d.setDate(d.getDate() + n); return isoDi(d); }
const traGiorni = (a, b) => Math.round((dataDa(b) - dataDa(a)) / 864e5);
function lunediDi(iso) { return piuGiorni(iso, -((dataDa(iso).getDay() + 6) % 7)); }
const GSETT = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
function etichettaData(iso, lunga) {
  return dataDa(iso).toLocaleDateString('it-IT', lunga ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric' });
}
function stagioneDi(iso) { const m = dataDa(iso).getMonth(); return (m >= 4 && m <= 8) ? 'estate' : 'inverno'; }
const oggiIso = () => isoDi(new Date());
const offsetDi = (d) => (d >= 7 ? d - 7 : d);

function arrotonda(id, g) {
  const i = ING[id];
  if (i && i.pz) return Math.max(1, Math.round(g / i.pz)) * i.pz;
  if (g < 30) return Math.max(1, Math.round(g));
  return Math.round(g / 5) * 5;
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
function pesca(lista) {
  const tot = lista.reduce((t, x) => t + x.w, 0);
  let n = Math.random() * tot;
  for (const x of lista) { n -= x.w; if (n <= 0) return x.i; }
  return lista[lista.length - 1].i;
}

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
function limiteTempo(iso) {
  const t = TEMPI[state.settings.tempo]; const wd = dataDa(iso).getDay();
  return (wd === 0 || wd === 6) ? t.weekend : t.feriale;
}

// Riempie i posti della ricetta con gli ingredienti, pesando le preferenze; offset = giorni dall'ultima spesa.
function riempi(r, offset, forzati) {
  const slots = {}; const usati = new Set();
  for (const s of r.slot) {
    let i = forzati && forzati[s.id] ? ING[forzati[s.id]] : null;
    if (!i) {
      const c = candidati(r, s).filter((x) => pesoPref(x.id) > 0 && !usati.has(x.id) && durata(x) > offset);
      if (!c.length) return null;
      i = pesca(c.map((x) => ({ i: x, w: pesoPref(x.id) * (x.id === s.def ? 1.3 : 1) })));
    }
    usati.add(i.id);
    const g = converti(s.def, i.id, s.g, s.r);
    slots[s.id] = { ing: i.id, base: g, g: arrotonda(i.id, g), sc: s.sc || null };
  }
  return slots;
}
function punteggio(slots) {
  return Object.values(slots).reduce((t, s) => t + (pref(s.ing) === 'si' ? 0.6 : pref(s.ing) === 'evito' ? -0.8 : 0), 0);
}
function scegliRicetta(tipo, giorno, offset, giorniPrima, escludi, forzati) {
  const s = state.settings; const iso = giorno.date; const t = TEMPI[s.tempo];
  const limite = tipo === 'prep' ? Infinity : limiteTempo(iso);
  const diffMax = tipo === 'prep' ? 2 : t.diff;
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
    const dentro = []; const fuori = [];
    for (const r of RICETTE) {
      if (!r.pasti.includes(tipo) || (escludi && escludi.includes(r.id)) || oggi.includes(r.id)) continue;
      if (r.stag !== 'tutte' && r.stag !== stag) continue;
      if (r.diff > diffMax || !ok(r)) continue;
      const slots = riempi(r, offset, forzati);
      if (!slots) continue;
      const min = tempoDi(r, slots);
      const x = { r, slots, min, w: Math.random() + punteggio(slots) };
      (min <= limite ? dentro : fuori).push(x);
    }
    if (dentro.length) { dentro.sort((a, b) => b.w - a.w); return dentro[0]; }
    // Niente nel limite di tempo: la più veloce, mai un pasto a caso.
    if (fuori.length && ok === prove[prove.length - 1]) { fuori.sort((a, b) => a.min - b.min || b.w - a.w); return fuori[0]; }
  }
  return null;
}

// ================= Combinazioni =================
function comboAmmesse(tipo) {
  return COMBO.filter((c) => c.tipo === tipo && c.items.every(([id]) => ING[id] && pesoPref(id) > 0));
}
function pesoCombo(c) { return c.items.reduce((w, [id]) => w * (pref(id) === 'si' ? 1.6 : pref(id) === 'evito' ? 0.2 : 1), 1); }
function riempiCombo(c) {
  const slots = {};
  c.items.forEach(([id, g, sc], n) => { slots['i' + n] = { ing: id, base: g, g, sc: sc || null }; });
  return slots;
}
function scegliCombo(tipo, evita) {
  const l = comboAmmesse(tipo).filter((c) => !evita || !evita.includes(c.id));
  const lista = l.length ? l : comboAmmesse(tipo);
  if (!lista.length) return null;
  return pesca(lista.map((c) => ({ i: c, w: pesoCombo(c) })));
}

// ================= Pasti =================
function prepDi(m) { return state.plan.preps.find((p) => p.pid === m.prep); }
// Il "contenitore" di un pasto: dove stanno ricetta e ingredienti (per il pranzo della settimana è la preparazione).
function contenitore(m) {
  if (m.kind === 'prep') return prepDi(m);
  if (m.kind === 'ricetta' || m.kind === 'combo') return m;
  return null;
}
function totFuori(items) { return items.reduce((t, x) => { const d = FUO[x.id]; return d ? somma(t, per(d, x.mult)) : t; }, zero()); }
function totPasto(m) {
  if (m.kind === 'fuori') return totFuori(m.items);
  const b = contenitore(m);
  if (b && b.slots) return Object.values(b.slots).reduce((t, s) => somma(t, nutr(s.ing, s.g)), zero());
  return zero();
}
const totGiorno = (day) => day.meals.reduce((t, m) => somma(t, totPasto(m)), zero());
function prepFerma(pr) { return state.plan.days[pr.cuoci].date < oggiIso(); }
function giornoFermo(d) { return state.plan.days[d].date < oggiIso(); }

// ================= Sgarri: quanto si toglie ai giorni seguenti =================
const GIORNI_RECUPERO = 7;
const MAX_RIDUZIONE = 250; // kcal al giorno
function extraDi(m) { return meno(totPasto(m), m.previsto); }
function riduzioni() {
  const p = state.plan; const n = p.days.length;
  const giorni = p.days.map(() => zero()); const esiti = {};
  p.days.forEach((day, d) => day.meals.forEach((m, mi) => {
    if (m.kind !== 'fuori') return;
    const ex = extraDi(m); const es = { extra: ex, rec: 0, giorni: 0, quota: 0 };
    esiti[d + ':' + mi] = es;
    if (ex.k <= 0) return;
    const pg = Math.max(0, ex.g) * 9; const pc = Math.max(0, ex.c) * 4;
    const qg = pg + pc > 0 ? pg / (pg + pc) : 0.5;
    es.quota = ex.k / GIORNI_RECUPERO;
    for (let k = 1; k <= GIORNI_RECUPERO; k++) {
      const t = d + k; if (t >= n) break;
      const x = Math.min(es.quota, Math.max(0, MAX_RIDUZIONE - giorni[t].k));
      if (x <= 0) continue;
      giorni[t].k += x; giorni[t].g += (x * qg) / 9; giorni[t].c += (x * (1 - qg)) / 4;
      es.rec += x; es.giorni++;
    }
  }));
  return { giorni, esiti };
}
function obiettivoGiorno(d, rid) {
  const o = state.settings.obiettivo; const r = rid[d] || zero();
  return { p: o.p, g: Math.max(10, o.g - r.g), c: Math.max(20, o.c - r.c) };
}

// ================= Dosi =================
// Ogni parte regolabile (proteica, carboidrati, grassi) può andare da un minimo a un massimo della dose di partenza.
const LIM = { prot: [0.6, 1.8], carbo: [0.5, 1.6], grassi: [0.5, 1.5] };
function limiti(x) {
  const l = LIM[x.sc]; const i = ING[x.ing];
  let hi = l[1]; if (i && i.max) hi = Math.min(hi, i.max / x.base);
  return [Math.min(l[0], hi), hi];
}
// Pesi dell'errore: sotto l'obiettivo pesa poco (le proteine di più), sopra il tetto pesa molto.
const PESI = { p: [6, 30], g: [1, 30], c: [1.5, 30] };
const MACRO = ['p', 'g', 'c'];

// Calcola le dosi di un gruppo di giorni (una settimana) tutte insieme, così il pranzo preparato
// ha la stessa dose in tutti i giorni in cui si mangia.
function risolvi(dd, rid, nuovo) {
  const p = state.plan; const set = new Set(dd);
  const fissi = {}; const T = {};
  dd.forEach((d) => { fissi[d] = zero(); T[d] = obiettivoGiorno(d, rid); });
  const knobs = []; const visti = new Set();
  dd.forEach((d) => p.days[d].meals.forEach((m) => {
    if (m.kind === 'fuori') { fissi[d] = somma(fissi[d], m.previsto); return; }
    const box = contenitore(m); if (!box || !box.slots) return;
    const condiviso = m.kind === 'prep';
    const ferma = condiviso && !nuovo && prepFerma(box);
    Object.entries(box.slots).forEach(([sid, x]) => {
      if (!x.sc || ferma || !LIM[x.sc]) { fissi[d] = somma(fissi[d], nutr(x.ing, x.g)); return; }
      let giorni = [d];
      if (condiviso) {
        const key = box.pid + ':' + sid; if (visti.has(key)) return; visti.add(key);
        giorni = box.giorni.filter((g) => set.has(g) && p.days[g].meals.some((mm) => mm.kind === 'prep' && mm.prep === box.pid));
      }
      const lim = limiti(x);
      knobs.push({ x, giorni, v: nutr(x.ing, x.base), lo: lim[0], hi: lim[1], f: nuovo ? clamp(1, lim[0], lim[1]) : clamp(x.g / x.base, lim[0], lim[1]) });
    });
  }));
  const tot = {};
  dd.forEach((d) => { tot[d] = Object.assign({}, fissi[d]); });
  knobs.forEach((k) => k.giorni.forEach((d) => { MACRO.forEach((q) => { tot[d][q] += k.f * k.v[q]; }); }));
  const deriv = (k, f) => {
    let s = 0.04 * (f - 1);
    k.giorni.forEach((d) => MACRO.forEach((q) => {
      if (!k.v[q]) return;
      const t = Math.max(1, T[d][q]);
      const e = (tot[d][q] + (f - k.f) * k.v[q] - t) / t;
      s += 2 * PESI[q][e > 0 ? 1 : 0] * e * (k.v[q] / t);
    }));
    return s;
  };
  for (let giro = 0; giro < 30; giro++) {
    knobs.forEach((k) => {
      let a = k.lo; let b = k.hi; let f;
      if (deriv(k, a) >= 0) f = a;
      else if (deriv(k, b) <= 0) f = b;
      else { for (let n = 0; n < 30; n++) { const m = (a + b) / 2; if (deriv(k, m) > 0) b = m; else a = m; } f = (a + b) / 2; }
      if (f !== k.f) {
        k.giorni.forEach((d) => MACRO.forEach((q) => { tot[d][q] += (f - k.f) * k.v[q]; }));
        k.f = f;
      }
    });
  }
  // Arrotondamento a pezzi interi e grammi, poi correzione a passi: si toglie o aggiunge un pezzo
  // (o qualche grammo) finché l'arrotondamento non fa più superare i tetti.
  const tg = {};
  dd.forEach((d) => { tg[d] = Object.assign({}, fissi[d]); });
  knobs.forEach((k) => {
    const i = ING[k.x.ing];
    k.passo = i && i.pz ? i.pz : (k.x.base < 30 ? 1 : 5);
    k.min = Math.max(k.passo, Math.ceil((k.lo * k.x.base) / k.passo - 0.5) * k.passo);
    k.max = Math.min(Math.max(k.min, Math.floor((k.hi * k.x.base) / k.passo + 0.5) * k.passo), (i && i.max) || Infinity);
    k.u = nutr(k.x.ing, 1);
    k.g = clamp(arrotonda(k.x.ing, k.x.base * k.f), k.min, Math.max(k.min, k.max));
    k.giorni.forEach((d) => MACRO.forEach((q) => { tg[d][q] += k.g * k.u[q]; }));
  });
  const errore = (d) => MACRO.reduce((s, q) => { const t = Math.max(1, T[d][q]); const e = (tg[d][q] - t) / t; return s + PESI[q][e > 0 ? 1 : 0] * e * e; }, 0);
  const cambia = (k, delta) => k.giorni.forEach((d) => MACRO.forEach((q) => { tg[d][q] += delta * k.u[q]; }));
  for (let giro = 0; giro < 60; giro++) {
    let meglio = false;
    knobs.forEach((k) => {
      [-k.passo, k.passo].forEach((delta) => {
        const nuovoG = k.g + delta; if (nuovoG < k.min || nuovoG > k.max) return;
        const prima = k.giorni.reduce((s, d) => s + errore(d), 0) + 0.02 * Math.pow(k.g / k.x.base - 1, 2);
        cambia(k, delta);
        const dopo = k.giorni.reduce((s, d) => s + errore(d), 0) + 0.02 * Math.pow(nuovoG / k.x.base - 1, 2);
        if (dopo < prima - 1e-9) { k.g = nuovoG; meglio = true; } else cambia(k, -delta);
      });
    });
    if (!meglio) break;
  }
  knobs.forEach((k) => { k.x.g = k.g; });
}
function dosaTutto(nuovo) {
  const p = state.plan; if (!p) return;
  const rid = riduzioni().giorni;
  const gruppi = {};
  p.days.forEach((day, d) => { if (nuovo || !giornoFermo(d)) (gruppi[lunediDi(day.date)] = gruppi[lunediDi(day.date)] || []).push(d); });
  Object.values(gruppi).forEach((dd) => risolvi(dd, rid, nuovo));
}

// ================= Piano =================
function generaPiano(inizio) {
  const s = state.settings; const days = []; const preps = [];
  let colPrima = null;
  for (let d = 0; d < 14; d++) {
    const date = piuGiorni(inizio, d); const wd = dataDa(date).getDay();
    const day = { date, meals: [] };
    const combo = (tipo) => { const c = scegliCombo(tipo, day.meals.filter((m) => m.kind === 'combo').map((m) => m.id).concat(tipo === 'colazione' && colPrima ? [colPrima] : [])); if (c) day.meals.push({ tipo, kind: 'combo', id: c.id, slots: riempiCombo(c) }); return c; };
    const c = combo('colazione'); colPrima = c ? c.id : null;
    if (s.spuntini >= 1) combo('spuntino');
    if (s.pranzoPrep && s.giorniLavoro.includes(wd)) day.meals.push({ tipo: 'pranzo', kind: 'prep', prep: null });
    else day.meals.push({ tipo: 'pranzo', kind: 'ricetta' });
    if (s.spuntini >= 2) combo('spuntino');
    day.meals.push({ tipo: 'cena', kind: 'ricetta' });
    if (s.spuntini >= 3) combo('spuntino');
    days.push(day);
  }
  // Pranzi della settimana: una preparazione per ogni settimana di lavoro, cucinata la domenica prima
  // (o il primo giorno del piano, se la domenica è prima dell'inizio).
  const settimane = {};
  days.forEach((day, d) => day.meals.forEach((m) => { if (m.kind === 'prep') (settimane[lunediDi(day.date)] = settimane[lunediDi(day.date)] || []).push(d); }));
  let prec = null;
  Object.keys(settimane).sort().forEach((lun, n) => {
    const giorni = settimane[lun];
    let cuoci = days.findIndex((x) => x.date === piuGiorni(lun, -1)); if (cuoci < 0) cuoci = 0;
    const sc = scegliRicetta('prep', days[cuoci], offsetDi(cuoci), [], prec ? [prec] : null, null);
    const pid = 'p' + n;
    giorni.forEach((d) => {
      const m = days[d].meals.find((x) => x.kind === 'prep');
      if (sc) m.prep = pid; else { m.kind = 'ricetta'; delete m.prep; }
    });
    if (sc) { preps.push({ pid, id: sc.r.id, slots: sc.slots, giorni, cuoci }); prec = sc.r.id; }
  });
  days.forEach((day, d) => day.meals.forEach((m) => {
    if (m.kind !== 'ricetta') return;
    const sc = scegliRicetta(m.tipo, day, offsetDi(d), days.slice(0, d), null, null);
    if (sc) { m.id = sc.r.id; m.slots = sc.slots; } else { m.kind = 'vuoto'; }
  }));
  state.plan = { v: 2, start: inizio, days, preps };
  state.check = {};
  dosaTutto(true);
  ui.giorno = 0; ui.det = null; ui.prep = null; ui.foglio = null;
  salva();
}
function indiceOggi() {
  if (!state.plan) return 0;
  const i = state.plan.days.findIndex((d) => d.date === oggiIso());
  return i >= 0 ? i : 0;
}

// ================= Lista della spesa =================
function vociPasto(m) {
  if ((m.kind === 'ricetta' || m.kind === 'combo') && m.slots) return Object.values(m.slots).map((s) => [s.ing, s.g]);
  return [];
}
function listaSpesa() {
  const out = { grande: {}, reintegro: {} };
  const p = state.plan; if (!p) return out;
  const aggiungi = (d, id, g) => {
    const i = ING[id]; if (!i) return;
    let quando = 'grande'; let off = d;
    if (d >= 7 && i.d <= d) { quando = 'reintegro'; off = d - 7; }
    const v = out[quando][id] || (out[quando][id] = { id, g: 0, congela: false });
    v.g += g;
    if (i.cong && off >= i.d) v.congela = true;
  };
  p.days.forEach((day, d) => day.meals.forEach((m) => {
    // Uno sgarro non cambia la spesa: gli ingredienti del pasto previsto erano già in lista.
    const mm = m.kind === 'fuori' ? m.prima : m;
    if (mm) vociPasto(mm).forEach(([id, g]) => aggiungi(d, id, g));
  }));
  p.preps.forEach((pr) => Object.values(pr.slots).forEach((x) => aggiungi(pr.cuoci, x.ing, x.g * pr.giorni.length)));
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

// ================= Il perché =================
const NOMI_PASTO = { colazione: 'Colazione', spuntino: 'Spuntino', pranzo: 'Pranzo', cena: 'Cena' };
const NOMI_MACRO = { p: 'Proteine', g: 'Grassi', c: 'Carboidrati' };
const SC_MACRO = { prot: 'p', carbo: 'c', grassi: 'g' };
const DIFF = ['', 'facile', 'media', 'impegnativa'];

function notaDose(x) {
  if (!x.sc || !LIM[x.sc]) return '';
  const f = x.g / x.base; const [lo, hi] = limiti(x);
  if (f >= hi * 0.97 && f > 1.05) return 'porzione massima';
  if (f <= lo * 1.03 && f < 0.95) return 'porzione minima';
  const su = { prot: 'aumentata per arrivare alle proteine', carbo: 'aumentata: c’era spazio nei carboidrati', grassi: 'aumentata: c’era spazio nei grassi' };
  const giu = { prot: 'ridotta: le proteine del giorno erano già alte', carbo: 'ridotta per non superare i carboidrati', grassi: 'ridotta per non superare i grassi' };
  if (f > 1.1) return su[x.sc];
  if (f < 0.9) return giu[x.sc];
  return '';
}
function perchéRicetta(box, tipo, iso) {
  const r = RIC[box.id]; const out = [];
  const slots = Object.values(box.slots);
  const usati = slots.filter((x) => pref(x.ing) === 'si').map((x) => breve(ING[x.ing]));
  if (usati.length) out.push('usa ' + elenco(usati) + ', che hai segnato tra quelli che usi');
  if (tipo === 'prep') out.push('si tiene in frigo e in congelatore e si scalda al microonde');
  else {
    const lim = limiteTempo(iso); const t = tempoDi(r, box.slots);
    out.push(t <= lim ? `${t} minuti, dentro i ${lim} del periodo «${TEMPI[state.settings.tempo].n.toLowerCase()}»` : `${t} minuti: nessuna ricetta stava nei ${lim} del periodo, questa è tra le più veloci`);
  }
  if (r.stag !== 'tutte') out.push(r.stag === 'inverno' ? 'piatto invernale' : 'piatto estivo');
  const evitati = slots.filter((x) => pref(x.ing) === 'evito').map((x) => breve(ING[x.ing]));
  if (evitati.length) out.push('contiene ' + elenco(evitati) + ', che eviti quando puoi: non c’erano alternative migliori');
  return cap(out.join('; ')) + '.';
}
// Note sul giorno: cosa non torna e perché.
function noteGiorno(d) {
  const p = state.plan; const day = p.days[d];
  const rid = riduzioni(); const T = obiettivoGiorno(d, rid.giorni); const t = totGiorno(day);
  const out = [];
  const r = rid.giorni[d];
  if (r.k > 1) out.push(`Obiettivo di oggi ridotto di ${Math.round(r.k)} kcal, tolte da carboidrati e grassi, per recuperare uno sgarro dei giorni scorsi.`);
  const parti = [];
  day.meals.forEach((m) => { const b = contenitore(m); if (b && b.slots) Object.values(b.slots).forEach((x) => { if (x.sc && LIM[x.sc]) parti.push(x); }); });
  const vicino = (q) => t[q] >= T[q] * 0.97;
  if (t.p < T.p * 0.95) {
    const prot = parti.filter((x) => x.sc === 'prot');
    const alMax = prot.length && prot.every((x) => x.g / x.base >= limiti(x)[1] * 0.97);
    let motivo;
    if (!prot.length) motivo = 'i pasti di oggi non hanno parti proteiche da aumentare';
    else if (alMax) motivo = 'le parti proteiche sono già alla porzione massima';
    else if (vicino('g') && vicino('c')) motivo = 'aumentarle ancora farebbe superare grassi e carboidrati';
    else if (vicino('g')) motivo = 'aumentarle ancora farebbe superare i grassi';
    else if (vicino('c')) motivo = 'aumentarle ancora farebbe superare i carboidrati';
    else motivo = 'le porzioni hanno un limite per restare credibili';
    out.push(`Proteine ${Math.round(T.p - t.p)} g sotto: ${motivo}. Per arrivarci servono ingredienti più proteici (segnali con «Sì» in Ingredienti).`);
  }
  ['g', 'c'].forEach((q) => {
    if (t[q] > T[q] * 1.05) out.push(`${NOMI_MACRO[q]} ${Math.round(t[q] - T[q])} g sopra il tetto: vengono dalle parti fisse delle ricette (formaggi, pane, condimenti), che il calcolo non tocca.`);
  });
  const sotto = ['g', 'c'].filter((q) => t[q] < T[q] * 0.9).map((q) => NOMI_MACRO[q].toLowerCase());
  if (sotto.length) out.push(`${cap(elenco(sotto))} sotto l’obiettivo: va bene così, gli altri valori non si alzano per compensare.`);
  return out;
}

// ================= Viste =================
const app = document.getElementById('app');
const foglio = document.getElementById('foglio');
const kcal = (x) => Math.round(x).toLocaleString('it-IT');

function riepilogo(t, T) {
  const k = kcalDi(T);
  const cella = (q) => {
    const v = t[q]; const o = T[q]; const pct = o > 0 ? Math.min(100, (v / o) * 100) : 0;
    const sopra = v > o * 1.05;
    return `<div class="macro${sopra ? ' sopra' : ''}"><span class="etich">${NOMI_MACRO[q]}</span><span class="val"><b>${Math.round(v)}</b> / ${Math.round(o)} g</span><span class="linea"><i style="width:${pct}%"></i></span></div>`;
  };
  return `<section class="riepilogo"><p class="kcal"><b>${kcal(t.k)}</b> kcal <span>su ${kcal(k)}</span></p><div class="macri">${cella('p')}${cella('g')}${cella('c')}</div></section>`;
}
function infoPasto(m) {
  const t = totPasto(m);
  const base = `${kcal(t.k)} kcal · ${Math.round(t.p)} g proteine`;
  if (m.kind === 'ricetta') return `${tempoDi(RIC[m.id], m.slots)} min · ${base}`;
  return base;
}
function nomePasto(m) {
  if (m.kind === 'ricetta') return nomeRicetta(RIC[m.id], m.slots);
  if (m.kind === 'prep') { const b = prepDi(m); return b ? nomeRicetta(RIC[b.id], b.slots) : '—'; }
  if (m.kind === 'combo') return CMB[m.id] ? CMB[m.id].n : '—';
  if (m.kind === 'fuori') return m.items.map((x) => FUO[x.id] ? FUO[x.id].n : '').join(' + ');
  return 'Nessuna ricetta adatta';
}
function vaschetta(m, d) {
  const b = prepDi(m); if (!b) return null;
  const n = b.giorni.indexOf(d) + 1; const gg = traGiorni(state.plan.days[b.cuoci].date, state.plan.days[d].date);
  return { b, n, di: b.giorni.length, frigo: gg <= 3 };
}
function segnoPasto(m, d) {
  if (m.kind === 'prep') { const v = vaschetta(m, d); return v ? `vaschetta ${v.n} di ${v.di}` : ''; }
  if (m.kind === 'fuori') return 'fuori piano';
  if (m.mod) return 'modificata';
  return '';
}

function vistaPiano() {
  const p = state.plan;
  if (!p) {
    return `<section class="vuoto"><h1>Il piano</h1>
      <p>Il piano copre 14 giorni a partire dalla spesa grande: tutti i pasti, con le dosi calcolate sul tuo obiettivo, e la lista della spesa.</p>
      <label class="campo">Giorno della spesa grande<input type="date" id="inizio" value="${oggiIso()}"></label>
      <button class="primario" data-act="crea">Crea il piano</button></section>`;
  }
  const g = clamp(ui.giorno, 0, p.days.length - 1); const day = p.days[g];
  const oggi = oggiIso();
  const cucine = new Set(p.preps.map((x) => x.cuoci));
  const strip = p.days.map((d, i) => {
    const dt = dataDa(d.date); const nota = i === 0 || i === 7 || cucine.has(i);
    return `<button class="giorno${i === g ? ' attivo' : ''}${d.date === oggi ? ' oggi' : ''}${dt.getDay() === 1 && i > 0 ? ' lunedi' : ''}" data-act="giorno" data-i="${i}"><span>${GSETT[dt.getDay()]}</span><b>${dt.getDate()}</b><em>${nota ? '•' : ''}</em></button>`;
  }).join('');
  const eventi = [];
  if (g === 0) eventi.push('Spesa grande');
  if (g === 7) eventi.push('Reintegro dei freschi');
  const pr = p.preps.find((x) => x.cuoci === g);
  const pasti = day.meals.map((m, mi) => {
    const segno = segnoPasto(m, g);
    return `<button class="pasto" data-act="apri" data-m="${mi}">
      <span class="pasto-tipo">${NOMI_PASTO[m.tipo]}</span>
      <span class="pasto-corpo"><span class="pasto-nome">${esc(nomePasto(m))}</span>
      <span class="pasto-info">${m.kind === 'vuoto' ? 'Nessuna ricetta compatibile con le preferenze' : infoPasto(m)}${segno ? ` · <i>${segno}</i>` : ''}</span></span></button>`;
  }).join('');
  const note = noteGiorno(g);
  return `<header class="testa"><h1>${cap(etichettaData(day.date, true))}</h1>
      <p class="sotto">Giorno ${g + 1} di ${p.days.length}${eventi.length ? ' · ' + eventi.join(' · ') : ''}</p></header>
    <nav class="strip">${strip}</nav>
    ${riepilogo(totGiorno(day), obiettivoGiorno(g, riduzioni().giorni))}
    ${note.length ? `<div class="note">${note.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}
    ${pr ? `<button class="cucina" data-act="apriPrep" data-p="${pr.pid}"><span class="pasto-tipo">Oggi</span><span class="pasto-corpo"><span class="pasto-nome">I pranzi della settimana</span><span class="pasto-info">${esc(nomeRicetta(RIC[pr.id], pr.slots))} · ${pr.giorni.length} vaschette</span></span></button>` : ''}
    <div class="pasti">${pasti}</div>`;
}

function righeIngr(box, modificabile) {
  return Object.entries(box.slots).map(([sid, x]) => {
    const i = ING[x.ing]; const nota = notaDose(x);
    return `<li><span class="nome">${esc(i.n)}${nota ? `<small>${nota}</small>` : ''}</span><span class="q">${qta(x.ing, x.g)}</span>${modificabile ? `<button class="link" data-act="cambia" data-slot="${sid}">Cambia</button>` : '<span></span>'}</li>`;
  }).join('');
}
function macroRiga(t) { return `${kcal(t.k)} kcal · proteine ${Math.round(t.p)} g · grassi ${Math.round(t.g)} g · carboidrati ${Math.round(t.c)} g`; }

function vistaDettaglio() {
  const g = ui.giorno; const day = state.plan.days[g]; const m = day.meals[ui.det];
  const t = totPasto(m);
  let corpo = '';
  const msg = ui.msg ? `<p class="avviso">${esc(ui.msg)}</p>` : '';
  const fuoriBtn = '<button data-act="fuori">Ho mangiato altro</button>';
  if (m.kind === 'ricetta') {
    const r = RIC[m.id];
    corpo = `<p class="meta">${tempoDi(r, m.slots)} min · ${DIFF[r.diff]}<br>${macroRiga(t)}</p>${msg}
      <p class="perche"><b>Perché questa ricetta.</b> ${esc(perchéRicetta(m, m.tipo, day.date))}</p>
      <h2>Ingredienti</h2><ul class="ingr">${righeIngr(m, true)}</ul>
      <h2>Preparazione</h2><ol class="passi">${passiDi(r, m.slots).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="azioni"><button data-act="altra">Un’altra ricetta</button>${fuoriBtn}</div>`;
  } else if (m.kind === 'prep') {
    const v = vaschetta(m, g); const b = v.b; const ferma = prepFerma(b);
    const dove = v.frigo ? 'Sta in frigo.' : 'Sta nel congelatore: spostala in frigo la sera prima.';
    corpo = `<p class="meta">Vaschetta ${v.n} di ${v.di}, preparata ${etichettaData(state.plan.days[b.cuoci].date, true)}. ${dove}<br>${macroRiga(t)}</p>${msg}
      <p class="perche"><b>Perché questo piatto.</b> ${esc(perchéRicetta(b, 'prep', day.date))}</p>
      <h2>In una vaschetta</h2><ul class="ingr">${righeIngr(b, !ferma)}</ul>
      ${ferma ? '<p class="meta">È già stata cucinata: le dosi non cambiano più, il calcolo corregge gli altri pasti.</p>' : ''}
      <div class="azioni"><button data-act="apriPrep" data-p="${b.pid}">La preparazione</button>${ferma ? '' : '<button data-act="altra">Un altro piatto</button>'}${fuoriBtn}</div>`;
  } else if (m.kind === 'combo') {
    corpo = `<p class="meta">${macroRiga(t)}</p>${msg}
      <ul class="ingr">${righeIngr(m, false)}</ul>
      <div class="azioni"><button data-act="combo">Un’altra combinazione</button>${fuoriBtn}</div>`;
  } else if (m.kind === 'fuori') {
    const es = riduzioni().esiti[g + ':' + ui.det] || { extra: zero(), rec: 0, giorni: 0 };
    const ex = es.extra.k;
    let rec;
    if (ex <= 0) rec = `Hai mangiato ${kcal(-ex)} kcal in meno del previsto: i giorni seguenti non cambiano.`;
    else if (es.rec >= ex - 1) rec = `${kcal(ex)} kcal in più del previsto. Si recuperano nei ${es.giorni} giorni seguenti, circa ${kcal(es.quota)} kcal al giorno tolte da carboidrati e grassi.`;
    else rec = `${kcal(ex)} kcal in più del previsto. Se ne recuperano ${kcal(es.rec)} nei giorni seguenti, al massimo ${MAX_RIDUZIONE} al giorno; le altre ${kcal(ex - es.rec)} si perdono.`;
    const voci = m.items.map((x) => { const d = FUO[x.id]; return `<li><span class="nome">${esc(d.n)}</span><span class="q">${x.mult > 1 ? 'abbondante' : 'normale'} · ${kcal(d.k * x.mult)} kcal</span><span></span></li>`; }).join('');
    corpo = `<p class="meta">${macroRiga(t)}</p>${msg}
      <p class="perche">${esc(rec)} Al posto di: ${esc(nomePasto(m.prima))}.</p>
      <ul class="ingr">${voci}</ul>
      <div class="azioni"><button data-act="annullaFuori">Annulla, torna al pasto previsto</button></div>`;
  } else {
    corpo = `<p>Nessuna ricetta usa ingredienti compatibili con le tue preferenze per questo pasto.</p><div class="azioni"><button data-act="altra">Riprova</button>${fuoriBtn}</div>`;
  }
  return `<div class="dettaglio"><button class="indietro" data-act="chiudi">‹ ${cap(etichettaData(day.date, true))}</button>
    <span class="pasto-tipo">${NOMI_PASTO[m.tipo]}</span><h1>${esc(nomePasto(m))}</h1>${corpo}</div>`;
}

function vistaPrep() {
  const p = state.plan; const b = p.preps.find((x) => x.pid === ui.prep); const r = RIC[b.id]; const n = b.giorni.length;
  const ferma = prepFerma(b);
  const ingr = Object.values(b.slots).map((x) => `<li><span class="nome">${esc(ING[x.ing].n)}</span><span class="q">${qta(x.ing, x.g * n)}</span><span></span></li>`).join('');
  const cons = b.giorni.map((d) => {
    const gg = traGiorni(p.days[b.cuoci].date, p.days[d].date);
    return `<li><span class="nome">${cap(etichettaData(p.days[d].date, false))}</span><span class="q">${gg <= 3 ? 'frigo' : 'congelatore'}</span><span></span></li>`;
  }).join('');
  return `<div class="dettaglio"><button class="indietro" data-act="chiudiPrep">‹ Indietro</button>
    <span class="pasto-tipo">Pranzi della settimana</span><h1>${esc(nomeRicetta(r, b.slots))}</h1>
    <p class="meta">Da cucinare ${etichettaData(p.days[b.cuoci].date, true)} · ${n} vaschette uguali${ferma ? ' · già cucinata' : ''}</p>
    <p class="perche">Pasta, cereali e carne in frigo si tengono bene 3-4 giorni: le vaschette dei giorni dopo vanno nel congelatore, e la sera prima si spostano in frigo.</p>
    <h2>Ingredienti per ${n} vaschette</h2><ul class="ingr">${ingr}</ul>
    <h2>Preparazione</h2><ol class="passi">${passiDi(r, b.slots).map((x) => `<li>${esc(x)}</li>`).join('')}<li>Dividi in ${n} vaschette uguali e chiudile quando sono tiepide.</li></ol>
    <h2>Dove va ogni vaschetta</h2><ul class="ingr">${cons}</ul></div>`;
}

function vistaSpesa() {
  const p = state.plan;
  if (!p) return '<header class="testa"><h1>Spesa</h1></header><p class="meta">La lista si crea insieme al piano.</p>';
  const gruppi = gruppiSpesa(ui.spesa);
  const quando = ui.spesa === 'grande' ? p.days[0].date : p.days[7].date;
  const html = gruppi.map((gr) => `<h2>${gr.rep}</h2><ul class="spesa">${gr.voci.map((v) => {
    const k = ui.spesa + ':' + v.id; const ok = state.check[k];
    return `<li class="${ok ? 'preso' : ''}" data-act="spunta" data-k="${k}"><span class="box"></span><span class="nome">${esc(ING[v.id].n)}${v.congela ? ' <i>da congelare</i>' : ''}</span><span class="q">${qtaSpesa(v)}</span></li>`;
  }).join('')}</ul>`).join('');
  return `<header class="testa"><h1>Spesa</h1><p class="sotto">${cap(etichettaData(quando, true))}</p></header>
    <div class="seg"><button class="${ui.spesa === 'grande' ? 'attivo' : ''}" data-act="spesa" data-v="grande">Spesa grande</button><button class="${ui.spesa === 'reintegro' ? 'attivo' : ''}" data-act="spesa" data-v="reintegro">Reintegro</button></div>
    <p class="meta">${ui.spesa === 'grande' ? 'Tutto quello che dura, più i freschi della prima settimana e i pranzi da preparare.' : 'I freschi della seconda settimana.'}</p>
    ${html || '<p>Niente da comprare.</p>'}
    <div class="azioni"><button data-act="copia">Copia la lista</button></div>`;
}

const PREF_OPZ = [['si', 'Sì'], ['evito', 'Evito'], ['no', 'No']];
function righeIngredienti() {
  const q = ui.cerca.trim().toLowerCase();
  return Object.keys(FAMIGLIE).map((f) => {
    const voci = Object.values(ING).filter((i) => i.f === f && (!q || i.n.toLowerCase().includes(q)));
    if (!voci.length) return '';
    return `<h2>${FAMIGLIE[f].n}</h2><ul class="pref">${voci.map((i) => {
      const p = pref(i.id);
      return `<li class="${p}"><span class="nome">${esc(i.n)}</span><span class="scelta">${PREF_OPZ.map(([v, t]) => `<button class="${p === v ? 'su' : ''}" data-act="pref" data-id="${i.id}" data-v="${v}">${t}</button>`).join('')}</span></li>`;
    }).join('')}</ul>`;
  }).join('');
}
function vistaIngredienti() {
  const n = Object.values(state.settings.pref);
  const conta = (v) => n.filter((x) => x === v).length;
  const inizio = !state.plan;
  return `<header class="testa"><h1>Ingredienti</h1><p class="sotto">${conta('si')} sì · ${conta('evito')} da evitare · ${conta('no')} no</p></header>
    <p class="meta"><b>Sì</b>: lo uso, proponilo spesso. <b>Evito</b>: va bene, ma proponilo solo se serve. <b>No</b>: non proporlo mai. Senza scelta resta neutro. Tocca di nuovo per togliere la scelta.</p>
    <input type="search" id="cerca" placeholder="Cerca un ingrediente" value="${esc(ui.cerca)}">
    <div id="lista">${righeIngredienti()}</div>
    ${inizio ? `<h2>Il piano</h2><label class="campo">Giorno della spesa grande<input type="date" id="inizio" value="${oggiIso()}"></label><div class="azioni"><button class="primario" data-act="crea">Crea il piano</button></div>`
      : `<div class="azioni"><button data-act="rigenera">${ui.conferma === 'rigenera' ? 'Conferma: il piano attuale verrà sostituito' : 'Rifai il piano con queste preferenze'}</button></div>`}`;
}

function campoNum(path, val, etich, unita) {
  return `<label class="campo riga">${etich}<span><input type="number" inputmode="numeric" data-set="${path}" value="${val}">${unita || ''}</span></label>`;
}
function vistaObiettivo() {
  const s = state.settings; const o = s.obiettivo; const inizio = !s.impostato;
  const giorni = [1, 2, 3, 4, 5, 6, 0].map((d) => `<label class="chip${s.giorniLavoro.includes(d) ? ' su' : ''}"><input type="checkbox" data-giorno="${d}" ${s.giorniLavoro.includes(d) ? 'checked' : ''}>${GSETT[d]}</label>`).join('');
  const tempi = Object.entries(TEMPI).map(([k, t]) => `<button class="opzione${s.tempo === k ? ' su' : ''}" data-act="tempo" data-v="${k}"><b>${t.n}</b><span>${t.d}</span></button>`).join('');
  const spu = [0, 1, 2, 3].map((n) => `<button class="${s.spuntini === n ? 'attivo' : ''}" data-act="spuntini" data-v="${n}">${n}</button>`).join('');
  return `<header class="testa"><h1>Obiettivo</h1>${inizio ? '<p class="sotto">Si parte da qui. Poi gli ingredienti, poi il piano.</p>' : ''}</header>
    <h2>Ogni giorno</h2>
    ${campoNum('obiettivo.p', o.p, 'Proteine', ' g')}${campoNum('obiettivo.g', o.g, 'Grassi', ' g')}${campoNum('obiettivo.c', o.c, 'Carboidrati', ' g')}
    <p class="meta" id="kcalObj">Calorie: <b>${kcal(kcalDi(o))} kcal</b>, cioè 4 × proteine + 4 × carboidrati + 9 × grassi. Ogni valore è un tetto: se uno non si raggiunge resta sotto, gli altri non si alzano per compensare.</p>
    <h2>Il tempo che hai in questo periodo</h2>
    <div class="opzioni">${tempi}</div>
    <h2>Pranzo nei giorni di lavoro</h2>
    <label class="spunta"><input type="checkbox" data-set="pranzoPrep" ${s.pranzoPrep ? 'checked' : ''}>Lo preparo la domenica per tutta la settimana</label>
    <div class="chips">${giorni}</div>
    <h2>Spuntini al giorno</h2>
    <div class="seg quattro">${spu}</div>
    <h2>Conservazione</h2>
    <label class="spunta"><input type="checkbox" data-set="congela" ${s.congela ? 'checked' : ''}>Congelo carne e pesce freschi se non li uso subito</label>
    ${inizio ? '<div class="azioni"><button class="primario" data-act="avanti">Avanti: gli ingredienti</button></div>' : `
    ${state.plan ? '<p class="meta">Tempo, pranzi e spuntini valgono dal prossimo piano.</p>' : ''}
    <h2>Nuovo piano</h2>
    <label class="campo">Giorno della spesa grande<input type="date" id="inizio" value="${oggiIso()}"></label>
    <div class="azioni"><button class="primario" data-act="crea">${state.plan && ui.conferma === 'crea' ? 'Conferma: il piano attuale verrà sostituito' : 'Crea un nuovo piano di 14 giorni'}</button></div>
    <h2>Copia di sicurezza</h2>
    <p class="meta">I dati stanno solo su questo telefono. Esporta ogni tanto un file da tenere da parte.</p>
    <div class="azioni"><button data-act="esporta">Esporta</button><label class="bottone">Importa<input type="file" id="importa" accept=".json,application/json" hidden></label></div>`}`;
}

function righeFuori() {
  const q = ui.cerca.trim().toLowerCase();
  const riga = (d) => `<li data-act="fuoriAggiungi" data-id="${d.id}"><span>${esc(d.n)}${d.d ? `<small>${esc(d.d)}</small>` : ''}</span><span class="q">${kcal(d.k)} kcal</span></li>`;
  if (q) {
    const v = FUORI.filter((d) => d.n.toLowerCase().includes(q));
    return v.length ? v.map(riga).join('') : '<li class="vuota">Non c’è: scegli una delle voci generiche qui sopra.</li>';
  }
  return FUORI_CAT.map((c) => `<li class="cat">${c}</li>` + FUORI.filter((d) => d.cat === c).map(riga).join('')).join('');
}
function vistaFoglio() {
  const f = ui.foglio; const day = state.plan.days[ui.giorno]; const m = day.meals[ui.det];
  const testa = (t) => `<div class="foglio-testa"><h2>${t}</h2><button class="link" data-act="chiudiFoglio">Chiudi</button></div>`;
  if (f.tipo === 'combo') {
    const voci = comboAmmesse(m.tipo).map((c) => { const t = c.items.reduce((s, [id, g]) => somma(s, nutr(id, g)), zero());
      return `<li data-act="scegliCombo" data-id="${c.id}" class="${c.id === m.id ? 'attuale' : ''}"><span>${esc(c.n)}</span><span class="q">${kcal(t.k)} kcal · ${Math.round(t.p)} g prot.</span></li>`; }).join('');
    return `${testa('Un’altra combinazione')}<p class="meta">Le dosi si ricalcolano sul giorno.</p><ul class="scelte">${voci}</ul>`;
  }
  if (f.tipo === 'fuori') {
    const sel = ui.sel.map((x, i) => `<li><span>${esc(FUO[x.id].n)}</span><span class="scelta"><button class="${x.mult === 1 ? 'su' : ''}" data-act="fuoriMult" data-i="${i}" data-v="1">normale</button><button class="${x.mult > 1 ? 'su' : ''}" data-act="fuoriMult" data-i="${i}" data-v="1.3">abbondante</button><button data-act="fuoriTogli" data-i="${i}">×</button></span></li>`).join('');
    const tot = totFuori(ui.sel);
    return `${testa('Cosa hai mangiato?')}
      <p class="meta">Al posto di: ${esc(nomePasto(m))}. Le quantità sono quelle di una porzione da ristorante: non serve pesare niente.</p>
      ${sel ? `<ul class="scelte scelti">${sel}</ul><div class="azioni"><button class="primario" data-act="fuoriConferma">Conferma · ${kcal(tot.k)} kcal</button></div>` : ''}
      <input type="search" id="cercaFuori" placeholder="Cerca un piatto: tagliata, carbonara, sushi…" value="${esc(ui.cerca)}">
      <h3>Non lo trovi? Scegli una voce generica</h3>
      <ul class="scelte">${FUORI_GENERICI.map((d) => `<li data-act="fuoriAggiungi" data-id="${d.id}"><span>${esc(d.n)}<small>${esc(d.d)}</small></span><span class="q">${kcal(d.k)} kcal</span></li>`).join('')}</ul>
      <h3>Tutti i piatti</h3>
      <ul class="scelte" id="fuoriLista">${righeFuori()}</ul>`;
  }
  const box = contenitore(m); const r = RIC[box.id]; const s = r.slot.find((x) => x.id === f.slot); const att = box.slots[s.id];
  if (f.tipo === 'sub') {
    const cand = candidati(r, s).filter((i) => i.id !== att.ing && pref(i.id) !== 'no')
      .sort((a, b) => pesoPref(b.id) - pesoPref(a.id) || a.n.localeCompare(b.n));
    const voci = cand.map((i) => `<li data-act="sostituisci" data-id="${i.id}"><span>${esc(i.n)}${pref(i.id) === 'si' ? '<small>lo usi</small>' : pref(i.id) === 'evito' ? '<small>lo eviti quando puoi</small>' : ''}</span><span class="q">${qta(i.id, arrotonda(i.id, converti(att.ing, i.id, att.g, s.r)))}</span></li>`).join('');
    return `${testa('Al posto di: ' + esc(ING[att.ing].n))}
      <p class="meta">Sostituzioni previste per questa ricetta (${REGOLA_TESTO[s.r]}). L’app riscrive preparazione e cottura e ricalcola le dosi di tutto il giorno${m.kind === 'prep' ? ' e della settimana' : ''}.</p>
      <ul class="scelte">${voci || '<li>Nessuna alternativa compatibile.</li>'}</ul>
      <h3>Un altro ingrediente</h3>
      <input type="search" id="cercaAltro" placeholder="Cerca tra tutti gli ingredienti" value="${esc(ui.cerca)}">
      <ul class="scelte" id="altri">${righeAltri(r, s)}</ul>`;
  }
  if (f.tipo === 'altro') {
    const i = ING[f.ing]; const tipo = m.kind === 'prep' ? 'prep' : m.tipo;
    const opz = RICETTE.filter((x) => x.pasti.includes(tipo) && x.slot.some((sl) => compatibile(x, sl, i)));
    const voci = opz.map((x) => `<li data-act="usaRicetta" data-id="${x.id}"><span>${esc(nomeRicetta(x, { [x.slot.find((sl) => compatibile(x, sl, i)).id]: { ing: i.id } }))}</span></li>`).join('');
    return `${testa(esc(i.n))}
      <p class="avviso">Non è una sostituzione prevista per «${esc(nomeRicetta(r, box.slots))}»: non la riscrivo a caso. Queste ricette usano ${esc(art(i))}:</p>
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
  if (ui.tab === 'piano') app.innerHTML = state.plan && ui.prep ? vistaPrep() : (state.plan && ui.det != null) ? vistaDettaglio() : vistaPiano();
  else if (ui.tab === 'spesa') app.innerHTML = vistaSpesa();
  else if (ui.tab === 'ingredienti') app.innerHTML = vistaIngredienti();
  else app.innerHTML = vistaObiettivo();
  if (ui.foglio && state.plan && ui.det != null) { foglio.innerHTML = vistaFoglio(); foglio.classList.remove('nascosto'); }
  else { foglio.innerHTML = ''; foglio.classList.add('nascosto'); }
}

// ================= Azioni =================
function pastoCorrente() { return state.plan.days[ui.giorno].meals[ui.det]; }
function ricalcola() { dosaTutto(false); salva(); }
const AZ = {
  tab: (el) => { ui.tab = el.dataset.tab; ui.det = null; ui.prep = null; ui.foglio = null; ui.conferma = ''; ui.msg = ''; window.scrollTo(0, 0); },
  giorno: (el) => { ui.giorno = Number(el.dataset.i); },
  apri: (el) => { ui.det = Number(el.dataset.m); ui.msg = ''; window.scrollTo(0, 0); },
  chiudi: () => { ui.det = null; ui.msg = ''; },
  apriPrep: (el) => { ui.prep = el.dataset.p; window.scrollTo(0, 0); },
  chiudiPrep: () => { ui.prep = null; },
  chiudiFoglio: () => { ui.foglio = null; ui.cerca = ''; },
  avanti: () => { state.settings.impostato = true; salva(); ui.tab = 'ingredienti'; window.scrollTo(0, 0); },
  crea: () => {
    if (state.plan && ui.conferma !== 'crea') { ui.conferma = 'crea'; return; }
    const v = document.getElementById('inizio'); state.settings.impostato = true;
    generaPiano(v && v.value ? v.value : oggiIso());
    ui.conferma = ''; ui.tab = 'piano'; ui.giorno = indiceOggi(); window.scrollTo(0, 0);
  },
  rigenera: () => {
    if (ui.conferma !== 'rigenera') { ui.conferma = 'rigenera'; return; }
    generaPiano(state.plan.start); ui.conferma = ''; ui.tab = 'piano'; ui.giorno = indiceOggi();
  },
  cambia: (el) => { ui.foglio = { tipo: 'sub', slot: el.dataset.slot }; ui.cerca = ''; },
  sostituisci: (el) => {
    const m = pastoCorrente(); const box = contenitore(m); const r = RIC[box.id]; const s = r.slot.find((x) => x.id === ui.foglio.slot);
    const x = box.slots[s.id]; const prima = ING[x.ing]; const dopo = ING[el.dataset.id];
    x.base = converti(prima.id, dopo.id, x.base, s.r);
    x.g = arrotonda(dopo.id, converti(prima.id, dopo.id, x.g, s.r));
    x.ing = dopo.id; m.mod = true;
    ricalcola();
    ui.msg = `${prima.n} → ${dopo.n}: ${REGOLA_TESTO[s.r]}. Ricetta, dosi del giorno e lista della spesa aggiornate.`;
    ui.foglio = null; ui.cerca = '';
  },
  altroIng: (el) => { ui.foglio = { tipo: 'altro', slot: ui.foglio.slot, ing: el.dataset.id }; },
  usaRicetta: (el) => {
    const m = pastoCorrente(); const box = contenitore(m); const r = RIC[el.dataset.id]; const ing = ING[ui.foglio.ing];
    const sl = r.slot.find((s) => compatibile(r, s, ing));
    const slots = riempi(r, offsetDi(ui.giorno), { [sl.id]: ing.id });
    if (!slots) { ui.msg = 'Per questa ricetta mancano altri ingredienti compatibili con le tue preferenze.'; ui.foglio = null; return; }
    box.id = r.id; box.slots = slots;
    if (m.kind !== 'prep') { m.kind = 'ricetta'; m.mod = true; }
    ricalcola();
    ui.msg = `Ricetta cambiata per usare ${art(ing)}.`; ui.foglio = null; ui.cerca = '';
  },
  altra: () => {
    const p = state.plan; const day = p.days[ui.giorno]; const m = pastoCorrente();
    if (m.kind === 'prep') {
      const b = prepDi(m);
      const sc = scegliRicetta('prep', p.days[b.cuoci], offsetDi(b.cuoci), [], [b.id], null);
      if (!sc) { ui.msg = 'Non ho trovato altri piatti da preparare con i tuoi ingredienti.'; return; }
      b.id = sc.r.id; b.slots = sc.slots; ricalcola(); ui.msg = ''; return;
    }
    const giorniPrima = p.days.slice(Math.max(0, ui.giorno - 4), ui.giorno);
    const finto = { date: day.date, meals: day.meals.filter((x, i) => i !== ui.det) };
    const sc = scegliRicetta(m.tipo, finto, offsetDi(ui.giorno), giorniPrima, m.id ? [m.id] : null, null);
    if (!sc) { ui.msg = 'Non ho trovato altre ricette adatte.'; return; }
    m.kind = 'ricetta'; m.id = sc.r.id; m.slots = sc.slots; m.mod = false;
    ricalcola(); ui.msg = '';
  },
  combo: () => { ui.foglio = { tipo: 'combo' }; },
  scegliCombo: (el) => { const m = pastoCorrente(); m.id = el.dataset.id; m.slots = riempiCombo(CMB[m.id]); ui.foglio = null; ricalcola(); },
  fuori: () => { ui.foglio = { tipo: 'fuori' }; ui.sel = []; ui.cerca = ''; },
  fuoriAggiungi: (el) => { ui.sel.push({ id: el.dataset.id, mult: 1 }); ui.cerca = ''; foglio.scrollTop = 0; },
  fuoriMult: (el) => { ui.sel[Number(el.dataset.i)].mult = Number(el.dataset.v); },
  fuoriTogli: (el) => { ui.sel.splice(Number(el.dataset.i), 1); },
  fuoriConferma: () => {
    if (!ui.sel.length) return;
    const day = state.plan.days[ui.giorno]; const m = pastoCorrente();
    const prima = clone(m); const previsto = totPasto(m);
    day.meals[ui.det] = { tipo: m.tipo, kind: 'fuori', items: ui.sel.slice(), previsto, prima };
    ui.sel = []; ui.foglio = null; ui.cerca = '';
    ricalcola();
    ui.msg = 'Segnato. I giorni seguenti sono stati ricalcolati.';
  },
  annullaFuori: () => {
    const day = state.plan.days[ui.giorno]; const m = pastoCorrente();
    day.meals[ui.det] = m.prima; ricalcola(); ui.msg = 'Tornato al pasto previsto.';
  },
  tempo: (el) => { state.settings.tempo = el.dataset.v; salva(); },
  spuntini: (el) => { state.settings.spuntini = Number(el.dataset.v); salva(); },
  spesa: (el) => { ui.spesa = el.dataset.v; },
  spunta: (el) => { const k = el.dataset.k; if (state.check[k]) delete state.check[k]; else state.check[k] = true; salva(); },
  copia: () => {
    const testo = gruppiSpesa(ui.spesa).map((g) => g.rep.toUpperCase() + '\n' + g.voci.filter((v) => !state.check[ui.spesa + ':' + v.id]).map((v) => '- ' + ING[v.id].n + ' (' + qtaSpesa(v) + ')').join('\n')).join('\n\n');
    if (navigator.clipboard) navigator.clipboard.writeText(testo).then(() => toast('Lista copiata'), () => toast('Copia non riuscita'));
    else toast('Copia non disponibile');
  },
  pref: (el) => {
    const id = el.dataset.id; const v = el.dataset.v;
    if (pref(id) === v) delete state.settings.pref[id]; else state.settings.pref[id] = v;
    salva();
  },
  esporta: () => {
    const dati = JSON.stringify({ tipo: 'piano-alimentare', versione: 2, esportato: new Date().toISOString(), settings: state.settings, plan: state.plan, check: state.check, custom: state.custom }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([dati], { type: 'application/json' }));
    a.download = 'piano-alimentare-' + oggiIso() + '.json';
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
  const y = window.scrollY; const fy = foglio.scrollTop;
  f(el); disegna();
  if (el.dataset.act === 'pref' || el.dataset.act === 'spunta') window.scrollTo(0, y);
  if (/^fuori(Mult|Togli)$/.test(el.dataset.act)) foglio.scrollTop = fy;
});

document.addEventListener('change', (e) => {
  const el = e.target; const s = state.settings;
  if (el.id === 'importa' && el.files[0]) {
    el.files[0].text().then((t) => {
      try {
        const d = JSON.parse(t); if (!d.settings) throw new Error('formato');
        const nuovo = sistema({ settings: d.settings, plan: d.plan || state.plan, check: d.plan ? (d.check || {}) : state.check, custom: d.custom || state.custom });
        nuovo.settings.impostato = true;
        state = nuovo; indicizza(); salva(); toast('Importato'); disegna();
      } catch (err) { toast('File non valido'); }
    });
    return;
  }
  if (el.dataset.giorno) {
    const d = Number(el.dataset.giorno); const g = s.giorniLavoro.filter((x) => x !== d);
    if (el.checked) g.push(d); s.giorniLavoro = g; salva(); disegna(); return;
  }
  if (el.dataset.set) {
    const parti = el.dataset.set.split('.'); let obj = s;
    while (parti.length > 1) obj = obj[parti.shift()];
    const k = parti[0];
    if (el.type === 'checkbox') obj[k] = el.checked;
    else if (el.type === 'number') { const n = Number(el.value); if (isFinite(n) && n > 0) obj[k] = n; }
    else obj[k] = el.value;
    if (/^obiettivo\./.test(el.dataset.set)) {
      if (state.plan) dosaTutto(false);
      const p = document.getElementById('kcalObj'); if (p) p.querySelector('b').textContent = kcal(kcalDi(s.obiettivo)) + ' kcal';
    }
    salva();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'cerca') { ui.cerca = e.target.value; document.getElementById('lista').innerHTML = righeIngredienti(); }
  if (e.target.id === 'cercaFuori') { ui.cerca = e.target.value; document.getElementById('fuoriLista').innerHTML = righeFuori(); }
  if (e.target.id === 'cercaAltro') {
    ui.cerca = e.target.value; const m = pastoCorrente(); const box = contenitore(m); const r = RIC[box.id];
    document.getElementById('altri').innerHTML = righeAltri(r, r.slot.find((x) => x.id === ui.foglio.slot));
  }
});

ui.giorno = indiceOggi();
if (!state.settings.impostato && !state.plan) ui.tab = 'obiettivo';
disegna();
