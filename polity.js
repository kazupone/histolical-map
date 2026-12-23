// 地図と座標検査で表示判定・翻訳・配色の処理を共用する。
window.createPolityResolver = function (wartimeEnabled) {
  const CSHAPES_START_YEAR = 1886;
  // 表記ゆれの索引を作成
  function normalizeDictEntry(entry) {
    if (!entry) return null;
    if (typeof entry === "string") return { jp: entry, desc: "" };
    return { jp: entry.jp, desc: entry.desc || "" };
  }

  const normalizedNames=new Map();
  for(const [k,v] of Object.entries(window.POLITY_JP_DICT)){
    const name=stripDiacritics(k).toLowerCase();
    if(!normalizedNames.has(name))normalizedNames.set(name,v);
  }

  // アクセント記号を除去して比較しやすくする（例: Đại Việt -> Dai Viet, Aragón -> Aragon）
  function stripDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/ʻ/g, "")
      .trim();
  }

  // 普通名詞のみ（固有名詞がない）の勢力・一般説明ラベルを除外するフィルタ
  const GENERIC_NON_PROPER_PATTERNS = [
    /hunter[- ]?gatherers?/i,
    /\bhunters?\b/i,
    /\bgatherers?\b/i,
    /\bforaging\b/i,
    /\bfarmers?\b/i,
    /\bpastoralists?\b/i,
    /\bherders?\b/i,
    /\bnomads?\b/i,
    /\bfish(ing|ers?)\b/i,
    /\bfichers?\b/i,
    /\bshellfish\b/i,
    /\bchiefdoms?\b/i,
    /\bpottery culture\b/i,
    /\bburials? culture\b/i,
    /\bcultures?\b$/i,
    /\bhindu (kingdoms|states)\b/i,
    /\bislamic city-states\b/i,
    /\bcentral asian khanates\b/i,
    /\baboriginal tribes\b/i,
    /\btribes?\b/i,
    /\bpeoples?\b/i,
    /\bclans?\b/i,
    /\bsmall states?\b/i,
    /\bminor\b/i,
    /\bkingdoms\b$/i,
    /\bunclaimed\b/i,
    /\buninhabited\b/i,
    /\bno state\b/i,
    /\bunknown\b/i
  ];

  function isGenericNonProperName(rawName, precision) {
    if (!rawName) return true;
    const clean = stripDiacritics(rawName);
    if (!clean) return true;
    // 辞書に明示登録されている有名な固有名詞（例: Greek city-states, Maya city-states）は必ず残す
    const lower = clean.toLowerCase();
    if(normalizedNames.has(lower))return false;
    // 普通名詞・一般分類パターンに一致するものは地図から除外
    for (const re of GENERIC_NON_PROPER_PATTERNS) {
      if (re.test(clean)) return true;
    }
    // 単体の普通名詞だけのもの
    if (/^(tribes?|peoples?|kingdoms?|states?|empires?|city-states?|khanates?)$/i.test(clean)) {
      return true;
    }
    return false;
  }

  // 強化版・日本語化エンジン（アクセント正規化・植民地括弧・複数形s・接頭辞/接尾辞対応）
  function lookupJapanese(rawName) {
    if (!rawName) return null;
    const dict = window.POLITY_JP_DICT;
    // Hän（ユーコン川流域）と Han（漢）など、アクセントの有無を先に区別。
    const exact = rawName.trim().normalize("NFC");
    if(Object.hasOwn(dict,exact))return normalizeDictEntry(dict[exact]);
    let clean = stripDiacritics(rawName);

    // 末尾の (FR) (UK) (Portugal) (Spain) (NL) などの植民地表記を処理
    let colonialPrefix = "";
    const colMatch = clean.match(/\s*\((FR|France|UK|GB|Britain|Portugal|PT|Spain|ES|NL|Netherlands|DE|Germany|IT|Italy|US|USA|BE|Belgium)\)\s*$/i);
    if (colMatch) {
      const code = colMatch[1].toLowerCase();
      if (code === "fr" || code === "france") colonialPrefix = "フランス領";
      else if (code === "uk" || code === "gb" || code === "britain") colonialPrefix = "イギリス領";
      else if (code === "pt" || code === "portugal") colonialPrefix = "ポルトガル領";
      else if (code === "es" || code === "spain") colonialPrefix = "スペイン領";
      else if (code === "nl" || code === "netherlands") colonialPrefix = "オランダ領";
      else if (code === "de" || code === "germany") colonialPrefix = "ドイツ領";
      else if (code === "it" || code === "italy") colonialPrefix = "イタリア領";
      else if (code === "us" || code === "usa") colonialPrefix = "アメリカ領";
      else if (code === "be" || code === "belgium") colonialPrefix = "ベルギー領";
      clean = clean.replace(colMatch[0], "").trim();
    }

    const withCol = (res) => {
      if (!res) return null;
      if (!colonialPrefix || res.jp.startsWith(colonialPrefix)) return res;
      return { jp: `${colonialPrefix}${res.jp}`, desc: res.desc };
    };

    // 1. 完全一致（アクセント無視・末尾の複数形sも吸収）
    if (dict[clean]) return withCol(normalizeDictEntry(dict[clean]));
    const lower = clean.toLowerCase();
    const singularLower = lower.endsWith("s") && lower.length > 4 ? lower.slice(0, -1) : null;
    const match=normalizedNames.get(lower) || normalizedNames.get(singularLower);
    if(match)return withCol(normalizeDictEntry(match));

    // 2. 接頭辞・接尾辞パターンによる自動日本語化
    let work = clean;
    let jpPrefix = colonialPrefix;
    let jpSuffix = "";

    const prefixRules = [
      { re: /^Kingdom of (the )?/i, suffix: "王国" },
      { re: /^Empire of (the )?/i, suffix: "帝国" },
      { re: /^Republic of (the )?/i, suffix: "共和国" },
      { re: /^Sultanate of (the )?/i, suffix: "・スルタン国" },
      { re: /^Khanate of (the )?/i, suffix: "・ハン国" },
      { re: /^Caliphate of (the )?/i, suffix: "・カリフ国" },
      { re: /^Grand Duchy of (the )?/i, suffix: "大公国" },
      { re: /^Duchy of (the )?/i, suffix: "公国" },
      { re: /^Principality of (the )?/i, suffix: "公国" },
      { re: /^Emirate of (the )?/i, suffix: "首長国" },
      { re: /^Dominion of (the )?/i, suffix: "自治領" },
      { re: /^Viceroyalty of (the )?/i, suffix: "副王領" },
      { re: /^British /i, prefix: "イギリス領" },
      { re: /^French /i, prefix: "フランス領" },
      { re: /^Spanish /i, prefix: "スペイン領" },
      { re: /^Portuguese /i, prefix: "ポルトガル領" },
      { re: /^Dutch /i, prefix: "オランダ領" },
      { re: /^German /i, prefix: "ドイツ領" },
      { re: /^Russian /i, prefix: "ロシア領" },
      { re: /^Italian /i, prefix: "イタリア領" },
      { re: /^Belgian /i, prefix: "ベルギー領" },
      { re: /^Japanese /i, prefix: "日本領" },
      { re: /^Ottoman /i, prefix: "オスマン領" },
      { re: /^Northern /i, prefix: "北" },
      { re: /^Southern /i, prefix: "南" },
      { re: /^Eastern /i, prefix: "東" },
      { re: /^Western /i, prefix: "西" },
      { re: /^Central /i, prefix: "中央" }
    ];

    for (const rule of prefixRules) {
      if (rule.re.test(work)) {
        work = work.replace(rule.re, "").trim();
        if (rule.prefix) jpPrefix += rule.prefix;
        if (rule.suffix) jpSuffix = rule.suffix + jpSuffix;
      }
    }

    const suffixRules = [
      { re: / Empire$/i, suffix: "帝国" },
      { re: / Kingdom$/i, suffix: "王国" },
      { re: / Republic$/i, suffix: "共和国" },
      { re: / Sultanate$/i, suffix: "・スルタン国" },
      { re: / Khanate$/i, suffix: "・ハン国" },
      { re: / Caliphate$/i, suffix: "・カリフ国" },
      { re: / Dynasty$/i, suffix: "王朝" },
      { re: / Federation$/i, suffix: "連邦" },
      { re: / Confederation$/i, suffix: "連合" },
      { re: / Colony$/i, suffix: "植民地" },
      { re: / Protectorate$/i, suffix: "保護領" },
      { re: / tribes$/i, suffix: "諸部族" },
      { re: / peoples$/i, suffix: "諸民族" },
      { re: / states$/i, suffix: "諸国" }
    ];

    for (const rule of suffixRules) {
      if (rule.re.test(work)) {
        work = work.replace(rule.re, "").trim();
        jpSuffix = rule.suffix + jpSuffix;
      }
    }

    const workLower = work.toLowerCase();
    if(normalizedNames.has(workLower)){
      const base=normalizeDictEntry(normalizedNames.get(workLower));
      const coreJp=base.jp.replace(/（[^）]*）$/,"");
      const alreadyHasPolityType=Boolean(jpSuffix) && (
        base.jp.endsWith(jpSuffix) ||
        coreJp.endsWith(jpSuffix) ||
        /(朝|王朝|帝国|王国|共和国|公国|大公国|首長国|連邦|連合|文明|ハン国|スルタン国|カリフ国|可汗国|幕府|政権|諸国|騎士団国)$/.test(coreJp)
      );
      const finalSuffix=alreadyHasPolityType ? "" : jpSuffix;
      return {jp:jpPrefix+base.jp+finalSuffix,desc:base.desc};
    }

    // 語中の一部分で推定すると Comanche が Oman、Indochina が China になる。
    if (jpPrefix || jpSuffix) {
      // コア部分も英語のまま残る場合は未翻訳扱い（英字混じりの半端な訳を出さない）
      if (/[A-Za-z]/.test(work)) return null;
      return { jp: `${jpPrefix}${work}${jpSuffix}`, desc: "" };
    }
    return null;
  }

  // 色キーを正規化（1885年以前と1886年以降の表記ブレを吸収し、政権交代がない限り同じ色を維持）
  function canonicalColorKey(name, year) {
    if (!name) return "unknown";
    const lower = name.trim().toLowerCase();
    if(lower==="sweden–norway")return "Sweden";
    if(lower==="kingdom of benin")return "Benin Kingdom";
    if(lower==="buganda")return "Buganda";

    if (["empire of alexander","macedonian empire","macedon","macedon and hellenic league","kingdom of kassander"].includes(lower)) return "WE_Macedon";
    // 日本（全時代ローズ紅で一貫）
    if (lower.includes("japan") || lower.includes("tokugawa") || lower === "yamato" || lower === "kamakura" || lower === "ashikaga") {
      return year >= 1868 && year <= 1945 ? "Empire of Japan" : "Japan";
    }

    // ドイツ系（プロイセン・北ドイツ連邦・ドイツ帝国・西ドイツ・ドイツ連邦共和国は灰色／東ドイツのみ共産赤）
    // ※ "prussia" に "russia" が含まれるため、必ず Russia より先に判定する！
    if (lower.includes("germany") || lower.includes("german empire") || lower.includes("german reich") || lower.includes("german federal") || lower.includes("prussia") || lower === "north german confederation") {
      if (lower.includes("democratic republic")) return "German Democratic Republic";
      return "Germany";
    }
    // ロシア帝国・モスクワ大公国（緑） → ソ連（1923〜1991・深紅） → ロシア連邦（緑）
    if ((lower.includes("russia") && !lower.includes("prussia")) || lower.includes("soviet") || lower === "ussr" || lower === "muscovy" || lower.includes("moscow")) {
      return year >= 1923 && year <= 1991 ? "Soviet Union" : "Russia";
    }

    // 中国：清（黄） → 中華民国（黄） → 中華人民共和国（1950〜・朱赤）
    if (lower === "china" || lower.includes("qing") || lower.includes("republic of china") || lower.includes("people's republic of china")) {
      if (year >= 1950) return "PRC";
      if (year >= 1912) return "ROC";
      return "China";
    }

    // イギリス・フランス・アメリカ・イタリア・オーストリア（神聖ローマ含む）・ルーマニアの系譜＆表記ブレを完全統一
    if (lower.includes("united kingdom") || lower.includes("great britain") || lower.includes("british empire") || lower === "england" || lower === "kingdom of england") return "United Kingdom";
    if (lower === "france" || lower.includes("french ") || lower === "kingdom of france") return "France";
    if (lower.includes("united states") || lower === "usa") return "United States";
    if (lower === "italy" || lower.includes("italy/") || lower.includes("kingdom of italy") || lower === "piedmont" || lower.includes("sardinia")) return "Italy";
    if (lower.includes("austria") || lower.includes("holy roman")) return "Austria";
    if (lower === "rumania" || lower === "romania" || lower.includes("romania")) return "Romania";
    if (lower.includes("ottoman") || lower === "turkey" || lower.includes("turkey (")) {
      return year <= 1922 ? "Ottoman Empire" : "Turkey";
    }
    if (lower.includes("persia") || /\biran\b/.test(lower) || lower.includes("qajar") || lower.includes("safavid")) return "Iran";
    if (lower.includes("frank") || lower.includes("caroling") || lower === "neustria" || lower === "austrasia" || lower === "vasconia") return "France";
    if (lower.includes("byzant") || lower.includes("eastern roman")) return "Byzantine Empire";
    if (/\broman\b/.test(lower) && !lower.includes("holy roman") && !lower.includes("romania")) return "Roman Empire";
    if (lower.includes("umayyad") || lower.includes("cordoba") || lower.includes("al-andalus")) return "WE_Umayyad";
    if (lower.includes("abbasid")) return "WE_Abbasid";
    if (lower.includes("seljuk")) return "WE_Seljuk";
    if (lower.includes("bulgar")) return "Bulgaria";
    if (lower.includes("hungar") || lower.includes("magyar")) return "Hungary";
    if (lower.includes("poland") || lower.includes("polish")) return "Poland";
    if (lower.includes("golden horde") || lower.includes("kipchak")) return "Golden Horde";
    if (lower.includes("ilkhan")) return "Ilkhanate";
    if (lower.includes("chagatai")) return "Chagatai Khanate";
    if (lower === "siam" || lower === "thailand") return "Thailand";
    if (lower.includes("ethiopia") || lower.includes("abyssinia")) return "Ethiopia";
    if (lower === "rumania" || lower === "romania") return "Romania";
    if (lower === "north korea" || (lower.includes("korea") && lower.includes("people"))) return "North Korea";
    if (lower === "joseon" || lower === "choson" || lower === "korea" || lower === "korean empire" || lower === "south korea" || lower === "korea, republic of") return "Korea";
    if (lower.includes("spain") || lower.includes("spanish empire") || lower === "castile" || lower === "aragon") return "Spain";
    if (lower.includes("portugal") || lower.includes("portuguese empire")) return "Portugal";
    if (lower.includes("netherlands") || lower.includes("dutch republic")) return "Netherlands";
    if (lower.includes("sweden")) return "Sweden";
    if (lower.includes("brazil")) return "Brazil";
    if (lower.includes("mexico")) return "Mexico";
    if (lower.includes("argentina")) return "Argentina";
    if (/\bchile\b/.test(lower)) return "Chile";
    if (lower.includes("peru")) return "Peru";
    if (lower.includes("colombia")) return "Colombia";
    if (lower.includes("venezuela")) return "Venezuela";
    if (lower.includes("bolivia")) return "Bolivia";
    if (lower.includes("morocco")) return "Morocco";
    if (lower.includes("egypt")) return "Egypt";

    // その他共産圏の年代別赤系切替
    if (lower === "cuba" && year >= 1959) return "Cuba_Communist";
    if (lower === "mongolia" && year >= 1924 && year <= 1991) return "Mongolia_Communist";
    if ((lower === "vietnam" || lower === "vietnam, democratic republic of") && year >= 1954) {
      return "Vietnam_Communist";
    }

    // 2020 (CShapes) <-> 2021+ (Natural Earth) の国名表記ゆれを100%同一キーへ統一
    if (lower.includes("democratic republic of") && lower.includes("congo")) return "DR Congo";
    if (lower === "congo" || lower === "republic of the congo") return "Republic of the Congo";
    if (lower === "czech republic" || lower === "czechia") return "Czechia";
    if (lower.includes("belarus")) return "Belarus";
    if (lower.includes("bosnia")) return "Bosnia and Herzegovina";
    if (lower.includes("burkina faso")) return "Burkina Faso";
    if (lower.includes("cambodia")) return "Cambodia";
    if (lower.includes("cape verde") || lower.includes("cabo verde")) return "Cabo Verde";
    if (lower.includes("ivoire") || lower.includes("ivory coast")) return "Ivory Coast";
    if (lower.includes("kyrgyz")) return "Kyrgyzstan";
    if (lower.includes("macedonia") && year >= 1991) return "North Macedonia";
    if (lower.includes("madagascar")) return "Madagascar";
    if (lower.includes("myanmar") || lower.includes("burma")) return "Myanmar";
    if (lower.includes("serbia")) return "Serbia";
    if (lower.includes("sri lanka") || lower.includes("ceylon")) return "Sri Lanka";
    if (lower.includes("surinam")) return "Suriname";
    if (lower.includes("swaziland") || lower.includes("eswatini")) return "Eswatini";
    if (lower.includes("tanzania")) return "Tanzania";
    if (lower.includes("bahamas")) return "Bahamas";
    if (lower.includes("yemen")) return "Yemen";
    if (lower.includes("zimbabwe") || lower.includes("rhodesia")) return "Zimbabwe";
    if (lower.includes("new caledonia")) return "New Caledonia";
    if (lower.includes("central african")) return "Central African";
    if (lower.includes("dominican republic")) return "Dominican";

    for (const rule of window.YEARLY_NAME_RULES || []) {
      if (rule.match.some((m) => m.toLowerCase() === lower)) {
        return rule.match[0];
      }
    }

    // 一般国も Kingdom of / Empire of / Republic of / (括弧) を剥がして1885以前と1886以降で同一キーにする
    const stripped = name
      .trim()
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/^(Kingdom|Empire|Republic|Grand Duchy|Duchy|Principality|Sultanate|Khanate|Dominion|Emirate) of (the )?/i, "")
      .replace(/ (Empire|Kingdom|Republic|Sultanate|Khanate|Dynasty)$/i, "")
      .trim();

    return stripped || name.trim();
  }

  // 年代補正＋戦時領土拡大＋日本語辞書を統合して名前・説明・帰属を解決
  function resolvePolityInfo(rawName, rawSubject, year) {
    if (hasJapaneseText(rawName)) return {jpName:rawName,displayName:rawName,desc:"",effectiveSubject:canonicalColorKey(rawSubject||rawName,year)};
    // 0. WW1/WW2の戦時領土拡大（ONのとき、本物の国ポリゴンの色と支配国をそのまま塗り替え！）
    if (wartimeEnabled() && window.lookupWartimeRule) {
      const warRule = window.lookupWartimeRule(rawName, year);
      if (warRule) {
        const baseJp = lookupJapanese(rawName);
        const localName = baseJp ? baseJp.jp : rawName;
        return {
          jpName: `${warRule.occupierJp}（${localName}）`,
          displayName: `${warRule.occupierJp}（${localName}）`,
          desc: `${warRule.note}。（元の地域名: ${localName} / ${rawName}）`,
          effectiveSubject: canonicalColorKey(warRule.occupier, year)
        };
      }
    }

    const custom = window.applyCustomOverrides
      ? window.applyCustomOverrides(rawName, rawSubject, year)
      : null;

    const rawEffSubject =
      (custom && custom.overrideSubject) ||
      (/golden horde|ilkhan|chagatai/i.test(rawName) ? rawName : (rawSubject || rawName));
    const effectiveSubject = canonicalColorKey(rawEffSubject, year);

    if (custom) {
      return {
        jpName: custom.jp,
        displayName: custom.jp,
        desc: custom.desc || "",
        effectiveSubject
      };
    }

    const jpInfo = lookupJapanese(rawName) || lookupJapanese(rawSubject);
    return {
      jpName: jpInfo ? jpInfo.jp : "",
      displayName: jpInfo ? jpInfo.jp : rawName,
      desc: jpInfo ? jpInfo.desc : "",
      effectiveSubject
    };
  }

  // 古代の四大文明など、BORDERPRECISION=1でも必ず表示したい著名文明リスト
  const ANCIENT_CIVILIZATION_ALLOW = [
    "sumer", "egypt", "old kingdom", "middle kingdom", "new kingdom",
    "indus", "harappan", "xia", "shang", "zhou", "elam", "akkad",
    "babylon", "assyria", "hittite", "minoan", "mycenaean", "olmec",
    "maya", "teotihuacan", "kush", "nubia", "phoenicia", "carthage",
    "japan", "yamato", "gojoseon", "persia", "media", "greece", "rome"
  ];

  // 英語文字が残っていないか（日本語化完了しているか）チェック
  function hasJapaneseText(str) {
    return /[\u3040-\u30ff\u3400-\u9fff]/.test(String(str || ""));
  }

  // 地図に表示すべき「明確な国家・文明」かどうか判定（BORDERPRECISIONに関係なく、日本語化された国家・文明は全部表示！部族・ゴミ・未翻訳だけ除外）
  function shouldDisplayFeature(p, year) {
    if (p.atlas) return true;
    // 1. ゴミデータ除外（NAME が空、数字だけ、true/false など）
    const rawName = (p.NAME || "").trim();
    if (!rawName || /^\d+$/.test(rawName) || /^(true|false|null|none|undefined)$/i.test(rawName)) {
      return false;
    }
    // BC1000以前の雑な「Wu」（三国志や春秋の呉と紛らわしい元データ）を除外
    if (year < -1000 && rawName.toLowerCase() === "wu") {
      return false;
    }
    // 618年（吐蕃建国）より前の「Tibet / Tibetan」は統一国家成立前のため非表示
    if (year < 618 && (rawName.toLowerCase() === "tibet" || rawName.toLowerCase() === "tibetan" || rawName.toLowerCase() === "tibetan empire")) {
      return false;
    }

    // 独自プロヴィンス（殷・西周・春秋・戦国七雄・秦統一・三国志）を表示する年代は、下の元データ側中国勢力を隠して二重かぶりを完全防止！
    const lowRaw = stripDiacritics(rawName).toLowerCase();
    if (year >= -1600 && year <= -210) {
      if (
        lowRaw.includes("shang") ||
        lowRaw.includes("zhou") ||
        lowRaw === "zhoa" ||
        lowRaw === "sinic" ||
        lowRaw === "wu" ||
        lowRaw === "qin" ||
        lowRaw === "qin empire" ||
        lowRaw === "han" ||
        lowRaw === "han empire" ||
        lowRaw === "western han" ||
        lowRaw === "yue"
      ) {
        return false;
      }
    }
    if (year >= 220 && year <= 270) {
      if (
        lowRaw === "han" ||
        lowRaw === "han empire" ||
        lowRaw === "eastern han" ||
        lowRaw === "jin" ||
        lowRaw === "jin dynasty" ||
        lowRaw === "han zhao"
      ) {
        return false;
      }
    }
    // 独自高精細中世中国（AD320〜1360）を表示する年代は、下の元データ側の中世中国勢力を隠して二重かぶりを完全防止！
    if (year >= 320 && year <= 1360) {
      const medChinaTokens = [
        "jin", "eastern jin", "western jin", "northern wei", "eastern wei", "western wei", "toba wei",
        "northern qi", "northern zhou", "liu song", "southern qi", "liang", "northern liang", "chen",
        "sixteen kingdoms", "former qin", "later qin", "later zhao", "former yan", "later yan", "southern yan", "northern yan", "xia", "western xia", "xi xia", "xixia", "tangut",
        "sui", "tang", "tibet", "tibetan", "tubo", "tufan", "nanzhao", "dali",
        "liao", "khitan", "khitans", "song", "northern song", "southern song",
        "later liang", "later tang", "later jin", "later han", "later zhou",
        "southern tang", "wuyue", "southern han", "northern han", "former shu", "later shu", "min", "chu", "jingnan",
        "yuan", "great yuan", "great khanate", "china"
      ];
      for (const tok of medChinaTokens) {
        if (lowRaw === tok || lowRaw === `${tok} empire` || lowRaw === `${tok} dynasty` || lowRaw === `${tok} kingdom`) {
          return false;
        }
      }
      // 1240〜1360年は独自ポリゴンでモンゴル華北・元朝を描くため、元データのYuan/Mongol重複を除外（西方のイルハン・キプチャク・チャガタイは残す）
      if (year >= 1240 && (lowRaw.includes("yuan") || lowRaw === "mongol empire" || lowRaw === "mongols" || lowRaw === "great khanate" || lowRaw === "khanate of the great khan")) {
        return false;
      }
    }
    // 独自高精細・近世近代中国（1370〜1885：明→明清交代→清最大版図→1886 CShapes完全接続）を表示する年代は、下の元データ重複を100%除外！
    if (year >= 1370 && year <= 1885) {
      if (
        lowRaw === "ming" || lowRaw === "ming empire" || lowRaw === "ming dynasty" || lowRaw === "ming chinese empire" ||
        lowRaw === "qing" || lowRaw === "qing empire" || lowRaw === "qing dynasty" ||
        lowRaw === "manchu" || lowRaw === "manchu empire" || lowRaw === "post-ming warlords" ||
        lowRaw === "china" || lowRaw === "later jin" || lowRaw === "great khanate" ||
        lowRaw === "northern yuan" || lowRaw === "oirat" || lowRaw === "oirats" || lowRaw === "oirat confederation" ||
        lowRaw === "dzungar" || lowRaw === "dzungar khanate" || lowRaw === "zungar" ||
        lowRaw === "khalkha" || lowRaw === "mongolia" || lowRaw === "mongols" ||
        lowRaw === "tungning" || lowRaw === "kingdom of tungning" || lowRaw === "southern ming" ||
        (year >= 1720 && (lowRaw === "tibet" || lowRaw === "tibetan" || lowRaw === "tibetan empire")) ||
        (year >= 1662 && (lowRaw === "taiwan" || lowRaw === "dutch formosa" || lowRaw === "middag kingdom"))
      ) {
        return false;
      }
    }

    // 独自高精細・日本全時代（BC3000〜1885：47都道府県ベース＆1886 CShapes完全接続）を表示するため、下の元データ側日本勢力を除外！
    if (year >= -3000 && year <= 1885) {
      if (
        lowRaw.includes("japan") || lowRaw.includes("yamato") || lowRaw.includes("tokugawa") ||
        lowRaw.includes("kamakura") || lowRaw.includes("ashikaga") || lowRaw.includes("jomon") ||
        lowRaw.includes("yayoi") || lowRaw.includes("ainu") || lowRaw.includes("emishi") ||
        lowRaw.includes("ryukyu") || lowRaw.includes("satsumon") || lowRaw === "ezo"
      ) {
        return false;
      }
    }

    // 案A：インドは元データで南インド空欄の1340〜1520年（4大国補完）と1858〜1885年（英領インド1886接続）のみ独自ポリゴンを表示し、下の重複を除外！
    if (year >= 1340 && year <= 1520 && (lowRaw.includes("delhi") || lowRaw.includes("bahmani") || lowRaw.includes("vijayan") || lowRaw.includes("bengal") || lowRaw.includes("chola") || lowRaw.includes("pandya") || lowRaw === "orissa" || lowRaw === "ahmadnagar" || lowRaw === "bijapur" || lowRaw === "golkonda" || lowRaw === "golconda" || lowRaw === "berar" || lowRaw === "bidar" || lowRaw === "gondwana")) return false;
    if (year >= 1858 && year <= 1885 && (lowRaw.includes("british india") || lowRaw === "british raj" || lowRaw === "india" || lowRaw === "british east india company" || lowRaw.includes("mughal"))) return false;

    // 案A：欧州・北アフリカ・中東は古代〜近世の元データパズルをそのまま活かし、1878〜1885年（1886 CShapes接続）のみ下地重複を除外！
    if (year >= 1878 && year <= 1885) {
      if (
        lowRaw.includes("german") || lowRaw.includes("prussia") ||
        lowRaw === "france" || lowRaw.includes("french republic") ||
        lowRaw.includes("austria") || lowRaw.includes("italy") ||
        lowRaw.includes("ottoman") || lowRaw.includes("turkey") ||
        lowRaw.includes("persia") || lowRaw.includes("iran") || lowRaw.includes("qajar") ||
        lowRaw.includes("egypt") || lowRaw.includes("tunis") || lowRaw.includes("algeria") || lowRaw.includes("morocco") ||
        lowRaw.includes("romania") || lowRaw.includes("rumania") || lowRaw.includes("serbia") || lowRaw.includes("bulgaria") || lowRaw.includes("greece")
      ) {
        return false;
      }
    }

    // 近代以降は原資料の地域を表示
    if (year >= CSHAPES_START_YEAR) {
      return true;
    }

    // 3. 普通名詞（狩猟採集民・遊牧民・〜土器文化など）は除外
    if (isGenericNonProperName(rawName, p.BORDERPRECISION)) {
      return false;
    }

    // 4. 日本語名に変換できた国家・文明・世界史の重要民族はすべて表示！
    //    （未登録のアボリジニ小部族・北米小部族・英語残りだけを除外）
    const resolved = resolvePolityInfo(rawName, (p.SUBJECTO || "").trim(), year);
    if (!hasJapaneseText(resolved.displayName)) {
      return false;
    }
    // ただし一般名詞的な「先住民」「文化圏」「諸部族」「諸民族」「諸王国」等は全時代で除外！
    if (/(先住民|諸部族|諸民族|諸王国|諸氏族|小国家|狩猟採集|遊牧民)/.test(resolved.displayName)) {
      return false;
    }
    return true;
  }

  return {resolvePolityInfo,canonicalColorKey,shouldDisplayFeature};
};
