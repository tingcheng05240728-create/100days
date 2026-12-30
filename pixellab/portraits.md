# 半身照的進度

對話框裡的半身照會跟著衣服換。每套衣服兩個人各 6 種表情，共 12 張，放在 `photos/we/<衣服>/`，用 Gemini 依原本的半身照改衣服。

狀態：☐ 還沒畫　★ 已經接到網頁

20 套都接好了。

之前記的三個小問題（生日派對婷「喜歡」的白袖子、雨衣誠的連帽外套、老虎小羊婷「哭」的灰領口）在 2026/12/30 都修好了。

## 已經接好

| 狀態 | 衣服 | 代號 |
|---|---|---|
| ★ | 平常 | `daily`（直接在 `photos/we/`） |
| ★ | 在家、睡衣 | `home`、`pajama` |
| ★ | 第 100 天、聖誕、生日派對、冬天 | `hundred`、`xmas`、`party`、`winter` |
| ★ | 櫻花、電影、太陽月亮、老虎小羊 | `sakura`、`film`、`sunmoon`、`zodiac` |
| ★ | 逛街、黃昏、舞台、旅行 | `street`、`dusk`、`sing`、`travel` |
| ★ | 海邊、森林、雨衣 | `sea`、`forest`、`rain` |
| ★ | 遠距離、柴犬 | `apart`、`shiba` |

## 新的一套怎麼接

1. 12 張圖放進 `photos/we/<代號>/`，檔名是 `he-` 或 `she-` 加上 `smile`、`shy`、`love`、`wow`、`cry`、`think`，格式 webp。
2. `home-album.js` 的 `DRESS` 加上 `<代號>: 3`（1 只有誠、2 只有婷、3 兩人都有）。
3. `index.html` 裡 `home-album.js?v=` 的數字加 1。
4. 回來這份文件把狀態改成 ★。
