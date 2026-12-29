/* 四個小遊戲（飛機、禮物、撐傘、摸柴犬）和衣櫃。
   都不會失敗，隨時可以離開。哪一頁有遊戲，由 data.js 的 game 指定。 */
const SUITS = {
  daily: '平常', party: '生日派對', street: '逛街', dusk: '黃昏', sakura: '櫻花', sunmoon: '太陽月亮', zodiac: '老虎小羊', sing: '舞台', travel: '旅行', sea: '海邊',
  home: '在家', forest: '森林', rain: '雨衣', apart: '遠距離', pajama: '睡衣', shiba: '柴犬', winter: '冬天', xmas: '聖誕', hundred: '第 100 天', film: '電影',
};

const Games = (() => {
  const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
  const HEART = ['#ec7f6c', '#f7b6b0', '#ffd58a'];
  const dlg = $('#game'), cv = $('#gameC'), skyCv = $('#gameSky'), c = cv.getContext('2d');
  let g = null, W = 0, H = 0, G = 0, P = 2, last = 0, drawn = 0, raf = 0;

  /* ── 共用的小東西 ── */
  const spark = (x, y, n = 6) => { for (let i = 0; i < n; i++) g.fx.push({ x: x + rand(-8, 8), y: y + rand(-6, 6), vx: rand(-22, 22), vy: rand(-46, -14), l: rand(.6, 1.2), c: HEART[i % 3] }); };
  const heart = (x, y, col, k = 2) => { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(k, k); Pixel.heart(c, -3, -3, col); c.restore(); };
  const couple = (x, o) => { c.save(); c.translate(Math.round(x), G + 1); c.scale(2, 2); Pixel.party(c, 0, 0, { alone: true, t: g.t, wear: g.wear, by: g.by, ...o }); c.restore(); };
  const hop = () => Math.abs(Math.sin(g.won * 5)) * 4;
  const hint = text => { const h = $('#gameHint'); if (h.textContent === text) return; h.textContent = text; h.classList.remove('in'); void h.offsetWidth; if (text) h.classList.add('in'); };
  function win(text) { if (g.won) return; g.won = .001; g.text = text; hint(''); Music.chime(); }

  const PLAY = {
    /* 拖飛機：避開烏雲、收集愛心，飛到她身邊 */
    plane: {
      how: '拖著飛機飛，避開烏雲、收集愛心', done: n => `一路收集了 ${n} 顆愛心`,
      start() { Object.assign(g, { x: W * .25, y: H * .45, tx: W * .25, ty: H * .45, list: [], next: .8, hit: 0, land: 0, scroll: 0 }); },
      drag(dx, dy) { g.tx = clamp(g.tx + dx, 26, W - 26); g.ty = clamp(g.ty + dy, 48, G - 26); },
      step(dt) {
        g.hit = Math.max(0, g.hit - dt);
        if (g.p < 1) {
          const slow = g.hit > 0 ? .4 : 1; g.p = Math.min(1, g.p + dt / 22 * slow); g.scroll += dt * 9 * slow;
          this.drag(((g.keys.ArrowRight || 0) - (g.keys.ArrowLeft || 0)) * 130 * dt, ((g.keys.ArrowDown || 0) - (g.keys.ArrowUp || 0)) * 130 * dt);
          if ((g.next -= dt) < 0 && g.p < .86) {
            g.next = rand(1.15, 1.5) * (W > 300 ? .7 : 1);
            const y = rand(56, G - 34), h = y > (G + 40) / 2 ? rand(54, y - 48) : rand(y + 48, G - 30);   // 愛心永遠離雲夠遠
            g.list.push({ k: 'cloud', x: W + 34, y, s: rand(0, 6) });
            for (let i = 0; i < 3; i++) g.list.push({ k: 'heart', x: W + 14 + i * 20, y: clamp(h - Math.sin(i * Math.PI / 2) * 9, 50, G - 26) });
          }
          for (const o of g.list) {
            o.x -= dt * (W > 300 ? 105 : 74) * slow; if (o.k === 'cloud') o.y += Math.sin(g.t * 1.6 + o.s) * dt * 7;
            const dx = Math.abs(o.x - g.x), dy = Math.abs(o.y - g.y);
            if (o.k === 'heart' && dx < 28 && dy < 21) { o.gone = true; g.n++; spark(o.x, o.y, 4); Music.blip(['C5', 'D5', 'E5', 'G5', 'A5'][g.n % 5]); }
            if (o.k === 'cloud' && !o.bump && dx < 32 && dy < 17) { o.bump = true; g.hit = 1; Music.blip('G3', .2); hint('好晃！沒關係，繼續飛'); }
          }
          g.list = g.list.filter(o => !o.gone && o.x > -50);
        } else {
          g.list = []; g.land += dt; g.tx = W / 2 - 52; g.ty = G - 18;
          if (g.land > 2.2) win('終於見到妳了！');
        }
        const k = Math.min(1, dt * (g.p < 1 ? 11 : 2.6)); g.vy = (g.ty - g.y) * k; g.x += (g.tx - g.x) * k; g.y += g.vy;
      },
      draw() {
        for (const o of g.list) if (o.k === 'heart') heart(o.x, o.y + Math.sin(g.t * 5 + o.x * .05) * 1.5, '#ec7f6c'); else cloud(Math.round(o.x), Math.round(o.y), o.bump);
        const a = clamp((g.p - .92) / .08, 0, 1);
        if (g.won) couple(W / 2, { jump: hop() }); else if (a > 0) couple(W / 2 + (1 - a) * (W / 2 + 40), { look: 3 });
        if (!g.won && !(g.hit > 0 && Math.floor(g.t * 14) % 2)) {
          const s = Sprites.jet ??= Pixel.jet(), tilt = clamp(g.vy * .12, -.3, .3), sh = g.hit > 0 ? Math.round(Math.sin(g.t * 50) * 2) : 0;
          for (let i = 0; i < 3 && g.p < 1; i++) { c.fillStyle = `rgba(255,246,230,${.75 - i * .22})`; c.fillRect(Math.round(g.x - 30 - i * 8 - g.t * 30 % 8), Math.round(g.y + 2 - i * tilt * 6), 4, 2); }
          for (let i = 0; i < 23; i++) c.drawImage(s, i, 0, 1, 15, Math.round(g.x) - 23 + i * 2 + sh, Math.round(g.y) - 15 + Math.round((i - 11) * tilt) * 2, 2, 30);
        }
      },
    },

    /* 左右接禮物 */
    gift: {
      goal: 15, how: '左右滑動，接住掉下來的禮物', done: n => `接到 ${n} 份驚喜`,
      start() { Object.assign(g, { x: W / 2, tx: W / 2, list: [], next: .5, at: W / 2 }); },
      drag(dx) { g.tx = clamp(g.tx + dx * 1.25, 38, W - 42); },
      step(dt) {
        this.drag(((g.keys.ArrowRight || 0) - (g.keys.ArrowLeft || 0)) * 150 * dt);
        const v = clamp((g.tx - g.x) * Math.min(1, dt * 12), -260 * dt, 260 * dt); g.x += v; g.walk = Math.abs(v) > dt * 8; if (g.walk) g.flip = v < 0;
        if (!g.won && (g.next -= dt) < 0) {
          g.next = Math.max(.62, .95 - g.n * .02); g.at = clamp(g.at + rand(-1, 1) * Math.min(W * .7, 130), 20, W - 20);   // 下一個不會離太遠
          const r = Math.random(); g.list.push({ k: r < .1 ? 'star' : r < .25 ? 'heart' : r < .62 ? 'gift' : 'gift2', x: g.at, y: -14, v: rand(78, 96) + g.n * 2, s: rand(0, 6) });
        }
        for (const o of g.list) {
          if (o.rest) { o.rest -= dt; continue; }
          o.y += o.v * dt;
          if (!g.won && Math.abs(o.x - g.x) < 36 && o.y > G - 66 && o.y < G - 8) { o.rest = -1; g.n += o.k === 'star' ? 3 : 1; spark(o.x, o.y, o.k === 'star' ? 14 : 6); Music.blip(['C5', 'E5', 'G5', 'A5'][g.n % 4]); g.jump = 1; }
          else if (o.y >= G) { o.y = G; o.rest = 1.2; }
        }
        g.list = g.list.filter(o => !(o.rest < 0)); g.jump = Math.max(0, (g.jump || 0) - dt * 3);
        g.p = Math.min(1, g.n / this.goal); if (g.p >= 1) win('禮物都接到了！');
      },
      draw() {
        couple(g.x, { walking: g.walk && !g.won, flip: g.flip, jump: g.won ? hop() : Math.sin(g.jump * Math.PI) * 3 });
        for (const o of g.list) {
          c.globalAlpha = o.rest ? clamp(o.rest * 2, 0, 1) : 1; const x = Math.round(o.x), y = Math.round(o.y);
          if (o.k === 'heart') heart(x, y - 7, '#ec7f6c');
          else if (o.k === 'star') { c.fillStyle = '#ffd76a'; [[-1, -16, 2, 4], [-3, -12, 6, 2], [-9, -10, 18, 4], [-6, -6, 12, 3], [-7, -3, 5, 3], [2, -3, 5, 3]].forEach(r => c.fillRect(x + r[0], y + r[1], r[2], r[3])); c.fillStyle = '#fff6d8'; c.fillRect(x - 3, y - 10, 2, 2); }
          else { c.save(); c.translate(x, y); c.scale(2, 2); Deco.item(o.k, c, 0, 0, g.t); c.restore(); }
          c.globalAlpha = 1;
        }
      },
    },

    /* 按住撐傘，等雨停 */
    rain: {
      how: '按住畫面，幫我們撐傘', done: () => '陪妳等到雨停',
      start() { g.open = 0; },
      step(dt) {
        const on = g.down || g.keys[' '] || g.keys.Enter; g.open = clamp(g.open + (on && !g.won ? dt * 4 : -dt * 3), 0, 1);
        if (g.won) return;
        g.p = clamp(g.p + (g.open > .7 ? dt / 6 : -dt / 14), 0, 1);
        if (on) hint(g.p > .6 ? '太陽快出來了…' : '按住不要放，雨慢慢變小了'); else if (g.p > .04) hint('傘收起來了，再按住！');
        if (on && Math.random() < dt * 3) spark(W / 2 + rand(-20, 20), G - 60, 1);
        if (g.p >= 1) win('看，天晴了！');
      },
      draw(pal) {
        const cx = W / 2, a = g.open, wet = (pal.w.rain || 0) > .05, top = G - 80;
        couple(cx + (a < .5 && wet ? Math.round(Math.sin(g.t * 30)) * .5 : 0), { jump: g.won ? hop() : 0 });
        if (a > .1) { c.save(); c.translate(cx, G + 1); c.scale(2, 2); Pixel.umbrella(c, 1, -33 - Sprites.tall, a); c.restore(); }
        c.fillStyle = `rgba(225,238,250,${.75 * clamp(pal.w.rain || 0, 0, 1)})`;
        if (wet) for (let i = 0, n = Math.round(W * .32); i < n; i++) {
          const x = (i * 61.7) % W, y = (i * 47.3 + g.t * (230 + i % 5 * 22)) % (G + 8);
          if (Math.abs(x - cx) < 50 * a && y > top) continue;
          if (y > G - 3) c.fillRect(Math.round(x) - 2, G - 1, 5, 1); else c.fillRect(Math.round(x), Math.round(y), 1, 8);
        }
        if (wet && a > .8) for (let i = 0; i < 7; i++) if (Math.floor(g.t * 9 + i * 3) % 3 === 0) c.fillRect(cx - 42 + i * 14, top - 3 + Math.abs(i - 3), 2, 1);
      },
    },

    /* 摸柴犬，愛心滿了會翻肚 */
    shiba: {
      how: '摸摸牠的頭', done: () => '汪！最喜歡妳了',
      start() { g.stroke = 0; g.roll = 0; g.rub = 0; },
      over(x, y) { return Math.abs(x - W / 2) < 62 && y > G - (g.roll >= 1 ? 170 : 124) && y < G + 8; },
      pet(d) {
        if (g.won || (g.roll > 0 && g.roll < 1)) return;
        g.stroke = .45; g.beat = (g.beat || 0) + d;
        if (g.beat > 60) { g.beat = 0; g.n++; const p = g.at || [W / 2, G - 80]; g.fx.push({ x: p[0] + rand(-10, 10), y: p[1] - 8, vx: rand(-12, 12), vy: rand(-50, -30), l: 1.2, c: HEART[g.n % 3], big: true }); Music.blip(['E5', 'G5', 'A5', 'C6'][g.n % 4], .08); }
        if (g.roll >= 1) { g.rub += d / 900; if (g.rub >= 1) win('翻肚肚，全部交給妳'); }
        else { g.p = Math.min(1, g.p + d / 1500); if (g.p >= 1) { g.roll = .001; hint(''); Music.blip('C6'); } }
      },
      step(dt) {
        g.stroke = Math.max(0, g.stroke - dt);
        if (g.keys[' '] || g.keys.Enter) this.pet(dt * 420);
        if (g.roll > 0 && g.roll < 1) { g.roll = Math.min(1, g.roll + dt / .8); if (g.roll === 1) { hint('翻肚肚了！再摸摸肚子'); spark(W / 2, G - 90, 16); } }
      },
      draw() {
        const x = W / 2, happy = g.stroke > 0 || g.won, r = g.roll, u = 4, f = Math.floor(g.t * (happy ? 9 : 3)) % 2;
        c.fillStyle = 'rgba(40,24,40,.22)'; c.fillRect(x - 46, G, 92, 4);
        c.save(); c.translate(x, G + 2 - Math.round(Math.sin(clamp(r, 0, 1) * Math.PI) * 34) - (g.won ? Math.round(hop()) : 0));
        if (r > 0 && r < 1) { c.translate(0, -60); c.rotate(Math.floor(r * 4) * Math.PI / 2); c.translate(0, 60); }
        if (happy && !(r > 0 && r < 1)) c.scale(1 + Math.sin(g.t * 16) * .012, 1 - Math.abs(Math.sin(g.t * 8)) * .035);
        c.imageSmoothingEnabled = false;
        if (r >= 1) { const b = belly(f); c.drawImage(b, -16.5 * u, -b.height * u, b.width * u, b.height * u); }
        else {
          c.drawImage(Sprites.shibas[f], -16.5 * u, -31 * u, 32 * u, 31 * u);
          if (happy) smile(c, -16.5 * u, -31 * u, u);
        }
        c.restore();
      },
    },
  };

  /* 烏雲：被撞到會嚇一跳 */
  function cloud(x, y, bump) {
    const R = (q, a, b, w, h) => { c.fillStyle = q; c.fillRect(x + a, y + b, w, h); };
    R('#4c4a68', -26, -4, 52, 14); R('#4c4a68', -18, -12, 34, 24); R('#4c4a68', -8, -16, 18, 8);
    R('#7d7b9c', -24, -2, 48, 10); R('#7d7b9c', -16, -10, 30, 18); R('#7d7b9c', -6, -14, 14, 8); R('#a19fbd', -14, -10, 10, 2); R('#a19fbd', -4, -14, 8, 2);
    if (bump) { R('#2b2838', -10, -4, 4, 4); R('#2b2838', 6, -4, 4, 4); R('#2b2838', -2, 2, 4, 4); }
    else { R('#2b2838', -10, -4, 4, 2); R('#2b2838', -8, -2, 4, 4); R('#2b2838', 6, -4, 4, 2); R('#2b2838', 4, -2, 4, 4); R('#2b2838', -4, 5, 8, 2); }
  }
  /* 柴犬瞇眼笑：蓋掉眼睛，畫兩個 ^；臉頰紅紅的。單位是原圖的 1 格 */
  function smile(k, x, y, u) {
    const R = (q, a, b, w, h) => { k.fillStyle = q; k.fillRect(x + a * u, y + b * u, w * u, h * u); };
    for (const s of [11, 19]) { R('#dc8238', s, 18, 3, 4); R('#2e1e22', s, 20, 1, 1); R('#2e1e22', s + 1, 19, 1, 1); R('#2e1e22', s + 2, 20, 1, 1); }
    R('#f08a78', 10, 21, 2, 1); R('#f08a78', 21, 21, 2, 1);
  }
  /* 翻肚：頭用原圖，身體、肚子和四隻腳另外畫 */
  const bellies = [];
  function belly(f) {
    if (bellies[f]) return bellies[f];
    const b = Object.assign(document.createElement('canvas'), { width: 33, height: 42 }), k = b.getContext('2d'); k.imageSmoothingEnabled = false;
    const O = (q, x, y, rx, ry) => { k.fillStyle = q; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); k.fillRect(x - w, y + j, w * 2 + 1, 1); } };
    const line = '#5e2f18', fur = '#dc8238', lit = '#f0a254', cream = '#fff3dc', tan = '#ffe2b8';
    const tail = f ? 21 : 12; O(line, tail, 39, 4, 2); O(cream, tail, 39, 3, 1);
    for (const [x, y] of [[7, 35], [25, 35]]) { O(line, x, y, 4, 4); O(lit, x, y, 3, 3); O(cream, x, y - 1, 2, 1); k.fillStyle = '#e08f80'; k.fillRect(x - 1, y - 1, 1, 1); k.fillRect(x + 1, y - 1, 1, 1); }
    O(line, 16, 27, 11, 13); O(fur, 16, 27, 10, 12); O(tan, 16, 28, 8, 10); O(cream, 16, 28, 7, 9);
    k.fillStyle = tan; k.fillRect(16, 33, 1, 2);
    for (const [x, y] of [[8, 22], [24, 22]]) { O(line, x, y, 3, 4); O(lit, x, y, 2, 3); O(cream, x, y + 2, 1, 1); }
    // 頭：原圖第 8–25 列，去掉兩邊的腿
    k.drawImage(Sprites.shibas[0], 16, 16, 36, 28, 8, 1, 18, 14); k.drawImage(Sprites.shibas[0], 22, 44, 22, 6, 11, 15, 11, 3);
    k.fillStyle = line; k.fillRect(9, 15, 2, 1); k.fillRect(22, 15, 2, 1); k.fillRect(11, 18, 11, 1);
    smile(k, 0, -7, 1); k.fillStyle = '#ec7f6c'; k.fillRect(16, 17, 1, 2);
    return bellies[f] = b;
  }

  /* ── 迴圈 ── */
  function size() {
    const w = dlg.clientWidth, h = dlg.clientHeight; P = w < 760 ? 2 : 3; const ow = W, oh = H;
    W = Math.ceil(w / P); H = Math.ceil(h / P); G = H - (h < 520 ? 24 : 44);
    cv.width = W * P; cv.height = H * P; cv.style.width = cv.width + 'px'; cv.style.height = cv.height + 'px';
    skyCv.width = Math.ceil(w / (P + 1)); skyCv.height = Math.ceil(h / (P + 1));
    if (g && ow) for (const o of [g, ...(g.list || [])]) { for (const k of ['x', 'tx', 'at']) if (typeof o[k] === 'number') o[k] *= W / ow; for (const k of ['y', 'ty']) if (typeof o[k] === 'number') o[k] *= H / oh; }
  }
  function tick(G1, dt) {
    g.t += dt; G1.step(dt);
    for (const f of g.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.l -= dt; } g.fx = g.fx.filter(f => f.l > 0);
    if (g.won) { g.won += dt; if (Math.random() < dt * 9) spark(W / 2 + rand(-60, 60), G - rand(40, 110), 1); if (g.won > 1.9 && $('#gameEnd').hidden) finish(); }
  }
  function loop(now) {
    if (!g) return; raf = requestAnimationFrame(loop);
    const G1 = PLAY[g.id]; let rest = Math.min(.4, (now - last) / 1000 || 0); last = now;
    while (rest > 0) { const dt = Math.min(.034, rest); rest -= dt; tick(G1, dt); }   // 慢的手機分幾小步補上，遊戲不會變慢
    if (now - drawn < 30) return; drawn = now;
    const [pal, deco] = sceneAt(g.i, g.shift ? g.p : 1); pal.plane = 0;
    Pixel.sky(skyCv, pal, g.t, g.i * 3 + (g.scroll || 0), deco);
    c.setTransform(P, 0, 0, P, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    c.fillStyle = Pixel.css(pal.g); c.fillRect(0, G, W, H - G); for (let x = 0; x < W; x += 5) c.fillRect(x + x * 7 % 3, G - 1, 2, 1);
    c.fillStyle = Pixel.css(pal.k); c.fillRect(0, G + 14, W, H); for (let x = 0; x < W; x += 4) c.fillRect(x, G + 13, 2, 1);
    Deco.ground(c, W, G, g.id === 'shiba' ? [['meadow', 1]] : deco, g.t, 2);
    G1.draw(pal);
    for (const f of g.fx) { c.globalAlpha = clamp(f.l * 1.6, 0, 1); if (f.big) heart(f.x, f.y, f.c); else Pixel.heart(c, Math.round(f.x), Math.round(f.y), f.c); } c.globalAlpha = 1;
    $('#gameBar i').style.width = Math.round(g.p * 100) + '%';
  }
  function finish() {
    $('#gameEnd h2').textContent = g.text; $('#gameEnd p').textContent = PLAY[g.id].done(g.n);
    $('#gameEnd').hidden = false; $('#gameLeave').hidden = true; $('#gameEnd .main').focus({ preventScroll: true });
  }
  function start() {
    g = { id: g.id, i: g.i, wear: g.wear, by: g.by, back: g.back, beat: 0, ever: g.ever || !!g.won, shift: !!CHAPTERS[g.i].shift, t: 0, p: 0, n: 0, fx: [], keys: {}, won: 0 };
    $('#gameEnd').hidden = true; $('#gameLeave').hidden = false; $('#gameHint').textContent = ''; size(); PLAY[g.id].start(); hint(PLAY[g.id].how); cv.focus({ preventScroll: true });
  }
  /* i：第幾頁；back(有沒有玩完)：回到故事時要做的事 */
  function open(i, by, back) {
    g = { id: CHAPTERS[i].game, i, wear: CHAPTERS[i].wear, by, back }; dlg.showModal(); start();
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  dlg.addEventListener('close', () => { cancelAnimationFrame(raf); const o = g; g = null; o?.back?.(o.ever || !!o.won); });
  $('#gameLeave').onclick = $('#gameEnd .main').onclick = () => dlg.close();
  $('#gameAgain').onclick = () => start();
  addEventListener('resize', () => { if (g) size(); });

  /* ── 手指、滑鼠、鍵盤 ── */
  let pt = null;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / P, (e.clientY - r.top) / P]; };
  // 第一根手指一律重新開始算：手機偶爾漏報「手指離開」，不能讓遊戲卡住
  cv.addEventListener('pointerdown', e => { if (!g || (pt && !e.isPrimary)) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* 手指已經離開 */ } pt = { id: e.pointerId, p: at(e) }; g.down = true; const G1 = PLAY[g.id]; if (G1.over?.(...pt.p)) { g.at = pt.p; G1.pet(70); } });
  cv.addEventListener('pointermove', e => {
    if (!g) return; const p = at(e), G1 = PLAY[g.id], q = pt?.id === e.pointerId ? pt.p : e.pointerType === 'mouse' && G1.pet ? g.mouse : null;
    g.mouse = p; if (pt?.id === e.pointerId) pt.p = p; if (!q) return;
    const dx = p[0] - q[0], dy = p[1] - q[1];
    if (pt && G1.drag && !g.won) G1.drag(dx, dy); if (G1.over?.(...p)) { g.at = p; G1.pet(Math.min(60, Math.hypot(dx, dy))); }
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (pt?.id === e.pointerId) { pt = null; if (g) g.down = false; } });
  dlg.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // 長按不要跳出放大鏡
  dlg.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  dlg.addEventListener('keydown', e => { if (!g || e.target.closest('button')) return; if (/^Arrow|^ $|^Enter$/.test(e.key)) { e.preventDefault(); g.keys[e.key] = 1; } });
  dlg.addEventListener('keyup', e => { if (g) g.keys[e.key] = 0; });
  const release = () => { pt = null; if (g) { g.keys = {}; g.down = false; } };
  addEventListener('blur', release); document.addEventListener('visibilitychange', release);
  return { open, get on() { return !!g; }, debug: () => g };
})();

/* ───────── 衣櫃 ─────────
   走過的頁面，那一套衣服就收進來；誠和婷可以各穿各的。have、by 會存在手機裡。 */
const Closet = (() => {
  const $ = s => document.querySelector(s), dlg = $('#closet'), grid = $('#closetGrid'), view = $('#closetView'), NAMES = Object.keys(SUITS);
  const read = k => { try { return (localStorage.getItem(k) || '').split(',').filter(n => SUITS[n]); } catch { return []; } };
  const save = (k, v) => { try { localStorage.setItem(k, v.join(',')); } catch { /* 無痕模式 */ } };
  const have = new Set(['daily', ...read('closet')]);
  let by = read('wearing'), who = 1, fresh = 0, timer = 0, changed = () => {}, page = 'daily';
  if (by.length !== 2) by = null;
  const badge = () => { const b = $('#wardrobe'); b.classList.toggle('new', fresh > 0); b.dataset.n = fresh || ''; };
  function collect(k) { if (!k || have.has(k)) return; have.add(k); save('closet', [...have]); fresh++; badge(); }

  const thumb = (k, w) => { const c = Object.assign(document.createElement('canvas'), { width: 72, height: 102 }); const x = c.getContext('2d'); x.scale(8 / 3, 8 / 3); People.draw(x, k, w, 'd', 0, 13.5, 38.25, { from: -5 }); x.resetTransform(); if (!have.has(k)) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#cdb9a6'; x.fillRect(0, 0, 72, 102); } return c; };
  const wearing = () => by || [page, page];
  function build() {
    const keep = grid.scrollTop, on = wearing()[who];
    grid.replaceChildren(...NAMES.map(k => {
      const b = document.createElement('button'), own = have.has(k), t = document.createElement('span');
      b.type = 'button'; b.disabled = !own; t.textContent = own ? SUITS[k] : '？？？'; b.setAttribute('aria-pressed', own && on === k); if (!own) b.setAttribute('aria-label', '還沒收集到的衣服');
      b.append(thumb(k, who), t); b.onclick = () => { const n = [...wearing()]; n[who] = k; set(n); }; return b;
    })); grid.scrollTop = keep;
    $('#closetHe').setAttribute('aria-pressed', who === 0); $('#closetShe').setAttribute('aria-pressed', who === 1);
    $('#closetN').textContent = `收集到 ${have.size}／${NAMES.length} 套，走到新的一頁就會多一套`;
    $('#closetStory').disabled = !by;
  }
  function set(n) { by = n; save('wearing', by || []); Music.blip(by ? 'E5' : 'C5'); build(); changed(); }
  function draw() {
    const c = view.getContext('2d'), t = performance.now() / 1000; c.setTransform(4, 0, 0, 4, 0, 0); c.clearRect(0, 0, 60, 50);
    c.fillStyle = '#e9d2ae'; c.fillRect(0, 44, 60, 6); Pixel.party(c, 30, 45, { alone: true, walking: true, t: t * .8, by: wearing() });
  }
  function open(nowWear, w = who) {   // w：先換誰的衣服
    who = w; page = SUITS[nowWear] ? nowWear : 'daily'; fresh = 0; badge(); build(); dlg.showModal(); grid.scrollTop = 0; draw(); clearInterval(timer); timer = setInterval(draw, 60);
  }
  dlg.addEventListener('close', () => clearInterval(timer));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('#closetHe').onclick = () => { who = 0; build(); }; $('#closetShe').onclick = () => { who = 1; build(); };
  $('#closetMix').onclick = () => { const l = [...have], r = () => l[Math.floor(Math.random() * l.length)]; set([r(), r()]); };
  $('#closetStory').onclick = () => set(null);
  $('#closetDone').onclick = () => dlg.close();
  return { open, collect, get by() { return by; }, set onchange(f) { changed = f; } };
})();
