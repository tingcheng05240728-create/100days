/* 家裡上面的拱窗天空鐘，和牆上窗戶外面的風景。圖在 home-wall.png（來源見 CREDITS.md）：
   前 6 列是 48 格天空，每半小時一格；第 7 列是拱窗玻璃的範圍、落地鐘、窗簾和掛畫。
   雲、雨、雪、風、彩虹是這裡畫的，只看得到玻璃裡的部分。wx 是各種天氣的濃淡（0～1）。 */
const SkyBox = (() => {
  const W = 80, H = 64, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, img = new Image(); img.src = 'home-wall.png?v=1';
  const pane = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = pane.getContext('2d');
  const wrap = (v, n) => (v % n + n) % n, R = (q, x, y, w = 1, h = 1) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const puff = (q, lo, x, y) => { R(q, x + 4, y, 7, 2); R(q, x + 1, y + 2, 14, 3); R(q, x, y + 3, 17, 2); R(lo, x + 1, y + 5, 15, 1); };
  const VW = 44, VH = 23, view = Object.assign(document.createElement('canvas'), { width: VW, height: VH }), v = view.getContext('2d');   // 牆上的窗戶外面，從天空裡裁一塊
  const at = hour => { const f = Math.floor(hour * 2) % 48; return [f % 8 * W, Math.floor(f / 8) * H]; };
  function weather(hour, wx, t) {
    const night = hour < 5.5 || hour >= 18.5; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    if (wx.bow > .02) { g.globalAlpha = wx.bow * .85; ['#ec7f6c', '#ffc94a', '#8cc46f', '#7fb0ee'].forEach((q, k) => { const r = 24 - k * 2; for (let x = -r; x <= r; x++) { const y = 36 - Math.sqrt(r * r - x * x); if (y < 27) R(q, 40 + x, y, 1, 2); } }); }
    if (wx.cloud > .02) {
      g.globalAlpha = wx.cloud * .82; R(night ? '#2b3148' : '#93a1b2', 0, 0, W, 36); g.globalAlpha = Math.min(1, wx.cloud * 1.3);
      for (let i = 0; i < 7; i++) if (i < 3 || wx.cloud > .4) puff(night ? '#59617c' : '#eef2f6', night ? '#434a63' : '#c3ccd6', wrap(i * 41 + t * (1.2 + i % 2 * .5), 96) - 17, [11, 17, 8, 14, 9, 19, 12][i]);
    }
    if (wx.rain > .02) { g.globalAlpha = wx.rain; for (let i = 0; i < 18; i++) { const y = 8 + wrap(i * 7.3 + t * 30, 28); R('#dcecfb', 8 + wrap(i * 11.7 - y * .5, 64), y, 1, 3); } if (wx.rain > .9 && !calm && t % 13 > 12.8) { g.globalAlpha = .55; R('#fff6d8', 0, 0, W, 36); } }
    if (wx.snow > .02) { g.globalAlpha = wx.snow; for (let i = 0; i < 26; i++) R('#ffffff', 8 + wrap(i * 11.7 + Math.sin(t + i) * 3, 64), 7 + wrap(i * 7.9 + t * (4 + i % 3 * 2), 28), i % 4 ? 1 : 2, i % 4 ? 1 : 2); R('#f4f8ff', 8, 34, 64, 1); }
    if (wx.wind > .02) { g.globalAlpha = wx.wind; for (let i = 0; i < 4; i++) { const x = wrap(i * 27 + t * 34, 96) - 16; R('#fffaf0', x, 13 + i * 5, 12, 1); R('#fffaf0', x + 11, 12 + i * 5, 2, 1); } for (let i = 0; i < 3; i++) R('#a5d67f', wrap(i * 31 + t * 26, 84) - 2, 15 + i * 6 + Math.sin(t * 5 + i) * 3, 2, 2); }
    g.globalAlpha = 1;
  }
  return {
    img, get ready() { return img.complete && img.naturalWidth > 0; },
    draw(cv, hour, wx, t) {
      if (!img.complete || !img.naturalWidth) return; const c = cv.getContext('2d'); weather(hour, wx, calm ? 1 : t); g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 384, W, H, 0, 0, W, H);
      c.clearRect(0, 0, W, H); c.drawImage(img, ...at(hour), W, H, 0, 0, W, H); c.drawImage(pane, 0, 0);
    },
    /* 牆上的窗戶外面：44 × 23。拱窗上面兩個角是圓的，先用同一列的天空顏色補滿 */
    outside(hour, wx, t) {
      const [x, y] = at(hour); weather(hour, wx, calm ? 1 : t); v.imageSmoothingEnabled = false;
      for (let j = 0; j < 6; j++) { v.drawImage(img, x + 23, y + 12 + j, 4, 1, 0, j, 8, 1); v.drawImage(img, x + 53, y + 12 + j, 4, 1, VW - 8, j, 8, 1); }
      for (let j = 0; j < VH; j++) { const k = Math.max(0, 5 - j); v.drawImage(img, x + 18 + k, y + 12 + j, VW - k * 2, 1, k, j, VW - k * 2, 1); }
      v.drawImage(pane, 18, 12, VW, VH, 0, 0, VW, VH); return view;
    },
  };
})();
