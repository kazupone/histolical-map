(() => {
  // DOM要素
  const provinceCheckbox = document.getElementById("province-checkbox");
  const wartimeCheckbox = document.getElementById("wartime-checkbox");
  const basemapSelect = document.getElementById("basemap-select");
  const opacitySlider = document.getElementById("opacity-slider");
  const currentYearBadge = document.getElementById("current-year-badge");
  const snapshotChip = document.getElementById("snapshot-chip");
  const polityCountChip = document.getElementById("polity-count-chip");
  const eraNote = document.getElementById("era-note");
  const loadingPill = document.getElementById("loading-pill");
  const loadingText = document.getElementById("loading-text");

  const detailBadge = document.getElementById("detail-badge");
  const detailTitle = document.getElementById("detail-title");
  const detailSub = document.getElementById("detail-sub");
  const detailProps = document.getElementById("detail-props");
  const detailDesc = document.getElementById("detail-desc");
  const detailLinks = document.getElementById("detail-links");

  const eventCount = document.getElementById("event-count");
  const eventList = document.getElementById("event-list");
  const polityListCount = document.getElementById("polity-list-count");
  const politySearch = document.getElementById("polity-search");
  const polityList = document.getElementById("polity-list");

  const yearSlider = document.getElementById("year-slider");
  const snapshotMarkers = document.getElementById("snapshot-markers");
  const btnPrevSnap = document.getElementById("btn-prev-snap");
  const btnNextSnap = document.getElementById("btn-next-snap");
  const btnMinus10 = document.getElementById("btn-minus-10");
  const btnPlus10 = document.getElementById("btn-plus-10");
  const btnMinus1 = document.getElementById("btn-minus-1");
  const btnPlus1 = document.getElementById("btn-plus-1");
  const btnPlay = document.getElementById("btn-play");

  // 定数
  const MIN_YEAR = -3000;
  const MAX_YEAR = 2026;
  const CSHAPES_START_YEAR = 1886;
  const CSHAPES_MAX_YEAR = 2019;

  // 状態
  let currentYear = -3000;
  let loadedSourceKey = null; // "hb:world_bc3000.geojson" or "cs:1910"
  let fillOpacity = Number(opacitySlider.value) / 100;
  let geoJsonLayer = null;
  let puppetLayer = null;
  let provinceLayer = null;
  let showProvinces = provinceCheckbox ? provinceCheckbox.checked : true;
  let showWartime = wartimeCheckbox ? wartimeCheckbox.checked : true;
  const {resolvePolityInfo,canonicalColorKey,shouldDisplayFeature} =
    window.createPolityResolver(()=>showWartime);
  let eventMarkersLayer = L.layerGroup();
  let selectedLayer = null;
  let currentPolities = [];
  let playTimer = null;
  let fetchToken = 0;
  let debounceTimer = null;

  const geoJsonCache = new Map();

  // Leaflet マップ初期化（Canvas高速描画で全世界4,596プロヴィンスもヌルヌル動作！）
  const canvasRenderer = L.canvas({ padding: 0.5 });
  const map = L.map("map", {
    center: [32, 42],
    zoom: 3,
    minZoom: 2,
    maxZoom: 10,
    worldCopyJump: true,
    zoomControl: false,
    preferCanvas: true,
    renderer: canvasRenderer
  });
  L.control.zoom({ position: "bottomright" }).addTo(map);

  // 背景地図2種（現代の国境・文字なし）
  const baseLayers = {
    physical: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 8,
        attribution: "Tiles &copy; Esri | Data: historical-basemaps & CShapes 2.0 (ETH Zurich)"
      }
    ),
    satellite: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 10,
        attribution: "Tiles &copy; Esri | Data: historical-basemaps & CShapes 2.0 (ETH Zurich)"
      }
    )
  };

  let activeBaseLayer = baseLayers.physical.addTo(map);
  eventMarkersLayer.addTo(map);

  // 全世界プロヴィンス（4,596州・省・県）境界レイヤーを初回1回だけ構築（Canvas高速描画）
  function initWorldProvincesLayer() {
    if (!Array.isArray(window.WORLD_PROVINCES)) return;
    provinceLayer = L.geoJSON(
      { type: "FeatureCollection", features: window.WORLD_PROVINCES },
      {
        renderer: canvasRenderer,
        interactive: false,
        style: () => getProvinceLineStyle()
      }
    );
    if (showProvinces) {
      provinceLayer.addTo(map);
    }
  }

  function getProvinceLineStyle() {
    const z = map.getZoom();
    // ズームするほど県境・州境がクッキリ見える（Paradox戦略ゲーム風）
    const opacity = z <= 2 ? 0.14 : z <= 4 ? 0.24 : 0.42;
    const weight = z <= 3 ? 0.45 : z <= 5 ? 0.7 : 0.95;
    return {
      fill: false,
      color: `rgba(255, 255, 255, ${opacity})`,
      weight
    };
  }

  map.on("zoomend", () => {
    if (provinceLayer && showProvinces) {
      provinceLayer.setStyle(() => getProvinceLineStyle());
    }
  });

  // 年号フォーマット
  function formatYear(y) {
    if (y < 0) return `紀元前 ${Math.abs(y)}年`;
    if (y === 0) return `紀元 1年`;
    return `西暦 ${y}年`;
  }

  // 高コントラスト14色パレット（一般国・部族のグラフ彩色用）
  const MAP_PALETTE = [
    "#2563eb", // ロイヤルブルー
    "#eab308", // ゴールド黄
    "#16a34a", // エメラルド緑
    "#9333ea", // パープル
    "#f97316", // オレンジ
    "#0891b2", // ターコイズ
    "#db2777", // ローズピンク
    "#65a30d", // ライムグリーン
    "#64748b", // 鉄灰
    "#d97706", // アンバー
    "#0d9488", // ティール
    "#4f46e5", // インディゴ
    "#c026d3", // マゼンタ
    "#0284c7"  // スカイブルー
  ];

  // 主要国・共産圏・軍閥の「不変（固定）カラー」
  // ※政権・イデオロギーが変わらない限り、隣国と接しても絶対に色を変えない！
  // ※共産圏は赤系で統一し、日本（ローズ紅）・ソ連（深紅）・中国共産党/中華人民共和国（朱赤）は赤のトーン違いで識別
  const FIXED_COLORS = {
    // 日本（ローズ寄りの紅：ソ連の深紅や中国共産党の朱赤と隣り合っても見分けやすい）
    "Empire of Japan": "#e11d48",
    "Japan": "#e11d48",

    // ロシア帝国（緑） → ソ連（深紅） → ロシア連邦（緑）
    "Russia": "#15803d",
    "Soviet Union": "#991b1b",

    // 清（黄色系統） → 中華民国（黄） → 中華人民共和国 / 中国共産党（朱赤）
    "China": "#eab308",
    "ROC": "#facc15",
    "PRC": "#ef4444",
    "CCP_China": "#ef4444",

    // その他共産圏（赤〜ワイン〜コーラル系のトーン違いで固定）
    "German Democratic Republic": "#be123c",
    "Korea, People's Republic of": "#dc2626",
    "North Korea": "#dc2626",
    "Vietnam, Democratic Republic of": "#f43f5e",
    "Vietnam_Communist": "#f43f5e",
    "Cuba_Communist": "#b91c1c",
    "Mongolia_Communist": "#c2410c",

    // 主要列強・歴史的大国（HoI4/Vic3＆2020年基準の一貫した象徴カラー）
    "Germany": "#52606d",       // ドイツ・プロイセン・北ドイツ連邦（灰色系統）
    "Austria": "#8b5cf6",       // オーストリア・神聖ローマ帝国・オーストリア＝ハンガリー（紫系統）
    "Austria-Hungary": "#8b5cf6",
    "United Kingdom": "#ec4899",// イギリス・大英帝国（赤〜ローズピンク系統）
    "British Empire": "#ec4899",
    "France": "#2563eb",        // フランス・フランク王国（青系統）
    "United States of America": "#0284c7",
    "United States": "#0284c7", // アメリカ（青系統）
    "Italy": "#65a30d",         // イタリア・サルデーニャ（緑系統）
    "Spain": "#f59e0b",
    "Portugal": "#10b981",
    "Netherlands": "#f97316",
    "Belgium": "#a855f7",
    "Switzerland": "#f43f5e",
    "Sweden": "#0ea5e9",
    "Norway": "#6366f1",
    "Denmark": "#e879f9",
    "Poland": "#fb7185",        // ポーランド（赤系統）
    "Greece": "#38bdf8",
    "Romania": "#facc15",
    "Bulgaria": "#84cc16",
    "Serbia": "#a855f7",
    "Ottoman Empire": "#16a34a",
    "Turkey": "#0d9488",
    "Iran": "#14b8a6",
    "Afghanistan": "#78716c",
    "Thailand": "#c084fc",
    "India": "#fb923c",         // インド（オレンジ系統）
    "Korea": "#3b82f6",
    "Ethiopia": "#22c55e",
    "Morocco": "#dc2626",
    "Egypt": "#ca8a04",
    "Brazil": "#22c55e",
    "Mexico": "#16a34a",
    "Argentina": "#38bdf8",
    "Chile": "#ef4444",
    "Peru": "#f97316",
    "Colombia": "#eab308",
    "Venezuela": "#a855f7",
    "Bolivia": "#84cc16",
    "Paraguay": "#06b6d4",
    "Uruguay": "#60a5fa",
    "Congo Free State": "#008c95",
    "Benin Kingdom": "#7e22ce",
    "Sokoto Caliphate": "#b45309",
    "Damagaram": "#0e7490",
    "Canada": "#f472b6",
    "Australia": "#fb7185",
    "Roman Empire": "#be123c",  // ローマ帝国・共和政ローマ（赤系統）
    "Carthage": "#007c83",
    "Byzantine Empire": "#7e22ce",
    "Mongol Empire": "#4338ca",

    // 2020年世界地図基準で固定化した全現代国カラー（2020→2021および全時代で色ブレを完全防止）
    "Albania": "#65a30d", "Algeria": "#d97706", "Angola": "#4f46e5", "Armenia": "#0284c7",
    "Azerbaijan": "#65a30d", "Bahamas": "#9333ea", "Bahrain": "#d97706", "Bangladesh": "#d97706",
    "Barbados": "#0d9488", "Belarus": "#0891b2", "Belize": "#eab308", "Benin": "#0d9488",
    "Bhutan": "#16a34a", "Bosnia and Herzegovina": "#9333ea", "Botswana": "#65a30d", "Brunei": "#d97706",
    "Burkina Faso": "#9333ea", "Burundi": "#65a30d", "Cabo Verde": "#9333ea", "Cambodia": "#64748b",
    "Cameroon": "#9333ea", "Central African": "#eab308", "Chad": "#2563eb", "Comoros": "#0284c7",
    "Costa Rica": "#0284c7", "Croatia": "#64748b", "Cyprus": "#64748b", "Czechia": "#0891b2",
    "DR Congo": "#16a34a", "Djibouti": "#65a30d", "Dominican": "#2563eb", "East Timor": "#c026d3",
    "Ecuador": "#4f46e5", "El Salvador": "#0891b2", "Equatorial Guinea": "#0d9488", "Eritrea": "#db2777",
    "Estonia": "#eab308", "Eswatini": "#db2777", "Fiji": "#0d9488", "Finland": "#2563eb",
    "Gabon": "#65a30d", "Gambia": "#f97316", "Georgia": "#64748b", "Ghana": "#f97316",
    "Guadeloupe": "#4f46e5", "Guatemala": "#4f46e5", "Guinea": "#eab308", "Guinea-Bissau": "#0891b2",
    "Guyana": "#65a30d", "Haiti": "#65a30d", "Honduras": "#db2777", "Hungary": "#9333ea",
    "Iceland": "#f97316", "Indonesia": "#0d9488", "Iraq": "#0284c7", "Ireland": "#0284c7",
    "Israel": "#0891b2", "Ivory Coast": "#d97706", "Jamaica": "#f97316", "Jordan": "#c026d3",
    "Kazakhstan": "#2563eb", "Kenya": "#0891b2", "Kosovo": "#0284c7", "Kuwait": "#2563eb",
    "Kyrgyzstan": "#c026d3", "Laos": "#0284c7", "Latvia": "#0284c7", "Lebanon": "#db2777",
    "Lesotho": "#16a34a", "Liberia": "#c026d3", "Libya": "#eab308", "Lithuania": "#4f46e5",
    "Luxembourg": "#64748b", "Madagascar": "#c026d3", "Malawi": "#0284c7", "Malaysia": "#eab308",
    "Maldives": "#0284c7", "Mali": "#65a30d", "Malta": "#4f46e5", "Martinique": "#0891b2",
    "Mauritania": "#64748b", "Mauritius": "#eab308", "Moldova": "#db2777", "Mongolia": "#9333ea",
    "Montenegro": "#db2777", "Mozambique": "#0891b2", "Myanmar": "#4f46e5", "Namibia": "#eab308",
    "Nepal": "#64748b", "New Caledonia": "#64748b", "New Zealand": "#65a30d", "Nicaragua": "#65a30d",
    "Niger": "#4f46e5", "Nigeria": "#0891b2", "North Macedonia": "#0d9488", "Oman": "#eab308",
    "Pakistan": "#65a30d", "Panama": "#0d9488", "Papua New Guinea": "#db2777", "Philippines": "#0284c7",
    "Puerto Rico": "#64748b", "Qatar": "#9333ea", "Republic of the Congo": "#64748b", "Reunion": "#2563eb",
    "Rwanda": "#0891b2", "Saudi Arabia": "#64748b", "Senegal": "#9333ea", "Sierra Leone": "#9333ea",
    "Singapore": "#4f46e5", "Slovakia": "#db2777", "Slovenia": "#4f46e5", "Solomon Islands": "#0284c7",
    "Somalia": "#2563eb", "South Africa": "#0284c7", "South Sudan": "#f97316", "Sri Lanka": "#eab308",
    "Sudan": "#4f46e5", "Suriname": "#0d9488", "Syria": "#f97316", "Taiwan": "#db2777",
    "Tajikistan": "#64748b", "Tanzania": "#db2777", "Togo": "#0891b2", "Trinidad and Tobago": "#2563eb",
    "Tunisia": "#0284c7", "Turkmenistan": "#eab308", "Uganda": "#c026d3", "Ukraine": "#eab308",
    "United Arab Emirates": "#0891b2", "Uzbekistan": "#9333ea", "Yemen": "#f97316",
    "Zambia": "#f97316", "Zimbabwe": "#d97706",

    // 中国軍閥・チベット（中華民国・共産党・日本と被らない固定色）
    "Tibet_Faction": "#9333ea",
    "Xinjiang_Clique": "#0d9488",
    "Xibei_San_Ma": "#f97316",
    "Guangxi_Clique": "#0891b2",
    "Yunnan_Clique": "#65a30d",
    "Shanxi_Clique": "#4f46e5",

    // 戦国七雄＆三国志の象徴カラー
    "Warring_Qin": "#334155",  // 秦（玄・黒鉄）
    "Warring_Chu": "#dc2626",  // 楚（深紅）
    "Warring_Qi": "#0284c7",   // 斉（青）
    "Warring_Yan": "#15803d",  // 燕（緑）
    "Warring_Zhao": "#9333ea", // 趙（紫）
    "Warring_Wei": "#eab308",  // 魏（黄）
    "Warring_Han": "#db2777",  // 韓（ピンク）
    "TK_Wei": "#2563eb",       // 三国志・魏（青）
    "TK_Wu": "#ea580c",        // 三国志・呉（赤橙）
    "TK_Shu": "#16a34a",       // 三国志・蜀漢（緑）
    "TK_Jin": "#7c3aed",       // 西晋（紫）
    // 中世中国（南北朝・隋・唐・五代十国・宋遼西夏金・元）
    "Med_North": "#2563eb",     // 北朝・五代（鮮やか青）
    "Med_EastNorth": "#0891b2", // 東魏・北斉（シアン）
    "Med_South": "#16a34a",     // 東晋・南朝（エメラルド緑）
    "Med_Sui": "#ca8a04",       // 隋（黄金）
    "Med_Tang": "#dc2626",      // 唐（朱紅）
    "Med_Liao": "#7c3aed",      // 遼（契丹・紫）
    "Med_Song": "#0284c7",      // 宋・南唐（青磁ブルー）
    "Med_Xia": "#d97706",       // 西夏（琥珀オレンジ）
    "Med_Jin": "#b45309",       // 金王朝（ブロンズ金）
    "Med_Dali": "#65a30d",      // 南詔・大理（オリーブ緑）
    "Ming": "#c2410c",          // 明帝国（朱色・煉瓦紅）
    // 欧州・北アフリカ・中東（古代〜中世）
    "WE_Macedon": "#4f46e5",    // マケドニア・アレクサンドロス帝国（ロイヤル青紫）
    "WE_Seleucid": "#0d9488",   // セレウコス朝（ティール）
    "WE_Umayyad": "#15803d",    // ウマイヤ朝・後ウマイヤ朝（イスラーム緑）
    "WE_Abbasid": "#0f766e",    // アッバース朝（深緑ティール）
    "WE_Seljuk": "#0284c7",     // セルジューク朝（セルジューク・ブルー）
    // 日本史の周辺独自勢力（日本＝ローズ紅 #e11d48 と明確に区別）
    "JP_Ainu": "#0d9488",       // 続縄文・擦文・アイヌモシリ（北方ティール）
    "JP_Emishi": "#2563eb",     // 蝦夷（東北ブルー）
    "JP_Hayato": "#d97706",     // 隼人（南九州アンバー）
    "JP_Ryukyu": "#9333ea",     // 琉球王国（ロイヤル紫）
    "JP_Jomon": "#84a98c",      // 縄文文化圏（落ち着いたアースグリーン・国家成立前）
    "JP_Yayoi": "#f472b6",      // 弥生文化圏・倭国（淡い桜ピンク・小国分立期）
    // インド史（古代〜近世）
    "IND_Ancient": "#d97706",   // インダス文明（テラコッタ・アンバー）
    "IND_Maurya": "#ea580c",    // マガダ・マウリヤ朝（サフランオレンジ）
    "IND_Kushan": "#ca8a04",    // クシャーナ朝（シルクロード金）
    "IND_Gupta": "#f59e0b",     // グプタ朝・ヴァルダナ朝（黄金）
    "IND_South": "#db2777",     // サータヴァーハナ・ヴァーカータカ・ヴィジャヤナガル（マゼンタ）
    "IND_Chola": "#0284c7",     // チョーラ朝（海洋ブルー）
    "IND_Delhi": "#15803d",     // デリー・スルタン朝（イスラーム深緑）
    "IND_Bengal": "#0d9488",    // ベンガル・スルタン朝（ティール）
    "IND_Bahmani": "#7c3aed",   // バフマニー朝（ロイヤル紫）
    "IND_Mughal": "#047857",    // ムガル帝国（エメラルド緑）
    "IND_Maratha": "#f97316"    // マラーター同盟（鮮やかなサフラン）
  };

  // 現在の年のグラフ彩色結果（colorKey -> hex color）
  let currentColorMap = new Map();

  function hashPaletteIndex(str) {
    let hash = 0;
    const s = String(str || "unknown");
    for (let i = 0; i < s.length; i++) {
      hash = s.charCodeAt(i) + ((hash << 5) - hash);
      hash |= 0;
    }
    return Math.abs(hash) % MAP_PALETTE.length;
  }

  function getAssignedColor(colorKey) {
    if (FIXED_COLORS[colorKey]) return FIXED_COLORS[colorKey];
    if (currentColorMap.has(colorKey)) return currentColorMap.get(colorKey);
    return MAP_PALETTE[hashPaletteIndex(colorKey)];
  }

  // GeoJSON geometry から外接矩形 [minX, minY, maxX, maxY] を高速算出
  function computeGeomBBox(geom) {
    if (!geom || !geom.coordinates) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const visit = (coords) => {
      if (typeof coords[0] === "number") {
        const x = coords[0], y = coords[1];
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      } else {
        for (let i = 0; i < coords.length; i++) visit(coords[i]);
      }
    };
    visit(geom.coordinates);
    return minX === Infinity ? null : [minX, minY, maxX, maxY];
  }

  function bboxTouches(a, b, pad = 0.25) {
    return !(a[2] + pad < b[0] || b[2] + pad < a[0] || a[3] + pad < b[1] || b[3] + pad < a[1]);
  }

  // 優先度付きグラフ彩色（優先度1：傀儡・占領地は宗主国と同一keyで同色 / 優先度2：隣接勢力は必ず別色）
  function buildGraphColorMap(baseFeatures, puppetFeatures, year) {
    const keyBBoxes = new Map(); // colorKey -> [bbox, ...]

    const addFeatureBBox = (key, geom) => {
      if (!key) return;
      const bb = computeGeomBBox(geom);
      if (!bb) return;
      if (!keyBBoxes.has(key)) keyBBoxes.set(key, []);
      keyBBoxes.get(key).push(bb);
    };

    for (const f of baseFeatures || []) {
      const p = f.properties || {};
      const rawName = (p.NAME || p.SUBJECTO || p.PARTOF || "").trim();
      if (!rawName) continue;
      const resolved = resolvePolityInfo(rawName, (p.SUBJECTO || "").trim(), year);
      const colorKey = resolved.effectiveSubject || canonicalColorKey(rawName, year);
      addFeatureBBox(colorKey, f.geometry);
    }

    for (const pf of puppetFeatures || []) {
      const p = pf.properties || {};
      const colorKey = canonicalColorKey(p.patron, year);
      addFeatureBBox(colorKey, pf.geometry);
    }

    const keys = Array.from(keyBBoxes.keys());
    const adj = new Map();
    keys.forEach((k) => adj.set(k, new Set()));

    // 隣接グラフ構築（バウンディングボックス接触判定）
    for (let i = 0; i < keys.length; i++) {
      const k1 = keys[i];
      const boxes1 = keyBBoxes.get(k1);
      for (let j = i + 1; j < keys.length; j++) {
        const k2 = keys[j];
        const boxes2 = keyBBoxes.get(k2);
        let touches = false;
        for (let a = 0; a < boxes1.length && !touches; a++) {
          for (let b = 0; b < boxes2.length; b++) {
            if (bboxTouches(boxes1[a], boxes2[b])) {
              touches = true;
              break;
            }
          }
        }
        if (touches) {
          adj.get(k1).add(k2);
          adj.get(k2).add(k1);
        }
      }
    }

    // 1. まず固定カラー（主要国・共産圏・軍閥）を絶対に動かさず確定！
    const result = new Map();
    for (const k of keys) {
      if (FIXED_COLORS[k]) {
        result.set(k, FIXED_COLORS[k]);
      }
    }

    // 2. 固定カラー以外の一般国・部族だけ、隣接国と被らないようにグラフ彩色
    const flexKeys = keys.filter((k) => !FIXED_COLORS[k]);
    flexKeys.sort((a, b) => adj.get(b).size - adj.get(a).size);

    for (const k of flexKeys) {
      const usedColors = new Set();
      for (const nb of adj.get(k)) {
        if (result.has(nb)) usedColors.add(result.get(nb));
      }

      const startIdx = hashPaletteIndex(k);
      let chosenColor = MAP_PALETTE[startIdx];
      for (let offset = 0; offset < MAP_PALETTE.length; offset++) {
        const cand = MAP_PALETTE[(startIdx + offset) % MAP_PALETTE.length];
        if (!usedColors.has(cand)) {
          chosenColor = cand;
          break;
        }
      }
      result.set(k, chosenColor);
    }

    currentColorMap = result;
  }

  // 古代〜1885年の最も近いスナップショット（historical-basemaps）
  const preModernSnapshots = window.MAP_SNAPSHOTS.filter((s) => s.year < CSHAPES_START_YEAR);

  function findNearestPreModernSnapshot(year) {
    return HistoryMap.snapshot(year,preModernSnapshots);
  }

  // スライダーの正確な位置（%）に合わせて500年等間隔で目盛りを配置
  function initSnapshotButtons() {
    snapshotMarkers.innerHTML = "";
    const ticks = [
      { year: -3000, label: "BC3000" },
      { year: -2500, label: "BC2500" },
      { year: -2000, label: "BC2000" },
      { year: -1500, label: "BC1500" },
      { year: -1000, label: "BC1000" },
      { year: -500,  label: "BC500" },
      { year: 0,     label: "AD1" },
      { year: 500,   label: "AD500" },
      { year: 1000,  label: "AD1000" },
      { year: 1500,  label: "1500" },
      { year: 2026,  label: "2026" }
    ];
    ticks.forEach((t, idx) => {
      const pct = ((t.year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "snap-btn";
      if (idx === 0) btn.classList.add("edge-left");
      if (idx === ticks.length - 1) btn.classList.add("edge-right");
      btn.style.left = `${pct}%`;
      btn.textContent = t.label;
      btn.dataset.year = String(t.year);
      btn.addEventListener("click", () => {
        stopPlayback();
        setYear(t.year, true);
      });
      snapshotMarkers.appendChild(btn);
    });
  }

  function buildCShapesGeoJson(year) {
    return HistoryMap.modern(year,window.CSHAPES_FEATURES,showWartime);
  }

  // historical-basemaps GeoJSON をミラーフォールバック付きで取得
  async function fetchHistoricalBasemap(file) {
    if (geoJsonCache.has(file)) return geoJsonCache.get(file);
    let lastErr = null;
    for (const base of window.GEOJSON_MIRRORS) {
      try {
        const res = await fetch(base + file);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        geoJsonCache.set(file, json);
        return json;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("地図データの取得に失敗しました");
  }

  // ポリゴンスタイル（同じ国・支配勢力に属する全ポリゴンで色・不透明度・枠線を100%統一）
  let currentGroupMaxPrecision = new Map();
  let currentDisplayNameColorKey = new Map();

  // 国家ではなく「民族・文化圏」かどうかを名前ベースで厳密判定（BORDERPRECISION=1の国家を薄くしない！）
  let mode = "state";
  const themeNote = document.getElementById("theme-note");
  const modes = {state:"国家・王朝", people:"民族・文化圏", faith:"宗教・聖地"};
  function resetDetails(){
    detailBadge.textContent=modes[mode];
    detailTitle.textContent="地図か検索結果から選択";
    detailSub.textContent=formatYear(currentYear);
    detailDesc.textContent=mode==="state"?"国や王朝を選ぶと詳しい情報を表示します。":themeNote.textContent;
    detailProps.replaceChildren();
    detailLinks.replaceChildren();
  }
  document.querySelectorAll(".theme-switch button").forEach(button=>{
    button.addEventListener("click",()=>{
      if(button.dataset.mode===mode)return;
      mode=button.dataset.mode;
      document.body.classList.toggle("thematic",mode!=="state");
      document.querySelectorAll(".theme-switch button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      politySearch.placeholder=modes[mode]+"を検索、または年号を入力";
      document.querySelector(".gmap-dropdown-header span").textContent=modes[mode]+"一覧";
      politySearch.value="";
      searchDropdownEl.classList.add("hidden");
      sidePanelEl.classList.add("hidden");
      themeNote.hidden=mode==="state";
      themeNote.replaceChildren();
      for(const layer of [geoJsonLayer,puppetLayer])if(layer)map.removeLayer(layer);
      geoJsonLayer=puppetLayer=selectedLayer=null;
      cityLayer.clearLayers();
      currentPolities=[];
      renderPolityList();
      loadedSourceKey=null;
      resetDetails();
      setYear(currentYear,true);
    });
  });

  function historicalGroups(data,base){
    const groups=[];
    for(const f of data.features){
      const p=f.properties;
      if(!shouldDisplayFeature(p,currentYear))continue;
      const raw=p.NAME||"";
      const {displayName:name,desc}=resolvePolityInfo(raw,p.SUBJECTO||"",currentYear);
      if(AtlasThemes.community(name))groups.push({geometry:f.geometry,name,raw,desc:p.desc||desc,tag:"文化・居住域"});
    }
    // Restore named peoples filtered out by the political map, without borrowing its territorial edits.
    const covered=new Set(groups.map(g=>g.raw));
    for(const f of base.features){
      const p=f.properties,raw=p.NAME;
      if(!raw||covered.has(raw)||!f.geometry)continue;
      const resolved=resolvePolityInfo(raw,p.SUBJECTO||"",currentYear);
      const name=AtlasThemes.historicName(raw,resolved.displayName);
      if(name)groups.push({geometry:f.geometry,name,raw,tag:"文化・居住域",url:"https://github.com/aourednik/historical-basemaps"});
    }
    for(const f of HistoryMap.overlays(currentYear,true,window.PUPPET_STATES)){
      const p=f.properties;
      if(AtlasThemes.community(p.name,p.kind))groups.push({geometry:f.geometry,name:p.name,raw:p.en,desc:p.desc,tag:"文化・居住域"});
    }
    return groups;
  }
  function themeStyle(f){
    const r=f.properties,point=f.geometry.type==="Point";
    return {fillColor:r.color,weight:point?2:1,color:point?"#fff":"#fff9",
      dashArray:mode==="people"&&!point?"4 3":null,
      fillOpacity:point?Math.min(1,fillOpacity+.36):mode==="people"?fillOpacity*(r.wide ? .45 : .72):fillOpacity};
  }
  function renderTheme(extra=[]){
    if(geoJsonLayer)map.removeLayer(geoJsonLayer);
    selectedLayer=null;
    const rows=[...extra,...AtlasThemes.records(mode,currentYear)];
    const people=mode==="people", stats=!people&&currentYear>=2010;
    snapshotChip.textContent=people?(currentYear>=1946?"GeoEPR "+Math.min(currentYear,2021):"文化・居住域"):
      stats?"Pew "+(currentYear>=2020?2020:2010):"宗教関連地";
    eraNote.textContent=people?"居住域・関連地点の例":stats?"人口割合の上位2区分":"聖地・祭祀遺跡の例";
    eraNote.title=eraNote.textContent;
    themeNote.textContent=people?(currentYear>=1946?"集団の分布例（言語・宗教も含む）":"民族・文化圏の例")+"｜点は関連地。空白は未収録。":
      stats?"色は最多の区分。選択で上位2区分を表示。":"点は聖地・遺跡の例。信徒の分布は未収録。";
    if(people&&currentYear>1900&&currentYear<1946)themeNote.textContent="この年代は関連地点のみ。居住域は未収録。";
    else if(people&&currentYear>=1880&&currentYear<=1900)themeNote.textContent="居住域は近い時期の推定。点は関連地。";
    if(!people){
      themeNote.append(document.createElement("br"));
      for(const [label,color] of new Map(rows.map(r=>[r.tag,r.color]))){
        const item=document.createElement("span"),dot=document.createElement("i");
        dot.style.background=color;
        item.append(dot,label);
        themeNote.append(item);
      }
    }
    resetDetails();
    const list=new Map();
    rows.sort((a,b)=>Number(a.geometry.type==="Point")-Number(b.geometry.type==="Point")||Number(!!b.wide)-Number(!!a.wide));
    const features=rows.map(r=>{
      r.color ||= MAP_PALETTE[hashPaletteIndex(r.raw||r.name)];
      return {type:"Feature",geometry:r.geometry,properties:r};
    });
    geoJsonLayer=L.geoJSON(features,{
      style:themeStyle,
      pointToLayer:(_,ll)=>L.circleMarker(ll,{radius:8}),
      onEachFeature:(f,layer)=>{
        const r=f.properties,key=r.name+" / "+r.tag;
        if(!list.has(key))list.set(key,{key,displayName:r.name,rawName:r.raw||r.name,partOf:r.tag,
          color:r.color,layers:[],theme:r});
        const item=list.get(key);
        item.layers.push(layer);
        if(!isTouchOnly)layer.bindTooltip(key,{sticky:true,className:"polity-tooltip"});
        layer.on("click",e=>selectPolity(item,layer,false,e.latlng));
      }
    }).addTo(map);
    currentPolities=[...list.values()].sort((a,b)=>a.displayName.localeCompare(b.displayName,"ja"));
    polityCountChip.textContent=currentPolities.length+"件";
    renderPolityList();
  }
  function themeDetails(item,layer,location){
    const r=item.theme;
    detailBadge.textContent=modes[mode]+" ｜ "+r.tag;
    detailTitle.textContent=item.displayName;
    detailSub.textContent=[formatYear(currentYear),r.raw].filter(Boolean).join(" ・ ");
    detailProps.replaceChildren();
    detailDesc.textContent=r.desc||"文化・居住域の概略。範囲には推定を含みます。";
    detailLinks.replaceChildren();
    if(r.url){
      const link=document.createElement("a");
      link.href=r.url;
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.className="wiki-link";
      link.textContent="出典を開く";
      detailLinks.append(link);
    }
    const ll=layer.getLatLng?.()||location;
    if(ll)for(const other of currentPolities){
      if(other===item)continue;
      const match=other.layers.find(l=>(!l.getBounds||l.getBounds().contains(ll))&&AtlasThemes.contains(l.feature.geometry,ll));
      if(!match)continue;
      const btn=document.createElement("button");
      btn.className="wiki-link";
      btn.textContent="同じ地点 ｜ "+other.key;
      btn.onclick=()=>selectPolity(other,match,false,ll);
      detailLinks.append(btn);
    }
    sidePanelEl.classList.remove("hidden");
    searchDropdownEl.classList.add("hidden");
  }

  function getFeatureStyle(feature) {
    const p = feature.properties || {};
    const rawName = (p.NAME || p.SUBJECTO || p.PARTOF || "").trim();
    if (!rawName) {
      return {
        fillColor: "#64748b",
        fillOpacity: Math.max(0.10, fillOpacity * 0.28),
        color: "rgba(203, 213, 225, 0.35)",
        weight: 0.8,
        dashArray: "3 4"
      };
    }

    const resolved = resolvePolityInfo(rawName, (p.SUBJECTO || "").trim(), currentYear);
    const colorKey = currentDisplayNameColorKey.get(resolved.displayName) || resolved.effectiveSubject || rawName;


    return {
      fillColor: getAssignedColor(colorKey),
      fillOpacity: fillOpacity,
      color: "rgba(255, 245, 215, 0.72)",
      weight: 1.3,
      dashArray: null
    };
  }

  // アクティブな傀儡・軍閥・戦線フィーチャー一覧を取得
  function getActivePuppetFeatures(year) {
    return HistoryMap.overlays(regionalYear(year),showWartime,window.PUPPET_STATES);
  }

  // ポリゴン描画
  // 都市の帰属のみ史料で判明した場合、周辺の国境を作らず地点として重ねる。
  const cityLayer=L.layerGroup().addTo(map);
  function drawCityExceptions(y) {
    cityLayer.clearLayers();
    const cities=[
      [1200,1599,-8.96,39.51,"キルワ・キシワニ","インド洋交易の港市。周辺の国境は推定。"],
      [1100,1269,12.03,39.05,"ロハ（ラリベラ）・ザグウェ朝","岩窟教会群で知られる王朝の中心地。"],
      [1195,1257,33.31,44.37,"バグダード・アッバース朝","1258年の陥落前。周辺の塗りは近接年代の概略。"],
      [1360,1452,41.015,28.96,"コンスタンティノープル・東ローマ帝国","1453年に陥落。市壁内の帰属を示す。"],
      [1945,1949,52.52,13.4,"ベルリン・四か国分割占領","市内は米英仏ソの管理地区。"],
      [1944,1944,52.23,21.01,"ワルシャワ・ドイツ占領下","ワルシャワ蜂起の最中。"],
      [1937,1937,32.06,118.8,"南京・中華民国","日本軍による占領は12月。"]
    ];
    for(const [from,to,lat,lng,name,note] of cities) if(y>=from && y<=to){
      L.circleMarker([lat,lng],{radius:6,color:"#231c10",weight:2,fillColor:"#ffd156",fillOpacity:1})
        .bindTooltip(name).bindPopup("<strong>"+name+"</strong><br>"+note).addTo(cityLayer);
    }
  }
  function renderGeoJson(geojson) {
    if (geoJsonLayer) {
      map.removeLayer(geoJsonLayer);
      geoJsonLayer = null;
    }
    selectedLayer = null;

    const filteredFeatures = (geojson.features || []).filter((f) =>
      shouldDisplayFeature(f.properties || {}, regionalYear(currentYear)) &&
      !AtlasThemes.community(resolvePolityInfo(f.properties.NAME||"",f.properties.SUBJECTO||"",currentYear).displayName)
    );
    const filteredGeoJson = { type: "FeatureCollection", features: filteredFeatures };

    const activePuppetFeatures = getActivePuppetFeatures(currentYear).filter(({properties:p})=>!AtlasThemes.community(p.name,p.kind));
    // 同じ国・支配勢力に属する全ポリゴンで最大BORDERPRECISIONを共有（片側だけ薄く点線になる問題を完全防止）
    currentGroupMaxPrecision = new Map();
    // 同じ日本語名になった同一国同士は同じcolorKeyに統一（同名異色・二重表示を全時代で構造的に防止！）
    const displayNameColorKey = new Map();
    for (const f of filteredFeatures) {
      const fp = f.properties || {};
      const rName = (fp.NAME || fp.SUBJECTO || fp.PARTOF || "").trim();
      if (!rName) continue;
      const res = resolvePolityInfo(rName, (fp.SUBJECTO || "").trim(), currentYear);
      const cKey = res.effectiveSubject || rName;
      if (!displayNameColorKey.has(res.displayName)) {
        displayNameColorKey.set(res.displayName, cKey);
      }
      const unifiedKey = displayNameColorKey.get(res.displayName);
      const prec = Number(fp.BORDERPRECISION || 1);
      if (prec > (currentGroupMaxPrecision.get(unifiedKey) || 0)) {
        currentGroupMaxPrecision.set(unifiedKey, prec);
      }
    }
    currentDisplayNameColorKey = displayNameColorKey;

    // 描画前にグラフ彩色を実行（優先度1: 傀儡は宗主国と同色 / 優先度2: 隣接国は別色）
    buildGraphColorMap(filteredFeatures, activePuppetFeatures, currentYear);

    const polityMap = new Map();
    const subjectLayersMap = new Map(); // colorKey -> [layer, ...] （同国の分割ポリゴン・従属地域を一斉ハイライト！）

    geoJsonLayer = L.geoJSON(filteredGeoJson, {
      style: (feature) => getFeatureStyle(feature),
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        const rawName = (p.NAME || "").trim();

        const rawSubject = (p.SUBJECTO || "").trim();
        const partOf = (p.PARTOF || "").trim();
        const capital = (p.CAP || "").trim();
        const precision = Number(p.BORDERPRECISION || 2);
        const resolved = resolvePolityInfo(rawName, rawSubject, currentYear);
        const displayName = resolved.displayName;
        const subject = resolved.effectiveSubject;
        const colorKey = currentDisplayNameColorKey.get(displayName) || subject || rawName;
        const color = getAssignedColor(colorKey);

        // 上位支配国の日本語名
        let subjectJp = "";
        if (!p.atlas && subject && subject !== "WE_Macedon" && subject !== rawName) {
          const sInfo = resolvePolityInfo(subject, subject, currentYear);
          subjectJp = sInfo.displayName;
        }

        const subLine = resolved.jpName && resolved.jpName !== rawName
          ? `<span class="tooltip-sub">${rawName}</span>`
          : "";
        const subjText = subjectJp && subjectJp !== displayName ? ` / 支配: ${subjectJp}` : "";
        if (!isTouchOnly) {
          layer.bindTooltip(
            `${displayName}${subLine}<span class="tooltip-sub">国家・政権${subjText}</span>`,
            { sticky: true, className: "polity-tooltip" }
          );
        }

        // 同じ日本語名になった同一国は1つに完全統合（二重表示を根絶！）
        const key = displayName;
        if (!polityMap.has(key)) {
          polityMap.set(key, {
            key,
            rawName,
            jpName: resolved.jpName,
            displayName,
            desc: p.desc || resolved.desc,
            subject,
            subjectJp,
            partOf,
            capital,
            precision: currentYear<1886 ? 2 : Math.max(2,precision),
            color,
            layers: []
          });
        }
        polityMap.get(key).layers.push(layer);
        if (!subjectLayersMap.has(colorKey)) subjectLayersMap.set(colorKey, []);
        subjectLayersMap.get(colorKey).push(layer);

        layer.on("mouseover", () => {
          const groupLayers = subjectLayersMap.get(colorKey) || polityMap.get(key).layers;
          for (const gl of groupLayers) {
            if (selectedLayer !== gl) {
              gl.setStyle({ weight: 2.4, fillOpacity: Math.min(0.92, fillOpacity + 0.22) });
            }
          }
        });
        layer.on("mouseout", () => {
          const groupLayers = subjectLayersMap.get(colorKey) || polityMap.get(key).layers;
          for (const gl of groupLayers) {
            if (selectedLayer !== gl && geoJsonLayer) {
              geoJsonLayer.resetStyle(gl);
            }
          }
        });
        layer.on("click", () => {
          selectPolity(polityMap.get(key), layer, false);
        });
      }
    }).addTo(map);

    currentPolities = Array.from(polityMap.values()).sort((a, b) => {
      if (Boolean(a.jpName) !== Boolean(b.jpName)) return a.jpName ? -1 : 1;
      if (a.precision !== b.precision) return b.precision - a.precision;
      return a.displayName.localeCompare(b.displayName, "ja");
    });

    polityCountChip.textContent = `表示勢力: ${currentPolities.length} 件`;
    renderPuppetLayer(currentYear, polityMap, activePuppetFeatures);
    drawCityExceptions(currentYear);
    if (provinceLayer && showProvinces && provinceLayer.bringToFront) provinceLayer.bringToFront();
    renderPolityList();
  }

  // 傀儡政権・中国軍閥・国共内戦＆本物の省境ベース戦線を描画
  function renderPuppetLayer(year, polityMap, features) {
    if (puppetLayer) {
      map.removeLayer(puppetLayer);
      puppetLayer = null;
    }
    if (!features || features.length === 0) return;

    puppetLayer = L.geoJSON(
      { type: "FeatureCollection", features },
      {
        style: (feat) => {
          const p = feat.properties;
          // ルール優先度1：傀儡政権・占領地は必ず宗主国と同じ色！軍閥・共産党は隣接国と違う独立色！
          const color = getAssignedColor(canonicalColorKey(p.patron, year));
          const isSubBorder = p.kind === "puppet";
          return {
            fillColor: color,
            fillOpacity: Math.min(0.88, fillOpacity + 0.08),
            color: (isSubBorder ? "rgba(255, 245, 215, 0.9)" : "rgba(255, 245, 215, 0.68)"),
            weight: (isSubBorder ? 1.8 : 1.3),
            dashArray: (isSubBorder ? "5 3" : null)
          };
        },
        onEachFeature: (feat, layer) => {
          const p = feat.properties;
          const color = getAssignedColor(canonicalColorKey(p.patron, year));
          const typeLabel =
            p.kind === "culture" ? "初期の政治勢力" : p.kind === "puppet"
              ? `傀儡政権（宗主国: ${p.patronJp}と同色）`
              : p.kind === "warlord"
              ? `実効支配勢力（地方軍閥・独立政権）`
              : p.kind === "ccp"
              ? `実効支配勢力（中国共産党）`
              : `戦時占領地（支配: ${p.patronJp}）`;

          if (!isTouchOnly) {
            layer.bindTooltip(
              `${p.name}<span class="tooltip-sub">${p.en}</span><span class="tooltip-sub">${typeLabel}</span>`,
              { sticky: true, className: "polity-tooltip" }
            );
          }

          const polityObj = {
            key: `puppet||${p.id}`,
            rawName: p.en,
            jpName: p.name,
            displayName: p.name,
            desc: p.desc,
            subject: p.patron,
            subjectJp: p.patronJp,
            partOf: typeLabel,
            capital: p.capital || "",
            precision: 2,
            color,
            layers: [layer]
          };
          if (polityMap) {
            polityMap.set(polityObj.key, polityObj);
            currentPolities.unshift(polityObj);
          }

          layer.on("mouseover", () => {
            if (selectedLayer !== layer) {
              layer.setStyle({ weight: 2.8, fillOpacity: Math.min(0.95, fillOpacity + 0.25) });
            }
          });
          layer.on("mouseout", () => {
            if (selectedLayer !== layer && puppetLayer) {
              puppetLayer.resetStyle(layer);
            }
          });
          layer.on("click", () => {
            selectPolity(polityObj, layer, false);
          });
        }
      }
    ).addTo(map);

    if (puppetLayer.bringToFront) puppetLayer.bringToFront();
    if (provinceLayer && showProvinces && provinceLayer.bringToFront) provinceLayer.bringToFront();
    polityCountChip.textContent = `表示勢力: ${currentPolities.length} 件`;
  }

  // 勢力選択
  function selectPolity(polity, clickedLayer, flyTo, location) {
    if (selectedLayer) {
      if (geoJsonLayer && geoJsonLayer.hasLayer(selectedLayer)) {
        geoJsonLayer.resetStyle(selectedLayer);
      } else if (puppetLayer && puppetLayer.hasLayer(selectedLayer)) {
        puppetLayer.resetStyle(selectedLayer);
      }
    }
    const targetLayer = clickedLayer || polity.layers[0];
    selectedLayer = targetLayer;
    if (targetLayer) {
      targetLayer.setStyle({
        color: "#fff4c2",
        weight: 3.2,
        dashArray: null,
        fillOpacity: Math.min(0.92, fillOpacity + 0.25)
      });
      if (flyTo && targetLayer.getLatLng) map.flyTo(targetLayer.getLatLng(),6);
      if (targetLayer.bringToFront) targetLayer.bringToFront();

      if (flyTo && targetLayer.getBounds) {
        const bounds = targetLayer.getBounds();
        if (bounds.isValid()) {
          map.flyToBounds(bounds, { maxZoom: 6, padding: [40, 40], duration: 0.7 });
        }
      }
    }

    if(polity.theme)return themeDetails(polity,targetLayer,location);
    detailBadge.textContent = "👑 国家・帝国";
    detailTitle.textContent = polity.displayName;
    detailSub.textContent = polity.jpName ? `原データ表記: ${polity.rawName}` : `歴史地図データ名（英語）`;

    detailProps.innerHTML = "";
    const props = [];
    props.push(`表示年: ${formatYear(currentYear)}`);
    if (polity.capital) props.push(`首都: ${polity.capital}`);
    if (polity.subjectJp && polity.subjectJp !== polity.displayName) {
      props.push(`上位支配: ${polity.subjectJp}`);
    }
    if (polity.partOf && polity.partOf !== polity.rawName) {
      props.push(`文化・民族グループ: ${polity.partOf}`);
    }
    props.push(currentYear<1886 || currentYear>2019 || polity.precision<3 ? "境界: 概略・推定を含む" : "境界: CShapes 基準");

    props.forEach((text) => {
      const span = document.createElement("span");
      span.className = "prop-chip";
      span.textContent = text;
      detailProps.appendChild(span);
    });

    detailDesc.textContent =
      polity.desc ||
      `${formatYear(currentYear)}の地図に記録されている勢力・地域（${polity.displayName}）だよ。下のWikipediaリンクから詳しい歴史をすぐ調べられる！`;

    const jpQuery = encodeURIComponent(polity.jpName || polity.rawName);
    const enQuery = encodeURIComponent(polity.rawName);
    detailLinks.innerHTML = `
      <a class="wiki-link" href="https://ja.wikipedia.org/w/index.php?search=${jpQuery}" target="_blank" rel="noopener noreferrer">📖 日本語Wikipediaで調べる</a>
      <a class="wiki-link" href="https://en.wikipedia.org/w/index.php?search=${enQuery}" target="_blank" rel="noopener noreferrer">🌐 英語Wiki</a>
    `;

    polityList.querySelectorAll(".list-item").forEach((el) => {
      el.classList.toggle("active", el.dataset.key === polity.key);
    });

    // Google Maps 風：詳細ドロワーを自動で開き、検索ドロップダウンを閉じる
    const sidePanelNow = document.getElementById("side-panel");
    const searchDdNow = document.getElementById("search-dropdown");
    if (sidePanelNow) sidePanelNow.classList.remove("hidden");
    if (searchDdNow) searchDdNow.classList.add("hidden");
  }

  // 右パネルの全勢力リスト
  function renderPolityList() {
    const q = politySearch.value.trim().toLowerCase();
    const filtered = q
      ? currentPolities.filter(
          (p) =>
            p.displayName.toLowerCase().includes(q) ||
            p.rawName.toLowerCase().includes(q) ||
            (p.subjectJp || "").toLowerCase().includes(q) ||
            p.partOf.toLowerCase().includes(q)
        )
      : currentPolities;

    polityListCount.textContent = `${filtered.length} / ${currentPolities.length}`;
    polityList.innerHTML = "";

    if (filtered.length === 0 && parseYearInput(politySearch.value) === null) {
      polityList.innerHTML = `<p class="empty-note">見つからなかったよ。名前や年号（1945, BC220）で検索できるよ！</p>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    const parsedSearchYear = parseYearInput(politySearch.value);
    if (parsedSearchYear !== null) {
      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "list-item";
      jumpBtn.innerHTML = `
        <span class="color-dot" style="background:#1a73e8"></span>
        <span class="list-item-name">⏱️ ${formatYear(parsedSearchYear)} へジャンプ</span>
        <span class="list-item-sub">Enter</span>
      `;
      jumpBtn.addEventListener("click", () => {
        stopPlayback();
        setYear(parsedSearchYear, true);
        politySearch.value = "";
        if (searchDropdownEl) searchDropdownEl.classList.add("hidden");
      });
      fragment.appendChild(jumpBtn);
    }
    filtered.forEach((polity) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "list-item";
      btn.dataset.key = polity.key;
      const typeMark = polity.theme?.tag || "国家";
      btn.innerHTML = `
        <span class="color-dot" style="background:${polity.color}"></span>
        <span class="list-item-name" title="${polity.displayName} (${polity.rawName})">${polity.displayName}</span>
        <span class="list-item-sub">${typeMark}</span>
      `;
      btn.addEventListener("click", () => selectPolity(polity, null, true));
      fragment.appendChild(btn);
    });
    polityList.appendChild(fragment);
  }

  // 歴史イベント表示
  function renderEventsForYear(year) {
    eventMarkersLayer.clearLayers();
    const windowRange = year < -1000 ? 450 : year < 0 ? 180 : year < 1886 ? 90 : 12;
    const nearby = window.HISTORICAL_EVENTS.filter((ev) => Math.abs(ev.year - year) <= windowRange).sort(
      (a, b) => Math.abs(a.year - year) - Math.abs(b.year - year)
    );

    eventCount.textContent = String(nearby.length);
    eventList.innerHTML = "";

    if (nearby.length === 0) {
      eventList.innerHTML = `<p class="empty-note">この前後には登録イベントなし（スライダーを動かしてみて！）</p>`;
      return;
    }

    nearby.forEach((ev) => {
      const icon = L.divIcon({
        className: "",
        html: `<div class="event-pin-icon" title="${ev.title}">${ev.icon}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      const marker = L.marker([ev.lat, ev.lng], { icon });
      if(mode==="state")marker.addTo(eventMarkersLayer);
      marker.on("click", () => showEventDetail(ev, false));

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "list-item";
      btn.innerHTML = `
        <span>${ev.icon}</span>
        <span class="list-item-name">${ev.title}</span>
        <span class="list-item-sub">${formatYear(ev.year)}</span>
      `;
      btn.addEventListener("click", () => showEventDetail(ev, true));
      eventList.appendChild(btn);
    });
  }

  function showEventDetail(ev, flyTo) {
    if (flyTo) {
      map.flyTo([ev.lat, ev.lng], Math.max(map.getZoom(), 5), { duration: 0.7 });
    }
    detailBadge.textContent = `${ev.icon} 歴史イベント`;
    detailTitle.textContent = ev.title;
    detailSub.textContent = `時期: ${formatYear(ev.year)}`;
    detailProps.innerHTML = "";
    detailDesc.textContent = ev.desc;
    const q = encodeURIComponent(ev.title);
    detailLinks.innerHTML = `
      <a class="wiki-link" href="https://ja.wikipedia.org/w/index.php?search=${q}" target="_blank" rel="noopener noreferrer">📖 Wikipediaで詳しく見る</a>
    `;
  }

  // 1800年以前は一律10年刻み、1800年以降は1年刻みに統一
  function regionalYear(y) {return y;}
  const timelineStops=[...new Set([
    ...preModernSnapshots.map(s=>s.year),
    -260,-200,-150,-140,-30,1885,1886,1895,1900,1910,1914,1920,1938,1945,1960,1991,2000,2026
  ].map(y=>y<1800?Math.min(1790,Math.round(y/10)*10):y))].sort((a,b)=>a-b);
  async function setYear(year, immediate = false) {
    let target = Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(year)));
    if (target < 1800) target = Math.min(1790, Math.round(target / 10) * 10);
    const myToken = ++fetchToken;
    clearTimeout(debounceTimer);
    loadingPill.classList.add("hidden");
    if(currentYear!==target&&selectedLayer) {
      selectedLayer=null;
      sidePanelEl.classList.add("hidden");
    }
    currentYear = target;
    if(mode==="state"&&!selectedLayer)resetDetails();
    yearSlider.value = String(currentYear);
    currentYearBadge.textContent = formatYear(currentYear);

    // 下の目盛りハイライト
    let nearestBtn = null;
    let minBtnDiff = Infinity;
    snapshotMarkers.querySelectorAll(".snap-btn").forEach((btn) => {
      const diff = Math.abs(Number(btn.dataset.year) - currentYear);
      if (diff < minBtnDiff) {
        minBtnDiff = diff;
        nearestBtn = btn;
      }
      btn.classList.remove("active");
    });
    if (nearestBtn) nearestBtn.classList.add("active");

    // イベント更新
    renderEventsForYear(currentYear);

    if(mode!=="state"){
      loadedSourceKey=null;
      const y=currentYear;
      if(mode==="faith"||y>1900){
        renderTheme();
        return;
      }
      // The political dataset changes at 1886. Keep the last nearby cultural map through 1900.
      const anchor=Math.min(1885,y);
      const snap=findNearestPreModernSnapshot(anchor);
      if(!geoJsonCache.has(snap.file)){
        renderTheme();
        loadingText.textContent="文化圏を読み込み中…";
        loadingPill.classList.remove("hidden");
      }
      try{
        const data=await fetchHistoricalBasemap(snap.file);
        if(myToken===fetchToken)renderTheme(historicalGroups(HistoryMap.historical(data,anchor,snap.year),data));
      }catch(err){
        if(myToken!==fetchToken)return;
        console.warn(err);
        renderTheme();
        themeNote.textContent="文化圏の読込に失敗。関連地点のみ表示中。";
      }finally{
        if(myToken===fetchToken)loadingPill.classList.add("hidden");
      }
      return;
    }
    // ===== 1886年〜2026年：CShapes 2.0 1年刻みローカル精密データ =====
    if (currentYear >= CSHAPES_START_YEAR && Array.isArray(window.CSHAPES_FEATURES)) {

      const sourceKey = `cs:${currentYear}`;
      snapshotChip.textContent = currentYear <= 2019 ? "CShapes 2.0 ・ 9月1日基準" : currentYear===2020 ? "参考図 ・ 2019年9月" : currentYear===2021 ? "実効支配優先 ・ 2021年12月公開版" : "実効支配優先 ・ 2022年5月公開版";
      eraNote.textContent = currentYear > 2019 ? currentYear===2020 ? "CShapes 最終版を使用" : "Natural Earth ・ 公開時の資料、戦線は対象外" :
        showWartime && ((currentYear>=1914 && currentYear<=1918)||(currentYear>=1937&&currentYear<=1945))
        ? "戦時表示は年内の概略。前線は推定" : "政体・植民地名は年代別に補正";
      if(currentYear<=1915){
        snapshotChip.textContent="CShapes ・ 地域別補正";
        eraNote.textContent="現地勢力・植民地は推定を含む";
      }
      if (loadedSourceKey === sourceKey) return;
      loadedSourceKey = sourceKey;
      const geojson = buildCShapesGeoJson(currentYear);
      renderGeoJson(geojson);
      return;
    }

    // ===== BC3000〜1885年：historical-basemaps + overrides.js =====
    const snap = findNearestPreModernSnapshot(currentYear);
    const sourceKey = `hb:${snap.file}:${currentYear}`;
    snapshotChip.textContent = currentYear>=1816 ? "欧州年別図 ・ 他地域は概略" : "歴史復元図 ・ 推定を含む";
    eraNote.textContent = currentYear>=1816 ? "欧州はCShapes-Europe、欧州外は概略" : (currentYear===snap.year ? snap.note : "近接時代の領域を含む");
    if(currentYear>=-509 && currentYear<=-27){
      snapshotChip.textContent="地中海 ・ 同盟市を含む概略";
      eraNote.textContent=currentYear===-27?"アウグストゥスと帝政の始まり":
        currentYear===-323?snap.note:currentYear<-264?"共和政ローマとカルタゴ":
        currentYear<-241?"第一次ポエニ戦争":currentYear<-218?"シチリアと西地中海の勢力交代":
        currentYear<-201?"第二次ポエニ戦争":currentYear<-149?"カルタゴは北アフリカに存続":
        currentYear<-146?"第三次ポエニ戦争":currentYear===-146?"カルタゴ滅亡・アフリカ属州の成立":"共和政ローマの地中海進出";
    }
    if(currentYear>=1880 && currentYear<=1885){
      snapshotChip.textContent="歴史復元図 ・ 地域別補正";
      eraNote.textContent="南北アメリカ・アフリカは現地勢力と植民地の概略を合成";
    }
    eraNote.title=eraNote.textContent;

    if (loadedSourceKey === sourceKey) return;

    const loadTask = async () => {

      const alreadyCached = geoJsonCache.has(snap.file);
      if (!alreadyCached) {
        loadingText.textContent = "歴史地図を読み込み中...";
        loadingPill.classList.remove("hidden");
      }
      try {
        const data = await fetchHistoricalBasemap(snap.file);
        if (myToken !== fetchToken) return;
        loadedSourceKey = sourceKey;
        renderGeoJson(HistoryMap.historical(data,currentYear,snap.year));
      } catch (err) {
        if (myToken !== fetchToken) return;
        polityCountChip.textContent = "読み込み失敗（ネット接続を確認してね）";
        detailBadge.textContent = "⚠️ 読み込みエラー";
        detailTitle.textContent = "歴史地図データを取得できなかったよ";
        detailSub.textContent = String(err.message || err);
        detailDesc.textContent = "ネットに繋がっているか確認して、ページを再読み込み（F5）してみてね。";
      } finally {
        if (myToken === fetchToken) {
          loadingPill.classList.add("hidden");
        }
      }
    };

    if (debounceTimer) clearTimeout(debounceTimer);
    if (immediate || geoJsonCache.has(snap.file)) {
      loadTask();
    } else {
      debounceTimer = setTimeout(loadTask, 80);
    }
  }

  // 前後の時代スナップショットへジャンプ
  function jumpSnapshot(delta) {
    stopPlayback();
    const allYears = timelineStops;
    if (delta > 0) {
      const next = allYears.find((y) => y > currentYear);
      setYear(next !== undefined ? next : MAX_YEAR, true);
    } else {
      const prev = [...allYears].reverse().find((y) => y < currentYear);
      setYear(prev !== undefined ? prev : MIN_YEAR, true);
    }
  }

  // 自動再生（1886年以降は1年ごとにタイムラプス！それ以前は時代順！）
  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    btnPlay.textContent = "▶ 再生";
  }

  function togglePlayback() {
    if (playTimer) {
      stopPlayback();
      return;
    }
    btnPlay.textContent = "⏸ 停止";
    const stepPlay = () => {
      if (currentYear >= 1800) {
        const next = currentYear >= MAX_YEAR ? 1800 : currentYear + 1;
        setYear(next, true);
      } else {
        setYear(timelineStops.find(y=>y>currentYear) ?? 1800,true);
      }
    };
    playTimer = setInterval(stepPlay, currentYear >= CSHAPES_START_YEAR ? 800 : 2800);
  }

  // イベントリスナー
  yearSlider.addEventListener("input", (e) => {
    stopPlayback();
    const year=Number(e.target.value);
    setYear(year, false);
  });

  btnMinus10.addEventListener("click", () => {
    stopPlayback();
    setYear(currentYear - 10, true);
  });

  btnPlus10.addEventListener("click", () => {
    stopPlayback();
    setYear(currentYear + 10, true);
  });

  btnMinus1.addEventListener("click", () => {
    stopPlayback();
    const next = currentYear > 1800 ? currentYear - 1 : currentYear - 10;
    setYear(next, true);
  });

  btnPlus1.addEventListener("click", () => {
    stopPlayback();
    const next = currentYear >= 1800 ? currentYear + 1 : currentYear + 10;
    setYear(next, true);
  });

  btnPrevSnap.addEventListener("click", () => jumpSnapshot(-1));
  btnNextSnap.addEventListener("click", () => jumpSnapshot(1));
  btnPlay.addEventListener("click", togglePlayback);

  basemapSelect.addEventListener("change", (e) => {
    const key = e.target.value;
    if (activeBaseLayer) map.removeLayer(activeBaseLayer);
    activeBaseLayer = baseLayers[key].addTo(map);
    if (geoJsonLayer && geoJsonLayer.bringToFront) geoJsonLayer.bringToFront();
    cityLayer.eachLayer(layer=>layer.bringToFront());
    if (puppetLayer && puppetLayer.bringToFront) puppetLayer.bringToFront();
  });

  if (provinceCheckbox) {
    provinceCheckbox.addEventListener("change", (e) => {
      showProvinces = e.target.checked;
      if (!provinceLayer) return;
      if (showProvinces) {
        provinceLayer.addTo(map);
        provinceLayer.setStyle(() => getProvinceLineStyle());
        if (provinceLayer.bringToFront) provinceLayer.bringToFront();
      } else {
        map.removeLayer(provinceLayer);
      }
    });
  }

  if (wartimeCheckbox) {
    wartimeCheckbox.addEventListener("change", (e) => {
      showWartime = e.target.checked;
      loadedSourceKey = null;
      setYear(currentYear, true);
    });
  }

  opacitySlider.addEventListener("input", (e) => {
    fillOpacity = Number(e.target.value) / 100;
    if (geoJsonLayer) {
      geoJsonLayer.setStyle(mode==="state"?getFeatureStyle:themeStyle);
    }
    if (puppetLayer) {
      puppetLayer.setStyle((feat) => {
        const p = feat.properties;
        const color = getAssignedColor(canonicalColorKey(p.patron, currentYear));
        const isSubBorder = p.kind === "puppet";
        return {
          fillColor: color,
          fillOpacity: Math.min(0.88, fillOpacity + 0.08),
          color: (isSubBorder ? "rgba(255, 245, 215, 0.9)" : "rgba(255, 245, 215, 0.68)"),
          weight: (isSubBorder ? 1.8 : 1.3),
          dashArray: (isSubBorder ? "5 3" : null)
        };
      });
    }
  });

  // タッチ専用端末の判定（スマホでホバーツールチップが指の下に残るのを防止）
  const isTouchOnly = Boolean(window.matchMedia && window.matchMedia("(hover: none)").matches);

  // Google Maps 風：検索ドロップダウン＆詳細ドロワー開閉
  const sidePanelEl = document.getElementById("side-panel");
  const drawerToggleBtn = document.getElementById("drawer-toggle-btn");
  const drawerCloseBtn = document.getElementById("drawer-close-btn");
  const searchDropdownEl = document.getElementById("search-dropdown");
  const searchDropdownClose = document.getElementById("search-dropdown-close");
  const gmapSearchWrap = document.getElementById("gmap-search-wrap");
  const mobileSettingsBtn = document.getElementById("mobile-settings-btn");
  const gmapSettingsGroup = document.getElementById("gmap-settings-group");
  const gmapTopRight = document.getElementById("gmap-top-right");

  const closeMobileSettings = () => {
    if (gmapSettingsGroup) gmapSettingsGroup.classList.remove("open");
    if (mobileSettingsBtn) mobileSettingsBtn.setAttribute("aria-expanded", "false");
  };

  if (mobileSettingsBtn && gmapSettingsGroup) {
    mobileSettingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !gmapSettingsGroup.classList.contains("open");
      gmapSettingsGroup.classList.toggle("open", willOpen);
      mobileSettingsBtn.setAttribute("aria-expanded", String(willOpen));
      if (willOpen && sidePanelEl) sidePanelEl.classList.add("hidden");
    });
  }

  politySearch.addEventListener("input", () => {
    renderPolityList();
    if (searchDropdownEl) searchDropdownEl.classList.remove("hidden");
  });
  politySearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const parsed = parseYearInput(politySearch.value);
      if (parsed !== null) {
        e.preventDefault();
        stopPlayback();
        setYear(parsed, true);
        politySearch.value = "";
        politySearch.blur();
        if (searchDropdownEl) searchDropdownEl.classList.add("hidden");
      }
    }
  });
  if (politySearch && searchDropdownEl) {
    politySearch.addEventListener("focus", () => {
      closeMobileSettings();
      renderPolityList();
      searchDropdownEl.classList.remove("hidden");
    });
  }
  if (searchDropdownClose && searchDropdownEl) {
    searchDropdownClose.addEventListener("click", () => searchDropdownEl.classList.add("hidden"));
  }
  document.addEventListener("click", (e) => {
    if (searchDropdownEl && gmapSearchWrap && !gmapSearchWrap.contains(e.target)) {
      searchDropdownEl.classList.add("hidden");
    }
    if (gmapSettingsGroup && gmapTopRight && !gmapTopRight.contains(e.target)) {
      closeMobileSettings();
    }
  });
  if (drawerToggleBtn && sidePanelEl) {
    drawerToggleBtn.addEventListener("click", () => {
      closeMobileSettings();
      sidePanelEl.classList.toggle("hidden");
    });
  }
  if (drawerCloseBtn && sidePanelEl) {
    drawerCloseBtn.addEventListener("click", () => sidePanelEl.classList.add("hidden"));
  }

  // 画面回転・リサイズ時に地図の描画領域を再計算（スマホ回転時のグレー欠け防止）
  let resizeRaf = 0;
  const handleViewportResize = () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => map.invalidateSize());
  };
  window.addEventListener("resize", handleViewportResize);
  window.addEventListener("orientationchange", () => setTimeout(handleViewportResize, 180));

  // 左上の年代ピルをクリックして西暦・紀元前を直接入力＆ジャンプ
  const yearJumpInput = document.getElementById("year-jump-input");
  function parseYearInput(raw) {
    if (!raw) return null;
    // 全角数字・マイナス・スペースを半角へ正規化
    const s = String(raw)
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/[－ー−]/g, "-")
      .trim();
    if (!s) return null;
    // 年号らしい入力のみ受理（国名に数字が混ざるケースを誤爆させない）
    const m = s.match(/^(bc|b\.c\.|ad|a\.d\.|紀元前|前|西暦|-)?\s*(\d{1,4})\s*年?$/i);
    if (!m) return null;
    const prefix = (m[1] || "").toLowerCase();
    const isBC = prefix === "bc" || prefix === "b.c." || prefix === "紀元前" || prefix === "前" || prefix === "-";
    let num = parseInt(m[2], 10);
    if (!Number.isFinite(num)) return null;
    if (isBC) num = -num;
    if (num === 0) num = 1;
    return Math.max(MIN_YEAR, Math.min(MAX_YEAR, num));
  }
  function openYearJump() {
    if (!yearJumpInput || !currentYearBadge) return;
    yearJumpInput.value = currentYear < 0 ? `BC${Math.abs(currentYear)}` : String(currentYear);
    currentYearBadge.classList.add("hidden");
    yearJumpInput.classList.remove("hidden");
    yearJumpInput.focus();
    yearJumpInput.select();
  }
  function closeYearJump(commit) {
    if (!yearJumpInput || !currentYearBadge) return;
    if (commit) {
      const parsed = parseYearInput(yearJumpInput.value);
      if (parsed !== null) {
        stopPlayback();
        setYear(parsed, true);
      }
    }
    yearJumpInput.classList.add("hidden");
    currentYearBadge.classList.remove("hidden");
  }
  if (currentYearBadge && yearJumpInput) {
    currentYearBadge.addEventListener("click", openYearJump);
    yearJumpInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        closeYearJump(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeYearJump(false);
      }
    });
    yearJumpInput.addEventListener("blur", () => closeYearJump(true));
  }

  // 出典・参考文献・ライセンスモーダル
  const creditsBtn = document.getElementById("credits-btn");
  const creditsModal = document.getElementById("credits-modal");
  const creditsClose = document.getElementById("credits-close");
  const creditsBackdrop = document.getElementById("credits-backdrop");
  const openCredits = () => { closeMobileSettings(); if (creditsModal) creditsModal.classList.remove("hidden"); };
  const closeCredits = () => { if (creditsModal) creditsModal.classList.add("hidden"); };
  if (creditsBtn) creditsBtn.addEventListener("click", openCredits);
  if (creditsClose) creditsClose.addEventListener("click", closeCredits);
  if (creditsBackdrop) creditsBackdrop.addEventListener("click", closeCredits);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && creditsModal && !creditsModal.classList.contains("hidden")) {
      closeCredits();
    }
  });

  // 初期化
  initWorldProvincesLayer();
  initSnapshotButtons();
  setYear(-3000, true);
})();
