/* 我們的家：相簿。一頁四張、可以翻頁，右下角的兩個人會看著照片聊天、做表情。
   對話和表情在 home-talk.js 的 ALBUM_TALK。照片用小圖，一次只放一頁，點了才載入大圖。 */
const Album = (() => {
  const $ = s => document.querySelector(s), dlg = $('#album'), leaf = $('#albumLeaf'), say = $('#albumSay'), PER = 4;
  // 先照故事的順序，再接其他照片；同一張只放一次
  const list = [], seen = new Set();
  for (const ch of CHAPTERS) for (const n of ch.pics || []) if (!seen.has(n)) { seen.add(n); list.push({ n, note: ch.title }); }
  for (const n of WALL_PICS) if (!seen.has(n)) { seen.add(n); list.push({ n, note: '' }); }
  const pages = Math.ceil(list.length / PER), pics = i => list.slice(i * PER, i * PER + PER);
  let page = 0, timer = 0, turning = 0, script = [], left = 0, who = 0, mood = '', last = 0;

  /* ── 對話：這一頁的照片有專屬的就先說，說完再聊別的 ── */
  const bag = []; const any = () => { if (!bag.length) bag.push(...[...ALBUM_TALK.any].sort(() => Math.random() - .5)); return bag.pop(); };
  function line() {
    if (!script.length) script = [...any()];
    const m = script.shift().match(/^(他|她)(?:（(.)）)?：(.*)$/); who = m[1] === '她' ? 1 : 0; mood = m[2] || '';
    left = 1.5 + m[3].length * .16 + (script.length ? 0 : 2.2);   // 一段說完，停久一點
    say.firstElementChild.textContent = m[3]; say.className = who ? 'she' : 'he'; say.style.animation = 'none'; void say.offsetWidth; say.style.animation = '';
    face(who, mood, true); face(1 - who, mood === '愛' ? '羞' : '', false);
  }
  /* ── 右下角的兩個人：半身像，一種表情一張圖（photos/we/） ── */
  const FACE = { 笑: 'smile', 羞: 'shy', 愛: 'love', 驚: 'wow', 哭: 'cry', 想: 'think' }, SIGN = { 笑: '♪', 驚: '！', 想: '？' }, we = ['he', 'she'].map(k => document.querySelector(`#albumWho .${k}`));
  const pic = (p, f) => `photos/we/${p ? 'she' : 'he'}-${f}.webp`;
  function face(p, m, on) {
    const box = we[p], im = box.firstElementChild, f = FACE[m] || 'smile', now = box.want = pic(p, f);
    box.className = `${p ? 'she' : 'he'}${on ? ' on' : ''}`; if (on) { void box.offsetWidth; box.classList.add(`m-${FACE[m] || 'talk'}`); }
    box.lastElementChild.textContent = on ? SIGN[m] || '' : '';
    if (im.getAttribute('src') === now) return;
    const next = new Image(); next.src = now; next.decode().catch(() => {}).then(() => { if (box.want === now) im.src = now; });   // 載好才換，不會閃一下
  }
  let ready = false; const warm = () => { if (ready) return; ready = true; for (const p of [0, 1]) for (const f of Object.values(FACE)) new Image().src = pic(p, f); };   // 第一次打開才下載
  function tick() {   // 只管什麼時候說下一句；看大圖時停下來
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now; if ($('#box').open || document.hidden || !cover.hidden) return;
    if ((left -= dt) < 0) line();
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
  dlg.addEventListener('close', () => { clearInterval(timer); clearTimeout(turning); clearTimeout(lid); turning = 0; leaf.className = ''; leaf.replaceChildren(); });   // 關上就把照片放掉
  // 先看到封面，一下子就自己翻開；點一下馬上開
  const cover = $('#albumCover'); let lid = 0; $('#albumSince').textContent = `${START_DATE.join('.')} 開始`;
  function lift() { clearTimeout(lid); if (cover.className) return; cover.className = 'open'; Music.blip('G5', .08); lid = setTimeout(() => { cover.hidden = true; }, 480); $('#albumNext').focus({ preventScroll: true }); }
  cover.onclick = lift;
  function open() {
    warm(); cover.className = ''; cover.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches; clearTimeout(lid); if (!cover.hidden) lid = setTimeout(lift, 1100);
    dlg.showModal(); show(); last = performance.now(); clearInterval(timer); timer = setInterval(tick, 200);
  }
  return { open, get on() { return dlg.open; }, debug: { list, pages, turn, tick, get page() { return page; }, get mood() { return mood; }, face } };
})();
