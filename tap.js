/* 讓手機上的按鈕比較好按。瀏覽器遇到手指稍微滑動、另一隻手指還碰著螢幕時，不會送出 click，按鈕就像失效。
   這裡記住手指按下的按鈕，放開時如果沒有等到 click，就補按一次。
   家裡按鈕旁邊一點點的地方也算按到按鈕，不會變成叫角色走過去。滑鼠不受影響。 */
(() => {
  const SLIDE = 40, SMALL = 20, EDGE = 16, WAIT = 90;   // 手指最多滑多遠、會翻頁的按鈕最多滑多遠、放開時可以超出按鈕多少、等 click 多久（毫秒）
  const SKIP = '#albumLeaf, .tally', SWIPE = '#albumPrev, #albumNext, #albumWho';   // 這些要左右滑來翻頁：前面的自己處理，後面的滑超過 SMALL 就算翻頁
  const down = new Map(); const wait = new Set(); let made = null;
  const gap = (b, x, y) => { const r = b.getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); };
  const shown = b => b.getClientRects().length > 0 && !b.disabled && getComputedStyle(b).visibility !== 'hidden';
  function near(x, y) {
    let best = null, d = EDGE; for (const b of document.querySelectorAll('#home button')) if (shown(b)) { const q = gap(b, x, y); if (q < d) { d = q; best = b; } }
    return best;
  }
  const press = (p, on) => p.b.classList.toggle('press', on);
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return; let b = e.target.closest?.('button');
    if (!b && e.target.id === 'homeC' && (b = near(e.clientX, e.clientY))) { e.stopPropagation(); e.preventDefault(); }
    if (!b || b.disabled || b.closest(SKIP)) return;
    const p = { b, x: e.clientX, y: e.clientY, done: false }; down.set(e.pointerId, p); press(p, true);
  }, true);
  const end = (e, ok) => {
    const p = down.get(e.pointerId); if (!p) return; down.delete(e.pointerId); press(p, false);
    if (!ok || Math.hypot(e.clientX - p.x, e.clientY - p.y) > (p.b.closest(SWIPE) ? SMALL : SLIDE) || gap(p.b, e.clientX, e.clientY) > EDGE) return;
    wait.add(p); setTimeout(() => { wait.delete(p); if (p.done || !p.b.isConnected || !shown(p.b) || p.b.closest('[inert]')) return; made = { t: performance.now(), x: e.clientX, y: e.clientY }; p.b.click(); }, WAIT);
  };
  addEventListener('pointerup', e => end(e, true), true); addEventListener('pointercancel', e => end(e, false), true);
  addEventListener('click', e => {
    if (!e.isTrusted) return;
    // 已經補按過，瀏覽器才慢慢送來的 click 就不要再算一次
    if (made && performance.now() - made.t < 500 && Math.hypot(e.clientX - made.x, e.clientY - made.y) < SLIDE) { made = null; e.stopImmediatePropagation(); e.preventDefault(); return; }
    const b = e.target.closest?.('button'); for (const p of wait) if (p.b === b) p.done = true;
  }, true);
})();
