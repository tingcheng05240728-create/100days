/* 人物、動物和飛機的像素圖：全部在 characters.png，一格 108×90，一列 8 格。素材來源見 CREDITS.md。
   格子是場景的兩倍細：場景的 1 格 = 這裡的 2 格。數字是第幾格，圖都靠左上角。 */
const Sprites = (() => {
  const CW = 108, CH = 90, COLS = 8;
  const jobs = [], cells = (list, w = CW, h = CH) => list.map(n => {
    if (Array.isArray(n)) return cells(n, w, h);
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    jobs.push([cv, n]); return cv;
  });
  const S = {
    loading: true,    // 圖還沒載好，先不要畫角色
    gap: 8, tall: 7,  // 動物往外讓多少、傘往上讓多少
    // 0 平常、1 聖誕、2 唱歌、3 只有她、4 只有他（飛去找她那頁）；每種：站著、走路四格
    couples: cells([[0, 1, 2, 3, 2], [4, 5, 6, 7, 6], [8, 8, 8, 8, 8], [9, 10, 11, 12, 11], [13, 14, 15, 16, 15]]),
    // 每個階段的衣服，data.js 的 wear 指定要穿哪一套；每套：站著、走路四格
    wear: Object.fromEntries([...'party street dusk sakura sunmoon zodiac sing travel sea home forest rain apart pajama shiba winter hundred film'.split(' ').map((k, i) => { const n = 17 + i * 4; return [k, cells([n, n + 1, n + 2, n + 3, n + 2])]; }), ['xmas', cells([4, 5, 6, 7, 6])]]),
    cast: cells([[89, 90, 91, 92, 91, 93, 94, 95, 94], [96, 97, 98, 99, 98, 100, 101, 102, 101]]),   // 謝幕的他、她：站著、往右走四格、往左走四格
    solos: cells([[103, 104], [105, 106]]),                                       // 歌房的他、她：平常、拿麥克風
    bows: cells([[89, 107, 108, 108, 109, 110], [96, 111, 112, 112, 113, 114]]),   // 鞠躬深度 0–5
    pets: cells([[115, 116, 115, 117, 115, 118, 119, 120, 119], [121, 122, 123, 124, 123, 125, 121, 126, 121]], 64, 62),   // 老虎、小羊
    shibas: cells([127, 128], 64, 62),
    faces: cells([129, 130, 131], 16, 15),                                        // 歌房台下的小臉
    plane: cells([132], 96, 64)[0],
  };
  const img = new Image();
  img.onload = () => {
    for (const [cv, n] of jobs) cv.getContext('2d').drawImage(img, -(n % COLS) * CW, -Math.floor(n / COLS) * CH);
    S.loading = false;
  };
  img.src = 'characters.png?v=21';
  return S;
})();
