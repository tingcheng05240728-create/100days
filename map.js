/* 台中到古晉的像素地圖。海岸線是照真的經緯度描的，台灣放大一倍才看得清楚。文字在 data.js 的 PLACES。 */
const TripMap = (() => {
  const W = 172, H = 200, S = 5.3, X = 125, Y = 40, LON = 120.67, LAT = 24.15;   // 台中在 (X, Y)，一度是 S 格
  const at = ([a, b], k = 1) => [X + (a - LON) * S * k, Y + (LAT - b) * S * k];
  const TAIWAN = [[121.55, 25.3], [122, 25], [121.85, 24.6], [121.6, 24], [121.4, 23.2], [121, 22.6], [120.85, 21.9], [120.6, 22.4], [120.25, 22.7], [120.05, 23.1], [120.15, 23.7], [120.5, 24.3], [120.9, 24.8], [121.1, 25.1]];
  const LANDS = [
    // 中國東南、中南半島、馬來半島
    [[96, 33], [121, 33], [121.9, 31], [122, 29.8], [121.6, 28.5], [120.7, 27.6], [119.7, 26.2], [119, 25.2], [118.1, 24.4], [116.8, 23.3], [115, 22.7], [114.2, 22.3], [113.5, 22.1], [112, 21.8], [110.5, 21.3], [110.3, 20.4], [109.8, 20.5], [109.7, 21.5], [108.3, 21.6], [107, 20.9], [106.5, 20.1], [105.8, 19], [106.5, 17.8], [107.6, 16.6], [108.8, 15.4], [109.2, 13.5], [109.2, 11.9], [107.8, 10.8], [106.8, 10.3], [106.2, 9.4], [104.8, 8.6], [104.9, 10.1], [103.6, 10.6], [102.6, 12], [100.9, 12.7], [100.5, 13.5], [99.9, 13], [99.4, 11], [99.3, 9.4], [100.3, 8.4], [100.9, 6.9], [102.3, 6.2], [103.4, 4.8], [103.5, 3], [104.2, 1.4], [103.4, 1.4], [101.3, 2.9], [100.6, 4.4], [100.3, 6.2], [98.4, 8], [98.6, 11], [97.6, 16], [96, 16.5]],
    [[108.7, 19.2], [109.5, 20], [110.6, 20.1], [111, 19.6], [110.4, 18.7], [109.6, 18.2], [108.7, 18.5]],   // 海南
    [[95.3, 5.6], [97.5, 5.2], [100.3, 2.8], [103.4, .4], [104.4, -1.2], [106, -3], [105.8, -5.8], [104.5, -5.8], [101.3, -3], [98.8, 1.7]],   // 蘇門答臘
    [[105.2, -6.7], [106.2, -5.9], [108.5, -6.6], [110.8, -6.4], [114.3, -7], [114.3, -9], [105.2, -8]],   // 爪哇
    [[120.6, 18.5], [122.2, 18.5], [122.2, 16.8], [121.5, 15.6], [121.7, 14.2], [124, 13], [123.9, 12.6], [122.6, 13.4], [120.9, 13.7], [120.1, 14.9], [119.9, 16.2], [120.4, 16.8]],   // 呂宋
    [[120.4, 13.4], [121.4, 13.3], [121.2, 12.3]], [[117.2, 8.4], [118.6, 9.6], [119.5, 11.3], [119.1, 10.4], [117.8, 8.7]],
    [[122, 11.8], [123.1, 11.5], [123.4, 10], [123, 9.1], [122.4, 9.8], [122, 10.5]], [[124.3, 12.5], [125.5, 12.2], [125.3, 10.2], [124.7, 10.2], [124, 9.7], [123.7, 10.6]],
    [[122, 7], [123.4, 8.6], [125.5, 9.8], [126.4, 8], [126.2, 6.3], [125.4, 5.7], [124.2, 6.4], [123.6, 7.6]],   // 民答那峨
    [[119.8, .8], [121, 1.3], [124.8, 1.6], [124.3, .4], [120.4, .4], [121, -.9], [123.3, -.9], [121.8, -2], [122.8, -4.6], [121.5, -4.6], [121, -2.8], [120.4, -5.5], [119.5, -5.5], [119, -3.4]],   // 蘇拉威西
  ];
  const BORNEO = [[109.6, 2], [110.3, 1.7], [111.2, 1.5], [111.3, 2.5], [113, 3.2], [114, 4.5], [115.2, 5.1], [115.9, 6], [116.8, 7], [117.7, 6.4], [119.2, 5.2], [118.1, 4.3], [117.6, 3.3], [118, 2.2], [119, .9], [117.6, .6], [117.4, -.8], [116.4, -1.8], [116.3, -3.6], [114.6, -4.1], [113, -3.2], [111.8, -3.4], [110.2, -2.8], [109.9, -1.3], [109.1, -.4], [108.9, 1.2]];
  const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; };
  const HOME = at([110.34, 1.55]).map(Math.round), CTRL = [90, 98], way = u => [0, 1].map(i => (1 - u) ** 2 * [X, Y][i] + 2 * u * (1 - u) * CTRL[i] + u * u * HOME[i]);

  function draw(cv) {
    const c = cv.getContext('2d'), R = (f, x, y, w = 1, h = 1) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
    const g = Array.from({ length: H }, () => new Uint8Array(W)), put = (p, v) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(p, x + .5, y + .5)) g[y][x] = v; };
    LANDS.forEach(p => put(p.map(q => at(q)), 1)); put(BORNEO.map(q => at(q)), 2); put(TAIWAN.map(q => at(q, 2)), 2);
    const land = (x, y) => g[y]?.[x] || 0;
    R('#5fa8c9', 0, 0, W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = land(x, y), dots = (x * 7 + y * 13) % 29 === 0;
      if (v) R(!land(x, y + 1) ? ['', '#a89a6c', '#5e8f4e'][v] : !land(x, y - 1) ? ['', '#ede0b4', '#b6dc8a'][v] : dots ? ['', '#cdbd8a', '#7fb565'][v] : ['', '#dccd9c', '#94c873'][v], x, y);
      else if (land(x, y - 1) || land(x, y - 2)) R('#4b8fb2', x, y);   // 岸邊的影子
      else if (land(x - 1, y) || land(x + 1, y) || land(x, y + 1)) R('#a9dbe6', x, y);
    }
    for (const [x, y] of [[74, 72], [98, 66], [150, 82], [40, 116], [80, 122], [152, 152], [28, 128], [148, 10], [112, 186], [160, 116], [64, 192]]) { R('#8cc8dc', x, y, 5); R('#8cc8dc', x + 2, y - 1, 3); R('#8cc8dc', x + 7, y + 1, 3); }
    Props.put(c, 'hall', HOME[0] + 6, HOME[1] - 27); Props.put(c, 'catA', HOME[0] + 40, HOME[1] - 9);
    const heart = (x, y, f) => { R(f, x, y, 2, 1); R(f, x + 3, y, 2, 1); R(f, x, y + 1, 5, 2); R(f, x + 1, y + 3, 3, 1); R(f, x + 2, y + 4); };
    for (let i = 1; i < 12; i++) { const [x, y] = way(i / 12); R('#fffaf0', x - 1, y - 1, 3, 3); R('#d95f50', x, y); }
    for (const [x, y] of [[X, Y], HOME]) { R('#3b2838', x - 4, y - 3, 9, 7); R('#fffaf0', x - 3, y - 4, 7, 9); R('#3b2838', x - 3, y - 4, 7, 1); R('#3b2838', x - 3, y + 4, 7, 1); heart(x - 2, y - 2, '#d95f50'); }
  }

  const PLANE = ['....WW.......', 'II...WW......', 'IWI..IWW.....', 'IWWIIIWWWIII.', 'IRRRRRRRRRBBI', '.IWWWWWWWWWWI', '..IIIWWWIIII.', '....WWW......', '...WW........'], CLR = { W: '#fffaf0', I: '#3b2838', R: '#d95f50', B: '#8fcfe6' };
  const plane = (c, x, y, back) => PLANE.forEach((r, j) => [...r].forEach((k, i) => { if (CLR[k]) { c.fillStyle = CLR[k]; c.fillRect(x + (back ? 12 - i : i), y + j, 1, 1); } }));   // back：機頭朝左
  function build() {
    const box = document.createElement('div'); box.className = 'trip';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '台灣到馬來西亞的地圖'); draw(cv);
    if (!Props.ready) Props.sheet.addEventListener('load', () => draw(cv));
    const jet = document.createElement('canvas'); jet.className = 'jet'; jet.width = 13; jet.height = 9; plane(jet.getContext('2d'), 0, 0);
    const far = document.createElement('span'); far.className = 'far'; far.textContent = '2,750 公里';
    const card = document.createElement('button'); card.type = 'button'; card.className = 'mapcard'; card.hidden = true; let now = null;
    const pins = PLACES.map(p => {
      const b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('b'); b.type = 'button'; b.className = `pin ${p.id}`; b.setAttribute('aria-expanded', 'false');
      i.src = `photos/we/apart/${p.id}-smile.webp`; i.alt = ''; i.draggable = false; n.textContent = p.name; const w = document.createElement('i'); w.append(i); b.append(w, n);
      b.onclick = () => show(now === p ? null : p); return b;
    });
    function show(p) {
      now = p; card.hidden = !p; pins.forEach((b, i) => b.setAttribute('aria-expanded', PLACES[i] === p)); if (!p) return;
      const t = document.createElement('strong'), s = document.createElement('span'), x = document.createElement('small'); t.textContent = p.title; s.textContent = p.text; x.textContent = '點一下收起來';
      card.className = `mapcard ${p.id}`; card.replaceChildren(t, s, x); Music.blip('G5', .06);
    }
    card.onclick = () => show(null);
    box.append(cv, far, jet, ...pins, card); return box;
  }
  return { build, way, W, H, jet: plane };
})();
