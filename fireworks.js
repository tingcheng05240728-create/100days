/* 煙火：回憶頁和我們的家共用。
   ring 圓環、star 碎星、mum 菊花的圖在 fireworks.png（來源見 CREDITS.md），一列一種，一格 94×94，共 24 格；
   圖只有灰階，深淺代表第幾號顏色，放的時候再換成 COLS 的顏色。
   heart 愛心、n100、tiger 老虎、goat 小羊是一點一點排出來的，照 ART 改字就能改形狀。 */
const Fireworks = (() => {
  const CELL = 94, FRAMES = 24, KINDS = ['ring', 'star', 'mum'], TIME = { ring: 1.7, star: 1.9, mum: 1.5 }, RISE = .9;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 每種顏色：最亮、亮、主色、暗、快熄滅
  const COLS = {
    gold: ['#ffffff', '#fff0c0', '#ffd76a', '#f0983c', '#a8582c'],
    red: ['#ffffff', '#ffd9cc', '#ff8a78', '#e0505c', '#8f3048'],
    blue: ['#ffffff', '#d8ecff', '#86c4ff', '#5f86d8', '#3a4c94'],
    green: ['#ffffff', '#e8ffd0', '#a8e88a', '#5cb070', '#2f6a58'],
    pink: ['#ffffff', '#ffe4ec', '#ffa8c4', '#e0709c', '#8a3e70'],
    violet: ['#ffffff', '#efe2ff', '#c8a8f4', '#8f74d0', '#50408c'],
  };
  const DOT = { O: '#ff9f45', W: '#fff8e8', C: '#ffe9c4', P: '#ffa8b8', N: '#ff6f7c', G: '#ffd76a', F: '#ffd9b8' };
  const ART = {
    n100: ['..G..WWWWW.WWWWW', '.GG..W...W.W...W', '..G..W...W.W...W', '..G..W...W.W...W', '..G..W...W.W...W', '..G..W...W.W...W', '.GGG.WWWWW.WWWWW'],
    tiger: ['..OO.......OO..', '.OPO.......OPO.', '.OOOOOWOWOOOOO.', '..OOOOWOWOOOO..', '.OOOOOOOOOOOOO.', '.WOO.OOOOO.OOW.', '.OOO.OOOOO.OOO.', '.WOOOOCCCOOOOW.', '.OOOCCCNCCCOOO.', '..OOCCCCCCCOO..', '...OOCCCCCOO...', '.....OOOOO.....'],
    goat: ['....WWWWWWW....', '..WWWWWWWWWWW..', '.GWWWWWWWWWWWG.', 'GGWWFFFFFFFWWGG', '.WWFFFFFFFFFWW.', 'PPWF.FFFFF.FWPP', '.PWF.FFFFF.FWP.', '..WFFFFFFFFFW..', '..WWFFFNFFFWW..', '...WWFFFFFWW...', '.....WWWWW.....'],
  };
  const pick = l => l[Math.floor(Math.random() * l.length)];

  /* 圖：每一格存成一段一段的橫線 [x, y, 長度, 第幾號顏色]，畫起來快，換顏色也不用另外存圖 */
  let spans = null, asked = false;
  function load() {
    if (asked) return; asked = true; const im = new Image();
    im.onload = () => {
      try {
        const cv = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0);
        const d = c.getImageData(0, 0, im.width, im.height).data, at = (x, y) => { const i = (y * im.width + x) * 4, v = d[i]; return d[i + 3] < 9 ? -1 : v > 230 ? 0 : v > 170 ? 1 : v > 115 ? 2 : v > 60 ? 3 : 4; };
        spans = KINDS.map((_, r) => Array.from({ length: FRAMES }, (_, k) => {
          const out = [];
          for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL;) { const q = at(k * CELL + x, r * CELL + y); let w = 1; while (x + w < CELL && at(k * CELL + x + w, r * CELL + y) === q) w++; if (q >= 0) out.push([x - CELL / 2, y - CELL / 2, w, q]); x += w; }
          return out;
        }));
      } catch { /* 直接點開檔案時讀不到圖，就只放排出來的形狀 */ }
    };
    im.src = 'fireworks.png?v=1';
  }

  /* 排出來的形狀：每一點要飛到哪裡、什麼顏色 */
  function dots(kind) {
    const out = [];
    if (kind === 'heart') {
      for (const [n, k, q] of [[56, 1.5, 0], [42, 1.16, 0], [28, .8, 1], [14, .42, 2]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push([16 * Math.sin(a) ** 3 * k, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k, ['#ff7f8e', '#ffa8c4', '#ffe4ec'][q]]); }
      return out;
    }
    const m = ART[kind]; m.forEach((r, y) => [...r].forEach((q, x) => { if (DOT[q]) out.push([(x - (r.length - 1) / 2) * 3, (y - (m.length - 1) / 2) * 3, DOT[q]]); })); return out;
  }

  /* 一片可以放煙火的天空。launch 發射、step 前進、draw 畫 */
  function make() {
    let list = [];
    function launch({ kind = pick(KINDS), x, y, from, col, gain = 0, edge }) {   // edge：畫在照片前面時加一圈暗邊，才看得清楚
      load(); if (!spans && KINDS.includes(kind) && asked && list.length > 9) return;
      const shape = KINDS.includes(kind) ? null : dots(kind).map(([a, b, q]) => ({ a, b, q, r: Math.random() }));
      const boom = kind === 'star' || kind === 'mum' ? 'crackle' : 'boom'; if (gain) Music.boom(boom, 0);   // 先把聲音載好
      list.push({ kind, x: Math.round(x), y: Math.round(y), from, c: COLS[col] || COLS[pick(Object.keys(COLS))], t: 0, shape, boom, gain, edge, d: edge || kind === 'tiger' || kind === 'goat' ? 3 : 2 });
    }
    function step(dt) {
      for (const f of list) { const was = f.t; f.t += dt; if (was < RISE && f.t >= RISE && f.gain) Music.boom(f.boom, f.gain); }
      list = list.filter(f => f.t < RISE + (f.shape ? 3 : TIME[f.kind]));
    }
    function draw(c) {
      for (const f of list) {
        if (f.t < RISE) {   // 升空：亮亮的頭，後面拖著慢慢變暗的尾巴
          const u = f.t / RISE, at = v => f.y + (f.from - f.y) * (1 - Math.max(0, v)) ** 2;
          for (let i = 15; i >= 0; i--) { const v = u - i * .022; if (v < 0) continue; c.globalAlpha = (1 - i / 16) * Math.min(1, (1 - u) * 5 + .2); c.fillStyle = f.c[Math.min(4, i >> 2)]; c.fillRect(f.x + (i > 5 && (i + Math.floor(f.t * 30)) % 3 === 0 ? 1 : 0), Math.round(at(v)), i < 3 ? 2 : 1, 2); }
          c.globalAlpha = 1; continue;
        }
        const t = f.t - RISE;
        if (!f.shape) { const fr = spans?.[KINDS.indexOf(f.kind)][Math.min(FRAMES - 1, Math.floor(t / TIME[f.kind] * FRAMES))]; if (fr) for (const [x, y, w, q] of fr) { c.fillStyle = f.c[q]; c.fillRect(f.x + x, f.y + y, w, 1); } continue; }
        const out = 1 - (1 - Math.min(1, t / .55)) ** 3;
        if (f.edge && t < 1.7) { c.globalAlpha = .6 * Math.min(1, (1.7 - t) * 3); c.fillStyle = '#1c1434'; for (const p of f.shape) c.fillRect(Math.round(f.x + p.a * out) - 1, Math.round(f.y + p.b * out) - 1, f.d + 2, f.d + 2); }
        for (const p of f.shape) {
          const end = 1.7 + p.r * .9, fall = Math.max(0, t - 1.6); if (t > end) continue;
          if (t > 1.1 && Math.sin(t * 22 + p.r * 40) > .82) continue;   // 快熄滅前一閃一閃
          c.globalAlpha = Math.min(1, (end - t) * 3); c.fillStyle = t < .16 ? '#ffffff' : p.q;
          c.fillRect(Math.round(f.x + p.a * out), Math.round(f.y + p.b * out + fall * fall * 9), f.d, f.d);
        }
        c.globalAlpha = 1;
      }
    }
    // 剛炸開的那一下有多亮、什麼顏色（家裡的窗戶會跟著閃）
    const flash = () => { let a = 0, col = ''; for (const f of list) { const v = f.t < RISE ? 0 : 1 - (f.t - RISE) / .5; if (v > a) { a = v; col = f.c[2]; } } return [a, col]; };
    // 每一朵的位置、亮度和顏色（家裡用來照亮院子）
    const glows = () => list.filter(f => f.t > RISE).map(f => [f.x, f.y, Math.max(0, 1 - (f.t - RISE) / (f.shape ? 2.4 : TIME[f.kind])), f.shape ? { tiger: COLS.gold, n100: COLS.gold, goat: COLS.violet }[f.kind]?.[2] || COLS.pink[2] : f.c[2]]);
    return { launch, step, draw, flash, glows, clear() { list = []; }, get n() { return list.length; } };
  }

  /* 節目單：kinds 是特別的形狀，每放一個就接兩個一般的；cols 是用哪些顏色；n 是總共幾發（沒寫就一直放） */
  function plan({ kinds = [], cols = Object.keys(COLS), n = Infinity, every = 1.5, loud = 9 } = {}) {
    let i = 0, wait = 1;
    return {
      get done() { return i >= n; },
      step(dt, go) {   // go：真的發射，位置由畫面決定
        if (i >= n || (wait -= dt) > 0) return;
        const k = kinds.length && i % 3 === 0 ? kinds[i / 3 % kinds.length] : pick(KINDS);
        go({ kind: k, col: cols[i % cols.length], gain: i < loud ? .5 : 0 });   // 只有前幾發有聲音，才不會蓋過音樂
        i++; wait = i < 4 ? every * .55 : every * (.7 + Math.random() * .8);
      },
    };
  }
  return { make, plan, calm, KINDS };
})();
