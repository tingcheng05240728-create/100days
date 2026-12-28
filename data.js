/* ───────── 想改文字、換照片，只需要改這個檔案 ─────────
   pics   ：photos 資料夾裡的編號，例如 42 就是 photos/p042.jpg
   bubble ：走到這一站時，像素情侶跳出來的對話
   deco   ：背景小物（聖誕樹、櫻花、咖啡廳…），名稱在 deco.js
   shift  ：同一頁裡慢慢變化的場景 [天空, 背景小物]，shiftTime 是總秒數，arrive 是變完後的對話
   logo / room ：全民party 小圖示／像素歌房，畫在 room.js
   wear   ：這一頁穿哪一套衣服，名稱在 games.js 的 SUITS
   game   ：這一頁的小遊戲（plane 開飛機 / gift 接禮物 / rain 撐傘 / shiba 摸柴犬），寫在 games.js
   song   ：配樂（birthday / jingle / silent / lullaby / sweet / love，沒寫就是 love 卡農），曲子在 music.js
   sky    ：背景天空（day / both / party / city / dusk / sakura / sunset / night / rain / dawn / xmas）
*/
const START_DATE = [2026, 10, 14];

const CHAPTERS = [
  { when: '2026 年 5 月', title: '在全民party 遇見妳', logo: true, sky: 'both', deco: 'chat', pics: [23, 29],
    text: '一個在台灣，一個在馬來西亞，因為一個 app 認識了。\n那時候只是偶爾聊聊，聽妳說著妳的經歷，就知道妳是多懂事、多乖、多溫暖的女孩。',
    bubble: '我們剛認識的時候' },

  { when: '5 月 24 日　妳的生日', title: '給真心又真誠的阿婷', sky: 'party', deco: 'bday', wear: 'party', song: 'birthday', cake: true, stay: 16, pics: [42],
    text: '為妳策劃、做圖、控場，還唱了生日快樂歌。\n想讓妳過一個開心又難忘的生日。',
    bubble: '生日快樂，北鼻！' },

  { when: '後來', title: '以兄妹的身分', sky: 'city', deco: 'street', wear: 'street', pics: [33],
    text: '我們照顧著彼此，知道對方心中脆弱的那一塊。\n這麼特別的相處方式，很珍惜。',
    bubble: '那時候，我們還是兄妹呢' },

  { when: '慢慢地', title: '開始會想妳', sky: 'dusk', deco: 'miss', wear: 'dusk', pics: [132, 133],
    text: '不管是在歌房遇到，還是分享開心的小事，我們都會找彼此。\n漸漸發覺自己喜歡妳，開始期待，要是跟妳在一起多好。',
    bubble: '好像…有點喜歡妳' },

  { when: '2026.10.14　第 1 天', title: '我們在一起了', sky: 'sakura', deco: 'sakura', wear: 'sakura', pics: [20], big: true,
    text: '從這一天開始，\n我們是情侶了。',
    bubble: '我們在一起了！' },

  { when: '剛在一起', title: '剛在一起的我們', sky: 'sakura', deco: 'sakura', wear: 'sakura', pics: [37, 39, 40, 35],
    text: '每一張合照都捨不得刪。\n看著看著，就會自己笑出來。',
    bubble: '這張也好看，那張也好看' },

  { when: '太陽和月亮', title: '妳喜歡月亮，我是妳的光', sky: 'both', deco: 'sunmoon', wear: 'sunmoon', pics: [25, 31],
    text: '小老虎抬頭看著太陽，小羊抬頭看著月亮。\n白天我照亮妳，晚上，我就陪妳一起看月亮。',
    bubble: '我是妳的光，妳是我的月亮' },

  { when: '虎 1998.07.28　羊 2003.05.24', title: '命中注定的老虎和小羊', sky: 'sakura', deco: 'meadow', wear: 'zodiac', pics: [151], big: true,
    text: '獅子座的老虎，遇見雙子座的小羊。\n愛情匹配指數：100 分。',
    bubble: '我是老虎，妳是小羊！' },

  { when: '每一天', title: '一起唱歌的日常', sky: 'dusk', deco: 'sing', wear: 'sing', pics: [103, 108], sing: true, room: true,
    text: '每天最期待的，就是跟妳一起唱歌。\n從妳最愛的周杰倫開始，一首接一首，唱到捨不得說晚安。',
    bubble: '今天想先唱哪一首？' },

  { when: '還沒實現的約定', title: '等我飛去馬來西亞找妳', game: 'plane', sky: 'day', deco: 'taiwan', wear: 'travel', pics: [4], big: true, route: true,
    flight: true, shift: [['day', 'taiwan'], ['high', 'flying'], ['oversea', 'flying'], ['dusk', 'malaysia']], shiftTime: 14, stay: 21, arrive: '終於見到妳了！',
    text: '第一站，就去咖啡廳吧。\n到時候隔著的不再是一片海，只剩一個小小的吧台。',
    bubble: '等我，我現在就飛過去！' },

  { when: '約會預約中', title: '預約一場夕陽', sky: 'sunset', deco: 'sea', wear: 'sea', pics: [18, 19, 21],
    text: '地點：有海的地方。\n人物：妳和我。時間：見面的那一天。',
    bubble: '預約成功！不能取消喔' },

  { when: '2026.11.14', title: '交往一個月', sky: 'party', deco: 'party', wear: 'party', pics: [32], big: true,
    text: '一個蛋糕、一根蠟燭，\n還有笑得好開心的妳。',
    bubble: '一個月快樂！' },

  { when: '陪伴', title: '想媽媽的時候，有我陪著妳', sky: 'rain', deco: 'home', wear: 'home', pics: [6, 7],
    text: '不用一直那麼堅強。\n想哭的時候，就靠過來。',
    bubble: '我在，慢慢哭沒關係' },

  { when: '陪伴', title: '跌倒的時候，有我在', sky: 'sunset', deco: 'forest', wear: 'forest', pics: [10],
    text: '手給我。\n我們一起站起來，再一起往前走。',
    bubble: '來，牽好我的手' },

  { when: '陪伴', title: '照亮著彼此', game: 'rain', sky: 'rain', deco: 'rain', wear: 'rain', pics: [8, 5],
    shift: [['rain', 'rain'], ['clearing', 'rain'], ['day', 'sunny']], shiftTime: 9, stay: 15, arrive: '看，天晴了！',
    text: '不需要永遠晴朗。\n下雨的時候，我們就是對方的光。',
    bubble: '我們都是對方的光' },

  { when: '遠距離', title: '隔著一片海，想著同一個人', sky: 'dusk', deco: 'apart', wear: 'apart', pics: [80], big: true, plane: true, route: true,
    text: '妳抱著小老虎，我抱著小羊。\n還好我們沒有時差，妳說早安的時候，我這裡也是早上。',
    bubble: '距離很遠，心很近' },

  { when: '遠距離', title: '每一次想妳', sky: 'rain', deco: 'home', wear: 'home', pics: [129, 128], plane: true,
    text: '妳那邊下雨了嗎？吃飯了沒？\n問的都是小事，其實每一句都是我想妳。',
    bubble: '好想現在就飛過去' },

  { when: '遠距離', title: '晚安，電話不要掛', sky: 'night', deco: 'bedtime', wear: 'pajama', song: 'lullaby', pics: [9, 150],
    text: '呼吸聲就在耳邊。\n隔著好遠，也像睡在妳身旁。',
    bubble: '睡吧，我一直都在' },

  { when: '一直都是', title: '互相對方的無可取代', sky: 'night', deco: 'bedtime', wear: 'pajama', song: 'lullaby', pics: [3, 107],
    text: '妳是我的無可取代。\n而我也想成為，妳永遠捨不得丟的那個人。',
    bubble: '誰都換不走的那種' },

  { when: '我最喜歡的柴犬', title: '變成柴犬，也要抱緊妳', game: 'shiba', sky: 'party', deco: 'shiba', wear: 'shiba', pics: [153, 154, 149],
    text: '肚子圓圓的，負責逗妳笑。\n手短短的，還是要抱妳。',
    bubble: '汪！要抱抱' },

  { when: '小老虎和小羊', title: '黏在一起的每一天', sky: 'day', deco: 'meadow', wear: 'zodiac', pics: [26, 24, 28, 30],
    text: '晴天、夜晚、飛機上、星星下。\n不管在哪裡，都要貼貼。',
    bubble: '貼貼！再貼貼！' },

  { when: '2026.12.14', title: '兩個月，翻開我們的相簿', sky: 'dawn', deco: 'album', wear: 'winter', pics: [63], big: true,
    text: 'More days, more memories, more us.\n謝謝妳出現在每一天。',
    bubble: '相簿越來越厚了' },

  { when: '2026.12.25', title: '第一個情侶身分的聖誕節', game: 'gift', sky: 'xmas', deco: 'xmas', wear: 'xmas', song: 'jingle', stay: 15, pics: [72, 71, 64, 79],
    text: '今年隔著螢幕，用我們的方式一起過。\n以後的聖誕節，再一起逛市集、看聖誕樹，在雪地裡畫一顆愛心。',
    bubble: '聖誕快樂，北鼻！' },

  { type: 'letter', when: '聖誕卡片', title: '給我親愛的', sky: 'xmas', deco: 'xmas', wear: 'xmas', song: 'silent', pics: [58],
    bubble: '這張卡片，要慢慢看喔' },

  { when: '2027.01.21', title: '第 100 天', sky: 'dawn', deco: 'hundred', wear: 'hundred', pics: [22, 16, 81, 27],
    text: '相簿裡寫著 Coming Soon 的那一格，\n今天終於可以貼上我們了。',
    bubble: '100 天，我們走到了！' },

  { type: 'wall', when: '還有好多好多', title: '隨手貼一張回憶', sky: 'sakura', deco: 'sakura', wear: 'sakura',
    bubble: '再貼一張，再貼一張！' },

  { type: 'film', when: '一格一格', title: '全部都是我們', sky: 'night', deco: 'film', wear: 'film',
    bubble: '像一部只有我們的電影' },

  { type: 'end', title: '未完待續', sky: 'night', deco: 'last',
    lines: ['謝謝妳一直都在', '謝謝我們一直都在', '每天一起聊天　一起分享生活', '不管喜怒哀樂都在陪伴著', '很珍惜這樣的我們', '未來不管幾百天都陪在彼此身邊', '開開心心走下去'],
    bubble: '走吧，下一個 100 天' },
];

/* 結尾留言板的寄送網址；空白時不顯示留言按鈕 */
const MAIL_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxV2WHXH4a2vIj-Hw3lUTJy4TYZA2-jAwCwpr0lteNe1ddkrPzNr25JBk8AAmV6w__V/exec';

/* 聖誕卡片的全文，一段一個字串 */
const LETTER = [
  '時間過的很快呢🥰🥰給北鼻生日慶生 唱唱生日快樂歌好像還是昨天的事 然後現在到了聖誕節 只不過…現在是情侶的身分跟妳一起過 以我們的方式過著 這種感覺真的很特別 甜甜的 只屬於我們的聖誕節',
  '從五月剛認識妳 偶爾聊聊 還有說著妳的經歷🫂🫂就知道妳是多懂事多乖多溫暖的女孩 同時也是令人心疼想讓人也好好溫暖妳 不只是妳體貼著大家 我也想體貼妳脆弱的心🥰🥰說來也神奇 後來妳生日也是很認真為妳策劃 做圖 控場 想讓妳過開心難忘的生日',
  '大概從這時候開始慢慢的我們也都會找彼此 不管是歌房遇到分享開心的小事 還是說我們都知道彼此心中脆弱的那塊 互相的給對方溫暖 好像知道我們都需要什麼那樣 慢慢的又變得越來越熱絡的時候 以兄妹的身分照顧著彼此 真的覺得這樣的我們很可愛😆😆這麼特別的相處方式 也是沒誰了😆😆',
  '到了後來慢慢變得曖昧 漸漸到發覺自己喜歡妳 開始期待要是跟妳在一起多好 然後…現在也變成彼此的依靠 有妳在之後真的覺得原本自卑的自己 變得更開朗 更有自信了 因為有妳 一直都說我多好多棒 鼓勵著我 因為有妳 我才知道愛一個人是什麼感覺 因為有妳 我才懂得怎麼愛一個人🥰🥰',
  '最後想跟北鼻說 我愛妳 很愛很愛妳 不只是紀念日 聖誕節 而是想跟妳過無數個屬於我們的節日 可能我們有過拉扯但有妳包容著我 我也變得更好 更知道該怎麼愛妳 怎麼樣情緒穩定變得成熟一些',
  '相信我們會越來越好 也會一直分享著彼此的生活 想彼此參與到自己的生活中 有哭泣的時候 依靠著彼此都會變得安靜 有開心的事情 也能更開心🥰🥰',
  '這段話持續的都想跟妳說「慢慢的」「因為有妳」就是因為慢慢地相處就是我們 我們一直都在',
  '聖誕快樂 北鼻 我的女孩 我愛妳\n相信能一直走下去 過無數個有我們的回憶的節日🥰',
];

/* 點像素情侶時隨機說的話 */
const POKES = ['嘿嘿', '牽好，不要放開', '我愛妳', '抱一個！', '今天也喜歡妳', '北鼻～', '因為有妳', '妳是我的月亮', '唱歌給我聽', '蝴蝶飛過去了！'];

/* 開場 1→100 快速閃過的照片 */
const INTRO_PICS = [20, 40, 37, 39, 4, 33, 18, 23, 29, 35, 41, 22, 32, 16, 6, 10, 8, 9, 80, 3, 24, 63, 21, 71, 72, 64, 79, 108, 103, 81, 137, 26, 27];

/* 照片牆可以隨機貼出的照片 */
const WALL_PICS = [
  ...Array.from({ length: 15 }, (_, i) => 43 + i),
  11, 12, 13, 14, 38, 41, 36, 65, 66, 67, 68, 69, 70, 73, 74, 75, 76, 77, 78,
  ...Array.from({ length: 74 }, (_, i) => 81 + i).filter(n => ![106, 109, 112, 122, 142, 145].includes(n)),
];

/* 不是正方形的照片：寬 ÷ 高 */
const RATIO = { 151: .667, 9: 1.094, 10: .8, 20: .563, 32: .914, 35: .833, 36: .563, 38: .75, 41: .75, 42: .75, 58: 1.5, 71: .8, 89: 1.094, 91: 1.25, 111: .75, 128: .8, 129: .8, 134: .75, 135: .75, 140: .935, 144: 1.009, 150: .934 };
