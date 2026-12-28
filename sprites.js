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
    // 0 平常、1 聖誕、2 唱歌、3 只有她、4 只有他；每種：站著、走路四格（3、4 再加往左走四格）
    couples: cells([[0, 1, 2, 3, 2], [4, 5, 6, 7, 6], [8, 8, 8, 8, 8], [9, 10, 11, 12, 11, 13, 14, 15, 14], [16, 17, 18, 19, 18, 20, 21, 22, 21]]),
    solos: cells([[16, 23], [9, 24]]),                                  // 他、她：平常、拿麥克風
    bows: cells([[16, 25, 26, 26, 27, 28], [9, 29, 30, 30, 31, 32]]),   // 鞠躬深度 0–5
    pets: cells([[33, 34, 33, 35, 33, 36, 37, 38, 37], [39, 40, 41, 42, 41, 43, 39, 44, 39]], 64, 62),   // 老虎、小羊
    shibas: cells([45, 46], 64, 62),
    faces: cells([47, 48, 49], 16, 15),                                 // 歌房台下的小臉
    plane: cells([50], 96, 64)[0],
  };
  const img = new Image();
  img.onload = () => {
    for (const [cv, n] of jobs) cv.getContext('2d').drawImage(img, -(n % COLS) * CW, -Math.floor(n / COLS) * CH);
    S.loading = false;
  };
  img.src = 'characters.png?v=19';
  return S;
})();
