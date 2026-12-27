/* 每一頁不同的背景小物。
   DECO 裡：sky 是天空裡的東西，ground 是路邊的東西（名稱@左右位置，0 最左、1 最右）。
   data.js 的每一章用 deco: '名稱' 指定要哪一組。 */
const DECO = {
  chat:    { sky: ['chat'], ground: 'flower@.04 flower@.2 tree@.32 flower@.47 flower@.63 tree@.8 flower@.95' },
  party:   { sky: ['bunting', 'balloons'], ground: 'gift@.04 gift2@.3 cake@.44 gift@.6 gift2@.78 gift@.96' },
  bday:    { sky: ['bunting', 'balloons', 'confetti'], ground: 'gift@.04 flower@.3 gift2@.36 gift@.88 gift2@.96' },
  taiwan:  { sky: [], ground: 'turbine@.05 pavilion@.18 flower@.29 turbine@.56 tree@.67 tree@.76 turbine@.88 flower@.95' },
  flying:  { sky: ['clouds'], ground: 'wave@.06 wave@.2 wave@.34 wave@.48 wave@.62 wave@.78 wave@.93' },
  malaysia:{ sky: ['hearts'], ground: 'palm@.03 dun@.17 flower@.27 cafe@.59 cat@.77 palm@.88 flower@.95' },
  sunny:   { sky: ['rainbow'], ground: 'hydrangea@.04 sunflower@.1 tree@.24 hydrangea@.36 sunflower@.66 tree@.8 hydrangea@.95' },
  street:  { sky: ['shoot'], ground: 'lamp@.05 bench@.3 lamp@.45 pine@.62 lamp@.75 bench@.93' },
  miss:    { sky: ['hearts'], ground: 'flower@.05 lamp@.3 flower@.42 bench@.55 lamp@.72 flower@.94' },
  sakura:  { sky: [], ground: 'sakura@.03 flower@.2 sakura@.36 flower@.5 sakura@.66 flower@.8 sakura@.97' },
  sunmoon: { sky: ['shoot'], ground: 'sunflower@.04 sunflower@.09 sunflower@.36 sunflower@.41 flower@.6 flower@.75 flower@.93' },
  sing:    { sky: ['staff', 'spots'], ground: 'speaker@.04 lamp@.18 speaker@.58 lamp@.74 speaker@.96' },
  cafe:    { sky: [], ground: 'tree@.03 flower@.2 table@.47 cafe@.62 table@.76 tree@.97' },
  sea:     { sky: ['sea'], ground: 'palm@.04 flower@.2 palm@.28 palm@.68 flower@.82 palm@.96' },
  home:    { sky: [], ground: 'pine@.04 house@.16 lamp@.32 hydrangea@.66 house@.8 pine@.96' },
  forest:  { sky: ['leaves'], ground: 'maple@.03 pine@.14 maple@.28 pine@.62 maple@.74 pine@.86 maple@.97' },
  rain:    { sky: [], ground: 'hydrangea@.04 hydrangea@.1 lamp@.24 hydrangea@.36 hydrangea@.66 lamp@.8 hydrangea@.95' },
  apart:   { sky: ['sea'], ground: 'signTW@.05 house@.16 palm@.3 palm@.76 signMY@.94 house@.84' },
  bedtime: { sky: ['shoot'], ground: 'house@.06 pine@.17 lamp@.3 hydrangea@.44 house@.76 pine@.88 lamp@.97' },
  shiba:   { sky: ['bones'], ground: 'shiba@.06 fence@.2 flower@.32 shiba@.5 flower@.84 shiba@.95' },
  meadow:  { sky: ['rainbow'], ground: 'fence@.05 flower@.14 tree@.28 flower@.42 fence@.56 flower@.88 tree@.96' },
  album:   { sky: ['hearts'], ground: 'sakura@.04 flower@.2 lamp@.36 flower@.5 sakura@.64 lamp@.94' },
  xmas:    { sky: ['bulbs', 'sleigh', 'forest'], ground: 'xtree@.04 gift@.09 snowman@.2 lamp@.31 xtree@.42 gift2@.47 gift@.6 snowman@.68 xtree@.95 gift2@.91' },
  hundred: { sky: ['bunting', 'balloons', 'confetti'], ground: 'gift@.04 sakura@.16 cake@.34 gift2@.5 sakura@.66 gift@.78 cake@.97' },
  film:    { sky: ['spots', 'shoot'], ground: 'lamp@.04 flower@.2 lamp@.36 flower@.52 lamp@.7' },
  last:    { sky: ['shoot', 'hearts'], ground: 'house@.05 pine@.15 lamp@.28 flower@.4 lamp@.52 flower@.64 pine@.78' },
};

const Deco = (() => {
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); c.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  const COL = ['#ec7f6c', '#ffd58a', '#8fb4ff', '#f3a3b5', '#8fcf9f'];
  const blink = (t, i) => Math.sin(t * 2.4 + i * 1.9) > -.25;

  const leafy = (a, b, dots) => (c, x, g) => {
    R(c, '#5a3a30', x - 1, g - 10, 3, 10); R(c, '#5a3a30', x + 2, g - 12, 2, 2);
    disc(c, x, g - 18, 7, a); disc(c, x - 6, g - 14, 5, a); disc(c, x + 6, g - 14, 5, a);
    disc(c, x - 2, g - 21, 4, b); disc(c, x + 5, g - 16, 2, b);
    if (dots) [[-7, -13], [3, -20], [0, -13], [8, -13]].forEach(([i, j]) => R(c, dots, x + i, g + j, 1, 1));
  };
  function xtree(c, x, g, t, h = 25) {
    R(c, '#6b4133', x - 1, g - 3, 3, 3);
    for (let j = 0; j < h - 3; j++) {
      const k = j % 6, w = Math.floor((Math.floor(j / 6) * 2.4 + k * 1.1) * .95) + 1;
      R(c, k > 3 ? '#28604a' : '#38805f', x - w, g - h + j, w * 2 + 1, 1);
      if (k === 5) { R(c, '#eef5fa', x - w, g - h + j, 3, 1); R(c, '#eef5fa', x + w - 2, g - h + j, 3, 1); }
      if (k === 2 || k === 4) { const p = ((j * 7) % (w * 2 + 1)) - w; R(c, blink(t, j) ? COL[j % 4] : '#1f4d3b', x + p, g - h + j, 1, 1); if (w > 4) R(c, blink(t, j + 3) ? COL[(j + 2) % 4] : '#1f4d3b', x - p, g - h + j, 1, 1); }
    }
    R(c, '#ffd76a', x - 1, g - h - 2, 3, 1); R(c, '#ffd76a', x, g - h - 3, 1, 3);
  }
  const gift = (a, b) => (c, x, g) => { R(c, a, x - 4, g - 7, 9, 7); R(c, b, x, g - 7, 1, 7); R(c, b, x - 4, g - 5, 9, 1); R(c, b, x - 2, g - 9, 2, 2); R(c, b, x + 1, g - 9, 2, 2); };
  const sign = (a, b) => (c, x, g) => { R(c, '#6b4133', x, g - 12, 2, 12); R(c, '#fff6e6', x - 8, g - 20, 18, 9); R(c, a, x - 8, g - 20, 18, 2); R(c, b, x - 4, g - 16, 2, 2); R(c, b, x - 1, g - 16, 2, 2); R(c, b, x - 4, g - 15, 5, 2); R(c, b, x - 3, g - 13, 3, 1); R(c, a, x + 4, g - 16, 4, 1); R(c, a, x + 4, g - 14, 3, 1); };

  const ITEM = {
    xtree, gift: gift('#c8393f', '#ffd76a'), gift2: gift('#3f7a5a', '#fff0d8'),
    tree: leafy('#5f9f62', '#7fbb75'), sakura: leafy('#ee9fb4', '#f9c6d1', '#fff'), maple: leafy('#cf6a3a', '#e8974a', '#ffd58a'),
    signTW: sign('#5f86d8', '#d95f50'), signMY: sign('#e0a03e', '#d95f50'),
    pine(c, x, g) { R(c, '#4a3230', x - 1, g - 3, 3, 3); for (let j = 0; j < 20; j++) { const w = Math.floor(j / 5) + j % 5 + 1; R(c, j % 5 > 3 ? '#2d5a50' : '#3d7463', x - w, g - 23 + j, w * 2 + 1, 1); } },
    palm(c, x, g) {
      for (let j = 0; j < 20; j++) R(c, j % 3 ? '#8a5f42' : '#6f4a35', x + Math.round(Math.sin(j / 9) * 3), g - j - 1, 2, 1);
      const X = x + 3, Y = g - 21; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { R(c, '#3f8a63', X + s * i, Y + Math.round(i * i / 11), 2, 2); R(c, '#58a877', X + s * Math.round(i * .75), Y - 3 + Math.round(i * i / 16), 2, 1); }
      R(c, '#7a4a38', X - 1, Y + 2, 2, 2);
    },
    snowman(c, x, g) {
      disc(c, x, g - 5, 5, '#dfe8f4'); disc(c, x - 1, g - 5, 4, '#fff'); disc(c, x, g - 13, 3, '#fff');
      R(c, '#c8393f', x - 3, g - 10, 7, 2); R(c, '#c8393f', x + 2, g - 9, 2, 4);
      R(c, '#2b1d28', x - 1, g - 14, 1, 1); R(c, '#2b1d28', x + 2, g - 14, 1, 1); R(c, '#f0a042', x + 1, g - 13, 3, 1);
      R(c, '#33232f', x - 4, g - 17, 9, 1); R(c, '#33232f', x - 2, g - 21, 5, 4); R(c, '#2b1d28', x, g - 6, 1, 1); R(c, '#2b1d28', x, g - 4, 1, 1);
    },
    lamp(c, x, g) { disc(c, x, g - 22, 6, 'rgba(255,222,140,.28)'); R(c, '#33232f', x, g - 20, 1, 20); R(c, '#33232f', x - 1, g - 2, 3, 2); R(c, '#33232f', x - 2, g - 26, 5, 1); R(c, '#ffe39a', x - 2, g - 25, 5, 5); R(c, '#33232f', x - 2, g - 20, 5, 1); },
    bench(c, x, g) { R(c, '#8a5638', x - 8, g - 9, 17, 2); R(c, '#8a5638', x - 8, g - 6, 17, 2); R(c, '#33232f', x - 7, g - 9, 1, 9); R(c, '#33232f', x + 7, g - 9, 1, 9); },
    flower(c, x, g, t, i = 0) { [[-5, 5, 0], [0, 8, 1], [5, 4, 3]].forEach(([d, h, k]) => { R(c, '#4f8a55', x + d, g - h, 1, h); const q = COL[(k + i) % 4]; R(c, q, x + d - 1, g - h - 2, 3, 1); R(c, q, x + d, g - h - 3, 1, 3); R(c, '#fff6e6', x + d, g - h - 2, 1, 1); }); },
    sunflower(c, x, g) { R(c, '#4f8a55', x, g - 14, 1, 14); R(c, '#4f8a55', x + 1, g - 7, 3, 1); R(c, '#4f8a55', x - 3, g - 5, 3, 1); disc(c, x, g - 17, 4, '#ffc53d'); disc(c, x, g - 17, 2, '#7a4a28'); },
    hydrangea(c, x, g) { disc(c, x, g - 4, 5, '#4f8570'); [[-4, -6, '#8f9fe0'], [2, -8, '#b19be0'], [5, -4, '#8fb4ff']].forEach(([i, j, q]) => { disc(c, x + i, g + j, 2, q); R(c, '#eef0ff', x + i, g + j, 1, 1); }); },
    cake(c, x, g, t) { R(c, '#fff6e6', x - 8, g - 7, 17, 7); R(c, '#f3a3b5', x - 8, g - 7, 17, 2); for (let i = -7; i < 8; i += 4) R(c, '#f3a3b5', x + i, g - 5, 2, 1); R(c, '#fff6e6', x - 5, g - 13, 11, 6); R(c, '#ec7f6c', x - 5, g - 13, 11, 2); R(c, '#8fb4ff', x, g - 17, 1, 4); R(c, '#ffd15a', x, g - 19 - (Math.floor(t * 5) % 2), 1, 2 + (Math.floor(t * 5) % 2)); },
    speaker(c, x, g, t) { const b = Math.floor(t * 4) % 2; R(c, '#33232f', x - 6, g - 21, 13, 21); R(c, '#54465f', x - 5, g - 20, 11, 19); disc(c, x, g - 7, 4, '#2b1d28'); disc(c, x, g - 7, 1 + b, '#ec7f6c'); disc(c, x, g - 16, 2, '#2b1d28'); R(c, '#ffd58a', x, g - 16, 1, 1); },
    table(c, x, g, t) { R(c, '#8a5638', x - 7, g - 9, 15, 2); R(c, '#6b4133', x, g - 7, 1, 7); R(c, '#6b4133', x - 3, g - 1, 7, 1); for (const d of [-4, 3]) { R(c, '#fff6e6', x + d, g - 12, 3, 3); R(c, 'rgba(255,255,255,.7)', x + d + 1 + (Math.floor(t * 2) % 2), g - 15, 1, 2); } },
    cafe(c, x, g) {
      R(c, '#f7e3c4', x - 17, g - 22, 35, 22); R(c, '#7a4a38', x - 17, g - 28, 35, 6); disc(c, x, g - 25, 2, '#fff6e6'); R(c, '#fff6e6', x + 3, g - 26, 1, 2);
      for (let i = 0; i < 9; i++) R(c, i % 2 ? '#fff6e6' : '#d95f50', x - 18 + i * 4, g - 22, 4, 5);
      R(c, '#7a4a38', x - 4, g - 13, 9, 13); R(c, '#ffe39a', x - 2, g - 11, 5, 6); for (const d of [-14, 8]) { R(c, '#7a4a38', x + d, g - 14, 7, 8); R(c, '#ffe39a', x + d + 1, g - 13, 5, 6); }
    },
    // 台中公園湖心亭
    pavilion(c, x, g) {
      R(c, '#5f97c4', x - 15, g - 2, 31, 3); R(c, 'rgba(255,255,255,.6)', x - 12, g - 1, 5, 1); R(c, 'rgba(255,255,255,.6)', x + 6, g, 6, 1);
      for (const d of [-6, 6]) {
        R(c, '#fff6e6', x + d - 5, g - 4, 11, 2); for (const p of [-5, -1, 1, 5]) R(c, '#f1dcc0', x + d + p, g - 11, 1, 7); R(c, '#7a4a38', x + d - 4, g - 6, 9, 1);
        for (let j = 0; j < 5; j++) R(c, j === 4 ? '#8f3d38' : '#c8604a', x + d - 2 - j, g - 16 + j, 5 + j * 2, 1);
        R(c, '#f1dcc0', x + d - 2, g - 18, 5, 2); for (let j = 0; j < 4; j++) R(c, j === 3 ? '#8f3d38' : '#d97358', x + d - j, g - 22 + j, 1 + j * 2, 1); R(c, '#ffd76a', x + d, g - 24, 1, 2);
      }
    },
    // 高美濕地的風車
    turbine(c, x, g, t) {
      R(c, '#eef2f6', x, g - 30, 2, 30); R(c, '#c5d0da', x + 1, g - 30, 1, 30);
      for (let k = 0; k < 3; k++) { const a = t * 1.1 + k * Math.PI * 2 / 3; for (let r = 1; r < 13; r++) R(c, r > 10 ? '#ec7f6c' : '#fff', x + Math.cos(a) * r, g - 31 + Math.sin(a) * r, r < 5 ? 2 : 1, r < 5 ? 2 : 1); }
      R(c, '#9fb0bf', x, g - 32, 2, 2);
    },
    // 古晉的砂拉越州議會大廈：金色傘形屋頂
    dun(c, x, g) {
      R(c, '#fff0d2', x - 13, g - 5, 27, 5); R(c, '#e6cfa4', x - 13, g - 5, 27, 1); for (let i = -11; i < 13; i += 4) R(c, '#b98a4a', x + i, g - 3, 2, 3);
      R(c, '#fff6e6', x - 9, g - 11, 19, 6); for (let i = -7; i < 9; i += 3) R(c, '#ffe39a', x + i, g - 10, 1, 4);
      for (let j = 0; j < 13; j++) { const w = Math.round(11 * (j / 12) ** 1.35); R(c, j % 4 === 3 ? '#c98a2c' : '#f0b941', x - w, g - 24 + j, w * 2 + 1, 1); }
      R(c, '#fff0b8', x - 1, g - 21, 1, 4); R(c, '#c98a2c', x, g - 30, 1, 6); R(c, '#ffe39a', x, g - 31, 1, 1);
    },
    // 貓城古晉的招財貓雕像，會揮手
    cat(c, x, g, t) {
      const k = '#33232f', w = '#fffaf0', up = Math.floor(t * 2.4) % 2;
      R(c, '#b98a4a', x - 8, g - 4, 17, 4); R(c, '#d9ae6a', x - 8, g - 4, 17, 1);
      R(c, w, x - 5, g - 13, 11, 9); R(c, '#e6d8c8', x + 4, g - 12, 2, 8); R(c, w, x - 6, g - 7, 13, 3);
      R(c, w, x - 6, g - 23, 13, 10); R(c, w, x - 6, g - 26, 3, 3); R(c, w, x + 4, g - 26, 3, 3); R(c, '#f7b6b0', x - 5, g - 24, 1, 2); R(c, '#f7b6b0', x + 5, g - 24, 1, 2);
      R(c, k, x - 3, g - 19, 2, 2); R(c, k, x + 3, g - 19, 2, 2); R(c, '#ec7f6c', x, g - 17, 2, 1); R(c, k, x - 1, g - 15, 4, 1); for (const s of [-8, 6]) { R(c, k, x + s, g - 18, 3, 1); R(c, k, x + s, g - 16, 3, 1); }
      R(c, '#c8393f', x - 5, g - 13, 11, 2); R(c, '#ffd76a', x, g - 12, 2, 2);
      R(c, w, x + 7, g - 19 - up * 2, 3, 7 + up * 2); R(c, '#f7b6b0', x + 8, g - 18 - up * 2, 1, 1);
    },
    wave(c, x, g, t) { const s = Math.round(Math.sin(t * 1.4) * 2); R(c, 'rgba(255,255,255,.75)', x - 7 + s, g - 1, 6, 1); R(c, 'rgba(255,255,255,.75)', x - 4 + s, g - 2, 3, 1); R(c, 'rgba(255,255,255,.5)', x + 4 - s, g + 2, 7, 1); },
    house(c, x, g) { R(c, '#f1dcc0', x - 9, g - 13, 19, 13); for (let j = 0; j < 8; j++) R(c, j === 7 ? '#8f3d38' : '#b9574d', x - 3 - j, g - 21 + j, 7 + j * 2, 1); R(c, '#8f3d38', x + 4, g - 24, 3, 5); R(c, '#7a4a38', x - 2, g - 8, 5, 8); for (const d of [-7, 5]) R(c, '#ffdf8a', x + d, g - 10, 3, 4); disc(c, x, g - 16, 1, '#ffdf8a'); },
    fence(c, x, g) { R(c, '#e8cfa4', x - 11, g - 7, 23, 2); R(c, '#e8cfa4', x - 11, g - 3, 23, 1); for (let i = -10; i < 12; i += 5) { R(c, '#fff0d2', x + i, g - 10, 2, 10); } },
    shiba(c, x, g, t) {
      const w = Math.floor(t * 4) % 2, o = '#e59a4f', k = '#33232f';
      R(c, o, x - 9 - w, g - 12, 3, 3); R(c, '#fff3e0', x - 8 - w, g - 11, 1, 1);
      R(c, o, x - 7, g - 9, 12, 7); R(c, '#fff3e0', x - 1, g - 6, 6, 4); for (const d of [-6, -3, 2, 4]) R(c, '#fff3e0', x + d, g - 2, 2, 2);
      R(c, o, x - 1, g - 17, 10, 9); R(c, o, x - 1, g - 19, 3, 2); R(c, o, x + 6, g - 19, 3, 2); R(c, '#fff3e0', x + 1, g - 12, 6, 4); R(c, k, x + 1, g - 14, 1, 1); R(c, k, x + 6, g - 14, 1, 1); R(c, k, x + 3, g - 12, 2, 1); R(c, '#ec7f6c', x + 3, g - 10, 2, 2);
      R(c, '#c8393f', x - 1, g - 8, 8, 1);
    },
  };

  /* 天空裡的東西：W×H 是低解析度畫布，hz 是地平線 */
  const garland = (W, H, y0, fn) => { const span = 56, n = Math.ceil(W / span) + 1; for (let s = 0; s < n; s++) for (let k = 0; k < 8; k++) { const u = k / 8; fn(Math.floor((s + u) * span), Math.floor(y0 + Math.sin(u * Math.PI) * 9), s * 8 + k); } };
  const SKYITEM = {
    clouds(c, W, H, hz, t) { for (let i = 0; i < 9; i++) { const w = 26 + i * 13 % 30, sp = 16 + i * 7 % 22, x = Math.floor(W + 60 - (t * sp + i * 97) % (W + 130)), y = Math.floor((.06 + i * .37 % .82) * hz); R(c, 'rgba(255,252,246,.85)', x, y, w, 5); R(c, 'rgba(255,252,246,.85)', x + 5, y - 4, w * .42, 4); R(c, 'rgba(255,252,246,.85)', x + w * .45, y - 6, w * .3, 6); R(c, 'rgba(255,252,246,.55)', x + 4, y + 5, w - 9, 2); } },
    bunting(c, W, H) { garland(W, H, 3, (x, y, i) => { R(c, '#7a5a5a', x, y, 7, 1); for (let j = 0; j < 5; j++) R(c, COL[i % 5], x + 1 + Math.ceil(j / 2), y + 1 + j, 5 - Math.ceil(j / 2) * 2 || 1, 1); }); },
    bulbs(c, W, H, hz, t) { garland(W, H, 3, (x, y, i) => { R(c, '#2f5a48', x, y, 7, 1); const on = blink(t, i); if (on) disc(c, x + 3, y + 3, 3, 'rgba(255,220,140,.22)'); R(c, on ? COL[i % 4] : '#5a5478', x + 2, y + 1, 3, 4); }); },
    balloons(c, W, H, hz, t) { [[.04, .3], [.1, .5], [.5, .14], [.9, .46], [.96, .28]].forEach(([x, y, ], i) => { const X = Math.floor(x * W + Math.sin(t * .5 + i) * 3), Y = Math.floor(y * H + Math.sin(t * .8 + i * 2) * 5); for (let j = 0; j < 14; j++) R(c, 'rgba(90,60,70,.6)', X + Math.round(Math.sin(j / 3 + t) * 1), Y + 8 + j, 1, 1); disc(c, X, Y, 6, COL[i]); R(c, COL[i], X - 1, Y + 7, 3, 1); R(c, 'rgba(255,255,255,.7)', X - 3, Y - 4, 2, 2); }); },
    confetti(c, W, H, hz, t) { for (let i = 0; i < 46; i++) R(c, COL[i % 5], (i * 67.3 + Math.sin(t + i) * 5) % W, (i * 41.7 + t * (9 + i % 5 * 2)) % H, 1 + i % 2, 2); },
    hearts(c, W, H, hz, t) { for (let i = 0; i < 9; i++) { const u = (t * .03 + i / 9) % 1; c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * .75; Pixel.heart(c, Math.floor(((i * .37 + .06) % 1) * W + Math.sin(t * .6 + i) * 5), Math.floor(hz * (1 - u)), i % 2 ? '#f7b6b0' : '#ec7f6c', i % 3 > 0); c.restore(); } },
    chat(c, W, H, hz, t) { [[.03, .42], [.91, .5], [.5, .1], [.95, .2]].forEach(([x, y], i) => { const X = Math.floor(x * W), Y = Math.floor(y * H + Math.sin(t * .9 + i * 2) * 4); R(c, '#fffaf0', X, Y, 17, 11); R(c, '#fffaf0', X + (i % 2 ? 11 : 3), Y + 11, 3, 2); if (i % 2) Pixel.heart(c, X + 5, Y + 3, '#ec7f6c'); else for (let k = 0; k < 3; k++) R(c, '#7c6272', X + 4 + k * 4, Y + 5 - (Math.floor(t * 3) % 3 === k ? 1 : 0), 2, 2); }); },
    staff(c, W, H, hz, t) {
      const wave = (x, l) => Math.floor(H * .1 + l * 5 + Math.sin(x * .03 + t * .5) * 8);
      for (let l = 0; l < 5; l++) for (let x = 0; x < W; x += 3) R(c, 'rgba(255,240,214,.4)', x, wave(x, l), 3, 1);
      for (let i = 0; i < 9; i++) { const x = Math.floor((i * W / 9 + t * 7) % (W + 10)) - 8; Pixel.note(c, x, wave(x, i * 2 % 4) - 3, COL[i % 4]); }
    },
    spots(c, W, H, hz, t) { [[.08, 1], [.92, -1]].forEach(([x, s], k) => { const sw = Math.sin(t * .6 + k * 2) * .18; for (let j = 0; j < hz; j += 2) { const w = 3 + j * .16; R(c, 'rgba(255,232,170,.13)', x * W + s * j * (.35 + sw) - w / 2, j, Math.ceil(w), 2); } }); },
    shoot(c, W, H, hz, t) { for (const k of [0, 1]) { const u = ((t + k * 3.7) % 7) / 1.1; if (u < 1) for (let i = 0; i < 16; i++) R(c, `rgba(255,246,214,${(1 - i / 16) * (1 - u * .6)})`, W * (.35 + k * .5) - u * 90 + i * 2, H * .08 + u * 45 - i, 2, 1); } },
    sea(c, W, H, hz, t) {
      const y0 = hz - 6; R(c, '#5a7fb0', 0, y0, W, H - y0); R(c, '#4a6c9e', 0, y0 + 12, W, H - y0);
      for (let i = 0; i < 46; i++) { const y = y0 + 1 + (i * 5) % 26; R(c, i % 4 ? 'rgba(255,255,255,.28)' : 'rgba(255,214,140,.75)', (i * 53 + Math.sin(t * .8 + i) * 5 + (i % 4 ? 0 : W * .17 - i * 53 + (i % 5) * 4 - 8)) % W, y, 5 + i % 5, 1); }
      const bx = Math.floor((t * 2.2) % (W + 40)) - 20; R(c, '#fff6e6', bx, y0 + 2, 13, 3); R(c, '#7a4a38', bx + 1, y0 + 5, 11, 1); R(c, '#7a4a38', bx + 6, y0 - 8, 1, 10); for (let j = 0; j < 7; j++) R(c, '#ec7f6c', bx + 7, y0 - 8 + j, j, 1);
    },
    leaves(c, W, H, hz, t) { for (let i = 0; i < 24; i++) R(c, ['#e8974a', '#cf6a3a', '#ffd58a'][i % 3], (i * 61 + t * (5 + i % 4) + Math.sin(t + i) * 6) % W, (i * 37 + t * (6 + i % 5)) % H, 2, 1 + i % 2); },
    bones(c, W, H, hz, t) { [[.05, .3], [.9, .4], [.52, .1], [.96, .16]].forEach(([x, y], i) => { const X = Math.floor(x * W), Y = Math.floor(y * H + Math.sin(t + i * 2) * 4); if (i % 2) { R(c, '#fff6e6', X, Y + 1, 12, 3); for (const d of [-1, 10]) { R(c, '#fff6e6', X + d, Y - 1, 3, 3); R(c, '#fff6e6', X + d, Y + 3, 3, 3); } } else { disc(c, X + 5, Y + 5, 3, '#7a4a38'); for (const [a, b] of [[0, 1], [3, -2], [7, -2], [10, 1]]) R(c, '#7a4a38', X + a, Y + b, 2, 2); } }); },
    rainbow(c, W, H, hz) { const r0 = Math.min(W * .46, hz * .9), cs = ['#ec7f6c', '#f3b04f', '#ffe08a', '#9bd09a', '#8fb4ff', '#b9a1e8']; cs.forEach((q, i) => { c.fillStyle = q + '99'; for (let y = 0; y < r0; y += 2) for (const s of [-1, 1]) { const o = r0 - i * 3, n = o - 3; if (y > o) continue; const a = Math.sqrt(o * o - y * y), b = y < n ? Math.sqrt(n * n - y * y) : 0; c.fillRect(Math.floor(W / 2 + (s < 0 ? -a : b)), Math.floor(hz - y), Math.ceil(a - b), 2); } }); },
    forest(c, W, H, hz, t) { [[.02, 34], [.075, 44], [.135, 30], [.87, 32], [.93, 46], [.985, 34]].forEach(([x, h], i) => { if (W > 200 || i % 3 === 1) xtree(c, Math.floor(x * W), hz + 12 + i % 2 * 3, t + i, W > 200 ? h : 28); }); },
    sleigh(c, W, H, hz, t) {
      const u = (t * .05) % 1, X = Math.floor(u * (W + 100)) - 55, Y = Math.floor(H * .17 + Math.sin(u * 14) * 4);
      for (let i = 0; i < 12; i++) R(c, `rgba(255,226,140,${.8 - i * .06})`, X - 4 - i * 4, Y + 4 + Math.sin(i + t * 4) * 3, 1, 1);
      R(c, '#c8393f', X, Y + 2, 12, 5); R(c, '#c8393f', X, Y - 1, 3, 3); R(c, '#ffd76a', X - 1, Y + 8, 15, 1); R(c, '#3f7a5a', X + 2, Y - 1, 4, 3); R(c, '#c8393f', X + 7, Y - 3, 4, 5); R(c, '#fff', X + 7, Y - 4, 4, 1); R(c, '#c8393f', X + 8, Y - 6, 2, 2); R(c, '#fbdcc4', X + 9, Y - 3, 2, 1);
      for (let k = 0; k < 2; k++) { const x = X + 20 + k * 13, y = Y + (Math.floor(t * 6 + k) % 2); R(c, '#ffd76a', x - 8, y + 3, 8, 1); R(c, '#9a6a48', x, y + 1, 8, 4); R(c, '#9a6a48', x + 7, y - 2, 4, 4); R(c, '#5a3a30', x + 8, y - 5, 1, 3); R(c, '#5a3a30', x + 10, y - 5, 1, 3); R(c, '#5a3a30', x + 1, y + 5, 1, 3); R(c, '#5a3a30', x + 6, y + 5, 1, 3); R(c, k ? '#ff4a3f' : '#33232f', x + 11, y - 1, 1, 1); }
    },
  };

  /* 從天而降的大蛋糕，畫在 66×58 的小畫布上 */
  function bigCake(c, t) {
    const cx = 33; c.clearRect(0, 0, 66, 58);
    const tier = (w, y, h, body, ice, dot) => {
      R(c, '#33232f', cx - w - 1, y, w * 2 + 3, h + 1); R(c, '#33232f', cx - w, y - 1, w * 2 + 1, h + 2);
      R(c, body, cx - w, y, w * 2 + 1, h); R(c, 'rgba(120,60,60,.13)', cx + w - 4, y, 5, h); R(c, ice, cx - w, y, w * 2 + 1, 4);
      for (let x = -w, i = 0; x <= w - 1; x += 4, i++) R(c, ice, cx + x, y + 4, 3, [2, 4, 1, 3][i % 4]);
      for (let x = -w + 4, i = 0; x < w - 2; x += 9, i++) Pixel.heart(c, cx + x, y + h - 6, dot[i % dot.length], true);
    };
    R(c, '#33232f', 2, 53, 63, 4); R(c, '#fff', 3, 53, 61, 3); R(c, '#d8cfe0', 3, 55, 61, 1);
    tier(26, 36, 17, '#fff3dc', '#f3a3b5', ['#ec7f6c', '#8fb4ff']);
    tier(18, 23, 13, '#ffe2e6', '#fffaf0', ['#ec7f6c', '#f3b04f']);
    tier(10, 13, 10, '#fff3dc', '#ec7f6c', ['#f3a3b5', '#f3a3b5']);
    for (const [x, y] of [[-23, 33], [-20, 33], [20, 33], [23, 33], [-14, 20], [14, 20]]) { disc(c, cx + x, y + 1, 2, '#d8434a'); R(c, '#4f8a55', cx + x - 1, y - 1, 3, 1); R(c, '#ffd9c9', cx + x - 1, y + 1, 1, 1); }
    [-7, 0, 7].forEach((x, i) => {
      const f = Math.floor(t * 7 + i * 1.7) % 2;
      disc(c, cx + x, 3, 3, 'rgba(255,220,120,.35)');
      for (let j = 0; j < 7; j++) R(c, j % 3 ? '#fff' : COL[i * 2 % 5], cx + x, 6 + j, 2, 1);
      R(c, '#ff9d3c', cx + x, 2 - f, 2, 4 + f); R(c, '#ffe27a', cx + x + f, 3, 1, 2);
    });
  }

  /* 飛去找她的飛機：先畫在小畫布，再依爬升角度逐欄位移，保持像素感 */
  const planeC = Object.assign(document.createElement('canvas'), { width: 54, height: 30 });
  function plane(t) {
    const c = planeC.getContext('2d'); c.clearRect(0, 0, 54, 30); const k = '#33232f';
    R(c, k, 2, 2, 9, 12); R(c, '#ec7f6c', 3, 3, 6, 10); Pixel.heart(c, 4, 5, '#fff6e6', true);
    R(c, k, 3, 10, 45, 13); R(c, k, 47, 12, 4, 10); R(c, '#fffaf0', 4, 11, 43, 11); R(c, '#fffaf0', 47, 13, 3, 8); R(c, '#ec7f6c', 4, 18, 45, 2); R(c, '#e6dccb', 4, 20, 43, 2);
    R(c, '#5b7fb8', 44, 12, 4, 3);
    for (const x of [13, 18, 36]) { R(c, '#8fb4ff', x, 13, 3, 3); R(c, '#fff', x, 13, 1, 1); }
    R(c, k, 23, 11, 11, 7); R(c, '#bfe0f5', 24, 12, 9, 5);                                  // 大窗戶裡的他和小老虎
    R(c, '#2c2230', 24, 12, 5, 2); R(c, '#fbdcc4', 25, 14, 4, 3); R(c, k, 26, 14, 1, 1); R(c, k, 28, 14, 1, 1);
    R(c, '#f0a042', 30, 14, 3, 3); R(c, '#f0a042', 30, 13, 1, 1); R(c, '#f0a042', 32, 13, 1, 1); R(c, k, 30, 15, 1, 1); R(c, k, 32, 15, 1, 1);
    R(c, k, 17, 20, 16, 3); R(c, k, 14, 23, 15, 3); R(c, k, 11, 26, 13, 3); R(c, '#ec7f6c', 18, 20, 14, 2); R(c, '#ec7f6c', 15, 22, 13, 3); R(c, '#d95f50', 12, 25, 11, 3);
    R(c, Math.floor(t * 4) % 2 ? '#ffd15a' : '#fff6e6', 13, 26, 2, 1);
    return planeC;
  }
  // u：0 起飛 → 1 降落。從左下起飛，越過畫面上方，在右側降落
  function flight(c, W, H, g, u, t, from, to) {
    c.clearRect(0, 0, W, H); if (u <= 0 || u >= 1) return;
    const top = Math.min(H * .16, 70), at = v => { const s = Math.sin(Math.PI * v) ** .7; return [from + (to - from) * v, (g - 14) * (1 - s) + top * s]; };
    const [x, y] = at(u), [x2, y2] = at(Math.min(1, u + .02)), slope = Math.max(-.36, Math.min(.36, (y2 - y) / Math.max(.5, x2 - x)));
    for (let i = 1; i < 30; i++) { const v = u - i * .011 - .055; if (v < 0) break; const [a, b] = at(v); c.globalAlpha = 1 - i / 30; if (i % 5 === 0) Pixel.heart(c, Math.round(a) - 2, Math.round(b) - 2, '#ec7f6c', true); else R(c, '#fff6e6', a, b, 2, 1); }
    c.globalAlpha = Math.min(1, u * 14, (1 - u) * 14);
    const s = plane(t); for (let i = 0; i < 54; i += 2) c.drawImage(s, i, 0, 2, 30, Math.round(x) - 27 + i, Math.round(y - 15 + (i - 27) * slope + Math.sin(t * 2)), 2, 30);
    c.globalAlpha = 1;
  }
  const parsed = Object.fromEntries(Object.entries(DECO).map(([k, d]) => [k, d.ground.split(' ').map(s => { const [n, x] = s.split('@'); return [n, +x]; })]));
  function sky(cv, list, t, hz) { const c = cv.getContext('2d'); for (const [k, a] of list) if (DECO[k] && a > .02) { c.globalAlpha = a; DECO[k].sky.forEach(n => SKYITEM[n](c, cv.width, cv.height, hz, t)); c.globalAlpha = 1; } }
  function ground(c, W, g, list, t) {
    for (const [k, a] of list) if (parsed[k] && a > .02) {
      c.globalAlpha = a;
      // 窄螢幕放不下全部，每隔一個放一個
      parsed[k].forEach(([n, x], i) => { if (W > 240 || i % 2 === 0 || /sign|cafe|shiba|pavilion|dun|cat/.test(n)) ITEM[n](c, Math.round(x * W), g, t + i, n === 'flower' ? i : undefined); });
      c.globalAlpha = 1;
    }
  }
  return { sky, ground, bigCake, flight, shiba: ITEM.shiba };
})();
