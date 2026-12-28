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
    // 每套衣服 [他, 她]，各有站著、走路四格；data.js 的 wear 指定那一頁穿哪一套
    suits: Object.fromEntries('daily party street dusk sakura sunmoon zodiac sing travel sea home forest rain apart pajama shiba winter hundred film xmas'.split(' ').map((k, i) => [k, cells([0, 4].map(w => [0, 1, 2, 3, 2].map(f => i * 8 + w + f)))])),
    duet: cells([160])[0],                                                       // 兩個人拿著麥克風
    cast: cells([[144, 145, 146, 147, 146, 161, 162, 163, 162], [148, 149, 150, 151, 150, 164, 165, 166, 165]]),   // 謝幕的他、她：站著、往右走四格、往左走四格
    solos: cells([[56, 167], [60, 168]]),                                         // 歌房的他、她：平常、拿麥克風
    bows: cells([[144, 169, 170, 170, 171, 172], [148, 173, 174, 174, 175, 176]]),   // 鞠躬深度 0–5
    pets: cells([[177, 178, 177, 179, 177, 180, 181, 182, 181], [183, 184, 185, 186, 185, 187, 183, 188, 183]], 64, 62),   // 老虎、小羊
    shibas: cells([189, 190], 64, 62),
    faces: cells([191, 192, 193], 16, 15),                                        // 歌房台下的小臉
    plane: cells([194], 96, 64)[0],
  };
  const img = new Image();
  img.onload = () => {
    for (const [cv, n] of jobs) cv.getContext('2d').drawImage(img, -(n % COLS) * CW, -Math.floor(n / COLS) * CH);
    S.loading = false;
  };
  img.src = 'characters.png?v=23';
  return S;
})();
