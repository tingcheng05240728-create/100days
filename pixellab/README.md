# 用 PixelLab 幫誠和婷換裝

在任何一台電腦照這份做，就能從現在的人物直接改衣服，不用重新生成一個人。
網站：<https://www.pixellab.ai/create-character>

## 資料夾裡有什麼

`he/` 是誠，`she/` 是婷，各 8 張站姿，每張 48×48 PNG、透明背景。
檔名就是方向：

| 檔名 | 網站上的格子 |
|---|---|
| `south.png` | Front（正面，必填） |
| `south-east.png` | Front-right |
| `east.png` | Right side |
| `north-east.png` | Back-right |
| `north.png` | Back |
| `north-west.png` | Back-left |
| `west.png` | Left side |
| `south-west.png` | Front-left |

下載方式：在 GitHub 專案頁按 Code → Download ZIP，解壓縮後打開 `pixellab` 資料夾。

## 1. 匯入人物

登入的帳號裡已經有誠和婷，就跳到第 2 步。

1. Create → **Create from Reference**。
2. Character Type 選 **Humanoid**，Generation Mode 選 **v3**，Camera View 選 **Low Top-Down**，方向選 **8 dir**。
3. 貼上描述（之後做走路會用到）：

   誠
   ```
   chibi young man, big head, short legs, messy fluffy black-brown hair, no glasses, black zip-up hoodie, dark grey cargo trousers, black shoes, gentle face, cozy RPG pixel art
   ```

   婷
   ```
   chibi young woman, big head, short legs, long wavy dark brown hair with bangs, cream cable-knit cardigan over grey tank top, light grey wide cargo trousers, white sneakers, sweet face, cozy RPG pixel art
   ```
4. 照上面的表，把 8 張圖放進對應的格子，確認顯示 **8/8**。網頁寫明 8 格都放滿是直接匯入，不用生成；按下去之前還是先看按鈕旁有沒有寫要扣次數。

## 2. 換衣服

1. 打開人物頁 → States → **New state**。
2. Canvas size 維持 **48 × 48**。
3. **Use color palette from reference 不要勾**，因為衣服會用到新的顏色。
4. 貼上描述：

   婷，第 100 天的禮服
   ```
   wearing a simple elegant long white evening gown with bare shoulders, soft pink satin sash at the waist, floor-length skirt with soft folds and lace hem, small gold tiara. Keep the same face, same brown eyes, same long wavy dark brown hair with bangs, same body size and same colours for skin and hair
   ```

   誠，第 100 天的白西裝
   ```
   wearing a white tuxedo jacket, white shirt, pink bow tie, small red rose on the chest, white trousers, light grey shoes. Keep the same face, same messy fluffy black-brown hair, same body size and same colours for skin and hair
   ```
5. 按 **Generate State**，一次改完 8 個方向。

先只做婷。跟 `she/south.png` 比：眼睛還是深棕色、頭髮沒有變捲、頭和身體一樣大，才繼續做走路。臉變了就不要往下做。

## 3. 做走路

1. 在換好衣服的 state 裡新增動畫，選 **Walking**，6 格的 template（Skeleton v3）。
2. 只做三個方向：**South、North、East**。往左走是把 East 左右翻過來，不用另外做。

## 次數

| 做什麼 | 次數 |
|---|---|
| 換一套，只有站姿 | 10–25（換裝頁寫的） |
| 走路三個方向 | 約 6（之前每個方向 2 次） |
| 一個人一套完整 | 約 16–31 |

重做要再扣一次。每次按之前先看按鈕旁寫的次數。

## 4. 把圖帶回來

每個人需要 21 張：三個方向各 1 張站姿、6 格走路。用網站的下載按鈕存 PNG，不要截圖，也不要放大縮小。

放進 `pixellab/new/`，檔名這樣取，之後才好接到網頁：

```
she-south.png   she-south-0.png … she-south-5.png
she-north.png   she-north-0.png … she-north-5.png
she-east.png    she-east-0.png  … she-east-5.png
```

誠把 `she` 換成 `he`。走路的圖可能是 64×64，照原樣放就好。

接到網頁是另外的工作：要加新的圖檔，再改 `people.js`，謝幕的鞠躬也要重新對位置。

## 注意

- PixelLab 帳號頁有金鑰（Secret），不要截圖，也不要放進這個專案。這個專案是公開的。
- 條款規定不能用程式自動操作網站，Generate 要自己按。
