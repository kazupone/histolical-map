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
  // ===== 中国 =====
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
