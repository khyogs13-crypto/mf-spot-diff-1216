// SECOND CABINET content data: 6 museum cabinets, 24 curio kinds, 6 lie kinds.
// Every count the title and README claim is computed from these tables, never typed twice.

export const CURIO_KINDS = [
  'star', 'moon', 'key', 'bottle', 'flower', 'fish', 'shell', 'lantern',
  'rocket', 'cupcake', 'hat', 'boot', 'clock', 'gem', 'leaf', 'mushroom',
  'bell', 'kite', 'anchor', 'balloon', 'crown', 'umbrella', 'teapot', 'telescope',
];

// The six ways the curator can lie. Easy kinds arrive in the first puzzles,
// the hard kinds (nudge, flipped detail) only once the player has learned to look.
export const LIE_KINDS = ['recolored', 'resized', 'vanished', 'appeared', 'nudged', 'detail-flipped'];
export const LIE_LABELS = {
  recolored: 'repainted', resized: 'grown or shrunk', vanished: 'vanished',
  appeared: 'appeared from nowhere', nudged: 'nudged sideways', 'detail-flipped': 'detail flipped',
};

// Palettes are ordered around the hue wheel on purpose: a recolor jumps at
// least three palette steps, so it is always a real colour change, never a shade.
export const CABINETS = [
  {
    name: 'Tidepool Cabinet', keeper: 'keeper of shells', decor: 'waves',
    wall: ['#0b3b4d', '#07222e'], panel: '#e8f4ec', shelf: '#8a5a33', frame: '#5d3a1e',
    palette: ['#e4572e', '#f2a03d', '#f7d154', '#7fb069', '#2a9d8f', '#277da1', '#5e60ce', '#b565a7'],
  },
  {
    name: 'Night Market Cabinet', keeper: 'keeper of lanterns', decor: 'lanterns',
    wall: ['#2b1055', '#150826'], panel: '#fdf3e3', shelf: '#7c2d3e', frame: '#4a1525',
    palette: ['#ef476f', '#f78c6b', '#ffd166', '#a7c957', '#06d6a0', '#118ab2', '#6a4c93', '#e0aaff'],
  },
  {
    name: 'Greenhouse Cabinet', keeper: 'keeper of seedlings', decor: 'leaves',
    wall: ['#1d4331', '#0d2419'], panel: '#f4f7e8', shelf: '#6b4f2a', frame: '#3f2d16',
    palette: ['#d64545', '#e8833a', '#e9c46a', '#90be6d', '#43aa8b', '#4d96ff', '#7b5ea7', '#ef6f9c'],
  },
  {
    name: 'Toy Shelf Cabinet', keeper: 'keeper of wind-ups', decor: 'stars',
    wall: ['#27356e', '#131c3f'], panel: '#fff6e5', shelf: '#b5541e', frame: '#6e3310',
    palette: ['#e63946', '#f4842c', '#ffd23f', '#8ac926', '#2ec4b6', '#3a86ff', '#8338ec', '#ff5d8f'],
  },
  {
    name: 'Bakery Window Cabinet', keeper: 'keeper of crumbs', decor: 'stripes',
    wall: ['#5c2e1f', '#33170d'], panel: '#fff8ec', shelf: '#9c6644', frame: '#5f3d22',
    palette: ['#c9184a', '#e76f51', '#f4a261', '#a7c957', '#2a9d8f', '#457b9d', '#6d597a', '#e5989b'],
  },
  {
    name: 'Observatory Cabinet', keeper: 'keeper of comets', decor: 'orbits',
    wall: ['#101736', '#060a1e'], panel: '#eef1ff', shelf: '#3d4a7a', frame: '#232c4f',
    palette: ['#ff5964', '#ff9f45', '#ffe74c', '#6bf178', '#35a7ff', '#38618c', '#7b5ea7', '#ff70a6'],
  },
];

export const PUZZLES_PER_CABINET = 6;
export const CAMPAIGN_PUZZLES = CABINETS.length * PUZZLES_PER_CABINET; // 36

// Difficulty ladder inside every cabinet: denser shelves, more lies, harder lie kinds.
export const TIERS = [
  { cols: 4, rows: 3, lies: 3, seconds: 75, kinds: ['recolored', 'resized', 'vanished'] },
  { cols: 5, rows: 3, lies: 4, seconds: 80, kinds: ['recolored', 'resized', 'vanished', 'appeared'] },
  { cols: 5, rows: 4, lies: 5, seconds: 90, kinds: ['recolored', 'resized', 'vanished', 'appeared', 'nudged'] },
  { cols: 6, rows: 4, lies: 6, seconds: 95, kinds: LIE_KINDS },
  { cols: 6, rows: 5, lies: 7, seconds: 105, kinds: LIE_KINDS },
  { cols: 6, rows: 5, lies: 8, seconds: 110, kinds: LIE_KINDS },
];
