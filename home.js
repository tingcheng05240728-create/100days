/* 我們的家：從上往下看的像素小屋。兩個人會自己走動、抱抱、親親、聊天；
   點地板可以走過去，點家具會一起互動。對話在 home-talk.js。
   1 樓和院子在左邊（x 0–480），2 樓在同一張地圖的右邊（x 從 UP 開始），用樓梯連過去。

   home.png 的素材來源（兩份都有改色、裁切、重新拼過）：
   ・室內家具、地板、壁紙：Cosy Cabin Tileset，作者 Marie Pepo，https://marie-pepo.itch.io/cosy-cabin
     可免費使用和修改，需標示作者，不可轉賣素材。
   ・房子外觀：Pixel art house，作者 iPixl，https://ipixl.itch.io/pixel-art-house
     授權 CC BY 4.0，https://creativecommons.org/licenses/by/4.0 */
const Home = (() => {
  const $ = s => document.querySelector(s), rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)], lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const dlg = $('#home'), cv = $('#homeC'), c = cv.getContext('2d'), bub = $('#homeSay'), big = $('#homeScene'), bigWe = [...big.querySelectorAll('#homeWe span')], bigBox = $('#homeTalk');
  const W = 480, H = 400, INK = '#4a2f3a', UP = 560, UW = 360, UH = 216, WW = 924;
  const up = p => p.x > 520;   // 在 2 樓嗎
  const box = (k, q, x, y, w, h) => { k.fillStyle = q; k.fillRect(x, y, w, h); };
  const art = (w, h, f) => { const a = Object.assign(document.createElement('canvas'), { width: w, height: h }); f((q, x, y, p, r) => box(a.getContext('2d'), q, x, y, p, r), a.getContext('2d')); return a; };
  // 有外框的木板：外框、底色、上緣亮、下緣暗
  const slab = (R, x, y, w, h, q, hi, lo) => { R(INK, x, y, w, h); R(q, x + 1, y + 1, w - 2, h - 2); if (hi) R(hi, x + 1, y + 1, w - 2, 1); if (lo) R(lo, x + 1, y + h - 3, w - 2, 2); };
  const oval = (R, q, x, y, rx, ry) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); R(q, x - w, y + j, w * 2 + 1, 1); } };
  const HEART = ['#ec7f6c', '#f7b6b0', '#ffd58a'];

  /* ───────── 房子、地板、草地（只畫一次） ───────── */
  const PIC = { house: [0, 0, 198, 196], bed: [198, 0, 52, 59], closet: [0, 196, 46, 52], books: [46, 196, 46, 52], grass: [92, 196, 15, 43], hearth: [107, 196, 32, 42], sun: [139, 196, 14, 40], fridge: [153, 196, 16, 40], wPlain: [169, 196, 16, 40], wVine: [185, 196, 16, 40], lamp: [201, 196, 16, 36], toilet: [217, 196, 14, 36], desk: [0, 248, 32, 34], table: [32, 248, 50, 32], tWood: [82, 248, 16, 32], tStone: [98, 248, 16, 32], tBlue: [114, 248, 16, 32], tCream: [130, 248, 16, 32], aloe: [146, 248, 11, 31], armR: [157, 248, 22, 30], armL: [179, 248, 22, 30], floorlamp: [201, 248, 13, 30], fern: [214, 248, 16, 30], palm: [230, 248, 16, 30], mirror: [0, 282, 12, 30], rugR: [12, 282, 48, 30], rugB: [60, 282, 48, 30], vanity: [108, 282, 32, 28], counter: [140, 282, 80, 27], chairL: [220, 282, 14, 27], chairR: [234, 282, 14, 27], shower: [0, 312, 12, 25], sofa: [12, 312, 56, 22], stool: [68, 312, 16, 21], knife: [84, 312, 14, 16], towel: [98, 312, 12, 14], matY: [110, 312, 30, 14], matB: [140, 312, 30, 14], potA: [170, 312, 9, 13], potB: [179, 312, 9, 13], matD: [188, 312, 30, 10], paper: [218, 312, 10, 9] };
  const sheet = new Image(), piece = k => { const [x, y, w, h] = PIC[k]; return art(w, h, (R, q) => q.drawImage(sheet, x, y, w, h, 0, 0, w, h)); };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let grass, land, upper, roof;
  function paintLand() {
  const put = (k, n, x, y) => { const [a, b, w, h] = PIC[n]; k.drawImage(sheet, a, b, w, h, x, y, w, h); };
  const tile = (k, n, x, y, w, h) => { const [a, b, tw, th] = PIC[n]; for (let j = 0; j < h; j += th) for (let i = 0; i < w; i += tw) { const p = Math.min(tw, w - i), q = Math.min(th, h - j); k.drawImage(sheet, a, b, p, q, x + i, y + j, p, q); } };
  const EDGE = '#41090a', WALL = '#64261a', LIT = '#83381f';
  const beam = (R, x, y, w, h) => { R(EDGE, x, y, w, h); R(WALL, x + 1, y + 1, w - 2, h - 2); if (w > h) R(LIT, x + 1, y + 1, w - 2, 1); else R(LIT, x + 1, y + 1, 1, h - 2); };
  const shell = (R, x, w) => { beam(R, x, 15, w, 7); beam(R, x, 191, w, 10); beam(R, x, 15, 9, 186); beam(R, x + w - 9, 15, 9, 186); R(WALL, x + 1, 16, 7, 184); R(WALL, x + w - 8, 16, 7, 184); };
  const room = (R, k, x, w, paper, floor) => { tile(k, floor, x, 61, w, 131); tile(k, paper, x, 21, w, 40); R('rgba(65,9,9,.2)', x, 61, w, 3); };
  // 樓梯：每階一條亮面、一條陰影，越往裡面越暗
  const stairs = (R, x, y, n, dim) => { R(EDGE, x - 4, y - 1, 40, n * 6 + 2); for (let i = 0; i < n; i++) { const t = dim > 0 ? i / n : 1 - i / n; R(['#7a4426', '#955632', '#b06c40', '#c98450'][Math.min(3, t * 4 | 0)], x, y + i * 6, 32, 4); R('#6b2f1c', x, y + i * 6 + 4, 32, 2); } for (const q of [x - 3, x + 32]) { R(WALL, q, y - 4, 3, n * 6 + 5); R('#a85a34', q, y - 4, 1, n * 6 + 5); R(EDGE, q - 1, y - 8, 5, 5); R('#cb8a52', q, y - 7, 3, 3); } };
  grass = art(64, 64, (R, k) => { for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x += 32) Props.put(k, 'grass', x, y); for (let i = 0; i < 14; i++) { const x = 2 + Math.floor(rnd() * 58), y = 3 + Math.floor(rnd() * 58); R('#7fb062', x, y, 1, 2); R('#7fb062', x + 2, y - 1, 1, 3); R('#a9d48a', x + 1, y - 2, 1, 2); } });
  land = art(W, H, (R, k) => {
    k.fillStyle = k.createPattern(grass, 'repeat'); k.fillRect(0, 0, W, H);
    // 步道：從大門往下走，再分到左右兩邊
    const lay = (n, x, y) => Props.put(k, n, x, y);
    for (let y = 200; y < 256; y += 16) { lay('pL', 233, y); lay('pR', 249, y); }
    [['pT', 'pM', 'pB'], ['pTL', 'pL', 'pBL'], ['pTR', 'pR', 'pBR']].forEach(([a, b, d], i) => { for (const x of i ? [i < 2 ? 185 : 329] : [201, 217, 233, 249, 265, 281, 297, 313]) { lay(b, x, 264); lay(a, x, 256); lay(d, x, 280); } });
    lay('pIR', 233, 256); lay('pIL', 249, 256);
    // 小花：高的花叢靠著籬笆，走路的地方只有小雛菊
    for (let i = 0; i < 34; i++) { const x = 12 + Math.floor(rnd() * 448), y = 208 + Math.floor(rnd() * 160); if (x > 178 && x < 348 && y > 248 && y < 298 || x > 222 && x < 268 && y < 262 || x > 330 && x < 456 && y > 290 && y < 364) continue; lay('daisy', x, y); }
    ['bush', 'flR', 'flW', 'flY', 'bush', 'flB', 'flW', 'flR', 'bush', 'flY', 'flB', 'flR', 'flW', 'bush', 'flY', 'flR'].forEach((n, i) => lay(n, 12 + i * 29 + i * 7 % 5, 373 - i % 2 * 2));
    lay('pondN', 340, 296);   // 池塘；錦鯉會動，要在荷葉和木橋下面，所以這三樣在 draw() 畫
    lay('rocks', 428, 346); lay('rock', 340, 296);   
    // 1 樓：客廳和廚房
    room(R, k, 24, 296, 'wPlain', 'tWood'); room(R, k, 328, 128, 'wPlain', 'tStone'); tile(k, 'tWood', 319, 130, 10, 62); R(LIT, 328, 130, 1, 62);
    beam(R, 320, 20, 8, 112); shell(R, 15, 450); stairs(R, 30, 26, 10, 1);
    // 大門和踏墊
    R('#c98450', 236, 191, 26, 10); R('#a8613b', 236, 197, 26, 1); R(EDGE, 235, 191, 1, 10); R(EDGE, 262, 191, 1, 10); put(k, 'matD', 234, 180);
    put(k, 'rugB', 118, 92); put(k, 'rugR', 224, 92); put(k, 'potA', 160, 32); put(k, 'knife', 392, 30); put(k, 'potB', 442, 30);
    // 牆上的照片
    [[192, 32, 11, 12, '#8fb4e6'], [206, 29, 9, 9, '#f7b6b0'], [206, 41, 12, 9, '#ffd58a']].forEach(([x, y, w, h, q]) => { slab(R, x, y, w, h, '#fffaf0'); R(q, x + 2, y + 2, w - 4, h - 4); R('#d95f50', x + w / 2 - 1.5 | 0, y + h / 2 - 1 | 0, 3, 2); });
    lay('paint', 241, 23);   // 電視上面的風景畫
    // 野餐墊
    lay('blanket', 211, 303);
    // 院子的籬笆
    for (const x of [1, 473]) for (let y = 202; y < 386; y += 15) lay('fenceV', x, y);
    for (let x = 0; x < W; x += 48) lay('fenceH', x, 386);
  });
  // 2 樓：臥室和廁所
  upper = art(UW, UH, (R, k) => {
    room(R, k, 24, 192, 'wVine', 'tWood'); room(R, k, 224, 112, 'wPlain', 'tBlue'); tile(k, 'tWood', 215, 84, 10, 46); R(LIT, 224, 84, 1, 46);
    tile(k, 'tCream', 298, 61, 38, 46); R('#64708f', 297, 61, 1, 47); R('#64708f', 297, 107, 39, 1);
    beam(R, 216, 20, 8, 66); beam(R, 216, 130, 8, 62); shell(R, 15, 330); stairs(R, 176, 142, 8, -1);
    put(k, 'rugR', 64, 114); put(k, 'mirror', 266, 25); put(k, 'paper', 249, 38); put(k, 'matY', 257, 92); put(k, 'matB', 303, 112); put(k, 'shower', 311, 28);
  });
  roof = art(32, 16, R => { R('#7d3a2c', 0, 0, 32, 16); for (const y of [0, 8]) { R('#6a2d24', 0, y + 7, 32, 1); R('#8c4634', 0, y, 32, 1); R('#6a2d24', y ? 8 : 0, y, 1, 8); R('#6a2d24', y ? 24 : 16, y, 1, 8); } });
  }

  /* ───────── 家具 ─────────  x 是左邊，y 是腳底；hit 是擋路的範圍 [左, 上, 右, 下] */
  const prop = n => art(Props.MAP[n][2], Props.MAP[n][3], (R, k) => Props.put(k, n, 0, 0));
  const A = {}, craft = () => ({
    ...Object.fromEntries('bed lamp closet desk books hearth armR floorlamp sofa sun fern palm grass aloe counter fridge table chairL chairR stool toilet vanity towel'.split(' ').map(k => [k, piece(k)])),
    curtain: art(40, 78, R => { R('#8c5a34', 0, 2, 40, 2); for (let i = 0; i < 4; i++) { R(i % 2 ? '#f6e0b4' : '#e8a450', 1 + i * 4, 4, 4, 70); R('#b9743a', 4 + i * 4, 4, 1, 70); } R('#83381f', 1, 73, 16, 1); }),
    curtainOn: art(40, 78, R => { R('#8c5a34', 0, 2, 40, 2); for (let i = 0; i < 7; i++) { R(i % 2 ? '#f6e0b4' : '#e8a450', 1 + i * 5.5, 4, 6, 70); R('#b9743a', 6 + i * 5.5, 4, 1, 70); } R('#83381f', 1, 73, 38, 1); }),
    ...Object.fromEntries('sakura guitar swing scope post rock fire0 fire1 fire2 fire3 fireOff'.split(' ').map(n => [n, prop(n)])),
    tv: art(52, 38, (R, k) => { Props.put(k, 'tvStand', 2, 17); Props.put(k, 'tvS', 8, 3); }),
    xtree: art(32, 50, (R, k) => { Props.put(k, 'pine', 0, 2); [[14, 14], [17, 21], [10, 26], [21, 30], [13, 34], [7, 38], [23, 40], [16, 42]].forEach(([x, y], i) => { R(['#d95f50', '#ffd58a', '#8fb4ff'][i % 3], x, y, 3, 3); R('#fff6e6', x, y, 1, 1); }); R('#ffd76a', 13, 2, 6, 2); R('#ffd76a', 14, 0, 4, 6); R('#fff6d8', 15, 2, 2, 2); Props.put(k, 'gift1', 0, 41); Props.put(k, 'gift4', 25, 42); }),
    bedf: art(76, 27, (R, k) => ['boxY', 'boxW', 'boxB', 'boxB', 'boxY', 'boxW'].forEach((n, i) => Props.put(k, n, i % 3 * 25 + (i < 3 ? 1 : 2), i < 3 ? 0 : 11))),
    dog: prop('dogH'),
    tub: prop('tub'),
    basket: prop('basketP'),
  });
  const F = [
    // 1 樓
    ['books', 72, 78, [72, 56, 118, 76]], ['hearth', 124, 80, [124, 56, 156, 78]], ['guitar', 164, 80, [166, 56, 196, 80]], ['tv', 222, 78, [222, 56, 274, 78]], ['xtree', 293, 96, [296, 84, 318, 96]],
    ['floorlamp', 70, 118, [70, 108, 83, 118]], ['armR', 86, 126, [86, 108, 108, 124]], ['sofa', 220, 148, [218, 128, 278, 148]], ['fern', 26, 189, [24, 180, 42, 190]], ['palm', 302, 189, [302, 180, 320, 192]],
    ['counter', 332, 80, [330, 56, 412, 80]], ['fridge', 419, 82, [416, 56, 438, 80]], ['chairR', 352, 150, [352, 136, 367, 148]], ['chairL', 418, 150, [418, 136, 432, 148]], ['table', 367, 152, [367, 130, 417, 150]], ['grass', 440, 189, [438, 180, 456, 192]],
    // 2 樓
    ['bed', UP + 62, 109, [UP + 62, 56, UP + 114, 107]], ['lamp', UP + 44, 78, [UP + 44, 56, UP + 60, 76]], ['lamp', UP + 116, 78, [UP + 116, 56, UP + 132, 76]], ['closet', UP + 150, 78, [UP + 150, 56, UP + 196, 76]],
    ['desk', UP + 27, 152, [UP + 24, 126, UP + 60, 150]], ['stool', UP + 35, 170, [UP + 35, 156, UP + 51, 168]], ['sun', UP + 148, 189, [UP + 146, 180, UP + 164, 192]],
    ['toilet', UP + 231, 90, [UP + 230, 56, UP + 246, 88]], ['vanity', UP + 256, 86, [UP + 254, 56, UP + 290, 84]], ['curtain', UP + 297, 110, [UP + 298, 56, UP + 337, 108]], ['tub', UP + 247, 170, [UP + 248, 150, UP + 312, 170]], ['towel', UP + 228, 188, [UP + 224, 178, UP + 240, 192]], ['aloe', UP + 323, 189, [UP + 322, 180, UP + 337, 192]],
    // 院子
    ['sakura', 41, 300, [66, 284, 82, 294]], ['swing', 111, 300, [111, 288, 173, 300]], ['post', 204, 232, [204, 224, 218, 232]], ['scope', 310, 256, [316, 248, 336, 256]], ['bedf', 378, 244, [376, 228, 456, 244]], ['dog', 160, 248, [162, 232, 194, 248]],
    ['basket', 258, 318, [258, 310, 274, 318]], ['fireOff', 134, 368, [138, 356, 162, 367]], ['rock', 109, 368, [108, 362, 124, 368]], ['rock', 179, 368, [178, 362, 194, 368]],
  ].map(([k, x, y, hit]) => ({ k, x, y, hit, img: null }));
  const WINDOWS = [[284, 25, 24], [340, 22, 48], [UP + 25, 25, 24], [UP + 64, 22, 48]];   // 左、上、寬
  /* 第一次開家裡才畫，平常看故事時不佔時間和記憶體 */
  let built = false; addEventListener('load', () => { sheet.src = 'home.png?v=42'; });
  const ready = () => built || sheet.complete && sheet.naturalWidth > 0 && Props.ready && build();
  function build() { paintLand(); Object.assign(A, craft(), HomeProps(art, slab, oval, INK), { snowman: prop('snowman') }); for (const f of F) { f.img = A[f.k]; f.h = f.k === 'xtree' ? 60 : f.img.height; f.sort = [f.y, () => furniture(f)]; } return built = true; }

  /* ───────── 找路 ───────── */
  const Q = 6, GW = WW / Q, GH = Math.floor(H / Q), solid = new Uint8Array(GW * GH);
  const walls = [[0, 0, W, 62], [0, 0, 24, 200], [456, 0, W, 200], [24, 0, 68, 84], [320, 0, 328, 132], [0, 192, 235, 200], [263, 192, W, 200], [0, 382, W, H], [0, 200, 8, H], [472, 200, W, H],
    [W, 0, WW, 62], [W, 0, UP + 24, H], [UP + 336, 0, WW, H], [W, 192, WW, H], [UP + 216, 0, UP + 224, 86], [UP + 216, 130, UP + 224, 200], [UP + 172, 142, UP + 212, 200]];
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * Q + Q / 2, y = j * Q + Q / 2;
    if ([...walls, ...F.map(f => f.hit)].some(([a, b, d, e]) => x > a - 6 && x < d + 6 && y > b - 2 && y < e + 3) || x > 337 && x < 455 && y > 298 && y < 363) solid[j * GW + i] = 1;
    if (x > 33 && x < 59 && y > 62 && y < 90 || x > UP + 179 && x < UP + 205 && y > 136 && y < 172) solid[j * GW + i] = 2;   // 樓梯：方向鍵走得進去，找路時不當地板
  }
  const FOOT = [46, 94], TOP = [46, 60], HEAD = [UP + 192, 132], DOWN = [UP + 192, 176];   // 樓下的樓梯口、樓下看得到的最上面、樓上的樓梯口、樓上看得到的最下面
  const wall = (x, y) => solid[cell(x, y)] === 1;
  const cell = (x, y) => lim(Math.floor(y / Q), 0, GH - 1) * GW + lim(Math.floor(x / Q), 0, GW - 1), mid = n => [n % GW * Q + Q / 2, Math.floor(n / GW) * Q + Q / 2];
  function freeAt(x, y) {
    const s = cell(x, y); if (!solid[s]) return s;
    let best = s, d = 1e9; for (let n = 0; n < solid.length; n++) if (!solid[n] && n % GW * Q > 520 === x > 520) { const [a, b] = mid(n), e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; best = n; } } return best;
  }
  const clear = (a, b, x, y) => { const n = Math.ceil(Math.hypot(x - a, y - b) / 3); for (let i = 0; i <= n; i++) if (solid[cell(a + (x - a) * i / n, b + (y - b) * i / n)]) return false; return true; };
  /* 不同樓層就先走到樓梯，爬上去再接著走。多兩個數字的點表示走到這裡會換到另一層 */
  function route(x0, y0, x1, y1) {
    const a = x0 > 520, b = x1 > 520; if (a === b) return leg(x0, y0, x1, y1);
    const on = solid[cell(x0, y0)] === 2;   // 已經在樓梯上就不用再走回樓梯口
    return a ? [...on ? [] : leg(x0, y0, ...HEAD), [...DOWN, ...TOP], FOOT, ...leg(...FOOT, x1, y1)] : [...on ? [] : leg(x0, y0, ...FOOT), [...TOP, ...DOWN], HEAD, ...leg(...HEAD, x1, y1)];
  }
  function leg(x0, y0, x1, y1) {
    const s = freeAt(x0, y0), e = freeAt(x1, y1), from = new Int32Array(solid.length).fill(-1), q = [s]; from[s] = s;
    for (let h = 0; h < q.length && from[e] < 0; h++) { const n = q[h], i = n % GW; for (const m of [i ? n - 1 : -1, i < GW - 1 ? n + 1 : -1, n - GW, n + GW]) if (m >= 0 && m < solid.length && !solid[m] && from[m] < 0) { from[m] = n; q.push(m); } }
    if (from[e] < 0) return [];
    const all = []; for (let n = e; n !== s; n = from[n]) all.unshift(mid(n)); all.unshift(mid(s));
    if (!solid[cell(x1, y1)]) all.push([x1, y1]);
    const out = []; let i = 0; if (!solid[cell(x0, y0)]) all[0] = [x0, y0]; else out.push(all[0]);   // 本來坐在家具上，先走下來
    while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !clear(...all[i], ...all[j])) j--; out.push(all[j]); i = j; }
    return out;
  }

  /* ───────── 人物的圖在 people.js ───────── */
  // 眼睛和臉頰的位置：離腳底中心多遠
  const eyeAt = (x, y, w, h) => [(x - 24) * .75, (y - 46) * .75, w * .75, h * .75];
  const EYES = { d: [[eyeAt(19, 18, 3, 3), eyeAt(25, 18, 3, 3)], [eyeAt(19, 18, 3, 4), eyeAt(25, 18, 3, 4)]], r: [[eyeAt(27, 16, 3, 3)], [eyeAt(28, 17, 3, 3)]] };
  const wearOf = who => Closet.by?.[who] || (clock >= (fest.wear ? 22.5 : 20.5) || clock < 6.5 ? 'pajama' : fest.wear || 'home'); Album.wear = wearOf;   // 半身照跟著換衣服

  /* ───────── 狀態 ───────── */
  const P = [0, 1].map(who => ({ who, x: who ? 262 : 234, y: 170, dir: 'd', path: null, t: rand(0, 9), hold: 0, rest: who ? 3 : 2, z: 0 }));
  const PETS = [['tiger', 300, 300], ['lamb', 80, 330], ['shiba', 250, 226]].map(([k, x, y], i) => ({ k, i, x, y, tx: x, ty: y, rest: rand(1, 5), flip: false, t: rand(0, 9), happy: 0 }));
  let on = false, me = 1, together = false, T = 0, last = 0, drawn = 0, raf = 0, VW = 200, VH = 300, Z = 2, K = 2, camX = 240, camY = 140, fx = [], duoIn = 9, clock = 8, date = HomeDate.today(), fest = HomeDate.of(date), festNews = '', lampOn = true, bath = false, camUp = false, fade = 0, intro = -1, dish = 0, tv = 0, fire = false, talkP = null, talkT = 0, seq = 0, hintT = 0, back = null, hover = null, darkness = 0;
  /* 很快的時鐘：1 秒 = 6 分鐘，4 分鐘過完一天；晚上一起睡著時更快 */
  const HOUR_PER_SEC = .1, hour = () => clock >= 6 && clock < 17 ? 'day' : clock >= 17 && clock < 19 || clock >= 5 && clock < 6 ? 'dusk' : 'night';
  const nightAt = h => h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 16.5 ? 0 : h < 19.5 ? (h - 16.5) / 3 : 1;
  /* 煙火：放在院子上空，盡量挑看得到的地方；在樓上就先不放 */
  const fires = Fireworks.make(); let firePlan = null, fireDay = '', fireDark = 0;
  function firework(o = {}) { const [vx, vy] = view(), y0 = Math.min(332, Math.max(248, vy + 60)), y1 = Math.max(y0 + 1, Math.min(346, vy + VH - 90)), x0 = lim(vx + 40, 40, 400); fires.launch({ ...o, edge: true, x: rand(x0, Math.max(x0 + 1, lim(vx + VW - 40, 80, 440))), y: rand(y0, y1), from: Math.min(394, y1 + 60) }); }
  function stepFire(dt) {
    fires.step(dt); fireDark += ((firePlan ? 1 : 0) - fireDark) * Math.min(1, dt * 1.2); if (Fireworks.calm || !fest.fire || hour() !== 'night' || wx.rain > .3) { firePlan = null; return; }
    if (!firePlan || fireDay !== fest.key) { fireDay = fest.key; firePlan = Fireworks.plan({ kinds: Array.isArray(fest.fire) ? fest.fire : [], every: 1.4, loud: 12 }); }
    if (!camUp) firePlan.step(dt, firework);
  }
  /* 天氣：每種停留一陣子就換，畫面上的雨、雪、雲慢慢增減 */
  const SKIES = { sun: '晴', cloud: '陰', rain: '雨', snow: '雪', wind: '風', bow: '彩虹' }, wx = { rain: 0, snow: 0, cloud: 0, wind: 0, bow: 0, frost: 0 };
  let shown = '', sky = 'sun', skyLeft = 35, news = null;
  function setSky(k) { if (k === sky) return; sky = k; skyLeft = k === 'bow' ? rand(18, 24) : rand(32, 55); news = HOME_TALK[k] ? k : null; }
  function changeSky() {
    if (sky === 'rain' && hour() === 'day' && Math.random() < .65) return setSky('bow');
    const list = ['sun', 'sun', 'sun', 'cloud', 'rain', 'rain', 'snow', 'wind'].filter(k => k !== sky && !(k === 'snow' && sky === 'rain')); setSky(pick(list));
  }
  function setDate(d) { const was = fest.key; date = d; fest = HomeDate.of(d); shown = ''; if (fest.key && fest.key !== was) { festNews = HOME_TALK['f_' + fest.key] ? fest.key : ''; if (fest.sky) { setSky(fest.sky); skyLeft = 90; news = null; } } }
  const corner = () => fest.corner || (date.getMonth() === 11 ? 'xtree' : 'vase');
  function stepSky(dt) {
    stepFire(dt);
    const asleep = P[0].bed && P[1].bed && hour() === 'night'; clock += dt * HOUR_PER_SEC * (asleep ? 6 : 1); if (clock >= 24) { clock -= 24; const d = HomeDate.add(date, 1); if (d <= HomeDate.today()) setDate(d); } darkness = nightAt(clock);
    if ((skyLeft -= dt) < 0) changeSky();
    const goal = { rain: +(sky === 'rain'), snow: +(sky === 'snow'), cloud: { sun: 0, cloud: .8, rain: 1, snow: .55, wind: .15, bow: 0 }[sky], wind: +(sky === 'wind'), bow: +(sky === 'bow') };
    for (const k in goal) wx[k] += (goal[k] - wx[k]) * Math.min(1, dt * .9);
    wx.frost = lim(wx.frost + dt * (sky === 'snow' ? 1 / 16 : -1 / (sky === 'rain' ? 6 : 14)), 0, 1);   // 積雪慢慢變厚、慢慢融化
  }
  const heart = (x, y, n = 1) => { for (let i = 0; i < n; i++) fx.push({ k: 'heart', x: x + rand(-8, 8), y: y + rand(-5, 5), vx: rand(-5, 5), vy: rand(-18, -9), l: rand(1, 1.8), c: pick(HEART), big: Math.random() < .35 }); };
  const puff = (k, x, y, q) => fx.push({ k, x, y, vx: rand(-5, 5), vy: rand(-15, -8), l: 1.6, c: q });

  /* 說過的對話輪完一遍才會重複 */
  const bags = {}; const next = k => { if (!bags[k]?.length) bags[k] = [...HOME_TALK[k]].sort(() => Math.random() - .5); return bags[k].pop(); };

  /* ───────── 劇本：每個動作是一段會「等」的程式 ───────── */
  function* wait(s) { while (s > 0) s -= yield; }
  function* until(f, max = 25) { while (!f() && max > 0) max -= yield; }
  function* go(p, x, y, dir) { p.path = route(p.x, p.y, x, y); yield* until(() => !p.path); if (dir) p.dir = dir; }
  function* goBoth(a, ax, ay, ad, b, bx, by, bd) { a.path = route(a.x, a.y, ax, ay); b.path = route(b.x, b.y, bx, by); let t = 25; while ((a.path || b.path) && t > 0) { if (!a.path) a.dir = ad; if (!b.path) b.dir = bd; t -= yield; } a.path = b.path = null; a.dir = ad; b.dir = bd; }
  function* slide(p, x, y, s = .3) { const a = p.x, b = p.y; for (let t = 0; t < s;) { t += yield; const u = Math.min(1, t / s); p.x = a + (x - a) * u; p.y = b + (y - b) * u; } }
  /* 大對話框：按下面的按鈕、點對方時用，配半身照。點一下先把字出完，再點一下說下一句；不點也會自己往下說 */
  let said = '', saidT = 0, saidN = -1, free = 0, lift = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function type() { const n = calm.matches ? said.length : Math.min(said.length, Math.floor(saidT * 24)); if (n === saidN) return; saidN = n; const [a, b] = bigBox.children[1].children; a.textContent = said.slice(0, n); b.textContent = said.slice(n); bigBox.classList.toggle('done', n === said.length); }
  function sayBig(p, text, mood) {
    talkP = p; talkT = 2.2 + text.length * .2; said = text; saidT = 0; saidN = -1; bub.hidden = true; big.hidden = false; dlg.classList.add('scene');
    bigBox.className = p.who ? 'she' : 'he'; bigBox.firstElementChild.textContent = p.who ? '婷' : '誠'; bigBox.children[2].textContent = text; type();
    Album.pose(bigWe[p.who], p.who, mood, true); Album.pose(bigWe[1 - p.who], 1 - p.who, mood === '愛' ? '羞' : '', false);
    const box = bigBox.getBoundingClientRect(), we = bigWe[0].getBoundingClientRect(); free = we.right > dlg.clientWidth * .4 ? we.top : box.top;   // 人物要站在這個高度以上，才不會被擋住
  }
  function closeBig() { big.hidden = true; dlg.classList.remove('scene'); }
  function more() { if (saidN < said.length) { saidT = 99; type(); } else if (talkT > 0) talkT = .001; }
  function speak(p, text, mood) { if (p.job?.scene) { sayBig(p, text, mood); return; } talkP = p; talkT = 1.3 + text.length * .17; bub.hidden = false; bub.firstElementChild.textContent = text; bub.className = p.who ? 'she' : 'he'; bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = ''; }
  function* talk(lines, gap = .25) { for (const l of lines) { const [, who, mood, text] = l.match(/^(他|她)(?:（(.)）)?：(.*)$/), p = P[who === '她' ? 1 : 0]; speak(p, text, mood); yield* until(() => talkT <= 0); yield* wait(p.job?.scene ? .05 : gap); } if (!big.hidden) closeBig(); }
  /* 走到對方旁邊，面對面 */
  function* meet(a, b, gap) {
    b.path = null; let best = null; if (wx.rain > .25 && b.y > 203) gap = Math.min(gap, 15);   // 一起撐傘時靠近一點
    for (const s of [Math.sign(a.x - b.x) || 1, -Math.sign(a.x - b.x) || -1]) if (!solid[cell(b.x + s * 24, b.y)]) { best = s; break; }
    if (!best) { const [x, y] = up(b) ? [UP + 112, 154] : b.y < 200 ? [150, 146] : [249, 280]; yield* goBoth(a, x + 14, y, 'l', b, x - 14, y, 'r'); best = 1; }
    else { a.path = route(a.x, a.y, b.x + best * 24, b.y); while (a.path) { b.dir = Math.abs(a.x - b.x) > 10 ? a.x > b.x ? 'r' : 'l' : b.dir; yield; } }
    const cx = (a.x + b.x) / 2, y = b.y; a.dir = best > 0 ? 'l' : 'r'; b.dir = best > 0 ? 'r' : 'l';
    const s1 = slide(a, cx + best * gap / 2, y), s2 = slide(b, cx - best * gap / 2, y); let d1, d2; for (;;) { const dt = yield; d1 = s1.next(dt).done; d2 = s2.next(dt).done; if (d1 && d2) break; }
  }
  const above = p => [p.x, p.y - 40 - p.z];
  /* 柴犬的狗屋：走到門口、鑽進去休息，過一下再出來。in 是還要待幾秒 */
  const DOOR = [178, 258], toDen = (q, run) => { q.held = false; q.way = [...route(q.x, q.y, ...DOOR), [DOOR[0], 246]]; q.tx = q.x; q.ty = q.y; q.nap = 0; q.rest = 0; q.goDen = true; q.run = run; }, outDen = q => { q.in = 0; q.way = []; [q.tx, q.ty] = DOOR; q.rest = 2; q.nap = 0; };
  const DUO = {
    *hug(a, b) {
      yield* meet(a, b, 26); if (Math.random() < .35) yield* talk([a.who ? '她（羞）：抱抱' : '他（愛）：過來，抱一個']);
      const cx = (a.x + b.x) / 2; for (const p of [a, b]) p.x = cx + Math.sign(p.x - cx) * 4.5;
      a.hug = b.hug = a.shut = b.shut = true;
      for (let i = 0; i < 6; i++) { heart(cx, a.y - 38, 2); Music.blip(pick(['E5', 'G5', 'C6']), .05); yield* wait(.42); }
      yield* talk(next('hug')); yield* wait(.5);
    },
    /* 抱起來：慢慢離地、輕輕搖、慢慢放下 */
    *lift() {
      const [he, she] = P; yield* meet(he, she, 9); he.hug = she.hug = she.shut = true; const x0 = he.x, x1 = she.x, ease = u => u * u * (3 - 2 * u), L = talk(next('lift')); L.next();
      let done = false, beat = 0;
      for (let t = 0; t < 4 || !done; ) { const dt = yield; t += dt; beat += dt; if (!done) done = L.next(dt).done; const s = Math.sin(t * 1.8) * 1.5; he.x = x0 + s; she.x = x1 + s; she.z = 6 * ease(Math.min(1, t / .9)); if (t > 1.2) she.shut = false; if (beat > .6) { beat = 0; heart((x0 + x1) / 2, he.y - 46, 1); } }
      const a0 = he.x, a1 = she.x; for (let t = 0; t < .8;) { t += yield; const u = ease(Math.min(1, t / .8)); she.z = 6 * (1 - u); he.x = a0 + (x0 - a0) * u; she.x = a1 + (x1 - a1) * u; }
      she.z = 0; she.shut = he.shut = true; yield* wait(1);
    },
    *kiss(a, b) {
      yield* meet(a, b, 28); yield* wait(.3); const cx = (a.x + b.x) / 2, s = Math.sign(a.x - cx);
      a.shut = b.shut = true; const s1 = slide(a, cx + s * 8.5, a.y, .5), s2 = slide(b, cx - s * 8.5, b.y, .5); for (;;) { const dt = yield; const x = s1.next(dt).done; if (s2.next(dt).done && x) break; }
      Music.blip('C6', .1); fx.push({ k: 'heart', x: cx, y: a.y - 42, vx: 0, vy: -7, l: 2.2, c: '#ec7f6c', huge: true }); a.blush = b.blush = true; yield* wait(.9); heart(cx, a.y - 36, 7); yield* wait(.7);
      a.x = cx + s * 12; b.x = cx - s * 12; a.shut = b.shut = false; yield* wait(.4); yield* talk(next('kiss')); yield* wait(.8);
    },
    *forehead() { const he = P[0], she = P[1]; yield* meet(he, she, 24); const cx = (he.x + she.x) / 2, s = Math.sign(he.x - cx); she.shut = true; yield* slide(he, she.x + s * 15, he.y, .4); he.shut = true; she.blush = true; Music.blip('G5', .1); heart(she.x, she.y - 38, 6); yield* wait(1.2); he.shut = false; he.x = she.x + s * 23; she.shut = false; yield* talk(next('forehead')); yield* wait(.5); },
    *pat() { const he = P[0], she = P[1]; yield* meet(he, she, 15);   // 面對面，手輕輕碰到她的臉頰，兩張臉都露出來
      he.pat = 'reach'; yield* wait(.15); he.pat = 'out'; yield* wait(.1); he.pat = 'up'; she.shut = she.blush = true; for (let i = 0; i < 4; i++) { heart(she.x, she.y - 38, 1); yield* wait(.4); } yield* talk(next('pat')); he.pat = 'out'; yield* wait(.1); he.pat = 'reach'; yield* wait(.15); he.pat = false; },
    *chat(a, b) {
      yield* meet(a, b, 27); const pool = HOME_TALK[sky] && Math.random() < .4 ? sky : hour() === 'night' ? 'night' : clock < 10.5 ? 'morning' : 'day';
      const lines = next(Math.random() < .35 ? pool : 'any'); yield* talk(lines, .35);
      heart((a.x + b.x) / 2, a.y - 38, 3); yield* wait(.6);
      if (lines.some(l => l.includes('抱'))) yield* DUO.hug(a, b); else if (Math.random() < .25) yield* DUO.kiss(a, b);
    },
    /* 天氣變了：下雨一起跑回家，下雪、起風、出彩虹就到院子看 */
    *sky(a, b, k) {
      const [he, she] = P; if (k === 'rain') { if (he.y > 200 || she.y > 200) yield* goBoth(he, 236, 172, 'r', she, 262, 172, 'l'); else yield* goBoth(he, 288, 88, 'u', she, 306, 104, 'u'); }
      else yield* goBoth(he, 238, 262, 'r', she, 260, 262, 'l');
      yield* talk(next(k), .3); heart((he.x + she.x) / 2, he.y - 40, 5); yield* wait(k === 'bow' ? 2 : .8); if (k === 'snow') yield* DUO.hug(a, b);
    },
    /* 節日到了：一起到客廳看擺設，說幾句話 */
    *fest(a, b, k) {
      const [he, she] = P; yield* goBoth(he, 288, 112, 'r', she, 308, 112, 'l'); Music.chime(); for (let i = 0; i < 10; i++) puff('star', rand(270, 326), rand(60, 100), pick(['#ffd76a', '#f7b6b0', '#8fb4ff']));
      yield* talk(next('f_' + k), .35); heart(298, 72, 8); yield* wait(.8); if (fest.cake) yield* SPOTS.table.duo(); else yield* DUO[Math.random() < .5 ? 'hug' : 'kiss'](a, b);
    },
    *dance(a, b) {
      const inside = a.y < 200, x = up(a) ? UP + 112 : inside ? 150 : 249, y = up(a) ? 156 : inside ? 146 : 270; yield* goBoth(P[0], x - 12, y, 'r', P[1], x + 12, y, 'l'); yield* talk(next('dance'));
      for (let i = 0; i < 16; i++) { const s = i % 8 < 4 ? 1 : -1; P[0].x = x - 11 * s + Math.sin(i) * 3; P[1].x = x + 11 * s + Math.sin(i) * 3; P[0].dir = s > 0 ? 'r' : 'l'; P[1].dir = i % 8 === 3 ? 'd' : s > 0 ? 'l' : 'r'; P[i % 2].hop = 1; puff('note', x + rand(-22, 22), y - 38, pick(HEART)); yield* wait(.38); }
      P[0].z = P[1].z = 0; heart(x, y - 38, 8); yield* wait(.5);
    },
  };

  /* ───────── 可以點的東西 ─────────  hit：點的範圍；duo：兩個人一起做；solo：只有點的時候 */
  const seated = (p, x, y, dir, extra = {}) => Object.assign(p, { x, y, dir, path: null, ...extra });
  const SPOTS = {
    bed: { name: '床', hit: [UP + 62, 44, UP + 114, 109], *duo() {
      const [he, she] = P, night = hour() === 'night', X = UP + 88; yield* goBoth(he, X + 38, 88, 'l', she, X + 38, 102, 'l');
      // 先坐在床上抱著
      seated(he, X - 14, 96, 'r', { sit: true, onBed: true }); seated(she, X + 14, 96, 'l', { sit: true, onBed: true }); yield* wait(.7);
      const near = function* (gap, y, s) { const a = slide(he, X - gap / 2, y, s), b = slide(she, X + gap / 2, y, s); for (;;) { const dt = yield; const d = a.next(dt).done; if (b.next(dt).done && d) return; } };
      yield* near(9, 96, .8); he.hug = she.hug = he.shut = she.shut = true; for (let i = 0; i < 5; i++) { heart(X, 58, 2); Music.blip(pick(['E5', 'G5', 'C6']), .05); yield* wait(.45); }
      yield* talk(next('bedhug'), .5); yield* talk(next('bed'), .4); heart(X, 58, 4); yield* wait(1.2);
      he.hug = she.hug = he.shut = she.shut = false; for (const p of P) p.sit = p.onBed = false;
      seated(he, X - 13, 107, 'd', { bed: true }); seated(she, X + 13, 107, 'd', { bed: true }); if (night) Music.play('lullaby'); yield* wait(1);
      // 轉過來面對面，慢慢靠近，窩在一起
      he.dir = 'r'; she.dir = 'l'; yield* wait(.8);
      yield* near(20, 107, .9); yield* talk(next('cuddle'), .5); he.shut = she.shut = true; yield* near(16, 107, .5); he.blush = she.blush = true; Music.blip('C6', .08);
      fx.push({ k: 'heart', x: X, y: 44, vx: 0, vy: -6, l: 2.2, c: '#ec7f6c', huge: true }); yield* wait(1); for (let i = 0; i < 5; i++) { heart(X, 46, 2); yield* wait(.45); }
      for (let i = 0; i < (night ? 8 : 4); i++) { puff('z', X + pick([-12, 12]), 47, '#fff6e6'); yield* wait(1.3); if (i % 3 === 1) heart(X, 46, 2); }
      he.blush = she.blush = false; P[0].shut = P[1].shut = false; yield* talk(next('wake')); P[0].bed = P[1].bed = false; seated(P[0], X + 38, 88, 'd'); seated(P[1], X + 38, 104, 'd'); } },
    lamp: { name: '檯燈', hit: [UP + 114, 42, UP + 134, 78], *solo(p) { yield* go(p, UP + 126, 86, 'u'); lampOn = !lampOn; Music.blip(lampOn ? 'E5' : 'C5'); yield* talk([(p.who ? '她：' : '他：') + (lampOn ? '開燈，亮亮的' : '關燈，噓…')]); } },
    closet: { name: '衣櫃', hit: [UP + 150, 26, UP + 196, 80], *solo(p) { yield* go(p, UP + 173, 88, 'u'); yield* talk([(p.who ? '她' : '他') + '：今天穿什麼好呢？']); const was = [wearOf(0), wearOf(1)]; Closet.open(was[p.who], p.who); yield* until(() => !$('#closet').open, 1e9); const he = wearOf(0) !== was[0], she = wearOf(1) !== was[1]; p.dir = 'd'; if (he || she) heart(...above(p), 6); yield* talk(he && she ? ['他：我們都換好了', '她：這樣好配'] : she ? ['他：好看！'] : he ? ['她：很帥耶'] : [(p.who ? '她' : '他') + '：還是穿這套好了']); } },
    album: { name: '相簿', hit: [UP + 26, 116, UP + 60, 152], *duo(a, b, tapped) { yield* goBoth(P[0], UP + 72, 144, 'l', P[1], UP + 72, 158, 'l'); if (tapped) { Album.open(); yield* until(() => !Album.on, 1e9); } yield* talk(next('album')); heart(UP + 72, 110, 4); yield* wait(.5); } },
    vanity: { name: '洗手台', hit: [UP + 254, 24, UP + 290, 88], *duo() { yield* goBoth(P[0], UP + 263, 97, 'u', P[1], UP + 281, 97, 'u'); const L = talk(next('brush'), .5); let t = 0, n = 0; for (;;) { const dt = yield; if ((t += dt) > .28) { t = 0; n++; puff('steam', UP + pick([263, 281]) + rand(-4, 4), 72, '#fff'); if (n % 3 === 0) Music.blip('A5', .03); } if (L.next(dt).done && n > 8) break; } P[0].dir = 'r'; P[1].dir = 'l'; heart(UP + 272, 60, 4); yield* wait(.6); } },
    shower: { name: '淋浴間', hit: [UP + 298, 28, UP + 337, 110], *solo(p) { yield* go(p, UP + 317, 118, 'u'); yield* slide(p, UP + 317, 100, .5); p.dir = 'd'; bath = true; Music.blip('G5', .06); const L = talk([(p.who ? '她：' : '他：') + next(p.who ? 'showerShe' : 'showerHe')], .5); let t = 0, n = 0; for (;;) { const dt = yield; if ((t += dt) > .22) { t = 0; n++; puff('steam', UP + rand(303, 332), rand(28, 40), '#fff'); if (n % 4 === 0) puff('note', UP + rand(304, 330), 26, pick(HEART)); } if (L.next(dt).done && n > 16) break; } bath = false; Music.blip('C6', .06); yield* slide(p, UP + 317, 118, .5); yield* talk([(p.who ? '她' : '他') + '：洗好了，香香的']); } },
    tub: { name: '一起泡澡', hit: [UP + 248, 138, UP + 312, 171], *duo() {
      const [he, she] = P, X = UP + 280, steam = n => { for (let i = 0; i < n; i++) puff('steam', X + rand(-28, 28), rand(128, 148), '#fff'); };
      yield* goBoth(he, UP + 236, 164, 'r', she, UP + 323, 164, 'l'); yield* talk(['他：水放好了，還加了泡泡']); for (let i = 0; i < 4; i++) { steam(7); Music.blip(['C5', 'E5', 'G5', 'C6'][i], .05); yield* wait(.2); }
      seated(he, X - 14, 162, 'r', { tub: true }); seated(she, X + 16, 162, 'l', { tub: true });
      const during = function* (g, n) { let t = 0, i = 0, end = false; while (!end || i < n) { const dt = yield; if (!end) end = g.next(dt).done; if ((t += dt) > .4) { t = 0; i++; steam(1); fx.push({ k: 'bubble', x: X + rand(-26, 26), y: 140, vx: rand(-4, 4), vy: rand(-14, -8), l: rand(1.2, 2.4) }); if (i % 5 === 0) heart(X, 116, 1); } } };
      yield* during(talk(next('tub'), .5), 8); he.foam = she.foam = true; Music.blip('A5', .05); yield* during(talk(next('tubwash'), .5), 8);
      const a = slide(he, X - 10, 162, .6), b = slide(she, X + 12, 162, .6); for (;;) { const dt = yield; const d = a.next(dt).done; if (b.next(dt).done && d) break; }
      he.foam = she.foam = false; he.shut = she.shut = he.blush = she.blush = true; heart(X, 114, 6); yield* during(wait(3), 7); steam(20); Music.blip('C6', .06);
      for (const p of P) p.tub = p.shut = false; seated(he, UP + 236, 164, 'r'); seated(she, UP + 323, 164, 'l'); yield* talk(['她：洗好了，香香的', '他：頭髮我幫妳吹']); } },
    toilet: { name: '馬桶', hit: [UP + 229, 52, UP + 250, 92], *solo(p) { yield* go(p, UP + 238, 98, 'd'); yield* talk([(p.who ? '她' : '他') + '：轉過去，不可以看']); seated(p, UP + 238, 90, 'd', { sit: true }); yield* wait(2.2); p.sit = false; seated(p, UP + 238, 98, 'u'); for (let i = 0; i < 6; i++) { fx.push({ k: 'drop', x: UP + 238 + rand(-4, 4), y: 74, vx: rand(-8, 8), vy: rand(6, 16), l: .5, c: '#8fc8ee' }); Music.blip(['G5', 'E5', 'C5'][i % 3], .03); yield* wait(.12); } p.dir = 'd'; yield* talk([(p.who ? '她' : '他') + '：好了，去洗手']); } },
    stairs: { get name() { return up(P[me]) ? '下樓' : '上樓'; }, *solo(p) { if (up(p)) yield* go(p, 60, 134, 'd'); else yield* go(p, UP + 176, 128, 'd'); } },
    books: { name: '書櫃', hit: [72, 26, 118, 78], *solo(p) { yield* go(p, 95, 88, 'u'); yield* wait(.5); yield* talk([(p.who ? '她：' : '他：') + next('books')]); } },
    hearth: { name: '壁爐', hit: [124, 36, 156, 82], *duo() { yield* goBoth(P[0], 133, 110, 'u', P[1], 151, 110, 'u'); P[0].sit = P[1].sit = true; yield* wait(.8); yield* talk(next('hearth'), .6); yield* slide(P[1], 147, 110, .5); heart(140, 66, 5); yield* wait(1.8); } },
    guitar: { name: '吉他', hit: [164, 46, 196, 82], *duo() { yield* go(P[0], 190, 90, 'u'); yield* goBoth(P[0], 186, 110, 'd', P[1], 206, 116, 'l'); P[0].guitar = true; const L = talk(next('guitar'), 1); L.next(); const N = ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'F5', 'D5']; let i = 0, t = 0, end = false; while (!end || i < 22) { const dt = yield; t += dt; if (!end) end = L.next(dt).done; if (t > .34) { t = 0; Music.blip(N[i++ % 8], .1); puff('note', P[0].x + rand(-10, 10), P[0].y - 38, pick(HEART)); } } P[0].guitar = false; heart(196, 74, 7); yield* wait(.6); } },
    tv: { name: '一起唱歌', hit: [222, 38, 274, 80], *duo() { yield* goBoth(P[0], 236, 106, 'd', P[1], 260, 106, 'd'); tv = 2; P[0].mic = P[1].mic = true; Music.play('sweet'); const L = talk(next('sing'), .8); L.next(); let end = false; for (let i = 0, t = 0; i < 16 || !end;) { const dt = yield; t += dt; if (!end) end = L.next(dt).done; if (t > .45) { t = 0; i++; P[i % 2].hop = 1; puff('note', rand(226, 270), 68, pick(HEART)); } } P[0].z = P[1].z = 0; tv = 0; heart(248, 68, 6); Music.play('love'); } },
    sofa: { name: '沙發', hit: [218, 118, 278, 150], *duo() { yield* goBoth(P[0], 238, 122, 'u', P[1], 258, 122, 'u'); seated(P[0], 239, 140, 'u'); seated(P[1], 257, 140, 'u'); tv = 1; yield* wait(1.5); yield* talk(next('movie'), .8); yield* slide(P[1], 252, 140, .5); heart(246, 98, 4); yield* wait(3); tv = 0; seated(P[0], 238, 122, 'd'); seated(P[1], 258, 122, 'd'); } },
    xtree: { get name() { return { xtree: '聖誕樹', vase: '花瓶', gifts: '禮物', n100: '第 100 天', rosebig: '玫瑰花', orange: '金桔', zong: '粽子', bamboo: '許願竹', goat: '小羊燈籠', rabbit: '兔子燈', pumpkins: '南瓜燈' }[corner()]; }, hit: [293, 54, 319, 98], *duo() { yield* goBoth(P[0], 288, 104, 'r', P[1], 306, 108, 'u'); yield* talk(next(fest.key && HOME_TALK['f_' + fest.key] ? 'f_' + fest.key : corner() === 'xtree' ? 'xmas' : 'flower')); for (let i = 0; i < 5; i++) { puff('star', rand(296, 316), rand(60, 88), '#ffd76a'); Music.blip(pick(['E5', 'G5', 'C6']), .06); yield* wait(.25); } } },
    window: { name: '窗戶', hit: [0, 0, 0, 0], *solo(p, at) { yield* go(p, at, 88, 'u'); const now = hour() === 'day' ? 'dusk' : clock >= 17 && clock < 19 ? 'night' : 'day'; clock = { day: 7, dusk: 17.6, night: 20.5 }[now]; Music.blip('G5'); yield* wait(.5); yield* talk([(p.who ? '她：' : '他：') + { day: '天亮了，太陽好大', dusk: '夕陽好漂亮', night: '月亮出來了' }[now]]); } },
    stove: { name: '廚房', hit: [332, 42, 412, 82], *duo() { yield* goBoth(P[0], 356, 90, 'u', P[1], 380, 90, 'u'); const L = talk(next('cook'), .4); let t = 0, n = 0; for (const d of [L]) for (;;) { const dt = yield; t += dt; if (t > .3) { t = 0; n++; puff('steam', 385 + rand(-3, 3), 50, '#fff'); } if (d.next(dt).done && n > 8) break; } dish = 1 + Math.floor(Math.random() * 3); Music.blip('C6'); yield* SPOTS.table.duo(); } },
    fridge: { name: '冰箱', hit: [414, 30, 442, 82], *duo() { yield* goBoth(P[1], 428, 90, 'u', P[0], 408, 96, 'r'); yield* wait(.5); yield* talk(next('fridge')); } },
    table: { name: '餐桌', hit: [354, 118, 430, 152], *duo() { if (!dish) dish = 1 + Math.floor(Math.random() * 3); yield* goBoth(P[0], 361, 158, 'r', P[1], 423, 158, 'l'); seated(P[0], 361, 138, 'r', { sit: true, chair: true }); seated(P[1], 424, 138, 'l', { sit: true, chair: true }); yield* wait(.8); yield* talk(next('eat'), .6); heart(392, 116, 5); yield* wait(1); dish = 0; for (const p of P) p.sit = p.chair = false; seated(P[0], 361, 156, 'r'); seated(P[1], 423, 156, 'l'); } },
    tree: { name: '櫻花樹', hit: [36, 206, 112, 294], *duo() { yield* goBoth(P[0], 58, 304, 'u', P[1], 88, 304, 'u'); for (let i = 0; i < 26; i++) fx.push({ k: 'petal', x: rand(34, 116), y: rand(214, 262), vx: rand(-7, 7), vy: rand(12, 24), l: rand(2, 3.4), c: pick(['#f9c6d1', '#ee9fb4', '#fff0f4']) }); yield* wait(.8); P[0].dir = 'r'; P[1].dir = 'l'; yield* talk(next('tree')); } },
    swing: { name: '鞦韆', hit: [111, 252, 173, 302], *duo() { yield* goBoth(P[0], 132, 310, 'u', P[1], 152, 310, 'u'); for (const p of P) seated(p, p.who ? 151 : 133, 297, 'd', { sit: true, swing: true }); yield* wait(1.2); yield* talk(next('swing'), .8); heart(142, 256, 4); yield* wait(3); seated(P[0], 132, 310, 'd'); seated(P[1], 152, 310, 'd'); } },
    post: { name: '信箱', hit: [202, 204, 220, 234], *duo(a, b) { yield* goBoth(P[0], 202, 240, 'u', P[1], 220, 240, 'u'); yield* talk([a.who ? '她：我們的信都收在這裡' : '他：我們的信都收在這裡']); Words.open(); yield* until(() => !Words.on && !Coupons.on && !$('#mail').open, 1e9); if (Words.last) { yield* talk(WORDS_TALK[Words.last]); yield* DUO.hug(a, b); } } },
    scope: { name: '望遠鏡', hit: [310, 214, 342, 258], *duo() { yield* goBoth(P[0], 302, 262, 'r', P[1], 350, 262, 'l'); if (hour() !== 'night' || wx.cloud > .4) { yield* talk(['她：現在看不到星星', '他：等一下，變給妳看']); clock = 20.5; setSky('sun'); yield* wait(1.8); } fx.push({ k: 'shoot', x: 270, y: 215, vx: 85, vy: 16, l: 1.5, c: '#fff6d8' }); yield* talk(next('star')); heart(323, 222, 4); } },
    flower: { name: '花圃', hit: [376, 218, 456, 246], *duo() { yield* goBoth(P[0], 400, 254, 'u', P[1], 430, 254, 'u'); for (let i = 0; i < 12; i++) { fx.push({ k: 'drop', x: rand(388, 444), y: rand(212, 220), vx: 0, vy: 30, l: .6, c: '#8fc8ee' }); yield* wait(.12); } P[0].dir = 'r'; P[1].dir = 'l'; yield* talk(next('flower')); heart(415, 216, 4); } },
    pond: { name: '池塘', hit: [344, 302, 450, 360], *duo() { yield* goBoth(P[0], 326, 322, 'r', P[1], 328, 340, 'r'); for (let i = 0; i < 8; i++) { fx.push({ k: 'drop', x: 340, y: 312, vx: rand(25, 50), vy: rand(4, 18), l: .7, c: '#c98855' }); yield* wait(.15); } yield* talk(next('pond')); } },
    picnic: { name: '野餐墊', hit: [212, 302, 286, 348], *duo() { yield* goBoth(P[0], 232, 334, 'd', P[1], 250, 334, 'd'); P[0].sit = P[1].sit = true; yield* wait(1); yield* talk(next('picnic'), .7); P[0].dir = 'r'; P[1].dir = 'l'; heart(241, 296, 6); yield* wait(1.6); } },
    fire: { name: '營火', hit: [106, 340, 196, 372], *duo() { fire = true; yield* goBoth(P[0], 116, 378, 'u', P[1], 186, 378, 'u'); seated(P[0], 117, 368, 'r', { sit: true }); seated(P[1], 185, 368, 'l', { sit: true }); yield* wait(1); yield* talk(next('fire'), .7); yield* wait(2.5); seated(P[0], 117, 378, 'r'); seated(P[1], 185, 378, 'l'); } },
    dog: { name: '狗屋', hit: [158, 202, 198, 250], *duo() { const q = PETS[2]; yield* goBoth(P[0], 148, 264, 'r', P[1], 208, 264, 'l'); if (!q.in) { yield* talk(['他：柴犬，回你家！']); toDen(q, true); yield* until(() => q.in > 0, 15); } if (!q.in) return; q.in = Math.max(q.in, 14); q.happy = 9; heart(DOOR[0], 212, 5); Music.blip('G5', .06); yield* talk(next('dog'), .3); } },
    shiba: { name: '柴犬', pet: 2 }, tiger: { name: '小老虎', pet: 0 }, lamb: { name: '小羊', pet: 1 },
  };
  for (const [k, s] of Object.entries(SPOTS)) if (s.pet !== undefined) s.duo = function* (a, b) { const q = PETS[s.pet]; if (q.in) { outDen(q); yield* wait(.7); } q.held = true; q.goDen = false; q.way = null; q.tx = q.x; q.ty = q.y; yield* goBoth(a, q.x - 18, q.y + 1, 'r', b, q.x + 18, q.y + 1, 'l'); q.happy = 6; for (let i = 0; i < 4; i++) { heart(q.x, q.y - 18, 1); Music.blip(pick(['E5', 'G5', 'A5']), .06); yield* wait(.35); } yield* talk(next(k)); };
  const OUTDOOR = ['tree', 'swing', 'scope', 'flower', 'pond', 'picnic', 'fire', 'dog', 'tiger', 'lamb', 'shiba'];
  const AUTO = Object.keys(SPOTS).filter(k => SPOTS[k].duo && k !== 'post'), N = Object.keys(SPOTS).length;

  /* 發現過的互動，存在手機裡 */
  let found = new Set(); try { found = new Set((localStorage.getItem('home') || '').split(',').filter(k => SPOTS[k])); } catch { /* 無痕模式 */ }
  const count = () => { $('#homeN').textContent = `發現 ${found.size}／${N}`; };
  function discover(k) { if (found.has(k)) return; found.add(k); try { localStorage.setItem('home', [...found].join(',')); } catch { /* 無痕模式 */ } count(); if (found.size === N) { tell('家裡的每個角落都找到了！'); heart(P[me].x, P[me].y - 40, 30); Music.chime(); } }
  const tell = t => { const h = $('#homeHint'); h.textContent = t; h.classList.remove('in'); void h.offsetWidth; h.classList.add('in'); };

  /* ───────── 誰在做什麼 ───────── */
  const calmDown = p => { Object.assign(p, { path: null, hug: false, shut: false, blush: false, sit: false, onBed: false, chair: false, bed: false, tub: false, foam: false, swing: false, guitar: false, mic: false, pat: false, z: 0, hop: 0, job: null }); };
  function stop(p) {
    const j = p.job; if (!j) return;
    for (const q of j.who) { if (q.tub) [q.x, q.y] = [UP + (q.who ? 323 : 236), 164]; calmDown(q); } PETS.forEach(q => { q.held = false; }); tv = 0; bath = false; if (Music.debug().song !== 'love') Music.play('love');
    if (j.scene) closeBig();
    if (talkP && j.who.includes(talkP)) { talkP = null; talkT = 0; bub.hidden = true; }
  }
  function start(gen, who, byUser, scene) { who.forEach(stop); const j = { gen, who, byUser, scene }; for (const p of who) { calmDown(p); p.job = j; } gen.next(); duoIn = rand(5, 11); return j; }
  const both = (f, byUser, scene) => { const a = P[me], b = P[1 - me]; start(f(a, b), byUser || Math.random() < .5 ? [a, b] : [b, a], byUser, scene); };
  function act(k) { if (k === 'kiss' && Math.random() < .3) k = 'forehead'; Album.warm(); both(DUO[k], true, true); }
  function use(k, extra) { const s = SPOTS[k]; discover(k); if (s.solo) start(s.solo(P[me], extra), [P[me]], true); else both((a, b) => s.duo(a, b, true), true); }

  function* wander(p) {
    const high = Math.random() < (up(p) ? .7 : .1), inside = high || Math.random() < (wx.rain > .3 ? 1 : .55), x = high ? UP + rand(66, 330) : inside ? rand(34, 446) : rand(20, 460), y = inside ? rand(90, 186) : rand(212, 376);
    yield* go(p, x, y, pick(['d', 'd', 'l', 'r'])); yield* wait(rand(.8, 2.5));
    if (Math.random() < .4) yield* talk([(p.who ? '她：' : '他：') + next(p.who ? 'soloShe' : 'soloHe')]);
  }
  function think(dt) {
    const free = P.every(p => (!p.job || p.job.who.length === 1 && !p.job.byUser) && p.hold <= 0 && !p.path || p.job?.who.length === 1 && !p.job.byUser);
    if (free && festNews && !together && P[me].hold <= 0) { const k = festNews; festNews = ''; if (k === fest.key) { start(DUO.fest(P[0], P[1], k), [...P]); return; } }
    if (free && news && !together && P[me].hold <= 0) { const k = news; news = null; start(DUO.sky(P[0], P[1], k), [...P]); return; }
    if (free && P[me].hold <= 0 && (duoIn -= dt) < 0) {
      const r = Math.random(), k = r < .2 ? 'hug' : r < .37 ? 'kiss' : r < .64 ? 'chat' : r < .7 ? 'pat' : r < .75 ? 'forehead' : r < .78 ? 'lift' : r < .82 ? 'dance' : null;
      const [a, b] = Math.random() < .5 ? P : [P[1], P[0]], wet = wx.rain > .3, near = k || (clock > 21 || clock < 4) && Math.random() < .5 && 'bed' || pick(AUTO.filter(n => (n !== 'scope' || hour() === 'night' && wx.cloud < .4) && !(wet && OUTDOOR.includes(n))));   // 白天不看星星，下雨不去院子
      start(k ? DUO[k](a, b) : SPOTS[near].duo(a, b), [a, b]); return;
    }
    for (const p of P) {
      p.hold = Math.max(0, p.hold - dt); if (p.job || p.path || p.hold > 0) continue;
      if (together) { if (p.who !== me) { const m = P[me], s = p.x < m.x ? -1 : 1, d = Math.hypot(p.x - m.x, p.y - m.y); if (d > 24) p.path = route(p.x, p.y, m.x + s * 17, m.y); else p.dir = m.dir; } continue; }
      if ((p.rest -= dt) < 0) { p.rest = rand(1, 4); start2(p); }
    }
  }
  const start2 = p => { const j = { gen: wander(p), who: [p] }; calmDown(p); p.job = j; j.gen.next(); };

  /* ───────── 每一小步 ───────── */
  const keys = {};
  function step(dt) {
    T += dt; stepSky(dt); const m = P[me];
    // 方向鍵直接走
    const kx = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0), ky = (keys.ArrowDown || 0) - (keys.ArrowUp || 0);
    for (const p of P) if (p.hop > 0) { p.hop = Math.max(0, p.hop - dt * 4); p.z = Math.sin(p.hop * Math.PI) * 2; }   // 輕輕跳一下就落地
    m.byKey = false;
    if (kx || ky) { stop(m); m.path = null; m.hold = 6; if (wall(m.x, m.y)) [m.x, m.y] = mid(freeAt(m.x, m.y)); const v = 62 * dt / Math.hypot(kx, ky); if (!wall(m.x + kx * v, m.y)) m.x += kx * v; if (!wall(m.x, m.y + ky * v)) m.y += ky * v; if (up(m) ? ky > 0 && solid[cell(m.x, m.y)] === 2 && m.y > 158 : ky < 0 && solid[cell(m.x, m.y)] === 2 && m.y < 74) [m.x, m.y] = up(m) ? FOOT : HEAD; m.dir = kx ? kx > 0 ? 'r' : 'l' : ky > 0 ? 'd' : 'u'; m.byKey = true; m.t += dt; }
    for (const p of P) if (p.path) {
      if (!p.path.length) { p.path = null; continue; }
      let left = (p.job?.byUser || p.hold > 0 || together ? 64 : 44) * dt;
      while (left > 0 && p.path?.length) { const [x, y] = p.path[0], dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d > .5) p.dir = Math.abs(dx) > Math.abs(dy) * .8 ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'; if (d <= left) { p.x = x; p.y = y; left -= d; const s = p.path.shift(); if (s.length > 2) { p.x = s[2]; p.y = s[3]; } } else { p.x += dx / d * left; p.y += dy / d * left; left = 0; } }
      p.t += dt; if (!p.path.length) p.path = null;
    }
    for (const j of new Set(P.map(p => p.job))) if (j && j.gen.next(dt).done) { stop(j.who[0]); j.who.forEach(p => { p.rest = rand(1, 3); }); }
    // 共撐一把傘、都站著沒事做時，慢慢靠過去
    { const [he, she] = P, d = she.x - he.x, w = Math.abs(d); if (wx.rain > .25 && he.y > 203 && she.y > 203 && w > 15 && w <= 24 && Math.abs(he.y - she.y) < 14 && P.every(p => !p.job && !p.path && !p.byKey)) { const v = Math.min(dt * 10, (w - 15) / 2) * Math.sign(d); he.x += v; she.x -= v; } }
    think(dt); if (!big.hidden) { saidT += dt; type(); }
    if (talkT > 0 && (talkT -= dt) <= 0) { bub.hidden = true; talkP = null; }
    for (const q of PETS) {
      q.t += dt; q.happy = Math.max(0, q.happy - dt); if (q.held) { q.moving = false; continue; }
      const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy); q.moving = d > 1;
      if (q.moving) { const v = Math.min(d, (q.k === 'shiba' ? q.goDen && q.run ? 80 : 40 : 24) * dt); q.x += dx / d * v; q.y += dy / d * v; if (Math.abs(dx) > 1) q.flip = dx < 0; q.down = dy > Math.abs(dx); }
      else if (q.goDen && !q.way?.length) { q.goDen = q.run = false; if (inDen(q)) q.in = hour() === 'night' ? 40 : rand(14, 24); }
      else if (q.in > 0) { q.in -= dt; q.sleepy = dozing() && !q.happy ? (q.sleepy || 0) + dt : 0; if (q.sleepy > 2 && Math.random() < dt * .8) puff('z', 188, 222, '#fff'); if (q.in <= 0) outDen(q); }
      else if (q.k === 'shiba' && !q.way?.length && q.nap > 0) q.nap -= dt;
      else if ((q.rest -= dt) < 0) { q.rest = rand(2, 8); if (q.k === 'shiba') { if (q.way?.length) { [q.tx, q.ty] = q.way.shift(); q.rest = 0; continue; } if (Math.random() < (hour() === 'night' || wx.rain > .3 ? .5 : .15)) { toDen(q); continue; } const m = pick(P), [x, y] = !up(m) && Math.random() < .6 ? [m.x + pick([-26, 26]), m.y + 6] : pick([[140, 150], [300, 150], [350, 170], [249, 230], [80, 260]]); q.way = route(q.x, q.y, x, y); q.rest = q.way.length ? 0 : 2; q.nap = rand(3, 8); continue; } for (let i = 0; i < 8; i++) { const x = q.x + rand(-70, 70), y = q.y + rand(-45, 45); if (y > 206 && !solid[cell(x, y)] && clear(q.x, q.y, x, y)) { q.tx = x; q.ty = y; break; } } }
    }
    for (const f of fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.l -= dt; } fx = fx.filter(f => f.l > 0);
    if (together && !m.job && Math.random() < dt * .7) heart((P[0].x + P[1].x) / 2, m.y - 40);
    if (hour() === 'day' && wx.rain < .3 && Math.random() < dt * (.8 + wx.wind * 5)) fx.push({ k: 'petal', x: rand(40, 110), y: rand(230, 262), vx: rand(2, 9) + wx.wind * rand(30, 60), vy: rand(7, 13), l: 4, c: '#f9c6d1' });
    if (Math.random() < wx.wind * dt * 9) { const [vx, vy] = view(); fx.push({ k: 'leaf', x: vx - 4, y: Math.max(206, vy + rand(0, VH)), vx: rand(60, 100), vy: rand(4, 16), l: 7, c: pick(['#8cc46f', '#e8a24a', '#f9c6d1', '#d9c46a']) }); }
    if (up(m) !== camUp) { camUp = up(m); camX = m.x; camY = m.y - 20; fade = 1; } fade = Math.max(0, fade - dt * 2.6);   // 換樓層：鏡頭直接過去，淡入
    const j = m.job && m.job.who.length > 1 && up(P[0]) === up(P[1]), tx = j ? (P[0].x + P[1].x) / 2 : m.x, ty = (j ? (P[0].y + P[1].y) / 2 : m.y) - 20, k = Math.min(1, dt * 3.2);
    camX += (tx - camX) * k; camY += (ty - camY) * k;
    const goal = m.job?.scene && free ? Math.max(0, (up(P[0]) === up(P[1]) ? Math.max(P[0].y, P[1].y) : m.y) + 7 - floor()[1] - free / Z) : 0; lift += (goal - lift) * Math.min(1, dt * 5);   // 大對話框出現時，畫面往上移一點
  }
  const view = () => { const [x, y] = floor(); return [x, y + lift]; };
  const floor = () => { const x = camUp ? UP : 0, w = camUp ? UW : W, h = camUp ? UH : H; return [w + 16 <= VW ? x + (w - VW) / 2 : lim(camX - VW / 2, x - 8, x + w + 8 - VW), h + 78 <= VH ? (h - VH) / 2 : lim(camY - VH / 2, -112 / Z, h + 44 - VH)]; };

  /* ───────── 畫 ───────── */
  const R = (q, x, y, w, h) => box(c, q, x, y, w, h);
  function person(p, again) {   // again：同一個人再畫一次，不用影子
    const suit = p.tub ? 'home' : wearOf(p.who), s = People.tint(p.who, suit), foot = People.FOOT[p.who], side = p.dir === 'l' || p.dir === 'r', walking = p.path || p.byKey, key = side ? 'r' : p.dir, smooth = K % 4 > 0;
    const sway = p.swing ? Math.sin(T * 2.2) * 1.5 : 0, x = Math.round(p.x * 2) / 2, y = Math.round((p.y - p.z) * 2) / 2 + sway + (p.pat === 'up' ? -(Math.floor(T * 4) % 2) : 0);
    if (p.bed || p.tub) {   // 躺在床上、泡在浴缸裡：只看得到頭，其他被被子或泡泡蓋住
      const turn = p.dir === 'l' || p.dir === 'r', y = p.bed ? 85 : Math.round(p.y); c.save(); c.translate(x, 0); if (p.dir === 'l') c.scale(-1, 1);
      const k = turn ? 'r' : 'd'; People.draw(c, suit, p.who, k, 0, 0, y, { smooth, from: -8, to: foot[k] - 19 }); lids(s, p, y, turn); if (p.foam) for (const [a, b, r] of [[-5, -35, 3], [4, -36, 3], [0, -38, 4]]) { oval(R, '#d5e4f5', a, y + b + 1, r, 2); oval(R, '#ffffff', a, y + b, r, 2); } c.restore(); return;
    }
    if (p.onBed) { c.fillStyle = 'rgba(40,24,70,.22)'; c.fillRect(x - 9, p.y - 1, 18, 3); }   // 棉被上壓出的影子
    else if (!p.swing && !p.chair && !again) { c.fillStyle = 'rgba(40,24,40,.22)'; c.fillRect(x - 8, p.y - 1, 16, 2); c.fillRect(x - 6, p.y - 2, 12, 4); }
    const cut = p.onBed || p.chair ? 8 : p.sit ? 5 : 0, drop = p.sit ? (p.swing ? -5 : 0) : 0;
    c.save(); c.translate(x, y + drop); if (p.dir === 'l') c.scale(-1, 1);
    People.draw(c, suit, p.who, key, walking ? 1 + Math.floor(p.t * 11) % 6 : 0, 0, cut * .75, { smooth, to: foot[key] - cut, pose: p.pat });   // cut：坐著時不畫腳
    if (p.chair) { R(dark(s.thigh), -4, -1, 11, 3); R(s.thigh, -4, -3, 10, 4); R(dark(s.shin), 4, 1, 1, 7); R(s.shin, 5, 1, 3, 7); R(s.shoe, 4, 8, 6, 2); }   // 側坐：大腿往前、小腿往下
    c.translate(0, cut * .75); if (p.dir !== 'u' && !p.pat) lids(s, p, 0, side);
    if (p.mic) { R(INK, 5, -17, 3, 6); R('#c9c4d4', 5, -18, 3, 3); }
    if (p.guitar) { c.save(); c.translate(-2, -8); c.rotate(.3); c.drawImage(A.guitar, -7, -16, 24, 24); c.restore(); R(s.skin, -4 + Math.round(Math.sin(T * 12)), -9, 3, 3); }
    c.restore();
  }
  function lids(s, p, y, side) {
    const e = EYES[side ? 'r' : 'd'][p.who], blink = p.shut || (T * .9 + p.who * 1.7) % 3.6 < .13;
    if (blink) for (const [a, b, w, h] of e) { R(s.skin, a, y + b, w, h); R('#6b3a2c', a, y + b + h / 2, w, 1); }
    if (p.blush || p.hug) for (const [a, b, w, h] of e) { c.globalAlpha = .75; R('#f58f8f', a + (side ? -1 : 0), y + b + h, w, 1.5); c.globalAlpha = 1; }
  }
  // 抱抱、摸頭時伸出來的手：從他的肩膀連過去，一格一格彎，只有下緣一條陰影，最後兩格是手掌
  const dark = q => { const v = q.match(/\d+/g).map(n => Math.round(n * .7)); return `rgb(${v})`; };
  function arm(s, x, y, d, curve) {
    curve.forEach((v, i) => { const q = i > curve.length - 3 ? s.skin : s.sleeve, a = d > 0 ? x + i : x - i - 1, h = i === curve.length - 1 ? 2 : 3 + Math.max(0, (curve[i - 1] ?? v) - v); R(q, a, y + v, 1, h); R(dark(q), a, y + v + h - 1, 1, 1); });
  }
  function arms() {
    const [he, she] = P, s = People.tint(0, wearOf(0)), d = he.dir === 'r' ? 1 : -1, x = Math.round(he.x) - d * 2, y = Math.round(he.y) - 14 + (he.onBed ? 6 : 0);
    if (he.path || she.path) return;
    if (he.pat) person(he, true);   // 摸頭：他再畫一次，臉和手才不會被她的頭髮蓋住
    else if (he.hug && she.hug) arm(s, x + d, y + 1, d, [0, 0, 1, 1, 1, 1, 0].map((v, i) => v - Math.round(she.z * i / 14)));   // 短短的手，輕輕搭在她身上
  }
  const inDen = q => q.k === 'shiba' && q.y < 251 && q.y > 243 && Math.abs(q.x - DOOR[0]) < 3;   // 在門裡面：只畫得到門洞露出來的部分
  /* 趴在狗屋裡看外面：快睡著會打哈欠，晚上和下雨睡覺，你們去看牠時是愛心眼 */
  const dozing = () => hour() === 'night' || wx.rain > .3;
  const denFace = q => q.happy > 0 ? 'dogLove' : dozing() ? q.sleepy > 2 ? 'dogSleep' : 'dogYawn' : fest.key === 'xmas' ? 'dogSanta' : q.t % 5 < .5 ? 'dogSmile' : 'dogAwake';
  function pet(q) {
    const den = inDen(q), x = Math.round(q.x), y = Math.round(q.y); if (den) { c.save(); c.beginPath(); for (const [a, b, w, h] of [[170, 228, 16, 1], [168, 229, 20, 1], [167, 230, 22, 1], [165, 231, 25, 16]]) c.rect(a, b, w, h); c.clip(); } else { c.fillStyle = 'rgba(40,24,40,.2)'; c.fillRect(x - 9, y - 1, 18, 2); }
    if (den && q.in > 0) { const [a, b, w, h] = Props.MAP[denFace(q)]; c.drawImage(Props.sheet, a, b, w, h, x - 12, 225, 24, 24); c.restore(); return; }
    const f = q.moving ? 1 + Math.floor(q.t * 9) % 6 : 0, hop = q.happy > 0 ? Math.abs(Math.sin(q.t * 7)) * 3 : q.k === 'shiba' && q.moving ? Math.abs(Math.sin(q.t * 8)) * 2 : 0;
    const dog = Sprites.shiba, img = q.k !== 'shiba' ? Sprites.pets[q.i][f] : f ? q.down ? dog.frontWalk[Math.floor(q.t * 7) % 2] : dog.walk[f - 1] : dog[q.happy > 0 ? 'frontHappy' : 'front'][Math.floor(q.t * (q.happy > 0 ? 9 : 4)) % 2], flip = q.k === 'shiba' && (!f || q.down) ? false : q.k === 'lamb' && !f ? !q.flip : q.flip;   // 小羊站著的圖朝左；柴犬站著和往下走是正面，不用左右翻
    c.save(); c.translate(x, y - Math.round(hop) + (q.in > 0 ? 4 : 0)); if (flip) c.scale(-1, 1); c.drawImage(img, -16, -31, 32, 31); c.restore(); if (den) c.restore();
  }
  function furniture(f) {
    const { k, x, y } = f;
    if (k === 'swing') { live(f); c.drawImage(f.img, x, y - f.h); if (wx.frost > .05) { c.globalAlpha = wx.frost; c.drawImage(snowTop(k), x, y - f.h); c.globalAlpha = 1; } return; }
    const img = k === 'xtree' ? A[corner()] : k === 'curtain' && bath ? A.curtainOn : f.img;
    if (k !== 'guitar' || !P[0].guitar) c.drawImage(img, k === 'xtree' ? Math.min(x - ((img.width - 24) >> 1), 321 - img.width) : x, y - img.height); live(f);
    if (wx.frost > .05 && y > 203 && k !== 'fireOff') { c.globalAlpha = wx.frost; c.drawImage(snowTop(k), x, y - f.h); c.globalAlpha = 1; }
  }
  function live(f) {   // 會動的家具
    const k = f.k, t = T; let { x, y } = f;
    if (k === 'bed') { if (P.some(p => p.bed)) { P.forEach(p => p.bed && person(p)); c.drawImage(A.bed, 0, 20, 52, 39, x, y - 39, 52, 39); } }
    if (k === 'tub') {   // 泡泡蓋到下巴，小鴨在水上漂
      if (P.some(p => p.tub)) { P.forEach(p => p.tub && person(p)); for (let i = 0; i < 9; i++) { const b = y - 21 + i % 2 + Math.round(Math.sin(t * 1.4 + i)) * .5; oval(R, '#cfe0f3', x + 8 + i * 6, b + 1, 5, 3); oval(R, '#ffffff', x + 8 + i * 6, b, 4, 3); } for (const [a, h] of [[10, 6], [30, 4], [47, 8]]) { R('#cfe0f3', x + a, y - 19, 7, h + 1); R('#ffffff', x + a, y - 19, 6, h); } }
      const d = x + 31 + Math.round(Math.sin(t * .8) * 2), e = y - 26 + Math.round(Math.sin(t * 2) * .6) + (P.some(p => p.tub) ? 1 : 2); R(INK, d - 3, e, 8, 4); R('#ffd76a', d - 2, e, 6, 3); R(INK, d - 4, e - 4, 5, 5); R('#ffd76a', d - 3, e - 3, 3, 3); R('#ec7f6c', d - 5, e - 1, 2, 1); R(INK, d - 3, e - 2, 1, 1);
    }
    if (k === 'lamp' && !lampOn) { c.globalAlpha = .55; R('#5a4636', x + 3, y - 35, 11, 10); c.globalAlpha = 1; }
    if (k === 'hearth') { const n = Math.floor(t * 7); R('#e2622a', x + 10, y - 13, 12, 5); R('#f7a63a', x + 12, y - 15 + n % 2, 8, 7 - n % 2); R('#ffe08a', x + 14, y - 12 + n % 3 % 2, 4, 4 - n % 3 % 2); }
    if (k === 'tv' && tv) { y -= 2; const a = Math.floor(t * 2); if (tv === 2) { R('#5a3f8f', x + 9, y - 32, 34, 18); for (let i = 0; i < 4; i++) Pixel.note(c, x + 11 + i * 9, y - 29 + (a + i) % 3 * 2, HEART[(i + a) % 3]); R('#fff6e6', x + 12, y - 16, 28, 1); R('#ec7f6c', x + 12, y - 16, t * 9 % 28, 1); } else { R(['#6fa8d8', '#e8a27c', '#7a6bb0'][Math.floor(t / 3) % 3], x + 9, y - 32, 34, 18); R('#7fbb75', x + 9, y - 19, 34, 5); R('#fff6d8', x + 35, y - 30, 5, 5); Pixel.heart(c, x + 20, y - 28 + a % 2, '#fff6e6'); } }
    if (k === 'xtree' && corner() === 'xtree') [[11, 18], [16, 17], [13, 25], [18, 26], [8, 31], [16, 31], [22, 35], [11, 39], [19, 38], [6, 42]].forEach(([a, b], i) => R((i + Math.floor(t * 2)) % 3 ? ['#d95f50', '#ffd76a', '#8fb4ff'][i % 3] : '#fff6d8', x - 4 + a, y - 50 + b, 2, 2));
    if (k === 'table' && dish) { x += 4; y -= 3; for (const a of [5, 29]) { R('#fffaf0', x + a, y - 22, 9, 5); R(['#e8a27c', '#ffd58a', '#8cc46f'][dish - 1], x + a + 2, y - 23, 5, 4); } if (!fest.cake) R('#d95f50', x + 19, y - 24, 4, 5); if (Math.floor(t * 2) % 2) R('#ffffffaa', x + 9, y - 28, 1, 3); else R('#ffffffaa', x + 33, y - 28, 1, 3); x -= 4; y += 3; }
    if (k === 'table' && fest.cake) A.cake(R, x + 16, y - 19, t);
    if (k === 'swing') { const s = P.some(p => p.swing) ? Math.sin(t * 2.2) * 1.5 : 0; for (const a of [12, 49]) R('#8a8496', x + a, y - 39, 1, 22 + s); const [a, b] = Props.MAP.swing, v = y - 17 + s; for (let i = 0; i < 44; i += 18) c.drawImage(Props.sheet, a + 23, b + 3, Math.min(18, 44 - i), 5, x + 9 + i, v, Math.min(18, 44 - i), 5); for (const i of [8, 53]) R('#0d0604', x + i, v, 1, 5); }   // 座椅用橫木的木紋
    if (k === 'fireOff' && (fire || darkness > .5) && wx.rain < .4) c.drawImage(A['fire' + Math.floor(t * 7) % 4], x, y - 32);
  }
  /* ───────── 天氣的畫面 ───────── */
  const outdoors = (ox, oy) => { c.beginPath(); c.rect(ox, oy, VW + 1, VH + 1); c.rect(15, 15, 450, 186); };   // 屋子裡不會下雨
  const tops = {}; // 院子東西頂端的積雪：每一直行最上面那幾格變白
  const snowTop = k => tops[k] ||= art(A[k].width, A[k].height, (r, q) => { const { width: w, height: h } = A[k], d = A[k].getContext('2d').getImageData(0, 0, w, h).data; for (let x = 0; x < w; x++) for (let y = 0; y < h * .7; y++) if (d[(y * w + x) * 4 + 3]) { const n = k === 'sakura' ? 5 + x * 7 % 4 : 2; r('#ffffff', x, y, 1, n); r('#d5e0f2', x, y + n, 1, 1); break; } });
  function weather(ox, oy) {
    if (wx.rain + wx.snow < .03) return; c.save(); outdoors(ox, oy); c.clip('evenodd'); const w = VW + 20, h = VH + 20, wrap = (v, n) => (v % n + n) % n;
    if (wx.rain > .03) { const n = Math.round(w * h / 420 * wx.rain); for (let i = 0; i < n; i++) { const s = 210 + i % 5 * 26, x = ox + wrap(i * 61.7 - T * 34 - ox, w) - 10, y = oy + wrap(i * 47.3 + T * s - oy, h) - 10; R('rgba(222,238,252,.6)', Math.round(x), Math.round(y), 1, 6); }
      for (let i = 0; i < n / 3; i++) { const u = (T * 2.2 + i * .37) % 1, k = Math.floor(T * 2.2 + i * .37), x = ox + wrap(i * 97.3 + k * 53, w) - 10, y = oy + wrap(i * 71.9 + k * 89, h) - 10; R('rgba(232,244,255,.6)', Math.round(x - u * 2), Math.round(y), 1 + Math.round(u * 4), 1); } }
    if (wx.snow > .03) { const n = Math.round(w * h / 520 * wx.snow); for (let i = 0; i < n; i++) { const s = 16 + i % 6 * 5, x = ox + wrap(i * 61.7 + Math.sin(T * .8 + i) * 7 - ox, w) - 10, y = oy + wrap(i * 47.3 + T * s - oy, h) - 10, z = i % 4 ? 1 : 2; R('#ffffff', Math.round(x), Math.round(y), z, z); } }
    c.restore();
  }
  /* 上面的時鐘和天氣圖示 */
  const skyI = $('#homeSkyI'), SUN = (r, q = '#ffc94a') => { oval(r, q, 9, 8, 4, 4); for (const [x, y] of [[8, 0], [8, 14], [1, 7], [15, 7], [3, 2], [13, 2], [3, 12], [13, 12]]) r(q, x, y, 2, 2); }, CLOUD = (r, q = '#a9b8c8') => { oval(r, q, 6, 7, 4, 3); oval(r, q, 11, 6, 5, 4); r(q, 2, 7, 15, 4); };
  const ICON = { sun: r => { if (hour() === 'night') { oval(r, '#f0b838', 9, 8, 6, 6); oval(r, '#fffaf0', 12, 6, 5, 5); } else SUN(r, hour() === 'dusk' ? '#ee8b58' : undefined); }, cloud: r => CLOUD(r), rain: r => { CLOUD(r); for (const x of [4, 9, 14]) r('#5f86d8', x, 12, 1, 3); }, snow: r => { CLOUD(r, '#b9c9dc'); for (const [x, y] of [[4, 12], [9, 14], [13, 12]]) r('#6fa0e0', x, y, 2, 2); }, wind: r => { r('#7fa8b8', 2, 4, 11, 2); r('#7fa8b8', 12, 2, 2, 3); r('#7fa8b8', 4, 8, 13, 2); r('#7fa8b8', 1, 12, 9, 2); r('#8cc46f', 13, 12, 3, 2); }, bow: r => ['#ec7f6c', '#ffc94a', '#8cc46f', '#7fb0ee'].forEach((q, i) => { for (let a = 0; a <= 40; a++) { const t = a / 40 * Math.PI; r(q, Math.round(9 - Math.cos(t) * (8 - i * 1.4)), Math.round(13 - Math.sin(t) * (10 - i * 1.6)), 1, 1); } }) };
  function face() {
    const m = Math.floor(clock * 60), t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; $('#homeTime').textContent = t;
    const k = sky + hour(); if (k === shown) return; shown = k; $('#homeDate').textContent = fest.name ? `${date.getMonth() + 1}/${date.getDate()} ${fest.name}` : HomeDate.text(date); const q = skyI.getContext('2d'); q.clearRect(0, 0, 19, 17); ICON[sky]((z, x, y, w, h) => box(q, z, x, y, w, h)); $('#homeSky').setAttribute('aria-label', `現在天氣：${SKIES[sky]}，按一下換天氣`);
  }
  $('#homeSky').onclick = () => { const l = Object.keys(SKIES); setSky(l[(l.indexOf(sky) + 1) % l.length]); Music.blip('G5', .08); tell({ sun: '出太陽了', cloud: '雲變多了', rain: '下雨了', snow: '下雪了', wind: '起風了', bow: '出彩虹了' }[sky]); };

  /* 月曆：每一天和每個節日都能點，從 HomeDate.open 到今天，未來的日子不能點 */
  const cal = $('#homeCal'), jump = (d, h) => { setDate(d); if (h.at) clock = h.at; else clock = 9; if (fest.key && HOME_TALK['f_' + fest.key]) festNews = fest.key; P.forEach(p => { if (!p.job?.byUser) stop(p); p.hold = 0; p.path = null; }); cal.close(); };
  let calM = null;   // 月曆現在翻到哪個月（那個月的 1 號）
  const el = (tag, text, label) => { const b = document.createElement(tag); if (tag === 'button') b.type = 'button'; b.textContent = text; if (label) b.setAttribute('aria-label', label); return b; };
  function month(step) {
    if (step) calM = new Date(calM.getFullYear(), calM.getMonth() + step, 1, 12);
    const y = calM.getFullYear(), m = calM.getMonth(), now = HomeDate.today(); $('#calMonth').textContent = `${y} 年 ${m + 1} 月`;
    $('#calBack').disabled = calM <= HomeDate.open; $('#calFwd').disabled = new Date(y, m + 1, 1) > now;
    const cells = [...'日一二三四五六'].map(w => el('span', w)); for (let i = 0; i < calM.getDay(); i++) cells.push(el('span', ''));
    for (let d = calM; d.getMonth() === m; d = HomeDate.add(d, 1)) { const day = d, late = d > now, h = late ? {} : HomeDate.of(d), b = el('button', d.getDate(), HomeDate.text(d) + (h.name ? ' ' + h.name : '')); b.disabled = late; b.classList.toggle('fest', !!h.name); b.setAttribute('aria-pressed', +d === +date); b.onclick = () => jump(day, h); cells.push(b); }
    $('#calDays').replaceChildren(...cells);
  }
  function openCal() {
    $('#calDate').textContent = `${date.getFullYear()} 年 ${HomeDate.text(date)}`; const n = HomeDate.count(date); $('#calNote').textContent = [fest.name, n < 1 ? `在一起前 ${1 - n} 天` : fest.key !== 'hundred' ? `在一起第 ${n} 天` : ''].filter(Boolean).join('・');
    calM = new Date(date.getFullYear(), date.getMonth(), 1, 12); month(0);
    $('#calList').replaceChildren(...HomeDate.past().map(([d, h]) => { const b = el('button', h.name); b.setAttribute('aria-pressed', +d === +date); b.append(el('span', `${d.getFullYear() === HomeDate.today().getFullYear() ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()}`)); b.onclick = () => jump(d, h); return b; }));
    $('#calPrev').disabled = date <= HomeDate.open; $('#calNext').disabled = date >= HomeDate.today(); cal.showModal(); $('#calBody').scrollTop = 0;
  }
  $('#homeDate').onclick = openCal; $('#calBack').onclick = () => month(-1); $('#calFwd').onclick = () => month(1); $('#calClose').onclick = () => cal.close(); $('#calToday').onclick = () => jump(HomeDate.today(), {}); $('#calPrev').onclick = () => jump(HomeDate.add(date, -1), {}); $('#calNext').onclick = () => jump(HomeDate.add(date, 1), {}); cal.addEventListener('click', e => { if (e.target === cal) cal.close(); });

  /* 燈光：每種大小和顏色只畫一次，之後直接貼 */
  const lights = {}, light = (r, q) => lights[r + q] ||= art(r * 2 + 2, r * 2 + 2, (R, k) => { R('#000', 0, 0, r * 2 + 2, r * 2 + 2); k.globalCompositeOperation = 'screen'; k.globalAlpha = .13; for (let i = 1; i <= 4; i++) oval(R, q, r + 1, r + 1, Math.round(r * i / 4), Math.round(r * i / 5)); });
  function draw() {
    face();
    const [vx, vy] = view(), ox = Math.round(vx * 2) / 2, oy = Math.round(vy * 2) / 2;
    c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingEnabled = false;
    c.save(); c.translate(-ox, -oy);
    const seen = (x, y, w, h) => x < ox + VW && x + w > ox && y < oy + VH && y + h > oy;   // 畫面外的不畫
    if (camUp) { for (let y = Math.floor(oy / 16) * 16; y < oy + VH; y += 16) for (let x = Math.floor(ox / 32) * 32; x < ox + VW; x += 32) if (y < 16 || y > 190 || x < UP + 16 || x > UP + 300) c.drawImage(roof, x, y); c.drawImage(upper, UP, 0); }
    else {
    if (ox < 0 || oy < 0 || ox + VW > W || oy + VH > H) for (let y = Math.floor(oy / 64) * 64; y < oy + VH; y += 64) for (let x = Math.floor(ox / 64) * 64; x < ox + VW; x += 64) c.drawImage(grass, x, y);
    c.drawImage(land, 0, 0); } if (Sprites.loading) { c.restore(); return; }
    if (wx.frost > .02 && !camUp) { c.save(); outdoors(ox, oy); for (const [t, h, i] of [[0, 3, 14], [3, 4, 8], [7, 4, 4], [11, 5, 2], [16, 24, 0], [40, 5, 2], [45, 4, 4], [49, 4, 8], [53, 3, 14]]) c.rect(340 + i, 304 + t, 112 - i * 2, h); c.clip('evenodd');   // 池塘的形狀不積雪
      c.globalAlpha = wx.frost * .8; R('#f4f8ff', ox, oy, VW + 1, VH + 1); c.globalAlpha = wx.frost; for (let i = 0; i < 60; i++) R('#d5e0f2', i * 83 % 474, 206 + i * 47 % 188, 4, 1); c.restore(); }
    if (wx.bow > .03 && !camUp) { c.save(); outdoors(ox, oy); c.clip('evenodd');
    if (wx.bow > .03) ['#ec7f6c', '#f3a85a', '#ffe08a', '#8cc46f', '#7fb0ee', '#b79be6'].forEach((q, i) => { c.globalAlpha = wx.bow * .5; c.strokeStyle = q; c.lineWidth = 5; c.beginPath(); c.arc(240, 420, 206 - i * 5, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1;
    c.restore(); }
    const mode = hour(), glass = { day: ['#9fd4f0', '#d8f0f4'], dusk: ['#ee8b78', '#ffd07f'], night: ['#1c2650', '#3a4680'] }[mode].map((q, i) => wx.cloud > .4 ? mode === 'night' ? ['#232a44', '#3b4460'][i] : ['#8fa0b2', '#b9c4cc'][i] : q);
    const [flash, flashCol] = fires.flash(); for (const [x, y, w] of WINDOWS) if (seen(x, y, w, 30)) {   // 先畫窗外的天空，再蓋上窗框
      R(glass[0], x + 2, y + 2, w - 4, 23); R(glass[1], x + 2, y + 15, w - 4, 10); if (wx.bow > .5) ['#ec7f6c', '#ffd58a', '#8cc46f', '#8fb4ff'].forEach((q, i) => R(q, x + 2, y + 10 + i, w - 4, 1));
      if (wx.cloud > .4) { if (sky !== 'cloud') for (let i = 0; i < w / 4 - 1; i++) R(sky === 'snow' ? '#fff' : '#dcebfa', x + 3 + i * 4, y + 3 + Math.floor(T * (sky === 'snow' ? 6 : 26) + i * 7) % (sky === 'snow' ? 21 : 19), 1, sky === 'snow' ? 1 : 3); }
      else if (mode === 'night') { oval(R, '#fff0b8', x + w - 9, y + 8, 2, 2); for (const [a, b] of [[6, 7], [9, 16], [16, 11], [32, 14], [29, 6]]) if (a < w - 4) R('#fff', x + a, y + b, 1, 1); } else oval(R, '#fff3b0', x + w - 9, y + (mode === 'day' ? 8 : 18), 2, 2);
      if (flash > .02) { c.globalAlpha = flash * .5; R(flashCol, x + 2, y + 2, w - 4, 23); c.globalAlpha = 1; }   // 外面放煙火，窗戶跟著亮一下
      Props.put(c, w > 24 ? 'winW' : 'winS', x, y); }
    if (!camUp) {
    if (fest.flags) A.flags(R, fest.flags); if (fest.hang) A.hang(R, fest.hang, T);
    if (fest.key === 'moon' && mode === 'night' && wx.cloud < .5) { oval(R, '#ffe9a0', 392, 332, 11, 9); oval(R, '#fff6d0', 390, 330, 7, 5); }   // 池塘裡的滿月
    Props.put(c, 'clock', 222, 22); for (const [a, l, q] of [[clock / 12, 3, INK], [clock, 5, '#d95f50']]) for (let i = 0; i <= l; i++) R(q, Math.round(229.5 + Math.sin(a * Math.PI * 2) * i), Math.round(30.5 - Math.cos(a * Math.PI * 2) * i), 1, 1);
    // 池塘裡的魚和水光
    // 錦鯉繞著池塘游，圖是頭朝左上，照游的方向左右上下翻；荷葉和木橋蓋在上面
    if (seen(340, 288, 112, 72)) { for (let i = 0; i < 3; i++) { const a = T * (.22 + i * .04) + i * 2.3, x = Math.round(398 + Math.cos(a) * (32 - i * 6)), y = Math.round(330 + Math.sin(a) * (12 - i * 2)); c.save(); c.translate(x, y); c.scale(Math.sin(a) > 0 ? 1 : -1, Math.cos(a) > 0 ? -1 : 1); c.globalAlpha = .85; Props.put(c, i === 1 ? 'koiB' : 'koiA', -8, -8); c.restore(); } Props.put(c, 'dock', 366, 288); if (wx.frost > .05) { c.globalAlpha = wx.frost; R('#ffffff', 368, 288, 17, 3); R('#ffffff', 370, 296, 9, 1); R('#ffffff', 375, 308, 8, 1); c.globalAlpha = 1; } Props.put(c, 'lilyA', 416, 316); Props.put(c, 'lilyC', 434, 330); Props.put(c, 'lilyB', 352, 334); }
    for (let i = 0; i < 5; i++) if (Math.floor(T * 1.5 + i * 2) % 3) R('#c4e6f4', 366 + i * 13, 324 + i * 7 % 17, 5, 1);
    }
    const list = []; for (const f of F) if (seen(f.x - 4, f.y - f.h - 6, 90, f.h + 12)) list.push(f.sort);
    for (const p of P) if (!p.bed && !p.tub && up(p) === camUp && seen(p.x - 24, p.y - 56, 48, 70)) list.push([p.y + (p.chair ? 12 : p.onBed ? 15 : p.swing ? 5 : p.sit && p.y < 200 ? 3 : 0) + p.who * .1, () => person(p)]);
    if (!camUp) for (const q of PETS) if (seen(q.x - 18, q.y - 36, 36, 40)) list.push([inDen(q) ? 248.5 : q.y, () => pet(q)]);
    if (P.some(p => (p.hug || p.pat) && !p.path)) list.push([Math.max(P[0].y, P[1].y) + (P[0].onBed ? 15.5 : .5), arms]);
    // 節日的東西：門口兩邊、院子、氣球
    if (!camUp) {
    if (fest.door) for (const x of [227, 271]) list.push([214, () => { const i = A[fest.door]; c.drawImage(i, x - i.width / 2, 214 - i.height); }]);
    if (fest.yard) { const i = A[fest.yard]; if (fest.yard === 'arch') { list.push([292, () => c.drawImage(i, 249 - (i.width >> 1), 292 - i.height)]); } else list.push([306, () => { c.fillStyle = 'rgba(40,24,40,.2)'; c.fillRect(300, 304, 20, 3); c.drawImage(i, 297, 306 - i.height + (fest.yard === 'ghost' ? Math.round(Math.sin(T * 2) * 2) - 4 : 0)); }]); }
    if (fest.balloon) [[212, 104], [286, 108], [346, 128], [440, 128], [112, 92], [118, 95]].forEach(([x, y], i) => list.push([y, () => A.balloon(R, x, y, fest.balloon[i % fest.balloon.length], T, i)]));
    }
    // 在院子淋到雨就撐傘：靠近時一起躲他的大傘，離得遠就各撐各的小傘。傘先畫，人再畫；傘柄直直貼在身體旁邊，不會蓋到人
    if (wx.rain > .25) {
      const out = P.filter(p => p.y > 203 && !p.bed), [he, she] = P, open = lim(wx.rain * 1.5, 0, 1), dx = Math.abs(he.x - she.x);
      const foot = p => Math.round((p.y - p.z) * 2) / 2 - (p.swing ? 5 : 0), put = (x, y, z, solo) => list.push([z - .2, () => Pixel.umbrella(c, x, y, open, solo)]);
      const edge = p => p.dir === 'l' || p.dir === 'r' ? p.who ? 6 : 4.5 : p.who ? wearOf(1) === 'home' ? 5 : 9 : p.dir === 'u' ? 7 : 6;   // 手以上的身體離中間多遠（她的長頭髮比較寬）
      const beside = (p, d, z, solo) => put(Math.round(p.x * 2) / 2 + (d > 0 ? edge(p) + .5 : -edge(p) - (p.dir === 'l' || p.dir === 'r' ? 1.5 : 2.5)), foot(p), z, solo);
      if (out.length === 2 && dx <= 24 && Math.abs(he.y - she.y) < 14) {
        const z = Math.min(he.y, she.y); if (he.pat) put(Math.round(he.x * 2) / 2 - .5, foot(he), z); else if (dx < 14) put(Math.round((he.x + she.x) / 2), Math.max(foot(he), foot(she)), z); else beside(he, she.x < he.x ? -1 : 1, z);
      } else for (const p of out) beside(p, p.dir === 'l' ? -1 : 1, p.y, true);
    }
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    for (let i = 0; i < 3; i++) if (!camUp && mode !== 'night' && wx.rain + wx.snow + wx.wind < .4) Pixel.butterfly(c, Math.round(414 + Math.sin(T * .7 + i * 2) * 26), Math.round(212 + Math.sin(T * 1.6 + i) * 9), ['#8fb4ff', '#ffd58a', '#f3a3b5'][i], Math.floor(T * 6 + i) % 2);
    // 晚上：整個變暗，燈和火的旁邊亮
    if (!camUp) weather(ox, oy);
    { const m3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), k = darkness, day = [255, 255, 255], warm = [246, 194, 172], blue = [161, 166, 215], g = 1 - wx.cloud * .17, q = (k < .5 ? m3(day, warm, k * 2) : m3(warm, blue, k * 2 - 1)).map((v, i) => Math.round(v * (i === 2 ? (1 + g) / 2 : g)));
      if (k > .01 || wx.cloud > .02) { c.globalCompositeOperation = 'multiply'; R(`rgb(${q})`, ox, oy, VW + 1, VH + 1); c.globalCompositeOperation = 'source-over'; } }
    if (darkness > .02) { c.globalCompositeOperation = 'screen'; const glow = (x, y, r, q) => { if (seen(x - r, y - r, r * 2, r * 2)) { c.globalAlpha = darkness; c.drawImage(light(r, q), x - r - 1, y - r - 1); c.globalAlpha = 1; } };
      if (camUp) { if (lampOn) { glow(UP + 124, 50, 46, '#c98a3c'); glow(UP + 52, 50, 46, '#c98a3c'); } glow(UP + 280, 92, 58, '#b88a4a'); } else {
      glow(140, 72, 50 + Math.round(Math.sin(T * 6)), '#d07a34'); glow(76, 94, 34, '#b87a3a'); glow(249, 96, 74, '#b87a3a'); glow(392, 100, 62, '#b88a4a'); if (fest.key === 'moon' && wx.cloud < .5) glow(391, 331, 24, '#c8a850'); if (corner() === 'xtree') glow(306, 80, 24, '#b86a4a'); if (corner() === 'rabbit') glow(305, 82, 30, '#c89a4a'); if (fest.hang === 'lantern' || fest.door === 'pumpkin') { glow(227, 206, 20, '#c8642c'); glow(271, 206, 20, '#c8642c'); } if (wx.rain < .4) glow(150, 356, 46 + Math.round(Math.sin(T * 7)), '#d0702c'); }
      c.globalCompositeOperation = 'source-over'; if (!camUp && mode === 'night' && wx.rain + wx.snow < .4) for (let i = 0; i < 12; i++) { const a = Math.sin(T * 1.3 + i * 2.1); if (a > 0) { c.globalAlpha = a; R('#f4ff9a', Math.round(40 + i * 36 + Math.sin(T * .5 + i) * 14), Math.round(250 + i * 47 % 120 + Math.cos(T * .6 + i) * 9), 2, 2); } } c.globalAlpha = 1;
    }
    if (!camUp && fireDark > .02) {   // 放煙火時院子暗一點，炸開的地方照亮地面
      c.save(); outdoors(ox, oy); c.clip('evenodd'); c.globalAlpha = fireDark * .42; R('#0c1038', ox, oy, VW + 1, VH + 1); c.globalCompositeOperation = 'screen';
      for (const [x, y, a, q] of fires.glows()) { c.globalAlpha = a; c.drawImage(light(70, q), x - 71, y - 71); } c.restore(); fires.draw(c);
    }
    for (const f of fx) {
      c.globalAlpha = lim(f.l * 1.5, 0, 1); const x = Math.round(f.x), y = Math.round(f.y);
      if (f.k === 'heart') { if (f.huge) { c.save(); c.translate(x, y); c.scale(2, 2); Pixel.heart(c, -3, -3, f.c); c.restore(); } else Pixel.heart(c, x, y, f.c, !f.big); }
      else if (f.k === 'note') Pixel.note(c, x, y, f.c); else if (f.k === 'z') { R(f.c, x, y, 5, 1); R(f.c, x + 3, y + 1, 1, 1); R(f.c, x + 2, y + 2, 1, 1); R(f.c, x + 1, y + 3, 1, 1); R(f.c, x, y + 4, 5, 1); }
      else if (f.k === 'bubble') { R('#ffffff', x, y - 1, 2, 1); R('#ffffff', x - 1, y, 1, 2); R('#ffffff', x + 2, y, 1, 2); R('#cfe0f3', x, y + 2, 2, 1); } else if (f.k === 'steam') oval(R, '#ffffff', x, y, 2, 1); else if (f.k === 'star') { R(f.c, x - 1, y, 3, 1); R(f.c, x, y - 1, 1, 3); } else if (f.k === 'shoot') { for (let i = 0; i < 14; i++) { c.globalAlpha = (1 - i / 14) * lim(f.l * 2, 0, 1); R(f.c, x - i * 2, Math.round(y - i * .38), 2, 1); } } else R(f.c, x, y, 2, f.k === 'drop' ? 3 : 1);
    } c.globalAlpha = 1;
    // 你操控的人頭上有小箭頭；滑鼠指到的家具有框
    const m = P[me]; if (!m.job || m.job.who.length < 2) { const y = Math.round(m.y - (wx.rain > .25 && m.y > 203 ? 62 : 43) + Math.sin(T * 4)); R(INK, m.x - 4 | 0, y - 5, 8, 3); R('#ffd58a', (m.x - 4 | 0) + 1, y - 4, 6, 1); R(INK, (m.x - 4 | 0) + 1, y - 2, 6, 1); R('#ffd58a', (m.x - 4 | 0) + 2, y - 3, 4, 1); R(INK, (m.x - 4 | 0) + 3, y - 1, 2, 1); }
    if (fade > 0) { c.globalAlpha = fade; R('#2a1614', ox, oy, VW + 1, VH + 1); c.globalAlpha = 1; }
    c.restore();
    // 對話框跟著說話的人
    if (talkP && !bub.hidden) { const x = (talkP.x - vx) * Z, top = (talkP.bed ? 46 : talkP.y - talkP.z - (wx.rain > .25 && talkP.y > 203 ? 62 : 40)) - vy, off = x < -20 || x > VW * Z + 20 || top < -20 || top > VH + 20, w = bub.offsetWidth, l = lim(x - w / 2, 10, Math.max(10, dlg.clientWidth - w - 10)); bub.style.visibility = off ? 'hidden' : ''; bub.style.transform = `translate(${l}px, ${Math.max(66 + bub.offsetHeight, top * Z - 9)}px) translateY(-100%)`; bub.style.setProperty('--tail', lim(x - l, 14, w - 14) + 'px'); }
  }
  /* ───────── 回家：站在房子前面，門打開，走進去 ───────── */
  const INTRO = 3;
  function drawIntro() {
    const t = intro, one = Math.max(1, Math.floor(Math.min(VW / 262, VH / 300, 1.6) * K * 1.25)), s = one / 1.25 / K, w = VW / s, h = VH / s, x0 = Math.round((w - 248) / 2) + 2, y0 = Math.round((h - 300) * .55), px = one / K / s, night = darkness;
    c.setTransform(K * s, 0, 0, K * s, 0, 0); c.imageSmoothingEnabled = false;
    const g = c.createLinearGradient(0, 0, 0, y0 + 215), [a, b] = { day: ['#8ec9e8', '#fdeccb'], dusk: ['#8f7fc0', '#ffc98a'], night: ['#1c2650', '#4a5490'] }[hour()]; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w + 1, h + 1);
    if (hour() === 'night') for (let i = 0; i < 40; i++) R('#fff6d8', i * 61.8 % w | 0, i * 37.3 % (y0 + 180) | 0, 1, 1); else for (const [x, y, k] of [[.1, .12, 1], [.72, .05, .8]]) { oval(R, '#fffaf0', x * w | 0, y0 * .5 + y * 200 | 0, 14 * k | 0, 5); oval(R, '#fffaf0', x * w + 10 | 0, y0 * .5 + y * 200 - 4 | 0, 9, 5); }
    const y = y0 + 212; for (let j = y; j < h; j += 64) for (let i = 0; i < w; i += 64) c.drawImage(grass, i, j);
    for (let j = y + 22; j < h; j += 16) { Props.put(c, 'pL', x0 + 58, j); Props.put(c, 'pR', x0 + 74, j); }
    const [a1, b1, w1, h1] = PIC.house; if (night > .02) { c.globalAlpha = night * .5; R('#101a48', 0, 0, w + 1, h + 1); c.globalAlpha = 1; } c.drawImage(sheet, a1, b1, w1, h1, x0, y0, w1 * px, h1 * px);
    // 門往旁邊打開，裡面亮著燈
    const open = lim((t - 1) / .4, 0, 1), dx = x0 + 51 * px, dy = y0 + 156 * px, dw = 16 * px, dh = 33 * px;
    if (open > 0) { R('#ffd98a', dx, dy, dw * open, dh); R('#fff0c0', dx, dy + dh * .35, dw * open, dh * .65); c.globalAlpha = .3 * open; R('#ffe6a0', dx - 4, dy + dh, dw + 8, 26); c.globalAlpha = 1; }
    const go = lim(t / 1.9, 0, 1), in_ = 1 - lim((t - 1.8) / .35, 0, 1), fy = y0 + 292 - go * 50;
    if (in_ > 0 && !People.loading) { c.globalAlpha = in_; for (const who of [0, 1]) { const x = x0 + 74 + (who ? 1 : -1) * (11 - go * 5); c.fillStyle = 'rgba(40,24,40,.22)'; c.fillRect(x - 7, fy - 1, 14, 3); People.draw(c, wearOf(who), who, 'u', go < 1 ? People.step(t) : 0, x, fy, { smooth: true }); } c.globalAlpha = 1; }
    if (!Sprites.loading) for (const [i, x, f] of [[0, 128, 1], [1, 154, 0]]) { const q = Sprites.pets[i][0]; c.save(); c.translate(x0 + x, y0 + 276 - Math.abs(Math.sin(t * 6 + i)) * 2); if (f) c.scale(-1, 1); c.drawImage(q, -16, -31, 32, 31); c.restore(); }
    const dim = lim((t - 2.3) / .6, 0, 1); if (dim > 0) { c.globalAlpha = dim; R('#2a1614', 0, 0, w + 1, h + 1); c.globalAlpha = 1; }
  }
  function arrive() { intro = -1; fade = 1; dlg.classList.remove('intro'); tell('點地板走，點家具玩，點樓梯上樓'); start(talk(['她：我們回家了', '他：歡迎回家，北鼻']), P); }
  let sized = '';
  function size() { const w = dlg.clientWidth, h = dlg.clientHeight, key = [w, h, devicePixelRatio].join(); if (!w || key === sized) return; sized = key; Z = w < 760 || h < 520 ? 2 : 3; VW = Math.ceil(w / Z); VH = Math.ceil(h / Z); K = Z === 3 ? 3 * Math.min(2, Math.ceil(devicePixelRatio || 1)) : 4; cv.width = VW * K; cv.height = VH * K; cv.style.width = VW * Z + 'px'; cv.style.height = VH * Z + 'px'; }
  function loop(now) {
    if (!on) return; raf = requestAnimationFrame(loop); if (Album.on || Words.on || Coupons.on) { last = now; return; } if (!ready()) { last = now; return; }   // 看相簿、看信時家裡先停住，不用畫
    let rest = Math.max(0, Math.min(.3, (now - last) / 1000 || 0)); last = now;   // 第一格的 now 可能比 open 記的時間早，不能變負的，不然開門動畫會被跳過
    if (intro >= 0) { if ((intro += rest) > INTRO) arrive(); else { if (now - drawn > 28) { drawn = now; drawIntro(); } return; } }
    if (cal.open) rest = 0;   // 看月曆時時間先停
    while (rest > 0) { const dt = Math.min(.05, rest); rest -= dt; step(dt); }
    if (now - drawn > 28) { drawn = now; draw(); }
  }

  /* ───────── 點、鍵盤、按鈕 ───────── */
  function at(e) { const b = cv.getBoundingClientRect(), [vx, vy] = view(), x = (e.clientX - b.left) / Z + vx, y = (e.clientY - b.top) / Z + vy; return [x, y]; }
  function what(x, y) {
    if (camUp ? x < UP : x > W) return null; if (camUp ? x > UP + 172 && x < UP + 212 && y > 132 && y < 194 : x > 26 && x < 66 && y > 18 && y < 88) return ['stairs'];
    for (const p of P) if (p.who !== me && !p.bed && Math.abs(x - p.x) < 11 && y < p.y + 2 && y > p.y - 38) return ['person'];
    for (const q of PETS) if (Math.abs(x - q.x) < 14 && y < q.y + 4 && y > q.y - 22) return [q.k];
    for (const [a, b, w] of WINDOWS) if (x > a - 2 && x < a + w + 2 && y > b - 3 && y < b + 31) return ['window', a + w / 2];
    for (const [k, s] of Object.entries(SPOTS)) if (s.hit && k !== 'window' && x >= s.hit[0] && x <= s.hit[2] && y >= s.hit[1] && y <= s.hit[3]) return [k];
    return null;
  }
  cv.addEventListener('pointerdown', e => {
    if (!on || !e.isPrimary) return; e.preventDefault(); if (intro >= 0) { intro = Math.max(intro, 2.3); return; } let [x, y] = at(e); const w = what(x, y); x = camUp ? lim(x, UP + 20, UP + 340) : lim(x, 0, W);
    if (w?.[0] === 'person') { act(pick(['hug', 'kiss', 'chat', 'pat', 'dance'])); return; }
    if (w) { fx.push({ k: 'star', x, y, vx: 0, vy: -6, l: .8, c: '#ffd76a' }); Music.blip('E5', .08); use(...w); return; }
    const p = P[me]; stop(p); calmDown(p); p.path = route(p.x, p.y, x, y); p.hold = 7; fx.push({ k: 'heart', x: x - 2, y: y - 2, vx: 0, vy: -4, l: .7, c: '#fff6e6' });
  });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || intro >= 0) return; const w = what(...at(e)), tag = $('#homeTag'); cv.style.cursor = w ? 'pointer' : ''; tag.hidden = !w; if (w) { tag.textContent = w[0] === 'person' ? P[1 - me].who ? '婷' : '誠' : SPOTS[w[0]].name; tag.style.transform = `translate(${lim(e.clientX + 14, 0, innerWidth - 110)}px, ${e.clientY + 16}px)`; } });
  cv.addEventListener('pointerleave', () => { $('#homeTag').hidden = true; });
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  dlg.addEventListener('contextmenu', e => e.preventDefault());
  const KEY = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight' };
  dlg.addEventListener('keydown', e => {
    if (!on || cal.open || intro >= 0) return; const k = KEY[e.key.toLowerCase()] || e.key; if (/^Arrow/.test(k)) { e.preventDefault(); keys[k] = 1; return; }
    if ((k === 'Enter' || k === ' ') && !big.hidden) { e.preventDefault(); more(); return; }
    if ((k === 'Enter' || k === ' ') && !e.target.closest('button')) {   // 對最近的東西按 Enter
      e.preventDefault(); const p = P[me]; let best = null, d = 34;
      const near = (n, x, y) => { const q = Math.hypot(x - p.x, y - p.y); if (q < d) { d = q; best = n; } };
      near(['person'], P[1 - me].x, P[1 - me].y); PETS.forEach(q => near([q.k], q.x, q.y)); WINDOWS.forEach(([a, , w]) => near(['window', a + w / 2], a + w / 2, 70));
      for (const [n, s] of Object.entries(SPOTS)) if (s.hit && n !== 'window') near([n], lim(p.x, s.hit[0], s.hit[2]), lim(p.y, s.hit[1], s.hit[3]));
      if (best) best[0] === 'person' ? act('chat') : use(...best);
    }
  });
  dlg.addEventListener('keyup', e => { keys[KEY[e.key.toLowerCase()] || e.key] = 0; });
  const release = () => { for (const k in keys) keys[k] = 0; }; addEventListener('blur', release); document.addEventListener('visibilitychange', release);
  dlg.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => { act(b.dataset.act); cv.focus({ preventScroll: true }); }; }); big.onclick = more;
  $('#homeHand').onclick = () => { together = !together; $('#homeHand').setAttribute('aria-pressed', together); if (together) { Album.warm(); start(talk([me ? '他（愛）：牽好，去哪都跟著妳' : '她（愛）：牽好，去哪都跟著你']), [...P], true, true); cv.focus({ preventScroll: true }); } };
  const label = () => { $('#homeWho').textContent = `我是${me ? '婷' : '誠'}`; $('#homeWho').setAttribute('aria-label', `現在操控${me ? '婷' : '誠'}，按一下換人`); };
  $('#homeWho').onclick = () => { me = 1 - me; label(); P[me].hold = 3; };
  $('#homeLeave').onclick = () => dlg.close();
  /* 手機打開信或相簿時，畫面大小可能變了卻沒有 resize 事件，所以直接看家的大小。只看 resize 的話右邊會露出綠底 */
  const fit = () => { if (on) { size(); if (intro < 0 && ready()) draw(); } }; addEventListener('resize', fit); new ResizeObserver(fit).observe(dlg);
  dlg.addEventListener('close', () => { on = false; cancelAnimationFrame(raf); release(); P.forEach(stop); bub.hidden = true; $('#homeTag').hidden = true; back?.(); });
  function open(done) {
    back = done; on = true; news = null; shown = ''; fx = []; fires.clear(); firePlan = null; P.forEach(p => { stop(p); calmDown(p); p.hold = 0; }); P[0].x = 236; P[1].x = 262; P[0].y = P[1].y = 172; P[0].dir = P[1].dir = 'd'; camX = 249; camY = 150; camUp = false; bath = false; duoIn = 5; intro = matchMedia('(prefers-reduced-motion: reduce)').matches ? INTRO : 0; dlg.classList.add('intro');
    dlg.showModal(); size(); label(); count(); cv.focus({ preventScroll: true }); last = performance.now(); raf = requestAnimationFrame(loop);
  }
  return { open, get on() { return on; }, debug: { ready, arrive, get intro() { return intro; }, set intro(v) { intro = v; }, get camUp() { return camUp; }, get size() { return [VW, VH, Z, K]; }, P, PETS, SPOTS, DUO, step, draw, use, act, start, route, solid, cell, wx, setSky, setDate, firework, get date() { return date; }, get fest() { return fest; }, get clock() { return clock; }, get sky() { return sky; }, set time(v) { clock = { day: 12, dusk: 18, night: 22 }[v] ?? v; darkness = nightAt(clock); }, view } };
})();
