/* 開飛機的旅程：起飛 → 穿過雲 → 台灣慢慢離開 → 海 → 馬來西亞越來越近 → 穿過雲 → 看到咖啡廳。
   p 是遊戲進度 0～1。海岸線照真的經緯度描，是簡化過的形狀。 */
const Voyage = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), num = (a, b, t) => a + (b - a) * t;
  const ease = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const UP = [.1, .25], DOWN = [.83, .98], mid = ([a, b]) => (a + b) / 2;   // 兩次穿過雲的時間

  /* ── 形狀：1 鄰國、2 台灣和馬來西亞、3 山 ── */
  const TAIWAN = [
    [2, [[121.55, 25.3], [121.75, 25.15], [122, 25], [121.85, 24.8], [121.83, 24.6], [121.65, 24.15], [121.6, 23.95], [121.5, 23.5], [121.35, 23.1], [121.15, 22.75], [120.95, 22.4], [120.88, 22.05], [120.85, 21.9], [120.72, 21.95], [120.68, 22.2], [120.55, 22.4], [120.3, 22.55], [120.15, 22.85], [120.05, 23.1], [120.12, 23.4], [120.17, 23.7], [120.35, 24], [120.5, 24.3], [120.7, 24.6], [120.9, 24.85], [121.05, 25.05], [121.3, 25.12]]],
    [3, [[121.6, 24.75], [121.55, 24.4], [121.4, 23.9], [121.25, 23.4], [121, 22.9], [120.8, 22.4], [120.72, 22.7], [120.85, 23.3], [120.95, 23.8], [121.1, 24.3], [121.35, 24.7]]],
    [2, [[119.5, 23.65], [119.68, 23.65], [119.68, 23.5], [119.5, 23.5]]],   // 澎湖
    [2, [[121.45, 22.1], [121.6, 22.1], [121.6, 22], [121.45, 22]]],         // 蘭嶼
  ];
  const BORNEO = [[109.65, 2.08], [110.3, 1.7], [111.2, 1.5], [111.3, 2.5], [113, 3.2], [114, 4.5], [115.2, 5.1], [115.9, 6], [116.8, 7], [117.7, 6.4], [119.2, 5.2], [118.1, 4.3], [117.6, 3.3], [118, 2.2], [119, .9], [117.6, .6], [117.4, -.8], [116.4, -1.8], [116.3, -3.6], [114.6, -4.1], [113, -3.2], [111.8, -3.4], [110.2, -2.8], [109.9, -1.3], [109.1, -.4], [108.9, 1.2]];
  const MALAYSIA = [
    [1, BORNEO],
    [2, [[109.65, 2.08], [110.3, 1.7], [111.2, 1.5], [111.3, 2.5], [113, 3.2], [114, 4.5], [115.2, 5.1], [115.9, 6], [116.8, 7], [117.7, 6.4], [119.2, 5.2], [118.1, 4.3], [117.6, 4.17], [116.5, 4.35], [115.6, 4.2], [115.6, 3.4], [115.1, 2.9], [115.2, 2.5], [114.9, 2], [114.5, 1.45], [113.8, 1.25], [113, 1.55], [112.2, 1.45], [111.8, 1], [111.2, 1.05], [110.5, .87], [110, 1.3]]],
    [3, [[115.1, 2.5], [115.5, 3.5], [115.5, 4.3], [116.3, 5.9], [116.6, 6], [116.3, 4.9], [115.6, 3.4], [115, 2.2], [114.4, 1.6], [113.6, 1.5], [114.2, 2]]],
    [1, [[114.1, 4.6], [114.9, 4.95], [115.2, 4.8], [115, 4.3], [114.6, 4.1]]],   // 汶萊
    [1, [[95.3, 5.6], [97.5, 5.2], [100.3, 2.8], [103.4, .4], [104.4, -1.2], [106, -3], [105.8, -5.8], [104.5, -5.8], [101.3, -3], [98.8, 1.7]]],
    [1, [[100.1, 6.5], [99, 8], [99.3, 9.6], [100.1, 9.6], [100.3, 8.4], [100.9, 6.9], [102.1, 6.2], [101.1, 5.6]]],
    [2, [[100.1, 6.5], [100.35, 5.6], [100.6, 4.4], [101.3, 2.9], [102.2, 2.2], [103.4, 1.4], [104.2, 1.4], [103.5, 2.9], [103.4, 4.8], [102.6, 5.8], [102.1, 6.2], [101.8, 5.8], [101.1, 5.6], [100.8, 6.3]]],
    [3, [[101.1, 5.4], [101.5, 5.3], [102.1, 3.6], [101.9, 3], [101.5, 3.6]]],
  ];
  const TAICHUNG = [120.67, 24.15], KUCHING = [110.34, 1.55];

  let cv, c, img, px, cell, W = 0, H = 0;
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h;
    cv = Object.assign(document.createElement('canvas'), { width: W, height: H }); c = cv.getContext('2d'); img = c.createImageData(W, H); px = new Uint32Array(img.data.buffer); cell = new Uint8Array(W * H);
  }
  // 逐列填滿一個多邊形
  function fill(list, to, v, top) {
    const q = list.map(to); let lo = H, hi = top; for (const [, y] of q) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
    for (let y = Math.max(top, Math.floor(lo)); y <= Math.min(H - 1, Math.ceil(hi)); y++) {
      const cut = [], m = y + .5;
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > m !== q[j][1] > m) cut.push((q[j][0] - q[i][0]) * (m - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]);
      cut.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cut.length; i += 2) for (let x = Math.max(0, Math.ceil(cut[i] - .5)); x < Math.min(W, cut[i + 1] + .5); x++) cell[y * W + x] = v;
    }
  }
  const u32 = q => (255 << 24 | Math.round(q[2]) << 16 | Math.round(q[1]) << 8 | Math.round(q[0])) >>> 0;
  function pin(x, y) {
    x = Math.round(x); y = Math.round(y); const R = (f, a, b, w, h) => { c.fillStyle = f; c.fillRect(x + a, y + b, w, h); };
    R('#3b2838', -4, -3, 9, 7); R('#3b2838', -3, -4, 7, 9); R('#fffaf0', -3, -3, 7, 7);
    R('#d95f50', -2, -2, 2, 1); R('#d95f50', 1, -2, 2, 1); R('#d95f50', -2, -1, 5, 2); R('#d95f50', -1, 1, 3, 1); R('#d95f50', 0, 2, 1, 1);
  }

  /* ── 從高處往下看 ── */
  function above(pal, t, p) {
    const top = Math.floor(H * .2), h = H - top, tone = (q, k = .16) => u32(Pixel.mix(q, pal.s[1], k)), far = Pixel.mix('#5fa8c9', pal.s[2], .55);
    cell.fill(0);
    let pinAt = null;
    if (p < .5) {   // 台灣：往左後方離開
      const k = ease(p, .25, .49), s = Math.min(W * .72 / 2.2, h * .8 / 3.5) * num(1.1, .62, k), x0 = num(W * .5, -W * .42, k), y0 = num(top + h * .52, top + h * .36, k);
      const to = ([a, b]) => [x0 + (a - 120.95) * s * .92, y0 + (23.6 - b) * s]; TAIWAN.forEach(([v, l]) => fill(l, to, v, top)); pinAt = to(TAICHUNG);
    } else {        // 馬來西亞：從右邊進來，再往古晉靠近
      const k = ease(p, .52, .72), z = ease(p, .71, .9), s = Math.min(W * .98 / 20, h * .8 / 11.5) * num(.8, 1, k) * num(1, 5.5, z), f = ease(p, .72, .86);
      const x0 = num(W * 1.75, W * .5, k), y0 = top + h * .52, lon = num(109.6, KUCHING[0], f), lat = num(2.2, KUCHING[1], f);
      const to = ([a, b]) => [x0 + (a - lon) * s, y0 + (lat - b) * s]; MALAYSIA.forEach(([v, l]) => fill(l, to, v, top)); pinAt = to(KUCHING);
    }
    const SEA = tone('#5fa8c9'), DEEP = tone('#549dc0'), SHADE = tone('#4489ad'), FOAM = tone('#b5e2ea'), WAVE = tone('#86c6dc');
    const LAND = [0, tone('#dccd9c'), tone('#94c873'), tone('#6fa65c')], LIT = [0, tone('#ede0b4'), tone('#b6dc8a'), tone('#8fc272')], DARK = [0, tone('#a89a6c'), tone('#5e8f4e'), tone('#4f8248')];
    const off = Math.floor(t * 9);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (y < top) { px[i] = 0; continue; }
      const v = cell[i];
      if (v) { const u = y > top ? cell[i - W] : v, d = y < H - 1 ? cell[i + W] : v; px[i] = !d ? DARK[v] : !u || (v === 3 && u !== 3) ? LIT[v] : v === 3 && d !== 3 ? DARK[3] : LAND[v]; continue; }
      if (y > top + 1 && (cell[i - W] || cell[i - W * 2])) px[i] = SHADE;
      else if ((x && cell[i - 1]) || (x < W - 1 && cell[i + 1]) || (y < H - 1 && cell[i + W])) px[i] = FOAM;
      else { const X = x + off, r = (Math.floor(X / 11) * 7 + Math.floor(y / 5) * 13) % 17; px[i] = y % 5 === 2 && r === 0 && X % 11 < 5 ? WAVE : r === 5 && y % 5 > 2 ? DEEP : SEA; }
    }
    c.putImageData(img, 0, 0);
    for (let j = 0; j < 4; j++) { c.fillStyle = Pixel.css(far, .75 - j * .18); c.fillRect(0, top + j * 2, W, 2); }   // 海平線的霧
    if (pinAt && pinAt[1] > top + 6) pin(...pinAt);
    // 飛機下面的小雲和它的影子
    for (const [i, x, y, v] of [[2, .15, .42, 15], [4, .62, .33, 11], [1, .9, .76, 21], [4, .4, .88, 24]]) {
      const X = Math.round((((x * W - t * v) % (W + 70)) + W + 70) % (W + 70)) - 60, Y = Math.round(top + h * y * .96);
      c.globalAlpha = .16; c.fillStyle = '#1f3a5c'; c.fillRect(X + 8, Y + 21, 24, 3); c.fillRect(X + 11, Y + 20, 17, 5); c.globalAlpha = .8; Backdrop.cloud(c, i, X, Y); c.globalAlpha = 1;
    }
  }

  /* ── 雲層 ── q：0 還沒到、1 已經過去；down：雲往下走（飛機往上） */
  function bank(g, pal, q, down) {
    if (q <= 0 || q >= 1) return;
    const r = Math.max(9, Math.round(W * .07)), L = H * 1.1 + r * 2, y0 = Math.round(down ? q * (H + L) - L : H - q * (H + L));
    const base = Pixel.mix('#fffcf4', pal.s[1], .1 + (pal.star || 0) * .4), lo = Pixel.css(Pixel.mix(base, pal.s[1], .34)), m = Pixel.css(Pixel.mix(base, pal.s[1], .14)), hi = Pixel.css(base);
    const disc = (x, y, R, f) => { g.fillStyle = f; for (let j = -R; j <= R; j++) { const w = Math.floor(Math.sqrt(R * R - j * j + R * .6)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } };
    for (let i = -1, x = -r; x < W + r; x += Math.round(r * 1.1), i++) { const a = (i * 7 + 21) % 5 - 2; disc(x, Math.round(y0 + L - r * .6 + a), r, lo); disc(x + 3, y0 + r + a, r, hi); }
    g.fillStyle = m; g.fillRect(0, y0 + r, W, Math.round(L - r * 2));
    // 裡面疊一朵一朵的雲，位置固定，才不會是一片白
    for (let i = 0, n = Math.round(W * L / 1100); i < n; i++) { const x = (i * 97 + 31) % (W + 60) - 60, y = y0 + r * 1.6 + (i * .6180339 % 1) * (L - r * 3.4 - 18); g.globalAlpha = .75; Backdrop.cloud(g, i * 3, x, y); }
    g.globalAlpha = 1;
  }

  /* 地面要往下退多少（0～1）：起飛後退開，快降落時升上來 */
  const lift = p => p < .5 ? ease(p, .05, .15) : 1 - ease(p, .89, .99);
  function draw(sky, pal, t, p) {
    const g = sky.getContext('2d'); size(sky.width, sky.height);
    if (p > mid(UP) && p < mid(DOWN)) { above(pal, t, p); g.drawImage(cv, 0, 0); }
    bank(g, pal, (p - UP[0]) / (UP[1] - UP[0]), true); bank(g, pal, (p - DOWN[0]) / (DOWN[1] - DOWN[0]), false);
  }
  return { draw, lift };
})();
