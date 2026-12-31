const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const src = (n, dir = '') => `photos/${dir}p${String(n).padStart(3, '0')}.jpg`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wait = ms => new Promise(r => setTimeout(r, ms));
const LAST = CHAPTERS.length - 1;
const HATS = ['party', 'street', 'dusk', 'sakura', 'sunmoon', 'zodiac', 'sing', 'travel', 'sea', 'home', 'rain', 'pajama', 'shiba', 'winter', 'xmas', 'hundred', 'film'];   // 頭上有帽子、髮飾或包頭的衣服

/* ───────── 產生章節 ───────── */
const story = $('#story');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function photo(n, alt, i = 0) {
  const b = el('button', 'pic'); b.type = 'button'; b.dataset.n = n;
  const ra = RATIO[n] || 1;
  b.style.cssText = `--ra:${ra};--rw:${Math.min(1, ra)};--i:${i};--r:${[-2.6, 2.2, 1.6, -1.8][i % 4]}deg`;
  const img = el('img'); img.alt = alt; img.decoding = 'async'; img.src = src(n); img.draggable = false;
  b.append(img); return b;
}

/* ───────── 我們交給彼此的話：兩封信，點了才打開 ───────── */
const Words = (() => {
  const dlg = $('#words'), pick = $('#wordsPick'), read = $('#wordsRead'), W = id => WORDS.find(w => w.id === id);
  let t = 0, now = null, last = null, box = false;   // box：從家裡的信箱打開，收起來會回到信箱
  function env(w) {
    const b = el('button', `env ${w.id}`); b.type = 'button'; b.setAttribute('aria-label', `打開「${w.name}」`);
    b.innerHTML = `<span class="back"></span><span class="card"><i class="heart"></i>${w.name}</span><span class="front"></span><span class="flap"></span><span class="to">給 ${w.to}</span><span class="seal"><i class="heart"></i></span>`; return b;
  }
  function pair(go) {
    const p = el('div', 'pair');
    for (const w of WORDS) { const d = el('div', 'envbox'), b = env(w); b.onclick = () => go(w.id); d.append(b, el('p', 'name', w.name), el('p', 'date', w.when)); p.append(d); }
    return p;
  }
  function show(id) {
    const w = W(now = last = id), b = env(w), inner = read.querySelector('.sheet > div'); clearTimeout(t); b.disabled = true;
    pick.hidden = true; read.hidden = false; read.className = w.id; read.querySelector('.envbox').replaceChildren(b);
    inner.replaceChildren(el('p', 'when', w.when), el('h2', '', w.name), ...w.text.map(x => el('p', '', x)));
    $('#wordsOther').textContent = `看「${WORDS.find(x => x !== w).name}」`; $('#wordsRoll').scrollTop = 0;
    void read.offsetWidth; read.classList.add('open'); Music.chime();
    t = setTimeout(() => { read.classList.add('opened'); }, calm ? 0 : 2300);
  }
  function shelf() { clearTimeout(t); now = null; read.hidden = true; pick.hidden = false; }
  function open(id) {
    box = !id; last = null; if (box) { pick.querySelector('.pair').replaceWith(pair(show)); shelf(); }
    dlg.showModal(); if (id) show(id);
  }
  $('#wordsX').onclick = () => box ? shelf() : dlg.close();
  $('#wordsOther').onclick = () => { show(WORDS.find(w => w.id !== now).id); $('#wordsX').focus({ preventScroll: true }); };
  $('#wordsWrite').hidden = !MAIL_ENDPOINT; $('#wordsWrite').onclick = () => { last = null; openMail(); dlg.close(); };
  pick.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.addEventListener('keydown', e => e.stopPropagation());
  dlg.addEventListener('close', () => clearTimeout(t));
  return { open, pair, get on() { return dlg.open; }, get last() { return last; } };
})();

let reelPics = [];   // 底片四條，各 18 張照片的編號
const scenes = CHAPTERS.map((c, k) => {
  const s = el('section', `scene ${c.type || ''}${c.cake ? 'cakey' : c.flight ? 'flighty' : ''}${HATS.includes(c.wear) ? ' hatty' : ''}${c.wear === 'xmas' ? ' santa' : ''}${c.type ? '' : ' lap'}`);
  if (c.type === 'end') {
    const p = el('p');
    c.lines.forEach((l, i) => { const t = el('span', '', l); t.style.setProperty('--i', i); p.append(t); });
    const again = el('button', 'px main', '再回憶一次'); again.type = 'button'; again.id = 'again';
    const dl = el('a', 'px', '下載影片'); dl.id = 'dl';
    const row = el('div', 'btns'); row.append(again, dl);
    if (MAIL_ENDPOINT) { const w = el('button', 'px', '留言給誠'); w.type = 'button'; w.id = 'write'; row.append(w); }
    const home = el('button', 'px', '去我們的家'); home.type = 'button'; home.id = 'endHome'; row.append(home);
    s.append(p, row);
  } else if (c.type === 'letter') {
    // 卡片先收在信封裡，點愛心封蠟才打開（自動播放會自己開）
    const env = el('div', 'envbox');
    env.innerHTML = '<button class="env" type="button" aria-label="打開聖誕卡片"><span class="back"></span><span class="card"><i class="heart"></i>Merry Christmas</span><span class="front"></span><span class="flap"></span><span class="to">給 婷</span><span class="seal"><i class="heart"></i></span></button><p class="hint">點一下愛心，打開卡片</p>';
    env.firstElementChild.onclick = () => openEnvelope(s);
    s.append(env, photo(c.pics[0], '最重要的聖誕卡片'));
    const sheet = el('div', 'sheet'), inner = el('div');
    inner.append(el('h2', '', c.title), ...LETTER.map(t => el('p', '', t)));
    sheet.append(inner); s.append(sheet);
  } else if (c.type === 'words') {
    const note = el('div', 'note'); note.append(el('p', 'when', c.when), el('h2', '', c.title));
    s.append(note, Words.pair(id => Words.open(id)), el('p', 'hint', '點一下信封，打開來看'));
  } else if (c.type === 'recap') {
    s.append(Recap.build(c));
  } else if (c.type === 'film') {
    const head = el('div', 'note'); head.append(el('p', 'when', c.when), el('h2', '', c.title));
    const reel = el('div', 'reel'), pool = [...new Set([...WALL_PICS.filter(n => n < 43 || n > 57), ...INTRO_PICS])].sort(() => Math.random() - .5);
    reelPics = [0, 1, 2, 3].map(r => pool.slice(r * 18, r * 18 + 18));
    const cv = el('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', '四條慢慢捲動的底片，裡面是我們的回憶照片'); reel.append(cv);
    s.append(head, reel);
  } else {
    const note = el('div', 'note');
    note.append(el('p', 'when', c.when), el('h2', '', c.title.replace(/[，的又]|飛去/g, '$&\u200b')));   // 標題太長時只在這些地方換行，不會把詞切開
    if (c.type === 'map') {
      note.append(el('p', '', c.text)); s.append(TripMap.build(), note);
    } else if (c.type === 'wall') {
      const row = el('div', 'btns');
      row.innerHTML = '<button id="stick1" class="px main" type="button">貼一張</button><button id="stick8" class="px" type="button">一次貼 8 張</button><button id="unstick" class="px" type="button" disabled>收起來</button>';
      note.append(row);
      const board = el('div', 'board'); board.id = 'board';
      board.append(el('p', 'empty', '按「貼一張」，看看會翻到哪一天'));
      s.append(note, board);
    } else {
      note.append(el('p', '', c.text));
      if (c.route) {
        const r = el('div', 'route');
        r.innerHTML = '<i></i><b class="heart"></b>';
        r.firstChild.append(el('span', 'jet'));
        note.append(r);
      }
      const pics = el('div', `pics n${c.pics.length}${c.big ? ' big' : ''}`);
      pics.append(...c.pics.map((n, i) => photo(n, `${c.title}，照片 ${i + 1}`, i)));
      if (c.logo) note.append(Room.icon());
      if (c.room) { s.classList.add('singing'); pics.firstChild.after(Room.build()); }
      s.append(pics, note);
    }
  }
  s.setAttribute('aria-label', c.title);
  // 前兩章先載入，其他接近時才載入
  if (k > 1) s.querySelectorAll('img').forEach(i => { i.dataset.src = i.getAttribute('src'); i.removeAttribute('src'); });
  story.append(s); return s;
});
const FILM = CHAPTERS.findIndex(c => c.type === 'film');
const loadScene = i => scenes[i]?.querySelectorAll('img[data-src]').forEach(m => { m.src = m.dataset.src; delete m.dataset.src; });
/* 走遠的頁面把照片放掉，回來前兩頁再載入。全部留著要一百多 MB，iPhone 會隨機把畫面的一部分變黑 */
const freeScene = i => scenes[i].querySelectorAll('.pics img[src], .letter > .pic img[src]').forEach(m => { m.dataset.src = m.getAttribute('src'); m.removeAttribute('src'); });
// 進場動畫播完就結束，不要一直占著圖層
story.addEventListener('animationend', e => { if (/^(stick|rise)$/.test(e.animationName) && e.target.matches('.scene > .note, .pics > .pic')) e.target.classList.add('set'); });

/* ───────── 捲動位置 ⇄ 進度 ───────── */
/* 照片依畫面高度自動縮小，讓每一頁的照片、文字和對話框都放得下 */
let fitted = '';
function fit(force) {
  const base = getComputedStyle(scenes[0]).minHeight, key = innerWidth + base; if (!force && key === fitted) return; fitted = key;
  const list = scenes.filter(s => s.querySelector('.pics'));
  list.forEach(s => s.style.removeProperty('--u'));
  const max = parseFloat(base) + 1, big = list.filter(s => s.offsetHeight > max).map(s => [s, getComputedStyle(s).getPropertyValue('--u')]);
  const wordy = s => getComputedStyle(s).flexDirection !== 'column' && s.querySelector('.pics').offsetHeight <= (s.querySelector('.note')?.offsetHeight ?? 0);   // 並排時照片已經比紙卡矮，再縮也沒有用
  for (const [s, u] of big) for (let f = .96; f > .4 && s.offsetHeight > max && !wordy(s); f -= .04) s.style.setProperty('--u', `calc((${u}) * ${f.toFixed(2)})`);
}
let tops = [], vh = innerHeight;
const measure = () => { vh = innerHeight; tops = scenes.map(s => s.offsetTop); };
const maxY = () => document.documentElement.scrollHeight - innerHeight;
function progress(y) {
  if (y >= maxY() - 2) return LAST;
  let i = 0; while (i < LAST && tops[i + 1] <= y + 1) i++;
  return i === LAST ? LAST : i + clamp((y - tops[i]) / (tops[i + 1] - tops[i]), 0, 1);
}
const yOf = p => { const i = Math.floor(p); return i >= LAST ? tops[LAST] : tops[i] + (p - i) * (tops[i + 1] - tops[i]); };

/* 小遊戲的按鈕文字，和玩完回來時的對話 */
const GAMES = { plane: ['開飛機'], rain: ['幫忙撐傘'], shiba: ['摸摸柴犬', ['he', '汪！還要再摸摸']], gift: ['接禮物', ['he', '好多禮物！都給妳']] };

let cur = -1, started = false, bubbleT = 0;
const track = $('#track'), bubble = $('#bubble');
track.max = LAST;

let speaker = 0;   // 說話的人：-1 他（左）、1 她（右）、0 一起說
function say(line, sec = 5.5) {
  const [who, text] = Array.isArray(line) ? line : ['', line]; speaker = who === 'he' ? -1 : who === 'she' ? 1 : 0;
  bubble.classList.remove('show', 'he', 'she'); if (who) bubble.classList.add(who); void bubble.offsetWidth;
  bubble.firstElementChild.textContent = text; bubble.classList.add('show'); bubbleT = sec;
}
/* 對話框會碰到文字時先等一下（換頁滑動中、正在讀卡片），空出來才出現 */
const TEXTS = scenes.map(s => [...s.querySelectorAll('.note, .sheet, .hint, .pair, .end p, .end .btns')]);
function bubbleBlocked() {
  if (tween) return true;
  const b = bubble.getBoundingClientRect();
  return [cur - 1, cur, cur + 1].some(i => TEXTS[i]?.some(n => { const r = n.getBoundingClientRect(); return r.width && r.left < b.right + 4 && r.right > b.left - 4 && r.top < b.bottom && r.bottom > b.top - 4; }));
}
function enter(i) {
  if (i === cur) return;
  cur = i; const c = CHAPTERS[i];
  scenes.forEach((_, k) => { if (Math.abs(k - i) > 2) freeScene(k); });
  [i - 2, i - 1, i, i + 1, i + 2].forEach(loadScene);
  if (i >= FILM - 5) Reel.load();   // 底片張數多，提早載
  // 走到結尾：先謝幕，演完才出現最後的文字
  if (i === LAST && started && !called) curtainCall();
  const quiet = i === LAST && show;
  if (!quiet) scenes[i].classList.add('on');
  if (i === LAST && started && !quiet) unlockHome(true);
  if (started) { Music.play(c.song || 'love'); dropCake(!!c.cake); }
  Recap.go(started && c.type === 'recap');
  Closet.collect(c.wear); firePlan = started && !calm && c.fire ? Fireworks.plan(c.fire) : null; fronts = 0;
  const game = $('#play'); game.hidden = !c.game || !started; if (c.game) game.lastElementChild.textContent = GAMES[c.game][0];
  $('#where').textContent = c.title;
  track.setAttribute('aria-valuetext', c.title);
  $('#prev').disabled = i === 0; $('#next').disabled = i === LAST;
  if (started && !quiet) { say(c.bubble); walker.jump = 1; burst(i === LAST || c.title === '第 100 天' || c.title === '我們在一起了' ? 14 : 4); }
}

/* ───────── 謝幕 ───────── */
let show = null, called = false;
const stage = $('#stage'), stageC = stage.querySelector('canvas'), credit = $('#credit');
function sizeStage() { const q = innerWidth < 760 ? 3 : innerHeight < 520 ? 2 : 4; const w = Math.ceil(innerWidth / q), h = Math.ceil(innerHeight / q); stageC.fine = 2; stageC.width = w * 2; stageC.height = h * 2; stageC.style.width = w * q + 'px'; stageC.style.height = h * q + 'px'; }
function curtainCall() {
  if (called) return; called = true;
  if (calm) return;                                            // 使用者關閉動畫時直接看文字
  show = { t: 0, line: null }; story.inert = true; $('#world').inert = true; bubble.classList.remove('show'); bubbleT = 0;
  credit.className = ''; credit.hidden = true; $('#skipStage').hidden = false; stage.hidden = false; sizeStage(); Stage.draw(stageC, 0);
}
function stepShow(dt) {
  const { AT } = Stage, was = show.t, t = show.t = was + dt, past = k => was < k && t >= k;
  if (t >= AT.shut) { tween = null; if (Math.abs(scrollY - tops[LAST]) > 1) scrollTo(0, tops[LAST]); }   // 布幕後面偷偷換場
  if (past(AT.bows[0])) Music.clap(4.8);
  const line = Stage.credit(t);
  if (line !== show.line) { show.line = line; credit.hidden = !line; if (line) { credit.children[0].textContent = line[1]; credit.children[1].textContent = line[2]; credit.className = ''; void credit.offsetWidth; credit.className = 'in'; } }
  if (t >= AT.close) $('#skipStage').hidden = true;
  Stage.draw(stageC, t);
  if (past(AT.reveal + .5)) { scenes[LAST].classList.add('on'); unlockHome(true); Music.chime(); }
  if (t >= AT.end) { show = null; stage.hidden = true; story.inert = false; $('#world').inert = false; say(CHAPTERS[LAST].bubble); walker.jump = 1; burst(14); }
}
$('#skipStage').onclick = () => { if (show) show.t = Math.max(show.t, Stage.AT.close); };
for (const n of ['wheel', 'touchmove']) stage.addEventListener(n, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false });
addEventListener('keydown', e => { if (show && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key) && e.target.id !== 'skipStage') e.preventDefault(); });

/* ───────── 聖誕卡片的信封 ───────── */
let envTimer = 0;
function openEnvelope(s) {
  if (s.classList.contains('open')) return;
  s.classList.add('open'); burst(10);
  envTimer = setTimeout(() => { s.classList.add('opened'); measure(); burst(12); }, calm ? 0 : 2300);
}
function sealEnvelope() { clearTimeout(envTimer); $('.scene.letter').classList.remove('open', 'opened'); measure(); }

/* ───────── 生日大蛋糕 ───────── */
const cake = $('#cake');
let cakeTimer = 0;
function dropCake(on) {
  clearTimeout(cakeTimer); cake.classList.toggle('drop', on);
  // 落地的瞬間噴出愛心
  if (on) cakeTimer = setTimeout(() => {
    const r = cake.getBoundingClientRect();
    for (let i = 0; i < 22; i++) hearts.push({ x: (r.left + r.width * Math.random()) / S, y: walkH * S - groundPx / S - Math.random() * 26, v: 8 + Math.random() * 16, l: 1 + Math.random(), c: ['#ec7f6c', '#fff6e6', '#ffd58a', '#8fb4ff'][i % 4] });
  }, 1150);
}

/* ───────── 音量 ───────── */
const sound = $('#sound'), volume = $('#volume'), narrow = matchMedia('(max-width: 760px)'), tiny = matchMedia('(max-width: 760px), (max-height: 520px) and (orientation: landscape)');   // tiny：音量條先收起來
let soundT = 0;
function showVolume() { volume.value = Math.round(Music.volume * 100); volume.style.setProperty('--v', volume.value + '%'); sound.classList.toggle('muted', Music.volume === 0); $('#mute').setAttribute('aria-pressed', Music.volume === 0); }
function keepOpen() { clearTimeout(soundT); sound.classList.add('open'); soundT = setTimeout(() => sound.classList.remove('open'), 4000); }
volume.addEventListener('input', () => { Music.volume = volume.value / 100; showVolume(); keepOpen(); });
// 手機先展開音量條，再按一次才是靜音；電腦直接靜音
$('#mute').onclick = () => { if (!tiny.matches || sound.classList.contains('open')) { Music.toggle(); showVolume(); } keepOpen(); };
showVolume();

/* ───────── 移動與自動播放 ───────── */
const auto = { on: false, t: 0, y: 0 };
let tween = null;
function goTo(y, ms = 1400) {
  y = clamp(y, 0, maxY());
  if (calm) { scrollTo(0, y); tween = null; return; }
  tween = { a: scrollY, b: y, to: placeOf(y), t: 0, d: ms / 1000 };
}
function setAuto(on) {
  if (on && cur === LAST) goTo(0, 2400);
  auto.on = on; auto.t = 0; auto.y = scrollY;
  $('#auto').setAttribute('aria-pressed', on);
  $('#auto span').textContent = on ? '暫停' : '自動播放';
}
const dwell = c => c.stay || (c.type === 'recap' ? Recap.stay : c.type === 'letter' ? 83 : c.type === 'wall' ? 12 : c.type === 'film' ? 14 : 3.2 + (c.text || '').length / 12 + (c.pics?.length || 0) * .35);

let sticky = 0;
function autoStep(dt) {
  if (!auto.on || tween || show) return;
  if (cur === LAST) { setAuto(false); return; }
  if ($('#box').open || Words.on || scenes[cur].querySelector('.mapcard:not([hidden])')) return;
  const c = CHAPTERS[cur], total = dwell(c); auto.t += dt;
  if (c.type === 'letter' && auto.t > 2.2) openEnvelope(scenes[cur]);
  // 比螢幕長的章節（聖誕卡片）會慢慢往下捲
  const extra = tops[cur + 1] - tops[cur] - vh;
  if (extra > 24) {
    const lead = c.type === 'letter' ? 10 : 1.5, tail = c.type === 'letter' ? 5 : 2;
    const y = tops[cur] + extra * clamp((auto.t - lead) / (total - lead - tail), 0, 1);
    if (y > scrollY) scrollTo(0, y);
  }
  if (c.type === 'wall' && auto.t > 1 && (sticky += dt) > .9 && auto.t < total - 2) { sticky = 0; stick(); }
  if (auto.t > total && c.type === 'film' && !called && !calm) { curtainCall(); return; }
  if (auto.t > total) { auto.t = 0; goTo(tops[cur + 1]); }
}
const step = d => { setAuto(false); if (d > 0 && cur === LAST - 1 && !called && !calm) { curtainCall(); return; } goTo(tops[clamp(cur + d, 0, LAST)], 1200); };
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#auto').onclick = () => setAuto(!auto.on);
// 玩遊戲、開衣櫃時先暫停，回來再接著自動播放
$('#play').onclick = () => {
  const i = cur, was = auto.on; setAuto(false); tween = null; scrollTo(0, tops[i]);
  Games.open(i, Closet.by, won => {
    if (won && CHAPTERS[i].shift) shiftU[i] = .995;            // 玩到放晴、飛到了，故事的畫面也跟著到最後
    else if (won) { say(GAMES[CHAPTERS[i].game][1]); walker.jump = 1; burst(14); }
    if (was) setAuto(true);
  });
};
$('#wardrobe').onclick = () => { const was = auto.on; setAuto(false); Closet.open(CHAPTERS[Math.max(0, cur)].wear); $('#closet').addEventListener('close', () => { if (was) setAuto(true); }, { once: true }); };
/* 我們的家：從開頭或下面的小房子進去；離開後音樂換回那一頁的曲子 */
function goHome() {
  const was = auto.on; setAuto(false); if (!started) Music.start(); Music.play('love');
  Home.open(() => { if (started) Music.play(CHAPTERS[Math.max(0, cur)].song || 'love'); if (was) setAuto(true); });
}
$('#goHome').onclick = $('#startHome').onclick = $('#endHome').onclick = goHome;
/* 看完一次回憶（走到最後一頁）才會出現家的按鈕，記在這台裝置裡 */
function unlockHome(save) { if (save) store.set('seenStory', '1'); if (store.get('seenStory') || save) $('#goHome').hidden = $('#startHome').hidden = false; }
// 自己搭配時每一頁都可能戴帽子，對話框的位置要跟著留高
const HAIR = k => k === 'xmas' ? 2 : HATS.includes(k) ? 1 : 0;
const hatOf = wear => Closet.by ? Math.max(HAIR(Closet.by[1]), Math.min(1, HAIR(Closet.by[0]))) : HAIR(wear);
function dressUp() {
  const y = scrollY - (tops[cur] || 0), n = Closet.by ? hatOf() : -1;   // 重排前先記住看到哪裡
  ['bare', 'hat', 'santa'].forEach((k, i) => story.classList.toggle('all-' + k, i === n));
  fit(true); measure(); if (started) scrollTo(0, tops[Math.max(0, cur)] + y);
}
Closet.onchange = dressUp;
const manual = () => { tween = null; if (auto.on) setAuto(false); };
addEventListener('wheel', e => { if (started && !e.ctrlKey) manual(); }, { passive: true });
addEventListener('touchmove', e => { if (started && !e.target.closest?.('#world, #sound')) manual(); }, { passive: true });
addEventListener('keydown', e => {
  if (!started || show || $('dialog[open]') || e.target.matches?.('input')) return;
  if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
  else if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) manual();
});
track.addEventListener('input', () => { manual(); scrollTo(0, yOf(+track.value)); });

/* ───────── 像素情侶 ───────── */
const skyC = $('#sky'), walkC = $('#walk'), hero = $('#hero');
const walker = { p: 0, flip: false, walking: false, jump: 0 };
const HEAD = 76;   // 走路畫布比人物框多出的高度，雨傘和跳起來的頭才不會被切掉（要小於 #world 上方多留的 170px）
let VW = innerWidth, S = 3, fine = 3, zoom = 1, walkW = 0, walkH = 0, pad = 104, groundPx = 96, hearts = [];
/* 手機轉向、改視窗大小時每一頁的高度會變，所以每一格都記住看到哪裡，重排後捲回同一個地方。
   i 是第幾頁；比螢幕長的頁面用 r 記捲了幾成；o 是超出這一頁多少（捲到一半的時候） */
let place = { i: 0, r: 0, o: 0 }, laid = '';   // laid：上次排版的寬和一頁的高，手機網址列收起來時不會變
const yAt = p => tops[p.i] + p.r * slackOf(p.i) + p.o * vh;
const slackOf = i => i < LAST ? Math.max(0, tops[i + 1] - tops[i] - vh) : 0;
function placeOf(y, i) {
  if (i == null) { i = 0; while (i < LAST && tops[i + 1] <= y + 2) i++; }
  const s = slackOf(i), off = y - tops[i], k = clamp(off, 0, s); return { i, r: s ? k / s : 0, o: (off - k) / vh };
}
function resize() {
  const q = innerWidth < 760 ? 3 : 4;
  skyC.width = Math.ceil(innerWidth / q); skyC.height = Math.ceil(skyC.clientHeight / q);
  VW = document.documentElement.clientWidth;
  const world = $('#world');
  pad = track.offsetLeft + 14; groundPx = world.clientHeight - $('#couple').offsetTop - $('#couple').offsetHeight + 4;
  S = $('#couple').offsetHeight < 80 ? 2 : 3;
  zoom = S === 3 ? 4 / 3 : 1;   // 讓角色的一格剛好是整數個像素：電腦 2、手機 1
  walkW = Math.ceil(VW / S); walkH = Math.ceil((groundPx - 4 + $('#couple').offsetHeight + HEAD) / S);
  fine = S === 2 ? 4 : 3;   // 手機的畫布畫兩倍細，小人的每一格才會一樣大
  walkC.width = walkW * fine; walkC.height = walkH * fine; walkC.style.width = walkW * S + 'px'; walkC.style.height = walkH * S + 'px';
  flightC.width = Math.ceil(VW / S); flightC.height = Math.ceil(innerHeight / S); flightC.style.width = flightC.width * S + 'px'; flightC.style.height = flightC.height * S + 'px';
  hero.width = 416; hero.height = 176;
  const hs = Math.floor(Math.min(innerWidth * .9 / 104, innerHeight * .3 / 44)); hero.style.width = 104 * hs + 'px';
  if (show) sizeStage();
  Reel.resize();
  fit(); measure();
  const key = VW + '/' + Math.min(...scenes.map(s => s.offsetHeight)), same = key === laid; laid = key;
  // 大小沒變就不動，免得打斷正在滑的手指；但轉向途中瀏覽器可能把位置擠到最後一頁，跳超過半頁就要拉回來
  if (started && (!same || !tween && Math.abs(scrollY - yAt(place)) > vh / 2)) {
    if (tween) { place = tween.to; tween = null; auto.t = 0; }   // 正在滑過去：直接到要去的那一頁
    scrollTo(0, yAt(place));
  }
}
const xOf = p => pad + p / LAST * (VW - 2 * pad);
function burst(n) {
  for (let i = 0; i < n; i++) hearts.push({ x: xOf(walker.p) / S + (Math.random() - .5) * 34, y: walkH - groundPx / S - 12 - Math.random() * 10, v: 6 + Math.random() * 8, l: 1 + Math.random() * .8, c: ['#ec7f6c', '#f7b6b0', '#f3b04f'][i % 3] });
}
$('#couple').onclick = () => { walker.jump = 1; burst(7); say(POKES[Math.floor(Math.random() * POKES.length)], 2.6); };

/* ───────── 煙火 ─────────
   data.js 的 fire 寫了哪幾頁要放。dim 是放煙火時天色暗多少，放完會慢慢亮回來 */
const fireShow = Fireworks.make(), fireFront = Fireworks.make(), festU = {};   // fireFront：畫在照片前面的
let firePlan = null, fronts = 0, frontOn = false;
// 挑照片和文字擋住最少的地方放。照片蓋滿天空時（手機），前幾發改放在照片前面，但不蓋到文字
function shootFire(o) {
  const low = CHAPTERS[cur].type === 'end' ? .6 : .34, rects = q => [...scenes[cur].querySelectorAll(q)].map(b => b.getBoundingClientRect()), texts = rects('.note, .btns, p'), pics = rects('.pic'), m = innerWidth * .83;
  if (innerWidth > 760) pics.push({ left: m - 60, right: m + 60, top: innerHeight * .27, bottom: innerHeight * .5 });   // 月亮
  const spot = (q, boxes, y0, y1) => {
    const r = Math.min(26 * q, innerWidth * .3); let best = [0, 0], score = Infinity;
    for (let i = 0; i < 24; i++) {
      const x = r + Math.random() * Math.max(1, innerWidth - r * 2), y = r + 8 + y0 * innerHeight + Math.random() * innerHeight * (y1 - y0);
      let s = 0; for (const b of boxes) s += Math.max(0, Math.min(x + r, b.right) - Math.max(x - r, b.left)) * Math.max(0, Math.min(y + r, b.bottom) - Math.max(y - r, b.top)) / (r * r * 4);
      if (s + Math.random() * .1 < score) { score = s; best = [x / q, y / q]; }
    }
    return [best, score];
  };
  const q = innerWidth / skyC.width, [at, hidden] = spot(q, [...texts, ...pics], 0, low);
  if (hidden > .4 && pics.length && fronts < 6) {
    const faces = pics.map(b => ({ left: b.left + (b.right - b.left) * .2, right: b.right - (b.right - b.left) * .2, top: b.top + (b.bottom - b.top) * .12, bottom: b.bottom - (b.bottom - b.top) * .35 }));   // 照片中間通常是臉，盡量不要擋到
    fronts++; const [b] = spot(S, [...texts, ...texts, ...faces], 0, .36); fireFront.launch({ ...o, kind: o.kind === 'mum' ? 'ring' : o.kind, edge: true, x: b[0], y: b[1], from: flightC.height * .5 }); return;
  }
  fireShow.launch({ ...o, x: at[0], y: at[1], from: skyC.height * .78 });
}
function stepFire(dt) {
  for (const [i, c] of CHAPTERS.entries()) if (c.fire?.dim) { const goal = i === cur && firePlan && !(firePlan.done && !fireShow.n && !fireFront.n) ? c.fire.dim : 0, u = festU[i] || 0; festU[i] = u < goal ? Math.min(goal, u + dt / 1.1) : Math.max(goal, u - dt / 1.6); }
  if (!firePlan) fireFront.clear();   // 翻到別頁，照片前面的就收掉
  if (firePlan && !tween && !show && !document.hidden) firePlan.step(dt, shootFire);
  fireShow.step(dt); fireFront.step(dt);
}
function drawFront() {
  if (!fireFront.n && !frontOn) return; frontOn = fireFront.n > 0;
  const c = flightC.getContext('2d'); c.clearRect(0, 0, flightC.width, flightC.height); fireFront.draw(c);
}
/* ───────── 同一頁裡慢慢變化的場景 ───────── */
const flightC = $('#flight'), shiftU = {};
function stepShift(dt) {
  for (const [i, c] of CHAPTERS.entries()) {
    if (!c.shift) continue;
    if (i !== cur) { if (Math.abs(walker.p - i) > .95) shiftU[i] = undefined; continue; }   // 離開後重來
    const before = shiftU[i] ?? -1.3 / c.shiftTime;                                          // 先停一下再開始變
    const u = shiftU[i] = calm ? 1 : Math.min(1, before + dt / c.shiftTime);
    if (u >= 1 && before < 1) { say(c.arrive); walker.jump = 1; burst(14); }
  }
}
function sceneAt(i, at) {
  const c = CHAPTERS[i]; if (!c.shift) return [Pixel.blend(c.sky, 'fest', festU[i] || 0), [[c.deco, 1]]];
  const x = clamp(at ?? shiftU[i] ?? 0, 0, 1) * (c.shift.length - 1), k = Math.min(c.shift.length - 2, Math.floor(x)), f = clamp((x - k - .15) / .7, 0, 1), e = f * f * (3 - 2 * f);
  return [Pixel.blend(c.shift[k][0], c.shift[k + 1][0], e), [[c.shift[k][1], 1 - e], [c.shift[k + 1][1], e]]];
}
const mergeDeco = list => { const m = {}; for (const [k, a] of list) m[k] = (m[k] || 0) + a; return Object.entries(m); };

let worn, wornAt = -9;
function drawWalk(t, pal, deco) {
  const c = walkC.getContext('2d'), W = walkW, H = walkH, gy = H - Math.round(groundPx / S);
  c.setTransform(fine, 0, 0, fine, 0, 0); c.clearRect(0, 0, W, H);
  Backdrop.soil(c, W, gy, H, pal);
  Deco.ground(c, W, gy, deco, t, zoom);
  // 小路與每一站的愛心
  const a = Math.round(pad / S), b = Math.round((VW - pad) / S), py = gy + 6;
  c.fillStyle = Pixel.css(Pixel.mix(pal.k, [60, 40, 56], .25)); for (let x = a; x < b; x += 4) c.fillRect(x, py, 2, 1);
  const px = xOf(walker.p) / S;
  c.fillStyle = '#d95f50'; if (px > a) c.fillRect(a, py, Math.round(px - a), 1);
  const todo = CHAPTERS[Math.max(0, cur)].sky === 'xmas' ? '#a3a9cc' : '#fff6e6';
  const small = (b - a) / LAST < 11;
  for (let i = 0; i <= LAST; i++) {
    const x = Math.round(xOf(i) / S), done = i <= walker.p + .05, key = ['我們在一起了', '第 100 天'].includes(CHAPTERS[i].title) || CHAPTERS[i].type === 'letter';
    if (small && !key) { c.fillStyle = done ? '#d95f50' : todo; c.fillRect(x - 1, py - 1, 3, 3); continue; }
    if (key && !small) { for (const [q, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) Pixel.heart(c, x - 3 + q, py - 3 + w, '#33232f'); Pixel.heart(c, x - 3, py - 3, done ? '#d95f50' : '#ffd58a'); }
    else Pixel.heart(c, x - 2, py - 2, done ? '#d95f50' : todo, true);
  }
  const now = CHAPTERS[Math.max(0, cur)];
  if (now.sing) for (let i = 0; i < 8; i++) {
    const u = (t * .3 + i * .377) % 1;
    c.globalAlpha = Math.sin(u * Math.PI); Pixel.note(c, Math.round(px - 42 + i * 12 + Math.sin(u * 7 + i) * 3), Math.round(gy - 9 - u * 26), ['#fff6e6', '#ffd58a', '#f7b6b0'][i % 3]);
  }
  c.globalAlpha = 1;
  // 飛去找她：他先出發，海上沒有人，她在古晉等，降落後才牽手
  const fu = now.flight ? shiftU[cur] ?? 0 : 1, look = fu < .05 ? 4 : fu < .7 ? -1 : fu < 1 ? 3 : 0;
  c.save(); c.translate(Math.round(px), gy + 1); c.scale(zoom, zoom);
  bubble.classList.toggle('over', (pal.w.rain || 0) > .03);   // 撐傘時對話框往上讓一點
  const hat = hatOf(now.wear), dress = Closet.by?.join() || now.wear; bubble.classList.toggle('hat', hat > 0); bubble.classList.toggle('santa', hat > 1);
  if (worn !== dress) { worn = dress; wornAt = t; }   // 走到新的一站就換衣服
  if (look >= 0) Pixel.party(c, 0, 0, { walking: walker.walking, flip: walker.flip, t, look: look || (now.sing && !Closet.by ? 2 : 0), wear: now.wear, by: Closet.by, jump: walker.jump > 0 ? Math.abs(Math.sin(walker.jump * Math.PI * 2)) * 3 : 0, rain: (pal.w.rain || 0) * 1.8 });
  // 換裝時閃一圈小星星
  const w = (t - wornAt) / .8;
  if (w >= 0 && w < 1 && look >= 0) for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 12 + w * 14 + i % 3 * 3, x = Math.round(Math.cos(a) * r), y = Math.round(-16 + Math.sin(a) * r * .8), big = (i + Math.floor(w * 6)) % 3 ? 0 : 1;
    c.globalAlpha = 1 - w; c.fillStyle = ['#fff6e6', '#ffd58a', '#f7b6b0'][i % 3]; c.fillRect(x - big, y, 1 + big * 2, 1); c.fillRect(x, y - big, 1, 1 + big * 2);
  }
  c.globalAlpha = 1; c.restore();
  if (!['rain', 'xmas'].includes(now.sky)) [['#8fb4ff', 76, 22, 0], ['#ffd58a', -74, 30, 2], ['#f3a3b5', 86, 12, 4]].forEach(([col, dx, dy, k]) =>
    Pixel.butterfly(c, Math.round(px + dx + Math.sin(t * .8 + k) * 7), Math.round(gy - dy + Math.sin(t * 1.7 + k) * 4), col, Math.floor(t * 6 + k) % 2));
  for (const h of hearts) { c.globalAlpha = clamp(h.l * 1.5, 0, 1); Pixel.heart(c, Math.round(h.x + Math.sin(h.y * .3) * 1.5), Math.round(h.y), h.c, true); }
  c.globalAlpha = 1;
}

/* ───────── 主迴圈 ───────── */
let shiftAt = 0, flying = false, last = 0, lastDraw = 0, T = 0;
function frame(now) {
  if (Games.on || Home.on) { last = shiftAt = now; requestAnimationFrame(frame); return; }   // 玩小遊戲時故事先停住
  const dt = Math.min(.3, (now - last) / 1000 || 0); last = now; T += dt;
  if (started && document.documentElement.clientWidth !== VW) resize();   // 有的手機轉向後比較晚才通知
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / tween.d); tween.b = clamp(yAt(tween.to), 0, maxY());   // 途中頁面高度可能會變
    const e = tween.t < .5 ? 2 * tween.t ** 2 : 1 - (-2 * tween.t + 2) ** 2 / 2;
    scrollTo(0, tween.a + (tween.b - tween.a) * e);
    if (tween.t >= 1) { tween = null; auto.t = 0; }
  }
  if (show) stepShow(dt);
  const y = scrollY, p = started ? progress(y) : 0;
  if (started) {
    let i = 0; while (i < LAST && tops[i + 1] <= y + vh * .45) i++;
    if (y >= maxY() - 2) i = LAST;
    place = placeOf(y, i); enter(i); autoStep(dt);
    // 自動播放停留時，兩人仍繼續慢慢往下一站走
    let goal = p;
    if (auto.on && !tween && cur < LAST) goal = Math.max(p, Math.min(cur + .8, cur + auto.t / dwell(CHAPTERS[cur]) * .8));
    else if (auto.on && tween && tween.b > tween.a) goal = Math.max(p, walker.p);
    const d = goal - walker.p, v = d * Math.min(1, dt * 5);
    walker.p = Math.abs(d) < .002 ? goal : walker.p + v;
    walker.walking = auto.on || Math.abs(d) > .012;
    if (Math.abs(d) > .03) walker.flip = d < 0; else if (auto.on || Math.abs(d) < .005) walker.flip = false;
    if (document.activeElement !== track || auto.on || tween) track.value = p;
    const x = xOf(walker.p), bw = bubble.offsetWidth, bx = clamp(x - bw / 2, 12, VW - bw - 12);
    $('#couple').style.transform = `translateX(${x}px)`;
    bubble.style.transform = `translateX(${bx}px)`; bubble.style.setProperty('--tail', clamp(x + speaker * (walker.flip ? -7 : 7) * zoom * S - bx, 32, bw - 32) + 'px');   // 尖角指向說話的人
    if (bubbleT > 0) {
      bubble.classList.toggle('wait', bubbleBlocked());
      if (!tween && (bubbleT -= dt) <= 0) bubble.classList.remove('show');
    }
    if (cur === LAST && !calm && Math.random() < dt * 1.6) burst(1);
    if (Math.abs(cur - FILM) < 2 && !show) Reel.draw(calm ? 0 : dt);
  }
  walker.jump = Math.max(0, walker.jump - dt * 1.6);
  if (started) stepFire(dt);
  hearts = hearts.filter(h => (h.y -= h.v * dt, h.l -= dt) > 0);
  if (now - lastDraw > 48) {
    lastDraw = now;
    if (CHAPTERS[cur]?.cake || cake.classList.contains('drop')) Deco.bigCake(cake.getContext('2d'), calm ? 0 : T);
    for (const k of [cur, cur + 1]) if (CHAPTERS[k]?.room) scenes[k].querySelector('.room').tick(calm ? 3 : T);
    const i = Math.floor(p), f = p - i, e = clamp((f - .25) * 2, 0, 1);
    if (started) stepShift(Math.min(1.5, (now - shiftAt) / 1000 || 0)); shiftAt = now;
    const [pa, da] = sceneAt(i), [pb, db] = sceneAt(Math.min(LAST, i + 1)), pal = Pixel.blend(pa, pb, e);
    pal.plane = (CHAPTERS[i].plane ? 1 - e : 0) + (CHAPTERS[Math.min(LAST, i + 1)].plane ? e : 0);
    if (started && fireShow.n) pal.fire = c => fireShow.draw(c);
    if (started) drawFront();
    const deco = mergeDeco([...da.map(([k, a]) => [k, a * (1 - e)]), ...db.map(([k, a]) => [k, a * e])]);
    const fly = CHAPTERS[cur]?.flight ? shiftU[cur] ?? 0 : 0;
    if (started && (fly > 0 || flying)) { flying = fly > 0 && fly < 1; Deco.flight(flightC.getContext('2d'), flightC.width, flightC.height, flightC.height - Math.round(groundPx / S), fly, T, 30, xOf(walker.p) / S + (VW > 760 ? VW * .25 / S : 30)); }
    if (started || $('#count').hidden) Pixel.sky(skyC, pal, calm ? 3 : T, walker.p * 3 + fly * 9, started && deco);
    if (started) drawWalk(calm ? 3 : T, pal, deco);
    else if (!$('#title').hidden) { const c = hero.getContext('2d'); c.setTransform(4, 0, 0, 4, 0, 0); c.clearRect(0, 0, 104, 44); Pixel.party(c, 52, 42, { walking: !calm, t: T }); Pixel.butterfly(c, 80, Math.round(13 + Math.sin(T * 2) * 3), '#5f86d8', Math.floor(T * 6) % 2); }
  }
  requestAnimationFrame(frame);
}

/* ───────── 底片 ─────────
   四條底片都畫在同一張畫布上。照片先縮成剛好的大小，排在一張小圖裡備用，記憶體用得很少 */
const Reel = (() => {
  const wrap = $('.reel'), cv = wrap.firstChild, c = cv.getContext('2d'), sheet = document.createElement('canvas'), s = sheet.getContext('2d');
  const V = [.36, -.28, .32, -.25], TILT = [-.0122, .0105, -.0122, .0105], GAP = 9, EDGE = 14, COLS = 12, x = [0, 0, 0, 0];   // V：每秒幾張，負的往右
  const list = reelPics.flatMap((l, r) => l.map((n, k) => ({ n, r, k }))), at = (r, k) => r * 18 + k;
  let W = 0, h = 0, hole = 0, fw = 0, fh = 0, q = 1, dirty = true, loading = false, over = -1;
  // 裁切方式和其他照片一樣：填滿格子，偏上方
  function put(i) {
    const m = list[i].img; if (!m?.naturalWidth || !fw) return;
    const w = sheet.width / COLS, t = sheet.height / 6, k = Math.max(w / m.naturalWidth, t / m.naturalHeight), sw = w / k, sh = t / k;
    s.drawImage(m, (m.naturalWidth - sw) / 2, (m.naturalHeight - sh) * .22, sw, sh, i % COLS * w, Math.floor(i / COLS) * t, w, t);
  }
  function load() { if (loading) return; loading = true; list.forEach((o, i) => { o.img = new Image(); o.img.onload = () => put(i); o.img.src = src(o.n, 't/'); }); }
  function size() {
    const H = wrap.clientHeight; W = wrap.clientWidth; if (!W || H < 40) return false;
    q = Math.min(2, devicePixelRatio || 1); h = (H - GAP * 3) / 4; hole = clamp(innerHeight * .011, 7, 11); fh = h - hole * 4; fw = fh * 1.12;
    cv.width = Math.round(W * q); cv.height = Math.round((H + EDGE * 2) * q); cv.style.height = H + EDGE * 2 + 'px';
    sheet.width = Math.ceil(fw * q) * COLS; sheet.height = Math.ceil(fh * q) * 6; list.forEach((_, i) => put(i)); dirty = false; return true;
  }
  function draw(dt) {
    if (dirty && !size()) return;
    load(); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, cv.height / q);
    const L = W * .52, step = fw + 8, w = sheet.width / COLS, t = sheet.height / 6;
    for (let r = 0; r < 4; r++) {
      if (over !== r) x[r] = (x[r] + V[r] * dt + 18) % 18;
      c.save(); c.translate(W / 2, EDGE + r * (h + GAP) + h / 2); c.rotate(TILT[r]);
      c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-L, -h / 2 + 5, L * 2, h); c.fillStyle = '#1c141c'; c.fillRect(-L, -h / 2, L * 2, h);
      c.fillStyle = 'rgba(248,234,210,.85)'; for (let a = -L + hole; a < L; a += hole * 2) { c.fillRect(a, -h / 2 + hole / 2, hole, hole); c.fillRect(a, h / 2 - hole * 1.5, hole, hole); }
      const first = Math.floor(x[r]);
      for (let k = first, a = -L - (x[r] - first) * step; a < L; k++, a += step) {
        const i = at(r, k % 18);
        if (list[i].img?.naturalWidth) c.drawImage(sheet, i % COLS * w, Math.floor(i / COLS) * t, w, t, a, -fh / 2, fw, fh); else { c.fillStyle = '#3a2c38'; c.fillRect(a, -fh / 2, fw, fh); }
      }
      c.restore();
    }
  }
  // 點到第幾條、哪一張
  function hit(e) {
    if (!fw) return null; const b = cv.getBoundingClientRect(), X = e.clientX - b.left - W / 2, Y = e.clientY - b.top - EDGE;
    for (let r = 0; r < 4; r++) {
      const y = Y - r * (h + GAP) - h / 2, u = X * Math.cos(TILT[r]) + y * Math.sin(TILT[r]), v = y * Math.cos(TILT[r]) - X * Math.sin(TILT[r]);
      if (Math.abs(v) > h / 2) continue;
      const p = (u + W * .52) / (fw + 8) + x[r], k = Math.floor(p), on = Math.abs(v) < fh / 2 && (p - k) * (fw + 8) < fw;
      return { r, n: on ? list[at(r, k % 18)].n : 0 };
    }
    return null;
  }
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const o = hit(e); over = o ? o.r : -1; cv.style.cursor = o?.n ? 'zoom-in' : ''; });
  cv.addEventListener('pointerleave', () => { over = -1; });
  cv.addEventListener('click', e => { const o = hit(e); if (o?.n) openPhoto(o.n, '底片裡的回憶照片'); });
  // 切到別的 App 再回來，畫布可能被清掉，重畫一次
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dirty = true; });
  return { load, draw, hit, resize: () => { dirty = true; } };
})();

/* ───────── 照片牆 ───────── */
let bag = [], zTop = 1;
const board = $('#board');
function stick() {
  if (!bag.length) bag = [...new Set(WALL_PICS)].sort(() => Math.random() - .5);
  const n = bag.pop(), b = photo(n, '隨機貼上的回憶照片');
  board.querySelector('.empty')?.setAttribute('hidden', '');
  const w = board.clientWidth, h = board.clientHeight, bw = clamp(Math.min(w * .3, h * .5), 104, 210);
  b.style.setProperty('--bw', bw + 'px'); b.style.setProperty('--r', (Math.random() * 22 - 11).toFixed(1) + 'deg');
  // 試幾個位置，挑離其他照片最遠的，才不會全部疊在一起
  const others = [...board.querySelectorAll('.pic')].slice(-14).map(o => [o.offsetLeft, o.offsetTop]);
  let best = null, score = -1;
  for (let i = 0; i < 9; i++) {
    const x = 14 + Math.random() * (w - bw - 28), y = 10 + Math.random() * Math.max(0, h - bw * 1.11 - 10);
    const s = Math.min(1e9, ...others.map(o => Math.hypot(o[0] - x, o[1] - y)));
    if (s > score) { score = s; best = [x, y]; }
  }
  b.style.left = best[0] + 'px'; b.style.top = best[1] + 'px'; b.style.zIndex = zTop++;
  board.append(b);
  const all = board.querySelectorAll('.pic'); if (all.length > 36) all[0].remove();
  $('#unstick').disabled = false;
}
$('#stick1').onclick = stick;
$('#stick8').onclick = async () => { for (let i = 0; i < 8; i++) { stick(); await wait(calm ? 0 : 120); } };
$('#unstick').onclick = () => { board.querySelectorAll('.pic').forEach(p => p.remove()); board.querySelector('.empty').removeAttribute('hidden'); $('#unstick').disabled = true; };
let drag = null, dragged = false;
board.addEventListener('pointerdown', e => {
  const b = e.target.closest('.pic'); dragged = false;
  if (!b) return; b.style.zIndex = zTop++;
  if (e.pointerType !== 'mouse') return;
  drag = { b, x: e.clientX - b.offsetLeft, y: e.clientY - b.offsetTop, sx: e.clientX, sy: e.clientY };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!dragged && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return;
  dragged = true; drag.b.classList.add('drag');
  drag.b.style.left = clamp(e.clientX - drag.x, 0, board.clientWidth - drag.b.offsetWidth) + 'px';
  drag.b.style.top = clamp(e.clientY - drag.y, 0, board.clientHeight - drag.b.offsetHeight) + 'px';
});
addEventListener('pointerup', () => { drag?.b.classList.remove('drag'); drag = null; });

/* ───────── 放大照片 ───────── */
const box = $('#box');
function openPhoto(n, alt) { const m = box.querySelector('img'); m.src = src(n); m.alt = alt; box.showModal(); }
story.addEventListener('click', e => {
  const b = e.target.closest('.pic'); if (!b || dragged) { dragged = false; return; }
  openPhoto(b.dataset.n, b.querySelector('img').alt);
});
box.addEventListener('click', () => box.close());

/* ───────── 留言板：寫信 → 預覽 → 寄出 ───────── */
const mail = $('#mail'), mailText = $('#mailText'), mailName = $('#mailName');
const mailStep = id => ['mailWrite', 'mailView', 'mailFly'].forEach(k => { $('#' + k).hidden = k !== id; });
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* 無痕模式 */ } } };
function openMail() { mailText.value = store.get('letter') || ''; mailStep('mailWrite'); mail.className = ''; mail.showModal(); mailText.focus(); }
$('#write')?.addEventListener('click', openMail);
mailText.addEventListener('input', () => store.set('letter', mailText.value));          // 寫到一半關掉也不會不見
mail.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => mail.close(); });
mail.addEventListener('cancel', e => { if (mail.classList.contains('busy')) e.preventDefault(); });
$('#mailWrite').onsubmit = e => {
  e.preventDefault(); if (!mailText.value.trim()) { mailText.value = ''; mailText.reportValidity(); return; }
  const d = new Date();
  $('.mdate').textContent = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  $('.mbody').textContent = mailText.value.trim(); $('.mfrom').textContent = mailName.value.trim();
  $('.merr').hidden = true; mailStep('mailView'); mail.scrollTop = 0; $('#mailSend').focus();
};
$('#mailEdit').onclick = () => { mailStep('mailWrite'); mailText.focus(); };
async function deliver() {
  if ($('#mailTrap').value) return;                                                     // 機器人才會填這一格
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
  try {
    // text/plain 才不會觸發跨網域預檢，Google Apps Script 不支援預檢
    const r = await fetch(MAIL_ENDPOINT, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name: mailName.value.trim(), text: mailText.value.trim() }) });
    const j = await r.json().catch(() => ({}));
    if (j.ok !== true) throw new Error(j.error || r.status);
  } finally { clearTimeout(t); }
}
/* 一群愛心從信封噴出來 */
function heartRain(n, from, far) {
  if (calm) return;
  const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const h = el('i', 'heart spark'), a = Math.random() * Math.PI * 2, d = far * (.35 + Math.random() * .65), s = .7 + Math.random() * 1.5;
    h.style.cssText = `left:${x}px;top:${y}px;background:${['#ec7f6c', '#f7b6b0', '#ffd58a', '#fff6e6', '#8fb4ff'][i % 5]}`; mail.append(h);
    h.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(${s})`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.15}px), calc(-50% + ${Math.sin(a) * d + 220}px)) scale(${s * .8}) rotate(${Math.random() * 90 - 45}deg)`, opacity: 0 }], { duration: 1900 + Math.random() * 1300, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => h.remove();
  }
}
// 等信封的動畫真的做完，慢的手機也不會搶拍
const settled = n => Promise.race([wait(7000), Promise.all(n.getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().endTime < 1e5).map(a => a.finished.catch(() => {})))]);
$('#mailSend').onclick = async () => {
  if (mail.classList.contains('busy')) return;
  mail.className = 'busy'; mailStep('mailFly'); $('#mailFly .btns').hidden = true; $('.mstate').textContent = '把信摺好，放進信封…';
  void mail.offsetWidth; mail.classList.add('pack');
  const post = $('.post'), sent = deliver().then(() => null, e => e);
  await settled(post); $('.mstate').textContent = '寄送中…'; mail.classList.add('hold');
  const bad = await sent;
  if (bad) {
    console.error('留言寄送失敗', bad); mail.className = ''; mailStep('mailView');
    $('.merr').textContent = '這次沒有寄出去，信還在，沒有不見。檢查一下網路，再按一次「寄出去」。'; $('.merr').hidden = false; return;
  }
  mail.classList.add('fly'); Music.chime(); heartRain(26, post, 230); $('.mstate').textContent = '飛過去囉！';
  for (let i = 0; i < 9 && !calm; i++) { await wait(130); heartRain(3, post, 60); }                 // 飛行時一路掉愛心
  await settled(post);
  store.set('letter', ''); mail.className = 'done'; $('.mstate').textContent = '寄出去了！誠會收到妳的信 ♥';
  heartRain(60, $('.mstate'), Math.min(innerWidth, 900) * .55); $('#mailFly .btns').hidden = false; $('#mailFly .btns button').focus();
};

/* ───────── 開場：認識 → 在一起 → 1…100 ───────── */
const intro = $('#intro');
let skipIntro = null;
const dayDate = d => { const t = new Date(START_DATE[0], START_DATE[1] - 1, START_DATE[2] + d - 1); return `${t.getFullYear()}.${String(t.getMonth() + 1).padStart(2, '0')}.${String(t.getDate()).padStart(2, '0')}`; };
const tossed = [];
// 開場倒數會疊三十幾張照片：手機（直放、橫放都算）用小圖，省下載和記憶體；平板和電腦用原圖
const introDir = Math.min(screen.width, screen.height) < 600 ? 't/' : '', introSrc = n => src(n, introDir), bigSrc = n => introDir ? `photos/m/p${String(n).padStart(3, '0')}.webp` : src(n);   // bigSrc：開場放大的那幾張，手機用中等大小
const toss = n => {
  const im = el('img'), pile = $('#pile'), W = pile.clientWidth, H = pile.clientHeight, deg = Math.random() * 20 - 10;
  const w = clamp(Math.sqrt(W * H) * .215, 104, 250), h = w * 1.1;
  // 照片可以貼滿整個畫面，但旋轉後的範圍不能碰到中間的天數
  const k = $('#counter').getBoundingClientRect(), a = Math.abs(deg) * Math.PI / 180, bw = w * Math.cos(a) + h * Math.sin(a), bh = h * Math.cos(a) + w * Math.sin(a);
  let best = null, score = -1;
  for (let i = 0; i < 60; i++) {
    const x = -w * .12 + Math.random() * (W + w * .24), y = -h * .08 + Math.random() * (H + h * .16);
    if (x + bw / 2 > k.left - 6 && x - bw / 2 < k.right + 6 && y + bh / 2 > k.top - 6 && y - bh / 2 < k.bottom + 6) continue;
    const s = Math.min(1e6, ...tossed.map(([p, q], j) => Math.hypot(p - x, q - y) * (1 + (tossed.length - j) * .035)));
    if (s > score) { score = s; best = [x, y]; }
  }
  if (!best) return;
  tossed.push(best);
  im.src = introSrc(n); im.alt = '';
  im.style.cssText = `width:${w}px;height:${h}px;left:${best[0] - w / 2}px;top:${best[1] - h / 2}px;rotate:${deg.toFixed(1)}deg`;
  pile.append(im); if (pile.children.length > 46) pile.firstChild.remove();
};
/* 重要日子：照片放大，輪流貼在天數的上面、下面（橫的畫面貼左邊、右邊），同一邊換新的 */
const MARKS = { 1: ['在一起的第一天', 20], 32: ['一個月', 32], 62: ['兩個月', 63], 73: ['聖誕快樂', 72], 93: ['三個月', 155], 100: ['我們的第 100 天', 156] };
let bigs = 0;
function pin(n, text) {
  const pile = $('#pile'), W = pile.clientWidth, H = pile.clientHeight, k = $('#counter').getBoundingClientRect(), first = bigs++ % 2 === 0, tall = k.top > 170;
  const room = tall ? Math.min(k.top, H - k.bottom) - 34 : H - 90, w = clamp(Math.min(room / 1.12, tall ? W * .62 : k.left - 40), 110, 320), h = w * 1.12;
  const x = tall ? W / 2 : first ? k.left / 2 : (W + k.right) / 2, y = tall ? first ? k.top - h / 2 - 6 : k.bottom + h / 2 + 8 : H / 2;
  const f = el('div', 'big'), im = el('img'); im.src = bigSrc(n); im.alt = ''; f.dataset.t = text; f.append(im);   // 放得比較大，不能用小圖
  f.style.cssText = `width:${w}px;height:${h}px;left:${x - w / 2}px;top:${y - h / 2}px;rotate:${first ? -2.5 : 2.5}deg`;
  const old = pile.querySelectorAll('.big'); if (old.length > 1) setTimeout(() => old[0].remove(), 500);   // 新的貼上去之後才拿掉舊的
  tossed.push([x, y]); pile.append(f);
}
const preload = Promise.all([...INTRO_PICS, 23, 29].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = Object.values(MARKS).some(m => m[1] === n) ? bigSrc(n) : introSrc(n); })));

const setDay = (a, b, c = '') => { $('#dayDate').textContent = a; $('#dayNum').textContent = b; $('#dayNote').textContent = c; };

/* 再回憶一次：從第 100 天超快倒數回第 1 天，照片一張張被吸回去 */
async function rewind() {
  const box = $('#count'), pile = $('#pile'); let stop = false;
  const skipped = new Promise(r => { skipIntro = () => { stop = true; r(); }; });
  const hold = ms => Promise.race([wait(ms), skipped]);
  INTRO_PICS.slice(0, 36).forEach(toss);
  await hold(calm ? 500 : 900);
  box.classList.add('rewind'); Music.rewind();
  const pics = [...pile.children], all = pics.length, t0 = performance.now(), total = calm ? 1 : 3000;
  for (let shown = 100; !stop;) {
    const v = Math.min(1, (performance.now() - t0) / total), e = v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2, d = Math.round(100 - 99 * e);
    if (d !== shown) {
      shown = d; setDay(dayDate(d), `第 ${d} 天`, '時光倒流中…');
      while (pics.length > all * (d - 1) / 99) { const m = pics.pop(); m.style.setProperty('--dx', pile.clientWidth / 2 - m.offsetLeft - m.offsetWidth / 2 + 'px'); m.style.setProperty('--dy', pile.clientHeight / 2 - m.offsetTop - m.offsetHeight / 2 + 'px'); m.classList.add('fly'); }
    }
    if (v >= 1) break;
    await hold(16);
  }
  box.classList.remove('rewind'); setDay(dayDate(1), '第 1 天', '回到最初的那一天');
  await hold(900); pile.replaceChildren(); tossed.length = 0;
  return !stop;
}

async function countUp(again) {
  const box = $('#count'); let stop = false;
  const skipped = new Promise(r => { skipIntro = () => { stop = true; r(); }; });
  const hold = ms => Promise.race([wait(ms), skipped]);
  const set = setDay;
  $('#title').hidden = true; box.hidden = false;
  if (!again) {
    box.classList.add('words'); set('2026 年 5 月', '我們剛認識', '在全民party'); toss(23); await hold(900); if (stop) return; toss(29); await hold(1500); if (stop) return;
    set('後來…', '我們在一起了'); toss(20); await hold(2000); if (stop) return;
  }
  await Promise.race([preload, hold(6000)]); if (stop) return;
  box.classList.remove('words');
  bigs = 0;
  const pool = INTRO_PICS.filter(n => ![20, 32, 63, 72, 155, 156].includes(n)); let k = 0;
  for (let d = 1; d <= 100 && !stop; d++) {
    const m = MARKS[d];
    if (calm && !m) continue;
    set(dayDate(d), `第 ${d} 天`, m?.[0]);
    if (m) { pin(m[1], m[0]); Music.chime(); } else if (d <= 4 || d % 3 === 0) { if (k < pool.length) toss(pool[k++]); }
    await hold(d === 100 ? 2600 : d === 1 ? 1600 : m ? 1700 : d <= 4 ? 700 : d <= 12 ? 230 : d >= 95 ? 130 + (d - 94) * 60 : 95);
  }
}
async function begin(isAuto) {
  Music.start(); Music.play('love');
  await countUp(); openStory(isAuto);
}
function openStory(isAuto) {
  scrollTo(0, 0); document.body.classList.remove('locked');
  story.inert = false; $('#world').inert = false; started = true;
  place = { i: 0, r: 0, o: 0 }; resize(); cur = -1; walker.p = 0;
  intro.classList.add('bye'); setTimeout(() => { intro.hidden = true; $('#pile').replaceChildren(); tossed.length = 0; }, 950);
  setAuto(isAuto);
}
$('#startAuto').onclick = () => begin(true);
$('#startSelf').onclick = () => begin(false);
$('#skip').onclick = () => skipIntro?.();
let replaying = false;
$('#again').onclick = async () => {
  if (replaying || !started) return;
  replaying = true; manual();
  $('#count').hidden = false; $('#count').classList.remove('words'); setDay(dayDate(100), '第 100 天', '再回憶一次');
  intro.hidden = false; void intro.offsetWidth; intro.classList.remove('bye');
  await wait(calm ? 0 : 500);
  // 畫面被蓋住之後，把整個故事恢復成還沒看過的樣子
  $('#play').hidden = true; started = false; cur = -1; tween = null; called = false; hearts = []; bubble.classList.remove('show'); dropCake(false);
  story.inert = true; $('#world').inert = true; document.body.classList.add('locked'); scrollTo(0, 0);
  for (const k in shiftU) delete shiftU[k];
  flying = false; flightC.getContext('2d').clearRect(0, 0, flightC.width, flightC.height);
  scenes.forEach(s => s.classList.remove('on')); story.querySelectorAll('.set').forEach(n => n.classList.remove('set')); document.querySelectorAll('.sheet p.seen').forEach(p => p.classList.remove('seen')); $('#unstick').onclick(); sealEnvelope();
  const whole = await rewind(); Music.play('love', true);
  if (whole) await countUp(true);
  openStory(true); replaying = false;
};
// 手機給直式、電腦給橫式
const pickVideo = () => { const v = narrow.matches ? 'portrait' : 'landscape'; $('#dl').href = `video/100days-${v}.mp4?v=28`; $('#dl').download = '我們的100天.mp4'; };
narrow.addEventListener('change', pickVideo); pickVideo();

/* ───────── 啟動 ───────── */
unlockHome();
history.scrollRestoration = 'manual'; scrollTo(0, 0);
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { rootMargin: '0px 0px -28% 0px' });
document.querySelectorAll('.sheet p').forEach(p => io.observe(p));
new ResizeObserver(measure).observe(story);
addEventListener('resize', resize); resize(); dressUp();
document.fonts?.ready.then(() => { fit(true); measure(); });
requestAnimationFrame(frame);

/* 趁空檔先把每一頁的衣服畫好，翻頁和打開衣櫃才不會頓：一次一條，照故事的順序 */
{
  const todo = [...new Set(CHAPTERS.map(c => c.wear || 'daily'))].flatMap(k => ['r', 'd'].flatMap(d => [[k, 0, d], [k, 1, d]]));
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 150 }) : f => setTimeout(f, 60);
  const next = () => { if (People.loading || document.hidden) return setTimeout(next, 500); const q = todo.shift(); if (!q) return; People.strip(...q); setTimeout(() => idle(next), 80); };
  setTimeout(() => idle(next), 800);
}
