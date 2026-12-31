/* 動物和飛機的像素圖（人物在 people.js）。素材來源見 CREDITS.md。
   動物在 pets.png：一格 48×44，前三列是老虎、小羊、柴犬；第 0 格站著，1–6 走路。
   第四列是正面的柴犬：站著 2 格、瞇眼笑 2 格、走過來 2 格。飛機在 plane.png。
   格子是場景的兩倍細：場景的 1 格 = 這裡的 2 格。 */
const Sprites = (() => {
  const blank = (n, width = 64, height = 62) => Array.from({ length: n }, () => Object.assign(document.createElement('canvas'), { width, height }));
  let ready = 0;
  const S = {
    get loading() { return ready < 2 || People.loading; },    // 圖還沒載好，先不要畫角色
    gap: 8,   // 動物往外讓多少
    pets: [0, 1].map(() => blank(13)),   // 老虎、小羊：0 站著、1–6 往右走、7–12 往左走
    shiba: { idle: blank(2), happy: blank(2), walk: blank(6), belly: blank(2), front: blank(2), frontHappy: blank(2), frontWalk: blank(2) },   // 前四組朝右，front 是正面；側面站著時搖尾巴，正面看不到尾巴，頭輕輕上下動；happy 是瞇眼笑
    faces: [[29, 28], [29, 30], [24, 27]].map(([w, h]) => blank(1, w, h)[0]),   // 歌房台下的小臉
    plane: blank(1, 96, 64)[0],
  };
  const img = new Image();
  img.onload = () => {
    S.plane.getContext('2d').drawImage(img, 0, 0);
    ready++;
  };
  img.src = 'plane.png?v=52';
  const smile = (c, dx, dy) => { const R = (q, x, y, w, h) => { c.fillStyle = q; c.fillRect(x + dx, y + dy, w, h); }; R('#e29934', 43, 32, 4, 5); for (const [x, y] of [[43, 35], [44, 34], [45, 34], [46, 35]]) R('#33182a', x, y, 1, 1); R('#f0907c', 41, 37, 3, 1); };   // 柴犬瞇眼笑
  const sheet = new Image();
  sheet.onload = () => {
    // 把第 row 列第 n 格畫到 cv：左右置中、腳底貼齊最下面；flip 是左右翻轉
    const put = (cv, row, n, flip) => { const c = cv.getContext('2d'); c.save(); if (flip) { c.translate(64, 0); c.scale(-1, 1); } c.drawImage(sheet, n * 48, row * 44, 48, 44, 8, 18, 48, 44); c.restore(); return c; };
    S.pets.forEach((list, row) => list.forEach((cv, i) => put(cv, row, i > 6 ? i - 6 : i, row ? i > 0 && i < 7 : i > 6)));   // 圖裡老虎朝右、小羊朝左
    S.shiba.walk.forEach((cv, i) => put(cv, 2, i + 1));
    [S.shiba.front, S.shiba.frontHappy, S.shiba.frontWalk].forEach((list, k) => list.forEach((cv, i) => put(cv, 3, k * 2 + i)));
    for (const [k, list] of [['idle', S.shiba.idle], ['happy', S.shiba.happy]]) list.forEach((cv, i) => {
      const c = put(cv, 2, 0);
      if (i) { c.clearRect(8, 32, 15, 14); c.drawImage(sheet, 2 * 48, 2 * 44 + 14, 15, 14, 8, 32, 15, 14); }   // 尾巴換另一格的，就會搖
      if (k === 'happy') smile(c, 0, 0);
    });
    // 翻肚：身體倒過來、四腳朝天，頭轉成仰躺，尾巴放在屁股後面
    S.shiba.belly.forEach((cv, i) => {
      const c = cv.getContext('2d'), n = i ? 3 : 0;
      c.drawImage(sheet, 0, 88 + 14, 15, 14, 0, 47, 15, 14);
      c.save(); c.translate(0, 62); c.scale(1, -1); c.drawImage(sheet, n * 48 + 8, 88 + 24, 30, 20, 8, 0, 30, 20); c.restore();
      [[15, 47, 13], [14, 48, 15], [14, 49, 15], [15, 50, 13], [17, 51, 9]].forEach(([x, y, w]) => { c.fillStyle = '#f5eecd'; c.fillRect(x, y, w, 1); });
      c.save(); c.transform(0, -1, -1, 0, 62, 62); c.drawImage(S.shiba.happy[0], 28, 18, 24, 28, 0, 0, 24, 28); c.restore();   // 頭也跟著躺下：鼻子朝天、耳朵朝外
      c.fillStyle = '#33182a'; c.fillRect(15, 46, 12, 1); c.globalCompositeOperation = 'source-atop'; c.fillRect(0, 61, 64, 1);   // 肚子和背的外框
    });
    [[14, 0], [0, 1], [20, 2]].forEach(([x, y], i) => { const f = S.faces[i]; f.getContext('2d').drawImage(sheet, x, i * 44 + y, f.width, f.height, 0, 0, f.width, f.height); });
    ready++;
  };
  sheet.src = 'pets.png?v=41';
  return S;
})();
