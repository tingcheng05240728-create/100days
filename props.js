/* 免費素材做成的小物件：樹、房子、路燈、草地、步道、吉他…，都在 props.png。素材來源見 CREDITS.md。
   每個名稱後面是 [左, 上, 寬, 高]。家裡（home.js）和回憶頁的背景（deco.js）共用。 */
const Props = (() => {
  const MAP = { sakura: [0, 0, 66, 103], palmA: [67, 0, 43, 69], bigpine: [111, 0, 48, 64], palmB: [160, 0, 50, 59], houseG: [211, 0, 38, 58], houseR: [0, 104, 38, 58], houseB: [39, 104, 38, 56], pond: [78, 104, 48, 48], pine: [127, 104, 32, 48], sakuraS: [160, 104, 35, 48], lamp: [196, 104, 16, 48], sign: [213, 104, 23, 44], tree2: [0, 163, 32, 38], maple: [33, 163, 32, 38], tree: [66, 163, 32, 38], fire0: [99, 163, 32, 32], fire1: [132, 163, 32, 32], snowman: [165, 163, 30, 32], guitar: [196, 163, 32, 32], fireOff: [0, 202, 32, 32], post: [33, 202, 16, 32], fire2: [50, 202, 32, 32], fire3: [83, 202, 32, 32], bench: [116, 202, 48, 29], giftA: [165, 202, 16, 18], giftB: [182, 202, 12, 16], grass: [195, 202, 32, 16], pTL: [228, 202, 16, 16], pBL: [0, 235, 16, 16], pBR: [17, 235, 16, 16], pL: [34, 235, 16, 16], pTR: [51, 235, 16, 16], pB: [68, 235, 16, 16], pM: [85, 235, 16, 16], pR: [102, 235, 16, 16], pIR: [119, 235, 16, 16], pT: [136, 235, 16, 16], pIL: [153, 235, 16, 16], fenceV: [170, 235, 6, 16], boxW: [177, 235, 23, 16], rocks: [201, 235, 21, 16], boxB: [223, 235, 23, 16], boxY: [0, 252, 23, 16], bush: [24, 252, 14, 14], flW: [39, 252, 14, 13], flB: [54, 252, 14, 13], flY: [69, 252, 14, 13], flR: [84, 252, 14, 13], rock: [99, 252, 13, 12], fenceH: [113, 252, 48, 12], gift1: [162, 252, 8, 9], gift4: [171, 252, 6, 8], daisy: [178, 252, 6, 7] };
  const sheet = new Image(); sheet.src = 'props.png?v=43';
  const P = {
    sheet, MAP,
    get ready() { return sheet.complete && sheet.naturalWidth > 0; },
    // 左上角在 x, y
    put(c, k, x, y, w = MAP[k][2], h = MAP[k][3]) { if (P.ready) { c.imageSmoothingEnabled = false; c.drawImage(sheet, MAP[k][0], MAP[k][1], w, h, Math.round(x), Math.round(y), w, h); } },
    // 底部中間在 x, g
    stand(c, k, x, g, sink = 0) { P.put(c, k, x - (MAP[k][2] >> 1), g - MAP[k][3] + sink); },
  };
  return P;
})();