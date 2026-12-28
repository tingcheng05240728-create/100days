/* 人物和動物的像素圖。一個字 = 一格像素，顏色在 COLORS。
   格子是場景的兩倍細：場景的 1 格 = 這裡的 2 格。
   half 開頭的圖左右對稱，只寫左半邊。 */
const Sprites = (() => {
  const COLORS = {
    h: '#2b2838', q: '#413d56', Q: '#6b6686',                               // 他的頭髮
    R: '#4f2c24', r: '#744433', g: '#98613f', G: '#c48a58',                 // 她的頭髮
    S: '#fcdcc2', s: '#e6ae90', b: '#f4a08e', m: '#b5564a', E: '#2e1f2b',   // 皮膚、腮紅、嘴巴、眼睛
    J: '#343244', j: '#4d4a62', i: '#6b6886', K: '#221f2c',                 // 外套
    P: '#474559', p: '#626078', B: '#2a2531', n: '#b98a63',                 // 褲子、鞋子、鞋底
    W: '#fffaf0', w: '#ffffff', C: '#fbead0', c: '#dfcdb4',                 // 白色與米色
    D: '#6f90bd', d: '#4f6d9c', L: '#8fb0d8', F: '#7a4a38', f: '#94614a',   // 裙子、她的鞋子
    H: '#f0cfa4', z: '#d4a576', e: '#ef9a94', u: '#6a4632',                 // 小羊的臉、耳朵、蹄
    O: '#f5a13c', o: '#d47c2a', k: '#5a2f22',                               // 老虎
    A: '#e08f45', a: '#bf6f30',                                             // 柴犬
    X: '#d03c44', x: '#962832', T: '#3f7a5a', l: '#c9cde6', M: '#8b8fb0',   // 紅、綠、麥克風
  };
  const LINE = '#3a2630';
  const rep = (row, n) => Array(n).fill(row);

  /* ── 他：28×50 ── */
  const BOY_HEAD = [
    '.......hhhhh........',
    '.....hhqqqqhhh......',
    '...hhhqQQqqqqhhh....',
    '..hhhqQQqqqqqqqhh...',
    '..hhqqQqqhqqqQqqhh..',
    '.hhhqqqqhhqqQqhqqh..',
    '.hhhqqqqhqqqqhhqqhh.',
    '.hhhhqqhhqqqhShqqhh.',
    '.hhhhhqhqqhhSShqhSh.',
    '.hhhhhhhqhSSSShhSSh.',
    '.hhhhhhhhSSSSSShSSS.',
    '..hhhsShSSwESSSSwES.',
    '..hhsSSsSSEESSSSEES.',
    '...hsSsSSSEESSSSEES.',
    '...hhssSbbSSSSSSSbb.',
    '....hhsSbbSSSmmSSb..',
    '......ssSSSSSSSSS...',
    '.......sssSSSSSs....',
    '.........ssss.......',
  ];
  const BOY_BODY = [
    '..JjWWWWjJ..', '.JjjWWWWcjJ.', 'JJjjWWWWcjjJ', 'JJjjiWWWcijJ',
    ...rep('JJJjiWWWcijJ', 6), 'JJJjicWWcijJ', 'JJJjjcccWjjJ', 'JJJJjjccjjJJ', '.JJJJPPpJJJ.',
  ];
  const BOY_ARM = ['.JJj.', 'JJjjK', ...rep('JJjjK', 6), 'JJJjK', '.JJJK', '.sSS.', '.sSS.'];
  const BOY_FAR = ['j..', 'jj.', ...rep('Jjj', 6), 'JJj', 'JJJ', '.Ss', '.Ss'];
  const BOY_HOLD = ['jj........', 'Jjj.......', 'JJjj......', '.JJjj.....', '.JJJjj....', '..JJjj....', '...JJjj...', '....JJjj..', '.....JJJS.', '......sSSS', '.......sSS'];
  const BOY_MIC = ['.JJj.......sSS', 'JJjj......jSSS', 'JJjjK...KJjsS.', 'JJjjK..KJjj...', 'JJjjjKKJjj....', 'JJJjjjJjjK....', '.JJJjjjjK.....', '..JJJJKK......'];
  const BOY_LEGS = [
    [8, [...rep('.PPppppPPpp.', 2), ...rep('.PPpppKPPpp.', 8), ...rep('.PPppp.PPpp.', 4), '.BBBBB.BBBB.', '.BBBBBBBBBBB', '.nnnnn.nnnnn']],
    [4, ['.....PPppppPPpp.....', '.....PPppppPPpp.....', '.....PPpppKPPppp....', '....PPpppKKPPppp....', '....PPppp..PPppp....', '....PPppp...PPppp...',
      '...PPppp....PPppp...', '...PPppp....PPppp...', '...PPppp.....PPpp...', '..PPppp......PPppp..', '..PPppp......PPppp..', '..PPpp........PPpp..',
      '.PPpp.........PPpp..', '.PPpp.........PPpp..', 'BBBB..........BBBBB.', 'BBBBB.........BBBBBB', '.nnnn.........nnnnnn']],
    [6, ['...PPppppPPpp.', '...PPppppPPpp.', '....PPppppppp.', '....PPpppppp..', '....PPpppppp..', '....PPpppppp..', '...PKPPppppp..', '...PPKPPpppp..',
      '..PPPKPPppp...', '..PPP.PPppp...', '.PPP..PPppp...', 'BPP...PPppp...', 'BBB...PPppp...', 'nBB...PPppp...', '.n....BBBBB...', '......BBBBBB..', '......nnnnnn..']],
  ];

  /* ── 她：28×46 ── */
  const GIRL_HEAD = [
    '.......rrrrrrr........',
    '.....rrrrggrrrrr......',
    '....rrrggGGggrrrrr....',
    '...rrggGGgggrrrrrrr...',
    '..rrrggGgggrrrgrrrrr..',
    '..rrrgggrrrrrggrrrrr..',
    '.rrrrggrrrrggrrrgrrrr.',
    '.rrrgrrrrRrgrrrRrgrrr.',
    '.rrrgrrrRSRrrrRSRrrrr.',
    '.rRrgrrRSSSRrRSSSRrrr.',
    '.rRrrrrRSSSSRSSSSSRrr.',
    '.rRrrrRsSwESSSSSwESrr.',
    '.rRrrrRSSEESSSSSEESrr.',
    '.rrRrrRSSEESSSSSEESrr.',
    '.rrRrrRSbbSSSSSSSbbrr.',
    '.rrRRrrRbbSSSmmSSbRr..',
    '.rrrRrrRsSSSSSSSSRr...',
    '..rrRrrrRssSSSSss.....',
  ];
  const GIRL_BACK = ['.rrRrrrRRR', '.rrRrrgrRR', '.rrRrrgrRR', 'rrRrrgrRRR', 'rrRrrgrRRR', 'rrRrggrRRR', 'rrRrgrrRR.', 'rrrRrrrRR.', '.rrRrrRR..', '.rrrRrRR..', '..rrRRR...', '...rRR....'];
  const GIRL_BODY = ['...sSSs....', '.CCCsSCCc..', 'CCCCCCCCcc.', 'CCCCCCCCCcc', ...rep('cCCCCCCCCcc', 3), '.cCCCCCCcc.', '.cCCCCCCcc.', '.FFFFfFFFF.'];
  const SKIRT = ['...DDDDDDDd....', '..DDDLDDDDdd...', '..DDLDDLDDdd...', '.DDDLDDLDDddd..', '.DDDLDDDLDDdd..', '.DDLDDDDLDDddd.', 'DDDLDDDDLDDDddd', 'DDDLDDDDLDDDddd', 'ddddddddddddddd'];
  const GIRL_ARM = ['.CCC.', 'CCCCc', ...rep('cCCCz', 5), 'cCCcz', '.ccc.', '.sSS.', '.sSS.'];
  const GIRL_FAR = ['c..', 'Cc.', ...rep('cCc', 6), 'ccc', '.Ss', '.Ss'];
  const GIRL_HOLD = ['.........CCC', '.......CCCCC', '......CCCCCc', '....cCCCCccz', '...cCCCccz..', '..cCCccz....', 'SScccz......', 'SSs.........'];
  const GIRL_MIC = ['.CCC....zsSS', 'CCCCz..zCSSS', 'cCCCz.zCCCsS', 'cCCCzzCCCz..', 'cCCCCCCCz...', '.cCCCCCz....', '..zzzzz.....'];
  const GIRL_LEGS = [
    [9, [...rep('..SSs.SSs..', 4), ...rep('..WWc.WWc..', 2), '..FFf.FFf..', '..FFFFFFFF.', '..nnnn.nnn.']],
    [6, ['....SSs...SSs.....', '....SSs...SSs.....', '...SSs.....SSs....', '...SSs.....SSs....', '..WWc.......WWc...', '..WWc.......WWc...', '.FFf........FFf...', '.FFFF.......FFFFF.', '..nnn.......nnnnn.']],
    [8, ['....SSSSs...', '....SSSSs...', '...SsSSs....', '..SSsSSs....', '.WWc.WWc....', 'FWc..WWc....', 'FFf..FFf....', '.F...FFFFF..', '.....nnnnn..']],
  ];
  const MIC = ['.KKK.', 'KwlMK', 'KllMK', 'KMMMK', 'KKKK.', 'KKK..', 'KK...'];
  const HAT = ['.......XXXXX......', '.....XXXXXXXXx....', '...XXXXxXXXXXxx...', '..XXXXxXXXXXXXxx..', '.WWxXXXXXXXXXXXxx.', 'WWWWXXXXXXXXXXXXx.', 'WWWcWWWWWWWWWWWWWc', '.Wc.WWWWWWWWWWWWWc', '....ccccccccccccc.'];
  const SCARF_HE = ['..xXXXXXXXXx..', '.XXxXXXxXXXXx.', '.xXXXxXXXxXXx.', '..xxxxxxxXXx..', '........XXx...', '........xXX...', '........XXx...', '........WcW...'];
  const SCARF_SHE = ['.TXXTTXXTT.', 'TTXXTTXXTTT', '.TXXTTXXTT.', '......TTX..', '......TXX..', '......XTT..', '......WcW..'];

  /* ── 小老虎、小羊：30×28，正面坐著 ── */
  const halfTiger = [
    '..OOO..........',
    '.OOOOO...OOOOOO',
    '.OeeeOOOOOOOkOk',
    '.OeeOOOOOOOOkOk',
    '..OOOOOOOOOOOOk',
    '..OOOOOOOOOOOOk',
    '.OOOOOOOOOOOOOO',
    '.OOOOOOOOOOOOOO',
    '.kkOOOOOOOOOOOO',
    '.OOOOOwEOOOOOOO',
    '.kkkOOEEOOOOWWW',
    '.OOOOOEEOOOWWEE',
    '.OObbbOOOWWWWWE',
    '.oObbbOOWWWWEEW',
    '..oOOOOOWWWWWWW',
    '...ooOOOOWWWWWW',
    '.....oooooooooo',
    '.....OOOOoWWWWW',
    '....OOOOoWWWWWW',
    '....kkOOWWWWWWW',
    '...OOOOOWWWWWWW',
    '...kkkOOWWWWWWW',
    '...OOOOOWWWWWWW',
    '..OOOOOOOWWWWWW',
    '..OkOOOOOoWWWWW',
    '..OOOOOOOOocWWW',
    '..oWWOWWOWo.ccc',
    '...cWWcWWc.....',
  ];
  const TAIL = ['.kk', '.kk', '.OO', '.OO', '.kk', '.kk', '.OO', 'OOO', 'Oo.'];
  const halfSheep = [
    '...........WWWW',
    '........WWWWWWW',
    '......WWWWWWcWW',
    '.....WWWcWWWWWW',
    '.....WWWWWWWWWW',
    '....WWWWWWWWWcW',
    '....WWcWWWccWWW',
    '.HHHWWWWccHHccc',
    'HHHHHWWcHHHHHHH',
    'HeeeHWcHHHHHHHH',
    'HeeeHWcHHwEHHHH',
    '.HeezWcHHEEHHHH',
    '..zzzWcHHEEHHHH',
    '....WWcHHEEHHEH',
    '....WWcbbbHHHHE',
    '....WWWzbbHHHHH',
    '.....WWWzzHHHHH',
    '......WWWWzzzzz',
    '.....WWWcWWWWWW',
    '....WWWWWWWWcWW',
    '...WWWcWWWWWWWW',
    '...WWWWWWWWWWWW',
    '..uWWWWWWcWWWWW',
    '.uuuWWWWWWWWWcW',
    '.uuuuWWWWWWWWWW',
    '..uuucWuuuucWWW',
    '......cuuuuuccc',
    '.......uuuuu...',
  ];

  /* ── 柴犬：40×27，趴低咬著紅球 ── */
  const SHIBA_TAIL = ['....AAAAA', '...AAAAAAA', '..AAAWWWAAA', '..AAWWaWWAA', '..AAWAAWWAA', '..AAAAAWAAA', '...AAAAAAAA', '....aAAAAAA'];
  const SHIBA = [
    '....................AA...........AA.....',
    '....................AAA.........AAA.....',
    '....................AeAAAAAAAAAAAeA.....',
    '....................AeeAAAAAAAAAeeA.....',
    '....AAAAAAAAAAA.....AAAAAAAAAAAAAAA.....',
    '..AAAAAAAAAAAAAAA..AAAAAAAAAAAAAAAAA....',
    '..AAAAAAAAAAAAAAAAaAAAAWWAAAAAWWAAAAA...',
    '.AAAAAAAAAAAAAAAAAaAAAAWWAAAAAWWAAAAA...',
    '.AAAAAAAAAAAAAAAAAaAAAAAAAAAAAAAAAAAA...',
    '.AAAAAAAAAAAAAAAAAaAAAwEAAAAAAwEAAAAA...',
    '.AAAAAAAAAAAAAAAAAaAAAEEAWWWWAEEAAAAA...',
    '.AAAAaAAAAAAAAAAAAaAWWEEWWWWWWEEWWAAA...',
    '..AAAAaAAAAAAAAAAAaWbbWWWEEEWWWWbbWWW...',
    '..AAAAaaAAAAAAAAAAaWbbWWWWEWWWWWbbWWW...',
    '..AAAA..aAAAAAAAAAAaWWWWEEXEEWWWWWWW....',
    '..AAAA...aaAAAAAAAAAaWWWXXXXXWWWWWW.....',
    '..WAAA.....aAAAAAAAAAAcXXwXXXXWccc......',
    '..WWAA......WWWAAAAAAAAXwXXXXXAA........',
    '..WWWA.......WWWWAAAAAAXXXXXXXAAAAA.....',
    '..WWWW........WWWWWWWAAxXXXXXxAAAAAAWW..',
    '..WWWWW.........WWWWWWWWxxxxxWWAAAAWWWW.',
    '..cWWWW............cccccWWWWWWWccccWWWc.',
    '...cccc.................ccccc......ccc..',
  ];

  /* ── 歌房台下的小臉：14×10 ── */
  const FACES = [
    ['OO.....', 'OeOOOOk', 'OOOOOOk', 'OOOOOOO', 'OOEOOOO', 'kOEOOWW', 'ObbOWWE', 'OOOOWWW', '.OOOWWW', '..ooooo'],
    ['...WWWW', '.WWWWWW', 'WWWWWWW', 'WWWcccc', 'HWHHHHH', 'eWHEHHH', 'HWHEHHH', '.WbbHHE', '.WWHHHH', '..WWzzz'],
    ['A......', 'AA.....', 'AeAAAAA', 'AAAWAAA', 'AAAAAAA', 'AAEAAWW', 'AAEAWWE', 'WbbWWWW', '.WWWWWE', '..cWWWW'],
  ];

  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const mirror = rows => rows.map(r => r + [...r].reverse().join(''));
  const stamp = (c, rows, ox, oy) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (COLORS[ch]) { c.fillStyle = COLORS[ch]; c.fillRect(ox + x, oy + y, 1, 1); }
  }));
  // 自動描一圈深色邊，讓角色在任何天空前都清楚
  const outline = src => {
    const out = make(src.width, src.height), c = out.getContext('2d');
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.drawImage(src, x, y);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = LINE; c.fillRect(0, 0, out.width, out.height);
    c.globalCompositeOperation = 'source-over'; c.drawImage(src, 0, 0);
    return out;
  };
  const sprite = (w, h, paint) => { const cv = make(w, h); paint(cv.getContext('2d')); return outline(cv); };

  /* arm：down 手放下、hold 牽手、mic 拿麥克風；f 是走路的第幾格 */
  function boy(c, x, y, f, arm, xmas) {
    const [lx, legs] = BOY_LEGS[f], swing = [0, 1, -1][f];
    if (arm === 'hold') stamp(c, BOY_HOLD, x + 18, y + 20); else stamp(c, BOY_FAR, x + 19 + swing, y + 20);
    stamp(c, legs, x + lx, y + 33); stamp(c, BOY_BODY, x + 8, y + 19); stamp(c, BOY_HEAD, x + 4, y);
    if (xmas) stamp(c, SCARF_HE, x + 7, y + 17);
    if (arm === 'mic') { stamp(c, BOY_MIC, x + 5, y + 20); stamp(c, MIC, x + 19, y + 15); } else stamp(c, BOY_ARM, x + 5 - swing, y + 20);
  }
  function girl(c, x, y, f, arm, xmas) {
    const [lx, legs] = GIRL_LEGS[f], swing = [0, 1, -1][f];
    stamp(c, GIRL_BACK, x + 4, y + 17); stamp(c, GIRL_FAR, x + 19 + swing, y + 19);
    stamp(c, legs, x + lx, y + 37); stamp(c, GIRL_BODY, x + 9, y + 18); stamp(c, SKIRT, x + 7, y + 28); stamp(c, GIRL_HEAD, x + 3, y);
    if (xmas) { stamp(c, SCARF_SHE, x + 9, y + 17); stamp(c, HAT, x + 4, y - 4); }
    if (arm === 'hold') stamp(c, GIRL_HOLD, x, y + 19);
    else if (arm === 'mic') { stamp(c, GIRL_MIC, x + 7, y + 19); stamp(c, MIC, x + 18, y + 15); } else stamp(c, GIRL_ARM, x + 7 - swing, y + 19);
  }
  const HE = [2, 10], SHE = [30, 14], SIZE = 62;
  const person = (who, f, arm) => sprite(SIZE, SIZE, c => who ? girl(c, ...SHE, f, arm) : boy(c, ...HE, f, arm));
  // 0 平常、1 聖誕、2 唱歌、3 只有她、4 只有他
  const couples = [0, 1, 2, 3, 4].map(look => [0, 1, 2].map(f => look > 2 ? person(look === 3 ? 1 : 0, f, 'down') : sprite(SIZE, SIZE, c => {
    const arm = look === 2 ? 'mic' : 'hold'; boy(c, ...HE, f, arm, look === 1); girl(c, ...SHE, f, arm, look === 1);
  })));
  const solos = [0, 1].map(who => ['down', 'mic'].map(arm => person(who, 0, arm)));
  const tiger = sprite(32, 30, c => { stamp(c, TAIL, 28, 16); stamp(c, mirror(halfTiger), 1, 1); });
  const sheep = sprite(32, 30, c => stamp(c, mirror(halfSheep), 1, 1));
  const shibas = [0, 1].map(w => sprite(42, 30, c => { stamp(c, SHIBA_TAIL, 1 + w, 1); stamp(c, SHIBA, 1, 6); }));
  const faces = FACES.map(rows => { const cv = make(14, 10); stamp(cv.getContext('2d'), mirror(rows), 0, 0); return cv; });
  return { couples, solos, pets: [tiger, sheep], shibas, faces };
})();
