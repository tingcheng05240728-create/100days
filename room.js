/* 全民party 的像素小圖示，和我們專屬的像素歌房 */
const Room = (() => {
  const W = 72, H = 132;
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (c, x, y, r, col) => { c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); c.fillRect(x - w, y + j, w * 2 + 1, 1); } };
  // 圓角方塊：每一列往內縮幾格
  const slab = (c, x, y, w, h, cut, col) => { for (let j = 0; j < h; j++) { const k = cut[Math.min(j, h - 1 - j)] || 0; c.fillStyle = typeof col === 'function' ? col(j / (h - 1)) : col; c.fillRect(x + k, y + j, w - k * 2, 1); } };

  /* ── 小圖示：桃紅方塊、像音符的 P、下面一條金邊 ── */
  const P = ['..XXX......', '..XXXXX....', '..XX.XXX...', '..XX...XXX.', '..XX....XX.', '..XX....XX.', '..XX...XXX.', '..XX..XXX..', '..XX.XXX...', '..XXXXX....', '..XXXX.....', '.XXXX......', 'XX.XX......', 'XX.XX......', '.XXX.......'];
  function logo(c, x = 0, y = 0) {
    slab(c, x, y, 24, 24, [4, 2, 1, 1], '#33232f');
    slab(c, x + 1, y + 1, 22, 22, [4, 2, 1, 1], v => Pixel.css(Pixel.mix('#e0357f', '#fb5a52', v)));
    [[19, 0], [20, 0], [21, 2], [22, 4]].forEach(([j, k]) => R(c, '#5a4630', x + 1 + k, y + j, 22 - k * 2, 1));
    for (let i = 0; i < 22; i++) R(c, '#ffe0a0', x + 1 + i, y + 18 + (i > 4 && i < 17 ? 1 : 0), 1, 1);
    P.forEach((r, j) => [...r].forEach((ch, i) => ch === 'X' && R(c, '#fff', x + 7 + i, y + 2 + j, 1, 1)));
  }

  /* ── 台下的小夥伴 ── */
  const FACES = [
    ['#8f6ac0', ['O.....O', 'OOOKOOO', 'OEOOOEO', 'OwwGwwO', '.OwwwO.']],     // 小老虎
    ['#5f86d8', ['.WWWWW.', 'WWWWWWW', 'HSESESH', '.SSSSS.', '.bSSSb.']],     // 小羊
    ['#4f8c7a', ['y.....y', 'yyyyyyy', 'yEyyyEy', 'ywwGwwy', '.wwwww.']],     // 柴犬
  ];
  const STARS = Array.from({ length: 34 }, (_, i) => [5 + (i * 37) % 62, 8 + (i * 53) % 114, i % 7]);

  /* singer：0 他在唱、1 她在唱 */
  function draw(c, t, singer) {
    c.clearRect(0, 0, W, H);
    slab(c, 0, 0, W, H, [5, 3, 2, 1, 1], '#33232f');
    slab(c, 1, 1, W - 2, H - 2, [5, 3, 2, 1, 1], '#fff3ee');
    slab(c, 3, 4, W - 6, H - 8, [3, 2, 1], v => Pixel.css(v < .45 ? Pixel.mix('#1b1a44', '#4a2f70', v / .45) : Pixel.mix('#4a2f70', '#1c1a40', (v - .45) / .55)));
    for (const [x, y, k] of STARS) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * 1.3 + k * 1.7 + x)); R(c, k ? '#fff4d6' : '#f7b6d0', x, y, 1, 1); }
    c.globalAlpha = 1;
    // 舞台燈
    for (const [x, d, col] of [[14, 1, '#ffd58a'], [57, -1, '#f7a6c8']]) for (let j = 0; j < 34; j++) { c.globalAlpha = .16 * (1 - j / 40); R(c, col, x + d * (j * .5 + Math.sin(t * .9) * j * .12) - j * .16, 20 + j, 2 + j * .32 | 0, 1); }
    // 發光的圓形舞台，跟著節拍擴散
    const cx = 36, cy = 46, beat = Math.abs(Math.sin(t * 2.4));
    for (let k = 0; k < 2; k++) { const u = (t * .45 + k / 2) % 1; c.globalAlpha = .3 * (1 - u); disc(c, cx, cy, Math.round(22 + u * 7), '#f59ac6'); }
    c.globalAlpha = 1;
    disc(c, cx, cy, 22, singer ? '#f7a6c8' : '#9db8ff'); disc(c, cx, cy, 21, '#33234f'); disc(c, cx, cy, 20, '#6a4a94');
    c.globalAlpha = .35 + beat * .25; disc(c, cx, cy + 3, 13, '#ffc9a6'); c.globalAlpha = 1;
    Pixel.duo(c, cx - 15, cy - 14, singer, t);
    // 音符從正在唱的人身邊飄出來
    for (let i = 0; i < 4; i++) {
      const u = (t * .36 + i / 4) % 1, s = singer ? 1 : -1;
      c.globalAlpha = Math.sin(u * Math.PI); Pixel.note(c, Math.round(cx + s * (15 + u * 11) - 2 + Math.sin(u * 8 + i) * 2), Math.round(cy - 4 - u * 21), ['#fff6e6', '#ffd58a', '#f7b6d0'][i % 3]);
    }
    c.globalAlpha = 1;
    // 歌詞的位置：只有音符和跳動的節拍
    Pixel.note(c, 10, 74, '#ffd58a'); Pixel.note(c, 58, 74, '#ffd58a');
    for (let i = 0; i < 13; i++) { const h = 2 + Math.round(Math.abs(Math.sin(t * (2.1 + i % 3 * .7) + i * 1.3)) * 7); R(c, i % 2 ? '#f7a6c8' : '#ffd58a', 17 + i * 3, 81 - h, 2, h); }
    // 台下座位
    FACES.forEach(([bg, face], i) => {
      const x = 13 + i * 15, y = 116 - (Math.sin(t * 4.8 + i * 1.4) > .5 ? 1 : 0);
      disc(c, x, y, 6, '#fff3ee'); disc(c, x, y, 5, bg); Pixel.stamp(c, face, x - 3, y - 2);
    });
    disc(c, 58, 116, 6, '#ec7f6c'); Pixel.heart(c, 55, 113 + (beat > .7 ? 1 : 0), '#fff6e6');
  }

  /* ── 放進網頁 ── */
  const CHAT = [[0, '今天想先唱哪一首？'], [1, '周杰倫！'], [0, '換妳唱囉'], [1, '你要認真聽'], [0, '好好聽，再一首'], [1, '唱到捨不得晚安']];
  function build() {
    const box = document.createElement('div'); box.className = 'room'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', '我們的像素歌房：兩個人輪流拿著麥克風唱歌，小老虎、小羊和柴犬在台下聽');
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), name = document.createElement('b'), chat = document.createElement('div');
    name.textContent = '誠 ♥ 婷的歌房'; chat.className = 'chat'; box.append(cv, name, chat);
    let at = -1;
    box.tick = t => {
      const n = Math.floor(t / 2.6);
      draw(cv.getContext('2d'), t, Math.floor(t / 5.2) % 2);
      if (n === at) return;
      const add = k => { const [who, text] = CHAT[k % CHAT.length], p = document.createElement('p'); p.className = who ? 'she' : 'he'; p.textContent = text; chat.append(p); };
      if (at < 0) add(n + CHAT.length - 1);
      at = n; add(n); while (chat.children.length > 2) chat.firstChild.remove();
    };
    return box;
  }
  const icon = () => { const cv = Object.assign(document.createElement('canvas'), { width: 24, height: 24, className: 'app' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '全民party'); logo(cv.getContext('2d')); return cv; };
  return { build, icon };
})();
