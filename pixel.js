/* 角色的動作與天空。角色的像素圖在 sprites.js。 */
const Pixel = (() => {
  const { pets, faces } = Sprites;
  // 角色的格子是場景的兩倍細，所以用一半的大小畫。圖還在載入時先不畫，才不會閃過舊圖
  const draw = (c, s, x, y) => { if (Sprites.loading) return; c.imageSmoothingEnabled = false; c.drawImage(s, x, y, s.width / 2, s.height / 2); };
  // 圖比原本大時，保持左右置中、腳底對齊（w、h 是原本的大小）
  const fit = (c, s, x, y, w, h) => draw(c, s, x - (s.width - w) / 4, y - (s.height - h) / 2);
  const G = () => Sprites.gap || 0;   // 動物往外讓多少
  const half = v => Math.round(v * 2) / 2;
  const CH = 31, HIP = [7, 25.5];   // HIP：他、她的腳離左邊多遠

  /* 歌房裡輪流唱：singer 0 是他、1 是她，沒唱的人跟著搖 */
  function duo(c, x, y, singer, t) { for (const who of [1 - singer, singer]) { const on = who === singer; People.draw(c, 'sing', who, 'd', 0, x + HIP[who] + (on ? 0 : half(Math.sin(t * 2.4))), y + CH - (on && Math.sin(t * 4.8) > .2 ? 1 : 0), { pose: on && 'mic' }); } }

  /* 謝幕用：who 0 是他、1 是她；f 是走路第幾格；bow 是鞠躬深度 0–5 */
  function actor(c, who, f, x, y, bow) { People.draw(c, 'hundred', who, f ? 'r' : 'd', f, x + HIP[who], y + CH, { pose: bow, flip: f && who }); }
  const petAt = (c, who, f, x, y) => fit(c, f && who && pets[who][f + 6] || pets[who][f], Math.round(x) - 1 + (who ? G() : -G()), y - 4, 36, 32);
  const shiba = (c, x, g, t, run) => fit(c, run ? Sprites.shiba.walk[Math.floor(t * 14) % 6] : Sprites.shiba.idle[Math.floor(t * 4) % 2], x - 10, g - 16, 42, 34);
  const face = (c, i, x, y) => draw(c, faces[i], Math.round(x - faces[i].width / 4), Math.round(y - faces[i].height / 4));

  /* 以 (cx, 地面y) 為中心畫出：老虎 — 情侶 — 小羊 */
  function party(c, cx, gy, o) {
    const step = o.walking ? People.step(o.t) : 0, trot = o.walking ? 1 + Math.floor(o.t * 10) % 6 : 0;   // 六格一個循環
    const hop = half(o.jump || 0);
    c.save(); c.translate(Math.round(cx), gy);
    if (o.flip) c.scale(-1, 1);
    c.fillStyle = 'rgba(40,24,40,.22)'; const he = o.look !== 3, she = o.look !== 4;
    if (he) { c.fillRect(-13, 0, 13, 1); if (!o.alone) c.fillRect(-34 - G(), 0, 18, 1); } if (she) { c.fillRect(2, 0, 12, 1); if (!o.alone) c.fillRect(16 + G(), 0, 18, 1); }
    const y = -CH + 1 - hop, by = o.by || [];   // by：他、她各自穿哪一套（沒寫就穿 wear）
    for (const who of [0, 1]) if (who ? she : he) People.draw(c, by[who] || o.wear || 'daily', who, step ? 'r' : 'd', step, HIP[who] - 15, y + CH, { pose: o.look === 2 && !step && 'mic' });
    if (o.alone) { c.restore(); return; }             // 小遊戲裡只畫兩個人
    if (he) fit(c, pets[0][trot], -34 - G(), -15 - half(hop * .6), 36, 32);
    if (she) fit(c, pets[1][trot], 16 + G(), -15 - half(hop * .8), 36, 32);
    c.restore();
  }
  /* 兩個人一起撐的透明傘。格子和角色一樣細（場景的兩倍），a 是撐開的程度，每種寬度只畫一次。
     x 是傘柄，y+4 是傘面的下緣 */
  const BROLLY = {};
  function brolly(w) {
    const cv = Object.assign(document.createElement('canvas'), { width: 112, height: 90 }), c = cv.getContext('2d'), INK = '#33232f', h = 30 + Math.round((52 - w) * .2), top = 44 - h, N = 6;
    const P = (q, x, y, a = 1, b = 1) => { c.fillStyle = q; c.fillRect(56 + x, y, a, b); };
    P(INK, -1, top + 4, 4, 82 - top); P('#eef4f8', 0, top + 4, 2, 80 - top);
    const grip = [[0, 80], [0, 82], [1, 84], [3, 84], [5, 82]]; for (const [x, y] of grip) P(INK, x - 1, y - 1, 4, 4); for (const [x, y] of grip) P('#8fb4d8', x, y, 2, 2);
    const hw = y => w * Math.sqrt(Math.max(0, 1 - ((h - y) / h) ** 2)), at = u => (Math.asin(Math.max(-1, Math.min(1, u))) + Math.PI / 2) / Math.PI * N;
    const inside = (x, y) => y >= 0 && Math.abs(x) < w - 1 && Math.abs(x) <= hw(y) && y <= Math.round(h - 5 * Math.sin(at(x / w) % 1 * Math.PI));
    for (let y = 0; y <= h; y++) for (let x = -w; x <= w; x++) if (inside(x, y)) {
      const u = x / Math.max(1, hw(y)), th = at(u), k = Math.min(N - 1, Math.floor(th)), rim = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      P(rim ? '#7fa3bd' : th - k < .07 && k && y > 2 ? 'rgba(255,255,255,.9)' : k % 2 ? 'rgba(190,224,244,.5)' : 'rgba(214,238,250,.5)', x, top + y);
      if (!rim && u < -.4 && u > -.58 && y > 5 && y < 20) P('rgba(255,255,255,.75)', x, top + y);
    }
    P(INK, -1, top - 4, 4, 5); P('#eef4f8', 0, top - 3, 2, 3);
    return cv;
  }
  function umbrella(c, x, y, a) {
    const w = Math.round(52 * a / 4) * 4; if (w < 8) return;
    const smooth = c.imageSmoothingEnabled; c.imageSmoothingEnabled = false; c.drawImage(BROLLY[w] ??= brolly(w), x - 28, y - 18, 56, 45); c.imageSmoothingEnabled = smooth;
  }
  // 蝴蝶：翅膀開合兩格
  function butterfly(c, x, y, col, open) {
    c.fillStyle = col;
    if (open) { c.fillRect(x - 3, y - 2, 2, 3); c.fillRect(x + 2, y - 2, 2, 3); c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(x - 2, y + 1, 2, 2); c.fillRect(x + 1, y + 1, 2, 2); }
    else { c.fillRect(x - 1, y - 3, 1, 4); c.fillRect(x + 1, y - 3, 1, 4); c.fillRect(x - 1, y + 1, 3, 1); }
    c.fillStyle = '#33232f'; c.fillRect(x, y - 2, 1, 4);
  }
  function note(c, x, y, col) { c.fillStyle = col; c.fillRect(x + 2, y, 1, 5); c.fillRect(x, y + 4, 3, 2); c.fillRect(x + 3, y, 2, 1); c.fillRect(x + 4, y + 1, 1, 1); }

  const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  /* 天空裡遠遠的小飛機，和 plane.png 同一款 */
  let JET;
  const JETCOL = { K: '#2a1a1c', C: '#f0e4c0', c: '#cdb58a', T: '#7fbccb', t: '#4f8ba0', Y: '#e0b050', O: '#e8862a', W: '#fdf6e6', p: '#f0b090', P: '#a86f4c', H: '#e88468' };
  const JETMAP = ['.....KKKKKKKKKKKKKKKK...', '....KCCCCCCCCHHHCCCCCK..', '.....KKKKKKKKKKKKKKKK...', '......K.OKO..WWW..K.....', '......KOOOOO.WWWW.K.....', '.KK...KOWKOO.WpKW.K..K..', 'KTTK..KOOWOO.WpppKK..P..', 'KTHTKKKTTTTTTTTTTYYKKP..', 'KTHTTTKTTTTTTTTTTYYYKP..', '.KTTTTKTTTTTTTTTTYYYKCK.', 'KCCCKtKttttttttttYYYKP..', '.KKKKKKttttttttttYYKKP..', '.....KCCCCCCCCCCCKK..P..', '......KKKKKKKKKKK.......', '.........KK..K..........', '........KccK.KK.........', '.........KK.............'];
  function jet() {
    const cv = Object.assign(document.createElement('canvas'), { width: 24, height: 17 }), c = cv.getContext('2d');
    JETMAP.forEach((r, y) => [...r].forEach((k, x) => { if (JETCOL[k]) { c.fillStyle = JETCOL[k]; c.fillRect(x, y, 1, 1); } }));
    return cv;
  }
  const heart = (c, x, y, col, small) => {
    c.fillStyle = col;
    if (small) { c.fillRect(x, y, 2, 2); c.fillRect(x + 3, y, 2, 2); c.fillRect(x, y + 1, 5, 2); c.fillRect(x + 1, y + 3, 3, 1); c.fillRect(x + 2, y + 4, 1, 1); return; }
    HEART.forEach((r, j) => [...r].forEach((ch, i) => ch === 'X' && c.fillRect(x + i, y + j, 1, 1)));
  };

  /* ── 天空 ── */
  // 三段天色、遠山、近山、草地亮/暗；sun/moon 是高度 0–1；city 是城市燈光；sea 是海面（沒有草）。雲、城市、山和地面在 backdrop.js
  const SKY = {
    both:   { s: ['#8fb4e6', '#f2d3d6', '#ffecc2'], a: '#b7c2d8', n: '#96b59b', g: '#98c17a', k: '#6f9f5c', sun: .68, moon: .74, star: .25, city: 0 },
    day:    { s: ['#86c4e6', '#bfe3ec', '#fdf0d0'], a: '#a9d3b9', n: '#7fbb93', g: '#93c274', k: '#6a9f57', sun: .75, moon: 0, star: 0, city: 0 },
    party:  { s: ['#e88f7e', '#f7bd97', '#ffe5b9'], a: '#dc9488', n: '#bd7276', g: '#c9a062', k: '#a37a48', sun: .3, moon: 0, star: .1, city: .4 },
    city:   { s: ['#151939', '#2c305e', '#57497c'], a: '#2a2a55', n: '#1f2145', g: '#4c5480', k: '#363c63', sun: 0, moon: .7, star: .9, city: 1 },
    dusk:   { s: ['#4b4a8a', '#a56a9b', '#f5ad8d'], a: '#7f5a8c', n: '#5d4676', g: '#7d7a8e', k: '#5b5870', sun: 0, moon: .45, star: .5, city: .8 },
    sakura: { s: ['#f3bccb', '#fad7da', '#fff0df'], a: '#ecb9c3', n: '#d99aac', g: '#a9c784', k: '#82a563', sun: .55, moon: 0, star: 0, city: 0, w: 'petal' },
    sunset: { s: ['#73609f', '#ee8b78', '#ffd07f'], a: '#b5657c', n: '#85506f', g: '#b08a5c', k: '#876644', sun: .22, moon: 0, star: .15, city: .3 },
    night:  { s: ['#111a3d', '#22305f', '#4a558f'], a: '#27305e', n: '#1b234a', g: '#46618a', k: '#33496e', sun: 0, moon: .8, star: 1, city: .7, w: 'fly' },
    rain:   { s: ['#56677f', '#7f92a3', '#b9c4c4'], a: '#7a8d99', n: '#5d717f', g: '#7f9c7a', k: '#5f7a5e', sun: 0, moon: 0, star: 0, city: .5, w: 'rain' },
    dawn:   { s: ['#92aee0', '#f3c3c4', '#ffe7b6'], a: '#c5a8c4', n: '#9b86ad', g: '#a6be7e', k: '#7f9a5f', sun: .4, moon: 0, star: .15, city: .15, w: 'petal' },
    xmas:   { s: ['#131a3e', '#2b2f61', '#7a5179'], a: '#8e93bd', n: '#c4cce4', g: '#f2f5fb', k: '#c6d1e6', sun: 0, moon: .5, star: .8, city: 1, w: 'snow' },
  };
  // 只在同一頁變化時使用的天空：高空、海上夕陽、雨過天晴
  SKY.high = { s: ['#4f93d8', '#8cc4ee', '#dff1f6'], a: '#8fc0dc', n: '#74aace', g: '#6aa3cb', k: '#4c83ae', sun: .8, moon: 0, star: 0, city: 0, sea: 1 };
  SKY.oversea = { ...SKY.sunset, a: '#8b6f9c', n: '#6b6a9a', g: '#5f7fae', k: '#46628f', city: 0, sea: 1 };
  SKY.clearing = { s: ['#88a8c2', '#c2d5d8', '#f6e6c4'], a: '#93b3a6', n: '#739a85', g: '#89b27a', k: '#648d5e', sun: .42, moon: 0, star: 0, city: .2 };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = Array.isArray(a) ? a : rgb(a), q = Array.isArray(b) ? b : rgb(b); return p.map((v, i) => v + (q[i] - v) * t); };
  const css = (v, a = 1) => `rgba(${v.map(Math.round).join(',')},${a})`;
  const num = (a, b, t) => a + (b - a) * t;
  function blend(n1, n2, t) {
    const A = SKY[n1] || n1, B = SKY[n2] || n2, o = { s: A.s.map((c, i) => mix(c, B.s[i], t)), w: {} };
    for (const k of 'angk') o[k] = mix(A[k], B[k], t);
    for (const k of ['sun', 'moon', 'star', 'city', 'sea']) o[k] = num(A[k] || 0, B[k] || 0, t);
    for (const [q, m] of [[A, 1 - t], [B, t]]) for (const [k, v] of Object.entries(typeof q.w === 'string' ? { [q.w]: 1 } : q.w || {})) o.w[k] = (o.w[k] || 0) + v * m;
    return o;
  }

  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rnd = seeded(1014), STARS = Array.from({ length: 90 }, () => [rnd(), rnd() * .62, rnd()]);
  const DROPS = Array.from({ length: 70 }, () => [rnd(), rnd(), rnd()]);

  function disc(c, x, y, r, col) {
    c.fillStyle = col;
    for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * .6)); c.fillRect(x - w, y + j, w * 2 + 1, 1); }
  }
  function sky(cv, pal, t, scroll, deco) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, N = 15, hz = Math.floor(H * .8), up = H > W * 1.3 ? 1.22 : 1; // 直式螢幕把日月抬高，避開標題
    const col = i => { const v = i / (N - 1) * 2; return v < 1 ? mix(pal.s[0], pal.s[1], v) : mix(pal.s[1], pal.s[2], v - 1); };
    const bh = hz / N;
    for (let i = 0; i < N; i++) {
      const y = Math.floor(i * bh); c.fillStyle = css(col(i)); c.fillRect(0, y, W, Math.ceil(bh) + 1);
      if (i) { c.fillStyle = css(col(i - 1)); for (let x = 0; x < W; x += 2) { c.fillRect(x, y, 1, 1); c.fillRect(x + 1, y + 1, 1, 1); } }
    }
    c.fillStyle = css(col(N - 1)); c.fillRect(0, hz, W, H - hz);
    if (pal.star > .02) for (const [x, y, p] of STARS) {
      const tw = .55 + .45 * Math.sin(t * (1 + p * 2) + p * 40);
      c.fillStyle = `rgba(255,244,214,${pal.star * tw})`;
      const X = Math.floor(x * W), Y = Math.floor(y * H); c.fillRect(X, Y, 1, 1);
      if (p > .93) { c.fillRect(X - 1, Y, 3, 1); c.fillRect(X, Y - 1, 1, 3); }
    }
    const R = Math.max(9, Math.round(Math.min(W, H) * .065));
    if (pal.sun > .01) {
      const x = Math.floor(W * .17), y = Math.floor(hz - Math.min(.95, pal.sun * up) * hz * .92 + R);
      c.globalAlpha = Math.min(1, pal.sun * 6);
      disc(c, x, y, R + 4, 'rgba(255,214,120,.35)'); disc(c, x, y, R, '#ffc95c'); c.globalAlpha = 1;
    }
    if (pal.moon > .01) {
      const x = Math.floor(W * .83), y = Math.floor(hz - Math.min(.95, pal.moon * up) * hz * .92 + R);
      c.globalAlpha = Math.min(1, pal.moon * 4);
      c.fillStyle = '#ffdf8f'; const r2 = (R * .84) ** 2;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++)
        if (i * i + j * j <= R * R + R * .6 && (i - R * .5) ** 2 + (j + R * .25) ** 2 > r2) c.fillRect(x + i, y + j, 1, 1);
      c.globalAlpha = 1;
    }
    Backdrop.clouds(c, W, H, pal, t);
    // 飛往對方身邊的飛機
    if (pal.plane > .05) {
      const u = (t * .045) % 1, X = Math.floor(u * (W + 60)) - 30, Y = Math.floor(H * .13 - Math.sin(u * Math.PI) * H * .07);
      c.globalAlpha = pal.plane; c.fillStyle = '#fff6e6';
      for (let i = 1; i < 12; i++) { const uu = u - i * 6 / (W + 60); c.fillRect(X - 6 - i * 6, Math.floor(H * .13 - Math.sin(uu * Math.PI) * H * .07) + 3, 3, 1); }
      c.drawImage(JET ??= jet(), X - 5, Y - 6);
      c.globalAlpha = 1;
    }
    Backdrop.city(c, W, hz, pal, scroll, t);
    Backdrop.hills(c, W, H, hz, pal, scroll);
    if (deco) Deco.sky(cv, deco, t, hz);
    const fall = (al, n, fn) => { if (al > .03) { c.globalAlpha = al; for (let i = 0; i < n; i++) fn(...DROPS[i], i); c.globalAlpha = 1; } };
    fall(pal.w.snow, 70, (x, y, p) => { c.fillStyle = '#fff'; const s = p > .7 ? 2 : 1; c.fillRect(Math.floor((x * W + Math.sin(t * .6 + p * 9) * 5) % W), Math.floor((y * H + t * (7 + p * 8)) % H), s, s); });
    fall(pal.w.rain, 70, (x, y, p) => { c.fillStyle = 'rgba(225,238,245,.5)'; c.fillRect(Math.floor(x * W), Math.floor((y * H + t * (95 + p * 50)) % H), 1, 4); });
    fall(pal.w.petal, 26, (x, y, p) => { c.fillStyle = p > .5 ? '#f3a3b5' : '#fff3f0'; c.fillRect(Math.floor((x * W + t * (4 + p * 5) + Math.sin(t + p * 9) * 4) % W), Math.floor((y * H + t * (5 + p * 5)) % H), 2, p > .5 ? 1 : 2); });
    fall(pal.w.fly, 14, (x, y, p) => { c.fillStyle = `rgba(255,226,130,${.5 + .5 * Math.sin(t * 2 + p * 20)})`; c.fillRect(Math.floor(x * W + Math.sin(t * .5 + p * 9) * 8), Math.floor(H * (.55 + y * .3) + Math.cos(t * .7 + p * 7) * 5), 1, 1); });
  }
  return { actor, pet: petAt, shiba, face, duo, party, umbrella, heart, butterfly, note, sky, blend, css, mix };
})();
