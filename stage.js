/* 謝幕：布幕拉上 → 拉開是舞台 → 大家走出來鞠躬 → 布幕再拉上 → 拉開是最後的文字 */
const Stage = (() => {
  // 時間表（秒）
  const AT = { shut: 1.3, open: 1.9, walk: 2.6, meet: 5, bows: [5.5, 7.4], close: 10.4, dark: 11.7, reveal: 12.2, end: 13.8 };
  // 謝幕名單：[幾秒出現, 小字, 大字]
  const CREDITS = [[3, '我們的 100 天', '謝幕'], [5.2, '主演', '誠 ♥ 婷'], [7.2, '友情演出', '小老虎　小羊　柴犬'], [9.1, '最重要的觀眾', '謝謝妳，北鼻']];
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } };
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const RED = ['#7a1f30', '#9c2838', '#bb3643', '#d24d50'];

  /* 一邊的布幕，w 是目前寬度；收得越窄，皺褶越密 */
  function drape(c, W, H, w, side, t) {
    if (w < 1) return;
    const folds = Math.max(4, W / 30), px = x => side ? W - 1 - x : x;
    for (let x = 0; x < w; x++) {
      const s = Math.sin(x / w * folds * Math.PI * 2 + Math.sin(t * 1.5) * .35), k = s > .55 ? 3 : s > 0 ? 2 : s > -.6 ? 1 : 0;
      c.fillStyle = RED[k]; c.fillRect(px(x), 0, 1, H);
      const y = H - 9 + (k > 1 ? 1 : 0); c.fillStyle = k > 1 ? '#ffd58a' : '#d9a24e'; c.fillRect(px(x), y, 1, 3); if (x % 3) c.fillRect(px(x), y + 4, 1, 3);
    }
    for (let i = 0; i < 2; i++) { c.fillStyle = i ? '#ffd58a' : '#5a1626'; c.fillRect(px(Math.ceil(w) - 1 - (1 - i) + (i ? -1 : 1)), 0, 1, H); }
  }
  /* 上方的短幕 */
  function valance(c, W, H, y0) {
    const h = Math.round(H * .1), span = Math.max(26, Math.round(W / 9));
    if (y0 <= -h - 10) return;
    for (let x = 0; x < W; x++) {
      const u = (x % span) / span, d = Math.round(h + Math.sin(u * Math.PI) * 8), s = Math.sin(u * Math.PI * 4);
      c.fillStyle = RED[s > .4 ? 3 : s > -.3 ? 2 : 1]; c.fillRect(x, y0, 1, d); c.fillStyle = '#ffd58a'; c.fillRect(x, y0 + d - 2, 1, 2); if (x % 3) { c.fillStyle = '#d9a24e'; c.fillRect(x, y0 + d + 1, 1, 2); }
    }
  }

  function theatre(c, W, H, g, t) {
    for (let j = 0; j < g; j += 4) R(c, Pixel.css(Pixel.mix('#1b1740', '#4a2a5e', j / g)), 0, j, W, 4);
    for (let i = 0; i < 40; i++) { c.globalAlpha = .3 + .6 * Math.abs(Math.sin(t + i * 1.7)); R(c, i % 4 ? '#fff4d6' : '#f7b6d0', (i * 61.8) % W, (i * 37.3) % (g * .8), 1, 1); }
    // 背後的大愛心燈
    const hs = Math.max(4, Math.round(Math.min(W, H) / 26)), hx = Math.round(W / 2 - hs * 3.5), hy = Math.round(g - 62 - hs * 4.6);
    c.globalAlpha = .4 + .12 * Math.sin(t * 2.4); c.save(); c.translate(hx, hy); c.scale(hs, hs); Pixel.heart(c, 0, 0, '#ec7f6c'); c.restore(); c.globalAlpha = 1;
    R(c, '#8f5a42', 0, g, W, H - g); R(c, '#c98a5e', 0, g, W, 2);
    for (let k = -9; k <= 9; k++) for (let j = 3; j < H - g; j += 2) R(c, '#7a4a38', W / 2 + k * (W / 13) * (1 + j / (H - g) * .5), g + j, 1, 2);
  }
  function lights(c, W, H, g, t) {
    for (const s of [-1, 1]) for (let j = 0; j < g + 6; j += 2) {
      const u = j / g, x = W / 2 + s * (W * .42 * (1 - u) + Math.sin(t * .8 + s) * 5 * u), w = 4 + u * Math.min(74, W * .36);
      c.globalAlpha = .13; R(c, '#ffe8aa', x - w / 2, j, Math.round(w), 2);
    }
    c.globalAlpha = .22; for (let j = -7; j <= 7; j++) { const w = Math.min(86, W * .48) * Math.sqrt(1 - j * j / 56); R(c, '#ffe8aa', W / 2 - w, g + 7 + j, Math.round(w * 2), 1); } c.globalAlpha = 1;
  }
  function cast(c, W, g, t) {
    const far = W / 4 + 46, u = ease((t - AT.walk) / (AT.meet - AT.walk)), away = Math.round(far * (1 - u)), walking = u > 0 && u < 1;
    const step = walking ? People.step(t) : 0, pf = walking ? 1 + Math.floor(t * 8) % 4 : 0;
    let bow = 0; for (const b of AT.bows) bow = Math.max(bow, Math.sin(Math.PI * Math.max(0, Math.min(1, (t - b) / 1.35))) ** .6 || 0);
    const hop = t > 9 ? Math.abs(Math.sin((t - 9) * 5)) * 3 : 0, down = Math.round(bow * 5);
    c.save(); c.translate(Math.round(W / 2), g + 5); c.scale(2, 2);
    const pet = W < 200 ? 27 : 33;
    Pixel.pet(c, 0, pf, -pet - away * 1.15, -11 + (bow > .5 ? 1 : 0) - Math.round(hop * .7));
    Pixel.pet(c, 1, pf, pet - 16 + away * 1.15, -11 + (bow > .5 ? 1 : 0) - Math.round(hop * .7));
    Pixel.actor(c, 0, step, -15 - away, -30 - Math.round(hop), down);
    Pixel.actor(c, 1, step, -15 + away, -30 - Math.round(hop), down);
    // 柴犬最後才衝出來
    const v = ease((t - 6.7) / 1.1); if (v > 0) Pixel.shiba(c, Math.round((W < 200 ? -4 : -58) - (1 - v) * far * 1.2), (W < 200 ? 20 : 0) - Math.round(hop), t * (v < 1 ? 3 : 1));
    c.restore();
  }
  /* 台下的觀眾與撒花 */
  function crowd(c, W, H, t) {
    for (let i = 0, x = 4; x < W + 10; i++, x += 17) {
      const y = H - 4 - (t > 5.4 && t < 10 && Math.sin(t * 9 + i * 2.1) > .2 ? 2 : 0) + i % 3;
      disc(c, x, y, 6, '#160e22'); if (i % 3 === 0) { R(c, '#160e22', x - 6, y - 9, 4, 5); R(c, '#160e22', x + 3, y - 9, 4, 5); } else if (i % 3 === 1) { R(c, '#160e22', x - 4, y - 12, 2, 7); R(c, '#160e22', x + 3, y - 12, 2, 7); }
    }
  }
  function petals(c, W, H, t) {
    if (t < 5.4) return; const a = Math.min(1, (t - 5.4) * 2);
    for (let i = 0; i < Math.min(90, W * .4); i++) {
      const sp = 22 + i * 7 % 26, y = (t - 5.4) * sp - (i * 41) % 90; if (y < -8 || y > H) continue;
      const x = (i * 67.3 + Math.sin(t * 1.4 + i) * 6 + W) % W; c.globalAlpha = a;
      if (i % 9 === 0) { R(c, '#4f8a55', x + 1, y + 3, 1, 5); disc(c, x + 1, y + 1, 2, '#d8434a'); R(c, '#ffb3b0', x, y, 1, 1); }
      else if (i % 5 === 0) Pixel.heart(c, Math.round(x), Math.round(y), '#f7b6b0', true);
      else R(c, ['#ffd58a', '#f7a6c8', '#8fb4ff', '#fff6e6'][i % 4], x, y, 1 + i % 2, 2);
    }
    c.globalAlpha = 1;
  }

  function draw(cv, t) {
    const c = cv.getContext('2d'), K = cv.fine || 1, W = cv.width / K, H = cv.height / K, g = Math.round(H * .76), rest = W < 200 ? .07 : .17;
    c.setTransform(K, 0, 0, K, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    if (t > AT.shut && t < AT.dark) { theatre(c, W, H, g, t); lights(c, W, H, g, t); cast(c, W, g, t); petals(c, W, H, t); crowd(c, W, H, t); }
    let k = ease(t / AT.shut);
    if (t > AT.open) k = 1 - (1 - rest) * ease((t - AT.open) / 1.4);
    if (t > AT.close) k = rest + (1 - rest) * ease((t - AT.close) / (AT.dark - AT.close));
    if (t > AT.reveal) k = 1 - ease((t - AT.reveal) / (AT.end - AT.reveal));
    const w = Math.ceil((W / 2 + 2) * k); drape(c, W, H, w, 0, t); drape(c, W, H, w, 1, t);
    const top = Math.round(H * .1) + 12; valance(c, W, H, -Math.round(top * (1 - (t > AT.reveal ? 1 - ease((t - AT.reveal) / 1.2) : ease(t / .8)))));
  }
  const credit = t => t > AT.close - .1 ? null : CREDITS.filter(x => t >= x[0]).pop() || null;
  return { AT, draw, credit };
})();
