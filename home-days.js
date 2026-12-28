/* 我們的家：日期和節日。
   DAYS 是每個節日的擺設：corner 客廳角落、flags 牆上的三角旗、hang 牆上掛的東西、balloon 氣球、
   door 門口兩邊、yard 院子、cake 餐桌蛋糕、fire 晚上放煙火、wear 穿哪一套、at 從月曆跳過去時的時間、sky 那天的天氣。
   節日的對話在 home-talk.js，名稱是 f_ 加上節日代號。 */
const DAYS = {
  her: { name: '婷的生日', corner: 'gifts', flags: ['#ec7f6c', '#ffd58a', '#f7b6b0', '#8fb4ff'], balloon: ['#ec7f6c', '#ffd58a', '#f3a3b5'], door: 'giftS', yard: 'arch', cake: true, wear: 'party', at: 10, sky: 'sun' },
  him: { name: '誠的生日', corner: 'gifts', flags: ['#5f86d8', '#ffd58a', '#8cc4ae', '#8fb4ff'], balloon: ['#5f86d8', '#ffd58a', '#8cc4ae'], door: 'giftS', yard: 'arch', cake: true, wear: 'party', at: 10, sky: 'sun' },
  hundred: { name: '第 100 天', corner: 'n100', flags: ['#ffd58a', '#fffaf0', '#f7b6b0'], hang: 'heart', balloon: ['#ffd58a', '#fff0d0', '#f7b6b0'], door: 'rose', yard: 'arch', cake: true, fire: true, wear: 'hundred', at: 10, sky: 'sun' },
  year: { name: '在一起紀念日', corner: 'rosebig', flags: ['#f7b6b0', '#fffaf0', '#ec7f6c'], hang: 'heart', balloon: ['#ec7f6c', '#f7b6b0'], door: 'rose', yard: 'arch', cake: true, fire: true, wear: 'hundred', at: 10, sky: 'sun' },
  cny: { name: '春節', corner: 'orange', hang: 'lantern', door: 'lanternS', yard: 'cracker', fire: true, wear: 'film', at: 17, sky: 'sun' },
  eve: { name: '除夕', corner: 'orange', hang: 'lantern', door: 'lanternS', yard: 'cracker', fire: true, wear: 'film', at: 17, sky: 'sun' },
  yuan: { name: '元宵節', corner: 'orange', hang: 'lantern', door: 'lanternS', wear: 'film', at: 18, sky: 'sun' },
  love: { name: '情人節', corner: 'rosebig', hang: 'heart', balloon: ['#ec7f6c', '#f7b6b0', '#d95f50'], door: 'rose', yard: 'arch', wear: 'sakura', at: 10, sky: 'sun' },
  duan: { name: '端午節', corner: 'zong', at: 10, sky: 'sun' },
  qixi: { name: '七夕', corner: 'bamboo', hang: 'star', door: 'rose', yard: 'arch', wear: 'sunmoon', at: 18.5, sky: 'sun' },
  moon: { name: '中秋節', corner: 'rabbit', hang: 'lantern', door: 'lanternS', wear: 'sunmoon', at: 18.5, sky: 'sun' },
  ghost: { name: '萬聖節', corner: 'pumpkins', hang: 'bat', flags: ['#e8873a', '#4a3560'], door: 'pumpkin', yard: 'ghost', wear: 'zodiac', at: 17.5, sky: 'cloud' },
  xmas: { name: '聖誕節', corner: 'xtree', hang: 'bulb', flags: ['#c5443f', '#fffaf0', '#4f8363'], door: 'giftS', yard: 'snowman', wear: 'xmas', at: 16, sky: 'snow' },
  newyear: { name: '跨年', corner: 'xtree', hang: 'star', flags: ['#ffd58a', '#8fb4ff', '#fffaf0'], balloon: ['#ffd58a', '#8fb4ff', '#c4b1e4'], yard: 'cracker', fire: true, wear: 'party', at: 19.5, sky: 'sun' },
  month: { name: '交往紀念日', hang: 'heart', door: 'rose', cake: true, at: 10, sky: 'sun' },
  xseason: { name: '', corner: 'xtree', hang: 'bulb' },   // 十二月平常的日子：先擺好聖誕樹
};

/* 日期的計算。農曆節日用瀏覽器內建的農曆換算，每年都會自己對到 */
const HomeDate = (() => {
  let lunarFmt = null; try { lunarFmt = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }); } catch { /* 很舊的瀏覽器：不顯示農曆節日 */ }
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const NEW_YEAR = { 2027: [2, 6], 2030: [2, 3] };   // 瀏覽器在這兩年會差一天，直接寫正確的正月初一
  const lunar = d => { const fix = NEW_YEAR[d.getFullYear()], n = fix ? Math.round((add(d, 0) - new Date(d.getFullYear(), fix[0] - 1, fix[1], 12)) / 864e5) : 99; if (n >= -1 && n < 16) return n < 0 ? '12/30' : `1/${n + 1}`; if (!lunarFmt) return ''; const p = {}; lunarFmt.formatToParts(d).forEach(x => { p[x.type] = x.value; }); return `${p.month}/${p.day}`; };
  const first = new Date(START_DATE[0], START_DATE[1] - 1, START_DATE[2], 12);
  const count = d => Math.round((add(d, 0) - first) / 864e5) + 1;   // 在一起第幾天
  function of(d) {
    const m = d.getMonth() + 1, n = d.getDate(), k = m * 100 + n, months = (d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth();
    const hit = (key, name) => ({ key, ...DAYS[key], name: name || DAYS[key].name });
    if (k === 524) return hit('her'); if (k === 728) return hit('him'); if (count(d) === 100) return hit('hundred');
    if (n === START_DATE[2] && months >= 0 && months % 12 === 0) return hit('year', months ? `在一起 ${months / 12} 週年` : '在一起的第一天');
    if (k === 214) return hit('love'); if (k === 1031) return hit('ghost'); if (k === 1224) return hit('xmas', '平安夜'); if (k === 1225) return hit('xmas'); if (k === 1231) return hit('newyear'); if (k === 101) return hit('newyear', '元旦');
    const l = lunar(d);
    if (/^1\/[1-5]$/.test(l)) return hit('cny'); if (l === '1/15') return hit('yuan'); if (l === '5/5') return hit('duan'); if (l === '7/7') return hit('qixi'); if (l === '8/15') return hit('moon');
    if (l.startsWith('12/') && lunar(add(d, 1)) === '1/1') return hit('eve');
    if (n === START_DATE[2] && months > 0) return hit('month', `交往 ${months} 個月`);
    return m === 12 ? hit('xseason') : { key: '', name: '' };
  }
  /* 從在一起那天到今天，過過的節日，新的在前面。還沒到的日子不列出來 */
  function past() {
    const out = []; let name = '';
    for (let d = first; d <= today(); d = add(d, 1)) { const h = of(d); if (h.name && h.name !== name) out.unshift([d, h]); name = h.name; }
    return out;
  }
  const today = () => add(new Date(), 0);  const text = d => `${d.getMonth() + 1} 月 ${d.getDate()} 日（${'日一二三四五六'[d.getDay()]}）`;
  return { add, of, past, count, text, today, first };
})();

/* 節日擺設的像素圖；R、oval、slab、art 是 home.js 的畫圖工具 */
const HomeProps = (art, slab, oval, INK) => {
  const D = '#5f9f62', gift = (R, x, y, w, h, q, r) => { slab(R, x, y, w, h, q); R(r, x + (w >> 1) - 1, y + 1, 2, h - 2); R(r, x + 1, y + (h >> 1), w - 2, 1); R(INK, x + (w >> 1) - 4, y - 3, 8, 3); R(r, x + (w >> 1) - 3, y - 2, 3, 2); R(r, x + (w >> 1), y - 2, 3, 2); };
  const pump = (R, x, y, r) => { const h = Math.round(r * .8); oval(R, INK, x, y, r + 1, h + 1); oval(R, '#e8873a', x, y, r, h); oval(R, '#f3a85a', x - 1, y - 1, Math.round(r * .55), h - 1); R('#c9682a', x - (r >> 1), y - h + 2, 1, h * 2 - 4); R('#c9682a', x + (r >> 1), y - h + 2, 1, h * 2 - 4); R(INK, x - 1, y - h - 3, 3, 3); R(D, x, y - h - 3, 1, 3);
    R('#ffe27a', x - (r >> 1) - 1, y - 2, 3, 2); R('#ffe27a', x + (r >> 1) - 1, y - 2, 3, 2); R('#ffe27a', x - (r >> 1), y + 2, (r >> 1) * 2 + 1, 2); R('#e8873a', x - 1, y + 2, 1, 1); };
  const rose = (R, x, y, q = '#d95f50') => { oval(R, INK, x, y, 3, 3); oval(R, q, x, y, 2, 2); R('#f7b6b0', x - 1, y - 1, 2, 1); };
  const lant = (R, x, y) => { R('#ffd58a', x - 2, y - 6, 5, 1); oval(R, INK, x, y, 6, 5); oval(R, '#d9403a', x, y, 5, 4); R('#f08a6a', x - 3, y - 2, 1, 5); R('#f08a6a', x + 3, y - 2, 1, 5); R('#ffd58a', x, y - 2, 1, 4); R('#ffd58a', x - 1, y, 3, 1); R('#ffd58a', x - 2, y + 6, 5, 1); R('#ffd58a', x, y + 7, 1, 4); };
  return {
    vase: art(26, 42, R => { slab(R, 3, 26, 20, 15, '#b9794a', '#d99a62', '#8f5636'); R(INK, 12, 32, 2, 2); slab(R, 9, 16, 8, 11, '#8fb4e6', '#c4dcf6', '#6a90c8'); for (const [x, y, q] of [[8, 11, '#f7b6b0'], [13, 7, '#fff6e6'], [18, 11, '#ffd58a']]) { R(D, x, y + 2, 1, 5); oval(R, INK, x, y, 3, 3); oval(R, q, x, y, 2, 2); R('#e8a63c', x, y, 1, 1); } }),
    gifts: art(26, 42, R => { gift(R, 1, 26, 24, 15, '#ec7f6c', '#ffd58a'); gift(R, 4, 14, 17, 12, '#8fb4ff', '#fffaf0'); gift(R, 8, 5, 10, 9, '#ffd58a', '#d95f50'); }),
    n100: art(26, 42, R => { slab(R, 2, 30, 22, 11, '#fffaf0', 0, '#e6d3b8'); const q = '#ffc94a', b = (x, w) => { R(INK, x, 8, w, 17); R(q, x + 1, 9, w - 2, 15); R('#fff0b8', x + 1, 9, 1, 8); }; b(0, 6); for (const x of [6, 16]) { b(x, 10); R(INK, x + 3, 12, 4, 9); R('#c4b1e4', x + 4, 13, 2, 7); } R('#d95f50', 11, 33, 2, 1); R('#d95f50', 14, 33, 2, 1); R('#d95f50', 11, 34, 5, 2); R('#d95f50', 12, 36, 3, 1); R('#d95f50', 13, 37, 1, 1); for (const x of [3, 11, 21]) R('#8a8496', x, 25, 1, 5); }),
    rosebig: art(26, 42, R => { slab(R, 7, 26, 12, 15, '#fffaf0', 0, '#e6d3b8'); R('#ec7f6c', 8, 31, 10, 2); for (const [x, y] of [[6, 20], [20, 20], [9, 14], [17, 14], [13, 18], [4, 14], [22, 14], [13, 9], [8, 24], [18, 24]]) { R(D, x - 1, y + 3, 3, 2); rose(R, x, y, (x + y) % 3 ? '#d95f50' : '#ee9fb4'); } }),
    orange: art(26, 42, R => { slab(R, 7, 30, 12, 11, '#d9403a', '#f08a6a', '#a82e2c'); R('#ffd58a', 10, 34, 6, 3); R(INK, 12, 25, 3, 5); oval(R, INK, 13, 14, 12, 13); oval(R, '#4f8f58', 13, 14, 11, 12); oval(R, '#6aac6c', 11, 11, 7, 7); for (const [x, y] of [[7, 8], [14, 5], [19, 11], [5, 16], [12, 14], [18, 19], [10, 22]]) { oval(R, INK, x, y, 2, 2); R('#f39a3a', x - 1, y - 1, 3, 3); R('#ffd08a', x - 1, y - 1, 1, 1); } }),
    zong: art(26, 42, R => { R(INK, 1, 3, 24, 3); R('#b9794a', 2, 4, 22, 1); R(INK, 2, 3, 3, 38); R('#b9794a', 3, 4, 1, 36); R(INK, 21, 3, 3, 38); R('#b9794a', 22, 4, 1, 36); for (const [x, y] of [[8, 13], [17, 13], [12, 24]]) { R('#fff0d0', x, 6, 1, y - 9); for (let i = 0; i < 9; i++) { R(INK, x - (i >> 1) - 1, y - 4 + i, (i >> 1) * 2 + 3, 1); R(i % 3 ? '#6a9a4a' : '#8cb862', x - (i >> 1), y - 4 + i, (i >> 1) * 2 + 1, 1); } R('#fff0d0', x - 3, y + 1, 7, 1); } }),
    bamboo: art(26, 42, R => { for (const [x, h] of [[9, 40], [15, 34]]) { R(INK, x - 1, 41 - h, 4, h); R('#7fb25a', x, 42 - h, 2, h - 1); for (let y = 42 - h; y < 40; y += 7) R('#5a8a40', x, y, 2, 1); } for (const [x, y] of [[3, 6], [18, 9], [2, 18], [19, 20], [4, 28]]) { R('#5f9f4a', x, y, 6, 2); R('#7fb25a', x + 1, y - 1, 4, 1); } for (const [x, y, q] of [[4, 9, '#ec7f6c'], [20, 12, '#8fb4ff'], [3, 21, '#ffd58a'], [21, 23, '#f7b6b0'], [6, 31, '#c4b1e4']]) { R('#fffaf0', x + 1, y - 1, 1, 1); R(INK, x - 1, y, 5, 8); R(q, x, y + 1, 3, 6); } }),
    rabbit: art(26, 42, R => { slab(R, 2, 28, 22, 13, '#b9794a', '#d99a62', '#8f5636'); for (const x of [6, 14]) { slab(R, x, 24, 7, 5, '#e8b45a', '#ffd98a'); } oval(R, INK, 13, 16, 8, 7); oval(R, '#fff6e6', 13, 16, 7, 6); for (const x of [8, 14]) { R(INK, x, 1, 5, 11); R('#fff6e6', x + 1, 2, 3, 10); R('#f7b6b0', x + 2, 4, 1, 6); } R(INK, 10, 14, 2, 2); R(INK, 15, 14, 2, 2); R('#ec7f6c', 13, 17, 1, 1); R('#f7b6b0', 8, 17, 2, 1); R('#f7b6b0', 17, 17, 2, 1); }),
    pumpkins: art(26, 42, R => { pump(R, 13, 32, 11); pump(R, 14, 15, 8); }),
    giftS: art(16, 18, R => gift(R, 1, 6, 14, 12, '#ec7f6c', '#ffd58a')),
    rose: art(16, 22, R => { slab(R, 4, 13, 8, 9, '#d9805c', '#f0a585', '#b8603f'); for (const [x, y] of [[4, 9], [11, 9], [8, 5]]) { R(D, x, y + 2, 1, 4); rose(R, x, y); } }),
    lanternS: art(16, 34, R => { R(INK, 7, 14, 2, 20); R(INK, 3, 32, 10, 2); lant(R, 8, 9); }),
    pumpkin: art(18, 18, R => pump(R, 8, 11, 7)),
    snowman: art(26, 36, R => { oval(R, '#8fa3bd', 13, 26, 10, 9); oval(R, '#ffffff', 13, 26, 9, 8); oval(R, '#8fa3bd', 13, 12, 7, 7); oval(R, '#ffffff', 13, 12, 6, 6); oval(R, '#dbe6f4', 15, 28, 6, 5); R(INK, 7, 4, 13, 2); R('#3a3444', 9, 0, 9, 5); R('#d95f50', 9, 3, 9, 1); R(INK, 10, 11, 2, 2); R(INK, 15, 11, 2, 2); R('#f39a3a', 12, 13, 4, 1); R('#d95f50', 7, 17, 13, 3); R('#d95f50', 17, 19, 3, 6); R(INK, 13, 24, 1, 1); R(INK, 13, 28, 1, 1); R('#8f5636', 0, 20, 5, 1); R('#8f5636', 21, 20, 5, 1); }),
    ghost: art(26, 36, R => { for (let y = 0; y < 26; y++) { const w = y < 9 ? Math.round(9 * Math.sqrt(1 - ((9 - y) / 9.5) ** 2)) : 9; R('#8a86a8', 13 - w - 1, y + 2, w * 2 + 3, 1); R('#f6f4ff', 13 - w, y + 2, w * 2 + 1, 1); } for (const x of [4, 10, 16]) R('#f6f4ff', x, 28, 5, 3); R(INK, 9, 9, 3, 4); R(INK, 15, 9, 3, 4); oval(R, INK, 13, 17, 2, 2); R('#f7b6b0', 6, 14, 3, 1); R('#f7b6b0', 18, 14, 3, 1); }),
    cracker: art(26, 20, R => { slab(R, 2, 6, 22, 13, '#d9403a', '#f08a6a', '#a82e2c'); for (let x = 5; x < 22; x += 5) { R(INK, x - 1, 2, 4, 6); R('#ffd58a', x, 3, 2, 5); } R('#ffd58a', 6, 12, 14, 2); }),
    arch: art(52, 54, R => { for (let a = 0; a <= 60; a++) { const t = a / 60 * Math.PI, x = Math.round(26 - Math.cos(t) * 21), y = Math.round(25 - Math.sin(t) * 20); R(INK, x - 2, y - 2, 5, 5); R('#7fb25a', x - 1, y - 1, 3, 3); } for (const x of [3, 45]) { R(INK, x, 25, 5, 29); R('#7fb25a', x + 1, 25, 3, 28); } for (let i = 0; i < 24; i++) { const t = i / 14 * Math.PI, side = i > 14, x = side ? (i % 2 ? 5 : 47) : Math.round(26 - Math.cos(t) * 21), y = side ? 26 + (i - 15) * 3 : Math.round(25 - Math.sin(t) * 20); rose(R, x, y, ['#ec7f6c', '#fff6e6', '#ee9fb4', '#ffd58a'][i % 4]); } }),
    /* 牆上掛的東西，每一間都掛一排 */
    hang(R, kind, T) {
      const spots = [30, 66, 82, 146, 176, 228, 270, 314, 334, 378, 408, 448];
      spots.forEach((x, i) => {
        const s = Math.round(Math.sin(T * 1.4 + i) * .7);
        if (kind === 'lantern') { if (i % 2 === 0 || i > 9) { R(INK, x, 24, 1, 5); lant(R, x + s, 34); } }
        else if (kind === 'heart') { R('#c98d6b', x, 26, 1, 4 + i % 3 * 3); const y = 30 + i % 3 * 3, q = ['#ec7f6c', '#f7b6b0', '#d95f50'][i % 3]; R(q, x - 3 + s, y, 3, 2); R(q, x + 1 + s, y, 3, 2); R(q, x - 3 + s, y + 1, 7, 2); R(q, x - 2 + s, y + 3, 5, 1); R(q, x - 1 + s, y + 4, 3, 1); R(q, x + s, y + 5, 1, 1); }
        else if (kind === 'star') { const y = 31 + i % 3 * 3, on = (i + Math.floor(T * 2)) % 3; R('#c98d6b', x, 26, 1, y - 27); R(on ? '#ffd76a' : '#fff6d8', x - 2, y, 5, 1); R(on ? '#ffd76a' : '#fff6d8', x, y - 2, 1, 5); R(on ? '#ffd76a' : '#fff6d8', x - 1, y - 1, 3, 3); }
        else if (kind === 'bat') { const y = 32 + i % 3 * 3, up = Math.floor(T * 4 + i) % 2; R('#3a2a4a', x - 1, y, 3, 3); R('#3a2a4a', x - 5, y - up, 4, 2); R('#3a2a4a', x + 2, y - up, 4, 2); R('#ffe27a', x - 1, y + 1, 1, 1); R('#ffe27a', x + 1, y + 1, 1, 1); }
      });
      if (kind === 'bulb') for (let x = 26, i = 0; x < 454; x += 7, i++) { if (x > 156 && x < 170 || x > 316 && x < 330) continue; const y = 27 + [0, 1, 2, 1][i % 4]; R('#4f8363', x, y, 7, 1); R((i + Math.floor(T * 2)) % 3 ? ['#ec7f6c', '#ffd76a', '#8fb4ff', '#8cc46f'][i % 4] : '#fff6d8', x + 2, y + 1, 2, 3); }
    },
    flags(R, list) { for (let x = 25, i = 0; x < 452; x += 10, i++) { if (x > 152 && x < 168 || x > 312 && x < 328) continue; const q = list[i % list.length], y = 26 + [0, 1, 1, 0][i % 4]; R('#fff6e6', x, y, 10, 1); for (let j = 0; j < 5; j++) R(q, x + 1 + j * .8, y + 1 + j, Math.max(1, 8 - j * 1.6), 1); } },
    balloon(R, x, y, q, T, i) { const b = Math.round(Math.sin(T * 1.5 + i * 1.3) * 1.5); for (let j = 0; j < 15; j++) R('#8a8496', x + Math.round(Math.sin(j * .5 + T) * .8), y - 15 + j + (j < 4 ? b : 0), 1, 1); oval(R, INK, x, y - 21 + b, 5, 6); oval(R, q, x, y - 21 + b, 4, 5); R('#ffffffaa', x - 2, y - 24 + b, 1, 3); },
    cake(R, x, y, T) { slab(R, x, y - 6, 18, 9, '#fff6e6', 0, '#f7b6b0'); R('#ec7f6c', x + 1, y - 3, 16, 1); slab(R, x + 4, y - 12, 10, 7, '#f7b6b0', '#fff6e6'); for (let i = 0; i < 3; i++) { R('#8fb4ff', x + 5 + i * 3, y - 16, 1, 4); R(Math.floor(T * 8 + i) % 2 ? '#ffd76a' : '#ff9a4a', x + 5 + i * 3, y - 18, 1, 2); } },
  };
};
