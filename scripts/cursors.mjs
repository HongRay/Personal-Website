// Pixel-art cursor set. Usage: node scripts/cursors.mjs public/cursors
// Writes <name>.png (32x32) and <name>@2x.png (64x64) for every cursor below, and a mirrored
// <name>-flip pair for those that point: browsers drop a cursor that would cross the page's right edge.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

export const SIZE = 32;

/** One character per art pixel; '.' is transparent. */
export const PALETTE = {
  K: '#141a3a', // navy ink outline
  W: '#f4f6ff', // steel highlight
  H: '#d3dbee', // lit steel
  L: '#a9b3cc', // steel
  M: '#5f6a88', // steel shadow
  D: '#3d4668', // plate seams, sword fuller
  C: '#7fa3dc', // cool reflected blade edge
  Y: '#fff0a0', // gold highlight
  G: '#fabc2d', // crown gold: cuff band, sword guard and pommel
  g: '#c97a12', // gold in shadow
  B: '#3f8fe8', // slime blue: cuff rim, sword gem
  b: '#2563b8', // blue in shadow
  N: '#a4622f', // leather grip
  n: '#6b3a22', // leather in shadow
};

/** Hotspots are in art pixels, which are also CSS pixels; src/index.css repeats them. */
export const CURSORS = {
  arrow: {
    hotspot: [2, 2],
    art: [
      '..K.............................',
      '.KWK............................',
      '.KWWK...........................',
      '.KWWWK..........................',
      '.KWWWWK.........................',
      '.KWWWWWK........................',
      '.KWWWWWWK.......................',
      '.KWWWWWWWK......................',
      '.KWWWWWWWWK.....................',
      '.KWWWWWWWWWK....................',
      '.KWWWWWWWWWK....................',
      '.KWWWWWWWWWWK...................',
      '.KWWWWWWWWWWWK..................',
      '.KWWWWWWWWWWWWK.................',
      '.KWWWWWWWWWWWWWK................',
      '.KWWWWWWWWWWWWWLK...............',
      '.KWWWWWWWWWWWWLLLK..............',
      '.KWWWWWWWWWWWLLLLLK.............',
      '.KWWWWWWWWWWLLLLLLLK............',
      '.KWWWWWWWWWLLLLLLLLLK...........',
      '.KWWWWWWKWLLLLKKKKKK............',
      '.KWWWWWKKLLLLLLK................',
      '.KWWWWK..KLLLLLK................',
      '.KWWWK...KLLLLLLK...............',
      '.KWWK.....KLLLLLK...............',
      '.KWK......KLLLLLLK..............',
      '..K........KLLLLLK..............',
      '...........KLLLLLLK.............',
      '............KLLLKK..............',
      '............KLKK................',
      '.............K..................',
      '................................',
    ],
  },
  hand: {
    hotspot: [2, 2],
    art: [
      '................................',
      '..KKK...........................',
      '.KWWWK..........................',
      '.KHWHHK.........................',
      '.KLLHHHK......KKK...............',
      '..KLLHHHK....KWWWK..............',
      '...KLLHHHK..KWWWHKKKK...........',
      '....KLLHHHK.KWHHLKWWWK..........',
      '.....KLLHHDKKHHLLKWWHLKKK.......',
      '......KLLDHHKLLLLKHHLLKWWK......',
      '.......KDLHHHKLLMKHLLMKWHLK.....',
      '.......KLLLHHHKKKKKKKKKHLLK.....',
      '........KLLLHHHKWWWWWWHKLMK.....',
      '........KLLLLHHLKHWHHHMHKKK.....',
      '.........KLLLLLLKHDLLMLLLK......',
      '.....KK...KLLMMMKLLLMLLKKK......',
      '....KWWKK..KMMMKLLLMLLKGGKKK....',
      '...KWWWWWKKKKKKLLLMLLKYGGGKKK...',
      '...KLLHWWDWWWWHLMMLLKYYYGKHHHKK.',
      '...KMLLLDWWWWMMMHHHKGGYYKWHHHBBK',
      '....KMMMDLHWWWWHHHKGGGGKWWWHBBBK',
      '.....KKDMMMMLLLLLKgGGGKHHWWWBBK.',
      '.......KMMMMMMMMKgggGKLLHHWBBK..',
      '........KKMMMMMMKgggKLLLLHBBBK..',
      '..........KKKKMMKggKMLLLLBBBK...',
      '..............KKKKKMMMLLBBBK....',
      '.................KMMMMLBBBK.....',
      '..................KMMMbbBK......',
      '..................KMbbbKK.......',
      '...................KbbK.........',
      '....................KK..........',
      '................................',
    ],
  },
  grab: {
    hotspot: [16, 16],
    art: [
      '..............KK................',
      '.............KWWK....K..........',
      '.......KKK..KWWHHK..KWK.........',
      '......KWWHK.KHHLLK.KWHHK........',
      '......KHHHHKKLLHLLKKHHLK........',
      '......KLLHHMKLLLMMKMMMLK........',
      '......KLLLMHHKLMLLKHHLLK........',
      '...KK..KLMLHHKLLLLLKHLLK........',
      '..KWWKK.KLLLHHKLLLKKKLLK........',
      '.KWWHMWKKLLLLHHKKKWWWKKK........',
      '.KHLLMHWWKKLLLKKWWWWWWMK........',
      '.KLMMLHHHWWKKKWWWWWWWHMHK.......',
      '..KKMMLLLHHWWKWWWWHHHHMHK.......',
      '....KKMMLLLHKWWWHHWHHMLLLK......',
      '......KKMMLLKWHHHHDLLMLLLK......',
      '.....KK.KMMKWHHHHLLLMLLKKK......',
      '....KWWKKKKKWHHLLLLMLLKGGKK.....',
      '...KWWWWWKKWWHHLLLMLLKYGGGKKK...',
      '...KLLHWWDWWWWHLMMLLKYYYGKHHHKK.',
      '...KMLLLDWWWWMMMHHHKGGYYKWHHHBBK',
      '....KMMMDLHWWWWHHHKGGGGKWWWHBBBK',
      '.....KKDMMMMLLLLLKgGGGKHHWWWBBK.',
      '.......KMMMMMMMMKgggGKLLHHWBBK..',
      '........KKMMMMMMKgggKLLLLHBBBK..',
      '..........KKKKMMKggKMLLLLBBBK...',
      '..............KKKKKMMMLLBBBK....',
      '.................KMMMMLBBBK.....',
      '..................KMMMbbBK......',
      '..................KMbbbKK.......',
      '...................KbbK.........',
      '....................KK..........',
      '................................',
    ],
  },
  grabbing: {
    hotspot: [16, 16],
    art: [
      '................................',
      '................................',
      '................................',
      '................................',
      '..............KKK...............',
      '.............KWWWK..............',
      '............KWWWHKKKK...........',
      '.........KKKKWHHLKWWWK..........',
      '........KWWWKHHLLKWWHLKKK.......',
      '.......KWWWHKLLLLKHHLLKWWK......',
      '.......KWHHLKKLLMKHLLMKWHLK.....',
      '.......KHLLLLKKKKKKKKKKHLLK.....',
      '.......KLLLLLKWWWWWWWWHKLMK.....',
      '........KLLLMKHHHHWHHHMHKKK.....',
      '.........KKKKHHHLLDLLMLLLK......',
      '........KWWKHHHHLLLLMLLKKK......',
      '.......KWWHHKHHLLLLMLLKGGKKK....',
      '.......KWHHHLKKLLLMLLKYGGGKKK...',
      '.......KHHHDLLLKKKLLKYYYGKHHHKK.',
      '.......KLLDHHHLLLLKKGGYYKWHHHBBK',
      '........KLDLHHHHHHKGGGGKWWWHBBBK',
      '.........KLLLLLLLKgGGGKHHWWWBBK.',
      '..........KMMMMMKgggGKLLHHWBBK..',
      '...........KMMMMKgggKLLLLHBBBK..',
      '............KKKKKggKMLLLLBBBK...',
      '.................KKMMMLLBBBK....',
      '.................KMMMMLBBBK.....',
      '..................KMMMbbBK......',
      '..................KMbbbKK.......',
      '...................KbbK.........',
      '....................KK..........',
      '................................',
    ],
  },
  sword: {
    hotspot: [2, 2],
    art: [
      '................................',
      '..KK............................',
      '.KWWKKK.........................',
      '.KHWWHWKK.......................',
      '..KHDHHWWK......................',
      '..KLDDHHWWK.....................',
      '..KLLDDHHWWK....................',
      '...KLLDDHHWWK.........KKK.......',
      '...KCLLDDHHWWK.......KYYYK......',
      '....KCLLDDHHWWK......KYYGK......',
      '.....KCLLDDHHWWK.....KGGGGK.....',
      '......KCLLDDHHWWK.....KGYGK.....',
      '.......KCLLDDHHWWK....KYGGK.....',
      '........KCLLDDHHWWK...KYGGGK....',
      '.........KCLLDDHHWWK..KYYGGK....',
      '..........KCLLDDHHWWK.KYYGK.....',
      '...........KCLLDDHKKKKYYGgK.....',
      '............KCLLDKYYYYYGGgK.....',
      '.............KCLKYYYYYGGgK......',
      '..............KCKYYWBgggK.......',
      '...............KKYGBbggK........',
      '........KKK.....KYYggggKK.......',
      '.......KYYYKKKKKYYGGggKNNK......',
      '.......KYYYYYYYYYGGgKKNNnnK.....',
      '.......KGgGGYYYYGggK.KNnnNNKK...',
      '........KKggggggggK...KnNNKYYK..',
      '..........KKKggKKK.....KNKYYYGK.',
      '.............KK.........KYYYGGgK',
      '........................KGGGGggK',
      '.........................KGGggK.',
      '..........................KggK..',
      '...........................KK...',
    ],
  },
};

/** Catches typing slips: wrong row lengths, unknown colours, or a gap in the outline. */
function check(name, art) {
  if (art.length !== SIZE || art.some((row) => row.length !== SIZE)) throw new Error(`${name}: must be ${SIZE}x${SIZE}`);
  art.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === '.') return;
    if (!PALETTE[key]) throw new Error(`${name}: unknown colour ${key}`);
    if (key === 'K') return;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      if ((art[y + dy]?.[x + dx] ?? '.') === '.') throw new Error(`${name}: open outline at ${x},${y}`);
    }
  }));
}

/** Nearest-neighbour enlargement to raw RGBA. */
export function render(art, scale) {
  const side = SIZE * scale;
  const pixels = Buffer.alloc(side * side * 4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const color = PALETTE[art[Math.floor(y / scale)][Math.floor(x / scale)]];
    if (color) pixels.writeUInt32BE(parseInt(`${color.slice(1)}ff`, 16), (y * side + x) * 4);
  }
  return pixels;
}

function crc32(bytes) {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

export function encodePng(width, height, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  const rows = [];
  for (let y = 0; y < height; y++) rows.push(Buffer.from([0]), rgba.subarray(y * width * 4, (y + 1) * width * 4));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const [name, { art }] of Object.entries(CURSORS)) check(name, art);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = process.argv[2];
  if (!out) throw new Error('Usage: node scripts/cursors.mjs <output directory>');
  mkdirSync(out, { recursive: true });
  const flipped = ['arrow', 'hand', 'sword'].map((name) => [`${name}-flip`, { art: CURSORS[name].art.map((row) => [...row].reverse().join('')) }]);
  for (const [name, { art }] of [...Object.entries(CURSORS), ...flipped]) {
    writeFileSync(join(out, `${name}.png`), encodePng(SIZE, SIZE, render(art, 1)));
    writeFileSync(join(out, `${name}@2x.png`), encodePng(SIZE * 2, SIZE * 2, render(art, 2)));
  }
}
