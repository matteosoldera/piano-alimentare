// Piatti mangiati fuori casa, per segnare uno sgarro. Valori per una porzione tipica da ristorante:
// k kcal, p proteine, g grassi, c carboidrati. Stime medie (le porzioni e l'olio dei cuochi cambiano molto):
// servono a dare la direzione, non il numero esatto. Le bevande alcoliche hanno calorie in più che non stanno nei macro.

window.FUORI_CAT = ['Pizzeria', 'Primi', 'Secondi', 'Contorni e pane', 'Panini e piatti veloci', 'Fast food', 'Sushi e cucina orientale', 'Dolci e bar', 'Bevande e aperitivo'];

window.FUORI_GENERICI = [
  { id: 'gen_leggero', n: 'Pasto fuori leggero', d: 'un piatto solo, o un secondo con contorno', k: 700, p: 35, g: 25, c: 80 },
  { id: 'gen_normale', n: 'Pasto fuori normale', d: 'primo e secondo, o antipasto e secondo', k: 1000, p: 45, g: 40, c: 110 },
  { id: 'gen_abbondante', n: 'Pasto fuori abbondante', d: 'più portate, dolce, vino', k: 1400, p: 60, g: 60, c: 150 }
];

window.FUORI = [
  // Pizzeria
  { id: 'pz_margherita', cat: 'Pizzeria', n: 'Pizza margherita', k: 850, p: 35, g: 28, c: 115 },
  { id: 'pz_marinara', cat: 'Pizzeria', n: 'Pizza marinara', k: 700, p: 20, g: 18, c: 115 },
  { id: 'pz_prosciutto', cat: 'Pizzeria', n: 'Pizza prosciutto cotto', k: 940, p: 45, g: 33, c: 116 },
  { id: 'pz_diavola', cat: 'Pizzeria', n: 'Pizza diavola', k: 990, p: 42, g: 40, c: 116 },
  { id: 'pz_capricciosa', cat: 'Pizzeria', n: 'Pizza capricciosa', k: 1000, p: 44, g: 39, c: 118 },
  { id: 'pz_4formaggi', cat: 'Pizzeria', n: 'Pizza quattro formaggi', k: 1150, p: 50, g: 55, c: 115 },
  { id: 'pz_verdure', cat: 'Pizzeria', n: 'Pizza alle verdure', k: 850, p: 30, g: 30, c: 115 },
  { id: 'pz_tonno', cat: 'Pizzeria', n: 'Pizza tonno e cipolla', k: 950, p: 50, g: 32, c: 115 },
  { id: 'pz_bufala', cat: 'Pizzeria', n: 'Pizza con mozzarella di bufala', k: 1000, p: 45, g: 40, c: 115 },
  { id: 'pz_wurstel', cat: 'Pizzeria', n: 'Pizza wurstel e patatine', k: 1200, p: 40, g: 55, c: 135 },
  { id: 'pz_calzone', cat: 'Pizzeria', n: 'Calzone', k: 1040, p: 48, g: 42, c: 118 },
  { id: 'pz_focaccia', cat: 'Pizzeria', n: 'Focaccia bianca (antipasto)', k: 500, p: 12, g: 18, c: 72 },

  // Primi
  { id: 'pr_carbonara', cat: 'Primi', n: 'Pasta alla carbonara', k: 800, p: 32, g: 35, c: 88 },
  { id: 'pr_amatriciana', cat: 'Primi', n: "Pasta all'amatriciana", k: 730, p: 25, g: 28, c: 95 },
  { id: 'pr_cacio', cat: 'Primi', n: 'Pasta cacio e pepe', k: 730, p: 28, g: 28, c: 92 },
  { id: 'pr_pomodoro', cat: 'Primi', n: 'Pasta al pomodoro', k: 540, p: 16, g: 12, c: 92 },
  { id: 'pr_ragu', cat: 'Primi', n: 'Pasta al ragù', k: 690, p: 28, g: 22, c: 95 },
  { id: 'pr_pesto', cat: 'Primi', n: 'Pasta al pesto', k: 745, p: 20, g: 33, c: 92 },
  { id: 'pr_vongole', cat: 'Primi', n: 'Spaghetti alle vongole', k: 600, p: 28, g: 15, c: 88 },
  { id: 'pr_scoglio', cat: 'Primi', n: 'Pasta allo scoglio', k: 640, p: 35, g: 15, c: 90 },
  { id: 'pr_lasagne', cat: 'Primi', n: 'Lasagne', k: 740, p: 35, g: 38, c: 65 },
  { id: 'pr_gnocchi_pom', cat: 'Primi', n: 'Gnocchi al pomodoro', k: 550, p: 12, g: 12, c: 98 },
  { id: 'pr_gnocchi_4f', cat: 'Primi', n: 'Gnocchi ai quattro formaggi', k: 850, p: 25, g: 42, c: 92 },
  { id: 'pr_risotto_funghi', cat: 'Primi', n: 'Risotto ai funghi', k: 640, p: 15, g: 22, c: 95 },
  { id: 'pr_risotto_milanese', cat: 'Primi', n: 'Risotto alla milanese', k: 680, p: 16, g: 25, c: 98 },
  { id: 'pr_ravioli', cat: 'Primi', n: 'Ravioli o tortelli burro e salvia', k: 690, p: 25, g: 32, c: 75 },
  { id: 'pr_brodo', cat: 'Primi', n: 'Tortellini in brodo', k: 445, p: 22, g: 15, c: 55 },
  { id: 'pr_pasta_fagioli', cat: 'Primi', n: 'Pasta e fagioli', k: 440, p: 18, g: 10, c: 70 },

  // Secondi
  { id: 'se_tagliata', cat: 'Secondi', n: 'Tagliata di manzo con rucola e grana', k: 545, p: 62, g: 32, c: 2 },
  { id: 'se_bistecca', cat: 'Secondi', n: 'Bistecca ai ferri', k: 595, p: 70, g: 35, c: 0 },
  { id: 'se_filetto', cat: 'Secondi', n: 'Filetto di manzo', k: 445, p: 50, g: 27, c: 0 },
  { id: 'se_cotoletta', cat: 'Secondi', n: 'Cotoletta alla milanese', k: 700, p: 40, g: 42, c: 40 },
  { id: 'se_scaloppine', cat: 'Secondi', n: 'Scaloppine al limone', k: 430, p: 38, g: 24, c: 15 },
  { id: 'se_pollo_arrosto', cat: 'Secondi', n: 'Pollo arrosto', k: 490, p: 50, g: 32, c: 0 },
  { id: 'se_pollo_ferri', cat: 'Secondi', n: 'Petto di pollo ai ferri', k: 290, p: 50, g: 10, c: 0 },
  { id: 'se_grigliata', cat: 'Secondi', n: 'Grigliata mista di carne', k: 895, p: 75, g: 65, c: 2 },
  { id: 'se_hamburger', cat: 'Secondi', n: 'Hamburger al piatto', k: 495, p: 40, g: 37, c: 0 },
  { id: 'se_salsiccia', cat: 'Secondi', n: 'Salsiccia ai ferri', k: 595, p: 30, g: 52, c: 2 },
  { id: 'se_spezzatino', cat: 'Secondi', n: 'Spezzatino con polenta', k: 770, p: 40, g: 30, c: 85 },
  { id: 'se_pesce_ferri', cat: 'Secondi', n: 'Branzino o orata ai ferri', k: 395, p: 45, g: 24, c: 0 },
  { id: 'se_salmone', cat: 'Secondi', n: 'Salmone ai ferri', k: 495, p: 45, g: 35, c: 0 },
  { id: 'se_tonno', cat: 'Secondi', n: 'Tonno scottato', k: 390, p: 50, g: 20, c: 3 },
  { id: 'se_fritto', cat: 'Secondi', n: 'Fritto misto di pesce', k: 840, p: 40, g: 48, c: 62 },
  { id: 'se_calamari', cat: 'Secondi', n: 'Frittura di calamari', k: 680, p: 30, g: 38, c: 55 },
  { id: 'se_polpo', cat: 'Secondi', n: 'Polpo con patate', k: 440, p: 35, g: 18, c: 35 },
  { id: 'se_parmigiana', cat: 'Secondi', n: 'Parmigiana di melanzane', k: 605, p: 25, g: 45, c: 25 },
  { id: 'se_caprese', cat: 'Secondi', n: 'Caprese con mozzarella di bufala', k: 550, p: 28, g: 46, c: 6 },
  { id: 'se_tagliere', cat: 'Secondi', n: 'Tagliere di salumi e formaggi (a persona)', k: 695, p: 45, g: 55, c: 5 },
  { id: 'se_bruschette', cat: 'Secondi', n: 'Bruschette al pomodoro (2)', k: 300, p: 8, g: 10, c: 45 },

  // Contorni e pane
  { id: 'co_patate_forno', cat: 'Contorni e pane', n: 'Patate al forno', k: 345, p: 5, g: 15, c: 48 },
  { id: 'co_patatine', cat: 'Contorni e pane', n: 'Patatine fritte', k: 440, p: 5, g: 22, c: 55 },
  { id: 'co_verdure', cat: 'Contorni e pane', n: 'Verdure grigliate', k: 150, p: 3, g: 11, c: 10 },
  { id: 'co_insalata', cat: 'Contorni e pane', n: 'Insalata mista condita', k: 100, p: 2, g: 8, c: 5 },
  { id: 'co_spinaci', cat: 'Contorni e pane', n: 'Spinaci al burro', k: 170, p: 5, g: 14, c: 6 },
  { id: 'co_pane', cat: 'Contorni e pane', n: 'Pane del cestino (2 fette)', k: 220, p: 7, g: 1, c: 46 },

  // Panini e piatti veloci
  { id: 'pv_insalatona', cat: 'Panini e piatti veloci', n: 'Insalatona con tonno o pollo', k: 550, p: 35, g: 32, c: 30 },
  { id: 'pv_piadina', cat: 'Panini e piatti veloci', n: 'Piadina crudo e squacquerone', k: 700, p: 30, g: 33, c: 70 },
  { id: 'pv_toast', cat: 'Panini e piatti veloci', n: 'Toast prosciutto e formaggio', k: 400, p: 20, g: 18, c: 40 },
  { id: 'pv_tramezzino', cat: 'Panini e piatti veloci', n: 'Tramezzino', k: 300, p: 12, g: 15, c: 30 },
  { id: 'pv_porchetta', cat: 'Panini e piatti veloci', n: 'Panino con porchetta', k: 600, p: 30, g: 28, c: 58 },
  { id: 'pv_kebab', cat: 'Panini e piatti veloci', n: 'Kebab', k: 800, p: 40, g: 38, c: 75 },
  { id: 'pv_poke', cat: 'Panini e piatti veloci', n: 'Poke bowl al salmone', k: 645, p: 32, g: 22, c: 80 },

  // Fast food
  { id: 'ff_burger', cat: 'Fast food', n: 'Panino hamburger grande', k: 540, p: 26, g: 28, c: 46 },
  { id: 'ff_doppio', cat: 'Fast food', n: 'Panino doppio hamburger', k: 785, p: 45, g: 45, c: 50 },
  { id: 'ff_cheese', cat: 'Fast food', n: 'Cheeseburger piccolo', k: 305, p: 15, g: 13, c: 32 },
  { id: 'ff_chicken', cat: 'Fast food', n: 'Panino con pollo impanato', k: 600, p: 27, g: 30, c: 55 },
  { id: 'ff_nuggets', cat: 'Fast food', n: 'Crocchette di pollo (9 pezzi)', k: 420, p: 22, g: 25, c: 26 },
  { id: 'ff_patatine', cat: 'Fast food', n: 'Patatine medie', k: 340, p: 4, g: 17, c: 43 },
  { id: 'ff_pub', cat: 'Fast food', n: 'Hamburger da pub con patatine', k: 1185, p: 50, g: 65, c: 100 },

  // Sushi e cucina orientale
  { id: 'su_misto', cat: 'Sushi e cucina orientale', n: 'Sushi misto (12 pezzi)', k: 550, p: 25, g: 10, c: 90 },
  { id: 'su_ayce', cat: 'Sushi e cucina orientale', n: 'Sushi a volontà (cena normale)', k: 1090, p: 50, g: 30, c: 155 },
  { id: 'su_sashimi', cat: 'Sushi e cucina orientale', n: 'Sashimi (15 fette)', k: 290, p: 45, g: 12, c: 0 },
  { id: 'su_uramaki', cat: 'Sushi e cucina orientale', n: 'Uramaki (8 pezzi)', k: 400, p: 14, g: 14, c: 55 },
  { id: 'su_tempura', cat: 'Sushi e cucina orientale', n: 'Uramaki fritti o in tempura (8 pezzi)', k: 495, p: 14, g: 22, c: 60 },
  { id: 'su_ravioli', cat: 'Sushi e cucina orientale', n: 'Ravioli al vapore (6)', k: 300, p: 12, g: 8, c: 45 },
  { id: 'su_cantonese', cat: 'Sushi e cucina orientale', n: 'Riso alla cantonese', k: 550, p: 15, g: 18, c: 82 },
  { id: 'su_mandorle', cat: 'Sushi e cucina orientale', n: 'Pollo alle mandorle', k: 440, p: 32, g: 25, c: 22 },
  { id: 'su_involtini', cat: 'Sushi e cucina orientale', n: 'Involtini primavera (2)', k: 295, p: 6, g: 16, c: 32 },
  { id: 'su_ramen', cat: 'Sushi e cucina orientale', n: 'Ramen', k: 640, p: 30, g: 22, c: 80 },
  { id: 'su_padthai', cat: 'Sushi e cucina orientale', n: 'Pad thai', k: 695, p: 25, g: 25, c: 92 },

  // Dolci e bar
  { id: 'do_tiramisu', cat: 'Dolci e bar', n: 'Tiramisù', k: 455, p: 8, g: 30, c: 38 },
  { id: 'do_pannacotta', cat: 'Dolci e bar', n: 'Panna cotta', k: 350, p: 4, g: 24, c: 30 },
  { id: 'do_gelato', cat: 'Dolci e bar', n: 'Gelato (coppetta, 2 gusti)', k: 250, p: 4, g: 10, c: 36 },
  { id: 'do_cannolo', cat: 'Dolci e bar', n: 'Cannolo siciliano', k: 400, p: 8, g: 22, c: 42 },
  { id: 'do_cioccolato', cat: 'Dolci e bar', n: 'Torta al cioccolato (fetta)', k: 450, p: 6, g: 26, c: 48 },
  { id: 'do_crostata', cat: 'Dolci e bar', n: 'Crostata (fetta)', k: 350, p: 5, g: 13, c: 53 },
  { id: 'do_cornetto', cat: 'Dolci e bar', n: 'Cornetto al bar', k: 300, p: 6, g: 15, c: 35 },
  { id: 'do_cappuccino', cat: 'Dolci e bar', n: 'Cappuccino', k: 95, p: 5, g: 4, c: 9 },

  // Bevande e aperitivo
  { id: 'be_birra_media', cat: 'Bevande e aperitivo', n: 'Birra media (0,4 l)', k: 170, p: 1.5, g: 0, c: 14 },
  { id: 'be_birra_piccola', cat: 'Bevande e aperitivo', n: 'Birra piccola (0,2 l)', k: 85, p: 0.8, g: 0, c: 7 },
  { id: 'be_vino', cat: 'Bevande e aperitivo', n: 'Bicchiere di vino', k: 100, p: 0, g: 0, c: 1 },
  { id: 'be_spritz', cat: 'Bevande e aperitivo', n: 'Spritz', k: 180, p: 0, g: 0, c: 15 },
  { id: 'be_cocktail', cat: 'Bevande e aperitivo', n: 'Cocktail', k: 220, p: 0, g: 0, c: 20 },
  { id: 'be_bibita', cat: 'Bevande e aperitivo', n: 'Bibita zuccherata (lattina)', k: 140, p: 0, g: 0, c: 35 },
  { id: 'be_stuzzichini', cat: 'Bevande e aperitivo', n: 'Stuzzichini da aperitivo', k: 445, p: 10, g: 25, c: 45 }
];
