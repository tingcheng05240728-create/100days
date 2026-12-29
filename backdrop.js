/* 回憶頁的背景：雲、城市、遠山、樹林、地面。
   形狀只算一次，存成「第幾號顏色」的格子；每一頁再依天色填上顏色，所以換頁和同一頁變天時都會慢慢變色。 */
const Backdrop = (() => {
  const { mix } = Pixel, TAU = Math.PI * 2, CREAM = [255, 252, 244], GOLD = [255, 214, 130], INK = [42, 30, 58];
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* 一張格子圖：set 填號碼（左右相接），paint 依號碼上色，顏色沒變就不重畫。0 號是透明 */
  function grid(w, h) {
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d'), img = c.createImageData(w, h), px = new Uint32Array(img.data.buffer), d = new Uint8Array(w * h);
    let key = '';
    return {
      w, h,
      get: (x, y) => d[y * w + (x % w + w) % w],
      set(k, x, y, ww = 1, hh = 1) { for (let j = Math.max(0, y); j < Math.min(h, y + hh); j++) for (let i = x; i < x + ww; i++) d[j * w + (i % w + w) % w] = k; },
      paint(cols) {
        const q = [0, ...cols.map(([r, g, b, a = 1]) => (Math.round(a * 255) << 24 | Math.round(b) << 16 | Math.round(g) << 8 | Math.round(r)) >>> 0)], s = q.join();
        if (s !== key) { key = s; for (let i = 0; i < d.length; i++) px[i] = q[d[i]]; c.putImageData(img, 0, 0); }
        return cv;
      },
    };
  }
  const tile = (c, cv, off, y, W) => { const L = cv.width; for (let x = -((Math.round(off) % L + L) % L); x < W; x += L) c.drawImage(cv, x, y); };
  const fade = (q, a) => [q[0], q[1], q[2], a];

  /* ── 雲 ── 幾顆圓疊成一朵，底是平的。1 亮面、2 本體、3 陰影 */
  const PUFF = [
    [58, 21, [[9, 16, 7], [49, 16, 7], [20, 12, 9], [39, 12, 9], [29, 9, 9]]],
    [42, 16, [[7, 12, 6], [35, 12, 5], [27, 9, 7], [16, 7, 7]]],
    [30, 12, [[5, 9, 4], [24, 9, 4], [18, 7, 5], [11, 5, 5]]],
    [72, 18, [[8, 14, 6], [64, 14, 6], [22, 11, 7], [52, 11, 8], [37, 8, 8]]],
    [20, 8, [[4, 6, 3], [15, 6, 3], [9, 4, 4]]],
  ].map(([w, h, list]) => {
    const g = grid(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const [cx, cy, r] of list) {
      const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > r * r + r * .6) continue;
      const n = (dx * .6 + dy) / r; g.set(n < -.42 ? 1 : n > .55 ? 3 : 2, x, y);
    }
    const [l, r] = [list[0], list[1]]; for (let y = l[1]; y < h; y++) for (let x = l[0]; x <= r[0]; x++) if (!g.get(x, y)) g.set(2, x, y);
    for (let x = 0; x < w; x++) for (const j of [1, 2]) if (g.get(x, h - j) && (j === 1 || x % 2)) g.set(3, x, h - j);
    return g;
  });
  let tint = [CREAM, CREAM, CREAM];
  function cloud(c, i, x, y) { c.drawImage(PUFF[i % PUFF.length].paint(tint), Math.round(x), Math.round(y)); }
  // 位置（左右、高低）、哪一朵、飄多快
  const DRIFT = [[.1, .1, 0, 1.3], [.5, .045, 1, 1], [.8, .2, 3, 1.5], [.3, .27, 2, .8], [.98, .1, 2, .9], [.66, .32, 4, .7]];
  function clouds(c, W, H, pal, t) {
    const day = 1 - pal.star * .85, mid = mix(pal.s[0], pal.s[1], .55);
    tint = [mix(mid, CREAM, .2 + .68 * day), mix(mid, CREAM, .12 + .5 * day), mix(mid, CREAM, .06 + .28 * day)];
    c.globalAlpha = .55 + .37 * day;
    DRIFT.forEach(([x, y, k, v], i) => { if (W < 200 && i > 3) return; if (W < 200) k = [1, 2, 1, 4][i]; cloud(c, k, (x * W + t * v) % (W + 90) - 76, y * H); });
    c.globalAlpha = 1;
  }

  /* ── 城市 ── 1 後排、2 前排、3 側面、4 亮的窗、5 暗的窗、6 屋頂的亮邊 */
  const CL = 560, CH = 62;
  let town, lamps = [];
  function buildTown() {
    const r = seeded(520), n = (a, b) => a + Math.floor(r() * (b - a + 1)); town = grid(CL, CH);
    for (let x = 0; x < CL;) { const w = n(12, 24), h = n(22, 40); town.set(1, x, CH - h, w, h); if (r() < .4) town.set(1, x + 3, CH - h - 3, w - 6, 3); x += w; }
    for (let x = 0; x < CL - 8;) {
      const w = Math.min(n(9, 19), CL - x), h = n(18, 46), y = CH - h, kind = n(0, 6);
      town.set(2, x, y, w, h); town.set(3, x + w - 3, y, 3, h); town.set(6, x, y, w - 3, 1);
      if (kind === 0) { town.set(3, x + 2, y - 6, 6, 4); town.set(6, x + 2, y - 6, 6, 1); town.set(3, x + 3, y - 2, 1, 2); town.set(3, x + 6, y - 2, 1, 2); }          // 水塔
      else if (kind === 1) { const m = x + (w >> 1); town.set(2, m - 2, y - 3, 5, 3); town.set(3, m, y - 10, 1, 7); lamps.push([m, y - 11]); }                          // 天線
      else if (kind === 2) for (let j = 0; j < Math.ceil(w / 2); j++) { town.set(3, x + j, y - 1 - (j >> 1), w - j * 2, 1); }                                                 // 斜屋頂
      else if (kind === 3) { town.set(2, x + 2, y - 4, w - 5, 4); town.set(6, x + 2, y - 4, w - 6, 1); }                                                                    // 退縮的頂樓
      else if (kind === 4) for (let j = 0; j < 4; j++) town.set(j < 2 ? 6 : 2, x + (w >> 1) - 1 - j, y - 4 + j, 3 + j * 2, 1);                                                // 圓頂
      else if (kind === 5) town.set(3, x + 1, y - 2, 4, 2);
      for (let j = y + 3; j < CH - 3; j += 4) for (let i = x + 2; i < x + w - 4; i += 3) { const q = r(); if (q < .78) town.set(q < .34 ? 4 : 5, i, j, kind % 2 ? 2 : 1, 2); }
      x += w + n(0, 2);
    }
  }
  function city(c, W, hz, pal, scroll, t) {
    if (pal.city < .02) return; if (!town) buildTown();
    const base = mix(pal.a, pal.s[1], .3), a = Math.min(1, pal.city * 1.7), y = hz + 16 - CH, off = Math.round(scroll * 6);
    tile(c, town.paint([fade(mix(pal.a, pal.s[1], .62), a), fade(base, a), fade(mix(base, INK, .16), a), fade(mix(base, GOLD, .22 + pal.city * .62), a), fade(mix(base, INK, .1), a), fade(mix(base, pal.s[2], .3), a)]), off, y, W);
    if (pal.city > .5) lamps.forEach(([x, ly], i) => { if (Math.sin(t * 2 + i * 2) > 0) { c.fillStyle = '#ff8a72'; for (let X = ((x - off) % CL + CL) % CL; X < W; X += CL) c.fillRect(X, y + ly, 1, 1); } });
  }

  /* ── 山和樹林 ── 1 亮面、2 本體、3 陰影。高度跟著畫面走，換大小才重算 */
  const HL = 600;
  let far, near, tall = 0;
  const ridge = (x, amp, k, p) => amp * (.5 - .3 * Math.sin(TAU * k * x / HL + p) - .14 * Math.sin(TAU * (k * 2 + 1) * x / HL + 1) - .06 * Math.sin(TAU * (k * 5 + 2) * x / HL));
  function tree(g, x, y, r, pointy) {
    if (pointy) { for (let j = 0; j < r * 2 + 2; j++) { const w = j >> 1, z = j % 4 === 3 ? 1 : 0; g.set(2, x - w - z, y + j, (w + z) * 2 + 1); g.set(1, x - w - z, y + j, 1 + (w >> 1)); g.set(3, x + w + z, y + j); } return; }
    for (let j = -r; j <= r + 2; j++) { const w = j > r ? 0 : Math.floor(Math.sqrt(r * r - j * j + r * .6)); for (let i = -w; i <= w; i++) { const n = (i * .7 + j) / r; g.set(n < -.5 ? 1 : n > .6 ? 3 : 2, x + i, y + r + j); } }
  }
  function buildHills(H) {
    tall = H; const a1 = Math.round(H * .13), a2 = Math.round(H * .085), r = seeded(1998);
    far = grid(HL, a1 + 34); near = grid(HL, a2 + 40);
    // 遠山：山稜有小小的樹尖，向陽面亮一點，山谷暗一點
    for (let x = 0; x < HL; x++) {
      const y = Math.floor(8 + ridge(x, a1, 2, 0)), up = ridge(x + 3, a1, 2, 0) < ridge(x - 3, a1, 2, 0), tip = [0, 1, 2, 1, 0, 1][x % 6] * (Math.sin(x * .11) > -.3 ? 1 : 0);
      far.set(2, x, y - tip, 1, far.h);
      if (up) far.set(1, x, y - tip, 1, 2);
      for (let j = 4; j < a1 + 20; j++) { const v = Math.sin(TAU * x * 9 / HL + j * .16) + Math.sin(TAU * x * 4 / HL - j * .1); if (v > 1.15 && (x + j) % 2) far.set(3, x, y + j); else if (v < -1.35 && (x + j) % 2) far.set(1, x, y + j); }
    }
    // 近山：前後三排樹
    for (let x = 0; x < HL; x++) near.set(3, x, Math.floor(16 + ridge(x, a2, 3, 2)), 1, near.h);
    for (let k = 0; k < 4; k++) for (let x = k * 3; x < HL; x += 6 + Math.floor(r() * 5)) { const s = 3 + Math.floor(r() * 3), p = r() < .38; tree(near, x, Math.floor(16 + ridge(x, a2, 3, 2)) - (k ? 0 : p ? 5 : 2) - s + k * 6, s, p); }
  }
  function hills(c, W, H, hz, pal, scroll) {
    if (tall !== H) buildHills(H);
    const y1 = hz + 12 - Math.round(H * .13) - 8, y2 = hz + 20 - Math.round(H * .085) - 16;
    c.fillStyle = Pixel.css(pal.a); c.fillRect(0, y1 + far.h - 1, W, H);
    tile(c, far.paint([mix(pal.a, pal.s[2], .28), pal.a, mix(pal.a, pal.n, .38)]), scroll * 14, y1, W);
    const sea = pal.sea || 0;
    if (sea < 1) {
      c.globalAlpha = 1 - sea; c.fillStyle = Pixel.css(mix(pal.n, INK, .13)); c.fillRect(0, y2 + near.h - 1, W, H);
      tile(c, near.paint([mix(pal.n, pal.s[2], .24), pal.n, mix(pal.n, INK, .13)]), scroll * 30, y2, W);
    }
    // 飛在海上時沒有樹林，換成海面，遠山就像遠方的小島
    if (sea > .02) {
      const y = hz + 4; c.globalAlpha = sea; c.fillStyle = Pixel.css(mix(pal.g, pal.s[2], .22)); c.fillRect(0, y, W, 5); c.fillStyle = Pixel.css(mix(pal.g, pal.s[2], .1)); c.fillRect(0, y + 5, W, H);
      c.fillStyle = 'rgba(255,252,244,.4)'; for (let i = 0; i < 34; i++) c.fillRect(((i * 53 - Math.round(scroll * 30)) % W + W) % W, y + 1 + i * 5 % 22, 3 + i % 5, 1);
    }
    c.globalAlpha = 1;
  }

  /* ── 地面 ── 1 草地、2 草尖亮、3 草叢暗、4 泥土、5 泥土暗、6 小石頭、7 小花。UP 是草地上緣多留的高度 */
  const UP = 4, SOILS = {};
  function buildSoil(W, H, band) {
    const g = grid(W, H + UP), r = seeded(724), n = (a, b) => a + Math.floor(r() * (b - a + 1)), e = UP + band;
    g.set(1, 0, UP, W, band); g.set(4, 0, e, W, H);
    for (let x = 0; x < W; x += 1) if (r() < .72) g.set(2, x, UP);
    for (let x = n(0, 3); x < W; x += n(4, 9)) { const h = n(1, 2); g.set(1, x, UP - h, 1, h); g.set(2, x + 1, UP - 1); if (r() < .3) { g.set(1, x + 2, UP - h - 1, 1, h + 1); g.set(2, x + 2, UP - h - 1); } }
    // 走路的線在中間，草叢避開它，只長在上下兩邊
    for (let x = n(4, 16); x < W; x += n(11, 24)) { const y = r() < .4 ? UP + 2 : e - n(2, 3); g.set(3, x, y, 1, 2); g.set(3, x + 2, y, 1, 2); g.set(3, x + 1, y + 1); }
    for (let x = n(20, 50); x < W; x += n(38, 80)) g.set(7, x, e - 3, 2, 1);
    // 草地垂到泥土上，邊緣長短不一
    for (let x = 0; x < W;) { const w = n(2, 5), h = n(0, 2); g.set(1, x, e, w, h); g.set(5, x, e + h, w, 1); x += w; }
    for (let i = 0; i < W * H / 90; i++) { const x = n(0, W), y = e + n(4, Math.max(5, H - band)); g.set(5, x, y, n(2, 5), 1); }
    for (let x = n(6, 30); x < W; x += n(26, 60)) { const y = e + n(4, Math.max(5, H - band - 3)), w = n(3, 5); g.set(6, x, y, w, 2); g.set(5, x, y + 2, w, 1); }
    return g;
  }
  // g 是地面的高度，band 是草地多厚；海上（sea）沒有草和石頭
  function soil(c, W, g, H, pal, band = 13, slot = 'walk') {
    const h = H - g, k = [W, h, band].join(); if (SOILS[slot]?.k !== k) SOILS[slot] = { k, g: buildSoil(W, h, band) };
    const land = 1 - (pal.sea || 0), to = (q, base) => mix(base, q, land), smooth = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false;
    c.fillStyle = Pixel.css(pal.g); c.fillRect(0, g, W, band);
    c.drawImage(SOILS[slot].g.paint([pal.g, to(mix(pal.g, CREAM, .22), pal.g), to(mix(pal.g, pal.k, .75), pal.g), pal.k, to(mix(pal.k, INK, .12), pal.k), to(mix(pal.k, CREAM, .2), pal.k), to(mix(pal.g, CREAM, .7), pal.g)]), 0, g - UP);
    c.imageSmoothingEnabled = smooth;
  }
  return { cloud, clouds, city, hills, soil };
})();
