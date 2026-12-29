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

  /* top 上衣、low 褲子或裙子、shoe 鞋、in 內搭、skirt 裙長（到第幾列）、pat 花樣、on 配件 */
  const SUIT = {
    party: [{ top: '#4f74c4', low: '#e9e6f2', shoe: '#34477e', in: '#ffffff', on: [['tie', '#ec7a62']] }, { top: '#f6a9bd', low: '#f6a9bd', shoe: '#e0607e', skirt: 40, on: [['apron', '#fffdf6'], ['bows', '#e2465a']] }],
    street: [{ top: '#7f9f52', low: '#c0a071', shoe: '#6b4a34', in: '#f4ecd4' }, { top: '#f2b640', low: '#94603a', shoe: '#6b4230', in: '#fff6e0', skirt: 40, on: [['bag', '#c9704a']] }],
    dusk: [{ top: '#d6434f', low: '#3f4156', shoe: '#2b2430', in: '#f6e3d8', pat: 'check' }, { top: '#c9b4f2', low: '#8d59b6', shoe: '#6a4390', in: '#f4eeff', skirt: 40 }],
    sakura: [{ top: '#f6b3c4', low: '#66789c', shoe: '#f2f0f4', in: '#ffffff' }, { top: '#f58ea6', low: '#f9b7c6', shoe: '#e0607e', in: '#ffffff', skirt: 40, pat: 'dots', on: [['bows', '#fff4f8']] }],
    sunmoon: [{ top: '#f7c23f', low: '#efecf4', shoe: '#e08a2c', in: '#fff4cf', on: [['sun', '#fff1a8']] }, { top: '#3b558f', low: '#2d4377', shoe: '#22305a', in: '#dfe7ff', skirt: 40, pat: 'dots', on: [['bows', '#f7c23f']] }],
    zodiac: [{ top: '#ef9638', low: '#7c4c34', shoe: '#4f2f26', in: '#fff0d8', pat: 'tiger', on: [['ears', '#ef9638', '#4a2c26']] }, { top: '#f7ecd6', low: '#eadcc0', shoe: '#b98d6a', in: '#ffffff', skirt: 40, on: [['beanie', '#fbf4e4']] }],
    sing: [{ top: '#7440a8', low: '#3c2f58', shoe: '#231b36', in: '#f7dc6a', on: [['tie', '#f7dc6a']] }, { top: '#c7a8ee', low: '#b48ce4', shoe: '#8d59b6', skirt: 41, on: [['apron', '#fdfaff'], ['bows', '#f7c23f']] }],
    travel: [{ top: '#3aa796', low: '#c8ab80', shoe: '#7a5338', in: '#f4ecd4', on: [['brim', '#b79568', '#7d5c3c']] }, { top: '#a9694a', low: '#a9694a', shoe: '#6f4130', in: '#fffaf0', skirt: 40, on: [['apron', '#fffaf0']] }],
    sea: [{ top: '#bfe3f7', low: '#c8ab80', shoe: '#8b5f42', in: '#ffffff', open: true }, { top: '#8fd0f2', low: '#74bfe8', shoe: '#ffffff', in: '#ffffff', skirt: 40, pat: 'hem', on: [['brim', '#f3e0b0', '#e06a58']] }],
    home: [{ top: '#7f8fa8', low: '#4a4a60', shoe: '#e9e2d6', in: '#f0f0f4' }, { top: '#fff3df', low: '#bba8ea', shoe: '#f7b6b0', in: '#f7d9cf', skirt: 40 }],
    forest: [{ top: '#6f8f4a', low: '#7a5338', shoe: '#4f3426', in: '#ffffff', open: true }, { top: '#9ab567', low: '#8b5f42', shoe: '#5c3a2a', in: '#f7f0dc', skirt: 40, on: [['band', '#e23b3b']] }],
    rain: [{ top: '#f3b92e', low: '#f3b92e', shoe: '#3f6fae', in: '#fff0b0', coat: 37, on: [['brim', '#f3b92e', '#d9942a']] }, { top: '#f7c84a', low: '#f7c84a', shoe: '#e2465a', in: '#fff0b0', skirt: 38, on: [['brim', '#f7c84a', '#e2465a']] }],
    apart: [{ top: '#3f62ac', low: '#c0a071', shoe: '#4a3a3a', in: '#e8edff' }, { top: '#4a6cb8', low: '#f3f1f8', shoe: '#8a8aa6', in: '#e8edff', skirt: 40 }],
    pajama: [{ top: '#8ecbf0', low: '#8ecbf0', shoe: '#f6f2ea', in: '#f7dc6a', pat: 'stripe' }, { top: '#f9b2c2', low: '#f9b2c2', shoe: '#fff6f0', in: '#ffffff', pat: 'stripe' }],
    shiba: [{ top: '#e88f45', low: '#fbeedd', shoe: '#c8703a', in: '#fff4e4', on: [['ears', '#d98a4a', '#fbeedd']] }, { top: '#fbeedd', low: '#e88f45', shoe: '#c8703a', in: '#ffffff', skirt: 40, on: [['apron', '#fffaf2'], ['ears', '#d98a4a', '#fbeedd']] }],
    winter: [{ top: '#cdb083', low: '#6b5a58', shoe: '#5c3a2a', in: '#f7e6c4', on: [['scarf', '#d6434f']] }, { top: '#f3e4c8', low: '#d8c19a', shoe: '#8b5f42', in: '#ffffff', skirt: 40, on: [['scarf', '#d6434f'], ['beanie', '#d6434f']] }],
    hundred: [{ top: '#f1eef6', low: '#e2deec', shoe: '#c9c2da', in: '#ffffff', on: [['tie', '#f08aa0']] }, { top: '#ffffff', low: '#f8f5fd', shoe: '#e6e0f0', in: '#ffffff', skirt: 42, on: [['tiara', '#f7c23f', '#ec5a6a']] }],
    film: [{ top: '#343a5c', low: '#2f3350', shoe: '#1f1c2c', in: '#ffffff', on: [['tie', '#d6434f']] }, { top: '#c83449', low: '#b52a40', shoe: '#7c1c2e', in: '#ffd9d9', skirt: 40, on: [['bows', '#3a4166']] }],
    xmas: [{ top: '#c93a40', low: '#6a6670', shoe: '#4a3430', in: '#ffffff', pat: 'knit', on: [['santa', '#d03a40']] }, { top: '#2f9160', low: '#5b86c8', shoe: '#8b4a3a', in: '#ffffff', skirt: 40, pat: 'knit', on: [['santa', '#d03a40']] }],
  };

  const sheet = new Image(), ROW = { d: 0, u: 1, r: 2 }, FOOT = [{ d: 46, u: 46, r: 46 }, { d: 46, u: 44, r: 45 }];   // FOOT：腳底在第幾列
  const work = Object.assign(document.createElement('canvas'), { width: W, height: H }), k = work.getContext('2d', { willReadFrequently: true });
  function make(suit, who, dir, n, pose) {   // dir：d 正面、u 背面、r 側面；n：0 站著、1–6 走路；pose：mic 拿麥克風、1–5 鞠躬
    k.clearRect(0, 0, W, H); k.drawImage(sheet, n * W, (who * 3 + ROW[dir]) * 48, W, 48, 0, UP, W, 48);
    const S = SUIT[suit]?.[who] || (pose ? {} : null), g = k.getImageData(0, 0, W, H); if (!S) return g;
    const d = g.data, at = (x, y) => ((y + UP) * W + x) * 4, C = new Array(W * H), ref = REF[who], pat = S.pat;
    const has = (x, y) => x >= 0 && x < W && y >= -UP && y < 48 && d[at(x, y) + 3] > 127, cls = (x, y) => has(x, y) ? C[at(x, y) / 4] : null;
    const put = (x, y, q, name) => { if (x < 0 || x >= W || y < -UP || y > 47) return; const n = at(x, y); d[n] = q[0]; d[n + 1] = q[1]; d[n + 2] = q[2]; d[n + 3] = 255; C[n / 4] = name; };
    const plain = !S.top, top = hex(S.top || '#363640'), low = hex(S.low || '#4c4e5a'), shoe = hex(S.shoe || '#1e141a'), inn = hex(S.in || '#ffffff');
    const cloth = (q, n, x, y, up) => {
      if (pat === 'stripe' && x % 3 === 0) return tone(q, n + 1);
      if (pat === 'check' && up && (x % 4 === 0 || y % 4 === 0)) return tone(q, n - 1);
      if (pat === 'tiger' && up && (y % 3 === 0 && (x + y) % 5 < 2)) return hex('#5a3428');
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
      if (c === 't') put(x, y, cloth(top, a, x, y, true), 't'); else if (c === 'p') put(x, y, cloth(low, a, x, y), 'p'); else if (c === 'i' && y > 22) put(x, y, tone(inn, a < 0 ? -.5 : 0), 'i'); else if (c === 'f') put(x, y, tone(shoe, a), 'f');
    }
    // 他的鞋：每一欄最下面兩格
    if (!who && !plain) for (let x = 0; x < W; x++) { let y = 47; while (y > 38 && !has(x, y)) y--; if (y > 40) for (let j = 1; j < 3; j++) if (cls(x, y - j) === 'p') put(x, y - j, tone(shoe, j > 1 ? 1 : 0), 'f'); }
    if (S.open && dir === 'd') for (let y = 25; y < 34; y++) for (let x = 22; x < 27; x++) if (cls(x, y) === 't' || cls(x, y) === 'k') put(x, y, tone(inn, x === 22 || x === 26 ? -1 : 0), 'i');
    // 衣服中間的黑線換成深一點的布色，才不會太重
    if (!plain) for (let y = 24; y < 47; y++) for (let x = 1; x < W - 1; x++) if (cls(x, y) === 'k' && has(x - 1, y) && has(x + 1, y) && has(x, y - 1) && has(x, y + 1)) { const q = [cls(x - 1, y), cls(x + 1, y), cls(x, y - 1), cls(x, y + 1)]; if (q.includes('h') || q.includes('s')) continue; put(x, y, tone(q.includes('t') && y < 35 ? top : low, -2), 'k'); }
    // 裙子（雨衣也是）：照每一列腳張開的寬度往外撐
    const hem = S.skirt || S.coat;
    if (hem) {
      const q = S.coat ? top : low, y0 = who ? 33 : 34; let l = 99, r = 0;
      for (let y = y0 + 1; y <= hem; y++) {
        for (let x = 0; x < W; x++) if (['p', 'k', 'f'].includes(cls(x, y))) { l = Math.min(l, x); r = Math.max(r, x); }
        if (l > r) break; if ((y - y0) % 3 === 0 && S.skirt) { l--; r++; }
        for (let x = l; x <= r; x++) {
          if (['h', 's', 't'].includes(cls(x, y))) continue;
          const edge = x === l || x === r, fold = (x - l) % 4 === 0 || x > r - 3;
          put(x, y, edge ? [58, 32, 48] : y === hem ? tone(q, -2) : pat === 'hem' && y === hem - 2 ? [255, 255, 255] : pat === 'dots' && (x + (y % 4 ? 2 : 0)) % 4 === 0 && y % 2 === 0 ? tone(q, 2) : tone(q, fold ? -1 : y < y0 + 3 ? 1 : 0), 'p');
        }
      }
      if (S.skirt) for (let y = hem + 1; y < 46; y++) for (let x = 0; x < W; x++) if (cls(x, y) === 'p') put(x, y, cls(x + 1, y) === 'k' ? [240, 192, 160] : SKIN, 's');
    }

    /* 配件：先量頭的位置，每一格走路都跟著動 */
    let t = 0; while (!has(24, t) && !has(20, t) && !has(28, t)) t++;
    let l = 99, r = 0; for (let y = t; y < t + 11; y++) for (let x = 0; x < W; x++) if (has(x, y)) { l = Math.min(l, x); r = Math.max(r, x); }
    const mid = Math.round((l + r) / 2), DARK = [58, 32, 48];
    const stamp = (x, y, rows, q, q2 = q, flip) => rows.forEach((row, j) => [...row].forEach((c, i) => { const p = { o: DARK, a: tone(q, 1), b: q, c: tone(q, -1), d: q2, e: [255, 255, 255], s: SKIN }[c]; if (p) put(x + (flip ? row.length - 1 - i : i), y + j, p, 'o'); }));
    const crown = (q, to) => { for (let y = t; y < to; y++) { let a = 0, b = W - 1; while (a < W && !has(a, y)) a++; while (b > a && !has(b, y)) b--; for (let x = a; x <= b; x++) if (!has(x, y)) put(x, y, q, 'o'); } for (let y = t; y < to; y++) for (let x = 0; x < W; x++) if (has(x, y)) { const edge = !has(x - 1, y) || !has(x + 1, y) || y === t || !has(x, y - 1); put(x, y, edge ? DARK : tone(q, x < mid - 3 && y < t + 5 ? 1 : x > r - 4 ? -1 : 0), 'o'); } };
    const bar = (y, a, b, q, h = 2) => { for (let j = 0; j < h; j++) for (let x = a; x <= b; x++) put(x, y + j, x === a || x === b ? DARK : tone(q, j ? -1 : 0), 'o'); };
    const ON = {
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
      santa(q) {
        crown(q, t + 7); const s = dir === 'u' ? -1 : 1;
        for (let j = 1; j < 8; j++) { const w = 8 - j, c = mid + s * Math.round(j * j / 7); for (let x = c - w; x <= c + w; x++) put(x, t + 1 - j, x === c - w || x === c + w || j === 7 ? DARK : tone(q, x < c - w / 2 ? 1 : x > c + w / 2 ? -1 : 0), 'o'); }
        const px = mid + s * 9; stamp(px - 2, t - 6, ['.ooo.', 'oeeeo', 'oeeeo', 'oeedo', '.ooo.'], q, [214, 208, 224]);
        bar(t + 6, l - 1, r + 1, [255, 252, 246], 3);
      },
    };
    for (const [n, a, b] of S.on || []) ON[n](hex(a), b ? hex(b) : undefined);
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
    return { skin: css(SKIN), sleeve: css(hex(S.top)), thigh: css(low), shin: css(S.skirt ? SKIN : tone(low, -1)), shoe: css(hex(S.shoe)) };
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
  sheet.onload = () => { sheet.ready = true; }; sheet.src = 'people.png?v=35';
  return { draw, strip, tint, step, FOOT, UP, get loading() { return !sheet.ready; }, names: ['daily', ...Object.keys(SUIT)] };
})();
