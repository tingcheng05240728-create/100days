/* 音樂盒：沒有音檔，全部由瀏覽器即時演奏。sweet 是為這個網頁寫的原創小曲，其他都是公有領域的老歌。
   data.js 的章節用 song: '名稱' 指定曲子，沒寫就是 love（卡農）。
   寫法：音名+八度:拍數，R 是休止；chords 是伴奏和弦:拍數。 */
const SONGS = {
  // 備用：慢慢的、甜甜的（原創）
  sweet: { bpm: 76, meter: 4, arp: true,
    tune: 'E5:1.5 G5:.5 E5:1 C5:1 B4:1.5 D5:.5 B4:1 G4:1 A4:1 C5:1 F5:1 E5:1 D5:3 R:1 E5:1.5 G5:.5 C6:1 G5:1 A5:1 G5:.5 E5:.5 C5:2 D5:1 F5:1 E5:.5 D5:.5 A4:1 B4:1 D5:1 G4:2 '
        + 'E5:1.5 G5:.5 E5:1 C5:1 B4:1.5 D5:.5 B4:1 G4:1 A4:1 C5:1 F5:1 E5:1 D5:3 R:1 E5:1.5 G5:.5 C6:1 G5:1 A5:1 G5:.5 E5:.5 C5:2 D5:1 F5:1 B4:1 D5:1 C5:3 R:1 '
        + 'A4:.5 C5:.5 F5:1 A5:2 G5:1.5 F5:.5 D5:2 G4:.5 B4:.5 E5:1 G5:2 E5:1.5 D5:.5 C5:2 F5:1 E5:1 D5:1 C5:1 E5:2 G4:2 A4:1 D5:1 F5:1 A5:1 G5:3 R:1 '
        + 'E5:1.5 G5:.5 E5:1 C5:1 B4:1.5 D5:.5 B4:1 G4:1 A4:1 C5:1 F5:1 E5:1 D5:3 R:1 E5:1.5 G5:.5 C6:1 G5:1 A5:1 G5:.5 E5:.5 C5:2 D5:1 F5:1 B4:1 D5:1 C5:3 R:1',
    chords: 'C:4 Em:4 F:4 G:4 C:4 Am:4 Dm:4 G:4 C:4 Em:4 F:4 G:4 C:4 Am:4 Dm:2 G:2 C:4 F:4 G:4 Em:4 Am:4 F:4 C:4 Dm:4 G:4 C:4 Em:4 F:4 G:4 C:4 Am:4 Dm:2 G:2 C:4' },
  // 生日快樂歌
  birthday: { bpm: 112, meter: 3,
    tune: 'G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2 G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2 G4:.75 G4:.25 G5:1 E5:1 C5:1 B4:1 A4:1 F5:.75 F5:.25 E5:1 C5:1 D5:1 C5:2',
    chords: 'R:1 C:3 G:3 G:3 C:3 C:3 F:3 C:2 G:1 C:2' },
  // 聖誕鈴聲 Jingle Bells
  jingle: { bpm: 184, meter: 2, bells: true,
    tune: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 '
        + 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4 '
        + 'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 '
        + 'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:2 G5:2',
    chords: 'C:16 F:4 C:4 G:8 C:16 F:4 C:4 G:4 C:4 C:12 F:8 G:8 C:4 C:12 F:8 G:8 C:4' },
  // 平安夜 Silent Night
  silent: { bpm: 88, meter: 3,
    tune: 'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 '
        + 'A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3 R:3',
    chords: 'C:12 G:6 C:6 F:6 C:6 F:6 C:6 G:6 C:9 G:3 C:6' },
  // 布拉姆斯搖籃曲
  lullaby: { bpm: 80, meter: 3,
    tune: 'E4:.5 E4:.5 G4:1.5 E4:.5 E4:1 G4:2 E4:.5 G4:.5 C5:1 B4:1.5 A4:.5 A4:1 G4:1 D4:.5 E4:.5 F4:1 D4:1 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4:1 B4:1 C5:2 '
        + 'C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4:1 G4:1 A4:1 G4:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4:1 E4:1 D4:1 C4:2',
    chords: 'R:1 C:12 G:9 C:3 F:3 C:3 F:3 C:3 F:3 C:3 G:3 C:2' },
  // 帕海貝爾卡農（簡化改編）
  love: { bpm: 92, meter: 2,
    tune: 'E5:2 D5:2 C5:2 B4:2 A4:2 G4:2 A4:2 B4:2 C5:2 B4:2 A4:2 G4:2 F4:2 E4:2 F4:2 D4:2 '
        + 'C5:1 E5:1 D5:1 B4:1 C5:1 A4:1 B4:1 G4:1 A4:1 C5:1 G4:1 E5:1 F5:1 A5:1 G5:1 D5:1 '
        + 'E5:1 C5:.5 D5:.5 D5:1 G4:1 C5:1 A4:.5 B4:.5 B4:1 E4:1 A4:1 F4:.5 G4:.5 G4:1 C5:1 A4:1 F4:.5 A4:.5 B4:1 D5:1',
    chords: Array(4).fill('C:2 G:2 Am:2 Em:2 F:2 C:2 F:2 G:2').join(' ') },
};

const Music = (() => {
  const CH = { Dm: ['D3', 'F4', 'A4'], C: ['C3', 'E4', 'G4'], G: ['G2', 'D4', 'G4'], F: ['F2', 'C4', 'A4'], Am: ['A2', 'C4', 'E4'], Em: ['E2', 'B3', 'G4'] };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => 440 * 2 ** ((SEMI[n[0]] + (+n[1] + 1) * 12 - 69) / 12);
  const read = s => { let at = 0; const out = s.trim().split(/\s+/).map(x => { const [n, b] = x.split(':'); const e = [n, at, +b]; at += +b; return e; }); return [out, at]; };
  const score = {};
  for (const [k, s] of Object.entries(SONGS)) {
    const [tune, len] = read(s.tune), [ch, clen] = read(s.chords), ev = [];
    if (Math.abs(len - clen) > .001) console.error(`樂譜長度不合：${k} ${len} / ${clen}`);
    for (const [n, at, b] of tune) if (n !== 'R') ev.push([at, hz(n), .3, Math.max(1.1, b * 1.3)]);
    for (const [c, at, b] of ch) if (CH[c]) for (let i = 0; i < b; i++) {
      if (s.arp) {                                         // 輕輕的分解和弦
        if (i % 2 === 0) ev.push([at + i, hz(CH[c][0]), i % 4 ? .09 : .15, 2]);
        else ev.push([at + i, hz(CH[c][2]), .05, 1.2]);
        ev.push([at + i + .5, hz(CH[c][1]), .045, 1.2]); continue;
      }
      const j = i % s.meter;                              // 第一拍低音，其他拍輕輕和弦
      if (j === 0) ev.push([at + i, hz(CH[c][0]), .17, 1.8]);
      else ev.push([at + i, hz(CH[c][1]), .06, .9], [at + i, hz(CH[c][2]), .05, .9]);
    }
    if (s.bells) for (let i = 0; i < len; i++) ev.push([i, 0, i % 2 ? .035 : .06, .09]);
    score[k] = { ev: ev.sort((a, b) => a[0] - b[0]), len, spb: 60 / s.bpm };
  }

  let ctx = null, master, noise, now = null, vol = .2, muted = false;
  try { const v = parseFloat(localStorage.getItem('vol')); if (v >= 0 && v <= 1) vol = v; } catch { /* 無痕模式 */ }
  const level = () => muted ? 0 : vol * vol * 2.6;

  function start() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = level();
    const comp = ctx.createDynamicsCompressor(), dly = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    dly.delayTime.value = .27; fb.gain.value = .26; lp.type = 'lowpass'; lp.frequency.value = 2300;
    master.connect(comp); master.connect(dly); dly.connect(lp); lp.connect(fb); fb.connect(dly); fb.connect(comp); comp.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume(); setInterval(pump, 120);
  }
  function pluck(f, t, g, dur, out) {
    const env = ctx.createGain(); env.connect(out);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(g, t + .006); env.gain.exponentialRampToValueAtTime(.0004, t + dur);
    if (!f) { const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6500; s.buffer = noise; s.connect(hp); hp.connect(env); s.start(t); return; }
    for (const [m, a, type] of [[1, 1, 'triangle'], [2, .22, 'sine'], [4, .09, 'sine']]) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.value = f * m; v.gain.value = a; o.connect(v); v.connect(env); o.start(t); o.stop(t + dur + .05); }
  }
  function pump() {
    if (!now || ctx.state !== 'running') return;
    const s = score[now.name], until = ctx.currentTime + .4;
    for (;;) {
      const e = s.ev[now.i], t = now.t0 + e[0] * s.spb; if (t > until) break;
      if (t > ctx.currentTime - .05) pluck(e[1], Math.max(t, ctx.currentTime), e[2], e[3], now.out);
      if (++now.i >= s.ev.length) { now.i = 0; now.t0 += s.len * s.spb; }
    }
  }
  function play(name, again) {
    if (!ctx || (now?.name === name && !again)) return;
    const t = ctx.currentTime;
    if (now) { const o = now.out; o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + .9); setTimeout(() => o.disconnect(), 1600); }
    const out = ctx.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + (now ? 1 : .3)); out.connect(master);
    now = { name, i: 0, t0: t + (now ? .7 : .15), out };
  }
  // 倒帶：一串越來越快的往下滑音，最後輕輕一聲叮
  function rewind() {
    if (!ctx) return;
    const t = ctx.currentTime, sc = [0, 2, 4, 7, 9], out = ctx.createGain(); out.connect(master);
    if (now) { now.out.gain.cancelScheduledValues(t); now.out.gain.setTargetAtTime(0, t, .15); }
    for (let i = 0; i < 44; i++) { const u = i / 43, n = 43 - i, at = u < .5 ? Math.cbrt(u / 4) : 1 - Math.cbrt((1 - u) * 2) / 2; pluck(196 * 2 ** ((Math.floor(n / 5) * 12 * .34 + sc[n % 5]) / 12), t + at * 3, .1, .3, out); }
    pluck(hz('C6'), t + 3.05, .22, 2, out); pluck(hz('G5'), t + 3.05, .14, 2, out);
  }
  // 信寄出去的叮叮聲
  function chime() { if (!ctx) return; ['C5', 'E5', 'G5', 'C6', 'E5', 'G5', 'C6'].forEach((n, i) => pluck(hz(n) * (i > 3 ? 2 : 1), ctx.currentTime + i * .1, .2, 1.4, master)); }
  // 小遊戲的一聲叮
  function blip(n, g = .14) { if (ctx) pluck(hz(n), ctx.currentTime, g, .5, master); }
  /* 煙火的聲音（sfx/ 裡的錄音，來源見 CREDITS.md）。第一次叫到才下載，g 是 0 就只先載好 */
  const sfx = {};
  function boom(name, g = .5) {
    if (!ctx) return;
    if (!(name in sfx)) { sfx[name] = null; fetch(`sfx/${name}.wav`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b, a => { sfx[name] = a; }, () => {})).catch(() => { /* 沒有聲音也沒關係 */ }); }
    if (!g || !sfx[name] || ctx.state !== 'running') return;
    const s = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = sfx[name]; s.playbackRate.value = .8 + Math.random() * .3; lp.type = 'lowpass'; lp.frequency.value = 2200; v.gain.value = g; s.connect(lp); lp.connect(v); v.connect(master); s.start();
  }
  /* 謝幕的掌聲：很多下很短的拍手聲疊在一起 */
  function clap(sec) {
    if (!ctx) return;
    for (let i = 0, n = sec * 26; i < n; i++) {
      const at = Math.random() * sec, t = ctx.currentTime + at, s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 1500; bp.Q.value = 1.4; s.buffer = noise;
      g.gain.setValueAtTime(.16 * Math.sin(Math.PI * Math.min(1, at / sec * .9 + .1)) * (.4 + Math.random() * .6), t); g.gain.exponentialRampToValueAtTime(.0005, t + .05);
      s.connect(bp); bp.connect(g); g.connect(master); s.start(t); s.stop(t + .07);
    }
  }
  function apply() { if (ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, .04); }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return {
    start, play, rewind, chime, clap, blip, boom,
    get volume() { return muted ? 0 : vol; },
    set volume(v) { vol = v; muted = false; apply(); try { localStorage.setItem('vol', v); } catch { /* 無痕模式 */ } },
    toggle() { if (!muted && vol === 0) vol = .2; else muted = !muted; apply(); },
    debug: () => ({ state: ctx?.state, song: now?.name, i: now?.i, ctx, master, score }),
  };
})();
