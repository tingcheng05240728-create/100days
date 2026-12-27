/* 像素角色與天空。所有圖案都是用文字畫出來的，一個字 = 一格像素。 */
const Pixel = (() => {
  const PAL = {
    O: '#f0a042', K: '#5a3322', w: '#fff6e6', h: '#2c2230', q: '#54465f', S: '#fbdcc4', b: '#f4a896', m: '#c8604f',
    G: '#221c2a', L: '#8b8fb0', J: '#343244', j: '#4d4a62', W: '#fffaf0', P: '#565469', B: '#26222e',
    R: '#6b4133', r: '#94614a', H: '#e3bd87', d: '#a87a48', g: '#c08468', E: '#2b1d28',
    C: '#fbead0', c: '#e4c8a4', D: '#7f9fc6', F: '#7a4a38', y: '#dd9145', o: '#4a2a1e', n: '#8a5638', X: '#c8393f', x: '#8f2430', T: '#3f7a5a',
  };
  const BOY = [
    '..............', '....hhhhhh....', '..hhhhqqhhhh..', '.hhhhqhhhhhhh.', '.hhhqhhhhhhhh.',
    '.hhhhhhhhhhhh.', '.hhhhhhhhhhhh.', '.hhhShhhSShhh.', '.hhSSSSSSSSSh.', '.hSSESSSESSSh.',
    '.SSSESSSESSSS.', '..SSSSSSSSSS..', '..bbSSmSSbbS..', '...SSSSSSSS...',
    '...JJWWWWJJ...', '..JJJWWWWJJJ..', '..JjJWWWWJjJ..', '..JjJWWWWJjJ..', '..SJJWWWWJJS..', '...JJJJJJJJ...',
  ];
  const BOY_LEGS = [
    ['...PPPPPPPP...', '...PPPPPPPP...', '...PPP..PPP...', '...PPP..PPP...', '...BBBB.BBBB..'],
    ['..PPPPPPPPP...', '..PPPP.PPPP...', '..PPP...PPP...', '.PPP.....PPP..', '.BBB.....BBBB.'],
    ['...PPPPPPP....', '...PPPPPPP....', '....PPPPP.....', '....PPPP......', '....BBBBB.....'],
  ];
  const GIRL = [
    '...RRRRRRRR...', '.RRRRrrRRRRRR.', 'RRRRrRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR',
    'RRRRRSRRRSRRRR', 'RRRRSSSSSSRRRR', 'RRSSSSSSSSSSRR', 'RRSSESSSESSSRR', 'RRSSESSSESSSRR',
    'RRbbSSmSSbbSRR', 'RRRSSSSSSSSRRR', 'RRRRSSSSSSRRRR', 'RRRCCCCCCCCRRR', 'RRCCCCCCCCCCRR',
    'RRCcCCCCCCcCRR', '.RCcCCCCCCcCR.', '..SCCCCCCCCS..', '...DDDDDDDD...', '..DDDDDDDDDD..',
  ];
  const GIRL_LEGS = [
    ['...SS...SS....', '...SS...SS....', '...FFF..FFF...'],
    ['...SS....SS...', '..SS......SS..', '..FFF.....FFF.'],
    ['....SSSS......', '....SSS.......', '....FFFF......'],
  ];
  const HAT = ['....XXXXX.....', '..XXXXXXXX....', '.wXXXXXXXXXX..', 'wwXXXXXXXXXXX.', '.wwwwwwwwwwww.'];
  const TIGER = [
    '........O..O..', 'O......OOKOOO.', 'KO.....OOKOOO.', '.O.....OEOOEO.', '.OOKOOKOwGGwO.',
    '.OOKOOKObwwbO.', '.OOOOOOOOOOO..', '.wwOOOOOww....',
  ];
  const SHEEP = [
    '....WW.WW.WW..', '..WWWWWWWWWWW.', '.WWWWWWWHWWWHH', 'WWWWWWWHdSSSdH', '.WWWWWWHSESESH',
    '.WWWWWWWbSSSb.', '.WWWWWWWWSSS..', '..WWWWWWWWW...',
  ];
  const PET_LEGS = { t: ['.OO.OO.OO.OO..', '..OOO...OOO...'], s: ['...FF..FF.....', '....FF.FF.....'] };

  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const stamp = (c, rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (PAL[ch]) { c.fillStyle = PAL[ch]; c.fillRect(ox + x, oy + y, 1, 1); }
  }));
  // 自動描一圈深色邊，讓角色在任何天空前都清楚
  const outline = src => {
    const out = make(src.width, src.height), c = out.getContext('2d');
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(src, x, y);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#33232f'; c.fillRect(0, 0, out.width, out.height);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(src, 0, 0);
    return out;
  };

  const CW = 31, CH = 31;
  const couple = (f, look) => {
    const cv = make(CW, CH), c = cv.getContext('2d'), by = 5, gy = 7, gx = 15;
    if (look !== 3) { stamp(c, BOY, 1, by); stamp(c, BOY_LEGS[f], 1, by + 20); }
    if (look !== 4) { stamp(c, GIRL, gx, gy); stamp(c, GIRL_LEGS[f], gx, gy + 20); }
    if (look > 2) return outline(cv);  // 3 只有她、4 只有他
    c.fillStyle = PAL.S;
    if (look === 2) {            // 兩個人都拿著麥克風
      for (const [x, y] of [[7, by + 13], [gx + 6, gy + 11]]) {
        c.fillStyle = PAL.G; c.fillRect(x - 1, y, 5, 3); c.fillRect(x, y + 3, 3, 4);
        c.fillStyle = '#c9cde6'; c.fillRect(x, y, 3, 3); c.fillStyle = '#fff'; c.fillRect(x, y, 1, 1);
        c.fillStyle = PAL.S; c.fillRect(x - 1, y + 4, 4, 2);
      }
    } else { c.fillRect(13, by + 18, 3, 1); c.fillRect(14, by + 19, 3, 1); }
    if (look === 1) {
      stamp(c, ['XxXXxXXxXX', '.XXxXXxXX.', '.Xx.......', '.XX.......'], 3, by + 14);
      stamp(c, ['TXXTXXTX', '.....XT.', '.....TX.'], gx + 3, gy + 13);
      stamp(c, HAT, gx, gy - 4);
    }
    return outline(cv);
  };
  const pet = (rows, legs) => {
    const cv = make(16, 12), c = cv.getContext('2d');
    stamp(c, rows, 1, 1); stamp(c, [legs, legs], 1, 9);
    return outline(cv);
  };
  const couples = [0, 1, 2, 3, 4].map(x => [0, 1, 2].map(f => couple(f, x)));
  const tigers = PET_LEGS.t.map(l => pet(TIGER, l)), sheeps = PET_LEGS.s.map(l => pet(SHEEP, l));

  /* 歌房裡輪流唱：singer 0 是他、1 是她，沒唱的人跟著搖 */
  const solos = [0, 1].map(who => [0, 1].map(mic => {
    const cv = make(CW, CH), c = cv.getContext('2d'), x = who ? 21 : 7, y = who ? 18 : 18;
    if (who) { stamp(c, GIRL, 15, 7); stamp(c, GIRL_LEGS[0], 15, 27); } else { stamp(c, BOY, 1, 5); stamp(c, BOY_LEGS[0], 1, 25); }
    if (mic) { c.fillStyle = PAL.G; c.fillRect(x - 1, y, 5, 3); c.fillRect(x, y + 3, 3, 4); c.fillStyle = '#c9cde6'; c.fillRect(x, y, 3, 3); c.fillStyle = '#fff'; c.fillRect(x, y, 1, 1); c.fillStyle = PAL.S; c.fillRect(x - 1, y + 4, 4, 2); }
    return outline(cv);
  }));
  function duo(c, x, y, singer, t) { for (const who of [1 - singer, singer]) { const on = who === singer; c.drawImage(solos[who][+on], x + (on ? 0 : Math.round(Math.sin(t * 2.4))), y - (on && Math.sin(t * 4.8) > .2 ? 1 : 0)); } }

  /* 謝幕用：who 0 是他、1 是她；bow 是上半身往下彎幾格 */
  function actor(c, who, f, x, y, bow) { const s = couples[who ? 3 : 4][f]; c.drawImage(s, 0, 25, CW, 6, x, y + 25, CW, 6); c.drawImage(s, 0, 0, CW, 25, x, y + bow, CW, 25); }
  const petAt = (c, who, f, x, y) => c.drawImage((who ? sheeps : tigers)[f], Math.round(x), y);

  /* 以 (cx, 地面y) 為中心畫出：老虎 — 情侶 — 小羊 */
  function party(c, cx, gy, o) {
    const step = o.walking ? [1, 2][Math.floor(o.t * 5) % 2] : 0;
    const bob = o.walking ? (step === 2 ? 1 : 0) : 0;
    const pf = o.walking ? Math.floor(o.t * 6) % 2 : 0;
    const hop = Math.round(o.jump || 0);
    c.save(); c.translate(Math.round(cx), gy);
    if (o.flip) c.scale(-1, 1);
    c.fillStyle = 'rgba(40,24,40,.22)'; const he = o.look !== 3, she = o.look !== 4;
    if (he) { c.fillRect(-14, 0, 14, 1); c.fillRect(-31, 0, 13, 1); } if (she) { c.fillRect(0, 0, 14, 1); c.fillRect(18, 0, 12, 1); }
    c.drawImage(couples[o.look || 0][step], -15, -CH + 1 - bob - hop);
    if (he) c.drawImage(tigers[pf], -33, -11 - pf - Math.round(hop * .6));
    if (she) c.drawImage(sheeps[pf], 17, -11 - (1 - pf) * (o.walking ? 1 : 0) - Math.round(hop * .8));
    c.restore();
  }
  // 兩個人一起撐的傘，a 是撐開的程度
  function umbrella(c, x, y, a) {
    const w = Math.round(17 * a); if (w < 3) return;
    c.fillStyle = '#33232f'; c.fillRect(x, y + 3, 1, 17); c.fillRect(x, y - 2, 1, 2);
    [[.35, 0], [.62, 1], [.82, 2], [.94, 3], [1, 4]].forEach(([k, j]) => { const q = Math.round(w * k); c.fillStyle = '#33232f'; c.fillRect(x - q - 1, y + j, q * 2 + 3, 1); c.fillStyle = '#ec7f6c'; c.fillRect(x - q, y + j, q * 2 + 1, 1); c.fillStyle = '#ffd9c9'; for (const s of [-.5, .5]) c.fillRect(Math.round(x + q * s) - 1, y + j, 3, 1); });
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
  const heart = (c, x, y, col, small) => {
    c.fillStyle = col;
    if (small) { c.fillRect(x, y, 2, 2); c.fillRect(x + 3, y, 2, 2); c.fillRect(x, y + 1, 5, 2); c.fillRect(x + 1, y + 3, 3, 1); c.fillRect(x + 2, y + 4, 1, 1); return; }
    HEART.forEach((r, j) => [...r].forEach((ch, i) => ch === 'X' && c.fillRect(x + i, y + j, 1, 1)));
  };

  /* ── 天空 ── */
  // 三段天色、遠山、近山、草地亮/暗；sun/moon 是高度 0–1；city 是城市燈光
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
  SKY.high = { s: ['#4f93d8', '#8cc4ee', '#dff1f6'], a: '#8fc0dc', n: '#74aace', g: '#6aa3cb', k: '#4c83ae', sun: .8, moon: 0, star: 0, city: 0 };
  SKY.oversea = { ...SKY.sunset, a: '#8b6f9c', n: '#6b6a9a', g: '#5f7fae', k: '#46628f', city: 0 };
  SKY.clearing = { s: ['#88a8c2', '#c2d5d8', '#f6e6c4'], a: '#93b3a6', n: '#739a85', g: '#89b27a', k: '#648d5e', sun: .42, moon: 0, star: 0, city: .2 };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = Array.isArray(a) ? a : rgb(a), q = Array.isArray(b) ? b : rgb(b); return p.map((v, i) => v + (q[i] - v) * t); };
  const css = (v, a = 1) => `rgba(${v.map(Math.round).join(',')},${a})`;
  const num = (a, b, t) => a + (b - a) * t;
  function blend(n1, n2, t) {
    const A = SKY[n1] || n1, B = SKY[n2] || n2, o = { s: A.s.map((c, i) => mix(c, B.s[i], t)), w: {} };
    for (const k of 'angk') o[k] = mix(A[k], B[k], t);
    for (const k of ['sun', 'moon', 'star', 'city']) o[k] = num(A[k], B[k], t);
    for (const [q, m] of [[A, 1 - t], [B, t]]) for (const [k, v] of Object.entries(typeof q.w === 'string' ? { [q.w]: 1 } : q.w || {})) o.w[k] = (o.w[k] || 0) + v * m;
    return o;
  }

  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rnd = seeded(1014), STARS = Array.from({ length: 90 }, () => [rnd(), rnd() * .62, rnd()]);
  const BUILD = Array.from({ length: 70 }, () => [6 + Math.floor(rnd() * 9), 8 + Math.floor(rnd() * 26), rnd()]);
  const DROPS = Array.from({ length: 70 }, () => [rnd(), rnd(), rnd()]);
  const CLOUDS = [[.12, .16, 26], [.46, .09, 34], [.78, .24, 28], [1.05, .13, 22]];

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
    const ca = .75 - pal.star * .6;
    c.fillStyle = `rgba(255,252,244,${ca})`;
    for (const [x, y, w] of CLOUDS) {
      const X = Math.floor(((x * W + t * 1.2) % (W + 60)) - 40), Y = Math.floor(y * H);
      c.fillRect(X, Y, w, 4); c.fillRect(X + 4, Y - 3, w * .4, 3); c.fillRect(X + w * .45, Y - 5, w * .32, 5); c.fillRect(X + 3, Y + 4, w - 8, 1);
    }
    // 飛往對方身邊的飛機
    if (pal.plane > .05) {
      const u = (t * .045) % 1, X = Math.floor(u * (W + 60)) - 30, Y = Math.floor(H * .13 - Math.sin(u * Math.PI) * H * .07);
      c.globalAlpha = pal.plane; c.fillStyle = '#fff6e6';
      for (let i = 1; i < 12; i++) { const uu = u - i * 6 / (W + 60); c.fillRect(X - 6 - i * 6, Math.floor(H * .13 - Math.sin(uu * Math.PI) * H * .07) + 3, 3, 1); }
      c.fillRect(X, Y + 1, 14, 4); c.fillRect(X + 14, Y + 2, 2, 3);
      c.fillStyle = '#ec7f6c'; c.fillRect(X, Y - 2, 3, 3); c.fillRect(X + 5, Y + 4, 5, 2); c.fillRect(X + 4, Y + 6, 4, 2);
      c.fillStyle = '#4b6fa8'; for (let i = 4; i < 13; i += 3) c.fillRect(X + i, Y + 2, 1, 1);
      c.globalAlpha = 1;
    }
    // 遠方的城市
    if (pal.city > .02) {
      let x = -Math.floor(scroll * 10) % 12 - 12; const base = mix(pal.a, pal.s[1], .35);
      for (let i = 0; x < W; i++) {
        const [w, h, p] = BUILD[i % BUILD.length], y = hz - h + 6;
        c.fillStyle = css(base, Math.min(1, pal.city * 1.6)); c.fillRect(x, y, w, h + 30);
        for (let j = 2; j < h - 2; j += 4) for (let k = 2; k < w - 2; k += 3)
          if ((i * 7 + j * 3 + k * 5) % 11 < 5) { c.fillStyle = `rgba(255,214,130,${pal.city * (.45 + p * .4)})`; c.fillRect(x + k, y + j, 1, 2); }
        x += w + 1;
      }
    }
    const hill = (colr, y0, amp, f, sp) => {
      c.fillStyle = css(colr);
      for (let x = 0; x < W; x += 2) {
        const u = (x + scroll * sp) * f, y = Math.floor(y0 - amp * (.5 + .32 * Math.sin(u) + .18 * Math.sin(u * 2.3 + 1)));
        c.fillRect(x, y, 2, H - y);
      }
    };
    hill(pal.a, hz + 12, H * .11, .021, 14);
    hill(pal.n, hz + 20, H * .08, .034, 30);
    if (deco) Deco.sky(cv, deco, t, hz);
    const fall = (al, n, fn) => { if (al > .03) { c.globalAlpha = al; for (let i = 0; i < n; i++) fn(...DROPS[i], i); c.globalAlpha = 1; } };
    fall(pal.w.snow, 70, (x, y, p) => { c.fillStyle = '#fff'; const s = p > .7 ? 2 : 1; c.fillRect(Math.floor((x * W + Math.sin(t * .6 + p * 9) * 5) % W), Math.floor((y * H + t * (7 + p * 8)) % H), s, s); });
    fall(pal.w.rain, 70, (x, y, p) => { c.fillStyle = 'rgba(225,238,245,.5)'; c.fillRect(Math.floor(x * W), Math.floor((y * H + t * (95 + p * 50)) % H), 1, 4); });
    fall(pal.w.petal, 26, (x, y, p) => { c.fillStyle = p > .5 ? '#f3a3b5' : '#fff3f0'; c.fillRect(Math.floor((x * W + t * (4 + p * 5) + Math.sin(t + p * 9) * 4) % W), Math.floor((y * H + t * (5 + p * 5)) % H), 2, p > .5 ? 1 : 2); });
    fall(pal.w.fly, 14, (x, y, p) => { c.fillStyle = `rgba(255,226,130,${.5 + .5 * Math.sin(t * 2 + p * 20)})`; c.fillRect(Math.floor(x * W + Math.sin(t * .5 + p * 9) * 8), Math.floor(H * (.55 + y * .3) + Math.cos(t * .7 + p * 7) * 5), 1, 1); });
  }
  return { actor, pet: petAt, stamp, duo, party, umbrella, heart, butterfly, note, sky, blend, css, mix };
})();
