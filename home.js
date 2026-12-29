/* 我們的家：從上往下看的像素小屋。兩個人會自己走動、抱抱、親親、聊天；
   點地板可以走過去，點家具會一起互動。對話在 home-talk.js。 */
const Home = (() => {
  const $ = s => document.querySelector(s), rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)], lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const dlg = $('#home'), cv = $('#homeC'), c = cv.getContext('2d'), bub = $('#homeSay');
  const W = 480, H = 400, INK = '#4a2f3a';
  const box = (k, q, x, y, w, h) => { k.fillStyle = q; k.fillRect(x, y, w, h); };
  const art = (w, h, f) => { const a = Object.assign(document.createElement('canvas'), { width: w, height: h }); f((q, x, y, p, r) => box(a.getContext('2d'), q, x, y, p, r), a.getContext('2d')); return a; };
  // 有外框的木板：外框、底色、上緣亮、下緣暗
  const slab = (R, x, y, w, h, q, hi, lo) => { R(INK, x, y, w, h); R(q, x + 1, y + 1, w - 2, h - 2); if (hi) R(hi, x + 1, y + 1, w - 2, 1); if (lo) R(lo, x + 1, y + h - 3, w - 2, 2); };
  const oval = (R, q, x, y, rx, ry) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); R(q, x - w, y + j, w * 2 + 1, 1); } };
  const HEART = ['#ec7f6c', '#f7b6b0', '#ffd58a'];

  /* ───────── 房子、地板、草地（只畫一次） ───────── */
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const grass = art(64, 64, R => { R('#93c274', 0, 0, 64, 64); for (let i = 0; i < 46; i++) { const x = Math.floor(rnd() * 62), y = Math.floor(rnd() * 62); R(i % 3 ? '#84b566' : '#a4cf84', x, y, 2, 1); if (i % 4 === 0) R('#7aab5e', x, y - 1, 1, 2); } });
  const land = art(W, H, (R, k) => {
    k.fillStyle = k.createPattern(grass, 'repeat'); k.fillRect(0, 0, W, H);
    // 小路
    for (let i = 0; i < 26; i++) { const y = 206 + i * 6; oval(R, i % 2 ? '#d9c49a' : '#e5d3ab', 249 + Math.round(Math.sin(i * .5) * 4), y, 10, 3); }
    for (let i = 0; i < 40; i++) R('#c7ae82', 240 + Math.floor(rnd() * 18), 206 + Math.floor(rnd() * 150), 2, 1);
    // 小花
    for (let i = 0; i < 46; i++) { const x = 12 + Math.floor(rnd() * 454), y = 206 + Math.floor(rnd() * 184); if (Math.abs(x - 249) < 40 || (x - 396) ** 2 / 3600 + (y - 330) ** 2 / 1100 < 1) continue; const q = pick(['#fff6e6', '#f7b6b0', '#ffd58a', '#c9b6f0']); R(q, x - 1, y, 3, 1); R(q, x, y - 1, 1, 3); R('#e8a63c', x, y, 1, 1); }
    // 池塘
    oval(R, '#c9b48a', 396, 330, 54, 29); oval(R, '#5f9fc9', 396, 330, 51, 26); oval(R, '#7cb9dc', 396, 332, 46, 22); oval(R, '#93cbe6', 390, 335, 30, 12);
    for (const [x, y] of [[348, 318], [352, 344], [440, 346], [446, 322], [380, 304], [418, 356]]) { oval(R, '#8f8a94', x, y, 5, 3); R('#b9b4bd', x - 3, y - 2, 5, 1); }
    oval(R, '#5f9f62', 420, 322, 6, 3); oval(R, '#5f9f62', 432, 332, 4, 2); R('#f7b6b0', 419, 319, 4, 3); R('#fff0f0', 420, 318, 2, 2);
    // 房子的地面
    R(INK, 15, 15, 450, 186);
    const wood = (x, w) => { R('#d8a670', x, 60, w, 132); for (let y = 60; y < 192; y += 8) { R('#c18d58', x, y + 7, w, 1); R('#e3b683', x, y, w, 1); for (let i = (y / 8 % 3) * 14; i < w; i += 42) R('#c18d58', x + i, y, 1, 7); } };
    wood(24, 136); wood(160, 168);
    for (let y = 60; y < 192; y += 12) for (let x = 328; x < 456; x += 12) { R((x + y) / 12 % 2 < 1 ? '#f3e6d2' : '#dfe9e4', x, y, Math.min(12, 456 - x), 12); R('#cfd2c8', x, y + 11, Math.min(12, 456 - x), 1); }
    // 牆：上面一條牆頂，下面是牆面
    const wall = (x, w, q, d, trim) => { R(q, x, 26, w, 34); for (let i = x + 4; i < x + w; i += 8) R(d, i, 26, 2, 28); R(trim, x, 54, w, 5); R(INK, x, 59, w, 1); box(k, 'rgba(60,30,40,.18)', x, 60, w, 3); };
    wall(24, 136, '#c6cdea', '#bac2e3', '#8f97c4'); wall(168, 152, '#f6d9c4', '#f0cdb4', '#c98d6b'); wall(328, 128, '#cfe5d2', '#c2dcc6', '#84ab8c');
    const cap = '#8a5a48', caphi = '#a87360';
    R(cap, 16, 16, 448, 10); R(caphi, 16, 16, 448, 2); R(cap, 16, 16, 8, 184); R(cap, 456, 16, 8, 184);
    for (const x of [160, 320]) { R(cap, x, 26, 8, 84); R(caphi, x, 26, 2, 84); R('#ead0bb', x, 110, 8, 22); R('#c98d6b', x, 127, 8, 4); R(INK, x, 131, 8, 1); R(INK, x - 1, 26, 1, 106); R(INK, x + 8, 26, 1, 106); }
    R(cap, 16, 192, 448, 8); R(caphi, 16, 192, 448, 2);
    // 大門和踏墊
    R('#d8a670', 236, 190, 26, 11); R('#c18d58', 236, 197, 26, 1); R(INK, 235, 192, 1, 9); R(INK, 262, 192, 1, 9); slab(R, 238, 180, 22, 10, '#c5655a', '#e08a7c'); R('#ffe2b8', 246, 184, 6, 1); R('#ffe2b8', 247, 185, 4, 1); R('#ffe2b8', 248, 186, 2, 1);
    // 地毯
    oval(R, '#9d86c9', 122, 142, 28, 16); oval(R, '#c4b1e4', 122, 142, 25, 13); oval(R, '#efe4fa', 122, 142, 14, 7);
    slab(R, 208, 88, 82, 68, '#cf6f66', '#e08a7c'); R('#f4c9a8', 211, 91, 76, 62); R('#e59a86', 214, 94, 70, 56); for (let x = 220; x < 282; x += 12) for (let y = 100; y < 148; y += 12) R('#f4c9a8', x, y, 2, 2);
    // 牆上的照片
    [[192, 32, 11, 12, '#8fb4e6'], [206, 29, 9, 9, '#f7b6b0'], [206, 41, 12, 9, '#ffd58a']].forEach(([x, y, w, h, q]) => { slab(R, x, y, w, h, '#fffaf0'); R(q, x + 2, y + 2, w - 4, h - 4); R('#d95f50', x + w / 2 - 1.5 | 0, y + h / 2 - 1 | 0, 3, 2); });
    // 野餐墊
    slab(R, 212, 302, 74, 46, '#fffaf0'); for (let y = 303; y < 347; y += 8) for (let x = 213; x < 285; x += 8) if ((x + y) / 8 % 2 < 1) R('#ec8f80', x, y, Math.min(8, 285 - x), Math.min(8, 347 - y)); R('rgba(255,255,255,.35)', 213, 303, 72, 2);
    // 院子的籬笆
    for (let x = 2; x < W; x += 12) { R(INK, x, 384, 8, 13); R('#fff6e6', x + 1, 385, 6, 11); R('#e3d2b4', x + 5, 386, 2, 10); } R(INK, 0, 388, W, 5); R('#fff6e6', 0, 389, W, 3);
    for (const x of [1, 473]) { R(INK, x, 204, 6, 184); R('#fff6e6', x + 1, 204, 4, 184); for (let y = 208; y < 384; y += 12) R('#e3d2b4', x + 1, y, 4, 2); }
  });

  /* ───────── 家具 ─────────  x 是左邊，y 是腳底；hit 是擋路的範圍 [左, 上, 右, 下] */
  const A = {
    bed: art(56, 68, R => { slab(R, 0, 0, 56, 14, '#a3663f', '#c98855'); slab(R, 1, 12, 54, 54, '#fff6ea'); for (const x of [5, 30]) { slab(R, x, 15, 21, 13, '#ffffff', 0, '#e3dcf0'); } slab(R, 1, 32, 54, 34, '#7f93d6', '#a9b9ec', '#6175bb'); R('#fff6ea', 2, 33, 52, 5); for (const [x, y] of [[10, 46], [26, 52], [42, 45], [16, 58], [40, 57]]) { R('#ffd58a', x, y, 3, 3); R('#a9b9ec', x + 6, y + 3, 1, 1); } }),
    lamp: art(14, 26, R => { slab(R, 0, 12, 14, 14, '#b9794a', '#d99a62', '#8f5636'); R(INK, 5, 19, 4, 1); R('#8f5636', 6, 8, 2, 4); R(INK, 2, 0, 10, 9); R('#ffe2a0', 3, 1, 8, 7); R('#fff6d8', 4, 1, 3, 6); }),
    closet: art(32, 46, R => { slab(R, 0, 0, 32, 46, '#b9794a', '#d99a62', '#8f5636'); slab(R, 3, 5, 13, 34, '#cf925c', '#e3b683'); slab(R, 16, 5, 13, 34, '#cf925c', '#e3b683'); R('#ffd58a', 13, 21, 2, 4); R('#ffd58a', 18, 21, 2, 4); R('#d95f50', 14, 1, 1, 1); R('#d95f50', 16, 1, 1, 1); R('#d95f50', 14, 2, 3, 1); R('#d95f50', 15, 3, 1, 1); }),
    desk: art(32, 24, R => { slab(R, 0, 6, 32, 10, '#c98855', '#e3b683'); R(INK, 1, 16, 30, 8); R('#8f5636', 2, 16, 28, 7); slab(R, 4, 17, 11, 5, '#b9794a'); slab(R, 17, 17, 11, 5, '#b9794a'); slab(R, 7, 2, 18, 11, '#d95f50'); R('#fffaf0', 9, 4, 6, 7); R('#fffaf0', 17, 4, 6, 7); R('#8fb4e6', 10, 5, 4, 3); R('#f7b6b0', 18, 5, 4, 3); }),
    guitar: art(14, 32, R => { R(INK, 5, 0, 4, 18); R('#6b3f2b', 6, 1, 2, 17); oval(R, INK, 7, 25, 6, 6); oval(R, '#dc9a4c', 7, 25, 5, 5); oval(R, INK, 7, 18, 5, 3); oval(R, '#dc9a4c', 7, 18, 4, 3); oval(R, '#4a2f3a', 7, 22, 2, 2); R('#fff0d0', 6, 12, 1, 14); R('#8f5636', 4, 28, 7, 1); }),
    tv: art(52, 38, R => { slab(R, 0, 26, 52, 12, '#b9794a', '#d99a62', '#8f5636'); R(INK, 25, 28, 1, 8); R('#ffd58a', 21, 31, 2, 1); R('#ffd58a', 28, 31, 2, 1); R(INK, 5, 0, 42, 25); R('#2a2438', 6, 1, 40, 23); R(INK, 20, 24, 12, 3); }),
    sofa: art(60, 28, R => { slab(R, 0, 4, 10, 24, '#5f9f8a', '#8cc4ae', '#467d6b'); slab(R, 50, 4, 10, 24, '#5f9f8a', '#8cc4ae', '#467d6b'); slab(R, 7, 0, 46, 27, '#6fb09a', '#9ed3bf', '#4f8a77'); R('#5f9f8a', 29, 3, 1, 21); R(INK, 3, 27, 5, 1); R(INK, 52, 27, 5, 1); }),
    xtree: art(26, 42, (R, k) => { R(INK, 10, 34, 6, 7); R('#8f5636', 11, 34, 4, 6); [[8, 14, 6], [16, 10, 9], [25, 6, 12]].forEach(([y, , w]) => { for (let j = 0; j < 10; j++) { const q = Math.round(w * (j + 2) / 11); R(INK, 13 - q - 1, y + j - 3, q * 2 + 2, 1); R(j > 7 ? '#3f7a5a' : '#559a6d', 13 - q, y + j - 3, q * 2, 1); } }); R('#ffd76a', 11, 0, 4, 4); R('#ffd76a', 10, 1, 6, 2); }),
    counter: art(78, 36, R => { slab(R, 0, 10, 78, 26, '#e8c49a', '#fff0d8', '#c99a68'); R('#fbf4e8', 1, 11, 76, 9); R(INK, 0, 20, 78, 1); for (const x of [2, 21, 59]) { slab(R, x, 23, 17, 10, '#f3d8b4'); R('#a3663f', x + 7, 25, 3, 1); } slab(R, 39, 10, 20, 26, '#7a7488', '#a19bb0'); R('#2b2838', 42, 24, 14, 7); R('#f0904a', 44, 28, 10, 2); slab(R, 7, 12, 18, 6, '#b9c9d4'); R('#8fa3b2', 9, 14, 14, 3); R('#8a8496', 15, 6, 2, 7); R('#8a8496', 15, 6, 5, 2); oval(R, '#3a3444', 44, 14, 3, 1); oval(R, '#3a3444', 53, 14, 3, 1); R(INK, 48, 6, 11, 8); R('#d95f50', 49, 7, 9, 6); R('#f08a7a', 49, 7, 9, 1); R(INK, 52, 4, 3, 2); slab(R, 64, 5, 9, 9, '#ffe2a0'); R('#d95f50', 66, 7, 5, 1); }),
    fridge: art(24, 50, R => { slab(R, 0, 0, 24, 50, '#d9ecf2', '#ffffff', '#a9c4d0'); R(INK, 1, 18, 22, 1); R('#8fa3b2', 3, 8, 2, 7); R('#8fa3b2', 3, 23, 2, 10); R('#d95f50', 12, 6, 3, 2); R('#d95f50', 13, 8, 1, 1); R('#ffd58a', 11, 23, 8, 8); R('#a3663f', 12, 25, 6, 1); R('#a3663f', 12, 27, 4, 1); }),
    table: art(42, 26, R => { slab(R, 0, 0, 42, 18, '#d99a62', '#f0c08c', '#b9794a'); R(INK, 3, 18, 5, 8); R('#8f5636', 4, 18, 3, 7); R(INK, 34, 18, 5, 8); R('#8f5636', 35, 18, 3, 7); R('#fffaf0', 14, 1, 14, 14); R('#ec8f80', 14, 1, 1, 14); R('#ec8f80', 27, 1, 1, 14); }),
    chairL: art(15, 26, R => { slab(R, 0, 0, 4, 26, '#b9794a', '#d99a62'); slab(R, 0, 13, 15, 5, '#ec8f80', '#f7b6b0'); R(INK, 11, 18, 3, 8); R('#b9794a', 12, 18, 1, 7); }),   // 側面的椅子，椅背朝外
    chairR: art(15, 26, R => { slab(R, 11, 0, 4, 26, '#b9794a', '#d99a62'); slab(R, 0, 13, 15, 5, '#ec8f80', '#f7b6b0'); R(INK, 1, 18, 3, 8); R('#b9794a', 2, 18, 1, 7); }),
    plant: art(16, 28, R => { [[8, 6, 5], [4, 10, 4], [12, 10, 4], [8, 13, 6]].forEach(([x, y, r]) => { oval(R, INK, x, y, r + 1 > 7 ? 7 : r + 1, r); oval(R, '#5f9f62', x, y, r - 1, r - 1); oval(R, '#7fbb75', x - 1, y - 1, r - 3, r - 3); }); slab(R, 3, 18, 10, 10, '#d9805c', '#f0a585', '#b8603f'); }),
    sakura: art(76, 86, R => { R(INK, 32, 52, 12, 34); R('#8f5a48', 33, 52, 10, 33); R('#a87360', 34, 52, 3, 33); [[38, 24, 24], [18, 34, 17], [58, 34, 17], [28, 46, 17], [50, 46, 17]].forEach(([x, y, r]) => oval(R, '#a8546e', x, y, r, Math.round(r * .85))); [[38, 24, 23], [18, 34, 16], [58, 34, 16], [28, 45, 16], [50, 45, 16]].forEach(([x, y, r]) => oval(R, '#ee9fb4', x, y, r, Math.round(r * .82))); [[34, 18, 15], [15, 30, 10], [55, 30, 10], [26, 41, 9], [48, 40, 9]].forEach(([x, y, r]) => oval(R, '#f9c6d1', x, y, r, Math.round(r * .7))); for (let i = 0; i < 30; i++) R('#fff0f4', 8 + Math.floor(rnd() * 58), 8 + Math.floor(rnd() * 44), 2, 1); }),
    swing: art(56, 46, R => { slab(R, 0, 0, 56, 5, '#b9794a', '#d99a62'); for (const x of [1, 51]) { R(INK, x, 4, 4, 42); R('#b9794a', x + 1, 4, 2, 41); } }),
    post: art(14, 26, R => { R(INK, 5, 12, 4, 14); R('#b9794a', 6, 12, 2, 13); slab(R, 0, 0, 14, 13, '#d95f50', '#f08a7a', '#a8453a'); R('#4a2f3a', 3, 4, 8, 2); R('#ffd58a', 11, 1, 2, 5); }),
    scope: art(24, 30, R => { R(INK, 11, 14, 2, 16); for (let i = 0; i < 12; i++) { R(INK, 11 - i / 2 | 0, 18 + i, 2, 1); R(INK, 12 + i / 2 | 0, 18 + i, 2, 1); } for (let i = 0; i < 18; i++) { const y = 15 - Math.round(i * .7); R(INK, 3 + i, y - 1, 2, 8); R(i > 13 ? '#ffd58a' : '#5f86d8', 3 + i, y, 2, 6); R('#8fb4ff', 3 + i, y, 2, 1); } }),
    bedf: art(76, 22, R => { slab(R, 0, 8, 76, 14, '#a3663f', '#c98855', '#7d4a30'); R('#6b4433', 2, 10, 72, 5); for (let i = 0; i < 9; i++) { const x = 5 + i * 8, y = 3 + i % 2 * 2, q = ['#ec7f6c', '#ffd58a', '#c9b6f0', '#f7b6b0'][i % 4]; R('#5f9f62', x + 1, y + 3, 1, 8); R('#5f9f62', x - 1, y + 7, 2, 1); R(q, x - 1, y, 5, 3); R(q, x, y - 1, 3, 5); R('#fff6d8', x + 1, y + 1, 1, 1); } }),
    dog: art(34, 32, R => { for (let i = 0; i < 14; i++) { R(INK, 17 - i - 2, i, i * 2 + 4, 1); R(i % 4 === 3 ? '#a8453a' : '#d95f50', 17 - i - 1, i + 1, i * 2 + 2, 1); } slab(R, 4, 14, 26, 18, '#d99a62', '#f0c08c', '#b9794a'); R(INK, 10, 18, 14, 14); R('#3a2430', 11, 19, 12, 13); R('#fffaf0', 13, 9, 8, 4); R('#dc8238', 15, 10, 4, 2); }),
    basket: art(16, 12, R => { R(INK, 3, 0, 10, 2); slab(R, 0, 3, 16, 9, '#c98855', '#e3b683', '#a3663f'); R('#ec8f80', 2, 3, 12, 3); }),
    logs: art(22, 10, R => { slab(R, 0, 3, 22, 6, '#8f5636', '#b9794a'); slab(R, 5, 0, 12, 6, '#a3663f', '#c98855'); R('#8f8a94', 0, 8, 3, 2); R('#8f8a94', 9, 8, 4, 2); R('#8f8a94', 19, 8, 3, 2); }),
    stump: art(16, 10, R => { slab(R, 0, 2, 16, 8, '#8f5636', 0, '#6b3f2b'); oval(R, INK, 8, 3, 7, 3); oval(R, '#e3b683', 8, 3, 6, 2); }),
  };
  Object.assign(A, HomeProps(art, slab, oval, INK));
  const F = [
    ['bed', 34, 124, [34, 56, 90, 122]], ['lamp', 94, 74, [94, 56, 108, 74]], ['closet', 122, 76, [122, 56, 154, 76]], ['desk', 28, 180, [24, 164, 60, 180]],
    ['guitar', 174, 80, [170, 56, 188, 80]], ['tv', 222, 78, [222, 56, 274, 78]], ['sofa', 218, 148, [218, 128, 278, 148]], ['xtree', 293, 96, [296, 84, 318, 96]], ['plant', 302, 188, [302, 180, 320, 192]],
    ['counter', 332, 80, [330, 56, 412, 80]], ['fridge', 416, 80, [412, 56, 442, 80]], ['chairL', 353, 148, [353, 134, 368, 148]], ['chairR', 416, 148, [416, 134, 431, 148]], ['table', 371, 150, [371, 130, 413, 150]], ['plant', 438, 188, [438, 180, 456, 192]],
    ['sakura', 36, 294, [66, 284, 82, 294]], ['swing', 114, 300, [114, 288, 170, 300]], ['post', 204, 232, [204, 224, 218, 232]], ['scope', 314, 256, [316, 248, 336, 256]], ['bedf', 378, 244, [376, 228, 456, 244]], ['dog', 160, 246, [160, 228, 194, 246]],
    ['basket', 258, 318, [258, 310, 274, 318]], ['logs', 139, 366, [138, 358, 162, 366]], ['stump', 108, 368, [108, 362, 124, 368]], ['stump', 178, 368, [178, 362, 194, 368]],
  ].map(([k, x, y, hit]) => ({ k, x, y, hit, img: A[k] }));
  const WINDOWS = [[95, 29], [284, 29], [345, 29]];

  /* ───────── 找路 ───────── */
  const Q = 6, GW = W / Q, GH = Math.floor(H / Q), solid = new Uint8Array(GW * GH);
  const walls = [[0, 0, W, 62], [0, 0, 24, 200], [456, 0, W, 200], [160, 0, 168, 132], [320, 0, 328, 132], [0, 192, 235, 200], [263, 192, W, 200], [0, 382, W, H], [0, 200, 8, H], [472, 200, W, H]];
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * Q + Q / 2, y = j * Q + Q / 2;
    if ([...walls, ...F.map(f => f.hit)].some(([a, b, d, e]) => x > a - 6 && x < d + 6 && y > b - 2 && y < e + 3) || ((x - 396) / 60) ** 2 + ((y - 330) / 32) ** 2 < 1) solid[j * GW + i] = 1;
  }
  const cell = (x, y) => lim(Math.floor(y / Q), 0, GH - 1) * GW + lim(Math.floor(x / Q), 0, GW - 1), mid = n => [n % GW * Q + Q / 2, Math.floor(n / GW) * Q + Q / 2];
  function freeAt(x, y) {
    const s = cell(x, y); if (!solid[s]) return s;
    let best = s, d = 1e9; for (let n = 0; n < solid.length; n++) if (!solid[n]) { const [a, b] = mid(n), e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; best = n; } } return best;
  }
  const clear = (a, b, x, y) => { const n = Math.ceil(Math.hypot(x - a, y - b) / 3); for (let i = 0; i <= n; i++) if (solid[cell(a + (x - a) * i / n, b + (y - b) * i / n)]) return false; return true; };
  function route(x0, y0, x1, y1) {
    const s = freeAt(x0, y0), e = freeAt(x1, y1), from = new Int32Array(solid.length).fill(-1), q = [s]; from[s] = s;
    for (let h = 0; h < q.length && from[e] < 0; h++) { const n = q[h], i = n % GW; for (const m of [i ? n - 1 : -1, i < GW - 1 ? n + 1 : -1, n - GW, n + GW]) if (m >= 0 && m < solid.length && !solid[m] && from[m] < 0) { from[m] = n; q.push(m); } }
    if (from[e] < 0) return [];
    const all = []; for (let n = e; n !== s; n = from[n]) all.unshift(mid(n)); all.unshift(mid(s));
    if (!solid[cell(x1, y1)]) all.push([x1, y1]);
    const out = []; let i = 0; if (!solid[cell(x0, y0)]) all[0] = [x0, y0]; else out.push(all[0]);   // 本來坐在家具上，先走下來
    while (i < all.length - 1) { let j = all.length - 1; while (j > i + 1 && !clear(...all[i], ...all[j])) j--; out.push(all[j]); i = j; }
    return out;
  }

  /* ───────── 人物的圖：正面、側面用原圖，背面和往下走是從正面改的 ───────── */
  const CX = [37, 74], EYES = { d: [[[28, 45, 7, 10], [40, 45, 6, 10]], [[64, 45, 7, 10], [77, 45, 7, 10]]], r: [[[37, 46, 8, 10]], [[75, 47, 7, 9]]] };
  const made = new Map();
  const dup = (s, f) => { const a = Object.assign(document.createElement('canvas'), { width: 108, height: 90 }), k = a.getContext('2d'); k.imageSmoothingEnabled = false; k.drawImage(s, 0, 0); f(k, a); return a; };
  function look(suit, who) {
    const id = suit + who; if (made.has(id)) return made.get(id);
    const S = (Sprites.suits[suit] || Sprites.suits.daily)[who], front = S[0], x = CX[who];
    const step = (s, left) => dup(s, k => { const a = left ? x - 18 : x; k.clearRect(a, 82, 18, 8); k.drawImage(s, a, 82, 18, 8, a, 80, 18, 8); });
    const back = dup(front, k => {
      const d = k.getImageData(0, 0, 108, 90).data, on = (i, j) => d[(j * 108 + i) * 4 + 3] > 0, q = who ? ['#553a34', '#6a483f', '#4d332e', '#604139'] : ['#2c2428', '#372e32', '#231b1f', '#40363a'];
      const [l, r, t, b] = who ? [57, 90, 41, 74] : [22, 52, 34, 60];
      if (!who) k.drawImage(front, 30, 60, 1, 12, 32, 60, 10, 12);   // 背後看不到拉鍊和領帶
      for (let j = t; j < b; j += 2) for (let i = l + (l + x) % 2; i < r; i += 2) if (on(i, j) && !(j > 63 && (i < 63 || i > 84)) && !(j > b - 5 && (i + j) % 8 < 3)) { k.fillStyle = q[j > b - 6 ? 2 : (Math.floor(i / 2) * 5 + (j % 8 < 2 ? 1 : 0)) % 4]; k.fillRect(i, j, 2, 2); }
    });
    // 抱抱用的側面：把垂著的手拿掉，換成旁邊衣服的顏色，手另外畫
    const bare = dup(S[2], k => {
      const g = k.getImageData(0, 0, 108, 90), d = g.data, at = (i, j) => (j * 108 + i) * 4, id = n => d[n] << 16 | d[n + 1] << 8 | d[n + 2], skin = new Set();
      for (let j = 56; j < 62; j++) for (let i = x - 5; i < x + 9; i++) { const n = at(i, j); if (d[n + 3] && d[n] - d[n + 2] > 35 && d[n] > d[n + 1]) skin.add(id(n)); }
      const flesh = (r, g, b) => skin.has(r << 16 | g << 8 | b) || r > 195 && r - b > 45 && r - b < 125 && g - b > 12 && r - g > 12 && r - g < 90, src = d.slice(), was = (i, j) => { const n = at(i, j); return src[n + 3] && !flesh(src[n], src[n + 1], src[n + 2]) ? n : -1; };
      for (let j = 64; j < 84; j++) for (let i = x - 16; i < x + 12; i++) { const n = at(i, j); if (!d[n + 3] || !flesh(d[n], d[n + 1], d[n + 2])) continue;
        let m = -1; for (let q = 1; q < 14 && m < 0; q++) { m = was(i + q, j); if (m < 0) m = was(i - q, j); }
        if (m >= 0) for (let q = 0; q < 3; q++) d[n + q] = src[m + q]; }
      k.putImageData(g, 0, 0);
    });
    const px = (i, j) => { const p = (j === 50 ? front : S[2]).getContext('2d').getImageData(i, j, 1, 1).data; return `rgb(${p[0]},${p[1]},${p[2]})`; };
    const clothes = j => { const d = bare.getContext('2d').getImageData(x - 14, j, 24, 1).data, n = {}; for (let i = 0; i < 96; i += 4) if (d[i + 3]) { const q = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; n[q] = (n[q] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'rgb(60,50,70)'; };   // 那一列最多的顏色
    const o = { d: [front, step(front, true), front, step(front, false)], u: [back, step(back, true), back, step(back, false)], r: [S[1 + 1], S[1], S[2], S[3]], skin: px(x, 50), sleeve: px(x - 7, 66), bare, thigh: clothes(76), shin: who ? px(x, 50) : clothes(78), shoe: clothes(88) };
    if (!Sprites.loading) made.set(id, o); return o;
  }
  const wearOf = who => Closet.by?.[who] || (clock >= (fest.wear ? 22.5 : 20.5) || clock < 6.5 ? 'pajama' : fest.wear || 'home');

  /* ───────── 狀態 ───────── */
  const P = [0, 1].map(who => ({ who, x: who ? 262 : 234, y: 170, dir: 'd', path: null, t: rand(0, 9), hold: 0, rest: who ? 3 : 2, z: 0 }));
  const PETS = [['tiger', 300, 300], ['lamb', 80, 330], ['shiba', 250, 226]].map(([k, x, y], i) => ({ k, i, x, y, tx: x, ty: y, rest: rand(1, 5), flip: false, t: rand(0, 9), happy: 0 }));
  let on = false, me = 1, together = false, T = 0, last = 0, drawn = 0, raf = 0, VW = 200, VH = 300, Z = 2, camX = 240, camY = 140, fx = [], duoIn = 9, clock = 8, date = HomeDate.today(), fest = HomeDate.of(date), festNews = '', lampOn = true, dish = 0, tv = 0, fire = false, talkP = null, talkT = 0, seq = 0, hintT = 0, back = null, hover = null, darkness = 0;
  /* 很快的時鐘：1 秒 = 6 分鐘，4 分鐘過完一天；晚上一起睡著時更快 */
  const HOUR_PER_SEC = .1, hour = () => clock >= 6 && clock < 17 ? 'day' : clock >= 17 && clock < 19 || clock >= 5 && clock < 6 ? 'dusk' : 'night';
  const nightAt = h => h < 5 ? 1 : h < 7 ? 1 - (h - 5) / 2 : h < 16.5 ? 0 : h < 19.5 ? (h - 16.5) / 3 : 1;
  function firework() { const x = rand(40, 440), y = rand(216, 330), q = pick(['#ffd76a', '#ec7f6c', '#8fb4ff', '#c4f0a0', '#f3a3b5']), n = 22; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = i % 2 ? 34 : 20; fx.push({ k: 'fire', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.3, c: i % 2 ? q : '#fff6d8' }); } }
  /* 天氣：每種停留一陣子就換，畫面上的雨、雪、雲慢慢增減 */
  const SKIES = { sun: '晴', cloud: '陰', rain: '雨', snow: '雪', wind: '風', bow: '彩虹' }, wx = { rain: 0, snow: 0, cloud: 0, wind: 0, bow: 0, frost: 0 };
  let shown = '', sky = 'sun', skyLeft = 35, news = null;
  function setSky(k) { if (k === sky) return; sky = k; skyLeft = k === 'bow' ? rand(18, 24) : rand(32, 55); news = HOME_TALK[k] ? k : null; }
  function changeSky() {
    if (sky === 'rain' && hour() === 'day' && Math.random() < .65) return setSky('bow');
    const list = ['sun', 'sun', 'sun', 'cloud', 'rain', 'rain', 'snow', 'wind'].filter(k => k !== sky && !(k === 'snow' && sky === 'rain')); setSky(pick(list));
  }
  function setDate(d) { const was = fest.key; date = d; fest = HomeDate.of(d); shown = ''; if (fest.key && fest.key !== was) { festNews = HOME_TALK['f_' + fest.key] ? fest.key : ''; if (fest.sky) { setSky(fest.sky); skyLeft = 90; news = null; } } }
  const corner = () => fest.corner || (date.getMonth() === 11 ? 'xtree' : 'vase');
  function stepSky(dt) {
    if (fest.fire && hour() === 'night' && wx.rain < .3 && Math.random() < dt * 1.1) firework();
    const asleep = P[0].bed && P[1].bed && hour() === 'night'; clock += dt * HOUR_PER_SEC * (asleep ? 6 : 1); if (clock >= 24) { clock -= 24; const d = HomeDate.add(date, 1); if (d <= HomeDate.today()) setDate(d); } darkness = nightAt(clock);
    if ((skyLeft -= dt) < 0) changeSky();
    const goal = { rain: +(sky === 'rain'), snow: +(sky === 'snow'), cloud: { sun: 0, cloud: .8, rain: 1, snow: .55, wind: .15, bow: 0 }[sky], wind: +(sky === 'wind'), bow: +(sky === 'bow') };
    for (const k in goal) wx[k] += (goal[k] - wx[k]) * Math.min(1, dt * .9);
    wx.frost = lim(wx.frost + dt * (sky === 'snow' ? 1 / 16 : -1 / (sky === 'rain' ? 6 : 14)), 0, 1);   // 積雪慢慢變厚、慢慢融化
  }
  const heart = (x, y, n = 1) => { for (let i = 0; i < n; i++) fx.push({ k: 'heart', x: x + rand(-8, 8), y: y + rand(-5, 5), vx: rand(-5, 5), vy: rand(-18, -9), l: rand(1, 1.8), c: pick(HEART), big: Math.random() < .35 }); };
  const puff = (k, x, y, q) => fx.push({ k, x, y, vx: rand(-5, 5), vy: rand(-15, -8), l: 1.6, c: q });

  /* 說過的對話輪完一遍才會重複 */
  const bags = {}; const next = k => { if (!bags[k]?.length) bags[k] = [...HOME_TALK[k]].sort(() => Math.random() - .5); return bags[k].pop(); };

  /* ───────── 劇本：每個動作是一段會「等」的程式 ───────── */
  function* wait(s) { while (s > 0) s -= yield; }
  function* until(f, max = 25) { while (!f() && max > 0) max -= yield; }
  function* go(p, x, y, dir) { p.path = route(p.x, p.y, x, y); yield* until(() => !p.path); if (dir) p.dir = dir; }
  function* goBoth(a, ax, ay, ad, b, bx, by, bd) { a.path = route(a.x, a.y, ax, ay); b.path = route(b.x, b.y, bx, by); let t = 25; while ((a.path || b.path) && t > 0) { if (!a.path) a.dir = ad; if (!b.path) b.dir = bd; t -= yield; } a.path = b.path = null; a.dir = ad; b.dir = bd; }
  function* slide(p, x, y, s = .3) { const a = p.x, b = p.y; for (let t = 0; t < s;) { t += yield; const u = Math.min(1, t / s); p.x = a + (x - a) * u; p.y = b + (y - b) * u; } }
  function speak(p, text) { talkP = p; talkT = 1.3 + text.length * .17; bub.hidden = false; bub.firstElementChild.textContent = text; bub.className = p.who ? 'she' : 'he'; bub.style.animation = 'none'; void bub.offsetWidth; bub.style.animation = ''; }
  function* talk(lines, gap = .25) { for (const l of lines) { speak(P[l[0] === '她' ? 1 : 0], l.slice(2)); yield* until(() => talkT <= 0); yield* wait(gap); } }
  /* 走到對方旁邊，面對面 */
  function* meet(a, b, gap) {
    b.path = null; let best = null;
    for (const s of [Math.sign(a.x - b.x) || 1, -Math.sign(a.x - b.x) || -1]) if (!solid[cell(b.x + s * 24, b.y)]) { best = s; break; }
    if (!best) { const [x, y] = b.y < 200 ? [122, 142] : [249, 280]; yield* goBoth(a, x + 14, y, 'l', b, x - 14, y, 'r'); best = 1; }
    else { a.path = route(a.x, a.y, b.x + best * 24, b.y); while (a.path) { b.dir = Math.abs(a.x - b.x) > 10 ? a.x > b.x ? 'r' : 'l' : b.dir; yield; } }
    const cx = (a.x + b.x) / 2, y = b.y; a.dir = best > 0 ? 'l' : 'r'; b.dir = best > 0 ? 'r' : 'l';
    const s1 = slide(a, cx + best * gap / 2, y), s2 = slide(b, cx - best * gap / 2, y); let d1, d2; for (;;) { const dt = yield; d1 = s1.next(dt).done; d2 = s2.next(dt).done; if (d1 && d2) break; }
  }
  const above = p => [p.x, p.y - 40 - p.z];
  const DUO = {
    *hug(a, b) {
      yield* meet(a, b, 26); if (Math.random() < .35) yield* talk([a.who ? '她：抱抱' : '他：過來，抱一個']);
      const cx = (a.x + b.x) / 2; for (const p of [a, b]) p.x = cx + Math.sign(p.x - cx) * 4.5;
      a.hug = b.hug = a.shut = b.shut = true;
      for (let i = 0; i < 6; i++) { heart(cx, a.y - 38, 2); Music.blip(pick(['E5', 'G5', 'C6']), .05); yield* wait(.42); }
      yield* talk(next('hug')); yield* wait(.5);
    },
    /* 抱起來：慢慢離地、輕輕搖、慢慢放下 */
    *lift() {
      const [he, she] = P; yield* meet(he, she, 9); he.hug = she.hug = she.shut = true; const x0 = he.x, x1 = she.x, ease = u => u * u * (3 - 2 * u), L = talk(next('lift')); L.next();
      let done = false, beat = 0;
      for (let t = 0; t < 4 || !done; ) { const dt = yield; t += dt; beat += dt; if (!done) done = L.next(dt).done; const s = Math.sin(t * 1.8) * 1.5; he.x = x0 + s; she.x = x1 + s; she.z = 6 * ease(Math.min(1, t / .9)); if (t > 1.2) she.shut = false; if (beat > .6) { beat = 0; heart((x0 + x1) / 2, he.y - 46, 1); } }
      const a0 = he.x, a1 = she.x; for (let t = 0; t < .8;) { t += yield; const u = ease(Math.min(1, t / .8)); she.z = 6 * (1 - u); he.x = a0 + (x0 - a0) * u; she.x = a1 + (x1 - a1) * u; }
      she.z = 0; she.shut = he.shut = true; yield* wait(1);
    },
    *kiss(a, b) {
      yield* meet(a, b, 28); yield* wait(.3); const cx = (a.x + b.x) / 2, s = Math.sign(a.x - cx);
      a.shut = b.shut = true; const s1 = slide(a, cx + s * 8.5, a.y, .5), s2 = slide(b, cx - s * 8.5, b.y, .5); for (;;) { const dt = yield; const x = s1.next(dt).done; if (s2.next(dt).done && x) break; }
      Music.blip('C6', .1); fx.push({ k: 'heart', x: cx, y: a.y - 42, vx: 0, vy: -7, l: 2.2, c: '#ec7f6c', huge: true }); a.blush = b.blush = true; yield* wait(.9); heart(cx, a.y - 36, 7); yield* wait(.7);
      a.x = cx + s * 12; b.x = cx - s * 12; a.shut = b.shut = false; yield* wait(.4); yield* talk(next('kiss')); yield* wait(.8);
    },
    *forehead() { const he = P[0], she = P[1]; yield* meet(he, she, 24); const cx = (he.x + she.x) / 2, s = Math.sign(he.x - cx); she.shut = true; yield* slide(he, she.x + s * 15, he.y, .4); he.shut = true; she.blush = true; Music.blip('G5', .1); heart(she.x, she.y - 38, 6); yield* wait(1.2); he.shut = false; he.x = she.x + s * 23; she.shut = false; yield* talk(next('forehead')); yield* wait(.5); },
    *pat() { const he = P[0], she = P[1]; yield* meet(he, she, 16); he.pat = true; she.shut = she.blush = true; for (let i = 0; i < 4; i++) { heart(she.x, she.y - 38, 1); yield* wait(.4); } yield* talk(next('pat')); },
    *chat(a, b) {
      yield* meet(a, b, 27); const pool = HOME_TALK[sky] && Math.random() < .4 ? sky : hour() === 'night' ? 'night' : clock < 10.5 ? 'morning' : 'day';
      const lines = next(Math.random() < .35 ? pool : 'any'); yield* talk(lines, .35);
      heart((a.x + b.x) / 2, a.y - 38, 3); yield* wait(.6);
      if (lines.some(l => l.includes('抱'))) yield* DUO.hug(a, b); else if (Math.random() < .25) yield* DUO.kiss(a, b);
    },
    /* 天氣變了：下雨一起跑回家，下雪、起風、出彩虹就到院子看 */
    *sky(a, b, k) {
      const [he, she] = P; if (k === 'rain') { if (he.y > 200 || she.y > 200) yield* goBoth(he, 236, 172, 'r', she, 262, 172, 'l'); else yield* goBoth(he, 288, 88, 'u', she, 306, 104, 'u'); }
      else yield* goBoth(he, 238, 262, 'r', she, 260, 262, 'l');
      yield* talk(next(k), .3); heart((he.x + she.x) / 2, he.y - 40, 5); yield* wait(k === 'bow' ? 2 : .8); if (k === 'snow') yield* DUO.hug(a, b);
    },
    /* 節日到了：一起到客廳看擺設，說幾句話 */
    *fest(a, b, k) {
      const [he, she] = P; yield* goBoth(he, 288, 112, 'r', she, 308, 112, 'l'); Music.chime(); for (let i = 0; i < 10; i++) puff('star', rand(270, 326), rand(60, 100), pick(['#ffd76a', '#f7b6b0', '#8fb4ff']));
      yield* talk(next('f_' + k), .35); heart(298, 72, 8); yield* wait(.8); if (fest.cake) yield* SPOTS.table.duo(); else yield* DUO[Math.random() < .5 ? 'hug' : 'kiss'](a, b);
    },
    *dance(a, b) {
      const inside = a.y < 200, x = inside ? 122 : 249, y = inside ? 144 : 270; yield* goBoth(P[0], x - 12, y, 'r', P[1], x + 12, y, 'l'); yield* talk(next('dance'));
      for (let i = 0; i < 16; i++) { const s = i % 8 < 4 ? 1 : -1; P[0].x = x - 11 * s + Math.sin(i) * 3; P[1].x = x + 11 * s + Math.sin(i) * 3; P[0].dir = s > 0 ? 'r' : 'l'; P[1].dir = i % 8 === 3 ? 'd' : s > 0 ? 'l' : 'r'; P[i % 2].hop = 1; puff('note', x + rand(-22, 22), y - 38, pick(HEART)); yield* wait(.38); }
      P[0].z = P[1].z = 0; heart(x, y - 38, 8); yield* wait(.5);
    },
  };

  /* ───────── 可以點的東西 ─────────  hit：點的範圍；duo：兩個人一起做；solo：只有點的時候 */
  const seated = (p, x, y, dir, extra = {}) => Object.assign(p, { x, y, dir, path: null, ...extra });
  const SPOTS = {
    bed: { name: '床', hit: [34, 54, 90, 124], *duo() {
      const [he, she] = P, night = hour() === 'night'; yield* goBoth(he, 98, 100, 'l', she, 98, 114, 'l');
      // 先坐在床上抱著
      seated(he, 48, 110, 'r', { sit: true, onBed: true }); seated(she, 76, 110, 'l', { sit: true, onBed: true }); yield* wait(.7);
      const lean = function* (gap, s) { const a = slide(he, 62 - gap / 2, 110, s), b = slide(she, 62 + gap / 2, 110, s); for (;;) { const dt = yield; const d = a.next(dt).done; if (b.next(dt).done && d) return; } };
      yield* lean(9, .8); he.hug = she.hug = he.shut = she.shut = true; for (let i = 0; i < 5; i++) { heart(62, 72, 2); Music.blip(pick(['E5', 'G5', 'C6']), .05); yield* wait(.45); }
      yield* talk(next('bedhug'), .5); yield* talk(next('bed'), .4); heart(62, 72, 4); yield* wait(1.2);
      he.hug = she.hug = he.shut = she.shut = false; for (const p of P) p.sit = p.onBed = false;
      seated(he, 49, 122, 'd', { bed: true }); seated(she, 75, 122, 'd', { bed: true }); if (night) Music.play('lullaby'); yield* wait(1);
      // 轉過來面對面，慢慢靠近，窩在一起
      he.dir = 'r'; she.dir = 'l'; yield* wait(.8); const near = function* (gap, s) { const a = slide(he, 62 - gap / 2, 122, s), b = slide(she, 62 + gap / 2, 122, s); for (;;) { const dt = yield; const d = a.next(dt).done; if (b.next(dt).done && d) return; } };
      yield* near(20, .9); yield* talk(next('cuddle'), .5); he.shut = she.shut = true; yield* near(16, .5); he.blush = she.blush = true; Music.blip('C6', .08);
      fx.push({ k: 'heart', x: 62, y: 58, vx: 0, vy: -6, l: 2.2, c: '#ec7f6c', huge: true }); yield* wait(1); for (let i = 0; i < 5; i++) { heart(62, 60, 2); yield* wait(.45); }
      for (let i = 0; i < (night ? 8 : 4); i++) { puff('z', pick([50, 74]), 62, '#fff6e6'); yield* wait(1.3); if (i % 3 === 1) heart(62, 60, 2); }
      he.blush = she.blush = false; P[0].shut = P[1].shut = false; yield* talk(next('wake')); P[0].bed = P[1].bed = false; seated(P[0], 98, 100, 'd'); seated(P[1], 98, 116, 'd'); } },
    lamp: { name: '檯燈', hit: [92, 48, 110, 74], *solo(p) { yield* go(p, 102, 84, 'u'); lampOn = !lampOn; Music.blip(lampOn ? 'E5' : 'C5'); yield* talk([(p.who ? '她：' : '他：') + (lampOn ? '開燈，亮亮的' : '關燈，噓…')]); } },
    closet: { name: '衣櫃', hit: [122, 30, 154, 76], *solo(p) { yield* go(p, 138, 86, 'u'); yield* talk([(p.who ? '她' : '他') + '：今天穿什麼好呢？']); const was = [wearOf(0), wearOf(1)]; Closet.open(was[p.who], p.who); yield* until(() => !$('#closet').open, 1e9); const he = wearOf(0) !== was[0], she = wearOf(1) !== was[1]; p.dir = 'd'; if (he || she) heart(...above(p), 6); yield* talk(he && she ? ['他：我們都換好了', '她：這樣好配'] : she ? ['他：好看！'] : he ? ['她：很帥耶'] : [(p.who ? '她' : '他') + '：還是穿這套好了']); } },
    album: { name: '相簿', hit: [28, 154, 60, 182], *duo(a, b, tapped) { yield* goBoth(P[0], 72, 172, 'l', P[1], 72, 186, 'l'); if (tapped) { Album.open(); yield* until(() => !Album.on, 1e9); } yield* talk(next('album')); heart(72, 136, 4); yield* wait(.5); } },
    guitar: { name: '吉他', hit: [170, 46, 190, 82], *duo() { yield* go(P[0], 190, 90, 'u'); yield* goBoth(P[0], 186, 110, 'd', P[1], 206, 116, 'l'); P[0].guitar = true; const L = talk(next('guitar'), 1); L.next(); const N = ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'F5', 'D5']; let i = 0, t = 0, end = false; while (!end || i < 22) { const dt = yield; t += dt; if (!end) end = L.next(dt).done; if (t > .34) { t = 0; Music.blip(N[i++ % 8], .1); puff('note', P[0].x + rand(-10, 10), P[0].y - 38, pick(HEART)); } } P[0].guitar = false; heart(196, 74, 7); yield* wait(.6); } },
    tv: { name: '一起唱歌', hit: [222, 38, 274, 80], *duo() { yield* goBoth(P[0], 236, 106, 'd', P[1], 260, 106, 'd'); tv = 2; P[0].mic = P[1].mic = true; Music.play('sweet'); const L = talk(next('sing'), .8); L.next(); let end = false; for (let i = 0, t = 0; i < 16 || !end;) { const dt = yield; t += dt; if (!end) end = L.next(dt).done; if (t > .45) { t = 0; i++; P[i % 2].hop = 1; puff('note', rand(226, 270), 68, pick(HEART)); } } P[0].z = P[1].z = 0; tv = 0; heart(248, 68, 6); Music.play('love'); } },
    sofa: { name: '沙發', hit: [218, 118, 278, 150], *duo() { yield* goBoth(P[0], 238, 122, 'u', P[1], 258, 122, 'u'); seated(P[0], 239, 140, 'u'); seated(P[1], 257, 140, 'u'); tv = 1; yield* wait(1.5); yield* talk(next('movie'), .8); yield* slide(P[1], 252, 140, .5); heart(246, 98, 4); yield* wait(3); tv = 0; seated(P[0], 238, 122, 'd'); seated(P[1], 258, 122, 'd'); } },
    xtree: { get name() { return { xtree: '聖誕樹', vase: '花瓶', gifts: '禮物', n100: '第 100 天', rosebig: '玫瑰花', orange: '金桔', zong: '粽子', bamboo: '許願竹', rabbit: '兔子燈', pumpkins: '南瓜燈' }[corner()]; }, hit: [293, 54, 319, 98], *duo() { yield* goBoth(P[0], 288, 104, 'r', P[1], 306, 108, 'u'); yield* talk(next(fest.key && HOME_TALK['f_' + fest.key] ? 'f_' + fest.key : corner() === 'xtree' ? 'xmas' : 'flower')); for (let i = 0; i < 5; i++) { puff('star', rand(296, 316), rand(60, 88), '#ffd76a'); Music.blip(pick(['E5', 'G5', 'C6']), .06); yield* wait(.25); } } },
    window: { name: '窗戶', hit: [0, 0, 0, 0], *solo(p, at) { yield* go(p, at + 11, 88, 'u'); const now = hour() === 'day' ? 'dusk' : clock >= 17 && clock < 19 ? 'night' : 'day'; clock = { day: 7, dusk: 17.6, night: 20.5 }[now]; Music.blip('G5'); yield* wait(.5); yield* talk([(p.who ? '她：' : '他：') + { day: '天亮了，太陽好大', dusk: '夕陽好漂亮', night: '月亮出來了' }[now]]); } },
    stove: { name: '廚房', hit: [332, 42, 412, 82], *duo() { yield* goBoth(P[0], 356, 90, 'u', P[1], 380, 90, 'u'); const L = talk(next('cook'), .4); let t = 0, n = 0; for (const d of [L]) for (;;) { const dt = yield; t += dt; if (t > .3) { t = 0; n++; puff('steam', 385 + rand(-3, 3), 50, '#fff'); } if (d.next(dt).done && n > 8) break; } dish = 1 + Math.floor(Math.random() * 3); Music.blip('C6'); yield* SPOTS.table.duo(); } },
    fridge: { name: '冰箱', hit: [414, 30, 442, 82], *duo() { yield* goBoth(P[1], 428, 90, 'u', P[0], 408, 96, 'r'); yield* wait(.5); yield* talk(next('fridge')); } },
    table: { name: '餐桌', hit: [354, 118, 430, 152], *duo() { if (!dish) dish = 1 + Math.floor(Math.random() * 3); yield* goBoth(P[0], 361, 158, 'r', P[1], 423, 158, 'l'); seated(P[0], 362, 137, 'r', { sit: true, chair: true }); seated(P[1], 422, 137, 'l', { sit: true, chair: true }); yield* wait(.8); yield* talk(next('eat'), .6); heart(392, 116, 5); yield* wait(1); dish = 0; for (const p of P) p.sit = p.chair = false; seated(P[0], 361, 156, 'r'); seated(P[1], 423, 156, 'l'); } },
    tree: { name: '櫻花樹', hit: [36, 206, 112, 294], *duo() { yield* goBoth(P[0], 58, 304, 'u', P[1], 88, 304, 'u'); for (let i = 0; i < 26; i++) fx.push({ k: 'petal', x: rand(34, 116), y: rand(214, 262), vx: rand(-7, 7), vy: rand(12, 24), l: rand(2, 3.4), c: pick(['#f9c6d1', '#ee9fb4', '#fff0f4']) }); yield* wait(.8); P[0].dir = 'r'; P[1].dir = 'l'; yield* talk(next('tree')); } },
    swing: { name: '鞦韆', hit: [114, 254, 170, 302], *duo() { yield* goBoth(P[0], 132, 310, 'u', P[1], 152, 310, 'u'); for (const p of P) seated(p, p.who ? 151 : 133, 297, 'd', { sit: true, swing: true }); yield* wait(1.2); yield* talk(next('swing'), .8); heart(142, 256, 4); yield* wait(3); seated(P[0], 132, 310, 'd'); seated(P[1], 152, 310, 'd'); } },
    post: { name: '信箱', hit: [202, 204, 220, 234], *duo(a, b) { yield* goBoth(P[0], 202, 240, 'u', P[1], 220, 240, 'u'); yield* talk([a.who ? '她：我們的信都收在這裡' : '他：我們的信都收在這裡']); Words.open(); yield* until(() => !Words.on && !$('#mail').open, 1e9); if (Words.last) { yield* talk(WORDS_TALK[Words.last]); yield* DUO.hug(a, b); } } },
    scope: { name: '望遠鏡', hit: [312, 224, 340, 258], *duo() { yield* goBoth(P[0], 304, 262, 'r', P[1], 342, 262, 'l'); if (hour() !== 'night' || wx.cloud > .4) { yield* talk(['她：現在看不到星星', '他：等一下，變給妳看']); clock = 20.5; setSky('sun'); yield* wait(1.8); } fx.push({ k: 'shoot', x: 270, y: 215, vx: 85, vy: 16, l: 1.5, c: '#fff6d8' }); yield* talk(next('star')); heart(323, 222, 4); } },
    flower: { name: '花圃', hit: [376, 218, 456, 246], *duo() { yield* goBoth(P[0], 400, 254, 'u', P[1], 430, 254, 'u'); for (let i = 0; i < 12; i++) { fx.push({ k: 'drop', x: rand(388, 444), y: rand(212, 220), vx: 0, vy: 30, l: .6, c: '#8fc8ee' }); yield* wait(.12); } P[0].dir = 'r'; P[1].dir = 'l'; yield* talk(next('flower')); heart(415, 216, 4); } },
    pond: { name: '池塘', hit: [344, 302, 450, 360], *duo() { yield* goBoth(P[0], 326, 322, 'r', P[1], 328, 340, 'r'); for (let i = 0; i < 8; i++) { fx.push({ k: 'drop', x: 340, y: 312, vx: rand(25, 50), vy: rand(4, 18), l: .7, c: '#c98855' }); yield* wait(.15); } yield* talk(next('pond')); } },
    picnic: { name: '野餐墊', hit: [212, 302, 286, 348], *duo() { yield* goBoth(P[0], 232, 334, 'd', P[1], 250, 334, 'd'); P[0].sit = P[1].sit = true; yield* wait(1); yield* talk(next('picnic'), .7); P[0].dir = 'r'; P[1].dir = 'l'; heart(241, 296, 6); yield* wait(1.6); } },
    fire: { name: '營火', hit: [106, 340, 196, 372], *duo() { fire = true; yield* goBoth(P[0], 116, 378, 'u', P[1], 186, 378, 'u'); seated(P[0], 117, 368, 'r', { sit: true }); seated(P[1], 185, 368, 'l', { sit: true }); yield* wait(1); yield* talk(next('fire'), .7); yield* wait(2.5); seated(P[0], 117, 378, 'r'); seated(P[1], 185, 378, 'l'); } },
    shiba: { name: '柴犬', pet: 2 }, tiger: { name: '小老虎', pet: 0 }, lamb: { name: '小羊', pet: 1 },
  };
  for (const [k, s] of Object.entries(SPOTS)) if (s.pet !== undefined) s.duo = function* (a, b) { const q = PETS[s.pet]; q.held = true; q.way = null; q.tx = q.x; q.ty = q.y; yield* goBoth(a, q.x - 18, q.y + 1, 'r', b, q.x + 18, q.y + 1, 'l'); q.happy = 6; for (let i = 0; i < 4; i++) { heart(q.x, q.y - 18, 1); Music.blip(pick(['E5', 'G5', 'A5']), .06); yield* wait(.35); } yield* talk(next(k)); };
  const OUTDOOR = ['tree', 'swing', 'scope', 'flower', 'pond', 'picnic', 'fire', 'tiger', 'lamb', 'shiba'];
  const AUTO = Object.keys(SPOTS).filter(k => SPOTS[k].duo && k !== 'post'), N = Object.keys(SPOTS).length;

  /* 發現過的互動，存在手機裡 */
  let found = new Set(); try { found = new Set((localStorage.getItem('home') || '').split(',').filter(k => SPOTS[k])); } catch { /* 無痕模式 */ }
  const count = () => { $('#homeN').textContent = `發現 ${found.size}／${N}`; };
  function discover(k) { if (found.has(k)) return; found.add(k); try { localStorage.setItem('home', [...found].join(',')); } catch { /* 無痕模式 */ } count(); if (found.size === N) { tell('家裡的每個角落都找到了！'); heart(P[me].x, P[me].y - 40, 30); Music.chime(); } }
  const tell = t => { const h = $('#homeHint'); h.textContent = t; h.classList.remove('in'); void h.offsetWidth; h.classList.add('in'); };

  /* ───────── 誰在做什麼 ───────── */
  const calmDown = p => { Object.assign(p, { path: null, hug: false, shut: false, blush: false, sit: false, onBed: false, chair: false, bed: false, swing: false, guitar: false, mic: false, pat: false, z: 0, hop: 0, job: null }); };
  function stop(p) {
    const j = p.job; if (!j) return;
    for (const q of j.who) calmDown(q); PETS.forEach(q => { q.held = false; }); tv = 0; if (Music.debug().song !== 'love') Music.play('love');
    if (talkP && j.who.includes(talkP)) { talkP = null; talkT = 0; bub.hidden = true; }
  }
  function start(gen, who, byUser) { who.forEach(stop); const j = { gen, who, byUser }; for (const p of who) { calmDown(p); p.job = j; } gen.next(); duoIn = rand(5, 11); return j; }
  const both = (f, byUser) => { const a = P[me], b = P[1 - me]; start(f(a, b), byUser || Math.random() < .5 ? [a, b] : [b, a], byUser); };
  function act(k) { if (k === 'kiss' && Math.random() < .3) k = 'forehead'; both(DUO[k], true); }
  function use(k, extra) { const s = SPOTS[k]; discover(k); if (s.solo) start(s.solo(P[me], extra), [P[me]], true); else both((a, b) => s.duo(a, b, true), true); }

  function* wander(p) {
    const inside = Math.random() < (wx.rain > .3 ? 1 : .55), x = inside ? rand(34, 446) : rand(20, 460), y = inside ? rand(90, 186) : rand(212, 376);
    yield* go(p, x, y, pick(['d', 'd', 'l', 'r'])); yield* wait(rand(.8, 2.5));
    if (Math.random() < .4) yield* talk([(p.who ? '她：' : '他：') + next(p.who ? 'soloShe' : 'soloHe')]);
  }
  function think(dt) {
    const free = P.every(p => (!p.job || p.job.who.length === 1 && !p.job.byUser) && p.hold <= 0 && !p.path || p.job?.who.length === 1 && !p.job.byUser);
    if (free && festNews && !together && P[me].hold <= 0) { const k = festNews; festNews = ''; if (k === fest.key) { start(DUO.fest(P[0], P[1], k), [...P]); return; } }
    if (free && news && !together && P[me].hold <= 0) { const k = news; news = null; start(DUO.sky(P[0], P[1], k), [...P]); return; }
    if (free && P[me].hold <= 0 && (duoIn -= dt) < 0) {
      const r = Math.random(), k = r < .2 ? 'hug' : r < .37 ? 'kiss' : r < .64 ? 'chat' : r < .7 ? 'pat' : r < .75 ? 'forehead' : r < .78 ? 'lift' : r < .82 ? 'dance' : null;
      const [a, b] = Math.random() < .5 ? P : [P[1], P[0]], wet = wx.rain > .3, near = k || (clock > 21 || clock < 4) && Math.random() < .5 && 'bed' || pick(AUTO.filter(n => (n !== 'scope' || hour() === 'night' && wx.cloud < .4) && !(wet && OUTDOOR.includes(n))));   // 白天不看星星，下雨不去院子
      start(k ? DUO[k](a, b) : SPOTS[near].duo(a, b), [a, b]); return;
    }
    for (const p of P) {
      p.hold = Math.max(0, p.hold - dt); if (p.job || p.path || p.hold > 0) continue;
      if (together) { if (p.who !== me) { const m = P[me], s = p.x < m.x ? -1 : 1, d = Math.hypot(p.x - m.x, p.y - m.y); if (d > 24) p.path = route(p.x, p.y, m.x + s * 17, m.y); else p.dir = m.dir; } continue; }
      if ((p.rest -= dt) < 0) { p.rest = rand(1, 4); start2(p); }
    }
  }
  const start2 = p => { const j = { gen: wander(p), who: [p] }; calmDown(p); p.job = j; j.gen.next(); };

  /* ───────── 每一小步 ───────── */
  const keys = {};
  function step(dt) {
    T += dt; stepSky(dt); const m = P[me];
    // 方向鍵直接走
    const kx = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0), ky = (keys.ArrowDown || 0) - (keys.ArrowUp || 0);
    for (const p of P) if (p.hop > 0) { p.hop = Math.max(0, p.hop - dt * 4); p.z = Math.sin(p.hop * Math.PI) * 2; }   // 輕輕跳一下就落地
    m.byKey = false;
    if (kx || ky) { stop(m); m.path = null; m.hold = 6; if (solid[cell(m.x, m.y)]) [m.x, m.y] = mid(freeAt(m.x, m.y)); const v = 62 * dt / Math.hypot(kx, ky); if (!solid[cell(m.x + kx * v, m.y)]) m.x += kx * v; if (!solid[cell(m.x, m.y + ky * v)]) m.y += ky * v; m.dir = kx ? kx > 0 ? 'r' : 'l' : ky > 0 ? 'd' : 'u'; m.byKey = true; m.t += dt; }
    for (const p of P) if (p.path) {
      if (!p.path.length) { p.path = null; continue; }
      let left = (p.job?.byUser || p.hold > 0 || together ? 64 : 44) * dt;
      while (left > 0 && p.path?.length) { const [x, y] = p.path[0], dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d > .5) p.dir = Math.abs(dx) > Math.abs(dy) * .8 ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'; if (d <= left) { p.x = x; p.y = y; left -= d; p.path.shift(); } else { p.x += dx / d * left; p.y += dy / d * left; left = 0; } }
      p.t += dt; if (!p.path.length) p.path = null;
    }
    for (const j of new Set(P.map(p => p.job))) if (j && j.gen.next(dt).done) { stop(j.who[0]); j.who.forEach(p => { p.rest = rand(1, 3); }); }
    think(dt);
    if (talkT > 0 && (talkT -= dt) <= 0) { bub.hidden = true; talkP = null; }
    for (const q of PETS) {
      q.t += dt; q.happy = Math.max(0, q.happy - dt); if (q.held) { q.moving = false; continue; }
      const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy); q.moving = d > 1;
      if (q.moving) { const v = Math.min(d, (q.k === 'shiba' ? 40 : 24) * dt); q.x += dx / d * v; q.y += dy / d * v; if (Math.abs(dx) > 1) q.flip = dx < 0; }
      else if (q.k === 'shiba' && !q.way?.length && q.nap > 0) q.nap -= dt;
      else if ((q.rest -= dt) < 0) { q.rest = rand(2, 8); if (q.k === 'shiba') { if (q.way?.length) { [q.tx, q.ty] = q.way.shift(); q.rest = 0; continue; } const m = pick(P), [x, y] = Math.random() < .6 ? [m.x + pick([-26, 26]), m.y + 6] : pick([[122, 150], [300, 150], [350, 170], [249, 230], [80, 260]]); q.way = route(q.x, q.y, x, y); q.rest = q.way.length ? 0 : 2; q.nap = rand(3, 8); continue; } for (let i = 0; i < 8; i++) { const x = q.x + rand(-70, 70), y = q.y + rand(-45, 45); if (y > 206 && !solid[cell(x, y)] && clear(q.x, q.y, x, y)) { q.tx = x; q.ty = y; break; } } }
    }
    for (const f of fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.l -= dt; } fx = fx.filter(f => f.l > 0);
    if (together && !m.job && Math.random() < dt * .7) heart((P[0].x + P[1].x) / 2, m.y - 40);
    if (hour() === 'day' && wx.rain < .3 && Math.random() < dt * (.8 + wx.wind * 5)) fx.push({ k: 'petal', x: rand(40, 110), y: rand(230, 262), vx: rand(2, 9) + wx.wind * rand(30, 60), vy: rand(7, 13), l: 4, c: '#f9c6d1' });
    if (Math.random() < wx.wind * dt * 9) { const [vx, vy] = view(); fx.push({ k: 'leaf', x: vx - 4, y: Math.max(206, vy + rand(0, VH)), vx: rand(60, 100), vy: rand(4, 16), l: 7, c: pick(['#8cc46f', '#e8a24a', '#f9c6d1', '#d9c46a']) }); }
    const j = m.job && m.job.who.length > 1, tx = j ? (P[0].x + P[1].x) / 2 : m.x, ty = (j ? (P[0].y + P[1].y) / 2 : m.y) - 20, k = Math.min(1, dt * 3.2);
    camX += (tx - camX) * k; camY += (ty - camY) * k;
  }
  const view = () => [W + 16 <= VW ? (W - VW) / 2 : lim(camX - VW / 2, -8, W + 8 - VW), H + 78 <= VH ? (H - VH) / 2 : lim(camY - VH / 2, -112 / Z, H + 44 - VH)];

  /* ───────── 畫 ───────── */
  const R = (q, x, y, w, h) => box(c, q, x, y, w, h);
  function person(p) {
    const s = look(wearOf(p.who), p.who), side = p.dir === 'l' || p.dir === 'r', walking = p.path || p.byKey, f = walking ? Math.floor(p.t * 7) % 4 : 0, key = side ? 'r' : p.dir;
    const bob = walking && f % 2 ? .5 : 0, sway = p.swing ? Math.sin(T * 2.2) * 1.5 : 0, x = Math.round(p.x * 2) / 2, y = Math.round((p.y - p.z - bob) * 2) / 2 + sway;
    if (p.bed) {   // 躺在床上：只看得到頭，被子蓋在上面
      const turn = p.dir === 'l' || p.dir === 'r'; c.save(); c.translate(x, 0); if (p.dir === 'l') c.scale(-1, 1);
      c.drawImage(turn ? s.r[0] : s.d[0], 0, 10, 108, 52, -CX[p.who] / 2, 66, 54, 26); lids(s, p, 0, 61, turn); c.restore(); return;
    }
    if (p.onBed) { c.fillStyle = 'rgba(40,24,70,.22)'; c.fillRect(x - 9, p.y - 1, 18, 3); }   // 棉被上壓出的影子
    else if (!p.swing && !p.chair) { c.fillStyle = 'rgba(40,24,40,.22)'; c.fillRect(x - 8, p.y - 1, 16, 2); c.fillRect(x - 6, p.y - 2, 12, 4); }
    const cut = p.onBed || p.chair ? 12 : p.sit ? 8 : 0, drop = p.sit ? (p.swing ? -5 : 0) : 0;
    c.save(); c.translate(x, y + drop); if (p.dir === 'l') c.scale(-1, 1);
    const img = side && !walking ? p.hug || p.pat ? s.bare : s.r[0] : s[key][f];
    c.drawImage(img, 0, 0, 108, 90 - cut, -CX[p.who] / 2, -45 + cut / 2, 54, 45 - cut / 2);
    if (p.chair) { R(dark(s.thigh), -4, -1, 11, 3); R(s.thigh, -4, -3, 10, 4); R(dark(s.shin), 4, 1, 1, 7); R(s.shin, 5, 1, 3, 7); R(s.shoe, 4, 8, 6, 2); }   // 側坐：大腿往前、小腿往下
    c.translate(0, cut / 2); if (p.dir !== 'u') lids(s, p, 0, -45, side);
    if (p.mic) { R(INK, 5, -17, 3, 6); R('#c9c4d4', 5, -18, 3, 3); }
    if (p.guitar) { c.save(); c.translate(1, -9); c.rotate(-1.15); c.drawImage(A.guitar, -7, -22); c.restore(); R(s.skin, -6 + Math.round(Math.sin(T * 12)), -9, 3, 3); }
    c.restore();
  }
  function lids(s, p, x, y, side) {
    const e = EYES[side ? 'r' : 'd'][p.who], o = x - CX[p.who] / 2, blink = p.shut || (T * .9 + p.who * 1.7) % 3.6 < .13;
    if (blink) for (const [a, b, w, h] of e) { R(s.skin, o + a / 2, y + b / 2, w / 2, h / 2); R('#6b3a2c', o + a / 2, y + b / 2 + h / 4, w / 2, 1); }
    if (p.blush || p.hug) for (const [a, b, w, h] of e) { c.globalAlpha = .75; R('#f58f8f', o + a / 2 + (side ? -1 : 0), y + b / 2 + h / 2, w / 2, 1.5); c.globalAlpha = 1; }
  }
  // 抱抱、摸頭時伸出來的手：從他的肩膀連過去，一格一格彎，只有下緣一條陰影，最後兩格是手掌
  const dark = q => { const v = q.match(/\d+/g).map(n => Math.round(n * .7)); return `rgb(${v})`; };
  function arm(s, x, y, d, curve) {
    curve.forEach((v, i) => { const q = i > curve.length - 3 ? s.skin : s.sleeve, a = d > 0 ? x + i : x - i - 1, h = i === curve.length - 1 ? 2 : 3 + Math.max(0, (curve[i - 1] ?? v) - v); R(q, a, y + v, 1, h); R(dark(q), a, y + v + h - 1, 1, 1); });
  }
  function arms() {
    const [he, she] = P, s = look(wearOf(0), 0), d = he.dir === 'r' ? 1 : -1, x = Math.round(he.x) - d * 2, y = Math.round(he.y) - 14 + (he.onBed ? 6 : 0);
    if (he.path || she.path) return;
    if (he.pat) arm(s, x, y, d, [0, 1, 1, 1, 0, -1, -3, -5, -8, -11, -13, -15, -16, -16, -16].map((v, i) => i > 10 ? v + Math.round(Math.sin(T * 8)) : v));
    else if (he.hug && she.hug) arm(s, x + d, y + 1, d, [0, 0, 1, 1, 1, 1, 0].map((v, i) => v - Math.round(she.z * i / 14)));   // 短短的手，輕輕搭在她身上
  }
  function pet(q) {
    const x = Math.round(q.x), y = Math.round(q.y); c.fillStyle = 'rgba(40,24,40,.2)'; c.fillRect(x - 9, y - 1, 18, 2);
    const f = q.moving ? 1 + Math.floor(q.t * 7) % 4 : 0, hop = q.happy > 0 ? Math.abs(Math.sin(q.t * 7)) * 3 : q.k === 'shiba' && q.moving ? Math.abs(Math.sin(q.t * 8)) * 2 : 0;
    const img = q.k === 'shiba' ? Sprites.shibas[Math.floor(q.t * (q.happy ? 9 : 4)) % 2] : Sprites.pets[q.i][f], cx = q.k === 'tiger' ? 20 : 16.5, flip = q.k === 'tiger' ? q.flip : q.k === 'lamb' ? !q.flip : false;
    c.save(); c.translate(x, y - Math.round(hop)); if (flip) c.scale(-1, 1); c.drawImage(img, -cx, -31, 32, 31); c.restore();
  }
  function live(f) {   // 會動的家具
    const { k, x, y } = f, t = T;
    if (k === 'bed') { if (P.some(p => p.bed)) { P.forEach(p => p.bed && person(p)); c.drawImage(A.bed, 0, 32, 56, 36, x, y - 36, 56, 36); } }
    if (k === 'lamp' && !lampOn) R('#a3927a', x + 3, y - 25, 8, 7);
    if (k === 'tv' && tv) { const a = Math.floor(t * 2); if (tv === 2) { R('#5a3f8f', x + 7, y - 36, 38, 21); for (let i = 0; i < 4; i++) Pixel.note(c, x + 11 + i * 9, y - 30 + (a + i) % 3 * 2, HEART[(i + a) % 3]); R('#fff6e6', x + 12, y - 18, 28, 1); R('#ec7f6c', x + 12, y - 18, t * 9 % 28, 1); } else { R(['#6fa8d8', '#e8a27c', '#7a6bb0'][Math.floor(t / 3) % 3], x + 7, y - 36, 38, 21); R('#7fbb75', x + 7, y - 21, 38, 6); R('#fff6d8', x + 34, y - 33, 5, 5); Pixel.heart(c, x + 20, y - 30 + a % 2, '#fff6e6'); } }
    if (k === 'xtree' && corner() === 'xtree') [[8, 14], [17, 13], [12, 20], [6, 24], [19, 23], [10, 29], [17, 30], [3, 31], [22, 31]].forEach(([a, b], i) => R((i + Math.floor(t * 2)) % 3 ? ['#d95f50', '#ffd76a', '#8fb4ff'][i % 3] : '#fff6d8', x + a, y - 42 + b, 2, 2));
    if (k === 'table' && dish) { for (const a of [5, 29]) { R('#fffaf0', x + a, y - 22, 9, 5); R(['#e8a27c', '#ffd58a', '#8cc46f'][dish - 1], x + a + 2, y - 23, 5, 4); } if (!fest.cake) R('#d95f50', x + 19, y - 24, 4, 5); if (Math.floor(t * 2) % 2) R('#ffffffaa', x + 9, y - 28, 1, 3); else R('#ffffffaa', x + 33, y - 28, 1, 3); }
    if (k === 'table' && fest.cake) A.cake(R, x + 12, y - 17, t);
    if (k === 'swing') { const s = P.some(p => p.swing) ? Math.sin(t * 2.2) * 1.5 : 0; for (const a of [7, 48]) R('#8a8496', x + a, y - 41, 1, 24 + s); R(INK, x + 5, y - 18 + s, 46, 7); R('#d99a62', x + 6, y - 17 + s, 44, 5); }
    if (k === 'logs' && (fire || darkness > .5) && wx.rain < .4) for (const [a, w, q, h] of [[4, 14, '#ec7f4c', 13], [6, 10, '#ffb04a', 10], [8, 6, '#fff0a0', 6]]) for (let i = 0; i < w; i += 2) { const z = Math.round(h * (1 - Math.abs(i / w - .45)) * (.75 + Math.sin(t * 9 + i * 1.7) * .25)); R(q, x + a + i, y - 6 - z, 2, z); }
  }
  /* ───────── 天氣的畫面 ───────── */
  const outdoors = (ox, oy) => { c.beginPath(); c.rect(ox, oy, VW + 1, VH + 1); c.rect(15, 15, 450, 186); };   // 屋子裡不會下雨
  const tops = {}; // 院子東西頂端的積雪：每一直行最上面那幾格變白
  const snowTop = k => tops[k] ||= art(A[k].width, A[k].height, (r, q) => { const { width: w, height: h } = A[k], d = A[k].getContext('2d').getImageData(0, 0, w, h).data; for (let x = 0; x < w; x++) for (let y = 0; y < h * .7; y++) if (d[(y * w + x) * 4 + 3]) { const n = k === 'sakura' ? 5 + x * 7 % 4 : 2; r('#ffffff', x, y, 1, n); r('#d5e0f2', x, y + n, 1, 1); break; } });
  function weather(ox, oy) {
    if (wx.rain + wx.snow < .03) return; c.save(); outdoors(ox, oy); c.clip('evenodd'); const w = VW + 20, h = VH + 20, wrap = (v, n) => (v % n + n) % n;
    if (wx.rain > .03) { const n = Math.round(w * h / 420 * wx.rain); for (let i = 0; i < n; i++) { const s = 210 + i % 5 * 26, x = ox + wrap(i * 61.7 - T * 34 - ox, w) - 10, y = oy + wrap(i * 47.3 + T * s - oy, h) - 10; R('rgba(222,238,252,.6)', Math.round(x), Math.round(y), 1, 6); }
      for (let i = 0; i < n / 3; i++) { const u = (T * 2.2 + i * .37) % 1, k = Math.floor(T * 2.2 + i * .37), x = ox + wrap(i * 97.3 + k * 53, w) - 10, y = oy + wrap(i * 71.9 + k * 89, h) - 10; R('rgba(232,244,255,.6)', Math.round(x - u * 2), Math.round(y), 1 + Math.round(u * 4), 1); } }
    if (wx.snow > .03) { const n = Math.round(w * h / 520 * wx.snow); for (let i = 0; i < n; i++) { const s = 16 + i % 6 * 5, x = ox + wrap(i * 61.7 + Math.sin(T * .8 + i) * 7 - ox, w) - 10, y = oy + wrap(i * 47.3 + T * s - oy, h) - 10, z = i % 4 ? 1 : 2; R('#ffffff', Math.round(x), Math.round(y), z, z); } }
    c.restore();
  }
  /* 上面的時鐘和天氣圖示 */
  const skyI = $('#homeSkyI'), SUN = (r, q = '#ffc94a') => { oval(r, q, 9, 8, 4, 4); for (const [x, y] of [[8, 0], [8, 14], [1, 7], [15, 7], [3, 2], [13, 2], [3, 12], [13, 12]]) r(q, x, y, 2, 2); }, CLOUD = (r, q = '#a9b8c8') => { oval(r, q, 6, 7, 4, 3); oval(r, q, 11, 6, 5, 4); r(q, 2, 7, 15, 4); };
  const ICON = { sun: r => { if (hour() === 'night') { oval(r, '#f0b838', 9, 8, 6, 6); oval(r, '#fffaf0', 12, 6, 5, 5); } else SUN(r, hour() === 'dusk' ? '#ee8b58' : undefined); }, cloud: r => CLOUD(r), rain: r => { CLOUD(r); for (const x of [4, 9, 14]) r('#5f86d8', x, 12, 1, 3); }, snow: r => { CLOUD(r, '#b9c9dc'); for (const [x, y] of [[4, 12], [9, 14], [13, 12]]) r('#6fa0e0', x, y, 2, 2); }, wind: r => { r('#7fa8b8', 2, 4, 11, 2); r('#7fa8b8', 12, 2, 2, 3); r('#7fa8b8', 4, 8, 13, 2); r('#7fa8b8', 1, 12, 9, 2); r('#8cc46f', 13, 12, 3, 2); }, bow: r => ['#ec7f6c', '#ffc94a', '#8cc46f', '#7fb0ee'].forEach((q, i) => { for (let a = 0; a <= 40; a++) { const t = a / 40 * Math.PI; r(q, Math.round(9 - Math.cos(t) * (8 - i * 1.4)), Math.round(13 - Math.sin(t) * (10 - i * 1.6)), 1, 1); } }) };
  function face() {
    const m = Math.floor(clock * 60), t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; $('#homeTime').textContent = t;
    const k = sky + hour(); if (k === shown) return; shown = k; $('#homeDate').textContent = fest.name ? `${date.getMonth() + 1}/${date.getDate()} ${fest.name}` : HomeDate.text(date); const q = skyI.getContext('2d'); q.clearRect(0, 0, 19, 17); ICON[sky]((z, x, y, w, h) => box(q, z, x, y, w, h)); $('#homeSky').setAttribute('aria-label', `現在天氣：${SKIES[sky]}，按一下換天氣`);
  }
  $('#homeSky').onclick = () => { const l = Object.keys(SKIES); setSky(l[(l.indexOf(sky) + 1) % l.length]); Music.blip('G5', .08); tell({ sun: '出太陽了', cloud: '雲變多了', rain: '下雨了', snow: '下雪了', wind: '起風了', bow: '出彩虹了' }[sky]); };

  /* 月曆：看日期、回到過過的節日，最多只到今天 */
  const cal = $('#homeCal'), jump = (d, h) => { setDate(d); if (h.at) clock = h.at; else clock = 9; if (fest.key && HOME_TALK['f_' + fest.key]) festNews = fest.key; P.forEach(p => { if (!p.job?.byUser) stop(p); p.hold = 0; p.path = null; }); cal.close(); };
  function openCal() {
    $('#calDate').textContent = `${date.getFullYear()} 年 ${HomeDate.text(date)}`; const n = HomeDate.count(date); $('#calNote').textContent = [fest.name, n > 0 && fest.key !== 'hundred' ? `在一起第 ${n} 天` : ''].filter(Boolean).join('・');
    $('#calList').replaceChildren(...HomeDate.past().map(([d, h]) => { const b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.setAttribute('aria-pressed', +d === +date); s.textContent = `${d.getFullYear() === HomeDate.today().getFullYear() ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()}`; b.append(h.name, s); b.onclick = () => jump(d, h); return b; }));
    $('#calPrev').disabled = date <= HomeDate.first; $('#calNext').disabled = date >= HomeDate.today(); cal.showModal(); $('#calList').scrollTop = 0;
  }
  $('#homeDate').onclick = openCal; $('#calClose').onclick = () => cal.close(); $('#calToday').onclick = () => jump(HomeDate.today(), {}); $('#calPrev').onclick = () => jump(HomeDate.add(date, -1), {}); $('#calNext').onclick = () => jump(HomeDate.add(date, 1), {}); cal.addEventListener('click', e => { if (e.target === cal) cal.close(); });

  function draw() {
    face();
    const [vx, vy] = view(), ox = Math.round(vx * 2) / 2, oy = Math.round(vy * 2) / 2;
    c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false;
    c.save(); c.translate(-ox, -oy);
    for (let y = Math.floor(oy / 64) * 64; y < oy + VH; y += 64) for (let x = Math.floor(ox / 64) * 64; x < ox + VW; x += 64) c.drawImage(grass, x, y);
    c.drawImage(land, 0, 0); if (Sprites.loading) { c.restore(); return; }
    if (wx.frost > .02) { c.save(); outdoors(ox, oy); c.ellipse(396, 330, 54, 29, 0, 0, 7); c.clip('evenodd'); c.globalAlpha = wx.frost * .8; R('#f4f8ff', ox, oy, VW + 1, VH + 1); c.globalAlpha = wx.frost; for (let i = 0; i < 60; i++) R('#d5e0f2', i * 83 % 474, 206 + i * 47 % 188, 4, 1); c.restore(); }
    if (wx.bow > .03) { c.save(); outdoors(ox, oy); c.clip('evenodd');
    if (wx.bow > .03) ['#ec7f6c', '#f3a85a', '#ffe08a', '#8cc46f', '#7fb0ee', '#b79be6'].forEach((q, i) => { c.globalAlpha = wx.bow * .5; c.strokeStyle = q; c.lineWidth = 5; c.beginPath(); c.arc(240, 420, 206 - i * 5, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1;
    c.restore(); }
    const mode = hour(), glass = { day: ['#9fd4f0', '#d8f0f4'], dusk: ['#ee8b78', '#ffd07f'], night: ['#1c2650', '#3a4680'] }[mode].map((q, i) => wx.cloud > .4 ? mode === 'night' ? ['#232a44', '#3b4460'][i] : ['#8fa0b2', '#b9c4cc'][i] : q);
    for (const [x, y] of WINDOWS) { R(INK, x, y, 24, 20); R('#fffaf0', x + 1, y + 1, 22, 18); R(glass[0], x + 3, y + 3, 18, 14); R(glass[1], x + 3, y + 11, 18, 6); if (wx.bow > .5) ['#ec7f6c', '#ffd58a', '#8cc46f', '#8fb4ff'].forEach((q, i) => R(q, x + 3, y + 6 + i, 18, 1)); if (wx.cloud > .4) { if (sky !== 'cloud') for (let i = 0; i < 5; i++) R(sky === 'snow' ? '#fff' : '#dcebfa', x + 4 + i * 4, y + 3 + Math.floor(T * (sky === 'snow' ? 6 : 26) + i * 5) % (sky === 'snow' ? 13 : 11), 1, sky === 'snow' ? 1 : 3); } else if (mode === 'night') { R('#fff0b8', x + 14, y + 5, 4, 4); R('#fff', x + 6, y + 6, 1, 1); R('#fff', x + 9, y + 10, 1, 1); } else R('#fff3b0', x + 14, y + (mode === 'day' ? 5 : 10), 4, 4); R('#fffaf0', x + 11, y + 2, 2, 16); R('#e59a86', x - 1, y - 1, 5, 16); R('#e59a86', x + 20, y - 1, 5, 16); R('#c98d6b', x - 2, y - 2, 28, 2); }
    if (fest.flags) A.flags(R, fest.flags); if (fest.hang) A.hang(R, fest.hang, T);
    if (fest.key === 'moon' && mode === 'night' && wx.cloud < .5) { oval(R, '#ffe9a0', 392, 332, 11, 9); oval(R, '#fff6d0', 390, 330, 7, 5); }   // 池塘裡的滿月
    R(INK, 243, 27, 12, 12); R('#fffaf0', 244, 28, 10, 10); for (const [a, l, q] of [[clock / 12, 2.6, INK], [clock, 4, '#d95f50']]) for (let i = 0; i <= l; i++) R(q, Math.round(248.5 + Math.sin(a * Math.PI * 2) * i), Math.round(32.5 - Math.cos(a * Math.PI * 2) * i), 1, 1);
    // 池塘裡的魚和水光
    for (let i = 0; i < 4; i++) { const a = T * (.3 + i * .05) + i * 1.7, x = Math.round(394 + Math.cos(a) * (18 + i * 5)), y = Math.round(332 + Math.sin(a) * (7 + i * 2)), l = Math.sin(a) > 0 ? 1 : -1; R(['#f0904a', '#fff6e6', '#ec7f6c', '#ffd58a'][i], x - 2, y, 5, 2); R('#fff6e6', x + l * -4 + (l < 0 ? 1 : 0), y, 2, 2); } for (let i = 0; i < 5; i++) if (Math.floor(T * 1.5 + i * 2) % 3) R('#c4e6f4', 366 + i * 13, 324 + i * 7 % 17, 5, 1);
    const list = [...F.map(f => [f.y, () => { if (f.k === 'swing') { live(f); c.drawImage(f.img, f.x, f.y - f.img.height); if (wx.frost > .05) { c.globalAlpha = wx.frost; R('#ffffff', f.x + 1, f.y - 46, 54, 2); c.globalAlpha = 1; } } else { const img = f.k === 'xtree' ? A[corner()] : f.img; if (f.k !== 'guitar' || !P[0].guitar) c.drawImage(img, f.x, f.y - img.height); live(f); if (wx.frost > .05 && f.y > 203 && f.k !== 'logs') { c.globalAlpha = wx.frost; c.drawImage(snowTop(f.k), f.x, f.y - f.img.height); c.globalAlpha = 1; } } }]), ...P.filter(p => !p.bed).map(p => [p.y + (p.chair ? 12 : p.onBed ? 15 : p.swing ? 5 : p.sit && p.y < 200 ? 3 : 0) + p.who * .1, () => person(p)]), ...PETS.map(q => [q.y, () => pet(q)])];
    if (P.some(p => (p.hug || p.pat) && !p.path)) list.push([Math.max(P[0].y, P[1].y) + (P[0].onBed ? 15.5 : .5), arms]);
    // 節日的東西：門口兩邊、院子、氣球
    if (fest.door) for (const x of [227, 271]) list.push([214, () => { const i = A[fest.door]; c.drawImage(i, x - i.width / 2, 214 - i.height); }]);
    if (fest.yard) { const i = A[fest.yard]; if (fest.yard === 'arch') { list.push([292, () => c.drawImage(i, 223, 292 - i.height)]); } else list.push([306, () => { c.fillStyle = 'rgba(40,24,40,.2)'; c.fillRect(300, 304, 20, 3); c.drawImage(i, 297, 306 - i.height + (fest.yard === 'ghost' ? Math.round(Math.sin(T * 2) * 2) - 4 : 0)); }]); }
    if (fest.balloon) [[212, 104], [286, 108], [346, 128], [440, 128], [112, 92], [118, 95]].forEach(([x, y], i) => list.push([y, () => A.balloon(R, x, y, fest.balloon[i % fest.balloon.length], T, i)]));
    // 在院子淋到雨就撐傘，靠近時一起撐一把
    if (wx.rain > .25) { const out = P.filter(p => p.y > 203 && !p.bed), up = (x, y) => list.push([y + .7, () => Pixel.umbrella(c, Math.round(x), Math.round(y) - 45, lim(wx.rain * 1.5, 0, 1))]); if (out.length === 2 && Math.abs(P[0].x - P[1].x) < 32 && Math.abs(P[0].y - P[1].y) < 14) up((P[0].x + P[1].x) / 2, Math.max(P[0].y, P[1].y)); else out.forEach(p => up(p.x, p.y)); }
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    for (let i = 0; i < 3; i++) if (mode !== 'night' && wx.rain + wx.snow + wx.wind < .4) Pixel.butterfly(c, Math.round(414 + Math.sin(T * .7 + i * 2) * 26), Math.round(212 + Math.sin(T * 1.6 + i) * 9), ['#8fb4ff', '#ffd58a', '#f3a3b5'][i], Math.floor(T * 6 + i) % 2);
    // 晚上：整個變暗，燈和火的旁邊亮
    weather(ox, oy);
    { const m3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), k = darkness, day = [255, 255, 255], warm = [246, 194, 172], blue = [161, 166, 215], g = 1 - wx.cloud * .17, q = (k < .5 ? m3(day, warm, k * 2) : m3(warm, blue, k * 2 - 1)).map((v, i) => Math.round(v * (i === 2 ? (1 + g) / 2 : g)));
      if (k > .01 || wx.cloud > .02) { c.globalCompositeOperation = 'multiply'; R(`rgb(${q})`, ox, oy, VW + 1, VH + 1); c.globalCompositeOperation = 'source-over'; } }
    if (darkness > .02) {      c.globalCompositeOperation = 'screen'; const glow = (x, y, r, q) => { for (let i = 1; i <= 4; i++) { c.globalAlpha = .13 * darkness; oval((z, a, b, w, h) => R(z, a, b, w, h), q, x, y, Math.round(r * i / 4), Math.round(r * i / 5)); } c.globalAlpha = 1; };
      if (lampOn) glow(101, 62, 52, '#c98a3c'); glow(249, 96, 74, '#b87a3a'); glow(392, 100, 62, '#b88a4a'); if (fest.key === 'moon' && wx.cloud < .5) glow(391, 331, 24, '#c8a850'); if (corner() === 'xtree') glow(306, 80, 24, '#b86a4a'); if (fest.hang === 'lantern' || fest.door === 'pumpkin') { glow(227, 206, 20, '#c8642c'); glow(271, 206, 20, '#c8642c'); } if (wx.rain < .4) glow(150, 356, 46 + Math.round(Math.sin(T * 7)), '#d0702c');
      c.globalCompositeOperation = 'source-over'; if (mode === 'night' && wx.rain + wx.snow < .4) for (let i = 0; i < 12; i++) { const a = Math.sin(T * 1.3 + i * 2.1); if (a > 0) { c.globalAlpha = a; R('#f4ff9a', Math.round(40 + i * 36 + Math.sin(T * .5 + i) * 14), Math.round(250 + i * 47 % 120 + Math.cos(T * .6 + i) * 9), 2, 2); } } c.globalAlpha = 1;
    }
    for (const f of fx) {
      c.globalAlpha = lim(f.l * 1.5, 0, 1); const x = Math.round(f.x), y = Math.round(f.y);
      if (f.k === 'heart') { if (f.huge) { c.save(); c.translate(x, y); c.scale(2, 2); Pixel.heart(c, -3, -3, f.c); c.restore(); } else Pixel.heart(c, x, y, f.c, !f.big); }
      else if (f.k === 'note') Pixel.note(c, x, y, f.c); else if (f.k === 'z') { R(f.c, x, y, 5, 1); R(f.c, x + 3, y + 1, 1, 1); R(f.c, x + 2, y + 2, 1, 1); R(f.c, x + 1, y + 3, 1, 1); R(f.c, x, y + 4, 5, 1); }
      else if (f.k === 'steam') oval(R, '#ffffff', x, y, 2, 1); else if (f.k === 'star') { R(f.c, x - 1, y, 3, 1); R(f.c, x, y - 1, 1, 3); } else if (f.k === 'shoot') { for (let i = 0; i < 14; i++) { c.globalAlpha = (1 - i / 14) * lim(f.l * 2, 0, 1); R(f.c, x - i * 2, Math.round(y - i * .38), 2, 1); } } else R(f.c, x, y, 2, f.k === 'drop' ? 3 : 1);
    } c.globalAlpha = 1;
    // 你操控的人頭上有小箭頭；滑鼠指到的家具有框
    const m = P[me]; if (!m.job || m.job.who.length < 2) { const y = Math.round(m.y - (wx.rain > .25 && m.y > 203 ? 50 : 43) + Math.sin(T * 4)); R(INK, m.x - 4 | 0, y - 5, 8, 3); R('#ffd58a', (m.x - 4 | 0) + 1, y - 4, 6, 1); R(INK, (m.x - 4 | 0) + 1, y - 2, 6, 1); R('#ffd58a', (m.x - 4 | 0) + 2, y - 3, 4, 1); R(INK, (m.x - 4 | 0) + 3, y - 1, 2, 1); }
    c.restore();
    // 對話框跟著說話的人
    if (talkP) { const x = (talkP.x - vx) * Z, top = (talkP.bed ? 60 : talkP.y - talkP.z - (wx.rain > .25 && talkP.y > 203 ? 47 : 40)) - vy, off = x < -20 || x > VW * Z + 20 || top < -20 || top > VH + 20, w = bub.offsetWidth, l = lim(x - w / 2, 10, Math.max(10, dlg.clientWidth - w - 10)); bub.style.visibility = off ? 'hidden' : ''; bub.style.transform = `translate(${l}px, ${Math.max(66 + bub.offsetHeight, top * Z - 9)}px) translateY(-100%)`; bub.style.setProperty('--tail', lim(x - l, 14, w - 14) + 'px'); }
  }
  function size() { const w = dlg.clientWidth, h = dlg.clientHeight; Z = w < 760 || h < 520 ? 2 : 3; VW = Math.ceil(w / Z); VH = Math.ceil(h / Z); cv.width = VW * 2; cv.height = VH * 2; cv.style.width = VW * Z + 'px'; cv.style.height = VH * Z + 'px'; }
  function loop(now) {
    if (!on) return; raf = requestAnimationFrame(loop); if (Album.on || Words.on) { last = now; return; }   // 看相簿、看信時家裡先停住，不用畫
    let rest = Math.min(.3, (now - last) / 1000 || 0); last = now;
    if (cal.open) rest = 0;   // 看月曆時時間先停
    while (rest > 0) { const dt = Math.min(.05, rest); rest -= dt; step(dt); }
    if (now - drawn > 28) { drawn = now; draw(); }
  }

  /* ───────── 點、鍵盤、按鈕 ───────── */
  function at(e) { const b = cv.getBoundingClientRect(), [vx, vy] = view(), x = (e.clientX - b.left) / Z + vx, y = (e.clientY - b.top) / Z + vy; return [x, y]; }
  function what(x, y) {
    for (const p of P) if (p.who !== me && !p.bed && Math.abs(x - p.x) < 11 && y < p.y + 2 && y > p.y - 38) return ['person'];
    for (const q of PETS) if (Math.abs(x - q.x) < 14 && y < q.y + 4 && y > q.y - 22) return [q.k];
    for (const [a, b] of WINDOWS) if (x > a - 2 && x < a + 26 && y > b - 4 && y < b + 22) return ['window', a];
    for (const [k, s] of Object.entries(SPOTS)) if (s.hit && k !== 'window' && x >= s.hit[0] && x <= s.hit[2] && y >= s.hit[1] && y <= s.hit[3]) return [k];
    return null;
  }
  cv.addEventListener('pointerdown', e => {
    if (!on || !e.isPrimary) return; e.preventDefault(); const [x, y] = at(e), w = what(x, y);
    if (w?.[0] === 'person') { act(pick(['hug', 'kiss', 'chat', 'pat', 'dance'])); return; }
    if (w) { fx.push({ k: 'star', x, y, vx: 0, vy: -6, l: .8, c: '#ffd76a' }); Music.blip('E5', .08); use(...w); return; }
    const p = P[me]; stop(p); calmDown(p); p.path = route(p.x, p.y, x, y); p.hold = 7; fx.push({ k: 'heart', x: x - 2, y: y - 2, vx: 0, vy: -4, l: .7, c: '#fff6e6' });
  });
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const w = what(...at(e)), tag = $('#homeTag'); cv.style.cursor = w ? 'pointer' : ''; tag.hidden = !w; if (w) { tag.textContent = w[0] === 'person' ? P[1 - me].who ? '婷' : '誠' : SPOTS[w[0]].name; tag.style.transform = `translate(${lim(e.clientX + 14, 0, innerWidth - 110)}px, ${e.clientY + 16}px)`; } });
  cv.addEventListener('pointerleave', () => { $('#homeTag').hidden = true; });
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  dlg.addEventListener('contextmenu', e => e.preventDefault());
  const KEY = { w: 'ArrowUp', a: 'ArrowLeft', s: 'ArrowDown', d: 'ArrowRight' };
  dlg.addEventListener('keydown', e => {
    if (!on || cal.open) return; const k = KEY[e.key.toLowerCase()] || e.key; if (/^Arrow/.test(k)) { e.preventDefault(); keys[k] = 1; return; }
    if ((k === 'Enter' || k === ' ') && !e.target.closest('button')) {   // 對最近的東西按 Enter
      e.preventDefault(); const p = P[me]; let best = null, d = 34;
      const near = (n, x, y) => { const q = Math.hypot(x - p.x, y - p.y); if (q < d) { d = q; best = n; } };
      near(['person'], P[1 - me].x, P[1 - me].y); PETS.forEach(q => near([q.k], q.x, q.y)); WINDOWS.forEach(([a]) => near(['window', a], a + 12, 70));
      for (const [n, s] of Object.entries(SPOTS)) if (s.hit && n !== 'window') near([n], lim(p.x, s.hit[0], s.hit[2]), lim(p.y, s.hit[1], s.hit[3]));
      if (best) best[0] === 'person' ? act('chat') : use(...best);
    }
  });
  dlg.addEventListener('keyup', e => { keys[KEY[e.key.toLowerCase()] || e.key] = 0; });
  const release = () => { for (const k in keys) keys[k] = 0; }; addEventListener('blur', release); document.addEventListener('visibilitychange', release);
  dlg.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => act(b.dataset.act); });
  $('#homeHand').onclick = () => { together = !together; $('#homeHand').setAttribute('aria-pressed', together); if (together) { stop(P[me]); stop(P[1 - me]); speak(P[1 - me], me ? '牽好，去哪都跟著妳' : '牽好，去哪都跟著你'); } };
  const label = () => { $('#homeWho').textContent = `我是${me ? '婷' : '誠'}`; $('#homeWho').setAttribute('aria-label', `現在操控${me ? '婷' : '誠'}，按一下換人`); };
  $('#homeWho').onclick = () => { me = 1 - me; label(); P[me].hold = 3; };
  $('#homeLeave').onclick = () => dlg.close();
  addEventListener('resize', () => { if (on) size(); });
  dlg.addEventListener('close', () => { on = false; cancelAnimationFrame(raf); release(); P.forEach(stop); bub.hidden = true; $('#homeTag').hidden = true; back?.(); });
  function open(done) {
    back = done; on = true; news = null; shown = ''; fx = []; P.forEach(p => { stop(p); calmDown(p); p.hold = 0; }); P[0].x = 236; P[1].x = 262; P[0].y = P[1].y = 172; P[0].dir = P[1].dir = 'd'; camX = 249; camY = 150; duoIn = 5;
    dlg.showModal(); size(); label(); count(); cv.focus({ preventScroll: true }); tell('點地板走過去，點家具一起玩'); start(talk(['她：我們回家了', '他：歡迎回家，北鼻']), P); last = performance.now(); raf = requestAnimationFrame(loop);
  }
  return { open, get on() { return on; }, debug: { P, PETS, SPOTS, DUO, step, draw, use, act, start, route, solid, cell, wx, setSky, setDate, firework, get date() { return date; }, get fest() { return fest; }, get clock() { return clock; }, get sky() { return sky; }, set time(v) { clock = { day: 12, dusk: 18, night: 22 }[v] ?? v; darkness = nightAt(clock); }, view, look } };
})();
