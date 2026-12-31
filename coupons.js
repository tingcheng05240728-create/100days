/* 戀愛兌換券：故事頁和家裡的信箱都拿得到。券的內容在 data.js 的 COUPONS。
   用掉的日期記在這台裝置裡；使用時會用留言板的信箱通知誠，寄成功才算用掉。 */
const Coupons = (() => {
  const $ = s => document.querySelector(s), W = 80, H = 60, CUT = 42;   // 票券一格一格畫，CUT 是撕線的高度
  const dlg = $('#coupons'), pick = $('#couponPick'), one = $('#couponOne'), use = $('#couponUse'), msg = $('#couponMsg');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let used = {}, now = null, box = false, busy = false;   // box：從信箱打開，看完一張會回到全部
  try { used = JSON.parse(localStorage.getItem('coupons')) || {}; } catch { /* 無痕模式 */ }
  const save = () => { try { localStorage.setItem('coupons', JSON.stringify(used)); } catch { /* 無痕模式 */ } };

  const INK = '#3b2838', TONE = { kiss: ['#d95f50', '#e47767'], hug: ['#e79a3c', '#f3b04f'], call: ['#2c3a70', '#374886'], gift: ['#5b8a5e', '#6f9f6f'] };
  const PICS = ['kiss', 'hug', 'call'];   // 有插圖的券：photos/coupon/<id>.webp，寬高 2:1。禮物券用畫的
  function draw(cv, id) {
    const c = cv.getContext('2d'), R = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, [deep, tone] = TONE[id] || TONE.kiss;
    const heart = (x, y, f) => { R(f, x, y, 2, 1); R(f, x + 3, y, 2, 1); R(f, x, y + 1, 5, 2); R(f, x + 1, y + 3, 3, 1); R(f, x + 2, y + 4, 1, 1); };
    c.clearRect(0, 0, W, H); R(INK, 0, 0, W, H); R('#fffaf0', 1, 1, W - 2, H - 2); R(deep, 3, 3, W - 6, CUT - 4); R(tone, 4, 4, W - 8, CUT - 6);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) R(deep, 7 + x * 8 + y % 2 * 4, 8 + y * 8, 1, 1);
    R('#ead6b8', 1, H - 3, W - 2, 2);
    for (let x = 6; x < W - 6; x += 4) R('#d8bd98', x, CUT, 2, 1);
    // 四個角和撕線兩邊缺一口
    for (const x of [0, W - 2]) { c.clearRect(x, 0, 2, 2); c.clearRect(x, H - 2, 2, 2); }
    for (const [x, s] of [[0, 1], [W - 1, -1]]) { R(INK, s > 0 ? 0 : W - 4, CUT - 3, 4, 7); c.clearRect(s > 0 ? 0 : W - 3, CUT - 2, 3, 5); }
    if (id === 'gift') {
      R(INK, 27, 16, 26, 8); R('#fff3dc', 28, 17, 24, 6); R('#e6cfa6', 28, 22, 24, 1); R(INK, 29, 24, 22, 14); R('#fffaf0', 30, 24, 20, 13); R('#e6cfa6', 30, 24, 20, 1); R('#ead6b8', 47, 25, 3, 12);
      R('#d95f50', 37, 17, 6, 6); R('#d95f50', 38, 24, 4, 13); R('#b8453a', 41, 24, 1, 13);
      for (const [x, i] of [[31, 0], [40, 1]]) { R(INK, x, 9, 9, 7); R('#d95f50', x + 1, 10, 7, 5); R('#ef8a78', x + 1, 10, 7, 1); R('#8f2f2a', x + (i ? 2 : 4), 12, 3, 2); }
      R(INK, 37, 11, 6, 6); R('#ef8a78', 38, 12, 4, 4); heart(15, 13, '#ffe9a8'); heart(60, 13, '#ffe9a8'); heart(19, 28, '#ffe9a8'); heart(57, 28, '#ffe9a8');
    }
  }
  const tickets = [];
  const load = n => n.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; delete i.dataset.src; });   // 要看的時候才載入插圖

  function ticket(q, tag) {
    const b = el(tag, 'coupon'), cv = el('canvas'); cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true'); b.dataset.id = q.id;
    b.append(cv);
    if (PICS.includes(q.id)) { const i = el('img'); i.alt = ''; i.draggable = false; i.dataset.src = `photos/coupon/${q.id}.webp`; b.append(i); }
    b.append(el('b', '', q.name), el('i', 'used')); draw(cv, q.id); tickets.push(b); mark(b); return b;
  }
  function mark(...some) { (some.length ? some : tickets).forEach(b => { const d = used[b.dataset.id], q = COUPONS.find(x => x.id === b.dataset.id); b.classList.toggle('spent', !!d); b.querySelector('.used').textContent = d ? '已使用' : ''; if (b.tagName === 'BUTTON') b.setAttribute('aria-label', `${q.name}${d ? '，已使用' : ''}`); }); }
  function grid(go) { const g = el('div', 'coupons'); for (const q of COUPONS) { const b = ticket(q, 'button'); b.type = 'button'; b.onclick = () => go(q.id); g.append(b); } return g; }
  const big = {}; for (const q of COUPONS) big[q.id] = ticket(q, 'div');
  pick.querySelector('.btns').before(grid(show));

  function show(id) {
    const q = COUPONS.find(x => x.id === id), d = used[id]; now = id; pick.hidden = true; one.hidden = false;
    load(big[id]); $('#couponArt').replaceChildren(big[id]); $('#couponText').textContent = q.text;
    msg.textContent = d ? `${d} 用掉了` : MAIL_ENDPOINT ? '只能用一次，按下去會寄信告訴誠' : '只能用一次';
    use.hidden = !!d; use.disabled = false; use.textContent = '使用這張'; $('#couponBack').textContent = d || box ? '收起來' : '先留著'; mark();
  }
  function shelf() { now = null; load(pick); one.hidden = true; pick.hidden = false; mark(); }
  function open(id) { box = !id; if (id) show(id); else shelf(); dlg.showModal(); }
  use.onclick = async () => {
    const id = now, q = COUPONS.find(x => x.id === id); if (busy || used[id]) return;
    busy = true; use.disabled = $('#couponBack').disabled = true; use.textContent = '送出中…';
    try { if (MAIL_ENDPOINT) await postMail({ name: '婷', text: `婷使用了一張「${q.name}」！\n${q.text}` }); }
    catch (e) { console.error('兌換券寄送失敗', e); use.disabled = false; use.textContent = '使用這張'; msg.textContent = '這次沒有送出去，券還在。檢查一下網路，再按一次。'; return; }
    finally { busy = false; $('#couponBack').disabled = false; }
    const t = new Date(); used[id] = `${t.getFullYear()}.${String(t.getMonth() + 1).padStart(2, '0')}.${String(t.getDate()).padStart(2, '0')}`; save(); show(id);
    msg.textContent = MAIL_ENDPOINT ? '用掉了！誠收到通知了 ♥' : '用掉了 ♥'; big[id].classList.add('press'); setTimeout(() => big[id].classList.remove('press'), 700);
    Music.chime(); heartRain(30, big[id], 240, dlg); $('#couponBack').focus();
  };
  $('#couponBack').onclick = () => box ? shelf() : dlg.close();
  pick.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.addEventListener('cancel', e => { if (busy) e.preventDefault(); });
  dlg.addEventListener('keydown', e => e.stopPropagation());
  return { open, grid, get on() { return dlg.open; } };
})();
