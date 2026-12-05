// CHRONO ATLAS 年代別・国名＆領土帰属の独自補正ルール
// 古代〜現代で元データの表記ブレや領土帰属を年号に応じて正確に上書きする

window.YEARLY_NAME_RULES = [
  // ===== 日本（縄文〜令和・統一王朝として（時代名）つきで統一） =====
  {
    match: ["Japan", "Empire of Japan", "Tokugawa", "Tokugawa Shogunate", "Yamato", "Ashikaga", "Kamakura"],
    ranges: [
      { from: -3000, to: -301, jp: "日本（縄文時代）", desc: "狩猟採集と定住集落、火焔型土器などが栄えた縄文時代。" },
      { from: -300,  to: 250,  jp: "日本（弥生時代）", desc: "稲作と金属器が広がり、奴国・邪馬台国などのクニが分立した時代。" },
      { from: 251,   to: 592,  jp: "日本（古墳時代）", desc: "巨大前方後円墳が築かれ、列島各地の豪族がヤマト王権のもとへまとまった時代。" },
      { from: 593,   to: 709,  jp: "日本（飛鳥時代）", desc: "聖徳太子・大化の改新・律令制度の導入により中央集権国家が形成された。" },
      { from: 710,   to: 793,  jp: "日本（奈良時代）", desc: "平城京を都とし、遣唐使を通じて国際色豊かな天平文化が花開いた。" },
      { from: 794,   to: 1184, jp: "日本（平安時代）", desc: "平安京で国風文化が栄え、後半には地方で武士団が台頭した。" },
      { from: 1185,  to: 1333, jp: "日本（鎌倉時代）", desc: "源頼朝が開いた初の本格的武家政権。2度の元寇（文永・弘安の役）を防ぎきった。" },
      { from: 1334,  to: 1466, jp: "日本（室町時代）", desc: "足利氏による幕府政治のもと、日明貿易や北山・東山文化が栄えた。" },
      { from: 1467,  to: 1572, jp: "日本（戦国時代）", desc: "応仁の乱から全国で戦国大名が割拠し、鉄砲伝来や下剋上が進んだ激動の時代。" },
      { from: 1573,  to: 1602, jp: "日本（安土桃山時代）", desc: "織田信長・豊臣秀吉による天下統一が進み、豪華な桃山文化が花開いた。" },
      { from: 1603,  to: 1867, jp: "日本（江戸時代）", desc: "徳川家康が開き約260年の平和と独自の町人文化を築いた幕藩体制の時代。" },
      { from: 1868,  to: 1911, jp: "大日本帝国（明治時代）", desc: "明治維新で近代国民国家へ転換。日清・日露戦争を経て台湾（1895）・南樺太（1905）・朝鮮（1910）を領有。" },
      { from: 1912,  to: 1925, jp: "大日本帝国（大正時代）", desc: "第一次世界大戦で戦勝国（五大国）となり、国内では大正デモクラシーが広がった。" },
      { from: 1926,  to: 1945, jp: "大日本帝国（昭和戦前・戦中）", desc: "満州事変・日中戦争・太平洋戦争を経て東南アジアまで勢力圏を広げ、1945年8月に終戦を迎えた。" },
      { from: 1946,  to: 1988, jp: "日本（昭和戦後）", desc: "日本国憲法のもとで高度経済成長を遂げ、世界第2位の経済大国へ発展した。" },
      { from: 1989,  to: 2018, jp: "日本（平成時代）", desc: "冷戦終結・バブル崩壊後の変革期を経て、成熟社会・IT時代へ移行した。" },
      { from: 2019,  to: 2026, jp: "日本（令和時代）", desc: "デジタル化とAI時代、多極化する国際情勢の中の現代の日本。" }
    ]
  },
  // ===== 中国（前漢 → 新 → 後漢 / 明 → 清 → 中華民国 → 中華人民共和国） =====
  {
    match: ["Han", "Han Empire", "Han Dynasty", "Western Han", "Eastern Han"],
    ranges: [
      { from: -202, to: 8,   jp: "前漢（都：長安）", desc: "劉邦（高祖）が建国し、武帝の時代にシルクロードを開通させて最盛期を築いた。" },
      { from: 9,    to: 23,  jp: "新（王莽）", desc: "外戚の王莽が前漢を簒奪して建てた短命王朝。赤眉の乱などで滅亡した。" },
      { from: 24,   to: 220, jp: "後漢（都：洛陽）", desc: "光武帝が再興。蔡倫の製紙法改良、倭の奴国への金印授与で知られる。黄巾の乱から三国時代へ。" }
    ]
  },
  {
    match: ["Jin", "Jin Dynasty", "Western Jin", "Eastern Jin"],
    ranges: [
      { from: 265,  to: 316,  jp: "西晋（都：洛陽）", desc: "司馬炎が魏から禅譲を受けて建国し、280年に呉を滅ぼして三国時代を統一した王朝。" },
      { from: 317,  to: 420,  jp: "東晋（都：建康）", desc: "永嘉の乱で華北を追われた司馬睿が江南の建康（南京）で再興した王朝。" },
      { from: 1115, to: 1234, jp: "金王朝（女真族）", desc: "完顔阿骨打が建国した女真族の王朝。遼と北宋を滅ぼし華北を支配した。" }
    ]
  },
  {
    match: ["Korea", "Joseon", "Choson", "Kingdom of Joseon", "Korean Empire"],
    ranges: [
      { from: 1392, to: 1896, jp: "朝鮮王朝（李氏朝鮮）", desc: "李成桂が建国し約500年続いた朝鮮半島の王朝。ハングル創製や儒教文化が花開いた。" },
      { from: 1897, to: 1909, jp: "大韓帝国", desc: "日清戦争後に高宗が国号を改めた帝国。1910年の韓国併合により大日本帝国へ編入された。" }
    ]
  },
  {
    match: ["China", "Ming", "Ming Empire", "Ming Dynasty", "Qing", "Qing Empire", "Qing Dynasty", "Republic of China", "People's Republic of China"],
    ranges: [
      { from: 1368, to: 1643, jp: "明帝国", desc: "漢民族による統一王朝。紫禁城・万里の長城の改修や鄭和の大航海で知られる。" },
      { from: 1644, to: 1911, jp: "清帝国", desc: "満州族が建国。最大版図で現代中国の原型を作った最後の王朝。" },
      { from: 1912, to: 1949, jp: "中華民国（国民政府）", desc: "辛亥革命により清が滅亡して成立。軍閥割拠・日中戦争・国共内戦を経て1949年末に台湾へ撤退した。" },
      { from: 1950, to: 2026, jp: "中華人民共和国", desc: "1949年10月1日建国。改革開放を経て世界第2位の経済大国へ成長した。" }
    ]
  },
  // ===== ドイツ =====
  {
    match: ["Germany", "Germany (Prussia)", "German Empire", "German Reich", "Nazi Germany", "German Federal Republic"],
    ranges: [
      { from: 1701, to: 1870, jp: "プロイセン王国（ドイツ諸邦）", desc: "ドイツ統一の核となった北ドイツの軍事強国。" },
      { from: 1871, to: 1918, jp: "ドイツ帝国", desc: "ビスマルクのもとで統一された帝国。第一次世界大戦の敗戦で崩壊。" },
      { from: 1919, to: 1932, jp: "ヴァイマル共和国（ドイツ）", desc: "第一次大戦後の民主政権。世界恐慌の打撃で不安定化した。" },
      { from: 1933, to: 1945, jp: "ナチス・ドイツ", desc: "ヒトラー政権下のドイツ。第二次世界大戦を引き起こし1945年に降伏。" },
      { from: 1949, to: 1989, jp: "西ドイツ（ドイツ連邦共和国）", desc: "冷戦下で東西分断された西側陣営のドイツ。" },
      { from: 1990, to: 2026, jp: "ドイツ連邦共和国", desc: "ベルリンの壁崩壊を経て1990年に東西再統一。EUの中核国家。" }
    ]
  },
  // ===== ロシア / ソ連 =====
  {
    match: ["Russia", "Russian Empire", "Soviet Union", "USSR", "Russia (Soviet Union)"],
    ranges: [
      { from: 1721, to: 1917, jp: "ロシア帝国", desc: "ピョートル大帝が建てたユーラシア北部の巨大帝国。1917年のロシア革命で崩壊。" },
      { from: 1918, to: 1991, jp: "ソビエト連邦（ソ連）", desc: "世界初の社会主義超大国。冷戦でアメリカと世界を二分し1991年に崩壊。" },
      { from: 1992, to: 2026, jp: "ロシア連邦", desc: "ソ連崩壊後に最大領土を継承した連邦国家。" }
    ]
  },
  // ===== 古代エジプト（第1王朝 → 古王国 → 中王国 → 新王国 → サイス朝 → プトレマイオス朝） =====
  {
    match: ["Egypt", "Old Kingdom", "Middle Kingdom", "New Kingdom", "Ancient Egypt", "Saite Egypt", "Ptolemaic Kingdom", "Ptolemaic Egypt"],
    ranges: [
      { from: -3100, to: -2686, jp: "古代エジプト（初期王朝・第1王朝）", desc: "上下エジプトが統一され、ヒエログリフと王権が始まった時代。" },
      { from: -2685, to: -2181, jp: "古代エジプト（古王国時代）", desc: "メンフィスを都とし、ギザの大ピラミッド（クフ王ら）が建造された時代。" },
      { from: -2180, to: -2051, jp: "古代エジプト（第1中間期）", desc: "古王国崩壊後、地方の有力者が割拠した分裂期。" },
      { from: -2050, to: -1651, jp: "古代エジプト（中王国時代）", desc: "テーベを都に再統一され、ヌビアやシリアとの交易が広がった時代。" },
      { from: -1650, to: -1551, jp: "古代エジプト（ヒクソス支配期）", desc: "馬と戦車を持つ異民族ヒクソスが下エジプトを支配した第2中間期。" },
      { from: -1550, to: -1070, jp: "古代エジプト（新王国時代）", desc: "ツタンカーメン・アメンホテプ4世・ラムセス2世が登場した最大版図の時代。ヒッタイトとカデシュの戦いを行った。" },
      { from: -1069, to: -665,  jp: "古代エジプト（第3中間期・クシュ第25王朝期）", desc: "海の民の襲来後に衰退し、南のクシュ王国がエジプトを支配した時代。" },
      { from: -664,  to: -526,  jp: "サイス朝エジプト（第26王朝）", desc: "アッシリアから独立を回復し、アケメネス朝ペルシアに征服される直前まで続いた王朝。" },
      { from: -305,  to: -30,   jp: "プトレマイオス朝エジプト", desc: "アレクサンドロス大王死後に成立したヘレニズム王朝。都アレクサンドリアが学術の中心に。" },
      { from: 1922,  to: 2026,  jp: "エジプト", desc: "イギリスから独立し、アラブ世界の中心国として現代に至る。" }
    ]
  },
  // ===== メソポタミア（ウル第3王朝・バビロン第1王朝・新バビロニア） =====
  {
    match: ["Ur"],
    ranges: [
      { from: -3100, to: -2113, jp: "ウル（シュメール都市国家）", desc: "メソポタミア南部の代表的なシュメール都市国家。" },
      { from: -2112, to: -2000, jp: "ウル第3王朝（シュメール人）", desc: "アッカド滅亡後にシュメール人が再興し、最古級の成文法「ウル・ナンム法典」を制定した王朝。" }
    ]
  },
  {
    match: ["Babylon", "Babylonia", "Neo-Babylonian Empire", "Old Babylonian Empire"],
    ranges: [
      { from: -1900, to: -1595, jp: "バビロン第1王朝（アムル人）", desc: "ハンムラビ王がメソポタミアを統一し「ハンムラビ法典」を制定した古バビロニア王国。" },
      { from: -1594, to: -1155, jp: "カッシート朝バビロニア", desc: "ヒッタイトによるバビロン第1王朝滅亡後、南メソポタミアを長期支配した王朝。" },
      { from: -626,  to: -539,  jp: "新バビロニア（カルデア人）", desc: "アッシリア滅亡後の4大国のひとつ。ネブカドネザル2世の「バビロン捕囚」で知られる。" }
    ]
  },
  // ===== ペルシア / イラン（アケメネス朝 → パルティア → ササン朝 → サファヴィー朝 → ガージャール朝 → イラン） =====
  {
    match: ["Persia", "Persian Empire", "Iran", "Iran (Persia)", "Achaemenid Empire", "Parthia", "Parthian Empire", "Sasanian Empire", "Sassanid Empire", "Safavid Empire", "Safavid Persia", "Qajar"],
    ranges: [
      { from: -550, to: -330, jp: "アケメネス朝ペルシア", desc: "BC525年にオリエントを再統一した大帝国。「王の道」と異民族に寛容な統治で知られる。" },
      { from: -247, to: 224,  jp: "パルティア（アルサケス朝）", desc: "セレウコス朝シリアから独立したイラン系騎馬帝国。ローマと漢の中継貿易で繁栄。" },
      { from: 225,  to: 651,  jp: "ササン朝ペルシア", desc: "ゾロアスター教を国教とし、ローマ・ビザンツ帝国と互角に渡り合った強国。" },
      { from: 1501, to: 1736, jp: "サファヴィー朝ペルシア", desc: "イスラーム・シーア派を国教とし、「世界の半分」と称された都イスファハーンが栄えた。" },
      { from: 1796, to: 1925, jp: "ガージャール朝ペルシア", desc: "19世紀に英露のグレート・ゲームに翻弄されつつ存続したイランの王朝。" },
      { from: 1926, to: 1978, jp: "パフラヴィー朝イラン", desc: "近代化・世俗化を進めたイランの王朝。1979年のイラン革命で崩壊。" },
      { from: 1979, to: 2026, jp: "イラン・イスラム共和国", desc: "1979年のイラン革命により成立したイスラーム共和制国家。" }
    ]
  },
  // ===== イスラエル（古代の北イスラエル王国 vs 現代イスラエル） =====
  {
    match: ["Israel", "Kingdom of Israel"],
    ranges: [
      { from: -1100, to: -720, jp: "北イスラエル王国", desc: "ソロモン王死後に南北分裂したヘブライ王国の北側。BC722年にアッシリアに滅ぼされた。" },
      { from: 1948,  to: 2026, jp: "イスラエル", desc: "1948年に建国宣言された中東の国家。" }
    ]
  },
  // ===== オスマン / トルコ =====
  {
    match: ["Ottoman Empire", "Turkey", "Turkey (Ottoman Empire)"],
    ranges: [
      { from: 1299, to: 1922, jp: "オスマン帝国", desc: "1453年にコンスタンティノープルを陥落させ、600年以上続いた多民族大帝国。" },
      { from: 1923, to: 2026, jp: "トルコ共和国", desc: "ムスタファ・ケマル（アタテュルク）がオスマン帝国解体後に建国した世俗共和国。" }
    ]
  }
];

// 領土帰属（色と上位支配）を年号で補正するルール
window.TERRITORY_REASSIGN_RULES = [
  {
    // 台湾：1895〜1945は大日本帝国領
    match: ["Taiwan", "Formosa"],
    from: 1895,
    to: 1945,
    newSubject: "Empire of Japan",
    jpName: "台湾（日本統治時代）",
    desc: "1895年の日清戦争（下関条約）により清から日本へ割譲され、1945年まで大日本帝国領だった。"
  },
  {
    // 朝鮮：1910〜1945は大日本帝国領
    match: ["Korea", "Joseon", "Korean Empire", "Choson"],
    from: 1910,
    to: 1945,
    newSubject: "Empire of Japan",
    jpName: "朝鮮（日本統治時代）",
    desc: "1910年の韓国併合により大日本帝国領となり、1945年の終戦まで続いた。"
  },
  {
    // 南樺太：1905〜1945は大日本帝国領（ポーツマス条約）
    match: ["Southern Sakhalin Island"],
    from: 1905,
    to: 1945,
    newSubject: "Empire of Japan",
    jpName: "樺太（南樺太・日本領）",
    desc: "1905年の日露戦争（ポーツマス条約）により北緯50度以南が日本領（樺太庁）となり、1945年まで続いた。"
  }
];

// 補正ルールの適用ヘルパー
window.applyCustomOverrides = function (rawName, rawSubject, year) {
  const nameLower = (rawName || "").trim().toLowerCase();
  const subjLower = (rawSubject || "").trim().toLowerCase();

  // 1. 領土帰属の上書き（台湾・朝鮮など）
  for (const rule of window.TERRITORY_REASSIGN_RULES) {
    if (year >= rule.from && year <= rule.to) {
      const hit = rule.match.some(
        (m) => nameLower === m.toLowerCase() || nameLower.includes(m.toLowerCase())
      );
      if (hit) {
        return {
          jp: rule.jpName,
          desc: rule.desc,
          overrideSubject: rule.newSubject
        };
      }
    }
  }

  // 2. 年代別の国名・政権名ルール
  for (const rule of window.YEARLY_NAME_RULES) {
    const hit = rule.match.some((m) => nameLower === m.toLowerCase());
    if (hit) {
      const range = rule.ranges.find((r) => year >= r.from && year <= r.to);
      if (range) {
        return {
          jp: range.jp,
          desc: range.desc,
          overrideSubject: subjLower === nameLower ? rule.match[0] : null
        };
      }
    }
  }

  return null;
};
