/* 動物和飛機的像素圖（人物在 people.js）：全部在 characters.png，一格 108×90，一列 8 格。素材來源見 CREDITS.md。
   格子是場景的兩倍細：場景的 1 格 = 這裡的 2 格。數字是第幾格，圖都靠左上角。 */
const Sprites = (() => {
  const CW = 108, CH = 90, COLS = 8;
  const jobs = [], cells = (list, w = CW, h = CH) => list.map(n => {
    if (Array.isArray(n)) return cells(n, w, h);
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    jobs.push([cv, n]); return cv;
  });
  let ready = false;
  const S = {
    get loading() { return !ready || People.loading; },    // 圖還沒載好，先不要畫角色
    gap: 8, tall: 7,  // 動物往外讓多少、傘往上讓多少
    pets: cells([[177, 178, 177, 179, 177, 180, 181, 182, 181], [183, 184, 185, 186, 185, 187, 183, 188, 183]], 64, 62),   // 老虎、小羊
    shibas: cells([189, 190], 64, 62),
    faces: cells([191, 192, 193], 16, 15),                                        // 歌房台下的小臉
    plane: cells([194], 96, 64)[0],
  };
  const img = new Image();
  img.onload = () => {
    for (const [cv, n] of jobs) cv.getContext('2d').drawImage(img, -(n % COLS) * CW, -Math.floor(n / COLS) * CH);
    ready = true;
  };
  img.src = 'characters.png?v=34';
  return S;
})();
