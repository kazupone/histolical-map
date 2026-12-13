// CHRONO ATLAS 戦時占領・領土拡大ルール（CShapes 2.0 本物の精密ポリゴン塗り替え方式）
// 手描きの雑な線を使わず、実在する国・地域の精密ポリゴンの色と所属を年号に応じてそのまま切り替える

window.WARTIME_TERRITORY_RULES = [
  // =========================================================
  // 第一次世界大戦（WW1: 1914〜1918年）
  // =========================================================
  { from: 1914, to: 1918, countries: ["Belgium", "Luxembourg"], occupier: "Germany", occupierJp: "ドイツ帝国", note: "WW1でドイツ帝国軍が占領" },
  { from: 1916, to: 1918, countries: ["Serbia", "Montenegro"], occupier: "Austria-Hungary", occupierJp: "オーストリア＝ハンガリー帝国", note: "WW1で中央同盟国軍が占領" },
  { from: 1917, to: 1918, countries: ["Rumania"], occupier: "Rumania", occupierJp: "中央同盟国が一部占領", note: "WW1でブカレスト陥落後に中央同盟国が占領" },

  // =========================================================
  // 第二次世界大戦（WW2: 1938〜1944年）— ナチス・ドイツ
  // =========================================================
  { from: 1938, to: 1944, countries: ["Austria"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1938年アンシュルス（独墺合邦）でドイツに併合" },
  { from: 1939, to: 1944, countries: ["Danzig"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1939年にドイツが併合・占領（WW2開戦）" },
  { from: 1941, to: 1943, countries: ["Poland"], occupier: "Germany", occupierJp: "ドイツ占領下", note: "1941年の独ソ戦開始後。戦前の国境を用いた概略" },
  { from: 1940, to: 1944, countries: ["Denmark", "Norway", "Netherlands"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1940年の電撃戦でドイツが占領" },
  { from: 1940, to: 1943, countries: ["Belgium", "Luxembourg"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1940年にドイツが占領（1944年9月に連合軍が解放）" },
  { from: 1940, to: 1943, countries: ["France"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1940年パリ陥落〜1944年ノルマンディー上陸で解放されるまでドイツ勢力圏" },
  { from: 1941, to: 1944, countries: ["Yugoslavia", "Greece", "Estonia", "Latvia"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1941年のバルカン侵攻・バルバロッサ作戦でドイツが占領" },
  { from: 1941, to: 1943, countries: ["Lithuania"], occupier: "Germany", occupierJp: "ナチス・ドイツ", note: "1941年にドイツが占領（1944年夏にソ連軍が奪還）" },

  // =========================================================
  // 第二次世界大戦（WW2）— イタリア王国
  // =========================================================
  { from: 1936, to: 1940, countries: ["Ethiopia"], occupier: "Italy/Sardinia", occupierJp: "イタリア王国", note: "エチオピア戦争によりイタリア領東アフリカへ併合" },
  { from: 1939, to: 1943, countries: ["Albania"], occupier: "Italy/Sardinia", occupierJp: "イタリア王国", note: "1939年にイタリア王国が併合" },

  // =========================================================
  // 第二次世界大戦（WW2: 1941〜1944年）— 大日本帝国
  // =========================================================
  {
    from: 1941,
    to: 1944,
    countries: ["Vietnam (Annam/Cochin China/Tonkin)", "Cambodia (Kampuchea)", "Laos"],
    occupier: "Empire of Japan",
    occupierJp: "大日本帝国",
    note: "仏印進駐により日本軍が駐留・勢力圏化"
  },
  {
    from: 1942,
    to: 1944,
    countries: [
      "Philippines",
      "Indonesia",
      "East Timor",
      "Federated Malay States",
      "Unfederated Malay States",
      "Straits Settlements",
      "Brunei",
      "Sabah (North Borneo)",
      "Sarawak",
      "Myanmar (Burma)"
    ],
    occupier: "Empire of Japan",
    occupierJp: "大日本帝国",
    note: "1942年の南方作戦で日本軍が占領し勢力圏を拡大"
  },
  {
    from: 1942,
    to: 1943,
    countries: ["New Guinea (German New Guinea) (Kaiser Wilhelmsland)", "Solomon Islands"],
    occupier: "Empire of Japan",
    occupierJp: "大日本帝国",
    note: "1942年に日本軍が進出（1943〜44年に連合軍が奪還）"
  }
];

window.lookupWartimeRule = function (rawName, year) {
  if (!rawName) return null;
  const target = rawName.trim().toLowerCase();
  for (const rule of window.WARTIME_TERRITORY_RULES) {
    if (year >= rule.from && year <= rule.to) {
      if (rule.countries.some((c) => c.toLowerCase() === target)) {
        return rule;
      }
    }
  }
  return null;
};
