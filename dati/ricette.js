// Ricette a schema. Ogni "posto" (slot) accetta gli ingredienti delle famiglie indicate (f),
// eventualmente solo quelli elencati in ok. def è l'ingrediente di partenza, g i suoi grammi.
// r = regola di sostituzione: peso (stesso peso), proteine, carbo, kcal (stessa quantità di quel valore).
// sc = la parte regolabile per avvicinarsi all'obiettivo: prot, carbo o grassi; senza sc la dose resta fissa.
// Nei passaggi: {slot} = ingrediente con articolo; {slot.prep}, {slot.note}, {slot.padella|forno|lessare|piastra}
// prendono il testo dalla scheda dell'ingrediente. Un passaggio con un testo mancante viene saltato;
// un ingrediente che non ha un metodo di cottura richiesto non viene proposto per quel posto.
// Anche il nome n può contenere {slot}: diventa il nome breve dell'ingrediente scelto.
// pasti: cena, pranzo (pranzo cucinato al momento), prep (pranzo dei giorni di lavoro, preparato per la settimana:
// solo piatti che stanno bene in frigo e congelatore e si scaldano al microonde; le dosi sono per una vaschetta).
// stag: tutte, inverno, estate. diff: 1 facile, 2 media, 3 impegnativa.
// base: minuti di lavoro fissi; al tempo si aggiungono preparazioni e la cottura più lunga. rara: al massimo una volta a settimana.

const OLIO = (g) => ({ id: 'olio', f: ['grassi'], ok: ['olio'], def: 'olio', g: g, r: 'kcal', sc: 'grassi' });
const PANE = (g, def) => ({ id: 'pane', f: ['pane'], def: def || 'pane', g: g, r: 'carbo', sc: 'carbo' });

window.RICETTE = [
  { id: 'pasta_verdure_ricotta', n: 'Pasta con {verdura} e {prot}', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pasta', f: ['pasta'], def: 'pasta', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 200, r: 'peso' },
      { id: 'prot', f: ['latticini'], def: 'ricotta', g: 80, r: 'proteine', sc: 'prot' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 10, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      "Metti a bollire l'acqua per {pasta}.",
      '{verdura.prep}',
      'Scalda {olio} in padella e cuoci {verdura}: {verdura.padella}.',
      '{verdura.note}',
      '{prot.prep}',
      'Cuoci {pasta} {pasta.lessare}.',
      "Scola tenendo da parte un mestolo d'acqua di cottura.",
      "A fuoco spento unisci nella padella {pasta}, {prot} e un goccio d'acqua di cottura, e mescola.",
      'Completa con {grana}.'
    ] },

  { id: 'pollo_verdure', n: '{carne} in padella con {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'carne', f: ['carne'], def: 'pollo_petto', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'peperoni', g: 200, r: 'peso' },
      OLIO(10), PANE(60)
    ],
    passi: [
      '{carne.prep}',
      '{verdura.prep}',
      "Scalda un filo d'olio in padella e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      "In un'altra padella, con il resto dell'olio, cuoci {carne}: {carne.padella}.",
      'Sala, pepa e servi con {verdura} e {pane}.'
    ] },

  { id: 'merluzzo_patate', n: '{pesce} al forno con {patate}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pesce', f: ['pesce'], def: 'merluzzo_surg', g: 200, r: 'proteine', sc: 'prot' },
      { id: 'patate', f: ['patate'], def: 'patate', g: 250, r: 'carbo', sc: 'carbo' },
      OLIO(10)
    ],
    passi: [
      'Accendi il forno a 200 °C.',
      '{patate.prep}',
      "Condisci {patate} con metà dell'olio, sale e rosmarino e cuoci in teglia: {patate.forno}.",
      '{patate.note}',
      '{pesce.prep}',
      "Quando mancano circa 25 minuti alla fine, aggiungi {pesce} nella teglia con il resto dell'olio: {pesce.forno}.",
      '{pesce.note}'
    ] },

  { id: 'frittata_verdure', n: 'Frittata con {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 2, base: 12,
    slot: [
      { id: 'uova', f: ['uova'], def: 'uova', g: 165, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 150, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 15, r: 'peso' },
      OLIO(5), PANE(50)
    ],
    passi: [
      '{verdura.prep}',
      "Scalda l'olio in una padella antiaderente e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Sbatti {uova} con {grana}, sale e pepe.',
      'Versa il composto sulle verdure, copri e cuoci 6-8 minuti a fuoco basso; girala aiutandoti con un piatto e cuoci altri 2 minuti.',
      'Servi con {pane}.'
    ] },

  { id: 'uova_spinaci', n: 'Uova strapazzate con {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'uova', f: ['uova'], def: 'uova', g: 165, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'spinaci_surg', g: 200, r: 'peso' },
      OLIO(5), PANE(60, 'pane_integrale')
    ],
    passi: [
      '{verdura.prep}',
      "Scalda l'olio in padella e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Sbatti {uova} con sale e pepe, versa nella padella e mescola a fuoco basso per 3-4 minuti, finché si rapprendono.',
      'Servi con {pane}.'
    ] },

  { id: 'insalatona_tonno', n: 'Insalatona con {prot}', pasti: ['cena', 'pranzo'], stag: 'estate', diff: 1, base: 5,
    slot: [
      { id: 'insalata', f: ['insalata'], def: 'insalata_busta', g: 100, r: 'peso' },
      { id: 'crudo', f: ['insalata'], def: 'cetrioli', g: 100, r: 'peso' },
      { id: 'prot', f: ['pronta', 'latticini'], def: 'tonno', g: 120, r: 'proteine', sc: 'prot' },
      OLIO(10), PANE(60)
    ],
    passi: [
      '{insalata.prep}',
      '{crudo.prep}',
      '{prot.prep}',
      'In una ciotola unisci {insalata}, {crudo} e {prot}.',
      "Condisci con l'olio, sale e un po' di aceto o limone.",
      'Servi con {pane}.'
    ] },

  { id: 'insalata_pollo', n: 'Insalata con {carne} alla piastra', pasti: ['cena', 'pranzo'], stag: 'estate', diff: 1, base: 5,
    slot: [
      { id: 'carne', f: ['carne'], def: 'pollo_petto', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'insalata', f: ['insalata'], def: 'lattuga', g: 80, r: 'peso' },
      { id: 'crudo', f: ['insalata'], def: 'finocchi', g: 100, r: 'peso' },
      OLIO(10), PANE(60)
    ],
    passi: [
      '{carne.prep}',
      'Cuoci {carne} su una piastra o in una padella ben calda: {carne.piastra}.',
      '{insalata.prep}',
      '{crudo.prep}',
      'Unisci {insalata}, {crudo} e {carne} a striscioline.',
      "Condisci con l'olio, sale e limone e servi con {pane}."
    ] },

  { id: 'riso_saltato', n: '{cereale} saltato con {verdura} e uova', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 2, base: 5,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'riso_basmati', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'verdura', f: ['verdura'], def: 'misto_verdure_surg', g: 200, r: 'peso' },
      { id: 'uova', f: ['uova'], def: 'uova', g: 110, r: 'proteine', sc: 'prot' },
      OLIO(10)
    ],
    passi: [
      'Cuoci {cereale} {cereale.lessare}.',
      '{verdura.prep}',
      "Scalda l'olio in una padella larga e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Sposta le verdure ai lati, versa {uova} al centro e strapazza per 2 minuti.',
      'Aggiungi {cereale}, salta tutto per 2 minuti e aggiusta di sale o salsa di soia.'
    ] },

  { id: 'vellutata_fiocchi', n: 'Vellutata con {prot} e crostini', pasti: ['cena'], stag: 'inverno', diff: 1, base: 3,
    slot: [
      { id: 'vell', f: ['vellutata'], def: 'vellutata_zucca', g: 300, r: 'peso' },
      { id: 'prot', f: ['latticini'], def: 'fiocchi_latte', g: 150, r: 'proteine', sc: 'prot' },
      PANE(60, 'pane_integrale'), OLIO(5)
    ],
    passi: [
      'Scalda {vell}: {vell.padella}.',
      'Taglia {pane} a cubetti e tostalo in padella per 3 minuti.',
      "Versa la vellutata nel piatto, aggiungi {prot}, i crostini e un filo d'olio a crudo."
    ] },

  { id: 'pasta_ragu', n: 'Pasta con {sugo} e {verdura}', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pasta', f: ['pasta'], def: 'pasta', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'sugo', f: ['sugo'], def: 'ragu', g: 90, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 10, r: 'peso' },
      { id: 'verdura', f: ['verdura'], def: 'broccoli_surg', g: 200, r: 'peso' },
      OLIO(5)
    ],
    passi: [
      "Metti a bollire l'acqua per {pasta}.",
      '{verdura.prep}',
      "Cuoci {verdura} in padella con l'olio: {verdura.padella}.",
      '{verdura.note}',
      'Scalda {sugo}: {sugo.padella}.',
      'Cuoci {pasta} {pasta.lessare}.',
      'Scola e condisci con {sugo} e {grana}; servi con {verdura} come contorno.'
    ] },

  { id: 'burger_patate', n: '{carne} con {patate} al forno', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'carne', f: ['carne'], def: 'burger', g: 200, r: 'proteine', sc: 'prot' },
      { id: 'patate', f: ['patate'], def: 'patate', g: 250, r: 'carbo', sc: 'carbo' },
      { id: 'insalata', f: ['insalata'], def: 'insalata_busta', g: 80, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Accendi il forno a 200 °C.',
      '{patate.prep}',
      "Condisci {patate} con l'olio, sale e rosmarino e cuoci in teglia: {patate.forno}.",
      '{patate.note}',
      'Negli ultimi minuti cuoci {carne} su una piastra: {carne.piastra}.',
      '{insalata.prep}',
      'Servi con {insalata}.'
    ] },

  { id: 'riso_gamberi', n: '{cereale} con {pesce} e {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 2, base: 5,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'riso', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'pesce', f: ['pesce'], def: 'gamberi_surg', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 200, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'aglio', g: 5, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Cuoci {cereale} {cereale.lessare}.',
      '{pesce.prep}',
      '{verdura.prep}',
      '{aroma.prep}',
      "Scalda l'olio con {aroma} in padella e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Aggiungi {pesce}: {pesce.padella}.',
      '{pesce.note}',
      'Unisci {cereale}, mescola e servi.'
    ] },

  { id: 'salmone_forno', n: '{pesce} al forno con {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pesce', f: ['pesce'], def: 'salmone', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 200, r: 'peso' },
      OLIO(10), PANE(50)
    ],
    passi: [
      'Accendi il forno a 200 °C.',
      '{verdura.prep}',
      "Metti {verdura} in teglia con l'olio e il sale e cuoci: {verdura.forno}.",
      '{verdura.note}',
      '{pesce.prep}',
      'Aggiungi {pesce} nella teglia: {pesce.forno}.',
      '{pesce.note}',
      'Servi con {pane}.'
    ] },

  { id: 'piadina_tacchino', n: '{pane} con {prot}, {form} e {insalata}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pane', f: ['pane'], ok: ['piadina', 'tortilla'], def: 'piadina', g: 100, r: 'carbo', sc: 'carbo' },
      { id: 'prot', f: ['pronta'], def: 'tacchino_aff', g: 80, r: 'proteine', sc: 'prot' },
      { id: 'form', f: ['latticini'], ok: ['mozzarella_light', 'mozzarella', 'ricotta', 'feta'], def: 'mozzarella_light', g: 60, r: 'peso' },
      { id: 'insalata', f: ['insalata'], def: 'rucola', g: 40, r: 'peso' }
    ],
    passi: [
      'Scalda {pane} in padella, 1 minuto per lato.',
      '{prot.prep}',
      '{form.prep}',
      '{insalata.prep}',
      'Farcisci con {prot}, {form} e {insalata}, chiudi e scalda ancora 1 minuto.'
    ] },

  { id: 'pizza_insalata', n: 'Pizza con insalata', pasti: ['cena'], stag: 'tutte', diff: 1, base: 2, rara: true,
    slot: [
      { id: 'pizza', f: ['pizza'], def: 'pizza_surg', g: 350, r: 'peso' },
      { id: 'insalata', f: ['insalata'], def: 'insalata_busta', g: 100, r: 'peso' },
      OLIO(5)
    ],
    passi: [
      'Accendi il forno a 220 °C.',
      'Cuoci {pizza}: {pizza.forno}.',
      '{insalata.prep}',
      "Servi con {insalata} condita con un filo d'olio."
    ] },

  { id: 'panino_bresaola', n: 'Panino con {prot}, {insalata} e {grana}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 3,
    slot: [
      PANE(100),
      { id: 'prot', f: ['pronta'], def: 'bresaola', g: 80, r: 'proteine', sc: 'prot' },
      { id: 'insalata', f: ['insalata'], def: 'rucola', g: 30, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 15, r: 'peso' },
      OLIO(5)
    ],
    passi: [
      'Taglia {pane} e scaldalo, se ti piace.',
      '{insalata.prep}',
      "Farcisci con {prot}, {insalata} e {grana} a scaglie, un filo d'olio e qualche goccia di limone."
    ] },

  { id: 'pasta_tonno', n: 'Pasta con {prot} e {verdura}', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'pasta', f: ['pasta'], def: 'pasta', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'prot', f: ['pronta'], ok: ['tonno', 'salmone_aff'], def: 'tonno', g: 100, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 200, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'aglio', g: 5, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      "Metti a bollire l'acqua per {pasta}.",
      '{verdura.prep}',
      '{aroma.prep}',
      "Scalda l'olio con {aroma} e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      '{prot.prep}',
      'Cuoci {pasta} {pasta.lessare}.',
      'Scola e salta un minuto in padella con {verdura} e {prot}.'
    ] },

  { id: 'farro_feta', n: '{cereale} con {verdura} e {prot}', pasti: ['cena', 'pranzo', 'prep'], stag: 'estate', diff: 1, base: 3,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'farro', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'verdura', f: ['verdura'], def: 'verdure_grigliate_surg', g: 200, r: 'peso' },
      { id: 'prot', f: ['latticini'], def: 'feta', g: 60, r: 'proteine', sc: 'prot' },
      OLIO(10)
    ],
    passi: [
      'Cuoci {cereale} {cereale.lessare}.',
      '{verdura.prep}',
      'Cuoci {verdura} in padella: {verdura.padella}.',
      '{verdura.note}',
      '{prot.prep}',
      "Unisci in una ciotola {cereale}, {verdura} e {prot} e condisci con l'olio. È buono anche a temperatura ambiente."
    ] },

  { id: 'couscous_pollo', n: '{cereale} con {carne} e {verdura}', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 2, base: 5,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'couscous', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'carne', f: ['carne'], ok: ['pollo_petto', 'tacchino_fesa', 'lonza'], def: 'pollo_petto', g: 130, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 150, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'cipolla', g: 50, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Prepara {cereale} {cereale.lessare}.',
      '{aroma.prep}',
      '{verdura.prep}',
      '{carne.prep}',
      "Scalda l'olio con {aroma} e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Aggiungi {carne}: {carne.padella}.',
      'Unisci {cereale}, mescola e insaporisci con sale e un pizzico di curry o paprika.'
    ] },

  { id: 'pollo_curry', n: '{carne} al curry con {cereale}', pasti: ['cena', 'pranzo', 'prep'], stag: 'tutte', diff: 2, base: 5,
    slot: [
      { id: 'carne', f: ['carne'], ok: ['pollo_petto', 'tacchino_fesa', 'lonza'], def: 'pollo_petto', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'cereale', f: ['cereali'], def: 'riso_basmati', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'aroma', f: ['aromi'], def: 'cipolla', g: 50, r: 'peso' },
      { id: 'salsa', f: ['yogurt'], def: 'greco0', g: 100, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Cuoci {cereale} {cereale.lessare}.',
      '{aroma.prep}',
      '{carne.prep}',
      "Scalda l'olio con {aroma} per 3 minuti, aggiungi {carne} e un cucchiaino di curry: {carne.padella}.",
      'Spegni il fuoco, unisci {salsa} e mescola fino a ottenere una crema.',
      'Servi con {cereale}.'
    ] },

  { id: 'tacchino_funghi', n: '{carne} con {verdura}', pasti: ['cena', 'pranzo'], stag: 'inverno', diff: 1, base: 3,
    slot: [
      { id: 'carne', f: ['carne'], ok: ['pollo_petto', 'tacchino_fesa', 'lonza'], def: 'tacchino_fesa', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'funghi', g: 200, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'aglio', g: 5, r: 'peso' },
      OLIO(10), PANE(60)
    ],
    passi: [
      '{verdura.prep}',
      '{aroma.prep}',
      "Scalda l'olio con {aroma} e cuoci {verdura}: {verdura.padella}.",
      '{verdura.note}',
      'Togli le verdure e nella stessa padella cuoci {carne}: {carne.padella}.',
      'Rimetti le verdure, sala, pepa e servi con {pane}.'
    ] },

  { id: 'omelette_cotto', n: 'Omelette con {prot} e {verdura}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 2, base: 8,
    slot: [
      { id: 'uova', f: ['uova'], def: 'uova', g: 165, r: 'proteine', sc: 'prot' },
      { id: 'prot', f: ['pronta'], ok: ['cotto', 'crudo', 'tacchino_aff'], def: 'cotto', g: 50, r: 'peso' },
      { id: 'verdura', f: ['verdura'], def: 'spinaci_surg', g: 200, r: 'peso' },
      OLIO(10), PANE(50)
    ],
    passi: [
      '{verdura.prep}',
      "Cuoci {verdura} in padella con metà dell'olio: {verdura.padella}.",
      '{verdura.note}',
      'Sbatti {uova} con sale e pepe.',
      "In una padella antiaderente con il resto dell'olio versa il composto e cuoci 3-4 minuti a fuoco medio.",
      "Metti {prot} su metà dell'omelette, chiudila a mezzaluna e cuoci un altro minuto.",
      'Servi con {verdura} e {pane}.'
    ] },

  { id: 'fagioli_tonno', n: '{legumi} con tonno e cipolla', pasti: ['cena', 'pranzo'], stag: 'estate', diff: 1, base: 5,
    slot: [
      { id: 'legumi', f: ['legumi'], ok: ['fagioli', 'borlotti', 'ceci', 'lenticchie'], def: 'fagioli', g: 200, r: 'carbo', sc: 'carbo' },
      { id: 'prot', f: ['pronta'], ok: ['tonno'], def: 'tonno', g: 100, r: 'proteine', sc: 'prot' },
      { id: 'aroma', f: ['aromi'], ok: ['cipolla'], def: 'cipolla', g: 40, r: 'peso' },
      OLIO(10), { id: 'pane', f: ['pane'], def: 'pane', g: 40, r: 'carbo' }
    ],
    passi: [
      '{legumi.prep}',
      '{prot.prep}',
      'Affetta sottile la cipolla.',
      "Unisci tutto in una ciotola e condisci con l'olio, sale, pepe e un po' di aceto.",
      'Servi con {pane}.'
    ] },

  { id: 'merluzzo_piselli', n: '{pesce} in padella con {legumi}', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 3,
    slot: [
      { id: 'pesce', f: ['pesce'], def: 'merluzzo_surg', g: 200, r: 'proteine', sc: 'prot' },
      { id: 'legumi', f: ['legumi'], ok: ['piselli_surg', 'edamame_surg'], def: 'piselli_surg', g: 150, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'cipolla', g: 40, r: 'peso' },
      OLIO(10), PANE(50)
    ],
    passi: [
      '{aroma.prep}',
      "Scalda l'olio con {aroma} per 3 minuti, poi aggiungi {legumi}: {legumi.padella}.",
      'Appoggia sopra {pesce}: {pesce.padella}.',
      '{pesce.note}',
      'Servi con {pane}.'
    ] },

  { id: 'polpette_sugo', n: 'Polpette al sugo', pasti: ['cena', 'pranzo'], stag: 'inverno', diff: 2, base: 15,
    slot: [
      { id: 'carne', f: ['carne'], ok: ['manzo_macinato'], def: 'manzo_macinato', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'sugo', f: ['sugo'], ok: ['passata'], def: 'passata', g: 200, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 15, r: 'peso' },
      PANE(60)
    ],
    passi: [
      'Impasta {carne} con {grana}, sale e pepe e forma delle polpette.',
      'Scalda {sugo} in una padella: {sugo.padella}.',
      'Aggiungi le polpette e cuoci 15 minuti con il coperchio, girandole a metà.',
      'Servi con {pane} per la scarpetta.'
    ] },

  { id: 'lonza_patate', n: '{carne} in padella con {patate} al forno', pasti: ['cena', 'pranzo'], stag: 'tutte', diff: 1, base: 5,
    slot: [
      { id: 'carne', f: ['carne'], def: 'lonza', g: 150, r: 'proteine', sc: 'prot' },
      { id: 'patate', f: ['patate'], def: 'patate', g: 250, r: 'carbo', sc: 'carbo' },
      { id: 'insalata', f: ['insalata'], def: 'insalata_busta', g: 80, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Accendi il forno a 200 °C.',
      '{patate.prep}',
      "Condisci {patate} con metà dell'olio, sale e rosmarino e cuoci in teglia: {patate.forno}.",
      '{patate.note}',
      "Negli ultimi minuti cuoci {carne} in padella con il resto dell'olio: {carne.padella}.",
      '{insalata.prep}',
      'Servi con {insalata}.'
    ] },

  { id: 'insalata_riso', n: '{cereale} freddo con uova e tonno', pasti: ['cena', 'pranzo', 'prep'], stag: 'estate', diff: 1, base: 5,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'riso', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'uova', f: ['uova'], def: 'uova', g: 110, r: 'proteine', sc: 'prot' },
      { id: 'prot', f: ['pronta'], ok: ['tonno'], def: 'tonno', g: 80, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'verdure_grigliate_surg', g: 150, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Cuoci {cereale} {cereale.lessare}.',
      'Cuoci {uova} {uova.lessare}, poi raffreddale e tagliale a spicchi.',
      '{verdura.prep}',
      'Cuoci {verdura} in padella: {verdura.padella}.',
      '{prot.prep}',
      "Lascia raffreddare e unisci tutto in una ciotola con l'olio e un pizzico di sale."
    ] },

  { id: 'pasta_fagioli', n: 'Pasta e fagioli veloce', pasti: ['cena', 'pranzo', 'prep'], stag: 'inverno', diff: 1, base: 20,
    slot: [
      { id: 'pasta', f: ['pasta'], ok: ['pasta', 'pasta_int'], def: 'pasta', g: 60, r: 'carbo', sc: 'carbo' },
      { id: 'legumi', f: ['legumi'], ok: ['fagioli', 'borlotti'], def: 'borlotti', g: 200, r: 'proteine', sc: 'prot' },
      { id: 'sugo', f: ['sugo'], ok: ['passata'], def: 'passata', g: 100, r: 'peso' },
      { id: 'aroma', f: ['aromi'], def: 'cipolla', g: 40, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 10, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      '{aroma.prep}',
      "Scalda metà dell'olio con {aroma} in una pentola per 3 minuti.",
      '{legumi.prep}',
      "Aggiungi {legumi}, {sugo} e 400 ml d'acqua, sala e porta a bollore.",
      'Schiaccia una parte dei fagioli con la forchetta, poi aggiungi {pasta} direttamente nella pentola e cuocila per il tempo della confezione, mescolando.',
      "Completa con {grana} e il resto dell'olio a crudo."
    ] },

  { id: 'wrap_pollo', n: 'Wrap con {carne} e salsa allo yogurt', pasti: ['cena', 'pranzo'], stag: 'estate', diff: 1, base: 5,
    slot: [
      { id: 'pane', f: ['pane'], ok: ['tortilla', 'piadina'], def: 'tortilla', g: 120, r: 'carbo', sc: 'carbo' },
      { id: 'carne', f: ['carne'], def: 'pollo_petto', g: 120, r: 'proteine', sc: 'prot' },
      { id: 'insalata', f: ['insalata'], def: 'lattuga', g: 50, r: 'peso' },
      { id: 'salsa', f: ['yogurt'], def: 'greco0', g: 60, r: 'peso' }
    ],
    passi: [
      '{carne.prep}',
      'Cuoci {carne} su una piastra: {carne.piastra}.',
      '{insalata.prep}',
      "Mescola {salsa} con sale, pepe e un po' di limone per fare la salsa.",
      'Scalda {pane} in padella, 30 secondi per lato.',
      'Farcisci con {carne}, {insalata} e la salsa e arrotola.'
    ] },

  // ---- Solo da preparare per la settimana (dosi per una vaschetta)
  { id: 'prep_ragu_carne', n: 'Pasta al ragù di {carne}', pasti: ['prep'], stag: 'tutte', diff: 1, base: 15,
    slot: [
      { id: 'pasta', f: ['pasta'], ok: ['pasta', 'pasta_int', 'pasta_legumi'], def: 'pasta', g: 80, r: 'carbo', sc: 'carbo' },
      { id: 'carne', f: ['carne'], ok: ['manzo_macinato', 'tacchino_macinato'], def: 'tacchino_macinato', g: 120, r: 'proteine', sc: 'prot' },
      { id: 'sugo', f: ['sugo'], ok: ['passata'], def: 'passata', g: 120, r: 'peso' },
      { id: 'aroma', f: ['aromi'], ok: ['cipolla'], def: 'cipolla', g: 30, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 10, r: 'peso' },
      OLIO(8)
    ],
    passi: [
      '{aroma.prep}',
      'Scalda {olio} in una pentola larga con {aroma} per 3 minuti.',
      'Aggiungi {carne}: {carne.padella}.',
      'Unisci {sugo}, sala e cuoci 20 minuti a fuoco basso con il coperchio.',
      'Intanto cuoci {pasta} {pasta.lessare}, ma toglila un minuto prima: finisce di cuocere quando la scaldi.',
      'Scola, condisci con il ragù e lascia intiepidire.',
      '{grana}: tienilo a parte e mettilo al momento, dopo averla scaldata.'
    ] },

  { id: 'prep_teglia', n: '{cereale} con {carne} e {verdura} al forno', pasti: ['prep'], stag: 'tutte', diff: 1, base: 10,
    slot: [
      { id: 'cereale', f: ['cereali'], def: 'riso_basmati', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'carne', f: ['carne'], ok: ['pollo_petto', 'tacchino_fesa', 'lonza'], def: 'pollo_petto', g: 140, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'zucchine', g: 200, r: 'peso' },
      OLIO(10)
    ],
    passi: [
      'Accendi il forno a 200 °C.',
      '{verdura.prep}',
      '{carne.prep}',
      'Metti in teglia {verdura} con metà dell’olio, sale e paprika e cuoci: {verdura.forno}.',
      '{verdura.note}',
      'Quando mancano 25 minuti alla fine aggiungi {carne} con il resto dell’olio: {carne.forno}.',
      'Intanto cuoci {cereale} {cereale.lessare}.',
      'Unisci tutto e lascia intiepidire.'
    ] },

  { id: 'prep_pasta_forno', n: 'Pasta al forno con {prot}, {verdura} e prosciutto', pasti: ['prep'], stag: 'inverno', diff: 2, base: 15,
    slot: [
      { id: 'pasta', f: ['pasta'], ok: ['pasta', 'pasta_int'], def: 'pasta', g: 70, r: 'carbo', sc: 'carbo' },
      { id: 'prot', f: ['latticini'], ok: ['ricotta', 'fiocchi_latte'], def: 'ricotta', g: 80, r: 'proteine', sc: 'prot' },
      { id: 'salume', f: ['pronta'], ok: ['cotto', 'tacchino_aff'], def: 'cotto', g: 50, r: 'proteine', sc: 'prot' },
      { id: 'verdura', f: ['verdura'], def: 'spinaci_surg', g: 150, r: 'peso' },
      { id: 'grana', f: ['formaggio'], def: 'grana', g: 10, r: 'peso' },
      OLIO(5)
    ],
    passi: [
      'Accendi il forno a 200 °C e metti a bollire l’acqua per {pasta}.',
      '{verdura.prep}',
      'Cuoci {verdura} in padella con l’olio: {verdura.padella}.',
      '{verdura.note}',
      'Cuoci {pasta} {pasta.lessare}, ma toglila due minuti prima.',
      'Mescola {pasta} con {prot}, {verdura}, {salume} a pezzetti e un mestolo d’acqua di cottura.',
      'Metti in una teglia, copri con {grana} e cuoci 15 minuti in forno.',
      'Lascia intiepidire prima di dividerla.'
    ] }
];

// Combinazioni semplici per colazione e spuntini: [ingrediente, grammi, parte regolabile].
// La parte regolabile (prot, carbo, grassi) si ridimensiona come nelle ricette; senza, la dose resta fissa.
// L'app le propone dagli ingredienti segnati: una combinazione con un ingrediente "No" non esce mai.
window.COMBO = [
  { id: 'c_skyr_cornetto', tipo: 'colazione', n: 'Skyr e cornetto integrale', items: [['skyr', 150, 'prot'], ['cornetto_int', 44, 'carbo']] },
  { id: 'c_greco_panino', tipo: 'colazione', n: 'Yogurt greco e panino dolce', items: [['greco0', 170, 'prot'], ['pan_gocciole', 40, 'carbo']] },
  { id: 'c_skyr_avena', tipo: 'colazione', n: 'Skyr con avena e frutti di bosco', items: [['skyr', 150, 'prot'], ['avena', 30, 'carbo'], ['frutti_bosco_surg', 80]] },
  { id: 'c_latte_fette', tipo: 'colazione', n: 'Latte e fette biscottate', items: [['latte', 250], ['fette_bisc', 30, 'carbo']] },
  { id: 'c_uova_pane', tipo: 'colazione', n: 'Uova strapazzate e pane integrale', items: [['uova', 110, 'prot'], ['pane_integrale', 50, 'carbo']] },
  { id: 'c_toast_cotto', tipo: 'colazione', n: 'Toast con prosciutto cotto', items: [['pane_cassetta', 50, 'carbo'], ['cotto', 50, 'prot']] },
  { id: 'c_greco_mandorle', tipo: 'colazione', n: 'Yogurt greco, avena e mandorle', items: [['greco0', 170, 'prot'], ['avena', 30, 'carbo'], ['mandorle', 10, 'grassi']] },
  { id: 's_barretta', tipo: 'spuntino', n: 'Barretta proteica', items: [['barretta', 45, 'prot']] },
  { id: 's_skyr_mela', tipo: 'spuntino', n: 'Skyr e una mela', items: [['skyr', 150, 'prot'], ['mela', 180]] },
  { id: 's_fiocchi_gallette', tipo: 'spuntino', n: 'Fiocchi di latte e gallette', items: [['fiocchi_latte', 100, 'prot'], ['gallette', 16, 'carbo']] },
  { id: 's_banana_mandorle', tipo: 'spuntino', n: 'Banana e mandorle', items: [['banana', 120], ['mandorle', 15, 'grassi']] },
  { id: 's_bresaola_gallette', tipo: 'spuntino', n: 'Bresaola e gallette', items: [['bresaola', 50, 'prot'], ['gallette', 16, 'carbo']] },
  { id: 's_greco_kiwi', tipo: 'spuntino', n: 'Yogurt greco e kiwi', items: [['greco0', 170, 'prot'], ['kiwi', 80]] },
  { id: 's_tonno_gallette', tipo: 'spuntino', n: 'Tonno e gallette', items: [['tonno', 80, 'prot'], ['gallette', 16, 'carbo']] },
  { id: 's_skyr', tipo: 'spuntino', n: 'Skyr', items: [['skyr', 150, 'prot']] }
];
