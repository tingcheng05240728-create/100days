/* 時間和天氣的小圖框：家裡上面的時鐘。圖在 notebook/sky.png（來源見 CREDITS.md），3 欄。
   第 0、1 列是六個時段，第 2～4 列是陰天、打雷、下雨（白天／黃昏／晚上），第 5 列是空的框。
   素材沒有的雪、風、彩虹，還有會動的雨和星星，是這裡畫的。 */
const SkyBox = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, img = new Image(); img.src = 'notebook/sky.png?v=1';
  const TIME = { dawn: [0, 0], noon: [1, 0], late: [2, 0], dusk: [0, 1], night: [1, 1], deep: [2, 1] };
  const PART = { dawn: 0, noon: 0, late: 0, dusk: 1, night: 2, deep: 2 };   // 天氣圖的欄：白天、黃昏、晚上
  const timeAt = h => h >= 5 && h < 7 ? 'dawn' : h >= 7 && h < 14.5 ? 'noon' : h >= 14.5 && h < 17 ? 'late' : h >= 17 && h < 19 ? 'dusk' : h >= 19 ? 'night' : 'deep';
  const wrap = (v, n) => (v % n + n) % n;
  function paint(c, time, wx, t) {
    const put = (x, y) => c.drawImage(img, x * 48, y * 48, 48, 48, 0, 0, 48, 48), R = (q, x, y, w = 1, h = 1) => { c.fillStyle = q; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const part = PART[time], flash = wx === 'rain' && t % 13 > 12.75;
    if (wx === 'rain') put(part, flash ? 3 : 4); else if (wx === 'cloud' || wx === 'snow') put(part, 2); else put(...TIME[time]);
    c.save(); c.beginPath(); c.arc(24, 24, 19, 0, 7); c.clip();
    if (wx === 'rain') for (let i = 0; i < 9; i++) { const y = 27 + wrap(i * 7.3 + t * 26, 18); R('#dce9f8', 4 + wrap(i * 11.7 - y * .5, 40), y, 1, 3); }
    else if (wx === 'snow') for (let i = 0; i < 16; i++) R('#ffffff', 4 + wrap(i * 11.7 + Math.sin(t + i) * 3, 40), 4 + wrap(i * 7.9 + t * (4 + i % 3 * 2), 40), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    else if (wx === 'wind') { for (let i = 0; i < 4; i++) { const x = wrap(i * 23 + t * 30, 66) - 14; R('#fffaf0', x, 13 + i * 7, 11, 1); R('#fffaf0', x + 10, 12 + i * 7, 2, 1); } for (let i = 0; i < 2; i++) R('#8cc46f', wrap(i * 31 + t * 24, 60) - 6, 17 + i * 13 + Math.sin(t * 5 + i) * 3, 2, 2); }
    else if (wx === 'bow') ['#ec7f6c', '#ffc94a', '#8cc46f', '#7fb0ee'].forEach((q, k) => { for (let x = -20; x <= 20; x++) { const r = 19 - k * 2; if (Math.abs(x) < r) { const y = 38 - Math.sqrt(r * r - x * x); R(q, 24 + x, y, 1, 2); } } });
    else if (part === 2) for (let i = 0; i < 6; i++) if (Math.sin(t * 1.6 + i * 2.3) > -.2) R('#fff2c4', [11, 35, 19, 38, 9, 30][i], [15, 12, 36, 24, 28, 35][i]);
    c.restore(); put(0, 5);
  }
  /* 換時段或天氣時，慢慢淡過去 */
  function draw(cv, time, wx, t) {
    if (!img.complete || !img.naturalWidth) return; const c = cv.getContext('2d'), s = cv.sky ||= {}, key = time + wx;
    if (calm) { if (s.key === key) return; t = 1; }
    if (s.key !== key) { s.old = s.now; s.now = [time, wx]; s.key = key; s.at = t; }
    const u = calm || !s.old ? 1 : Math.min(1, Math.max(0, (t - s.at) / .7)); c.clearRect(0, 0, 48, 48);
    if (u < 1) paint(c, ...s.old, t); c.globalAlpha = u; paint(c, ...s.now, t); c.globalAlpha = 1;
  }
  return { draw, timeAt };
})();
