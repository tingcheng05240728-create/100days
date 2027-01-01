/* 我們的家：相簿。一頁四張、可以翻頁，左下角的兩個人會看著照片聊天、做表情。
   對話和表情在 home-talk.js 的 ALBUM_TALK。照片用小圖，一次只放一頁，點了才載入大圖。 */
const Album = (() => {
  const $ = s => document.querySelector(s), dlg = $('#album'), leaf = $('#albumLeaf'), say = $('#albumSay'), PER = 4;
  // 先照故事的順序，再接其他照片；同一張只放一次
  const list = [], seen = new Set();
  for (const ch of CHAPTERS) for (const n of ch.pics || []) if (!seen.has(n)) { seen.add(n); list.push({ n, note: ch.title }); }
  for (const n of WALL_PICS) if (!seen.has(n)) { seen.add(n); list.push({ n, note: '' }); }
  const pages = Math.ceil(list.length / PER), pics = i => list.slice(i * PER, i * PER + PER);
  let page = 0, timer = 0, script = [], left = 0, who = 0, mood = '', last = 0;

  /* ── 對話：這一頁的照片有專屬的就先說，說完再聊別的 ── */
  const bag = []; const any = () => { if (!bag.length) bag.push(...[...ALBUM_TALK.any].sort(() => Math.random() - .5)); return bag.pop(); };
  function line() {
    if (!script.length) script = [...any()];
    const m = script.shift().match(/^(他|她)(?:（(.)）)?：(.*)$/); who = m[1] === '她' ? 1 : 0; mood = m[2] || '';
    left = 1.5 + m[3].length * .16 + (script.length ? 0 : 2.2);   // 一段說完，停久一點
    say.firstElementChild.textContent = m[3]; say.className = who ? 'she' : 'he'; say.style.animation = 'none'; void say.offsetWidth; say.style.animation = '';
    face(who, mood, true); face(1 - who, mood === '愛' ? '羞' : '', false);
  }
  /* ── 左下角的兩個人：半身像，一種表情一張圖（photos/we/） ── */
  const FACE = { 笑: 'smile', 羞: 'shy', 愛: 'love', 驚: 'wow', 哭: 'cry', 想: 'think' }, SIGN = { 笑: '♪', 驚: '！', 想: '？' }, we = ['he', 'she'].map(k => document.querySelector(`#albumWho .${k}`));
  // 哪幾套衣服有自己的半身照（photos/we/衣服/），1 是只有他、2 是只有她、3 是都有。沒有的就穿平常那套
  const DRESS = { pajama: 3, home: 3, hundred: 3, xmas: 3, party: 3, winter: 3, sakura: 3, film: 3, sunmoon: 3, zodiac: 3, street: 3, dusk: 3, sing: 3, travel: 3, sea: 3, forest: 3, rain: 3, apart: 3, shiba: 3 }; let wear = () => 'daily';
  const suitOf = p => { const s = wear(p); return DRESS[s] & (p ? 2 : 1) ? s : ''; };
  const pic = (p, f) => { const s = suitOf(p); return `photos/we/${s && s + '/'}${p ? 'she' : 'he'}-${f}.webp`; };
  const face = (p, m, on) => pose(we[p], p, m, on);
  function pose(box, p, m, on) {   // home.js 的大對話框也用這個
    const im = box.firstElementChild, f = FACE[m] || 'smile', now = box.want = pic(p, f);
    box.className = `${p ? 'she' : 'he'}${on ? ' on' : ''}`; if (on) { void box.offsetWidth; box.classList.add(`m-${FACE[m] || 'talk'}`); }
    box.lastElementChild.textContent = on ? SIGN[m] || '' : '';
    if (im.getAttribute('src') === now) return;
    const next = new Image(); next.src = now; next.decode().catch(() => {}).then(() => { if (box.want === now) { im.src = now; im.classList.toggle('dress', now.split('/').length > 3); } });   // 載好才換，不會閃一下
  }
  const got = new Set(), warm = () => { for (const p of [0, 1]) for (const f of Object.values(FACE)) { const u = pic(p, f); if (!got.has(u)) { got.add(u); new Image().src = u; } } };   // 要用到才下載，只抓現在穿的那套
  function tick() {   // 只管什麼時候說下一句；看大圖時停下來
    const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now; if ($('#box').open || document.hidden || !cover.hidden) return;
    if ((left -= dt) < 0) line();
  }

  /* ── 翻頁：像真的紙，沿著一條斜的摺線翻過去 ──
     leaf 是右邊那一頁的範圍，左邊緣就是裝訂線。右下角被拉到 P，摺線是角和 P 的中垂線：
     摺線外側的紙被掀起來（flap，看到背面），底下露出下一頁（under）。
     p 是翻了多少（0 沒翻、1 翻到左邊），l 是紙角離桌面多高。手機一次一頁，電腦左右攤開兩頁。 */
  const book = $('#albumBook'), next = $('#albumNext'), wideQ = matchMedia('(min-width: 900px) and (min-height: 600px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (c, ...kids) => { const d = document.createElement('div'); d.className = c; d.append(...kids); return d; };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), cache = new Map(), sheen = el('sheen'), flap = el('flap'), cast = el('cast'), shade = el('shade');
  let k = 0, p = 0, l = 0, raf = 0, end = null, idle = 0, hover = false, wide = false, top = null;
  function sheet(i, side) {   // side：all 整頁四張、L 左頁、R 右頁
    const key = i + side; if (cache.has(key)) return cache.get(key);
    const box = el('mount'), pg = el(`pg ${side}`, box); pg.dataset.i = i;
    if (side !== 'R') { const h = document.createElement('h2'); h.textContent = '我們的相簿'; pg.prepend(h); }
    pics(i).forEach(({ n, note }, j) => {
      if (side === 'L' && j > 1 || side === 'R' && j < 2) return;
      const b = document.createElement('button'), im = document.createElement('img'), t = document.createElement('span'); b.type = 'button'; b.dataset.n = n; b.className = `k${j + 1}`; b.style.setProperty('--a1', (i * 3 + j) % 8); b.style.setProperty('--a2', (i * PER + j) % 10);   // 貼紙輪流用
      im.alt = note || '我們的回憶照片'; im.decoding = 'async'; im.draggable = false; im.src = src(n, 't/'); t.textContent = note; b.style.rotate = [-1.2, 1, .8, -1][j] + 'deg'; b.append(im, t); box.append(b);
    });
    cache.set(key, pg); return pg;
  }
  // 疊好第 i 張紙：上面是第 i 頁，底下是第 i+1 頁
  function stack(i) {
    k = i; const more = i + 1 < pages, R = wide ? 'R' : 'all', use = (q, c) => { q.className = `pg ${q.classList[1]} ${c}`; q.inert = c !== 'top' && c !== 'left'; q.style.clipPath = q.style.translate = ''; return q; }; leaf.classList.remove('pan');
    top = use(sheet(i, R), 'top'); flap.replaceChildren(...(more && wide ? [use(sheet(i + 1, 'L'), 'back')] : []), sheen);
    leaf.replaceChildren(...[wide && use(sheet(i, 'L'), 'left'), more && use(sheet(i + 1, R), 'under'), shade, top, cast, flap].filter(Boolean));
  }
  const px = v => v.toFixed(1) + 'px', poly = a => a.length > 2 ? `polygon(${a.map(q => px(q[0]) + ' ' + px(q[1])).join()})` : 'polygon(0 0)';
  function draw() {
    const w = leaf.clientWidth, h = leaf.clientHeight, x = w - 2 * w * p; l = lim(l, 0, Math.sqrt(Math.max(0, w * w - x * x)) * .98);   // 紙不會被扯離裝訂線
    const dx = w - x, dy = l, len = Math.hypot(dx, dy), up = len > 1; flap.hidden = cast.hidden = shade.hidden = !up; next.classList.toggle('busy', !!(end || drag)); const near = up ? lim(wide ? (p - .94) / .06 : (p - .86) / .14, 0, 1) : 0; if (!up) { top.style.clipPath = ''; return; }
    const nx = dx / len, ny = dy / len, mx = (w + x) / 2, my = h - l / 2, m = mx * nx + my * ny, far = q => q[0] * nx + q[1] * ny - m;
    // 摺線切成一格一格的，像像素畫
    const g = wide ? 4 : 3, stairs = (a, b) => {
      if (a[0] > b[0] || a[0] === b[0] && a[1] > b[1]) return stairs(b, a).reverse();   // 兩邊的紙用同一條鋸齒，才不會露縫
      const i = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 0 : 1, j = 1 - i, d = b[i] - a[i], out = []; let v = Math.round(a[j] / g) * g;
      for (let t = g; t < Math.abs(d); t += g) { const q = Math.round((a[j] + (b[j] - a[j]) * t / Math.abs(d)) / g) * g; if (q === v) continue; const e = a[i] + Math.sign(d) * t; out.push(i ? [v, e] : [e, v], i ? [q, e] : [e, q]); v = q; }
      return out;
    };
    const half = s => { let cut = -1; const out = [], c = [[0, 0], [w, 0], [w, h], [0, h]]; c.forEach((a, i) => { const b = c[(i + 1) % 4], u = far(a) * s, v = far(b) * s; if (u >= 0) out.push(a); if (u * v < 0) { if (u > 0) cut = out.length; const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); if (cut >= 0) out.splice(cut + 1, 0, ...stairs(out[cut], out[(cut + 1) % out.length])); return out; };
    top.style.clipPath = poly(half(-1));
    const a = 2 * nx * nx - 1, b = 2 * nx * ny, mat = `matrix(${a}, ${b}, ${-b}, ${a}, ${2 * m * nx}, ${2 * m * ny})`;
    flap.style.transform = mat; cast.style.transform = `translate(-5px, 4px) ${mat}`; flap.style.clipPath = cast.style.clipPath = poly(half(1).map(q => { const u = 2 * far(q), on = Math.abs(u) < g * 3; return on ? [w - q[0] + u * nx, q[1] - u * ny] : [w - q[0], q[1]]; }));   // 摺線上的點畫在原地，兩邊才接得起來
    // 明暗：漸層的方向跟摺線垂直，從摺線開始算
    const light = (e, X, x0) => { e.style.setProperty('--a', Math.atan2(X, -ny) + 'rad'); e.style.setProperty('--s', px((x0 - w / 2) * X + (my - h / 2) * ny + (Math.abs(w * X) + Math.abs(h * ny)) / 2)); e.style.setProperty('--d', px(len / 2)); };
    light(sheen, -nx, w - mx); light(shade, nx, mx); sheen.style.opacity = 1 - p ** 4; cast.style.opacity = wide ? 1 - p ** 4 : 1 - near; flap.style.opacity = wide ? 1 : 1 - near;   // 手機的紙翻到書外面，最後淡掉 shade.style.opacity = 1 - p * .7;
  }
  // 平常右下角微微翹起；最後一頁沒有下一頁，就不翹
  const rest = () => { if (k >= pages - 1) return [0, 0]; const s = (hover ? 84 : 64) * (leaf.clientHeight < 420 ? .75 : 1); return [s / 2 / leaf.clientWidth, s * .84]; };
  function glide(p1, l1, ms, bump, ease, done) {   // 從現在的樣子動到 (p1, l1)
    cancelAnimationFrame(raf); const p0 = p, l0 = l, t0 = performance.now(); end = done ? { p: p1, l: l1, done } : null;
    const step = now => {
      const u = lim((now - t0) / ms, 0, 1), e = ease(u); p = p0 + (p1 - p0) * e; l = l0 + (l1 - l0) * e + bump * Math.sin(Math.PI * e);
      if (u < 1) { draw(); raf = requestAnimationFrame(step); } else if (end) finish(); else draw();
    }; raf = requestAnimationFrame(step);
  }
  const soft = u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, out = u => 1 - (1 - u) ** 3;
  function curl(ms = 420) { if (calm.matches) { [p, l] = rest(); draw(); } else glide(...rest(), ms, 0, out); }
  function breathe() { if (!dlg.open || drag || end || hover || calm.matches || document.hidden || !cover.hidden || $('#box').open || k >= pages - 1) return; const [a, b] = rest(); p = a; l = b; glide(a, b, 900, 16, soft); }
  function finish() { if (!end) return; cancelAnimationFrame(raf); const f = end; end = null; p = f.p; l = f.l; f.done(); }   // 還在翻就先翻完
  function land(i) {   // 停在第 i 頁
    const fresh = i !== page; page = i; stack(i); $('#albumN').textContent = `${page + 1}／${pages}`; $('#albumPrev').disabled = page === 0; next.hidden = page === pages - 1;
    for (const [key, q] of cache) if (Math.abs(q.dataset.i - i) > 1) cache.delete(key);
    if (i) for (const s of wide ? ['L', 'R'] : ['all']) sheet(i - 1, s);   // 上一頁也先備好
    if (fresh) chat();
  }
  function chat() { const own = pics(page).map(q => ALBUM_TALK[q.n]).filter(Boolean); script = own.length ? [...own[Math.floor(Math.random() * own.length)]] : [...any()]; line(); }
  const gone = ms => glide(1, 0, ms, 0, out, () => { land(k + 1); p = l = 0; draw(); curl(); });   // 翻過去
  const back = ms => glide(...rest(), ms, 0, out, () => { land(k); draw(); });                     // 翻回來
  /* 手機往回看：不翻紙，畫面平移到左邊那一頁。q 是移了多少（0 還在這頁、1 到左邊那頁） */
  let q = 0;
  function slide(v) { q = v; top.style.translate = `${(v - 1) * 100}% 0`; leaf.querySelector(".under").style.translate = `${v * 100}% 0`; }
  function pan() { cancelAnimationFrame(raf); stack(page - 1); p = l = 0; draw(); leaf.classList.add("pan"); next.classList.add("busy"); slide(0); }
  function panTo(to, ms) {
    cancelAnimationFrame(raf); const q0 = q, t0 = performance.now(); end = { p: 0, l: 0, done: () => { land(to ? k : k + 1); draw(); curl(); } };
    const step = now => { const u = lim((now - t0) / ms, 0, 1); slide(q0 + (to - q0) * out(u)); if (u < 1) raf = requestAnimationFrame(step); else finish(); }; raf = requestAnimationFrame(step);
  }
  function turn(d) {
    finish(); if (drag?.on) return; const to = page + d; if (to < 0 || to >= pages) return; Music.blip(d > 0 ? 'E5' : 'C5', .08);
    if (calm.matches) { land(to); [p, l] = rest(); draw(); return; }
    if (d < 0 && !wide) { pan(); panTo(1, 480); return; }
    const lift = leaf.clientHeight * .2;
    if (d > 0) glide(1, 0, 720, lift, soft, () => { land(k + 1); p = l = 0; draw(); curl(); }); else { stack(to); p = 1; l = 0; draw(); glide(...rest(), 720, lift, soft, () => { land(k); draw(); }); }
  }
  $('#albumPrev').onclick = e => { if (!swiped || !e.detail) turn(-1); swiped = false; }; next.onclick = e => { if (!swiped || !e.detail) turn(1); swiped = false; }; $('#albumClose').onclick = () => dlg.close();
  next.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; if (!end && !drag) curl(200); } });
  next.addEventListener('pointerleave', () => { if (hover) { hover = false; if (!end && !drag) curl(200); } });
  dlg.addEventListener('keydown', e => { if (!cover.hidden) return; if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); });

  /* 用手指翻：紙跟著手指走，放開時看翻了多少、滑多快，決定翻過去還是彈回來 */
  let drag = null, swiped = false;
  function follow() {
    if (!drag?.on) return; if (drag.pan) { slide(q + (drag.q - q) * .5); raf = requestAnimationFrame(follow); return; } p += (drag.p - p) * .4; l += (drag.l - l) * .4; draw(); raf = requestAnimationFrame(follow);
  }
  book.addEventListener('pointerdown', e => {
    swiped = false; if (!e.isPrimary || e.button || drag || !cover.hidden || e.target.closest('#albumClose')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.clientX, t: e.timeStamp, v: 0, on: false, min: e.target.closest('#albumPrev, #albumNext, #albumWho') ? 20 : 12 };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, w = leaf.clientWidth, h = leaf.clientHeight;
    if (!drag.on) {
      if (Math.abs(dx) < drag.min || Math.abs(dx) < Math.abs(dy)) return;
      finish(); const d = dx < 0 ? 1 : -1; swiped = true; if (page + d < 0 || page + d >= pages || calm.matches) { if (calm.matches) turn(d); drag = null; return; }
      cancelAnimationFrame(raf); drag.on = true; drag.d = d; drag.w = wide ? w * 1.5 : d > 0 ? Math.max(drag.x - leaf.getBoundingClientRect().left, w * .6) : w * .85;
      if (d < 0 && !wide) { drag.pan = true; drag.q = 0; pan(); } else if (d < 0) { stack(page - 1); p = 1; l = 0; } raf = requestAnimationFrame(follow);
    }
    const dt = e.timeStamp - drag.t; if (dt > 0) { drag.v = drag.v * .5 + (e.clientX - drag.at) / dt * .5; drag.at = e.clientX; drag.t = e.timeStamp; }
    if (drag.pan) { drag.q = lim(dx / w, 0, 1); return; }   // 畫面跟著手指走
    const [r] = rest(), q = lim(drag.d > 0 ? r - dx / drag.w : 1 - dx / drag.w, .01, 1); drag.p = q; drag.l = Math.max(0, Math.sin(Math.PI * q) * h * .16 + 24 * (1 - q) - dy * .35);
  });
  function drop(e, cancel) {
    if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null; if (!g.on) return; cancelAnimationFrame(raf);
    if (g.pan) { const v = e.timeStamp - g.t > 90 ? 0 : g.v, to = !cancel && (Math.abs(v) > .2 ? v > 0 : g.q > .18) ? 1 : 0; if (to) Music.blip('C5', .08); panTo(to, 180 + 260 * Math.abs(to - q)); return; }
    const v = cancel || e.timeStamp - g.t > 90 ? 0 : g.v, go = cancel ? g.d < 0 : Math.abs(v) > (g.d > 0 ? .35 : .2) ? v < 0 : g.d > 0 ? p > .3 : p > .82, ms = 240 + 260 * (go ? 1 - p : p);
    if (go === g.d > 0) Music.blip(go ? 'E5' : 'C5', .08);
    if (go) gone(ms); else back(ms);
  }
  addEventListener('pointerup', e => drop(e)); addEventListener('pointercancel', e => drop(e, true));
  leaf.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || swiped || end) { swiped = false; return; } openPhoto(+b.dataset.n, b.firstChild.alt); });
  addEventListener('resize', () => { if (!dlg.open) return; finish(); cancelAnimationFrame(raf); drag = null; lay(); });
  function lay() { if (wide !== wideQ.matches) { wide = wideQ.matches; cache.clear(); } land(page); [p, l] = rest(); draw(); }   // 照現在的畫面大小重新排
  $('#albumWho').onclick = () => { if (swiped) { swiped = false; return; } script = script.length ? script : [...any()]; line(); Music.blip('G5', .06); };   // 點人物：說下一句
  dlg.addEventListener('close', () => { clearInterval(timer); clearInterval(idle); clearTimeout(lid); cancelAnimationFrame(raf); end = drag = null; hover = false; leaf.replaceChildren(); flap.replaceChildren(); cache.clear(); });   // 關上就把照片放掉
  // 先看到封面，一下子就自己翻開；點一下馬上開
  const cover = $('#albumCover'); let lid = 0; $('#albumSince').textContent = `${START_DATE.join('.')} 開始`;
  function lift() { clearTimeout(lid); if (cover.className) return; cover.className = 'open'; Music.blip('G5', .08); lid = setTimeout(() => { cover.hidden = true; }, 480); (next.hidden ? $('#albumClose') : next).focus({ preventScroll: true }); }
  cover.onclick = lift;
  function open() {
    warm(); cover.className = ''; cover.hidden = matchMedia('(prefers-reduced-motion: reduce)').matches; clearTimeout(lid); if (!cover.hidden) lid = setTimeout(lift, 1100);
    dlg.showModal(); lay(); chat(); clearInterval(idle); idle = setInterval(breathe, 3600); last = performance.now(); clearInterval(timer); timer = setInterval(tick, 200);
  }
  return { open, pose, warm, set wear(f) { wear = f; }, get on() { return dlg.open; }, debug: { list, pages, turn, tick, pose(a, b) { cancelAnimationFrame(raf); p = a; l = b; draw(); }, get now() { return { k, p, l, busy: !!end, drag: !!drag?.on }; }, get page() { return page; }, get mood() { return mood; }, face } };
})();
