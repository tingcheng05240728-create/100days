/* 誠和婷的小人，故事頁、小遊戲、衣櫃和家裡都用這裡的圖。原圖在 people.png：一格 48×48，
   每列是站姿＋6 格走路，由上到下是他的正面、背面、側面，再來是她的。
   只有「平常」是原圖，其他套都用同一組動作改色，再畫上裙子、帽子和配件。
   圖的一格 = 場景的 0.75 格；上面多留 14 格給帽子。 */
const People = (() => {
  const W = 48, UP = 14, H = 48 + UP, SKIN = [255, 230, 200];
  /* 原圖用到的顏色：k 外框、h 頭髮、s 皮膚、c 布（數字是明暗）、i 內搭、f 鞋 */
  const REF = [
    [['k', 30, 20, 26], ['h', 42, 34, 38], ['h', 64, 54, 58], ['h', 94, 80, 80], ['h', 42, 26, 24], ['s', 255, 230, 200], ['s', 240, 192, 160], ['s', 243, 168, 152], ['s', 247, 207, 173], ['s', 209, 142, 117], ['s', 176, 104, 88], ['s', 155, 90, 75], ['s', 122, 72, 56], ['s', 101, 61, 51], ['e', 255, 255, 255],
      ['c', 36, 36, 44, -1, -2], ['c', 54, 54, 64, 0, -1], ['c', 52, 54, 64, 0, -1], ['c', 74, 74, 88, 1, 0], ['c', 76, 78, 90, 1, 0], ['c', 91, 94, 105, 1, 1], ['c', 102, 104, 116, 1, 1], ['i', 200, 200, 208], ['i', 187, 189, 195], ['i', 215, 215, 221], ['i', 235, 235, 239]],
    [['k', 30, 20, 26], ['h', 58, 36, 32], ['h', 84, 54, 46], ['h', 116, 78, 68], ['h', 42, 26, 24], ['h', 122, 72, 56], ['h', 137, 89, 75], ['s', 176, 104, 88], ['s', 255, 230, 200], ['s', 243, 168, 152], ['s', 240, 192, 160], ['s', 200, 121, 99], ['s', 230, 151, 132], ['s', 248, 209, 178], ['s', 150, 90, 74], ['s', 205, 130, 113], ['e', 255, 255, 255],
      ['t', 251, 234, 219, 1], ['t', 239, 217, 199, 0], ['t', 226, 204, 186, 0], ['t', 213, 188, 169, -1], ['t', 204, 180, 162, -1], ['t', 196, 168, 150, -1], ['t', 181, 150, 137, -2],
      ['c', 192, 188, 188, 1, 0], ['c', 178, 175, 176, 0, 0], ['c', 164, 162, 166, 0, -1], ['c', 154, 151, 155, -1, -1], ['c', 134, 132, 138, -1, -2], ['c', 138, 138, 144, -1, -2], ['c', 110, 110, 118, -2, -2], ['f', 255, 250, 244, 0], ['f', 216, 208, 204, -1]],
  ];
  const hex = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), mix = (a, b, n) => a.map((v, i) => Math.round(v + (b[i] - v) * n));
  const tone = (q, n) => n > 0 ? mix(q, [255, 255, 255], .28 * n) : n < 0 ? mix(q, [50, 26, 66], -.26 * n) : q;

  /* top 上衣、low 褲子或裙子、shoe 鞋、in 內搭、skirt 裙長、coat 大衣長（到第幾列）、
     sleeve 袖子、short 短袖、shorts 短褲、open 敞開、bare 無袖、sock 襪子、flare 裙子每幾列外擴一格、tier 蛋糕裙、pat 花樣、on 配件和款式 */
  const SUIT = {
    party: [{ top: '#3f5fae', sleeve: '#fffdf8', low: '#39435f', shoe: '#6b4230', on: [['vest', '#ffffff', '#e2465a'], ['cone', '#f7c23f', '#e2465a']] }, { top: '#f8adc2', low: '#f8adc2', shoe: '#e0607e', in: '#fffdf6', skirt: 41, flare: 2, tier: '#fffdf6', short: true, on: [['bows', '#e2465a'], ['sash', '#e2465a']] }],
    street: [{ top: '#34466f', sleeve: '#f6ecd6', low: '#5b6f94', shoe: '#f4f0ea', in: '#ffffff', on: [['varsity', '#f6ecd6', '#f2b640'], ['cap', '#34466f', '#f2b640']] }, { top: '#f2b640', low: '#5f7fb4', shoe: '#f6f3ee', in: '#5f7fb4', skirt: 38, sock: '#fff6ee', on: [['beret', '#c9543f'], ['bag', '#c9704a']] }],
    dusk: [{ top: '#d6434f', low: '#3f4156', shoe: '#8b5a3c', in: '#fff6ee', open: true, pat: 'check' }, { top: '#a573d0', low: '#a573d0', shoe: '#6a4390', in: '#a573d0', skirt: 43, flare: 4, bare: true, on: [['fade', '#5f3f94'], ['flower', '#f7c6d9']] }],
    sakura: [{ top: '#f7b9c8', low: '#66789c', shoe: '#f6f3f6', on: [['hoodie', '#ffffff']] }, { top: '#f7a8bc', low: '#f7a8bc', shoe: '#c9504f', in: '#fff4f6', skirt: 43, flare: 99, pat: 'petal', on: [['obi', '#c9405a', '#f7dc6a'], ['flower', '#fff0f5']] }],
    sunmoon: [{ top: '#f9c84a', low: '#5f80b8', shoe: '#ffffff', short: true, shorts: true, on: [['tee'], ['sun', '#fff1a8']] }, { top: '#2f4684', low: '#2f4684', shoe: '#f7c23f', in: '#dfe7ff', skirt: 40, flare: 2, short: true, pat: 'star', on: [['sash', '#f7c23f'], ['moon', '#f7dc6a']] }],
    zodiac: [{ top: '#f0983c', low: '#f0983c', shoe: '#fff0d8', pat: 'tiger', on: [['onesie', '#fff0d8', '#5a3428']] }, { top: '#fdf6e8', low: '#fdf6e8', shoe: '#7a5a4c', in: '#fdf6e8', on: [['onesie', '#ffffff', '#e3d3bb'], ['horns', '#d9a860']], pat: 'wool' }],
    sing: [{ top: '#7a44b4', low: '#2c2440', shoe: '#1d1730', on: [['tux', '#ffffff', '#f7dc6a', '#251b3a']], pat: 'glitter' }, { top: '#c9a4f2', low: '#8f5fd6', shoe: '#ffffff', in: '#fffaff', skirt: 39, flare: 2, tier: '#f7dc6a', bare: true, sock: '#5a3f94', on: [['bows', '#f7c23f'], ['sash', '#f7c23f']] }],
    travel: [{ top: '#3aa796', low: '#c8ab80', shoe: '#7a5338', in: '#f4ecd4', short: true, shorts: true, on: [['pack', '#c9703f'], ['brim', '#b79568', '#7d5c3c']] }, { top: '#fffaf0', low: '#a9694a', shoe: '#f4f0ea', in: '#a9694a', short: true, shorts: true, sock: '#fffaf0', on: [['bib', '#a9694a'], ['band', '#e07a4a']] }],
    sea: [{ top: '#4fb3e0', low: '#fff3d8', shoe: '#c98a52', in: '#ffffff', short: true, shorts: true, open: true, pat: 'floral' }, { top: '#6fbfe8', low: '#6fbfe8', shoe: '#e9b27a', in: '#6fbfe8', skirt: 38, flare: 2, bare: true, pat: 'dots', on: [['trim', '#ffffff'], ['brim', '#f3e0b0', '#e06a58']] }],
    home: [{ top: '#9aa6b8', low: '#59607a', shoe: '#f0d9b8', on: [['tee', '#c3ccd8'], ['stripe', '#e8ecf2']] }, { top: '#cdbcf0', low: '#8f95b4', shoe: '#f7b6b0', in: '#cdbcf0', shorts: true, on: [['long'], ['bun', '#f7b6b0']] }],
    forest: [{ top: '#f4ead2', low: '#7f5a3a', shoe: '#4f3426', pat: 'check', on: [['overall', '#f2c24a']] }, { top: '#fff6e6', low: '#6f8f4a', shoe: '#6b4230', in: '#6f8f4a', skirt: 40, on: [['trim', '#fff6e6'], ['cape', '#d23a3f']] }],
    rain: [{ top: '#f3b92e', low: '#4a5674', shoe: '#3f6fae', in: '#fff0b0', coat: 41, on: [['coat'], ['brim', '#f3b92e', '#d9942a']] }, { top: '#f7c84a', low: '#f7c84a', shoe: '#e2465a', in: '#f7c84a', skirt: 39, on: [['buttons', '#ffffff']] }],
    apart: [{ top: '#3f62ac', low: '#c0a071', shoe: '#4a3a3a', on: [['collar', '#ffffff'], ['phones', '#ec7f6c']] }, { top: '#ffffff', low: '#3b558f', shoe: '#5a3a30', in: '#ffffff', skirt: 38, sock: '#2c3350', on: [['sailor', '#3b558f', '#e2465a'], ['phones', '#ec7f6c']] }],
    pajama: [{ top: '#8ecbf0', low: '#8ecbf0', shoe: '#f6f2ea', in: '#ffffff', pat: 'stripe', on: [['santa', '#6fa8dc', '#ffffff']] }, { top: '#f9b2c2', low: '#f9b2c2', shoe: '#fff6f0', in: '#ffffff', pat: 'stripe', on: [['santa', '#f08fa8', '#ffffff']] }],
    shiba: [{ top: '#dd8a45', low: '#dd8a45', shoe: '#fff4e4', on: [['onesie', '#fff4e4', '#fff4e4']] }, { top: '#e09a52', low: '#e09a52', shoe: '#fff4e4', in: '#fff4e4', on: [['onesie', '#fff4e4', '#fff4e4']] }],
    winter: [{ top: '#b98a5a', low: '#4f4a58', shoe: '#4a3026', in: '#f7e6c4', coat: 42, on: [['coat'], ['scarf', '#d6434f'], ['phones', '#fff4ea']] }, { top: '#f3e4c8', low: '#f3e4c8', shoe: '#8b5f42', in: '#f3e4c8', skirt: 41, flare: 4, on: [['buttons', '#8b5f42'], ['scarf', '#d6434f'], ['beanie', '#d6434f']] }],
    hundred: [{ top: '#f8f5fb', low: '#f1edf6', shoe: '#d3cbe2', on: [['tux', '#ffffff', '#f08aa0', '#b7abc9'], ['rose', '#e2465a']] }, { top: '#ffffff', low: '#ffffff', shoe: '#e6e0f0', in: '#ffffff', skirt: 42, flare: 4, bare: true, on: [['sash', '#f08aa0'], ['tiara', '#f7c23f', '#ec5a6a']] }],
    film: [{ top: '#30364f', low: '#282d44', shoe: '#17141f', on: [['tux', '#ffffff', '#c83449', '#171a2a'], ['popcorn', '#e2465a']] }, { top: '#2f2b3c', low: '#b52a40', shoe: '#2a2430', in: '#2f2b3c', skirt: 39, flare: 99, sock: '#3a3344', on: [['pearl', '#fff6e6'], ['cup', '#e2465a'], ['bows', '#c83449']] }],
    xmas: [{ top: '#c93a40', low: '#5d6474', shoe: '#6b4230', on: [['tee', '#ffffff'], ['knit', '#ffffff', '#3f9a5f'], ['santa', '#d03a40']] }, { top: '#d23a40', low: '#d23a40', shoe: '#6b3a2c', in: '#fffaf4', skirt: 39, flare: 2, sock: '#8a5a48', on: [['trim', '#fffaf4'], ['belt', '#3a2a30', '#f7c23f'], ['santa', '#d03a40']] }],
  };

  const sheet = new Image(), ROW = { d: 0, u: 1, r: 2 }, FOOT = [{ d: 46, u: 46, r: 46 }, { d: 46, u: 44, r: 45 }];   // FOOT：腳底在第幾列
  const work = Object.assign(document.createElement('canvas'), { width: W, height: H }), k = work.getContext('2d', { willReadFrequently: true });
  const REACH = { reach: 7, out: 8, up: 9 };
  function make(suit, who, dir, n, pose) {   // dir：d 正面、u 背面、r 側面；n：0 站著、1–6 走路；pose：mic 拿麥克風、reach／out／up 他側面的手剛伸出去／平伸／稍微往上斜（圖在 people.png 第 8–10 格）、1–5 鞠躬
    k.clearRect(0, 0, W, H); k.drawImage(sheet, (REACH[pose] ?? n) * W, (who * 3 + ROW[dir]) * 48, W, 48, 0, UP, W, 48);
    const S = SUIT[suit]?.[who] || (pose ? {} : null), g = k.getImageData(0, 0, W, H); if (!S) return g;
    const d = g.data, at = (x, y) => ((y + UP) * W + x) * 4, C = new Array(W * H), ref = REF[who], pat = S.pat;
    const has = (x, y) => x >= 0 && x < W && y >= -UP && y < 48 && d[at(x, y) + 3] > 127, cls = (x, y) => has(x, y) ? C[at(x, y) / 4] : null;
    const put = (x, y, q, name) => { if (x < 0 || x >= W || y < -UP || y > 47) return; const n = at(x, y); d[n] = q[0]; d[n + 1] = q[1]; d[n + 2] = q[2]; d[n + 3] = 255; C[n / 4] = name; };
    const fore = pose === 'out' ? (x, y) => x > 23 && y > 24 && y < 30 : pose === 'up' ? (x, y) => x > 25 && y > 18 && y < 30 : pose === 'reach' ? (x, y) => x > 23 && y > 27 && y < 33 : null;   // 往前伸的那隻手
    const arm = (x, y) => fore ? fore(x, y) : !who && y > 23 && y < 36 && (dir === 'r' ? n === 2 || n === 3 ? y < 29 ? x > 18 && x < 25 : x > 20 && x < 28 : n > 4 ? x > 19 && x < 26 : x > 18 && x < 25 : x < 17 || x > 29);   // 他的手臂在哪
    const slv = S.sleeve && hex(S.sleeve), plain = !S.top, top = hex(S.top || '#363640'), low = hex(S.low || '#4c4e5a'), shoe = hex(S.shoe || '#1e141a'), inn = hex(S.in || '#ffffff');
    const cloth = (q, n, x, y, up) => {
      if (pat === 'stripe' && x % 3 === 0) return tone(q, n + 1);
      if (pat === 'check' && up && (x % 4 === 0 || y % 4 === 0)) return tone(q, n - 1);
      if (pat === 'tiger' && up && (y % 3 === 0 && (x + y) % 5 < 2)) return hex('#5a3428');
      if (pat === 'petal' && y > 26 && (x * 3 + y * 5) % 13 === 0) return [255, 246, 250];
      if (pat === 'star' && y > 32 && (x * 5 + y * 7) % 17 === 0) return hex('#f7dc6a');
      if (pat === 'wool' && (x + y * 2) % 5 === 0) return tone(q, n - .7);
      if (pat === 'glitter' && up && (x * 7 + y * 5) % 11 === 0) return hex('#f3d9ff');
      if (pat === 'floral' && up && y > 24) { const q2 = (x + (y >> 2) * 3) % 6, j = y % 4; if (q2 === 1 && j < 3 || j === 1 && q2 < 3) return q2 === 1 && j === 1 ? hex('#f7c23f') : [255, 250, 240]; }
      if (pat === 'knit' && up && (y === 28 || y === 29) && (x + y) % 2) return [255, 250, 240];
      return tone(q, n);
    };
    // 先認出每一格是什麼
    for (let y = 0; y < 48; y++) for (let x = 0; x < W; x++) if (has(x, y)) {
      const n = at(x, y); let best, bd = 1e9; for (const r of ref) { const e = (d[n] - r[1]) ** 2 + (d[n + 1] - r[2]) ** 2 + (d[n + 2] - r[3]) ** 2; if (e < bd) { bd = e; best = r; } }
      let c = best[0], a = best[4] ?? 0, b = best[5] ?? a;
      if (!who && y > 22 && c === 'h') { c = 'c'; a = -1; b = -1; }
      if (c === 'c') { const pants = who ? y > 32 : y > 34 || y > 32 && best[1] > 74; if (pants) { c = 'p'; a = b; } else if (who && dir === 'd') c = 'i'; else c = 't'; }
      if (c === 'f' && y < 38) c = 't';
      C[n / 4] = c; if (plain) continue;
      if (c === 't' && who && y > 25 && (S.bare || S.short && y > 29) && (dir !== 'r' || x > (S.bare && y < 29 ? 23 : 24) - (S.bare ? 1 : 0))) put(x, y, a < 0 ? [240, 192, 160] : SKIN, 's'); else if (c === 't') { if (arm(x, y) && S.short && (fore ? x > 28 : y > 28)) put(x, y, a < 0 ? [240, 192, 160] : SKIN, 's'); else if (arm(x, y) && slv) put(x, y, tone(slv, a), 't'); else put(x, y, cloth(top, a, x, y, true), 't'); } else if (c === 'p') put(x, y, cloth(low, a, x, y), 'p'); else if (c === 'i' && y > 22) put(x, y, tone(inn, a < 0 ? -.5 : 0), 'i'); else if (c === 'f') put(x, y, tone(shoe, a), 'f');
    }
    // 他的鞋：每一欄最下面兩格
    if (!who && !plain) for (let x = 0; x < W; x++) { let y = 47; while (y > 38 && !has(x, y)) y--; if (y > 40) for (let j = 1; j < 3; j++) if (cls(x, y - j) === 'p') put(x, y - j, tone(shoe, j > 1 ? 1 : 0), 'f'); }
    if (S.open && dir === 'd') for (let y = 25; y < 34; y++) for (let x = 22; x < 27; x++) if (cls(x, y) === 't' || cls(x, y) === 'k') put(x, y, tone(inn, x === 22 || x === 26 ? -1 : 0), 'i');
    // 衣服中間的黑線換成深一點的布色，才不會太重
    if (!plain) for (let y = 24; y < 47; y++) for (let x = 1; x < W - 1; x++) if (cls(x, y) === 'k' && has(x - 1, y) && has(x + 1, y) && has(x, y - 1) && has(x, y + 1)) { const q = [cls(x - 1, y), cls(x + 1, y), cls(x, y - 1), cls(x, y + 1)]; if (q.includes('h') || q.includes('s')) continue; put(x, y, tone(q.includes('t') && y < 35 ? top : low, -2), 'k'); }
    // 裙子（雨衣也是）：照每一列腳張開的寬度往外撐
    const hem = S.skirt || S.coat, leg = S.sock ? hex(S.sock) : SKIN;
    if (hem) {
      if (S.coat) for (let y = 32; y < 36; y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'p') put(x, y, top, 't');
      const q = S.coat ? top : low, y0 = who ? 33 : 34; let l = 99, r = 0;
      for (let y = y0 + 1; y <= hem; y++) {
        for (let x = 0; x < W; x++) if (['p', 'k', 'f'].includes(cls(x, y))) { l = Math.min(l, x); r = Math.max(r, x); }
        if (l > r) break; if ((y - y0) % (S.flare || 3) === 0 && S.skirt) { l--; r++; }
        for (let x = l; x <= r; x++) {
          if (['h', 's', 't'].includes(cls(x, y))) continue;
          const edge = x === l || x === r, fold = (x - l) % 4 === 0 || x > r - 3;
          const fr = S.tier && (hem - y) % 3 === 1, sp = pat === 'petal' || pat === 'star';
          put(x, y, edge ? [58, 32, 48] : fr ? tone(hex(S.tier), (x + y) % 3 ? 0 : -.8) : sp && y !== hem ? cloth(q, fold ? -1 : 0, x, y) : y === hem ? tone(q, -2) : pat === 'hem' && y === hem - 2 ? [255, 255, 255] : pat === 'dots' && (x + (y % 4 ? 2 : 0)) % 4 === 0 && y % 2 === 0 ? tone(q, 2) : tone(q, fold ? -1 : y < y0 + 3 ? 1 : 0), 'p');
        }
      }
      if (S.skirt) for (let y = hem + 1; y < 46; y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'p') put(x, y, tone(leg, cls(x + 1, y) === 'k' ? -.7 : 0), 's');
    }

    // 短褲：膝蓋以下露出腿，外側收窄一格
    if (S.shorts) for (let y = 39; y < 46; y++) {
      const row = []; for (let x = 0; x < W; x++) row.push(cls(x, y));
      for (let x = 0; x < W; x++) if (row[x] === 'p') put(x, y, row[x + 1] === 'k' || y === 39 ? [240, 192, 160] : SKIN, 's');
      if (y < 43 && dir !== 'r') { const a = row.findIndex(Boolean), b = W - 1 - [...row].reverse().findIndex(Boolean); if (a > 0 && row[a + 1] === 'p') { d[at(a, y) + 3] = 0; put(a + 1, y, [58, 32, 48], 'k'); } if (row[b - 1] === 'p') { d[at(b, y) + 3] = 0; put(b - 1, y, [58, 32, 48], 'k'); } }
    }

    /* 配件：先量頭的位置，每一格走路都跟著動 */
    let t = 0; while (!has(24, t) && !has(20, t) && !has(28, t)) t++;
    let l = 99, r = 0; for (let y = t; y < t + 11; y++) for (let x = 0; x < W; x++) if (has(x, y)) { l = Math.min(l, x); r = Math.max(r, x); }
    const mid = Math.round((l + r) / 2), DARK = [58, 32, 48];
    const stamp = (x, y, rows, q, q2 = q, flip) => rows.forEach((row, j) => [...row].forEach((c, i) => { const p = { o: DARK, a: tone(q, 1), b: q, c: tone(q, -1), d: q2, e: [255, 255, 255], s: SKIN }[c]; if (p) put(x + (flip ? row.length - 1 - i : i), y + j, p, 'o'); }));
    const crown = (q, to) => { for (let y = t; y < to; y++) { let a = 0, b = W - 1; while (a < W && !has(a, y)) a++; while (b > a && !has(b, y)) b--; for (let x = a; x <= b; x++) if (!has(x, y)) put(x, y, q, 'o'); } for (let y = t; y < to; y++) for (let x = 0; x < W; x++) if (has(x, y)) { const edge = !has(x - 1, y) || !has(x + 1, y) || y === t || !has(x, y - 1); put(x, y, edge ? DARK : tone(q, x < mid - 3 && y < t + 5 ? 1 : x > r - 4 ? -1 : 0), 'o'); } };
    const bar = (y, a, b, q, h = 2) => { for (let j = 0; j < h; j++) for (let x = a; x <= b; x++) put(x, y + j, x === a || x === b ? DARK : tone(q, j ? -1 : 0), 'o'); };
    const C1 = [24, 25];   // 他正面的中線
    const torso = (y, f) => { for (let x = 17; x < 30; x++) { const c = cls(x, y); if (c && c !== 's' && !(dir === 'r' && arm(x, y))) f(x, c); } };
    const flat = (y0, y1) => { if (dir === 'd') for (let y = y0; y <= y1; y++) for (let x = 19; x < 29; x++) if (['i', 'k', 't'].includes(cls(x, y))) put(x, y, cloth(top, x > 26 ? -1 : 0, x, y, true), 't'); };   // 拿掉中間的拉鍊
    const neck = q => { if (dir === 'd') for (let x = 20; x < 29; x++) if (cls(x, 24) && cls(x, 24) !== 's') put(x, 24, tone(q, x % 2 ? -.5 : 0), 'o'); };
    const bowtie = (q, y) => { if (dir === 'd') { for (const x of [22, 23, 26, 27]) { put(x, y, tone(q, x < 24 ? 1 : 0), 'o'); put(x, y + 1, q, 'o'); } for (const x of C1) put(x, y, tone(q, -1), 'o'); } };
    const hairTo = (q, y0, y1, x1 = W, n = 0) => { for (let y = y0; y < y1; y++) for (let x = 0; x < x1; x++) if (cls(x, y) === 'h' || cls(x, y) === 'k' && y > t && has(x - 1, y) && has(x + 1, y)) put(x, y, tone(q, n + (x > 29 ? -1 : (x + y) % 9 === 0 ? -.6 : 0)), 'o'); };
    // 無袖、短袖：胸前還是衣服，只露出兩邊的手
    if (who && dir === 'd' && (S.bare || S.short)) for (let y = 27; y < 34; y++) for (let x = 18; x < 30; x++) if (['s', 'i', 't'].includes(cls(x, y))) { const w = y > 30 && (x < 20 || x > 27); if (!w) put(x, y, tone(y < 29 && S.in && !S.bare ? inn : cls(x, y) === 'i' || S.bare || !S.on.some(o => o[0] === 'bib') ? top : inn, x > 26 ? -1 : x === 23 && y > 29 ? -.7 : 0), 't'); }
    if (who && dir === 'r' && S.bare) for (let y = 27; y < 35; y++) { let e = W - 1; while (e > 0 && !has(e, y)) e--; for (let x = 20; x < e; x++) if (cls(x, y) === 's' && (x < 24 || x > 26 || y < 28)) put(x, y, tone(top, x < 23 ? -.7 : 0), 't'); }
    const ON = {
      sash(q) { let a = 99, b = 0; for (let x = 0; x < W; x++) if (cls(x, 34) === 'p') { a = Math.min(a, x); b = Math.max(b, x); } for (let x = a; x <= b; x++) if (cls(x, 34) === 'p') put(x, 34, tone(q, x > b - 3 ? -1 : 0), 'o'); if (dir === 'u') stamp(20, 32, ['.oo.oo.', 'oabobbo', 'obbcbbo', '.obobo.', '.ob.bo.'], q); },
      belt(q, q2) { ON.sash(q); if (dir === 'd') stamp(22, 33, ['bbbb', 'b..b', 'bbbb'], q2); },
      trim(q) { for (let x = 0; x < W; x++) for (const y of [hem - 2, hem - 1]) if (cls(x, y) === 'p' && cls(x - 1, y) && cls(x + 1, y)) put(x, y, tone(q, x % 3 ? 0 : -.6), 'o'); },
      fade(q) { for (let y = 37; y < hem; y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'p' && cls(x - 1, y) && cls(x + 1, y) && (y > 39 || (x + y) % 2)) put(x, y, tone(q, (x + y * 3) % 11 === 0 ? 3 : x % 4 ? 0 : -.6), 'o'); },
      obi(q, q2) { for (let y = 32; y < 37; y++) for (let x = 0; x < W; x++) if (['p', 't', 'i'].includes(cls(x, y)) && (cls(x, y) === 'p' || y > 33)) put(x, y, tone(q, y === 32 ? 1 : 0), 'o'); if (dir === 'd') { for (let x = 17; x < 31; x++) if (cls(x, 35)) put(x, 35, q2, 'o'); for (let y = 37; y < hem; y++) put(25 + (y > 40), y, tone(low, -1.6), 'o'); } if (dir === 'u') stamp(18, 30, ['.oooo.oooo.', 'oaabboabbbo', 'oabbbdbbbco', 'obbbcobbcco', '.oooodoooo.', '...obdbo...', '...ooooo...'], q, q2); },
      flower(q) { const f = ['.ooo.', 'oabao', 'obdbo', 'oabao', '.ooo.']; stamp(dir === 'r' ? mid - 3 : dir === 'u' ? l + 2 : r - 6, t + 3, f, q, hex('#f7c23f')); },
      moon(q) { stamp(dir === 'r' ? mid - 3 : dir === 'u' ? l + 2 : r - 6, t + 2, ['.oooo.', 'obboo.', 'obo...', 'obo.oo', 'obbobo', '.oooo.'], q); if (dir === 'd') put(l + 5, t + 4, q, 'o'); },
      horns(q) { const h = ['.ooo.', 'obbbo', 'obobo', 'obcoo', '.oo..'], e = ['.ooo', 'obbo', 'obdo', '.oo.']; if (dir === 'r') stamp(mid - 4, t + 4, h, q); else { stamp(l - 1, t + 3, h, q, q, true); stamp(r - 3, t + 3, h, q); } if (dir === 'd') { stamp(l - 2, t + 9, e, top, hex('#f7c6c0')); stamp(r - 1, t + 9, e, top, hex('#f7c6c0'), true); } for (let x = l + 5; x < r - 4; x += 3) put(x, t - 1, DARK, 'o'); },
      bib(q) { if (dir === 'd') { for (const x of [19, 28]) for (let y = 26; y < 30; y++) if (cls(x, y) && cls(x, y) !== 'h') put(x, y, q, 'o'); } if (dir === 'r') for (let y = 28; y < 34; y++) for (let x = 20; x < 24; x++) if (cls(x, y) === 't') put(x, y, q, 'o'); },
      long() { flat(); for (const y of [34, 35, 36]) for (let x = 0; x < W; x++) if (cls(x, y) === 'p' || cls(x, y) === 'k' && cls(x - 1, y) && cls(x + 1, y)) put(x, y, tone(top, y === 36 ? -1.2 : 0), 't'); },
      badge(q) { if (dir === 'd') stamp(22, 29, ['b.b', 'bbb', '.b.'], q); },
      bun(q) {   // 整頭盤起來：長髮收掉，補上耳朵、脖子和被頭髮蓋住的衣服，再放上包頭
        const cut = (y, a, b) => { for (let x = 0; x < W; x++) if ((x < a || x > b) && has(x, y)) { d[at(x, y) + 3] = 0; C[at(x, y) / 4] = null; } };
        const HAIR = [58, 36, 32], INK = [30, 20, 26], NECK = [240, 192, 160], line = (y, a, b) => { cut(y, a, b); put(a, y, INK, 'k'); put(b, y, INK, 'k'); };
        const cover = (y, a, b) => {   // 身體：頭髮和頭髮的陰影換成衣服
          for (let x = a; x <= b; x++) { const c = cls(x, y); if (!c || c === 'h' || c === 'k' || c === 's' && dir === 'd') put(x, y, tone(top, x > b - 3 ? -1 : dir === 'u' && (x === a + 4 || x === b - 4) && y > t + 25 ? -.8 : 0), 't'); }
        };
        for (let y = 34; y < 48; y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'h') put(x, y, INK, 'k');
        // 上衣：站著時兩手在前面交握，走路時一手往外擺、一手彎在前面
        const TOP = dir === 'u' ? ['....obbbbbbbo....', '..ooabbbbbbbcoo..', '.oabbbbbbbbbbbco.', '.oabdbbbbbbbdbco.', 'oabbdbbbbbbbdbbco', 'oabbdbbbbbbbdbbco', 'oabcdbbbbbbbdbcco', '.oocdbbbdbbbdcoo.', '.occbbbbdbbbbcco.']
          : n ? ['....oabbccbbco....', '..ooabbbbbbbbcoo..', '.oaabbhbbhbbbbcco.', 'oaabdbhhhhbbdbbco.', 'oabbdbbhhbbbdbbcco', 'oabdbbbbbbbdbbbcco', 'ossobbbbbbdbbbcco.', '.oo.obbbbsscccoo..', '..occbbbssbbbcco..']
          : ['....oabbccbbco....', '..ooabbbbbbbbcoo..', '.oaabbhbbhbbbbcco.', '.oabbbhhhhbbbbbco.', 'oaabdbbhhbbbbdbcco', 'oaabbdbbbbbbdbbcco', 'oabbbbddssddbbbcco', '.occbbbbssbbbbcco.', '..oocccbbbbcccoo..'];
        const body = (y0, a, b) => {
          const x0 = 15, turn = dir === 'd' && n > 3;
          TOP.forEach((row, j) => { cut(y0 + j, W, -1); [...row].forEach((c, i) => { const p = { o: INK, a: tone(top, turn ? -1 : 1), b: top, c: tone(top, turn ? 1 : -1), d: tone(top, -2), s: SKIN, h: hex('#fff3df') }[c]; if (p) put(x0 + (turn ? row.length - 1 - i : i), y0 + j, p, c === 'o' ? 'k' : c === 's' ? 's' : 't'); }); });
          for (let x = a; x < b; x++) if (cls(x, y0 + 9) !== 'p') put(x, y0 + 9, tone(top, x > b - 3 ? -1 : 0), 't');
          for (const y of [y0 + 9, y0 + 10]) line(y, a, b);
        };
        if (dir === 'd') {
          for (const y of [13, 14, 15]) line(y, 14, 33);
          [[14, 33], [14, 33], [14, 33], [14, 33], [14, 33], [15, 32], [16, 31], [18, 29], [19, 28], [21, 26]].forEach(([a, b], j) => line(16 + j, a, b));
          for (const y of [19, 20]) for (const x of [15, 16, 31, 32]) put(x, y, x === 16 || x === 31 ? NECK : SKIN, 's');
          for (let x = 22; x < 26; x++) put(x, 25, NECK, 's');
          body(26, 16, 31);
          for (const [x, y] of [[17, 22], [17, 23], [18, 24], [30, 22], [30, 23], [29, 24]]) put(x, y, y < 24 ? HAIR : INK, 'h');   // 臉旁兩撮碎髮
        } else if (dir === 'u') {
          [[13, 33], [13, 33], [12, 34], [12, 34], [12, 34], [14, 32], [15, 31], [17, 29], [19, 27], [20, 26]].forEach(([a, b], j) => { const y = 14 + j; for (let x = a; x <= b; x++) put(x, y, tone(HAIR, (x - 23) % 4 === 0 ? -.8 : 0), 'h'); line(y, a, b); });
          for (const y of [16, 17, 18]) for (const x of [13, 33]) put(x, y, y > 17 ? NECK : SKIN, 's');
          for (const y of [22, 23]) for (let x = 21; x < 26; x++) put(x, y, y > 22 ? NECK : SKIN, 's');
          body(24, 15, 31);
        } else {
          [13, 13, 14, 14, 15, 16, 17, 18, 20].forEach((a, j) => { const y = 14 + j; cut(y, a, W); put(a, y, INK, 'k'); });
          for (let y = 20; y < 23; y++) for (let x = 18 + (y > 21 ? 3 : y - 20); x < 24; x++) if (cls(x, y) === 'k') put(x, y, HAIR, 'h');
          for (const y of [22, 23, 24]) { if (y > 22) { cut(y, 21, y > 23 ? 27 : W); put(21, y, INK, 'k'); } for (let x = 22; x < (y > 22 ? 26 : 24); x++) put(x, y, y > 22 && x > 23 ? NECK : SKIN, 's'); }
          for (let y = 25; y < 35; y++) { const a = y < 26 ? 20 : y < 27 ? 19 : 20; cut(y, a, y < 26 ? 28 : W); let b = W - 1; while (!has(b, y)) b--; if (y > 25 && b > 31) b = 30; cover(y, a, b - 1); put(a, y, INK, 'k'); if (y < 26) put(b, y, INK, 'k'); }
        }
        // 包頭綁在側後方：正面和側面藏在頭後面，只露出一部分；有幾根翹出來的髮絲
        const B = dir === 'd' ? ['...o..o.', '..oooo..', '.oabbbo.', 'oabbobbo', 'obbobbco', 'obobbcco', '.obbcco.', '..oooo..'] : ['...o..o...', '..ooooo.o.', '.oaabbbo..', 'oaabbobbo.', 'oabbobbbbo', 'obbobbbbco', 'obobbbbcco', '.obbbbcco.', '..occcco..', '...oooo...'], q3 = [96, 62, 52];
        const bx = dir === 'd' ? r - 6 : dir === 'u' ? l - 1 : l - 4, by = dir === 'u' ? t - 4 : t - 3, mir = dir !== 'd';
        B.forEach((row, j) => [...row].forEach((c, n) => { const x = bx + (mir ? 9 - n : n), y = by + j, p = { o: DARK, a: tone(q3, 1), b: q3, c: tone(q3, -1) }[c]; if (p && (dir === 'u' || !has(x, y))) put(x, y, p, 'o'); }));
        const tie = dir === 'd' ? [[r - 7, t], [r - 6, t + 1], [r - 5, t + 1], [r - 4, t + 2], [r - 3, t + 3]] : dir === 'u' ? [[l + 8, t + 3], [l + 8, t + 4], [l + 7, t + 5], [l + 6, t + 6], [l + 5, t + 6]] : [[l + 5, t], [l + 4, t + 1], [l + 3, t + 2], [l + 2, t + 3], [l + 1, t + 4]];
        for (const [x, y] of tie) { put(x, y, q, 'o'); put(x + (dir === 'd' ? -1 : 1), y, tone(q, -1), 'o'); }
      },
      beret(q) { stamp(dir === 'd' ? mid - 9 : mid - 10, t - 3, ['.........oo.........', '......ooooooo.......', '...oooaaabbbbooo....', '..oaaaaabbbbbbbboo..', '.oaaaabbbbbbbbbbbbo.', '.oabbbbbbbbbbbbbbcco', '.oddddbbbbbbbbbbbcco', '..oooodddddbbbbbccco', '......ooooodddddccco', '...........oooooooo.'], q, tone(q, -2), dir !== 'd'); },   // 斜戴：往她的左邊垂下來
      cape(q) {   // 小紅帽：帽子連到披肩
        for (let y = t; y < 26; y++) for (let x = 0; x < W; x++) if (has(x, y)) { const face = dir === 'd' ? y > t + 5 && x > l + 2 && x < r - 2 : dir === 'r' ? y > t + 5 && x > mid - 2 : false; if (face) continue; const edge = !has(x - 1, y) || !has(x + 1, y) || y === t || !has(x, y - 1); put(x, y, edge ? DARK : tone(q, x < l + 5 && y < t + 9 ? .7 : x > r - 4 ? -1 : 0), 'o'); }
        if (dir === 'd') { for (let y = 26; y < 34; y++) for (let x = 0; x < W; x++) if (has(x, y) && (x < 19 - (y > 29) || x > 28 + (y > 29)) && has(x - 1, y) && has(x + 1, y)) put(x, y, tone(q, x > 30 ? -1 : 0), 'o'); stamp(21, 26, ['oo..oo', 'obbbbo', 'oo..oo'], tone(q, 1)); }
        else hairTo(q, 26, 40, dir === 'r' ? 22 : W);
        if (dir === 'u') for (let y = 26; y < 34; y++) for (let x = 1; x < W - 1; x++) if (cls(x, y) === 't') put(x, y, q, 'o');
      },
      buttons(q) { flat(); if (dir === 'd') { for (const x of [21, 26]) for (let y = 35; y < hem - 1; y += 2) put(x, y, q, 'o'); for (let y = 34; y < hem; y++) put(24, y, tone(low, -1.6), 'o'); for (const x of [20, 21, 26, 27]) put(x, 27, tone(top, -1.4), 'o'); } },
      sailor(q, q2) { if (dir === 'd') { for (let y = 26; y < 30; y++) for (const i of [0, 1, 2]) { const a = 17 + (y - 26) + i, b = 30 - (y - 26) - i; for (const x of [a, b]) if (cls(x, y) && cls(x, y) !== 'h') put(x, y, i === 1 ? tone(q, 2.4) : q, 'o'); } stamp(21, 29, ['bb.bb', '.bcb.', 'bb.bb'], q2); } if (dir === 'r') for (let y = 25; y < 28; y++) for (let x = 21; x < 30; x++) if (cls(x, y) === 't') put(x, y, y === 26 ? tone(q, 2.4) : q, 'o'); for (let x = 0; x < W; x++) if (cls(x, hem - 2) === 'p' && cls(x - 1, hem - 2) && cls(x + 1, hem - 2)) put(x, hem - 2, [255, 255, 255], 'o'); },
      pearl(q) { if (dir === 'd') { for (let x = 20; x < 28; x++) if (cls(x, 27) && x % 2) put(x, 27 + (x > 21 && x < 26), q, 'o'); } },
      cup(q) { const p = ['...d.', '...d.', 'ooooo', 'obebo', 'obebo', 'obebo', '.ooo.']; if (dir !== 'u') stamp(dir === 'd' ? 27 : 27, 26, p, q, [255, 255, 255]); },
      tee(q) { flat(24, 33); neck(q || tone(top, -1)); if (dir !== 'r') for (let x = 18; x < 29; x++) if (cls(x, 33) === 't') put(x, 33, tone(q || top, -.7), 't'); },
      vest(q, q2) {   // 白襯衫外面加背心、領結
        flat(24, 33); if (dir === 'd') { for (let y = 24; y < 29; y++) for (let x = 24 - ((29 - y) >> 1); x <= 25 + ((29 - y) >> 1); x++) put(x, y, q, 'i'); for (const y of [29, 31]) put(24, y, hex('#f7dc6a'), 'o'); }
        bowtie(q2, 24);
      },
      tux(q, q2, q3) {   // 西裝：V 領白襯衫、翻領、領結
        flat(24, 33); if (dir === 'd') {
          for (let y = 24; y < 31; y++) { const w = Math.round((30 - y) / 2); for (let x = 24 - w; x <= 25 + w; x++) put(x, y, tone(q, x < 24 ? 0 : -.3), 'i'); for (const i of [0, 1]) { if (y > 28 && i) continue; put(23 - w - i, y, tone(q3, i ? 0 : 1), 'o'); put(26 + w + i, y, tone(q3, i ? -1 : 0), 'o'); } }
          for (let y = 31; y < 34; y++) put(24, y, tone(q3, -1), 'o'); put(26, 32, tone(q3, 2), 'o');
        }
        if (dir === 'r') for (let y = 24; y < 30; y++) torso(y, (x, c) => { if (x > 25 && c === 't') put(x, y, tone(q3, 0), 'o'); });
        if (dir === 'u') for (let y = 30; y < 34; y++) put(24, y, tone(top, -2), 'o');
        bowtie(q2, 24);
      },
      rose(q) { if (dir === 'd') { stamp(28, 27, ['bb', 'bc'], q); put(28, 29, hex('#5f9f62'), 'o'); } },
      varsity(q, q2) {   // 棒球外套：下襬條紋、胸前字母
        if (dir === 'd') { stamp(19, 27, ['b.b', 'bbb', 'b.b'], q2); for (let y = 24; y < 33; y++) for (const x of C1) if (cls(x, y) === 't') put(x, y, tone(q, x - 24 ? -.5 : 0), 'i'); }
        if (dir === 'u') stamp(22, 26, ['b...b', 'bb.bb', '.bbb.', '..b..'], q2);
        for (const y of [32, 34]) torso(y, (x, c) => { if (c === 't') put(x, y, tone(q, -.3), 'o'); });
      },
      hoodie(q) {   // 帽 T：帽繩、口袋
        flat(24, 33); if (dir === 'd') { for (let x = 19; x < 30; x++) if (cls(x, 24) && cls(x, 24) !== 's') put(x, 24, tone(top, -1), 'o'); for (const x of [23, 26]) for (let y = 25; y < 29; y++) put(x, y, y === 28 ? tone(q, -1) : q, 'o'); for (let y = 30; y < 34; y++) { const a = 21 - (y > 31), b = 28 + (y > 31); for (let x = a; x <= b; x++) if (y === 30 || x === a || x === b) put(x, y, tone(top, -1.3), 'o'); } }
        if (dir === 'u') for (let y = 23; y < 28; y++) { const w = 5 - (y > 25 ? (y - 25) * 2 : 0); for (let x = 24 - w; x <= 24 + w; x++) put(x, y, Math.abs(x - 24) === w || y === 27 ? tone(top, -2) : tone(top, .5), 'o'); }
        if (dir === 'r') stamp(16, 23, ['.oo..', 'oabo.', 'obbco', '.occo', '..oo.'], top);
      },
      overall(q) {   // 吊帶褲
        flat(24, 33); const B = (x, y, n = 0) => put(x, y, tone(low, n), 'p');
        if (dir === 'd') { for (let y = 24; y < 28; y++) for (const x of [19, 20, 28, 29]) B(x, y, x % 2 ? 0 : 1); for (let y = 28; y < 35; y++) for (let x = 19; x < 30; x++) B(x, y, y === 28 ? 1 : x === 19 || x === 29 ? -1 : 0); put(20, 28, q, 'o'); put(28, 28, q, 'o'); for (let x = 22; x < 27; x++) { B(x, 30, -1.4); B(x, 32, x === 22 || x === 26 ? -1.4 : 0); } B(22, 31, -1.4); B(26, 31, -1.4); }
        if (dir === 'u') { for (let y = 24; y < 31; y++) { const i = Math.round((y - 24) / 2); for (const x of [19 + i, 20 + i, 29 - i, 28 - i]) B(x, y, 0); } for (let y = 31; y < 35; y++) for (let x = 18; x < 30; x++) if (cls(x, y) !== 's') B(x, y, y === 31 ? 1 : 0); }
        if (dir === 'r') for (let y = 28; y < 36; y++) torso(y, (x, c) => { if (c === 't' || c === 'i') B(x, y, y === 28 ? 1 : 0); });
      },
      onesie(q, q2) {   // 連身動物裝：帽子、耳朵、肚子、尾巴
        flat(24, 34); const hoodTo = who ? 26 : 24, bang = t + (who ? 8 : 7);
        for (let y = t; y < hoodTo; y++) for (let x = 0; x < W; x++) if (has(x, y)) {
          const in1 = dir === 'd' ? y >= bang && x > l + 2 && x < r - 2 : dir === 'r' ? y >= bang && x > mid - 2 : false; if (in1) continue;
          const edge = !has(x - 1, y) || !has(x + 1, y) || y === t || !has(x, y - 1), mark = pat === 'tiger' && dir !== 'r' && y < t + 5 && y > t && (x === mid || Math.abs(x - mid) === 4 && y > t + 1);
          put(x, y, edge ? DARK : mark ? q2 : tone(top, x < l + 4 ? .6 : x > r - 4 ? -1 : 0), 'o');
        }
        if (who && dir !== 'd') for (let y = hoodTo; y < 40; y++) for (let x = 0; x < (dir === 'r' ? 21 : W); x++) if (cls(x, y) === 'h' || cls(x, y) === 'k' && cls(x - 1, y) && cls(x + 1, y)) put(x, y, cloth(top, x > 28 ? -1 : 0, x, y, true), 'o');
        if (pat !== 'wool') ON.ears(top, q);
        if (dir === 'd') for (let y = who ? 27 : 26; y < (who ? 34 : 38); y++) { const w = who ? [3, 3, 3, 3, 2, 1, 0][y - 27] : y < 28 || y > 35 ? 2 : 3; for (let x = 24 - w; x <= 25 + w; x++) if ((who ? cls(x, y) !== 'h' : cls(x, y) !== 's') && has(x, y)) put(x, y, tone(q, x > 26 ? -.6 : 0), 'o'); }
        if (pat === 'tiger' && dir !== 'd') for (let y = 37; y < 43; y += 3) for (let x = 0; x < W; x++) if (cls(x, y) === 'p' && x % 4 < 2) put(x, y, q2, 'o');
        const tail = pat === 'wool' ? ['.ooo.', 'oaabo', 'oabbo', 'obbco', '.ooo.'] : pat === 'tiger' ? ['.oo....', 'oddo...', 'obbo...', '.oddo..', '.obbooo', '..obbbb', '...oooo'] : ['..ooo..', '.obbbo.', 'obddbo.', 'obdobbo', 'obbobbb', '.obbbbb', '..ooooo'];
        if (dir === 'r') stamp(who ? 15 : 12, 29 + (who ? 3 : 0), tail, top, q2); if (dir === 'u') stamp(21, who ? 33 : 30, tail, top, q2);
      },
      coat() {   // 長大衣：翻領、中線、釦子
        if (dir === 'd') { for (let y = 24; y < 29; y++) { const w = 28 - y >> 1; put(22 - w + 1, y, tone(top, -1.5), 'o'); put(27 + w - 1, y, tone(top, -1.5), 'o'); } for (let y = 29; y < hem; y++) { put(24, y, tone(top, -1.8), 'o'); if (y % 4 === 1) { put(22, y, hex('#5c3a2a'), 'o'); put(27, y, hex('#5c3a2a'), 'o'); } } for (const a of [18, 28]) for (let x = a; x < a + 3; x++) if (cls(x, 35)) put(x, 35, tone(top, -1.5), 'o'); }
        if (dir === 'u') { for (let x = 18; x < 30; x++) if (cls(x, 32) !== 's') put(x, 32, tone(top, -1.6), 'o'); for (let y = 36; y < hem; y++) put(24, y, tone(top, -1.8), 'o'); }
      },
      collar(q) { flat(24, 33); if (dir === 'd') { for (const x of [21, 22, 23, 26, 27, 28]) put(x, 24, q, 'o'); for (const x of [22, 23, 26, 27]) put(x, 25, tone(q, -.5), 'o'); for (const y of [28, 30]) for (let x = 18; x < 30; x++) if (cls(x, y) === 't') put(x, y, q, 't'); } if (dir === 'u') for (const y of [28, 30]) torso(y, (x, c) => { if (c === 't') put(x, y, q, 't'); }); if (dir === 'r') for (const y of [28, 30]) for (let x = 14; x < 32; x++) if (cls(x, y) === 't') put(x, y, q, 't'); },
      stripe(q) { for (let y = 36; y < 43; y++) { if (dir === 'r') { let a = 0; while (a < W && !has(a, y)) a++; if (cls(a + 4, y) === 'p') put(a + 4, y, q, 'p'); } else { let a = 0, b = W - 1; while (a < W && !has(a, y)) a++; while (b > 0 && !has(b, y)) b--; for (const x of [a + 1, b - 1]) if (cls(x, y) === 'p') put(x, y, q, 'p'); } } },
      knit(q, q2) {   // 聖誕毛衣：雪花邊、中間一棵樹
        for (let x = 8; x < 40; x++) for (const y of [25, 33]) if (cls(x, y) === 't' && x % 2) put(x, y, q, 't');
        if (dir === 'd') stamp(21, 26, ['...d...', '..bbb..', '...b...', '..bbb..', '.bbbbb.', '...c...'], q2, hex('#f7dc6a')); else for (let x = 8; x < 40; x++) for (const y of [28, 30]) if (cls(x, y) === 't' && (x + y) % 3 === 0) put(x, y, q, 't');
      },
      pack(q) {   // 後背包
        if (dir === 'd') for (let y = 25; y < 32; y++) for (const x of [18, 19, 29, 30]) if (cls(x, y) && cls(x, y) !== 's') put(x, y, tone(q, x % 2 ? -1 : 0), 'o');
        if (dir === 'u') stamp(17, 23, ['.ooooooooooooo.', 'oaaaaaaaaaaaabo', 'oabbbbbbbbbbbco', 'obbbbbbbbbbbbco', 'oooooooooooooo.', 'obbbbbbdbbbbbco', 'obbbbbbdbbbbbco', 'obbooooooooobco', 'obbobbbbbbbobco', 'obbooooooooobco', '.ooooooooooooo.'], q, hex('#f7dc6a'));
        if (dir === 'r') { stamp(10, 23, ['..ooooooo', '.oaabbbbo', 'oabbbbbco', 'oooooooco', 'obbbdbbco', 'obbbbbbco', 'oboooobco', 'obobbobco', '.obbbbbco', '..ooooooo'], q, hex('#f7dc6a')); for (let y = 24; y < 30; y++) if (cls(25, y)) put(25, y, tone(q, -1), 'o'); }
      },
      popcorn(q) { const p = ['.eeyee.', 'eyeeeye', 'oebebeo', 'oebebeo', '.oebeo.', '.ooooo.'].map(z => z.replace(/y/g, 'd')); if (dir === 'd') stamp(26, 28, p, q, hex('#ffe08a')); if (dir === 'r') stamp(25, 28, p, q, hex('#ffe08a')); },
      cone(q, q2) { const c = ['.....d.....', '....ddd....', '....obo....', '...obbbo...', '...odbbo...', '..obbdbbo..', '..obbbbdo..', '.odbbbbbbo.', '.obbbdbbbo.', '.ooooooooo.']; stamp(mid - 5, t - 8, c, q, q2); },
      cap(q, q2) {   // 棒球帽
        crown(q, t + 6); if (dir === 'd') { bar(t + 6, l + 1, r - 1, tone(q, -1), 2); for (let x = l + 2; x < r - 1; x++) put(x, t + 8, DARK, 'o'); stamp(mid - 1, t + 2, ['bbb', 'b.b', 'bbb'], q2); }
        if (dir === 'r') { for (let x = mid; x <= r + 5; x++) { put(x, t + 6, x === r + 5 ? DARK : tone(q, -1), 'o'); put(x, t + 7, DARK, 'o'); } } if (dir === 'u') bar(t + 6, l + 1, r - 1, q2, 1);
      },
      phones(q) {   // 耳機、毛耳罩
        for (let x = l + 2; x <= r - 2; x++) if (dir !== 'r') { const y = t - 1 + Math.round((x - mid) ** 2 / 26); put(x, y, tone(q, x > mid ? -1 : 0), 'o'); put(x, y + 1, tone(q, -1.6), 'o'); }
        const cup = ['.oo.', 'oabo', 'obbo', 'obco', 'obco', '.oo.']; if (dir === 'r') { for (let y = t; y < 15; y++) { put(mid - 1, y, tone(q, 0), 'o'); put(mid, y, tone(q, -1.2), 'o'); } stamp(mid - 3, 15, cup, q); } else { stamp(l - 2, 15, cup, q); stamp(r - 1, 15, cup, q, q, true); }
      },
      tie(q) { if (dir === 'd') { const x = 24; for (let y = 25; y < 32; y++) for (const i of [0, 1]) if (y !== 26 || !i) put(x + i, y, tone(q, i || y === 26 ? -1 : 0), 'o'); } },
      apron(q) { if (dir === 'u') return; const a = dir === 'd' ? 19 : 26, b = dir === 'd' ? 28 : 31; for (let y = 34; y < hem - 1; y++) for (let x = a; x <= b; x++) if (cls(x, y) === 'p') put(x, y, tone(q, y === hem - 2 || x === a && dir === 'd' ? -1 : 0), 'o'); },
      bag(q) { if (dir === 'd') stamp(29, 33, ['oooooo', 'oabbbo', 'obddbo', 'obbbco', 'oooooo'], q, hex('#ffe3a0')); if (dir === 'r') stamp(21, 33, ['oooooo', 'oabbbo', 'obddbo', 'obbbco', 'oooooo'], q, hex('#ffe3a0')); if (dir === 'u') stamp(13, 33, ['oooooo', 'oabbbo', 'obbbbo', 'obbbco', 'oooooo'], q); },
      sun(q) { if (dir === 'd') stamp(27, 27, ['.b.', 'beb', '.b.'], q); },
      bows(q) { const b = ['.oo.oo.', 'oabobbo', 'obbcbbo', 'obcobco', '.oo.oo.']; if (dir === 'r') stamp(l + 5, t, b, q); else { stamp(l, t, b, q); stamp(r - 6, t, b, q, q, true); } },
      ears(q, q2) { const e = ['..oo...', '.obbo..', '.obdbo.', 'obddbo.', 'obddbbo']; if (dir === 'r') stamp(l + 6, t - 3, e, q, q2); else { stamp(l + 1, t - 2, e, q, dir === 'u' ? tone(q, -1) : q2); stamp(r - 7, t - 2, e, q, dir === 'u' ? tone(q, -1) : q2, true); } },
      beanie(q) { crown(q, t + 8); bar(t + 7, l, r, tone(q, 1), 3); stamp(mid - 2, t - 4, ['.ooo.', 'oaabo', 'oabbo', 'obbco', '.ooo.'], tone(q, 1)); },
      brim(q, q2) { crown(q, t + 6); bar(t + 5, l + 1, r - 1, q2, 2); for (let x = l - 3; x <= r + 3; x++) { const e = x < l || x > r; for (let y = 0; y < 4; y++) { const edge = y === 0 && e || y === 3 || x === l - 3 || x === r + 3; if (y === 0 && !e) continue; put(x, t + 6 + y, edge ? DARK : tone(q, y === 1 ? 1 : -1), 'o'); } } },
      band(q) { for (let y = t; y < t + (dir === 'r' ? 10 : 14); y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'h' || cls(x, y) === 'k' && y > t) { const v = dir === 'r' ? Math.abs(x - mid + 1) < 2 : Math.abs(y - (t + 4 + Math.round((x - mid) ** 2 / 22))) < 1; if (v) put(x, y, tone(q, dir === 'r' && x > mid - 1 ? -1 : 0), 'o'); } if (dir !== 'u') stamp(dir === 'r' ? mid - 4 : r - 8, t + 1, ['.oo.oo.', 'oabobbo', 'obbcbbo', '.oo.oo.'], q); },
      tiara(q, q2) { stamp(mid - 5, t - 2, ['o....o....o', 'oo..obo..oo', 'obooabaoobo', 'obabbdbbabo', 'ooooooooooo'], q, q2); },
      scarf(q) {
        const y0 = who ? dir === 'd' ? 26 : 24 : dir === 'u' ? 21 : 23, [a, b] = dir === 'r' ? who ? [22, 29] : [19, 28] : who ? [18, 29] : [17, 31];
        for (let y = y0; y < y0 + 3; y++) for (let x = a; x <= b; x++) if (has(x, y) && !(who && dir === 'u') && !(who && cls(x, y) === 'h')) put(x, y, x === a || x === b ? DARK : tone(q, y === y0 ? 1 : y === y0 + 2 ? -1 : 0), 'o');
        if (dir === 'd') for (let y = y0 + 3; y < y0 + 8; y++) for (let x = 27; x < 30; x++) put(x, y, y === y0 + 7 ? tone(q, 2) : tone(q, x === 29 ? -1 : 0), 'o');
      },
      santa(q, q2 = [255, 252, 246]) {
        crown(q, t + 7); const s = dir === 'u' ? -1 : 1;
        for (let j = 1; j < 8; j++) { const w = 8 - j, c = mid + s * Math.round(j * j / 7); for (let x = c - w; x <= c + w; x++) put(x, t + 1 - j, x === c - w || x === c + w || j === 7 ? DARK : tone(q, x < c - w / 2 ? 1 : x > c + w / 2 ? -1 : 0), 'o'); }
        const px = mid + s * 9; stamp(px - 2, t - 6, ['.ooo.', 'oeeeo', 'oeeeo', 'oeedo', '.ooo.'], q, [214, 208, 224]);
        bar(t + 6, l - 1, r + 1, q2, 3);
      },
    };
    for (const [n, ...q] of S.on || []) ON[n](...q.map(hex));
    if (pose === 'mic') stamp(who ? 27 : 26, who ? 23 : 22, ['.oooo.', 'oeebco', 'oebbco', 'obbcco', '.oooo.', '..osso', '..osso', '...oo.'], hex('#b9b4c8'));
    if (pose > 0) {   // 鞠躬：頭往下蓋住身體，瀏海再往下遮住臉
      const neck = who ? 26 : 24, s = [0, 1, 2, 4, 5, 6][pose], f = [0, 0, 1, 3, 5, 6][pose], src = d.slice(), row = (y, dy, a, b, only) => { for (let x = a; x <= b; x++) { const n = at(x, y); if (src[n + 3] && (!only || 'hk'.includes(C[n / 4]))) { const m = at(x, y + dy); for (let j = 0; j < 4; j++) d[m + j] = src[n + j]; } } };
      d.fill(0, 0, at(0, neck)); for (let y = -UP; y < neck; y++) row(y, s, 0, W - 1); for (let y = t + 3; y < t + 13; y++) row(y, s + f, l + 2, r - 2, true);
    }
    return g;
  }
  const css = q => `rgb(${q})`;
  const TINT = [{ skin: css(SKIN), sleeve: 'rgb(54,54,64)', thigh: 'rgb(76,78,90)', shin: 'rgb(52,54,64)', shoe: 'rgb(30,20,26)' }, { skin: css(SKIN), sleeve: 'rgb(251,234,219)', thigh: 'rgb(192,188,188)', shin: 'rgb(164,162,166)', shoe: 'rgb(255,250,244)' }];
  function tint(who, suit) {   // 抱抱的手、坐著的腿要用的顏色
    const S = SUIT[suit]?.[who]; if (!S) return TINT[who]; const low = hex(S.low);
    return { skin: css(SKIN), sleeve: css(S.short || S.bare ? SKIN : hex(S.sleeve || S.top)), thigh: css(low), shin: css(S.sock ? hex(S.sock) : S.skirt || S.shorts ? SKIN : tone(low, -1)), shoe: css(hex(S.shoe)) };
  }
  /* 第一次用到才做，七格排成一條，做好就留著 */
  const made = new Map();
  function strip(suit, who, dir, pose) {
    const id = [suit, who, dir, pose || ''].join(); let s = made.get(id); if (s) return s;
    s = Object.assign(document.createElement('canvas'), { width: W * (pose ? 1 : 7), height: H }); const x = s.getContext('2d');
    for (let n = 0; n < (pose ? 1 : 7); n++) x.putImageData(make(suit, who, dir, n, pose), n * W, 0);
    made.set(id, s); return s;
  }
  /* 腳底中心畫在 (x, y)。from、to：只畫圖的第幾列到第幾列（預設到腳底） */
  function draw(c, suit, who, dir, n, x, y, { pose, flip, smooth = false, from = -UP, to = FOOT[who][dir] } = {}) {
    if (!sheet.ready) return; const s = strip(suit, who, dir, pose), h = to - from;
    c.imageSmoothingEnabled = smooth; if (flip) { c.save(); c.translate(x * 2, 0); c.scale(-1, 1); }
    c.drawImage(s, n * W, from + UP, W, h, x - 18, y - (FOOT[who][dir] - from) * .75, 36, h * .75);
    if (flip) c.restore(); c.imageSmoothingEnabled = false;
  }
  const step = t => 1 + Math.floor(t * 10) % 6;   // 走路第幾格
  sheet.onload = () => { sheet.ready = true; }; sheet.src = 'people.png?v=57';
  return { draw, strip, tint, step, FOOT, UP, get loading() { return !sheet.ready; }, names: ['daily', ...Object.keys(SUIT)] };
})();
