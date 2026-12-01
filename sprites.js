// Sprites pixel art dessinés à la main : chaque lettre = une couleur de la palette.
// "mirror: true" = on ne dessine que la moitié gauche, la droite est le reflet.
const PAL = {
  K: '#1a1030', // contour
  H: '#9b4dff', h: '#6a2fc0', L: '#d2a6ff', // cheveux violets
  S: '#f4c9ad', s: '#d99c84', // peau
  E: '#3ef0ff', W: '#f4f0ff', M: '#d8487a', P: '#ff4fd8',
  J: '#2a2346', j: '#41376a', G: '#9aa3c7', g: '#5b6285',
  C: '#3ef0ff', c: '#1a9fb0', V: '#9b4dff', v: '#6a2fc0', l: '#c99bff',
  Y: '#ffd84f', O: '#ffa24f', R: '#ff5a7a', N: '#5dffa8', n: '#2fae6a', B: '#a0673f',
  T: '#ff4fd8',
};

const SPRITES = {
  // --- Vio : rockeuse cyberpunk aux longs cheveux violets (32x32) ---
  vio: { mirror: true, rows: [
    '................',
    '............KKKK',
    '..........KKHHHH',
    '.........KHHLLLH',
    '........KHHLLHHH',
    '.......KHHLHHHHH',
    '.......KHHHHHHHH',
    '......KHHHHHHhhH',
    '......KHHHHHhHHH',
    '......KHHHhHHSSS',
    '......KHHHhHSSSS',
    '......KHHHhSKKSS',
    '......KHHHhSKESS',
    '......KHHHhSPSSS',
    '......KHHHhSSSSs',
    '......KHHHhSSSSS',
    '......KHHHCSSSSM',
    '......KHHHhsSSSS',
    '......KHHHhhsSSS',
    '......KHHHHhhsSS',
    '......KHHHHHHHsS',
    '......KHHHHHHHCC',
    '....KKKHHHHHJjSS',
    '...KJJJHHHHHJJjT',
    '..KJJjJHHHHHJJJT',
    '.KJJjJJHHHHhJCJT',
    '.KJjJJJHHHHhJJJT',
    'KJJjJJJJHHhJJCJT',
    'KJjJJCJJJhJJJJJT',
    'KJJJJJJJJJJJCJJT',
    'KJjJJJJJJJJJJJJT',
    'KJJJJJJJJJJJJJJT',
  ]},
  // --- Chats (16x16) ---
  catBlack: { mirror: true, pal: { B: '#2b2740', E: '#c8ff5d', N: '#ff8fb0' }, rows: [
    '..K.....', '.KBK....', '.KBBK...', '.KBBBKKK', '.KBBBBBB', '.KBEKBBB', '.KBBBBBB', '..KBBBBN',
    '...KBBBB', '..KBBBBB', '.KBBBBBB', '.KBBBBBB', 'KBBBBBBB', 'KBBBBBBB', 'KBBKBBBB', '.KKKKKKK',
  ]},
  catCoon: { mirror: true, pal: { B: '#eeeaf6', g: '#9a98b0', E: '#3ef0ff', N: '#ff8fb0' }, rows: [
    '.KK.....', '.KgK....', '.KBgK...', '.KBBBKKK', '.KBBgBgB', '.KBEKBBB', 'KgBBBBBB', 'KgKBBBBN',
    '.KgWBBWB', '.KgBWWBB', 'KgBBWBBB', 'KgBBBBBB', 'KgBBBBBB', 'KBgBBBBB', 'KBBKBBBB', '.KKKKKKK',
  ]},
  // --- Icônes des stats (10x10) ---
  dumbbell: { mirror: true, rows: ['.....', '.KK..', 'KCCK.', 'KCCKK', 'KCCGG', 'KCCKK', 'KCCK.', '.KK..', '.....', '.....'] },
  bolt: { rows: ['....KKKK..', '...KYYYK..', '...KYYK...', '..KYYKKKK.', '..KYYYYYK.', '.KKKKYYK..', '....KYK...', '...KYK....', '...KK.....', '..........'] },
  book: { mirror: true, rows: ['.....', 'KKKK.', 'KWWWK', 'KWllK', 'KWWWK', 'KWllK', 'KWWWK', 'KVVVK', 'KKKKK', '.....'] },
  chip: { mirror: true, rows: ['..N.N', '.KKKK', 'NKggg', '.KgNN', 'NKgNn', '.KgNn', 'NKgNN', '.Kggg', '.KKKK', '..N.N'] },
  flame: { mirror: true, rows: ['....K', '...KO', '...KO', '..KOO', '.KOOY', '.KOYY', 'KOOYY', 'KOYWW', '.KOYW', '..KKK'] },
  mic: { mirror: true, rows: ['...KK', '..KPP', '..KPT', '..KPP', '..KGG', '.K.KK', '..K..', '...KK', '....K', '..KKK'] },
  heart: { mirror: true, rows: ['.....', '.KK..', 'KllK.', 'KlWlK', 'Kllll', 'Kllll', '.Klll', '..Kll', '...Kl', '....K'] },
  // --- Modules du vaisseau ---
  pot: { mirror: true, rows: ['...C.', '..C.C', '...C.', '.KKKK', 'KKGGG', 'K.KGG', '..KGG', '..Kgg', '...KK', '.....'] },
  toilet: { rows: ['KKKK......', 'KWWK......', 'KWWK......', 'KWWKKKKKK.', 'KWWWWWWWWK', '.KWWWWWWK.', '..KWWWWK..', '...KWWK...', '..KKKKKK..', '..........'] },
  drop: { mirror: true, rows: ['....K', '...KC', '...KC', '..KCC', '.KWCC', '.KWCC', 'KCCCC', 'KCCCC', '.KCCC', '..KKK'] },
  bed: { rows: ['..........', '..........', 'K.........', 'KWWK......', 'KWWVVVVVVK', 'KVVVVVVVVK', 'KvvvvvvvvK', 'KKKKKKKKKK', 'K........K', '..........'] },
  // --- Matos de la soute ---
  lamp: { mirror: true, rows: ['..KKK', '.KYYY', '.KYYY', 'KYYYY', 'KKKKK', '....K', '....K', '....K', '..KKK', '.KKKK'] },
  plant: { mirror: true, rows: ['....N', '.N.Nn', '.NnNN', '..NNn', '...Nn', '.KKKK', '.KOOO', '..KOO', '..KOO', '..KKK'] },
  frame: { mirror: true, rows: ['KKKKK', 'KBBBB', 'KBCCC', 'KBCCC', 'KBCCN', 'KBNNN', 'KBNNN', 'KBBBB', 'KKKKK', '.....'] },
  sofa: { mirror: true, rows: ['.....', '.....', '.KKKK', '.KVVV', 'KKVVV', 'KVKKK', 'KVlll', 'KVVVV', 'KKKKK', '.K...'] },
  fridge: { mirror: true, rows: ['.KKKK', '.KWWW', '.KWGW', '.KWGW', '.KKKK', '.KWWW', '.KWGW', '.KWWW', '.KWWW', '.KKKK'] },
  washer: { mirror: true, rows: ['KKKKK', 'KWCWW', 'KKKKK', 'KWWKK', 'KWKCC', 'KWKCW', 'KWKCC', 'KWWKK', 'KWWWW', 'KKKKK'] },
  microwave: { rows: ['..........', 'KKKKKKKKKK', 'KggggggKWK', 'KgCCCCgKGK', 'KgCCCCgKWK', 'KgCCCCgKGK', 'KggggggKWK', 'KKKKKKKKKK', '.K......K.', '..........'] },
  gamepad: { rows: ['..........', '..........', '.KKKKKKKK.', 'KVVVVVVVVK', 'KVgVVVVPVK', 'KgggVVPVCK', 'KVgVVVVCVK', 'KVVKKKKVVK', '.KK....KK.', '..........'] },
  computer: { mirror: true, rows: ['KKKKK', 'KCCCC', 'KCWCC', 'KCCCC', 'KCCCC', 'KKKKK', '...KK', '..KKK', 'KGGGG', 'KKKKK'] },
  candle: { mirror: true, rows: ['....Y', '...YO', '....Y', '...KK', '...KW', '...KW', '...KW', '..KKK', '.KGGG', '.KKKK'] },
  box: { mirror: true, rows: ['.....', 'KKKKK', 'KBBBY', 'KBBBY', 'KBBBY', 'KBBBB', 'KBBBB', 'KBBBB', 'KKKKK', '.....'] },
  star: { mirror: true, rows: ['....K', '...KY', '...KY', 'KKKYY', '.KYYY', '..KYY', '..KYY', '.KYK.', '.KK..', '.....'] },
  guitar: { rows: ['........KK', '.......KGK', '......KGK.', '.....KBK..', '..KKKBK...', '.KPPPK....', 'KPPKPPK...', 'KPPPPPK...', '.KPPPK....', '..KKK.....'] },
  cocktail: { mirror: true, rows: ['.....', 'KKKKK', 'KPPPP', '.KPPP', '..KPP', '...KC', '....K', '....K', '..KKK', '.....'] },
  // --- Interface ---
  chest: { mirror: true, rows: ['.....', '.KKKK', 'KBBBB', 'KBBBB', 'KKKKY', 'KBBKY', 'KBBBK', 'KBBBB', 'KKKKK', '.....'] },
  coin: { mirror: true, rows: ['..KKK', '.KCCC', 'KCWCC', 'KCWcc', 'KCCcC', 'KCCcC', 'KCCcc', 'KCCCC', '.KCCC', '..KKK'] },
  gift: { mirror: true, rows: ['..PP.', '...PP', 'KKKKP', 'KVVVP', 'KKKKP', '.KVVP', '.KVVP', '.KVVP', '.KKKK', '.....'] },
};

// Pictos proposés pour le matos et les récompenses
const ITEM_PICTOS = ['lamp', 'plant', 'frame', 'sofa', 'candle', 'fridge', 'washer', 'microwave', 'gamepad', 'computer', 'guitar', 'cocktail', 'box', 'star'];
const REWARD_PICTOS = ['gift', 'star', 'cocktail', 'gamepad', 'guitar', 'candle', 'book', 'heart', 'chest'];

const _spriteCache = {};
function spriteURL(name) {
  if (_spriteCache[name]) return _spriteCache[name];
  const sp = SPRITES[name];
  if (!sp) return '';
  const rows = sp.mirror ? sp.rows.map(r => r + r.split('').reverse().join('')) : sp.rows;
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const pal = Object.assign({}, PAL, sp.pal || {});
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.' || !pal[ch]) return;
    ctx.fillStyle = pal[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  return (_spriteCache[name] = c.toDataURL());
}
function sprite(name, size, cls = '') {
  return `<img class="px ${cls}" src="${spriteURL(name)}" width="${size}" height="${size}" alt="">`;
}
