/* 100 天數字回顧：一本線圈手帳，一個數字一頁，翻到最後是總表。數字和文字在 data.js 的 NUMBERS。
   線圈、緞帶、郵票在 notebook/（來源見 CREDITS.md），每頁的小照片是這裡畫的。 */
const Recap = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, HOLD = 4800, ROLL = 1100;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // photos 會換成相簿裡真正的張數
  const list = NUMBERS.map(q => ({ ...q, n: q.n === 'photos' ? Album.debug.list.length : q.n })), show = n => n.toLocaleString('en-US');
  let book, pages, faces, duo, chat, talkT = 0, at = -1, timer = 0, raf = 0, tick = 0, on = false;

  /* ── 小照片：36×46，裡面 32×38 ── */
  const INK = '#3b2838', CREAM = '#fffaf0', RED = '#d95f50', TAU = Math.PI * 2;
  const heart = (R, x, y, f = RED) => { R(f, x, y, 2, 1); R(f, x + 3, y, 2, 1); R(f, x, y + 1, 5, 2); R(f, x + 1, y + 3, 3, 1); R(f, x + 2, y + 4); };
  const disc = (R, f, x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r - j * j)); R(f, x - w, y + j, w * 2 + 1); } };
  // 指針：h 是幾點（可以有小數）
  const hand = (R, f, x, y, n, a) => { for (let i = 0; i <= n; i++) R(f, Math.round(x + Math.sin(a) * i), Math.round(y - Math.cos(a) * i)); };
  const clock = (R, x, y, r, h) => {
    disc(R, INK, x, y, r); disc(R, CREAM, x, y, r - 1); for (const [a, b] of [[0, 2 - r], [0, r - 2], [2 - r, 0], [r - 2, 0]]) R('#b98d6a', x + a, y + b);
    hand(R, INK, x, y, Math.round(r * .45), h / 12 * TAU); hand(R, RED, x, y, r - 3, h * TAU); R(INK, x, y);
  };
  // t 是這一頁翻開後幾秒：時鐘會走，飛機來回飛一趟剛好一頁的時間
  const MOVES = ['clock', 'plane'], DRAW = {
    day(R) {
      R('#f3bd72', 2, 2, 32, 38); for (let y = 4; y < 40; y += 6) for (let x = 4 + y % 4; x < 34; x += 6) R('#f7cd90', x, y, 2, 2);
      R('#c98d4a', 8, 11, 22, 25); R(INK, 6, 9, 23, 25); R(CREAM, 7, 10, 21, 23); R(RED, 7, 10, 21, 6); R('#b54a3e', 7, 15, 21); for (const x of [11, 22]) { R(INK, x, 6, 2, 6); R('#d8d2cc', x, 7, 1, 3); }
      for (let i = 0; i < 14; i++) R('#e2cda8', 9 + i % 5 * 4, 18 + (i / 5 | 0) * 5, 2, 2); heart(R, 23, 27);
    },
    cake(R, c) {
      R('#a9cfb0', 2, 2, 32, 38); for (let y = 3; y < 40; y += 5) for (let x = 3 + y % 2 * 3; x < 34; x += 6) R('#bcdcc0', x, y); R('#c98a62', 2, 35, 32, 5); R('#dba47c', 2, 35, 32);
      c.save(); c.beginPath(); c.rect(2, 2, 32, 38); c.clip(); Props.put(c, 'cakeS', 4, 1); c.restore();
    },
    plane(R, c, t) {
      R('#5fa8c9', 2, 2, 32, 38); for (const [x, y] of [[6, 9], [25, 26], [15, 34], [4, 22]]) R('#8cc8dc', x, y, 5);
      for (const [x, y, w] of [[27, 2, 5], [26, 3, 7], [25, 4, 8], [25, 5, 7], [26, 6, 6], [26, 7, 5], [27, 8, 3]]) R('#94c873', x, y, w); R('#5e8f4e', 27, 9, 2);
      for (const [x, y, w] of [[3, 31, 7], [2, 32, 11], [2, 33, 13], [2, 34, 12], [2, 35, 13], [2, 36, 11], [2, 37, 10]]) R('#94c873', x, y, w); R('#5e8f4e', 2, 38, 9);
      for (let i = 0; i < 7; i++) R(CREAM, 26 - Math.round(i * 2.7), 11 + i * 3, 2, 2);
      const v = t / (HOLD / 1000) % 1, u = (1 - Math.cos(v * TAU)) / 2; TripMap.jet(c, Math.round(20 - u * 17), Math.round(6 + u * 21), v < .5);
    },
    clock(R, c, t) {
      R('#f0a878', 2, 2, 32, 38); for (let y = 2; y < 40; y += 6) R('#f4b88d', 2, y, 32, 3); clock(R, 12, 12, 8, 9 + t * .3); clock(R, 24, 30, 8, 9 + t * .3); heart(R, 24, 13); heart(R, 8, 26);
    },
    photo(R) {
      R('#9b6847', 2, 2, 32, 38); for (let y = 7; y < 40; y += 8) R('#8a5a3c', 2, y, 32); R(INK, 4, 5, 17, 17); R(CREAM, 5, 6, 15, 15); R('#8fc8e0', 6, 7, 13, 11); R('#ffd982', 8, 9, 3, 3); R('#94c873', 6, 15, 13, 3); R('#94c873', 12, 13, 6, 2);
      R(INK, 14, 19, 17, 17); R(CREAM, 15, 20, 15, 15); R('#f7c7a8', 16, 21, 13, 11); heart(R, 20, 24); R(INK, 22, 7, 10, 10); R(CREAM, 23, 8, 8, 8); R('#35406c', 24, 9, 6, 5); R('#ffe9b0', 27, 10, 2, 2);
    },
  };
  function shot(k) {
    const cv = el('canvas', 'shot'), c = cv.getContext('2d'); cv.width = 36; cv.height = 46;
    const R = (f, x, y, w = 1, h = 1) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, go = (t = 0) => { R(CREAM, 0, 0, 36, 46); DRAW[k](R, c, t); };
    go(); if (k === 'cake' && !Props.ready) Props.sheet.addEventListener('load', () => go()); if (MOVES.includes(k)) cv.go = go; return cv;
  }

  function build(c) {
    const box = el('div', 'tally'), strong = el('strong', '', c.title); duo = el('div', 'busts'); chat = el('div', 'talkbox'); chat.append(el('span')); chat.setAttribute('aria-hidden', 'true'); book = el('button', 'note'); book.type = 'button';
    // 兩個人的表情跟著數字換；先疊好每一種，換的時候才不會閃
    faces = [['he', 0], ['she', 1]].map(([who, k]) => { const s = el('span', who), m = {}; for (const f of new Set([...list.map(q => q.mood[k]), 'love'])) { const i = el('img'); i.src = `photos/we/hundred/${who}-${f}.webp`; i.alt = ''; i.draggable = false; s.append(i); m[f] = i; } duo.append(s); return m; });
    pages = [...list, null].map((q, i) => {
      const p = el('span', 'page'), dots = el('span', 'dots'); p.style.zIndex = list.length - i + 1;
      if (q) { const one = el('span', 'one'), num = el('span', 'num'); p.num = el('b', '', show(q.n)); num.append(p.num, el('i', '', q.unit)); one.append(shot(q.pic), num, el('span', 'txt', q.text)); p.append(one); }
      else { const all = el('span', 'all'); for (const q of list) { const d = el('span'), b = el('b', '', show(q.n)); b.append(el('i', '', q.unit)); d.append(shot(q.pic), b, el('small', '', q.short)); all.append(d); } p.append(all); }
      list.forEach((_, k) => dots.append(el('i', k <= i ? 'now' : ''))); p.append(dots, el('span', 'tap', q ? '點一下翻頁' : '點一下再看一次')); p.live = [...p.querySelectorAll('.shot')].filter(s => s.go); return p;
    });
    book.append(el('span', 'mark'), ...pages, el('span', 'coil')); book.onclick = () => { if (swiped) swiped = false; else next(); }; swipe(); box.append(book, duo, strong, chat); put(0, true); return box;
  }
  /* ── 左右滑動：頁面跟著手指翻，放開後翻過去或彈回來 ── */
  let swiped = false;
  function swipe() {
    let d = null; const wipe = p => p && ['transform', 'visibility', 'transition'].forEach(k => p.style[k] = '');
    book.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; swiped = false; if (on) d = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, t: performance.now() }; });
    book.addEventListener('pointermove', e => {
      if (d?.id !== e.pointerId) return; d.dx = e.clientX - d.x;
      if (!d.go) { if (Math.abs(d.dx) < 9 || Math.abs(d.dx) < Math.abs(e.clientY - d.y)) return; d.go = true; swiped = true; clearTimeout(timer); try { book.setPointerCapture(d.id); } catch { /* 手指已經離開 */ } }
      const dir = d.dx < 0 ? 1 : -1; if (d.dir && d.dir !== dir) { wipe(d.page); wipe(d.under); }
      d.dir = dir; d.page = pages[dir > 0 ? at : at - 1]; d.under = pages[dir > 0 ? at + 1 : at]; if (!d.page || !d.under) return;
      const u = Math.min(1, Math.abs(d.dx) / (book.offsetWidth * .8)), a = dir > 0 ? u : 1 - u;
      d.under.style.visibility = 'visible'; Object.assign(d.page.style, { transition: 'none', visibility: 'visible', transform: `rotateY(${-96 * a}deg)` });
    });
    const drop = (e, cancel) => {
      if (d?.id !== e.pointerId) return; const q = d; d = null; if (!q.go) return;
      const far = Math.abs(q.dx) > book.offsetWidth * .25 || (Math.abs(q.dx) > 24 && performance.now() - q.t < 300), ok = !cancel && far && on && q.page && q.under;
      if (ok) { put(at + q.dir, calm); if (at === list.length) Music.chime(); else Music.blip('E5', .05); } else if (on && at < list.length && !calm) timer = setTimeout(next, HOLD);
      wipe(q.page); wipe(q.under);
    };
    book.addEventListener('pointerup', e => drop(e)); book.addEventListener('pointercancel', e => drop(e, true));
  }

  /* ── 對話：一頁兩句，一人一句 ── */
  function talk(lines) {
    clearTimeout(talkT); chat.className = 'talkbox';
    const line = k => { const [who, text] = lines[k]; chat.firstChild.textContent = text; chat.className = 'talkbox'; void chat.offsetWidth; chat.className = `talkbox ${who} show`; [...duo.children].forEach(s => s.classList.toggle('talk', s.classList.contains(who))); talkT = setTimeout(() => k + 1 < lines.length ? line(k + 1) : hush(), 2100); };
    talkT = setTimeout(line, 350, 0);
  }
  function hush() { clearTimeout(talkT); chat.classList.remove('show'); [...duo.children].forEach(s => s.classList.remove('talk')); }

  const mood = m => faces.forEach((f, k) => Object.entries(f).forEach(([key, i]) => i.classList.toggle('now', key === m[k])));
  function put(i, still) {
    clearTimeout(timer); cancelAnimationFrame(raf); at = i; const q = list[i];
    pages.forEach((p, k) => { p.classList.toggle('gone', k < i); p.classList.toggle('now', k === i); if (p.num) p.num.textContent = show(list[k].n); });
    if (on) talk(q ? q.talk : NUMBERS_END);
    // 只畫翻開的這一頁，一秒 12 張
    clearInterval(tick); if (on && !calm && pages[i].live.length) { const t0 = performance.now(); tick = setInterval(() => pages[i].live.forEach(s => s.go((performance.now() - t0) / 1000)), 83); }
    mood(q ? q.mood : ['love', 'love']); if (!q || still) return;
    const { num } = pages[i], t0 = performance.now(), roll = () => { const u = Math.min(1, (performance.now() - t0) / ROLL); num.textContent = show(Math.round(q.n * (1 - (1 - u) ** 3))); if (u < 1) raf = requestAnimationFrame(roll); }; roll();
    timer = setTimeout(next, HOLD);
  }
  function next() { if (!on) return; const i = at >= list.length ? 0 : at + 1; put(i, calm); if (i === list.length) Music.chime(); else Music.blip('E5', .05); }
  // 走到這一頁從頭開始，離開就停
  function go(v) { if (v === on) return; on = v; hush(); clearInterval(tick); clearTimeout(timer); cancelAnimationFrame(raf); if (on) put(calm ? list.length : 0); }
  return { build, go, get stay() { return calm ? 9 : (list.length * HOLD) / 1000 + 6; } };
})();
