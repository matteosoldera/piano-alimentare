// Ingredienti dell'app: valori ogni 100 g (prodotto crudo o secco, come si compra).
// Valori tipici presi dalle tabelle di composizione (CREA, USDA) e dalle etichette medie: approssimati, da verificare.
// Campi: id, n nome, a nome con articolo, f famiglia, s stato, k kcal, p proteine, g grassi, c carboidrati,
// d durata in giorni dall'acquisto, pz grammi per pezzo, conf grammi per confezione, max porzione massima in grammi,
// prep [minuti, testo], cot {metodo: [minuti, testo]}, note, cong (fresco che si può congelare), base (da dispensa).

window.FAMIGLIE = {
  verdura:   { n: 'Verdure da cuocere',            rep: 'Frutta e verdura' },
  insalata:  { n: 'Insalate e verdure crude',      rep: 'Frutta e verdura' },
  patate:    { n: 'Patate',                        rep: 'Frutta e verdura' },
  frutta:    { n: 'Frutta',                        rep: 'Frutta e verdura' },
  aromi:     { n: 'Aromi',                         rep: 'Frutta e verdura' },
  vellutata: { n: 'Vellutate',                     rep: 'Frutta e verdura' },
  carne:     { n: 'Carne',                         rep: 'Carne e pesce' },
  pesce:     { n: 'Pesce',                         rep: 'Carne e pesce' },
  uova:      { n: 'Uova',                          rep: 'Latticini e uova' },
  latticini: { n: 'Formaggi freschi e latticini',  rep: 'Latticini e uova' },
  formaggio: { n: 'Formaggi da grattugiare',       rep: 'Latticini e uova' },
  yogurt:    { n: 'Yogurt e skyr',                 rep: 'Latticini e uova' },
  latte:     { n: 'Latte',                         rep: 'Latticini e uova' },
  pronta:    { n: 'Proteine pronte (tonno, affettati)', rep: 'Affettati e scatolame' },
  legumi:    { n: 'Legumi',                        rep: 'Affettati e scatolame' },
  pasta:     { n: 'Pasta e gnocchi',               rep: 'Dispensa' },
  cereali:   { n: 'Riso e cereali',                rep: 'Dispensa' },
  pane:      { n: 'Pane, piadine e wrap',          rep: 'Pane' },
  pizza:     { n: 'Pizza',                         rep: 'Surgelati' },
  grassi:    { n: 'Olio e burro',                  rep: 'Dispensa' },
  sugo:      { n: 'Sughi pronti',                  rep: 'Dispensa' },
  colazione: { n: 'Colazione',                     rep: 'Dispensa' },
  snack:     { n: 'Snack',                         rep: 'Dispensa' }
};

window.REPARTI = ['Frutta e verdura', 'Pane', 'Carne e pesce', 'Latticini e uova', 'Affettati e scatolame', 'Dispensa', 'Surgelati'];

window.INGREDIENTI = [
  // ---- Verdure da cuocere
  { id: 'zucchine', n: 'Zucchine', a: 'le zucchine', f: 'verdura', s: 'fresco', k: 11, p: 1.3, g: 0.1, c: 1.4, d: 7,
    prep: [5, 'Lava le zucchine, spunta le estremità e tagliale a rondelle.'],
    cot: { padella: [10, '10 minuti a fuoco medio, mescolando ogni tanto'], forno: [20, '20 minuti a 200 °C'], piastra: [8, '4 minuti per lato'] } },
  { id: 'misto_verdure_surg', n: 'Misto di verdure surgelate', a: 'il misto di verdure', f: 'verdura', s: 'surgelato', k: 35, p: 2, g: 0.3, c: 5, d: 180, conf: 450,
    cot: { padella: [8, '8 minuti a fuoco vivace, direttamente da surgelate, senza scongelarle'], forno: [25, '25 minuti a 200 °C, ancora surgelate'] },
    note: 'Sala solo a fine cottura: le verdure surgelate rilasciano acqua.' },
  { id: 'broccoli_surg', n: 'Broccoli surgelati', a: 'i broccoli', f: 'verdura', s: 'surgelato', k: 28, p: 3, g: 0.4, c: 3, d: 180, conf: 450,
    cot: { padella: [10, "10 minuti con un dito d'acqua e il coperchio, poi 2 minuti scoperti"], forno: [25, '25 minuti a 200 °C'], lessare: [6, '6 minuti in acqua bollente salata'] },
    note: 'Non scongelarli prima: vanno in pentola ancora surgelati.' },
  { id: 'broccoli', n: 'Broccoli freschi', a: 'i broccoli', f: 'verdura', s: 'fresco', k: 27, p: 3, g: 0.4, c: 3.1, d: 5,
    prep: [5, 'Dividi i broccoli in cimette e lavali.'],
    cot: { padella: [10, "10 minuti con un dito d'acqua e il coperchio"], forno: [20, '20 minuti a 200 °C'], lessare: [5, '5 minuti in acqua bollente salata'] } },
  { id: 'spinaci_surg', n: 'Spinaci surgelati', a: 'gli spinaci', f: 'verdura', s: 'surgelato', k: 25, p: 3, g: 0.4, c: 2, d: 180, conf: 450,
    cot: { padella: [8, '8 minuti con il coperchio, poi scoperti finché si asciugano'] },
    note: 'Se restano acquosi, strizzali con il dorso di un cucchiaio.' },
  { id: 'spinaci', n: 'Spinaci freschi', a: 'gli spinaci', f: 'verdura', s: 'fresco', k: 31, p: 3.4, g: 0.7, c: 2.9, d: 4, conf: 300,
    prep: [5, 'Lava bene gli spinaci in più acque.'],
    cot: { padella: [4, '4 minuti, finché appassiscono'] } },
  { id: 'peperoni', n: 'Peperoni', a: 'i peperoni', f: 'verdura', s: 'fresco', k: 22, p: 0.9, g: 0.3, c: 4.2, d: 7,
    prep: [5, 'Lava i peperoni, togli semi e filamenti e tagliali a listarelle.'],
    cot: { padella: [15, '15 minuti a fuoco medio'], forno: [30, '30 minuti a 200 °C'], piastra: [10, '5 minuti per lato'] } },
  { id: 'melanzane', n: 'Melanzane', a: 'le melanzane', f: 'verdura', s: 'fresco', k: 18, p: 1.1, g: 0.1, c: 2.6, d: 6,
    prep: [5, 'Lava le melanzane e tagliale a cubetti.'],
    cot: { padella: [15, "15 minuti a fuoco medio, con un goccio d'acqua se attaccano"], forno: [30, '30 minuti a 200 °C'], piastra: [8, '4 minuti per lato'] } },
  { id: 'verdure_grigliate_surg', n: 'Verdure grigliate surgelate', a: 'le verdure grigliate', f: 'verdura', s: 'surgelato', k: 40, p: 1.5, g: 1.5, c: 4, d: 180, conf: 400,
    cot: { padella: [6, '6 minuti, solo per scaldarle'], forno: [15, '15 minuti a 180 °C'] },
    note: 'Sono già grigliate: basta scaldarle.' },
  { id: 'cavolfiore', n: 'Cavolfiore', a: 'il cavolfiore', f: 'verdura', s: 'fresco', k: 25, p: 3.2, g: 0.2, c: 2.7, d: 7,
    prep: [5, 'Dividi il cavolfiore in cimette e lavalo.'],
    cot: { padella: [12, "12 minuti con un dito d'acqua e il coperchio"], forno: [25, '25 minuti a 200 °C'], lessare: [8, '8 minuti in acqua bollente salata'] } },
  { id: 'funghi', n: 'Funghi champignon', a: 'i funghi', f: 'verdura', s: 'fresco', k: 20, p: 3.7, g: 0.2, c: 0.8, d: 4, conf: 400,
    prep: [5, 'Pulisci i funghi con un panno umido e tagliali a fette.'],
    cot: { padella: [10, "10 minuti a fuoco vivace, finché perdono l'acqua"] } },
  { id: 'funghi_surg', n: 'Funghi misti surgelati', a: 'i funghi', f: 'verdura', s: 'surgelato', k: 25, p: 2.5, g: 0.3, c: 2, d: 180, conf: 450,
    cot: { padella: [10, '10 minuti a fuoco vivace, ancora surgelati'] },
    note: 'Sala solo a fine cottura: i funghi surgelati rilasciano acqua.' },
  { id: 'carote', n: 'Carote', a: 'le carote', f: 'verdura', s: 'fresco', k: 35, p: 1.1, g: 0.2, c: 7.6, d: 20,
    prep: [5, 'Pela le carote e tagliale a rondelle sottili.'],
    cot: { padella: [12, "12 minuti con un goccio d'acqua"], forno: [30, '30 minuti a 200 °C'], lessare: [10, '10 minuti in acqua bollente salata'] } },
  { id: 'zucca', n: 'Zucca', a: 'la zucca', f: 'verdura', s: 'fresco', k: 18, p: 1.1, g: 0.1, c: 3.5, d: 14,
    prep: [8, 'Sbuccia la zucca, togli i semi e tagliala a cubetti.'],
    cot: { padella: [15, "15 minuti con un goccio d'acqua"], forno: [25, '25 minuti a 200 °C'] } },
  { id: 'fagiolini_surg', n: 'Fagiolini surgelati', a: 'i fagiolini', f: 'verdura', s: 'surgelato', k: 20, p: 2, g: 0.1, c: 2.4, d: 180, conf: 450,
    cot: { padella: [12, "12 minuti con un dito d'acqua e il coperchio"], lessare: [8, '8 minuti in acqua bollente salata'] } },
  { id: 'cavolini_surg', n: 'Cavolini di Bruxelles surgelati', a: 'i cavolini', f: 'verdura', s: 'surgelato', k: 40, p: 4, g: 0.5, c: 4, d: 180, conf: 450,
    cot: { padella: [12, '12 minuti con il coperchio'], forno: [25, '25 minuti a 200 °C'], lessare: [8, '8 minuti in acqua bollente salata'] } },

  // ---- Insalate e verdure crude
  { id: 'insalata_busta', n: 'Insalata mista in busta', a: "l'insalata", f: 'insalata', s: 'fresco', k: 20, p: 1.8, g: 0.3, c: 2.2, d: 5, conf: 125 },
  { id: 'lattuga', n: 'Lattuga', a: 'la lattuga', f: 'insalata', s: 'fresco', k: 19, p: 1.8, g: 0.4, c: 2.2, d: 6,
    prep: [3, 'Lava e asciuga la lattuga, poi spezzettala.'] },
  { id: 'rucola', n: 'Rucola', a: 'la rucola', f: 'insalata', s: 'fresco', k: 28, p: 2.6, g: 0.7, c: 3.9, d: 4, conf: 100 },
  { id: 'valeriana', n: 'Valeriana', a: 'la valeriana', f: 'insalata', s: 'fresco', k: 20, p: 2, g: 0.4, c: 2, d: 5, conf: 100 },
  { id: 'spinacino', n: 'Spinacino in busta', a: 'lo spinacino', f: 'insalata', s: 'fresco', k: 25, p: 2.9, g: 0.4, c: 2, d: 4, conf: 100 },
  { id: 'finocchi', n: 'Finocchi', a: 'i finocchi', f: 'insalata', s: 'fresco', k: 9, p: 1.2, g: 0, c: 1, d: 10,
    prep: [3, 'Lava i finocchi e tagliali a fette sottili.'] },
  { id: 'cetrioli', n: 'Cetrioli', a: 'i cetrioli', f: 'insalata', s: 'fresco', k: 14, p: 0.7, g: 0.5, c: 1.8, d: 7,
    prep: [2, 'Lava i cetrioli e tagliali a rondelle.'] },
  { id: 'carote_julienne', n: 'Carote julienne in busta', a: 'le carote', f: 'insalata', s: 'fresco', k: 35, p: 1.1, g: 0.2, c: 7.6, d: 6, conf: 200 },
  { id: 'pomodori', n: 'Pomodori', a: 'i pomodori', f: 'insalata', s: 'fresco', k: 19, p: 1, g: 0.2, c: 3.5, d: 6,
    prep: [2, 'Lava i pomodori e tagliali a spicchi.'] },

  // ---- Patate
  { id: 'patate', n: 'Patate', a: 'le patate', f: 'patate', s: 'fresco', k: 85, p: 2.1, g: 1, c: 18, d: 30,
    prep: [5, 'Sbuccia le patate e tagliale a spicchi o a cubetti.'],
    cot: { forno: [35, '35 minuti a 200 °C, girandole a metà'], lessare: [20, '20 minuti in acqua bollente salata'], padella: [20, '20 minuti con il coperchio, girandole spesso'] } },
  { id: 'patate_surg', n: 'Patate a spicchi surgelate', a: 'le patate', f: 'patate', s: 'surgelato', k: 130, p: 2.5, g: 4, c: 21, d: 180, conf: 750,
    cot: { forno: [25, '25 minuti a 200 °C, ancora surgelate'] },
    note: 'Sono già condite: puoi ridurre o togliere l’olio.' },
  { id: 'patate_dolci', n: 'Patate dolci', a: 'le patate dolci', f: 'patate', s: 'fresco', k: 86, p: 1.6, g: 0.1, c: 20, d: 20,
    prep: [5, 'Sbuccia le patate dolci e tagliale a cubetti.'],
    cot: { forno: [30, '30 minuti a 200 °C'], lessare: [15, '15 minuti in acqua bollente salata'] } },

  // ---- Frutta
  { id: 'mela', n: 'Mele', a: 'la mela', f: 'frutta', s: 'fresco', k: 52, p: 0.3, g: 0.2, c: 13.8, d: 25, pz: 180 },
  { id: 'banana', n: 'Banane', a: 'la banana', f: 'frutta', s: 'fresco', k: 65, p: 1.2, g: 0.3, c: 15.4, d: 6, pz: 120 },
  { id: 'arancia', n: 'Arance', a: "l'arancia", f: 'frutta', s: 'fresco', k: 34, p: 0.7, g: 0.2, c: 7.8, d: 20, pz: 200 },
  { id: 'kiwi', n: 'Kiwi', a: 'il kiwi', f: 'frutta', s: 'fresco', k: 44, p: 1.2, g: 0.6, c: 9, d: 14, pz: 80 },
  { id: 'pera', n: 'Pere', a: 'la pera', f: 'frutta', s: 'fresco', k: 35, p: 0.3, g: 0.1, c: 8.8, d: 8, pz: 170 },
  { id: 'clementine', n: 'Clementine', a: 'le clementine', f: 'frutta', s: 'fresco', k: 47, p: 0.9, g: 0.2, c: 12, d: 14, pz: 70 },
  { id: 'frutti_bosco_surg', n: 'Frutti di bosco surgelati', a: 'i frutti di bosco', f: 'frutta', s: 'surgelato', k: 45, p: 1, g: 0.3, c: 9, d: 180, conf: 300 },

  // ---- Aromi
  { id: 'cipolla', n: 'Cipolle', a: 'la cipolla', f: 'aromi', s: 'fresco', k: 26, p: 1, g: 0.1, c: 5.7, d: 30, base: true,
    prep: [3, 'Trita la cipolla.'] },
  { id: 'aglio', n: 'Aglio', a: "l'aglio", f: 'aromi', s: 'fresco', k: 41, p: 0.9, g: 0.6, c: 8.4, d: 60, pz: 5, base: true,
    prep: [1, "Schiaccia lo spicchio d'aglio."] },

  // ---- Vellutate
  { id: 'vellutata_zucca', n: 'Vellutata di zucca pronta', a: 'la vellutata', f: 'vellutata', s: 'fresco', k: 45, p: 1, g: 1.5, c: 6.5, d: 10, conf: 620,
    cot: { padella: [5, '5 minuti in un pentolino, mescolando'] } },
  { id: 'vellutata_verdure', n: 'Vellutata di verdure pronta', a: 'la vellutata', f: 'vellutata', s: 'fresco', k: 40, p: 1.5, g: 1.5, c: 5, d: 10, conf: 620,
    cot: { padella: [5, '5 minuti in un pentolino, mescolando'] } },
  { id: 'vellutata_surg', n: 'Vellutata surgelata', a: 'la vellutata', f: 'vellutata', s: 'surgelato', k: 40, p: 1.5, g: 1.5, c: 5, d: 180, conf: 600,
    cot: { padella: [10, '10 minuti in un pentolino, ancora surgelata, mescolando'] } },

  // ---- Carne
  { id: 'pollo_petto', n: 'Petto di pollo', a: 'il pollo', f: 'carne', s: 'fresco', k: 100, p: 23.3, g: 0.8, c: 0, d: 3, conf: 400, cong: true,
    prep: [3, 'Taglia il pollo a fettine o a bocconcini.'],
    cot: { padella: [10, '10 minuti a fuoco medio-alto, girandolo a metà'], piastra: [8, '4 minuti per lato'], forno: [25, '25 minuti a 200 °C'] } },
  { id: 'tacchino_fesa', n: 'Fesa di tacchino a fette', a: 'la fesa di tacchino', f: 'carne', s: 'fresco', k: 107, p: 24, g: 1.2, c: 0, d: 3, conf: 300, cong: true,
    cot: { padella: [6, '3 minuti per lato'], piastra: [6, '3 minuti per lato'] } },
  { id: 'manzo_macinato', n: 'Macinato di manzo magro', a: 'il macinato', f: 'carne', s: 'fresco', k: 137, p: 20, g: 6, c: 0, d: 2, conf: 400, cong: true,
    cot: { padella: [10, '10 minuti, sgranandolo con un cucchiaio'] } },
  { id: 'tacchino_macinato', n: 'Macinato di tacchino o pollo', a: 'il macinato', f: 'carne', s: 'fresco', k: 112, p: 21, g: 3, c: 0, d: 2, conf: 400, cong: true,
    cot: { padella: [10, '10 minuti, sgranandolo con un cucchiaio'] } },
  { id: 'burger', n: 'Hamburger di manzo', a: 'gli hamburger', f: 'carne', s: 'fresco', k: 230, p: 17, g: 18, c: 0, d: 4, max: 200, pz: 100, conf: 200, cong: true,
    cot: { piastra: [8, '4 minuti per lato'], padella: [8, '4 minuti per lato, senza olio'] } },
  { id: 'lonza', n: 'Lonza di maiale a fette', a: 'la lonza', f: 'carne', s: 'fresco', k: 146, p: 21.3, g: 6.2, c: 0, d: 3, conf: 400, cong: true,
    cot: { padella: [6, '3 minuti per lato'], piastra: [6, '3 minuti per lato'] } },

  // ---- Pesce
  { id: 'merluzzo_surg', n: 'Filetti di merluzzo surgelati', a: 'il merluzzo', f: 'pesce', s: 'surgelato', k: 71, p: 17, g: 0.3, c: 0, d: 180, max: 300, conf: 400,
    cot: { padella: [12, '12 minuti con il coperchio, ancora surgelato, girandolo una volta'], forno: [25, '25 minuti a 200 °C, senza scongelarlo'] },
    note: 'Sala a fine cottura: il pesce surgelato rilascia acqua.' },
  { id: 'platessa_surg', n: 'Filetti di platessa surgelati', a: 'la platessa', f: 'pesce', s: 'surgelato', k: 86, p: 18, g: 1.5, c: 0, d: 180, max: 300, conf: 400,
    cot: { padella: [8, '8 minuti con il coperchio, ancora surgelata'], forno: [20, '20 minuti a 200 °C, senza scongelarla'] },
    note: 'Sala a fine cottura: il pesce surgelato rilascia acqua.' },
  { id: 'salmone', n: 'Salmone fresco (trancio)', a: 'il salmone', f: 'pesce', s: 'fresco', k: 185, p: 18.4, g: 12, c: 0, d: 2, max: 250, conf: 250, cong: true,
    cot: { padella: [8, '4 minuti per lato, partendo dalla pelle'], forno: [15, '15 minuti a 200 °C'], piastra: [8, '4 minuti per lato'] } },
  { id: 'salmone_surg', n: 'Salmone surgelato', a: 'il salmone', f: 'pesce', s: 'surgelato', k: 180, p: 19, g: 11, c: 0, d: 180, max: 250, conf: 250,
    cot: { forno: [20, '20 minuti a 200 °C, ancora surgelato'], padella: [12, '12 minuti con il coperchio, ancora surgelato'] } },
  { id: 'gamberi_surg', n: 'Gamberi sgusciati surgelati', a: 'i gamberi', f: 'pesce', s: 'surgelato', k: 71, p: 13.6, g: 0.6, c: 2.9, d: 180, conf: 300,
    prep: [5, "Scongela i gamberi in uno scolapasta sotto l'acqua fredda e asciugali."],
    cot: { padella: [5, '5 minuti a fuoco vivace, finché diventano rosa'] } },

  // ---- Uova
  { id: 'uova', n: 'Uova', a: 'le uova', f: 'uova', s: 'fresco', k: 128, p: 12.4, g: 8.7, c: 0, d: 28, max: 220, pz: 55, conf: 330,
    cot: { padella: [5, '5 minuti a fuoco basso'], lessare: [9, '9 minuti in acqua bollente'] } },
  { id: 'albume', n: 'Albume in brick', a: "l'albume", f: 'uova', s: 'fresco', k: 43, p: 10.7, g: 0.2, c: 0.8, d: 20, max: 300, conf: 500,
    cot: { padella: [4, '4 minuti a fuoco basso'] } },

  // ---- Formaggi freschi e latticini
  { id: 'fiocchi_latte', n: 'Fiocchi di latte', a: 'i fiocchi di latte', f: 'latticini', s: 'fresco', k: 98, p: 12, g: 4.5, c: 2, d: 14, max: 250, conf: 200 },
  { id: 'ricotta', n: 'Ricotta vaccina', a: 'la ricotta', f: 'latticini', s: 'fresco', k: 146, p: 8.8, g: 10.9, c: 3.5, d: 7, max: 150, conf: 250 },
  { id: 'mozzarella_light', n: 'Mozzarella light', a: 'la mozzarella', f: 'latticini', s: 'fresco', k: 160, p: 20, g: 9, c: 1, d: 7, max: 125, conf: 125,
    prep: [1, 'Taglia la mozzarella a cubetti.'] },
  { id: 'mozzarella', n: 'Mozzarella', a: 'la mozzarella', f: 'latticini', s: 'fresco', k: 253, p: 18.7, g: 19.5, c: 0.7, d: 7, max: 125, conf: 125,
    prep: [1, 'Taglia la mozzarella a cubetti.'] },
  { id: 'feta', n: 'Feta', a: 'la feta', f: 'latticini', s: 'fresco', k: 250, p: 15.6, g: 20, c: 1.5, d: 20, max: 100, conf: 200,
    prep: [1, 'Sbriciola la feta.'] },
  { id: 'grana', n: 'Grana Padano', a: 'il grana', f: 'formaggio', s: 'fresco', k: 384, p: 33, g: 28.4, c: 0, d: 60, conf: 200 },
  { id: 'parmigiano', n: 'Parmigiano Reggiano', a: 'il parmigiano', f: 'formaggio', s: 'fresco', k: 392, p: 33.5, g: 28.1, c: 0, d: 60, conf: 200 },

  // ---- Yogurt e latte
  { id: 'skyr', n: 'Skyr', a: 'lo skyr', f: 'yogurt', s: 'fresco', k: 64, p: 11, g: 0.2, c: 4, d: 30, pz: 150 },
  { id: 'greco0', n: 'Yogurt greco 0%', a: 'lo yogurt greco', f: 'yogurt', s: 'fresco', k: 57, p: 10, g: 0, c: 4, d: 25, pz: 170 },
  { id: 'latte', n: 'Latte parzialmente scremato', a: 'il latte', f: 'latte', s: 'fresco', k: 46, p: 3.5, g: 1.6, c: 5, d: 7, conf: 1000 },

  // ---- Proteine pronte
  { id: 'tonno', n: 'Tonno al naturale', a: 'il tonno', f: 'pronta', s: 'dispensa', k: 105, p: 24, g: 1, c: 0, d: 700, max: 160, conf: 160,
    prep: [1, 'Scola bene il tonno.'] },
  { id: 'salmone_aff', n: 'Salmone affumicato', a: 'il salmone affumicato', f: 'pronta', s: 'fresco', k: 147, p: 25.4, g: 4.5, c: 0, d: 20, conf: 100 },
  { id: 'tacchino_aff', n: 'Tacchino al forno affettato', a: 'il tacchino', f: 'pronta', s: 'fresco', k: 100, p: 20, g: 2, c: 1, d: 10, conf: 120 },
  { id: 'bresaola', n: 'Bresaola', a: 'la bresaola', f: 'pronta', s: 'fresco', k: 151, p: 32, g: 2.6, c: 0, d: 20, max: 120, conf: 80 },
  { id: 'cotto', n: 'Prosciutto cotto', a: 'il prosciutto cotto', f: 'pronta', s: 'fresco', k: 140, p: 20, g: 6, c: 1, d: 10, conf: 120 },
  { id: 'crudo', n: 'Prosciutto crudo', a: 'il prosciutto crudo', f: 'pronta', s: 'fresco', k: 230, p: 27, g: 13.5, c: 0, d: 15, conf: 80 },

  // ---- Legumi
  { id: 'fagioli', n: 'Fagioli cannellini in scatola', a: 'i fagioli', f: 'legumi', s: 'dispensa', k: 91, p: 6.7, g: 0.5, c: 13.6, d: 700, conf: 240,
    prep: [1, 'Scola e sciacqua i fagioli.'] },
  { id: 'borlotti', n: 'Fagioli borlotti in scatola', a: 'i fagioli', f: 'legumi', s: 'dispensa', k: 100, p: 7, g: 0.5, c: 15, d: 700, conf: 240,
    prep: [1, 'Scola e sciacqua i fagioli.'] },
  { id: 'ceci', n: 'Ceci in scatola', a: 'i ceci', f: 'legumi', s: 'dispensa', k: 120, p: 7, g: 2.5, c: 16, d: 700, conf: 240,
    prep: [1, 'Scola e sciacqua i ceci.'] },
  { id: 'lenticchie', n: 'Lenticchie in scatola', a: 'le lenticchie', f: 'legumi', s: 'dispensa', k: 90, p: 6, g: 0.5, c: 14, d: 700, conf: 240,
    prep: [1, 'Scola e sciacqua le lenticchie.'] },
  { id: 'piselli_surg', n: 'Piselli surgelati', a: 'i piselli', f: 'legumi', s: 'surgelato', k: 70, p: 5.5, g: 0.4, c: 11, d: 180, conf: 450,
    cot: { padella: [10, "10 minuti con un mestolo d'acqua"], lessare: [6, '6 minuti in acqua bollente salata'] } },
  { id: 'edamame_surg', n: 'Edamame surgelati', a: 'gli edamame', f: 'legumi', s: 'surgelato', k: 121, p: 11.9, g: 5.2, c: 8.9, d: 180, conf: 400,
    cot: { padella: [6, "6 minuti con un goccio d'acqua"], lessare: [5, '5 minuti in acqua bollente salata'] } },

  // ---- Pasta e gnocchi
  { id: 'pasta', n: 'Pasta di semola', a: 'la pasta', f: 'pasta', s: 'dispensa', k: 353, p: 10.9, g: 1.4, c: 79.1, d: 365, conf: 500,
    cot: { lessare: [10, 'in acqua bollente salata per il tempo indicato sulla confezione (circa 10 minuti)'] } },
  { id: 'pasta_int', n: 'Pasta integrale', a: 'la pasta', f: 'pasta', s: 'dispensa', k: 324, p: 13.4, g: 2.5, c: 66.2, d: 365, conf: 500,
    cot: { lessare: [11, 'in acqua bollente salata per il tempo indicato sulla confezione (circa 11 minuti)'] } },
  { id: 'pasta_legumi', n: 'Pasta di legumi', a: 'la pasta', f: 'pasta', s: 'dispensa', k: 340, p: 24, g: 2.5, c: 48, d: 365, conf: 250,
    cot: { lessare: [8, 'in acqua bollente salata per il tempo indicato sulla confezione (circa 8 minuti)'] } },
  { id: 'gnocchi', n: 'Gnocchi di patate', a: 'gli gnocchi', f: 'pasta', s: 'fresco', k: 150, p: 3.5, g: 0.3, c: 33, d: 30, conf: 500,
    cot: { lessare: [3, 'in acqua bollente salata finché salgono a galla (2-3 minuti)'] } },

  // ---- Riso e cereali
  { id: 'riso', n: 'Riso', a: 'il riso', f: 'cereali', s: 'dispensa', k: 332, p: 6.7, g: 0.4, c: 80.4, d: 365, conf: 1000,
    cot: { lessare: [15, 'in acqua bollente salata per 15 minuti circa, poi scolalo'] } },
  { id: 'riso_basmati', n: 'Riso basmati', a: 'il riso', f: 'cereali', s: 'dispensa', k: 350, p: 7.5, g: 0.5, c: 78, d: 365, conf: 1000,
    cot: { lessare: [12, 'in acqua bollente salata per 12 minuti circa, poi scolalo'] } },
  { id: 'farro', n: 'Farro perlato', a: 'il farro', f: 'cereali', s: 'dispensa', k: 335, p: 15.1, g: 2.5, c: 67.1, d: 365, conf: 500,
    cot: { lessare: [20, 'in acqua bollente salata per 20 minuti circa, poi scolalo'] } },
  { id: 'couscous', n: 'Cous cous', a: 'il cous cous', f: 'cereali', s: 'dispensa', k: 356, p: 12.8, g: 0.6, c: 72.4, d: 365, conf: 500,
    cot: { lessare: [5, 'con lo stesso peso di acqua bollente salata: copri, aspetta 5 minuti e sgranalo con una forchetta'] } },

  // ---- Pane
  { id: 'pane', n: 'Pane comune', a: 'il pane', f: 'pane', s: 'fresco', k: 280, p: 8.5, g: 1, c: 60, d: 3 },
  { id: 'pane_integrale', n: 'Pane integrale', a: 'il pane', f: 'pane', s: 'fresco', k: 243, p: 8.4, g: 2, c: 48, d: 4 },
  { id: 'pane_cassetta', n: 'Pane in cassetta integrale', a: 'il pane', f: 'pane', s: 'dispensa', k: 250, p: 9, g: 4, c: 44, d: 15, conf: 400 },
  { id: 'piadina', n: 'Piadine', a: 'la piadina', f: 'pane', s: 'dispensa', k: 300, p: 8, g: 9, c: 48, d: 30, pz: 100 },
  { id: 'tortilla', n: 'Tortillas (wrap)', a: 'le tortillas', f: 'pane', s: 'dispensa', k: 300, p: 8, g: 7, c: 50, d: 30, pz: 60 },

  // ---- Pizza
  { id: 'pizza_surg', n: 'Pizza margherita surgelata', a: 'la pizza', f: 'pizza', s: 'surgelato', k: 240, p: 10, g: 8, c: 32, d: 180, pz: 350,
    cot: { forno: [12, '12 minuti a 220 °C, come indicato sulla confezione'] } },

  // ---- Olio e burro
  { id: 'olio', n: "Olio extravergine d'oliva", a: "l'olio", f: 'grassi', s: 'dispensa', k: 899, p: 0, g: 99.9, c: 0, d: 365, conf: 1000, base: true },
  { id: 'burro', n: 'Burro', a: 'il burro', f: 'grassi', s: 'fresco', k: 758, p: 0.8, g: 83.4, c: 1.1, d: 60, conf: 250, base: true },

  // ---- Sughi pronti
  { id: 'ragu', n: 'Ragù pronto', a: 'il ragù', f: 'sugo', s: 'dispensa', k: 110, p: 6.5, g: 7, c: 5, d: 365, conf: 180,
    cot: { padella: [5, '5 minuti in un pentolino'] } },
  { id: 'pesto', n: 'Pesto alla genovese', a: 'il pesto', f: 'sugo', s: 'dispensa', k: 500, p: 5, g: 50, c: 6, d: 365, conf: 190 },
  { id: 'passata', n: 'Passata di pomodoro', a: 'la passata', f: 'sugo', s: 'dispensa', k: 36, p: 1.6, g: 0.2, c: 6, d: 365, conf: 700,
    cot: { padella: [15, '15 minuti a fuoco basso con un pizzico di sale'] } },

  // ---- Colazione
  { id: 'cornetto_int', n: 'Cornetti integrali confezionati', a: 'il cornetto', f: 'colazione', s: 'dispensa', k: 390, p: 7, g: 17, c: 50, d: 60, pz: 44 },
  { id: 'pan_gocciole', n: 'Panini dolci con gocce di cioccolato', a: 'il panino dolce', f: 'colazione', s: 'dispensa', k: 360, p: 9, g: 10, c: 55, d: 60, pz: 40 },
  { id: 'fette_bisc', n: 'Fette biscottate integrali', a: 'le fette biscottate', f: 'colazione', s: 'dispensa', k: 380, p: 11, g: 6, c: 70, d: 120, pz: 10, conf: 300 },
  { id: 'avena', n: "Fiocchi d'avena", a: "l'avena", f: 'colazione', s: 'dispensa', k: 372, p: 11, g: 7, c: 60, d: 180, conf: 500 },

  // ---- Snack
  { id: 'barretta', n: 'Barrette proteiche', a: 'la barretta', f: 'snack', s: 'dispensa', k: 375, p: 35, g: 13, c: 32, d: 180, pz: 45 },
  { id: 'gallette', n: 'Gallette di riso', a: 'le gallette', f: 'snack', s: 'dispensa', k: 380, p: 8, g: 3, c: 81, d: 90, pz: 8, conf: 130 },
  { id: 'crackers', n: 'Crackers integrali', a: 'i crackers', f: 'snack', s: 'dispensa', k: 410, p: 10, g: 11, c: 65, d: 90, conf: 250 },
  { id: 'mandorle', n: 'Mandorle', a: 'le mandorle', f: 'snack', s: 'dispensa', k: 603, p: 22, g: 55, c: 4.6, d: 180, conf: 200 }
];
