/* 我們的家：相簿。一頁四張、可以翻頁，右下角的兩個人會看著照片聊天、做表情。
   對話和表情在 home-talk.js 的 ALBUM_TALK。照片用小圖，一次只放一頁，點了才載入大圖。 */
const Album = (() => {
  const $ = s => document.querySelector(s), dlg = $('#album'), leaf = $('#albumLeaf'), cv = $('#albumWe'), c = cv.getContext('2d'), say = $('#albumSay'), PER = 4;
  // 先照故事的順序，再接其他照片；同一張只放一次
  const list = [], seen = new Set();
  for (const ch of CHAPTERS) for (const n of ch.pics || []) if (!seen.has(n)) { seen.add(n); list.push({ n, note: ch.title }); }
  for (const n of WALL_PICS) if (!seen.has(n)) { seen.add(n); list.push({ n, note: '' }); }
  const pages = Math.ceil(list.length / PER), pics = i => list.slice(i * PER, i * PER + PER);
  let page = 0, wear = () => 'home', timer = 0, turning = 0, script = [], left = 0, who = 0, mood = '', since = 0, bits = [], last = 0;

  /* ── 對話：這一頁的照片有專屬的就先說，說完再聊別的 ── */
  const bag = []; const any = () => { if (!bag.length) bag.push(...[...ALBUM_TALK.any].sort(() => Math.random() - .5)); return bag.pop(); };
  function line() {
    if (!script.length) script = [...any()];
    const m = script.shift().match(/^(他|她)(?:（(.)）)?：(.*)$/); who = m[1] === '她' ? 1 : 0; mood = m[2] || ''; since = 0;
    left = 1.5 + m[3].length * .16 + (script.length ? 0 : 2.2);   // 一段說完，停久一點
    say.firstElementChild.textContent = m[3]; say.className = who ? 'she' : 'he'; say.style.animation = 'none'; void say.offsetWidth; say.style.animation = '';
    if (mood === '愛') for (let i = 0; i < 5; i++) spark();
  }
  const spark = () => bits.push({ x: (who ? 81 : 29) + Math.random() * 26 - 13, y: 34 + Math.random() * 10, v: 10 + Math.random() * 12, l: 1.6 });

  /* ── 右下角的兩個人，畫半身，表情才看得清楚。畫布 1 格 = 原圖 1 格 ── */
  function draw(t) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (Sprites.loading) return; c.imageSmoothingEnabled = false;
    for (const p of [0, 1]) {
      const s = Home.look(wear(p), p), on = p === who, m = on ? mood : mood === '愛' ? '羞' : mood === '笑' ? '笑' : '', eyes = Home.eyes[p], x = (p ? 81 : 29) - (p ? 74 : 37);
      const y = 4 - (m === '笑' ? Math.round(Math.abs(Math.sin(since * 9)) * 4) : m === '驚' ? Math.round(Math.max(0, 1 - since * 3) * 9) : on ? Math.floor(t * 5) % 2 : 0) + (m === '哭' ? 1 : 0);
      const R = (q, a, b, w, h) => { c.fillStyle = q; c.fillRect(x + a, y + b, w, h); };
      c.drawImage(s.d[0], p ? 47 : 10, 0, 54, 90, x + (p ? 47 : 10), y, 54, 90);
      const shut = m === '羞' || m === '愛' || m === '哭' || (t * .9 + p * 1.7) % 3.6 < .13;
      for (const [a, b, w, h] of eyes) {
        if (m === '笑') { R(s.skin, a, b, w, h); R('#6b3a2c', a, b + 6, 2, 2); R('#6b3a2c', a + 2, b + 4, w - 4, 2); R('#6b3a2c', a + w - 2, b + 6, 2, 2); }   // ^ ^
        else if (shut) { R(s.skin, a, b, w, h); R('#6b3a2c', a, b + h / 2, w, 2); }
        if (m === '羞' || m === '愛' || m === '笑') { c.globalAlpha = .75; R('#f58f8f', a, b + h, w, 3); c.globalAlpha = 1; }
        if (m === '哭') R('#8fc8ee', a + 1, b + h / 2 + 3 + Math.floor(since * 6) % 6, 3, 4);
      }
      if (!on) continue;
      const X = p ? 104 : 2;
      if (m === '驚') { R('#d95f50', X - x, 12, 4, 12); R('#d95f50', X - x, 27, 4, 4); }
      if (m === '想') for (let i = 0; i < 3; i++) if (since * 3 % 4 > i) R('#4a2f3a', X - x - (p ? 12 : 0) + i * 6, 14, 4, 4);
    }
    for (const b of bits) { c.globalAlpha = Math.min(1, b.l); c.save(); c.translate(Math.round(b.x), Math.round(b.y)); c.scale(2, 2); Pixel.heart(c, 0, 0, '#ec7f6c'); c.restore(); } c.globalAlpha = 1;
  }
  function tick() {   // 一秒 12 格就夠了；看大圖時停下來
    const now = performance.now(), dt = Math.min(.3, (now - last) / 1000); last = now; if ($('#box').open || document.hidden || !cover.hidden) return;
    since += dt; if ((left -= dt) < 0) line(); if (mood === '愛' && Math.random() < dt * 2) spark();
    for (const b of bits) { b.y -= b.v * dt; b.l -= dt; } bits = bits.filter(b => b.l > 0); draw(now / 1000);
  }

  /* ── 翻頁 ── */
  function show() {
    leaf.replaceChildren(...pics(page).map(({ n, note }, i) => {
      const b = document.createElement('button'), im = document.createElement('img'), t = document.createElement('span'); b.type = 'button'; b.dataset.n = n;
      im.alt = note || '我們的回憶照片'; im.decoding = 'async'; im.draggable = false; im.src = src(n, 't/'); t.textContent = note; b.style.rotate = [-1.2, 1, .8, -1][i] + 'deg'; b.append(im, t); return b;
    }));
    $('#albumN').textContent = `${page + 1}／${pages}`; $('#albumPrev').disabled = page === 0; $('#albumNext').disabled = page === pages - 1;
    for (const { n } of pics(page + 1)) new Image().src = src(n, 't/');   // 先備好下一頁
    const own = pics(page).map(p => ALBUM_TALK[p.n]).filter(Boolean); script = own.length ? [...own[Math.floor(Math.random() * own.length)]] : [...any()]; line();
  }
  function turn(d) {
    const to = page + d; if (to < 0 || to >= pages || turning) return; Music.blip(d > 0 ? 'E5' : 'C5', .08); page = to;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { show(); return; }
    leaf.className = d > 0 ? 'out' : 'out back'; turning = setTimeout(() => { show(); leaf.className = d > 0 ? 'in' : 'in back'; turning = 0; }, 150);
  }
  $('#albumPrev').onclick = () => turn(-1); $('#albumNext').onclick = () => turn(1); $('#albumClose').onclick = () => dlg.close();
  dlg.addEventListener('keydown', e => { if (!cover.hidden) return; if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); });
  let from = null, swiped = false;
  leaf.addEventListener('pointerdown', e => { if (e.isPrimary) { from = [e.clientX, e.clientY]; swiped = false; } });
  addEventListener('pointerup', e => { if (!from || !e.isPrimary) return; const x = e.clientX - from[0], y = e.clientY - from[1]; from = null; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) { swiped = true; turn(x < 0 ? 1 : -1); } });
  addEventListener('pointercancel', () => { from = null; });
  leaf.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || swiped || turning) { swiped = false; return; } openPhoto(+b.dataset.n, b.firstChild.alt); });
  $('#albumWho').onclick = () => { script = script.length ? script : [...any()]; line(); Music.blip('G5', .06); };   // 點人物：說下一句
  dlg.addEventListener('close', () => { clearInterval(timer); clearTimeout(turning); clearTimeout(lid); turning = 0; bits = []; leaf.className = ''; leaf.replaceChildren(); });   // 關上就把照片放掉
  // 先看到封面，一下子就自己翻開；點一下馬上開
  const cover = $('#albumCover'); let lid = 0; $('#albumSince').textContent = `${START_DATE.join('.')} 開始`;
  function lift() { clearTimeout(lid); if (cover.className) return; cover.className = 'open'; Music.blip('G5', .08); lid = setTimeout(() => { cover.hidden = true; }, 480); $('#albumNext').focus({ preventScroll: true }); }
  cover.onclick = lift;
  function open(wearOf) {
    wear = wearOf; cover.className = ''; cover.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches; clearTimeout(lid); if (!cover.hidden) lid = setTimeout(lift, 1100);
    dlg.showModal(); show(); last = performance.now(); clearInterval(timer); timer = setInterval(tick, 80); tick();
  }
  return { open, get on() { return dlg.open; }, debug: { list, pages, turn, tick, get page() { return page; }, get mood() { return mood; }, set mood(v) { mood = v; since = .1; left = 9; } } };
})();
