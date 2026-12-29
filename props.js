/* 免費素材做成的小物件：樹、房子、路燈、草地、步道、吉他…，都在 props.png。素材來源見 CREDITS.md。
   每個名稱後面是 [左, 上, 寬, 高]。家裡（home.js）和回憶頁的背景（deco.js）共用。 */
const Props = (() => {
  const MAP = { sakura: [0, 0, 66, 103], cake: [67, 0, 56, 75], palmA: [124, 0, 43, 69], bigpine: [168, 0, 48, 64], palmB: [0, 104, 50, 59], houseR: [51, 104, 38, 58], houseG: [90, 104, 38, 58], catB: [129, 104, 36, 56], catA: [166, 104, 36, 56], houseB: [203, 104, 38, 56], cafe: [0, 164, 67, 54], lamp: [68, 164, 16, 48], pine: [85, 164, 32, 48], sakuraS: [118, 164, 35, 48], pond: [154, 164, 48, 48], sign: [203, 164, 23, 44], speaker: [227, 164, 27, 38], tree: [0, 219, 32, 38], tree2: [33, 219, 32, 38], cakeS: [66, 219, 28, 38], maple: [95, 219, 32, 38], cakeP: [128, 219, 37, 34], fire3: [166, 219, 32, 32], fire2: [199, 219, 32, 32], fire0: [0, 258, 32, 32], fireOff: [33, 258, 32, 32], fire1: [66, 258, 32, 32], post: [99, 258, 16, 32], table: [116, 258, 30, 32], guitar: [147, 258, 32, 32], snowman: [180, 258, 30, 32], sunflower: [211, 258, 20, 30], bench: [0, 291, 48, 29], giftA: [49, 291, 16, 18], giftB: [66, 291, 12, 16], fenceV: [79, 291, 6, 16], pIL: [86, 291, 16, 16], boxB: [103, 291, 23, 16], boxW: [127, 291, 23, 16], boxY: [151, 291, 23, 16], pTR: [175, 291, 16, 16], pB: [192, 291, 16, 16], pT: [209, 291, 16, 16], pBL: [226, 291, 16, 16], pBR: [0, 321, 16, 16], pTL: [17, 321, 16, 16], pR: [34, 321, 16, 16], grass: [51, 321, 32, 16], rocks: [84, 321, 21, 16], pL: [106, 321, 16, 16], pIR: [123, 321, 16, 16], pM: [140, 321, 16, 16], bush: [157, 321, 14, 14], flW: [172, 321, 14, 13], flB: [187, 321, 14, 13], flR: [202, 321, 14, 13], flY: [217, 321, 14, 13], rock: [232, 321, 13, 12], fenceH: [0, 338, 48, 12], gift1: [49, 338, 8, 9], cup1: [58, 338, 8, 8], cup2: [67, 338, 8, 8], cup3: [76, 338, 8, 8], gift4: [85, 338, 6, 8], cup0: [92, 338, 8, 8], daisy: [101, 338, 6, 7] };
  const sheet = new Image(); sheet.src = 'props.png?v=44';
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