/* ───────── 想改文字、換照片，只需要改這個檔案 ─────────
   pics   ：photos 資料夾裡的編號，例如 42 就是 photos/p042.jpg
   bubble ：走到這一站時，像素情侶跳出來的對話。['he', '…'] 他說（藍色）、['she', '…'] 她說（橘色）、只寫文字就是一起說（粉紅色）；arrive 和 POKES 也一樣
   deco   ：背景小物（聖誕樹、櫻花、咖啡廳…），名稱在 deco.js
   shift  ：同一頁裡慢慢變化的場景 [天空, 背景小物]，shiftTime 是總秒數，arrive 是變完後的對話
   logo / room ：全民party 小圖示／像素歌房，畫在 room.js
   wear   ：這一頁穿哪一套衣服，名稱在 games.js 的 SUITS
   game   ：這一頁的小遊戲（plane 開飛機 / gift 接禮物 / rain 撐傘 / shiba 摸柴犬），寫在 games.js
   song   ：配樂（birthday / jingle / silent / lullaby / sweet / love，沒寫就是 love 卡農），曲子在 music.js
   fire   ：放煙火。kinds 特別的形狀（heart 愛心 / n100 / tiger 老虎 / goat 小羊）、cols 顏色、n 幾發（沒寫就一直放）、every 平均幾秒一發、dim 天色暗多少，寫在 fireworks.js
   lap    ：照片壓著紙卡，日期做成緞帶
   sky    ：背景天空（day / both / party / city / dusk / sakura / sunset / night / rain / dawn / xmas）
*/
const START_DATE = [2026, 10, 14];

const CHAPTERS = [
  { when: '2026 年 5 月', title: '在全民party 遇見妳', logo: true, sky: 'both', deco: 'chat', pics: [23, 29],
    text: '一個在台灣，一個在馬來西亞，因為一個 app 認識了。\n那時候只是偶爾聊聊，聽妳說著妳的經歷，就知道妳是多懂事、多乖、多溫暖的女孩。',
    bubble: '我們剛認識的時候' },

  { when: '5 月 24 日　妳的生日', title: '給真心又真誠的阿婷', fire: { kinds: ['goat', 'heart'], cols: ['gold', 'pink', 'blue'], n: 5, dim: .85 }, sky: 'party', deco: 'bday', wear: 'party', song: 'birthday', cake: true, stay: 16, pics: [42],
    text: '為妳策劃、做圖、控場，還唱了生日快樂歌。\n想讓妳過一個開心又難忘的生日。',
    bubble: ['he', '生日快樂，北鼻！'] },

  { when: '後來', title: '以兄妹的身分', sky: 'city', deco: 'street', wear: 'street', pics: [33],
    text: '我們照顧著彼此，知道對方心中脆弱的那一塊。\n這麼特別的相處方式，很珍惜。',
    bubble: ['she', '那時候，我們還是兄妹呢'] },

  { when: '慢慢地', title: '開始會想妳', sky: 'dusk', deco: 'miss', wear: 'dusk', pics: [132, 133],
    text: '不管是在歌房遇到，還是分享開心的小事，我們都會找彼此。\n漸漸發覺自己喜歡妳，開始期待，要是跟妳在一起多好。',
    bubble: ['he', '好像…有點喜歡妳'] },

  { when: '2026.10.14　第 1 天', title: '我們在一起了', fire: { kinds: ['heart'], cols: ['red', 'gold', 'pink'], n: 4, dim: .85 }, sky: 'sakura', deco: 'sakura', wear: 'sakura', pics: [20], big: true,
    text: '從這一天開始，\n我們是情侶了。',
    bubble: '我們在一起了！' },

  { when: '剛在一起', title: '剛在一起的我們', sky: 'sakura', deco: 'sakura', wear: 'sakura', pics: [37, 39, 40, 35],
    text: '每一張合照都捨不得刪。\n看著看著，就會自己笑出來。',
    bubble: ['she', '這張也好看，那張也好看'] },

  { when: '太陽和月亮', title: '妳喜歡月亮，我是妳的光', sky: 'both', deco: 'sunmoon', wear: 'sunmoon', pics: [25, 31],
    text: '小老虎抬頭看著太陽，小羊抬頭看著月亮。\n白天我照亮妳，晚上，我就陪妳一起看月亮。',
    bubble: ['he', '我是妳的光，妳是我的月亮'] },

  { when: '虎 1998.07.28　羊 2003.05.24', title: '命中注定的老虎和小羊', sky: 'sakura', deco: 'meadow', wear: 'zodiac', pics: [151], big: true,
    text: '獅子座的老虎，遇見雙子座的小羊。\n愛情匹配指數：100 分。',
    bubble: ['he', '我是老虎，妳是小羊！'] },

  { when: '每一天', title: '一起唱歌的日常', sky: 'dusk', deco: 'sing', wear: 'sing', pics: [103, 108], sing: true, room: true,
    text: '每天最期待的，就是跟妳一起唱歌。\n從妳最愛的周杰倫開始，一首接一首，唱到捨不得說晚安。',
    bubble: ['he', '今天想先唱哪一首？'] },

  { when: '還沒實現的約定', title: '等我飛去馬來西亞找妳', game: 'plane', sky: 'day', deco: 'taiwan', wear: 'travel', pics: [4], big: true, route: true,
    flight: true, shift: [['day', 'taiwan'], ['high', 'flying'], ['oversea', 'flying'], ['dusk', 'malaysia']], shiftTime: 14, stay: 21, arrive: ['he', '終於見到妳了！'],
    text: '第一站，就去咖啡廳吧。\n到時候隔著的不再是一片海，只剩一個小小的吧台。',
    bubble: ['he', '等我，我現在就飛過去！'] },

  { when: '約會預約中', title: '預約一場夕陽', sky: 'sunset', deco: 'sea', wear: 'sea', pics: [18, 19, 21],
    text: '地點：有海的地方。\n人物：妳和我。時間：見面的那一天。',
    bubble: ['she', '預約成功！不能取消喔'] },

  { when: '2026.11.14', title: '交往一個月', lap: true, fire: { kinds: ['heart'], cols: ['gold', 'red', 'blue', 'pink'], dim: 1 }, sky: 'party', deco: 'party', wear: 'party', pics: [32], big: true,
    text: '一個蛋糕、一根蠟燭，\n還有笑得好開心的妳。',
    bubble: '一個月快樂！' },

  { when: '陪伴', title: '想媽媽的時候，有我陪著妳', sky: 'rain', deco: 'home', wear: 'home', pics: [6, 7],
    text: '不用一直那麼堅強。\n想哭的時候，就靠過來。',
    bubble: ['he', '我在，慢慢哭沒關係'] },

  { when: '陪伴', title: '跌倒的時候，有我在', sky: 'sunset', deco: 'forest', wear: 'forest', pics: [10],
    text: '手給我。\n我們一起站起來，再一起往前走。',
    bubble: ['he', '來，牽好我的手'] },

  { when: '陪伴', title: '照亮著彼此', game: 'rain', sky: 'rain', deco: 'rain', wear: 'rain', pics: [8, 5],
    shift: [['rain', 'rain'], ['clearing', 'rain'], ['day', 'sunny']], shiftTime: 9, stay: 15, arrive: ['she', '看，天晴了！'],
    text: '不需要永遠晴朗。\n下雨的時候，我們就是對方的光。',
    bubble: '我們都是對方的光' },

  { when: '遠距離', title: '隔著一片海，想著同一個人', sky: 'dusk', deco: 'apart', wear: 'apart', pics: [80], big: true, plane: true, route: true,
    text: '妳抱著小老虎，我抱著小羊。\n還好我們沒有時差，妳說早安的時候，我這裡也是早上。',
    bubble: '距離很遠，心很近' },

  { type: 'map', when: '遠距離', title: '台灣到馬來西亞', sky: 'day', deco: 'strait', wear: 'apart', stay: 9,
    text: '中間隔著一片南海。\n是有點遠，不過總有一天會飛過去。',
    bubble: '點台灣或馬來西亞看看' },

  { when: '遠距離', title: '每一次想妳', sky: 'rain', deco: 'home', wear: 'home', pics: [129, 128], plane: true,
    text: '妳那邊下雨了嗎？吃飯了沒？\n問的都是小事，其實每一句都是我想妳。',
    bubble: ['he', '好想現在就飛過去'] },

  { when: '遠距離', title: '晚安，電話不要掛', sky: 'night', deco: 'bedtime', wear: 'pajama', song: 'lullaby', pics: [9, 150],
    text: '呼吸聲就在耳邊。\n隔著好遠，也像睡在妳身旁。',
    bubble: ['he', '睡吧，我一直都在'] },

  { when: '一直都是', title: '互相對方的無可取代', sky: 'night', deco: 'bedtime', wear: 'pajama', song: 'lullaby', pics: [3, 107],
    text: '妳是我的無可取代。\n而我也想成為，妳永遠捨不得丟的那個人。',
    bubble: ['she', '誰都換不走的那種'] },

  { when: '我最喜歡的柴犬', title: '變成柴犬，也要抱緊妳', game: 'shiba', sky: 'party', deco: 'shiba', wear: 'shiba', pics: [153, 154, 149],
    text: '肚子圓圓的，負責逗妳笑。\n手短短的，還是要抱妳。',
    bubble: ['he', '汪！要抱抱'] },

  { when: '小老虎和小羊', title: '黏在一起的每一天', sky: 'day', deco: 'meadow', wear: 'zodiac', pics: [26, 24, 28, 30],
    text: '晴天、夜晚、飛機上、星星下。\n不管在哪裡，都要貼貼。',
    bubble: ['she', '貼貼！再貼貼！'] },

  { when: '2026.12.14', title: '兩個月，翻開我們的相簿', sky: 'dawn', deco: 'album', wear: 'winter', pics: [63], big: true,
    text: 'More days, more memories, more us.\n謝謝妳出現在每一天。',
    bubble: ['she', '相簿越來越厚了'] },

  { when: '2026.12.25', title: '第一個情侶身分的聖誕節', fire: { kinds: ['heart'], cols: ['red', 'green', 'gold'], every: 1.9 }, game: 'gift', sky: 'xmas', deco: 'xmas', wear: 'xmas', song: 'jingle', stay: 15, pics: [72, 71, 64, 79],
    text: '今年隔著螢幕，用我們的方式一起過。\n以後的聖誕節，再一起逛市集、看聖誕樹，在雪地裡畫一顆愛心。',
    bubble: ['he', '聖誕快樂，北鼻！'] },

  { type: 'letter', when: '聖誕卡片', title: '給我親愛的', sky: 'xmas', deco: 'xmas', wear: 'xmas', song: 'silent', pics: [58],
    bubble: ['he', '這張卡片，要慢慢看喔'] },

  { when: '2027.01.14', title: '三個月，每天都想妳', sky: 'sunset', deco: 'album', wear: 'winter', pics: [155], big: true,
    text: '相簿又多了一格，\n裡面是越來越離不開彼此的我們。',
    bubble: '三個月快樂！' },

  { when: '2027.01.21', title: '第 100 天', lap: true, fire: { kinds: ['n100', 'heart', 'tiger', 'goat'], every: 1.25, dim: 1 }, sky: 'dawn', deco: 'hundred', wear: 'hundred', pics: [156, 22, 16, 81],
    text: '相簿裡寫著 Coming Soon 的那一格，\n今天終於可以貼上我們了。',
    bubble: '100 天，我們走到了！' },

  { type: 'recap', when: '算一算', title: '100 天數字回顧', sky: 'city', deco: 'tally', wear: 'hundred',
    bubble: ['she', '原來有這麼多'] },

  { type: 'words', when: '一直收著的兩封信', title: '我們交給彼此的話', sky: 'dusk', deco: 'miss', wear: 'dusk', stay: 9,
    bubble: '點一下信封，慢慢看' },

  { type: 'wall', when: '還有好多好多', title: '隨手貼一張回憶', sky: 'sakura', deco: 'sakura', wear: 'sakura',
    bubble: ['she', '再貼一張，再貼一張！'] },

  { type: 'film', when: '一格一格', title: '全部都是我們', sky: 'night', deco: 'film', wear: 'film',
    bubble: '像一部只有我們的電影' },

  { type: 'end', title: '未完待續', fire: { kinds: ['heart', 'tiger', 'goat', 'n100'], every: 1.7 }, sky: 'night', deco: 'last',
    lines: ['謝謝妳一直都在', '謝謝我們一直都在', '每天一起聊天　一起分享生活', '不管喜怒哀樂都在陪伴著', '很珍惜這樣的我們', '未來不管幾百天都陪在彼此身邊', '開開心心走下去'],
    bubble: ['he', '走吧，下一個 100 天'] },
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

/* 地圖上的兩個地方，點頭像會跳出來。畫在 map.js；距離是台中到古晉的直線距離 */
const PLACES = [
  { id: 'he', name: '台灣', title: '台灣，我在這裡', text: '等妳來，先帶妳去逛夜市，\n再去高美濕地看夕陽。' },
  { id: 'she', name: '馬來西亞', title: '馬來西亞，妳在這裡', text: '聽說妳住的古晉叫貓城。\n等我過去，換妳帶我到處走走。' },
];

/* 100 天數字回顧：text 是跳出來時的說明，short 是最後總表的短說明，mood 是他和她的表情，pic 是手帳上的小照片（畫在 recap.js），talk 是翻到那頁時兩個人說的話。
   n 寫 'photos' 會自動算相簿有幾張 */
const NUMBERS = [
  { n: 100, pic: 'day', unit: '天', text: '從 2026.10.14 到 2027.01.21', short: '在一起', mood: ['smile', 'smile'],
    talk: [['he', '100 天了耶'], ['she', '好快喔']] },
  { n: 2400, pic: 'clock', unit: '小時', text: '100 天換算成小時', short: '換算成小時', mood: ['wow', 'wow'],
    talk: [['she', '這麼多小時！'], ['he', '還是覺得不夠']] },
  { n: 242, pic: 'cake', unit: '天', text: '從唱生日歌給妳聽，到今天', short: '從妳生日那天', mood: ['shy', 'love'],
    talk: [['he', '那天我唱歌給妳聽'], ['she', '我還記得']] },
  { n: 2750, pic: 'plane', unit: '公里', text: '台灣到馬來西亞的距離', short: '台灣到馬來西亞', mood: ['think', 'think'],
    talk: [['she', '好遠喔'], ['he', '我會飛過去']] },
  { n: 'photos', pic: 'photo', unit: '張', text: '收在相簿裡的照片', short: '相簿裡的照片', mood: ['love', 'shy'],
    talk: [['he', '每一張我都留著'], ['she', '以後再拍更多']] },
];
const NUMBERS_END = [['he', '下個 100 天也一起'], ['she', '好啊']];   // 總表那一頁的對話

/* 我們交給彼此的話：故事頁和家裡的信箱都看得到，一段一個字串 */
const WORDS = [
  { id: 'he', to: '婷', name: '我交給她的話', when: '剛開始交往的時候', text: [
    '我覺得從一開始就有神奇的緣分一直在牽著我們彼此 不僅僅是男女朋友的關係 從朋友到兄妹 才到了現在的關係 這樣一個相處對我來說也是妳慢慢地走進了我生活中 甚至已經是不可或缺 無可取代的了，長期下來的信任給足了我們安全感，對我來說也是非常非常重要 非常的珍惜',
    '當然不要求妳一下子改變 我比誰都了解妳的經歷 知道要改變不容易 也不是要妳說不要難過了 就把能把情緒全部丟掉 我知道沒這麼簡單 我想要的是想讓妳有一份歸屬感 讓妳不管是工作還是家庭遇到不順遂的事 都能到我這邊 就像我們這邊語音房一樣 回到屬於我們的家 讓妳多一份溫暖 多一份體貼 去理解妳的感受 去幫妳舒緩這些難受',
    '知道妳會藏著這些事 但藏著我懂不是就沒事了 妳只是寧願自己默默忍受 也不知道能對誰說 我也知道放不下 甚至沒辦法放下',
    '但沒關係 永遠放不下都有可能 那就不要勉強說服自己放下或沒事了 妳現在有我 不用讓自己看起來像超人 脆弱的時候我陪著妳 不用再假裝自己沒事 因為我陪著呀',
    '我也答應寶寶的呀 當我有累了 委屈了 不開心到時候 一定第一時間都來找妳 因為妳也是我的依靠 我的依賴 因為妳也是那個讓我放心把自己全部都交給妳的那個人\n所以妳早就是那個我一直都想在脆弱的時候能停靠的避風港',
    '謝謝讓我遇見了妳 讓我可以這麼愛一個人 也知道有個人這麼愛我 妳的不容易是需要我給妳一個溫柔的擁抱 只會心疼妳 更愛妳',
    '未來的每一天有我們彼此互相的陪伴 不管喜怒哀樂都有我們 不管什麼困難都能努力拿出勇氣面對 因為是我們 妳讓我覺得自己不是一個人 有妳真好',
    '我愛妳是因為那個人是妳 遇到是妳 會一直好好的愛妳 也知道寶寶會一直一直疼惜我的 ❤️',
  ] },
  { id: 'she', to: '誠', name: '她交給我的話', when: '2026.12.14　兩個月', text: [
    '給我最親愛的北鼻💙',
    '不知不覺 我們已經在一起兩個月了 剛好今天也是情人節 所以想趁著這個特別的日子 好好跟你說一些心裡話🥰',
    '首先 真的很謝謝你一直都陪在我身邊 不管是開心 難過 還是情緒不好的時候 你始終都沒有讓我一個人面對 你會因為我的笑而開心 也會因為我的哭而心疼 甚至跟著我一起掉眼淚 我的每一份情緒 你好像都放在心上 我真的能感受到 你是多麼用力 多麼認真地在愛著我💙',
    '生活裡也有不少不容易的時候 偶爾甚至會陷入一些黑暗的情緒 但謝謝你總是那麼努力地護著我 疼著我 不捨得我受到傷害 也不願意看著我獨自難過 你就像一道光 照亮了我那些不太容易走過的日子 讓我知道 原來我不必什麼事情都自己承受🫂',
    '我也知道 你有時候會因為覺得自己惹我生氣 讓我不開心 就把責任全部攬在自己身上 覺得自己不夠好 不夠合格 甚至難過到掉眼淚 可是我想告訴你 你真的已經很努力了 你為我做的一切 我都有看見  也都有好好感受到 不要總是責怪自己 你不需要做到完美 在我心裡 你已經做得很好了💙',
    '而這段時間 我也發現自己好像越來越清楚對你的心意了 尤其是最近 我們越來越親近 在每一次相處 每一個親密的時刻裡 我都更加感受到你在我心裡的重要 不是單純因為你對我好 而是我真的越來越珍惜你 也越來越確定自己想和你繼續走下去 你一直很堅定地選擇我 而我也想用自己的方式 好好珍惜這份感情💙',
    '至於未來 我們都不知道會是什麼樣子 也明白這條路或許不會一直順利 可能還是會有一些坎坷 但我希望我們不用急著走到哪裡 就按照屬於我們的節奏 一步一步慢慢走 開心的時候一起分享 難過的時候互相陪伴 有問題就好好溝通 也希望我們一直都願意堅定地選擇彼此💙',
    '謝謝你來到我的生命裡 謝謝你在我脆弱的時候沒有少愛我一點 也謝謝你讓我再次感受到被一個人認真疼愛 放在心上的幸福🥰',
    '兩個月快樂 我的誠誠 情人節快樂💙',
    '往後的日子 就讓我們繼續慢慢走吧 不必急著抵達哪裡 只希望每一步 都還有彼此🫂',
    '謝謝你一直都在 也謝謝你這麼用力的愛著我 我也會好好愛你的💙',
    '𝐈 𝐥𝐨𝐯𝐞 𝐲𝐨𝐮 𝐛𝐚𝐛𝐲💙',
  ] },
];

/* 點像素情侶時隨機說的話 */
const POKES = [['she', '嘿嘿'], ['he', '牽好，不要放開'], ['he', '我愛妳'], ['she', '抱一個！'], ['he', '今天也喜歡妳'], ['he', '北鼻～'], ['he', '因為有妳'], ['he', '妳是我的月亮'], ['she', '唱歌給我聽'], ['she', '蝴蝶飛過去了！']];

/* 開場 1→100 快速閃過的照片 */
const INTRO_PICS = [20, 40, 37, 39, 4, 33, 18, 23, 29, 35, 41, 22, 32, 16, 6, 10, 8, 9, 80, 3, 24, 63, 21, 71, 72, 64, 79, 108, 103, 81, 137, 26, 27, 155, 156];

/* 照片牆可以隨機貼出的照片 */
const WALL_PICS = [
  ...Array.from({ length: 15 }, (_, i) => 43 + i),
  11, 12, 13, 14, 38, 41, 36, 65, 66, 67, 68, 69, 70, 73, 74, 75, 76, 77, 78,
  ...Array.from({ length: 74 }, (_, i) => 81 + i).filter(n => ![106, 109, 112, 122, 142, 145].includes(n)),
];

/* 不是正方形的照片：寬 ÷ 高 */
const RATIO = { 151: .667, 9: 1.094, 10: .8, 20: .563, 32: .914, 35: .833, 36: .563, 38: .75, 41: .75, 42: .75, 58: 1.5, 71: .8, 89: 1.094, 91: 1.25, 111: .75, 128: .8, 129: .8, 134: .75, 135: .75, 140: .935, 144: 1.009, 150: .934 };
