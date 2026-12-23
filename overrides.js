// CHRONO ATLAS 年代別・国名＆領土帰属の独自補正ルール
// 古代〜現代で元データの表記ブレや領土帰属を年号に応じて正確に上書きする

// 地名は部分文字列で推定しない。別名、複合名、歴史上の同名異国を明示する。
Object.assign(window.POLITY_JP_DICT,{
  "Hän":"ハン族（北米ユーコン川流域）","Buganda":"ブガンダ王国","Sultanate of Damagaram":"ダマガラム・スルタン国",
  "Sweden–Norway":"スウェーデン＝ノルウェー","Trucial Oman":"休戦オマーン（休戦諸国）",
  "Zululand":"ズールー王国","Harer (Egypt)":"ハラール（エジプト支配期）",
  "French Indochina":"フランス領インドシナ","Cochin China":"コーチシナ",
  "Austria Hungary":"オーストリア＝ハンガリー帝国","United States Virgin Islands":"アメリカ領ヴァージン諸島",
  "Netherlands Antilles":"オランダ領アンティル諸島","Turks and Caicos Islands":"タークス・カイコス諸島",
  "Kingdom of Brazil":"ブラジル王国","United Kingdom of Great Britain and Ireland":"イギリス（連合王国）",
  "Saint-Domingue":"サン＝ドマング","Santo Domingo":"サントドミンゴ",
  "Habsburg Netherlands":"ハプスブルク領ネーデルラント","Austrian Netherlands":"オーストリア領ネーデルラント",
  "Sardinia-Piedmont":"サルデーニャ王国","Baden":"バーデン","Palatinate":"プファルツ",
  "Polish–Lithuanian Commonwealth":"ポーランド＝リトアニア共和国","Sikkim (Indian princely state)":"シッキム王国",
  "Mysore (Indian princely state)":"マイソール藩王国","Mahratta states":"マラーター諸国",
  "Ceylon (Dutch)":"オランダ領セイロン","Milano (Austria)":"オーストリア領ミラノ",
  "Maratha Confederacy":"マラーター同盟","Tsardom of Muscovy":"ロシア・ツァーリ国",
  "Watassid Morocco":"ワッタース朝モロッコ","Novgorod-Seversky":"ノヴゴロド・セヴェルスキー",
  "Caucasian Albania":"カフカス・アルバニア王国","Pechenegs":"ペチェネグ人",
  "Kushan Principalities":"クシャーナ諸侯","Chen-La":"真臘","Ghaznavid Emirate":"ガズナ朝",
  "Khwarazmian dynasty":"ホラズム・シャー朝","Georgian Kingdom":"グルジア王国",
  "Croatian kingdom":"クロアチア王国","Icelandic Commonwealth":"アイスランド自由国",
  "Caucasian Alans":"アラン人（カフカス）","Western Chalukyas":"西チャールキヤ朝",
  "Rashtrakuta state":"ラーシュトラクータ朝","Pallava state":"パッラヴァ朝","Gurjara Pratihara":"プラティーハーラ朝",
  "Champa City States":"チャンパ諸都市","Great Zimbabwe":"グレート・ジンバブエ",
  "Emirate of the White Sheep Turks":"白羊朝","Oghuz Turks":"オグズ系トルコ人",
  "Macedon and Hellenic League":"マケドニア王国とヘラス同盟","Imperial Hungary":"王領ハンガリー",
  "Ming Chinese Empire":"明","Post-Ming Warlords":"明末清初の地方政権",
  "Imperial Japan":"日本","Imperial Japan (Fujiwara)":"日本（藤原氏の時代）",
  "Shogun Japan (Kamakura)":"日本（鎌倉幕府）","Japan (Warring States)":"日本（戦国時代）",
  "Comanche":"コマンチ族","Nʉmʉnʉʉ (Comanche)":"コマンチ族","Adena":"アデナ文化","Adena Culture":"アデナ文化",
  "Fourche Maline Culture":"フーシュ・マリーン文化","Xinca":"シンカ族","Salasaka":"サラサカ族",
  "Passamaquoddy":"パサマクォディ族","Samish":"サミッシュ族","Mayangna":"マヤンナ族",
  "Wolastoqiyik Wahsipekuk (Maliseet)":"マリシート族","Chinantla (Tsa ju jmí’)":"チナンテコ族",
  "Mundurukânia (Wuy jugu)":"ムンドゥルク族","Apalachee":"アパラチー族","Apalachees":"アパラチー族",
  "Miranha":"ミラーニャ族","Mayaimi":"マヤイミ族","Tamalipueca":"タマウリペカ族",
  "Guachichiles":"グアチチル族","Nahua (Mexico)":"ナワ族（メキシコ）","Maya Yucateco":"ユカテク・マヤ族",
  "Cherokee (Oklahoma)":"チェロキー族","Chiricahua Apache":"チリカワ・アパッチ族","Jicarilla Apache":"ヒカリヤ・アパッチ族",
  "Mescalero Apache":"メスカレロ・アパッチ族","San Carlos Apache":"サンカルロス・アパッチ族",
  "White Mountain Apache":"ホワイトマウンテン・アパッチ族","Paleo-Inuit":"古イヌイット文化",
  "Koreans":"朝鮮半島の人々","Tibetans":"チベット人","Tibeto-Burmanese":"チベット・ビルマ語系民族",
  "Vedic Aryans":"ヴェーダ時代のアーリヤ人","Norsemen":"ノース人","Dacians":"ダキア人",
  "Prussians":"古プロイセン人","Proto-Slavs":"原スラヴ人","Arameans":"アラム人","Kushites":"クシュ人",
  "Protectorate of Bechuanaland":"ベチュアナランド保護領",
  "Papuan":"パプア人","Papuans":"パプア人",
  "Magyars":"マジャル（ハンガリー建国期）",
  // ===== 動画・学術地図照合で復元した歴史国家・王朝・表記ゆれ辞書 =====
  "Empire of Alexander": { jp: "マケドニア王国（アレクサンドロス大王の帝国）", desc: "東方遠征でエジプト・ペルシアからインダス川流域まで広がった勢力圏。拡大期は遠征後の輪郭を使った概略で、同盟地域も含む。" },
  "Castille":"カスティーリャ王国","Castilla":"カスティーリャ王国","Crown of Castile":"カスティーリャ王国",
  "Aragón":"アラゴン連合王国","Crown of Aragon":"アラゴン連合王国",
  "Granada":"グラナダ王国（ナスル朝）","Emirate of Granada":"グラナダ王国（ナスル朝）",
  "León":"レオン王国","Asturias":"アストゥリアス王国","Burgandy":"ブルゴーニュ王国",
  "English territory":"イングランド王国","Teutonic Knights":"ドイツ騎士団国","Great Moravia":"大モラヴィア王国",
  "Kyivan Rus":"キエフ大公国（キエフ・ルーシ）","Rus' Khaganate":"ルーシ・カガン国","Pskov":"プスコフ共和国",
  "Pomerania":"ポメラニア公国","Florence":"フィレンツェ公国（トスカーナ）","Trebizond":"トレビゾンド帝国",
  "Raška":"セルビア王国（ラシュカ）","Corsica":"コルシカ","Suebi":"スエビ王国",
  "Wessex":"ウェセックス王国","Mercia":"マーシア王国","Northumbria":"ノーサンブリア王国",
  "Kent":"ケント王国","Cantia":"ケント王国","Essex":"エセックス王国",
  "Avars":"アヴァール可汗国","Danube Bulgars":"第1次ブルガリア帝国","Volga Bulgars":"ヴォルガ・ブルガール",
  "Etrurians":"エトルリア（都市国家連盟）","Colchis":"コルキス王国","Bithynia":"ビテュニア王国",
  "Cappadocia":"カッパドキア王国","Dardania":"ダルダニア王国",
  "Scythians":"スキタイ","Sarmates":"サルマタイ","Saces":"サカ（塞族）","Cimerians":"キンメリア",
  "Ruanruan":"柔然（じゅうぜん）","Uyghurs":"回鶻（ウイグル可汗国）","Western Gokturk Khaganate":"西突厥",
  "Kara Khitai Khaganate":"西遼（カラ・キタイ）","Karkhanids":"カラハン朝","Karluks":"カルルク",
  "Kimek-Kipchak khaganate":"キメク＝キプチャク可汗国","Cuman Khanates":"キプチャク（クマン＝キプチャク連合）",
  "Peshemegs":"ペチェネグ","Oghuz":"オグズ","Yueban":"悦般（えつばん）",
  "Blue Horde":"キプチャク・ハン国（青帳ハン国）","White Horde":"白帳ハン国（ジョチ・ウルス東方）",
  "Nogai Horde":"ノガイ・オルダ","Timurid Emirates":"ティムール朝",
  "Buwayhid Emirates":"ブワイフ朝","Saffarids":"サッファール朝","Atropatene":"メディア・アトロパテネ王国",
  "Beylik of Aydin":"アイディン侯国","Shirvan":"シルヴァン・シャー朝","Syunik":"シュニク王国","Kakheti-Hereti":"カヘティ＝ヘレティ王国",
  "Saba":"サバ王国","Qataban":"カタバン王国","Maan":"ミナ王国（マアン）","Hejaz":"ヒジャーズ","Mazun":"マズーン（オマーン）",
  "Numidia":"ヌミディア王国","Kingdom of Syphax":"ヌミディア王国（シュファクス領）","Kingdom of Gala":"ヌミディア王国（マシニッサ領）",
  "Merinides":"マリーン朝モロッコ","Abdelouadides":"ザイヤーン朝（トレムセン）",
  "Nobatia":"ノバティア王国（ヌビア）","Damot":"ダモト王国","Shoa":"ショア・スルタン国","Awsa":"アウサ・スルタン国",
  "Takrur":"タクルール王国","Tekrur":"タクルール王国","Air":"アイル・スルタン国","Hausa States":"ハウサ都市国家群",
  "Mwenemutapa":"モノモタパ王国","Ndongo":"ンドンゴ王国","Ndebele":"ンデベレ王国","Lozi":"ロズィ王国","Kazembe":"カゼンベ王国",
  "Silia":"統一新羅","Parhae":"渤海（ぼっかい）","Nan-Yue":"南越国","Min-Yue":"閩越",
  "Kanauj":"ヴァルダナ朝（カナウジ）","Shaskanka":"ガウダ王国（ベンガル）","Kamarupa":"カーマルーパ王国",
  "Avanti":"アヴァンティ国（十六大国）","Kosala":"コーサラ国（十六大国）","Vatsa":"ヴァツァ国（十六大国）",
  "Kuru":"クル国（十六大国）","Pancala":"パンチャーラ国（十六大国）","Surasena":"シューラセーナ国（十六大国）",
  "Gandhāra":"ガンダーラ国（十六大国）","Kasi":"カーシー国（十六大国）","Malla":"マッラ国（十六大国）",
  "Kadambas":"カダンバ朝","Western Gangas":"西ガンガ朝","Vallabhi":"マイトラカ朝（ヴァラビー）",
  "Hindu Shahis":"ヒンドゥー・シャーヒー朝","Senas":"セーナ朝","Chandellas":"チャンデーラ朝",
  "Paramas":"パラマーラ朝","Solankis":"チャウルキヤ朝（ソーランキー朝）","Klachuris":"カラチュリ朝",
  "Vengi":"東チャールキヤ朝（ヴェンギー）","Somvamsis":"ソーマヴァンシー朝",
  "Golkonda":"ゴールコンダ王国","Golconda":"ゴールコンダ王国","Bijapur":"ビジャープル王国",
  "Berar":"ベラール王国","Bidar":"ビーダル王国","Gujarat":"グジャラート・スルタン国",
  "Sind":"シンド","Sindh":"シンド","Multan":"ムルターン","Lahore":"シク連合（ラホール）",
  "Mysore":"マイソール王国","Nizam's Dominions":"ニザーム藩王国（ハイダラーバード）","Carnatic":"カルナータカ太守領",
  "Bahawalpur":"バハーワルプル藩王国","Arakan (Indian princely state)":"アラカン王国",
  "Saylan":"セイロン（コーッテ・カンディ王国）","Lambakannas":"アヌラーダプラ王国（スリランカ）",
  "Sukhothai":"スコータイ朝","Bagan":"パガン朝（ビルマ）","Pegu":"ペグー王朝（ハンサーワディー）",
  "Dvaravati":"ドヴァーラヴァティー王国","Lavo":"ラヴォー王国","Haripunjaya":"ハリプンチャイ王国","Harapunchai":"ハリプンチャイ王国",
  "Rupert's Land":"ルパート・ランド（英ハドソン湾会社領）","Northern Territory (UK)":"イギリス領オーストラリア北部準州",
  "Maya chiefdoms and states":"マヤ都市国家群","Muisca":"ムイスカ連邦","Zapotec":"サポテカ王国","Mixtecs":"ミシュテカ都市国家群"
});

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
    match: ["Korea", "Goryeo", "Koryo", "Joseon", "Choson", "Kingdom of Joseon", "Korean Empire"],
    ranges: [
      { from: 918,  to: 1391, jp: "高麗", desc: "王建が建国し朝鮮半島を再統一した王朝。金属活字や高麗青磁、八万大蔵経などの文化が栄えた。" },
      { from: 1392, to: 1896, jp: "朝鮮王朝（李氏朝鮮）", desc: "李成桂が建国し約500年続いた朝鮮半島の王朝。ハングル創製や儒教文化が花開いた。" },
      { from: 1897, to: 1909, jp: "大韓帝国", desc: "日清戦争後に高宗が国号を改めた帝国。1910年の韓国併合により大日本帝国へ編入された。" }
    ]
  },
  {
    match: ["Vietnam, Democratic Republic of", "Democratic Republic of Vietnam", "Socialist Republic of Vietnam"],
    ranges: [
      { from: 1945, to: 1975, jp: "北ベトナム（ベトナム民主共和国）", desc: "ホー・チ・ミンが建国した北ベトナム政権。ベトナム戦争を経て1975年サイゴン陥落・南北統一を達成。" },
      { from: 1976, to: 2026, jp: "ベトナム（ベトナム社会主義共和国）", desc: "1976年に南北ベトナムが正式統一して成立した現代ベトナム国家。ドイモイ政策で経済成長を遂げた。" }
    ]
  },
  {
    match: ["Bulgar Khanate", "Bulgarian Empire", "First Bulgarian Empire", "Second Bulgarian Empire"],
    ranges: [
      { from: 680,  to: 1018, jp: "第1次ブルガリア帝国", desc: "バルカン半島に建国され東ローマ帝国と覇を競った大国。キリル文字とスラヴ正教文化の中心となった。" },
      { from: 1185, to: 1396, jp: "第2次ブルガリア帝国", desc: "アセン兄弟の蜂起により東ローマから再独立したバルカン半島の帝国。" }
    ]
  },
  {
    match: ["Magadha"],
    ranges: [
      { from: -600, to: -414, jp: "マガダ国（十六大国）", desc: "ガンジス川中下流域に栄えた古代インド十六大国の最有力国。釈迦・マハーヴィーラが活動した。" },
      { from: -413, to: -322, jp: "マガダ国（ナンダ朝）", desc: "ガンジス川流域を統一した強大な王朝。アレクサンドロス大王の東征軍も進軍を断念した。" },
      { from: -321, to: -185, jp: "マウリヤ朝（マガダ国）", desc: "チャンドラグプタが建国しアショーカ王のもとでインド大半を統一した古代最大帝国。" },
      { from: -184, to: -73,  jp: "シュンガ朝（マガダ）", desc: "マウリヤ朝滅亡後にガンジス川流域を支配したバラモン系王朝。" },
      { from: -72,  to: 319,  jp: "マガダ地方諸王朝（カーンヴァ朝〜後マウリヤ期）", desc: "グプタ朝成立以前、ガンジス川中流域を治めた諸政権。" }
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
      { from: 1933, to: 1944, jp: "ナチス・ドイツ", desc: "ヒトラー政権下のドイツ。第二次世界大戦を引き起こし1945年に降伏。" },
      { from: 1949, to: 1990, jp: "西ドイツ（ドイツ連邦共和国）", desc: "冷戦下で東西分断された西側陣営のドイツ。" },
      { from: 1991, to: 2026, jp: "ドイツ連邦共和国", desc: "ベルリンの壁崩壊を経て1990年に東西再統一。EUの中核国家。" }
    ]
  },
  // ===== ロシア / ソ連 =====
  {
    match: ["Russia", "Russian Empire", "Soviet Union", "USSR", "Russia (Soviet Union)"],
    ranges: [
      { from: 1721, to: 1916, jp: "ロシア帝国", desc: "ピョートル大帝が建てたユーラシア北部の巨大帝国。1917年のロシア革命で崩壊。" },
      { from: 1917, to: 1917, jp: "ロシア臨時政府", desc: "皇帝退位後、十月革命前の臨時政府。" },
      { from: 1918, to: 1922, jp: "ロシア・ソビエト連邦社会主義共和国", desc: "ソ連結成は1922年12月30日。旧帝国領各地の実効支配は内戦で変動。" },
      { from: 1923, to: 1991, jp: "ソビエト連邦（ソ連）", desc: "世界初の社会主義超大国。冷戦でアメリカと世界を二分し1991年に崩壊。" },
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
  // ===== メソポタミア（シュメール → アッカド → ウル第3王朝 → バビロン第1王朝 → 新バビロニア） =====
  {
    match: ["Ur"],
    ranges: [
      { from: -3100, to: -2335, jp: "ウル（シュメール都市国家）", desc: "メソポタミア南部の代表的なシュメール都市国家。" },
      { from: -2334, to: -2154, jp: "アッカド帝国", desc: "サルゴン王がメソポタミアを史上初めて統一したセム系帝国。" },
      { from: -2153, to: -2000, jp: "ウル第3王朝（シュメール人）", desc: "アッカド滅亡後にシュメール人が再興し、最古級の成文法「ウル・ナンム法典」を制定した王朝。" },
      { from: -1999, to: -1595, jp: "バビロン第1王朝（古バビロニア）", desc: "アムル人が建国し、ハンムラビ王がメソポタミアを統一して「ハンムラビ法典」を制定した王朝。" }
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
      { from: 1501, to: 1735, jp: "サファヴィー朝ペルシア", desc: "イスラーム・シーア派を国教とし、「世界の半分」と称された都イスファハーンが栄えた。" },
      { from: 1736, to: 1749, jp: "アフシャール朝ペルシア", desc: "ナーディル・シャーがサファヴィー朝に代わって建国し、デリーまで遠征したイランの軍事帝国。" },
      { from: 1750, to: 1795, jp: "ザンド朝ペルシア", desc: "カリーム・ハーンがシーラーズを都にイラン南部・西部を安定させた王朝。" },
      { from: 1796, to: 1925, jp: "ガージャール朝ペルシア", desc: "19世紀に英露のグレート・ゲームに翻弄されつつ存続したイランの王朝。" },
      { from: 1926, to: 1978, jp: "パフラヴィー朝イラン", desc: "近代化・世俗化を進めたイランの王朝。1979年のイラン革命で崩壊。" },
      { from: 1979, to: 2026, jp: "イラン・イスラム共和国", desc: "1979年のイラン革命により成立したイスラーム共和制国家。" }
    ]
  },
  // ===== イスラエル / カナン（カナン都市国家 → ヘブライ王国 → 北イスラエル王国 → 現代イスラエル） =====
  {
    match: ["Israel", "Kingdom of Israel", "Hebrew", "Hebrews", "Kingdom of David and Solomon"],
    ranges: [
      { from: -2000, to: -1051, jp: "カナン都市国家群", desc: "エジプト新王国やヒッタイトの勢力圏が交錯した東地中海沿岸の都市国家群。" },
      { from: -1050, to: -931,  jp: "ヘブライ王国（ダビデ・ソロモン王）", desc: "サウル・ダビデ・ソロモン王のもとでエルサレムを都に栄えた統一イスラエル王国。" },
      { from: -930,  to: -720,  jp: "北イスラエル王国・南ユダ王国", desc: "ソロモン王死後に南北分裂したヘブライ人の王国。北はBC722年アッシリアに滅ぼされた。" },
      { from: 1948,  to: 2026,  jp: "イスラエル", desc: "1948年に建国宣言された中東の国家。" }
    ]
  },
  // ===== チベット（吐蕃 618〜842 → 分裂期 → ガンデンポタン政権 → 清保護領 → 事実上独立） =====
  {
    match: ["Tibet", "Tibetan Empire", "Tufan Empire", "Tubo"],
    ranges: [
      { from: 618,  to: 842,  jp: "吐蕃（チベット帝国）", desc: "ソンツェン＝ガンポがチベット高原を統一して建国。安史の乱に乗じて河西回廊を制圧し、763年には唐の都・長安を一時占領した大帝国。" },
      { from: 843,  to: 1240, jp: "チベット（吐蕃分裂期・グゲ王国など）", desc: "842年の吐蕃崩壊後、西部のグゲ王国や諸宗派が並立しチベット仏教（後伝期）が発展した時代。" },
      { from: 1369, to: 1641, jp: "チベット（パクモドゥパ朝など）", desc: "元朝の崩壊後、パクモドゥパ朝やリンポンパ・ツァンパ政権などが割拠した時代。" },
      { from: 1642, to: 1719, jp: "チベット（ガンデンポタン・ダライ・ラマ政権）", desc: "1642年にダライ・ラマ5世がグシ・ハンの支援で樹立した政教一致政権。ポタラ宮を建設し1720年に清の保護領となるまで統治した。" },
      { from: 1912, to: 1950, jp: "チベット（事実上の独立政権）", desc: "辛亥革命による清滅亡後、ダライ・ラマ13世のもとで事実上の独立を保った時期。1951年中国人民解放軍進駐。" }
    ]
  },
  // ===== インドネシア・マレーシア（シュリーヴィジャヤ・古マタラム・マジャパヒト・マラッカ・VOC・英蘭協約） =====
  {
    match: ["Mataram"],
    ranges: [
      { from: 700,  to: 1050, jp: "古マタラム王国（シャイレーンドラ朝）", desc: "中部ジャワに栄え、世界最大級の仏教遺跡ボロブドゥールやプランバナン寺院群を建造した王国。" },
      { from: 1580, to: 1755, jp: "マタラム・スルタン国", desc: "ジャワ島内陸を統一したイスラーム王国。オランダ東インド会社（VOC）と激しく抗争した。" }
    ]
  },
  {
    match: ["Kediri", "East Java"],
    ranges: [
      { from: 900,  to: 1222, jp: "クディリ朝（東ジャワ）", desc: "東ジャワに栄え、香料貿易とジャワ古典文学を発展させたヒンドゥー王朝。" },
      { from: 1223, to: 1292, jp: "シンガサリ朝（ジャワ）", desc: "クディリ朝を滅ぼして成立。クビライ率いる元軍の遠征を招いた直後にマジャパヒト王国へ移行。" },
      { from: 1293, to: 1527, jp: "マジャパヒト王国", desc: "1293年元軍を撃退して建国。宰相ガジャ・マダのもとでインドネシア諸島全域に覇権を広げた史上最大のヒンドゥー海洋帝国。" }
    ]
  },
  {
    match: ["Malaya"],
    ranges: [
      { from: 1500, to: 1823, jp: "マレー諸王国（ジョホール・ペラなど）", desc: "マラッカ陥落後、ジョホール王国などマレー半島各地に並立したイスラーム諸王国。" }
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
  // 9月1日時点の政体と植民地。現在の国名で登録された古い区域を区別。
  ...[
    ["New Amsterdam",1664,1672,"イングランド領ニューヨーク","United Kingdom"],
    ["New Amsterdam",1673,1673,"オランダ領ニューオラニエ","Netherlands"],
    ["New Amsterdam",1674,1707,"イングランド領ニューヨーク","United Kingdom"],
    ["Cape Colony",1652,1794,"ケープ植民地（オランダ東インド会社）","Netherlands"],
    ["Cape Colony",1795,1802,"ケープ植民地（イギリス占領期）","United Kingdom"],
    ["Cape Colony",1803,1805,"ケープ植民地（バタヴィア共和国）","Netherlands"],
    ["Cape Colony",1806,1879,"ケープ植民地（英領）","United Kingdom"],
    ["Eritrea",1941,1952,"エリトリア（イギリス軍政下）","United Kingdom"],
    ["Zanzibar",1963,1963,"イギリス保護領ザンジバル","United Kingdom"],
    ["Kingdom of Benin",1880,1896,"ベニン王国（現ナイジェリア南部）","Kingdom of Benin"],
    ["Arabia",1848,1915,"アラビア半島内陸の諸勢力","Arabian interior"],
    ["United Arab Emirates",1892,1971,"休戦諸国（イギリス保護下）","United Kingdom"],
    ["Benin",1800,1885,"ベニン王国（現ナイジェリア南部）","Kingdom of Benin"],
    ["Dahomey",1800,1893,"ダホメ王国（現ベナン南部）","Dahomey"],
    ["Annam",1884,1885,"フランス保護下のベトナム（安南・トンキンなど）","France"],
    ["Congo",1848,1884,"コンゴ王国周辺（下流域）","Kongo Kingdom"],
    ["French Indochina",1859,1886,"フランス領コーチシナ・周辺保護領","France"],
    ["Canada",1886,1930,"カナダ自治領","United Kingdom"],
    ["Alaska",1867,1959,"アラスカ（アメリカ領）","United States"],
    ["Newfoundland",1880,1948,"ニューファンドランド（英領）","United Kingdom"],
    ["Cuba",1880,1898,"スペイン領キューバ","Spain"],
    ["Puerto Rico",1880,1898,"スペイン領プエルトリコ","Spain"],
    ["Puerto Rico",1899,2020,"アメリカ領プエルトリコ","United States"],
    ["Belize",1880,1972,"英領ホンジュラス（ベリーズ）","United Kingdom"],
    ["Guyana",1831,1965,"イギリス領ギアナ","United Kingdom"],
    ["Surinam",1816,1974,"オランダ領ギアナ（スリナム）","Netherlands"],
    ["French Guyana",1880,2020,"フランス領ギアナ","France"],
    ["Brazil",1884,1889,"ブラジル帝国","Brazil"],
    ["United States Virgin Islands",1755,1916,"デンマーク領西インド諸島","Denmark"],
    ["Greenland",1814,2020,"グリーンランド（デンマーク領）","Denmark"],
    ["Netherlands Antilles",1816,2009,"オランダ領カリブ諸島","Netherlands"],
    ["Kingdom of Hawaii",1893,1893,"ハワイ臨時政府","Hawaii"],
    ["Kingdom of Hawaii",1894,1897,"ハワイ共和国","Hawaii"],
    ["Antigua and Barbuda",1880,1981,"アンティグア・バーブーダ（英領）","United Kingdom"],
    ["Saint Kitts and Nevis",1880,1983,"セントクリストファー・ネイビス（英領）","United Kingdom"],
    ["Dominica",1880,1978,"ドミニカ島（英領）","United Kingdom"],
    ["Anguilla",1880,2020,"アンギラ（英領）","United Kingdom"],
    ["Iceland",1880,1918,"アイスランド（デンマーク領）","Denmark"],
    ["Hawaii",1898,1959,"ハワイ（アメリカ領）","United States"],
    ["Guadeloupe",1880,2020,"グアドループ（フランス領）","France"],
    ["Martinique",1880,2020,"マルティニーク（フランス領）","France"],
    ["Bahamas",1880,1972,"イギリス領バハマ","United Kingdom"],
    ["Jamaica",1880,1961,"イギリス領ジャマイカ","United Kingdom"],
    ["Trinidad and Tobago",1880,1961,"トリニダード・トバゴ（英領）","United Kingdom"],
    ["Barbados",1880,1966,"イギリス領バルバドス","United Kingdom"],
    ["Bulgar Khanate",1019,1184,"ビザンツ帝国（東ローマ）","Byzantine Empire"],
    ["Egypt",1517,1804,"オスマン帝国領エジプト","Ottoman Empire"],
    ["Egypt",1805,1881,"エジプト（ムハンマド・アリー朝）","Egypt"],
    ["Egypt",1882,1914,"エジプト副王領（イギリス占領下）","United Kingdom"],
    ["Cape Colony",1880,1909,"ケープ植民地（英領）","United Kingdom"],
    ["Natal",1880,1909,"ナタール植民地（英領）","United Kingdom"],
    ["British Bechuanaland",1885,1895,"英領ベチュアナランド（現南アフリカ北部）","United Kingdom"],
    ["Botswana",1885,1965,"ベチュアナランド保護領（現ボツワナ）","United Kingdom"],
    ["Lagos",1880,1906,"ラゴス植民地（英領）","United Kingdom"],
    ["Oil Rivers Protectorate",1885,1899,"オイルリバーズ・ニジェール沿岸保護領（英領）","United Kingdom"],
    ["Gambia",1880,1888,"ガンビア（英領）","United Kingdom"],
    ["Mauritius",1880,1967,"イギリス領モーリシャス","United Kingdom"],
    ["Reunion",1880,2020,"レユニオン（フランス領）","France"],
    ["Eritrea",1885,1889,"イタリア支配下の紅海沿岸拠点","Italy"],
    ["Djibouti",1884,1895,"オボック周辺（フランス支配地域）","France"],
    ["Senegal",1880,1894,"フランス領セネガル","France"],
    ["Congo",1885,1959,"フランス領コンゴ（ブラザヴィル）","France"],
    ["Morocco",1886,1911,"モロッコ（アラウィー朝）","Morocco"],
    ["Tunisia",1886,1955,"フランス領チュニジア","France"],
    ["Sweden",1886,1905,"スウェーデン＝ノルウェー","Sweden"],
    ["German Federal Republic",1945,1948,"ドイツ西部（米英仏占領地区）","Western occupation zones"],
    ["German Democratic Republic",1945,1949,"ドイツ東部（ソ連占領地区）","Soviet occupation zone"],
    ["Korea, Republic of",1945,1945,"朝鮮南部（降伏・米軍進駐前）","Southern Korea"],
    ["Korea, Republic of",1946,1947,"朝鮮南部（米軍政）","Southern Korea"],
    ["Korea, People's Republic of",1945,1948,"朝鮮北部（ソ連占領地域）","Northern Korea"],
    ["Transvaal",1902,1909,"イギリス領トランスヴァール","United Kingdom"],
    ["Congo, Democratic Republic of (Zaire)",1885,1908,"コンゴ自由国","Congo Free State"],
    ["Philippines",1880,1898,"スペイン領フィリピン","Spain"],
    ["Philippines",1899,1934,"アメリカ領フィリピン","United States"],
    ["Philippines",1935,1945,"フィリピン・コモンウェルス（米国統治下）","United States"],
    ["Tanzania (Tanganyika)",1947,1961,"イギリス信託統治領タンガニーカ","United Kingdom"],
    ["Italy/Sardinia",1886,1945,"イタリア王国","Italy"],
    ["Italy/Sardinia",1946,2026,"イタリア共和国","Italy"],
    ["Indus valley civilization",-3000,-2610,"インダス文明（早期ハラッパー文化圏）","Indus Valley"],
    ["Indus valley civilization",-1890,-1300,"インダス文明（後期ハラッパー文化圏）","Indus Valley"],
    ["British Raj",1848,1857,"イギリス東インド会社支配地域（概略）","United Kingdom"],
    ["British East India Company",1800,1857,"イギリス東インド会社支配地域（概略）","United Kingdom"],
    ["Canada",1800,1866,"英領北アメリカ（カナダ）","United Kingdom"],
    ["Canada",1867,1885,"カナダ自治領","United Kingdom"],
    ["British American colonies",1607,1775,"イギリス領北米植民地","United Kingdom"],
    ["Kingdom of Brazil",1823,1885,"ブラジル帝国","Brazil"],
    ["Viceroyalty of Brazil",1823,1885,"ブラジル帝国","Brazil"],
    ["Viceroyalty of New Spain",1822,1847,"メキシコ（旧副王領の輪郭・推定）","Mexico"],
    ["Viceroyalty of Peru",1825,1847,"ペルー周辺（旧副王領の輪郭・推定）","Peru"]
  ].map(([name,from,to,jpName,newSubject])=>({match:[name],exact:true,from,to,jpName,newSubject,
    desc:jpName.includes("推定")?"独立後の境界は未確定。旧副王領の全域を統治したことを示すものではありません。":"年代に応じた統治区分。"})),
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
  },

  // ===== 帝国主義時代・アフリカ分割＆アジア植民地（1886〜1975年・宗主国カラーへ統一）=====
  // --- 大英帝国（United Kingdom）アフリカ縦断（カイロ〜ケープタウン）＋西アフリカ＋アジア ---
  { match: ["Egypt"], exact: true, from: 1882, to: 1921, newSubject: "United Kingdom", jpName: "イギリス領エジプト（保護領・実効支配）", desc: "1882年ウラービー革命鎮圧後にイギリスが実効支配・1914年保護国化。1922年にエジプト王国として独立。" },
  { match: ["Sudan"], exact: true, from: 1899, to: 1955, newSubject: "United Kingdom", jpName: "イギリス領スーダン（英埃領）", desc: "1898年ファショダ事件を経て1899年にイギリス・エジプト共同統治領となり、1956年に独立。" },
  { match: ["Kenya"], exact: true, from: 1895, to: 1963, newSubject: "United Kingdom", jpName: "イギリス領ケニア（東アフリカ保護領）", desc: "1895年よりイギリス領東アフリカ。1963年に独立。" },
  { match: ["Uganda"], exact: true, from: 1894, to: 1962, newSubject: "United Kingdom", jpName: "イギリス領ウガンダ", desc: "1894年にイギリス保護領となり、1962年に独立。" },
  { match: ["British Somaliland (Somaliland Republic)"], exact: true, from: 1886, to: 1959, newSubject: "United Kingdom", jpName: "イギリス領ソマリランド", desc: "紅海・アデン湾の要衝としてイギリスが支配。1960年に独立しソマリアへ合流。" },
  { match: ["Zanzibar"], exact: true, from: 1890, to: 1962, newSubject: "United Kingdom", jpName: "イギリス領ザンジバル", desc: "1890年ヘリゴランド＝ザンジバル条約でイギリス保護領化。1963年独立。" },
  { match: ["Nigeria", "Northern Nigeria", "Southern Nigeria"], exact: true, from: 1886, to: 1960, newSubject: "United Kingdom", jpName: "イギリス領ナイジェリア", desc: "王立ニジェール会社を経てイギリス直轄植民地化。1960年「アフリカの年」に独立。" },
  { match: ["Ghana"], exact: true, from: 1886, to: 1956, newSubject: "United Kingdom", jpName: "イギリス領黄金海岸（ガーナ）", desc: "西アフリカのイギリス植民地。1957年にサハラ以南アフリカ初の独立を達成。" },
  { match: ["Sierra Leone"], exact: true, from: 1886, to: 1960, newSubject: "United Kingdom", jpName: "イギリス領シエラレオネ", desc: "解放奴隷の入植地からイギリス植民地へ。1961年独立。" },
  { match: ["Gambia"], exact: true, from: 1886, to: 1964, newSubject: "United Kingdom", jpName: "イギリス領ガンビア", desc: "ガンビア川流域のイギリス植民地。1965年独立。" },
  { match: ["Zambia"], exact: true, from: 1891, to: 1964, newSubject: "United Kingdom", jpName: "イギリス領北ローデシア（ザンビア）", desc: "セシル・ローズのイギリス南アフリカ会社を経て英領化。1964年独立。" },
  { match: ["Zimbabwe (Rhodesia)"], exact: true, from: 1890, to: 1964, newSubject: "United Kingdom", jpName: "イギリス領南ローデシア（ジンバブエ）", desc: "イギリス南アフリカ会社により植民地化。1965年白人政権の一方的独立宣言を経て1980年ジンバブエ独立。" },
  { match: ["Malawi"], exact: true, from: 1891, to: 1963, newSubject: "United Kingdom", jpName: "イギリス領ニヤサランド（マラウイ）", desc: "1891年にイギリス保護領化。1964年独立。" },
  { match: ["Botswana"], exact: true, from: 1886, to: 1965, newSubject: "United Kingdom", jpName: "イギリス領ベチュアナランド（ボツワナ）", desc: "1885年にイギリス保護領化。1966年独立。" },
  { match: ["Lesotho"], exact: true, from: 1886, to: 1965, newSubject: "United Kingdom", jpName: "イギリス領バストランド（レソト）", desc: "1868年よりイギリス保護領。1966年独立。" },
  { match: ["Swaziland (Eswatini)"], exact: true, from: 1902, to: 1967, newSubject: "United Kingdom", jpName: "イギリス領スワジランド", desc: "ボーア戦争後の1902年にイギリス保護領化。1968年独立。" },
  { match: ["Cape Colony", "Natal"], exact: true, from: 1886, to: 1909, newSubject: "United Kingdom", jpName: "イギリス領南アフリカ（ケープ／ナタール）", desc: "大英帝国アフリカ縦断政策の南端拠点。1910年に南アフリカ連邦へ統合。" },
  { match: ["South Africa"], exact: true, from: 1910, to: 1930, newSubject: "United Kingdom", jpName: "イギリス自治領・南アフリカ連邦", desc: "1910年に成立した大英帝国の自治領。1931年ウェストミンスター憲章で完全独立。" },
  { match: ["Tanzania (Tanganyika)"], exact: true, from: 1919, to: 1961, newSubject: "United Kingdom", jpName: "イギリス委任統治領タンガニーカ", desc: "第一次世界大戦後にドイツ領東アフリカからイギリス委任統治領へ移行。1961年独立。" },
  { match: ["British Cameroons"], exact: true, from: 1919, to: 1960, newSubject: "United Kingdom", jpName: "イギリス領カメルーン", desc: "第一次大戦後に旧ドイツ領カメルーンの一部がイギリス委任統治領となった。" },
  { match: ["British Togoland"], exact: true, from: 1919, to: 1956, newSubject: "United Kingdom", jpName: "イギリス領トーゴランド", desc: "第一次大戦後に旧ドイツ領トーゴランドの西部がイギリス委任統治領となり、1957年ガーナへ合流。" },
  { match: ["India"], exact: true, from: 1886, to: 1946, newSubject: "United Kingdom", jpName: "イギリス領インド帝国", desc: "大英帝国最大の植民地（インド・パキスタン・バングラデシュを含む）。1947年印パ分離独立。" },
  { match: ["Sri Lanka (Ceylon)"], exact: true, from: 1886, to: 1947, newSubject: "United Kingdom", jpName: "イギリス領セイロン（スリランカ）", desc: "大英帝国の直轄植民地。1948年独立。" },
  { match: ["Myanmar (Burma)"], exact: true, from: 1886, to: 1947, newSubject: "United Kingdom", jpName: "イギリス領ビルマ（ミャンマー）", desc: "1886年第三次英緬戦争で併合。1948年独立。" },
  { match: ["Federated Malay States", "Unfederated Malay States", "Straits Settlements"], exact: true, from: 1886, to: 1956, newSubject: "United Kingdom", jpName: "イギリス領マラヤ", desc: "シンガポール・マレー半島のイギリス植民地・保護領。1957年マラヤ連邦として独立。" },
  { match: ["Cyprus"], exact: true, from: 1886, to: 1959, newSubject: "United Kingdom", jpName: "イギリス領キプロス", desc: "1878年ベルリン会議でオスマン帝国から施政権を獲得。1960年独立。" },
  { match: ["Iraq"], exact: true, from: 1920, to: 1931, newSubject: "United Kingdom", jpName: "イギリス委任統治領イラク", desc: "オスマン帝国解体後にイギリス委任統治領となり、1932年独立。" },
  { match: ["Jordan"], exact: true, from: 1921, to: 1945, newSubject: "United Kingdom", jpName: "イギリス委任統治領トランスヨルダン", desc: "1921年にイギリス委任統治領として成立。1946年独立。" },
  { match: ["Palestine"], exact: true, from: 1920, to: 1947, newSubject: "United Kingdom", jpName: "イギリス委任統治領パレスチナ", desc: "第一次大戦後のイギリス委任統治領。1948年イスラエル建国・第一次中東戦争へ。" },

  // --- フランス植民地帝国（France）アフリカ横断（仏領西アフリカ・赤道アフリカ・マグレブ・マダガスカル）＋インドシナ ---
  { match: ["Algeria"], exact: true, from: 1886, to: 1961, newSubject: "France", jpName: "フランス領アルジェリア", desc: "1830年以降フランスが支配し本国の一部とみなした北アフリカの中核植民地。1962年アルジェリア戦争を経て独立。" },
  { match: ["Tunisia"], exact: true, from: 1886, to: 1955, newSubject: "France", jpName: "フランス領チュニジア（保護領）", desc: "1881年バルドー条約でフランス保護領化。1956年独立。" },
  { match: ["Morocco"], exact: true, from: 1912, to: 1955, newSubject: "France", jpName: "フランス領モロッコ（保護領）", desc: "1912年フェズ条約でフランス保護領化。1956年独立。" },
  { match: ["Mauritania"], exact: true, from: 1903, to: 1959, newSubject: "France", jpName: "フランス領西アフリカ（モーリタニア）", desc: "1903年にフランス保護領化。1960年「アフリカの年」に独立。" },
  { match: ["Senegal"], exact: true, from: 1886, to: 1959, newSubject: "France", jpName: "フランス領西アフリカ（セネガル）", desc: "ダカールに仏領西アフリカ総督府が置かれたフランス進出の拠点。1960年独立。" },
  { match: ["Mali"], exact: true, from: 1892, to: 1959, newSubject: "France", jpName: "フランス領スーダン（マリ）", desc: "仏領西アフリカの中核地域。1960年独立。" },
  { match: ["Niger"], exact: true, from: 1900, to: 1959, newSubject: "France", jpName: "フランス領西アフリカ（ニジェール）", desc: "サハラ横断路を押さえた仏領西アフリカの一角。1960年独立。" },
  { match: ["Burkina Faso (Upper Volta)"], exact: true, from: 1896, to: 1959, newSubject: "France", jpName: "フランス領オートボルタ（ブルキナファソ）", desc: "仏領西アフリカの一部。1960年独立。" },
  { match: ["Guinea"], exact: true, from: 1891, to: 1957, newSubject: "France", jpName: "フランス領ギニア", desc: "仏領西アフリカの一部。1958年に仏共同体参加を拒否して単独独立。" },
  { match: ["Cote D'Ivoire"], exact: true, from: 1893, to: 1959, newSubject: "France", jpName: "フランス領コートジボワール", desc: "1893年にフランス植民地化。1960年独立。" },
  { match: ["Benin"], exact: true, from: 1894, to: 1959, newSubject: "France", jpName: "フランス領ダホメ（ベナン）", desc: "1894年ダホメ王国征服後に仏領化。1960年独立。" },
  { match: ["Chad"], exact: true, from: 1900, to: 1959, newSubject: "France", jpName: "フランス領赤道アフリカ（チャド）", desc: "1900年よりフランス領赤道アフリカの一部。1960年独立。" },
  { match: ["Central African Republic"], exact: true, from: 1894, to: 1959, newSubject: "France", jpName: "フランス領ウバンギ・シャリ（中央アフリカ）", desc: "仏領赤道アフリカの一部。1960年独立。" },
  { match: ["Congo"], exact: true, from: 1886, to: 1959, newSubject: "France", jpName: "フランス領コンゴ（ブラザヴィル）", desc: "ブラザ探検以降フランス領赤道アフリカの中心地。1960年独立。" },
  { match: ["Gabon"], exact: true, from: 1886, to: 1959, newSubject: "France", jpName: "フランス領ガボン", desc: "19世紀後半より仏領赤道アフリカの一部。1960年独立。" },
  { match: ["Madagascar (Malagasy)"], exact: true, from: 1896, to: 1959, newSubject: "France", jpName: "フランス領マダガスカル", desc: "1896年にメリナ王国を滅ぼしフランス植民地化。1960年独立。" },
  { match: ["Djibouti"], exact: true, from: 1886, to: 1976, newSubject: "France", jpName: "フランス領ソマリランド（ジブチ）", desc: "紅海入口のフランス拠点。1977年独立。" },
  { match: ["Cameroon"], exact: true, from: 1919, to: 1959, newSubject: "France", jpName: "フランス委任統治領カメルーン", desc: "第一次大戦後にドイツ領カメルーンの大半がフランス委任統治領へ移行。1960年独立。" },
  { match: ["Togo"], exact: true, from: 1919, to: 1959, newSubject: "France", jpName: "フランス委任統治領トーゴ", desc: "第一次大戦後に旧ドイツ領トーゴランドの東部がフランス委任統治領へ移行。1960年独立。" },
  { match: ["Vietnam (Annam/Cochin China/Tonkin)"], exact: true, from: 1886, to: 1953, newSubject: "France", jpName: "フランス領インドシナ（ベトナム）", desc: "1887年仏領インドシナ連邦成立。1954年ディエンビエンフーの戦いでフランス撤退。" },
  { match: ["Cambodia (Kampuchea)"], exact: true, from: 1886, to: 1952, newSubject: "France", jpName: "フランス領インドシナ（カンボジア）", desc: "1863年よりフランス保護領。1953年独立。" },
  { match: ["Laos"], exact: true, from: 1893, to: 1952, newSubject: "France", jpName: "フランス領インドシナ（ラオス）", desc: "1893年にフランス保護領化。1953年独立。" },
  { match: ["Syria"], exact: true, from: 1920, to: 1945, newSubject: "France", jpName: "フランス委任統治領シリア", desc: "第一次大戦後のフランス委任統治領。1946年独立。" },
  { match: ["Lebanon"], exact: true, from: 1920, to: 1942, newSubject: "France", jpName: "フランス委任統治領レバノン", desc: "第一次大戦後のフランス委任統治領。1943年独立。" },

  // --- ドイツ帝国植民地（Germany、〜1918年）---
  { match: ["Tanzania (Tanganyika)"], exact: true, from: 1886, to: 1918, newSubject: "Germany", jpName: "ドイツ領東アフリカ（タンガニーカ）", desc: "1885年よりドイツ帝国最大の海外植民地。第一次大戦の敗戦で喪失。" },
  { match: ["Namibia"], exact: true, from: 1886, to: 1918, newSubject: "Germany", jpName: "ドイツ領南西アフリカ（ナミビア）", desc: "1884年よりドイツ帝国保護領。第一次大戦後は南アフリカ委任統治領へ。" },
  { match: ["Kamerun"], exact: true, from: 1886, to: 1918, newSubject: "Germany", jpName: "ドイツ領カメルーン", desc: "1884年よりドイツ帝国保護領。第一次大戦後に英仏へ分割委任統治。" },
  { match: ["German Togoland"], exact: true, from: 1886, to: 1918, newSubject: "Germany", jpName: "ドイツ領トーゴランド", desc: "1884年よりドイツ帝国保護領。第一次大戦後に英仏へ分割。" },
  { match: ["New Guinea (German New Guinea) (Kaiser Wilhelmsland)"], exact: true, from: 1886, to: 1918, newSubject: "Germany", jpName: "ドイツ領ニューギニア", desc: "太平洋のドイツ帝国植民地。第一次大戦後に豪州委任統治領へ。" },

  // --- ベルギー・イタリア・ポルトガル・スペイン・オランダ植民地 ---
  { match: ["Congo, Democratic Republic of (Zaire)"], exact: true, from: 1886, to: 1959, newSubject: "Belgium", jpName: "ベルギー領コンゴ（コンゴ自由国）", desc: "ベルギー国王レオポルド2世の私領（コンゴ自由国）を経て1908年ベルギー領。1960年独立。" },
  { match: ["Rwanda-Urundi", "Rwanda", "Burundi"], exact: true, from: 1919, to: 1961, newSubject: "Belgium", jpName: "ベルギー委任統治領ルアンダ＝ウルンディ", desc: "第一次大戦後にドイツ領東アフリカからベルギーへ移行。1962年にルワンダ・ブルンジ独立。" },
  { match: ["Libya"], exact: true, from: 1912, to: 1942, newSubject: "Italy", jpName: "イタリア領リビア", desc: "1911〜12年イタリア＝トルコ戦争でオスマン帝国から獲得。1951年独立。" },
  { match: ["Eritrea"], exact: true, from: 1886, to: 1941, newSubject: "Italy", jpName: "イタリア領エリトリア", desc: "紅海沿岸のイタリア植民地。" },
  { match: ["Italian Somaliland"], exact: true, from: 1889, to: 1941, newSubject: "Italy", jpName: "イタリア領ソマリランド", desc: "アフリカの角のイタリア植民地。1960年ソマリア独立。" },
  { match: ["Ethiopia"], exact: true, from: 1936, to: 1940, newSubject: "Italy", jpName: "イタリア領東アフリカ（エチオピア占領期）", desc: "1935〜36年第二次エチオピア戦争でイタリアが占領。1941年連合軍と抵抗運動により解放。" },
  { match: ["Angola"], exact: true, from: 1886, to: 1974, newSubject: "Portugal", jpName: "ポルトガル領アンゴラ", desc: "大航海時代以来のポルトガル植民地。1975年独立。" },
  { match: ["Mozambique"], exact: true, from: 1886, to: 1974, newSubject: "Portugal", jpName: "ポルトガル領モザンビーク", desc: "東アフリカのポルトガル植民地。1975年独立。" },
  { match: ["Guinea-Bissau"], exact: true, from: 1886, to: 1973, newSubject: "Portugal", jpName: "ポルトガル領ギニア（ギニアビサウ）", desc: "西アフリカのポルトガル植民地。1974年独立。" },
  { match: ["Cape Verde"], exact: true, from: 1886, to: 1974, newSubject: "Portugal", jpName: "ポルトガル領カーボベルデ", desc: "大西洋のポルトガル植民地。1975年独立。" },
  { match: ["Spanish Morocco", "Southern zone of Spanish Morocco"], exact: true, from: 1912, to: 1955, newSubject: "Spain", jpName: "スペイン領モロッコ", desc: "1912年よりモロッコ北部のスペイン保護領。1956年モロッコへ返還。" },
  { match: ["Spanish West Africa"], exact: true, from: 1886, to: 1975, newSubject: "Spain", jpName: "スペイン領サハラ（西サハラ）", desc: "1884年よりスペイン領。1975年スペイン撤退。" },
  { match: ["Equatorial Guinea"], exact: true, from: 1886, to: 1967, newSubject: "Spain", jpName: "スペイン領ギニア（赤道ギニア）", desc: "中部アフリカのスペイン植民地。1968年独立。" },
  { match: ["Indonesia"], exact: true, from: 1886, to: 1948, newSubject: "Netherlands", jpName: "オランダ領東インド（インドネシア）", desc: "オランダ東インド会社以来の植民地。1945年独立宣言・1949年オランダが主権承認。" },

  // --- オランダ東インド会社（VOC 1602〜1799）→ オランダ領東インド（1800〜1885）＆ 英領マラヤ（1824〜1885）---
  { match: ["Dutch East Indies", "Netherlands Indies"], exact: true, from: 1602, to: 1799, newSubject: "Netherlands", jpName: "オランダ東インド会社（VOC）", desc: "1602年設立の世界初の株式会社。1619年バタヴィア（ジャカルタ）に総督府を置き、モルッカ諸島の香料貿易を独占した。1799年末に解散。" },
  { match: ["Dutch East Indies", "Netherlands Indies"], exact: true, from: 1800, to: 1810, newSubject: "Netherlands", jpName: "オランダ領東インド", desc: "1799年末のVOC解散を受け、オランダ政府の直接統治へ移行した植民地。" },
  { match: ["Dutch East Indies", "Netherlands Indies"], exact: true, from: 1811, to: 1815, newSubject: "United Kingdom", jpName: "イギリス領ジャワ（ナポレオン戦争一時占領）", desc: "ナポレオン戦争期にオランダがフランスへ併合されたことを受け、イギリス（ラッフルズ総督）が一時占領した時期。1816年オランダへ返還。" },
  { match: ["Dutch East Indies", "Netherlands Indies"], exact: true, from: 1816, to: 1885, newSubject: "Netherlands", jpName: "オランダ領東インド", desc: "1824年英蘭協約でスマトラ・ジャワ以南のオランダ領有が確定。1886年ETH CShapes 2.0（Indonesia）へ完全接続。" },
  { match: ["Malacca"], exact: true, from: 1511, to: 1640, newSubject: "Portugal", jpName: "ポルトガル領マラッカ", desc: "1511年にポルトガルのアルブケルケがマラッカ王国を占領し、アジア香料貿易の重要拠点とした。" },
  { match: ["Malacca"], exact: true, from: 1641, to: 1823, newSubject: "Netherlands", jpName: "オランダ領マラッカ（VOC）", desc: "1641年にオランダ東インド会社がポルトガルから奪取。1824年英蘭協約でイギリスへ割譲された。" },
  { match: ["Malaya"], exact: true, from: 1824, to: 1885, newSubject: "United Kingdom", jpName: "イギリス領マラヤ（海峡植民地・保護領）", desc: "1824年英蘭協約でマレー半島（ペナン・マラッカ・シンガポール）がイギリス勢力圏に確定。1886年ETH CShapes 2.0へ完全接続。" }
];

// 補正ルールの適用ヘルパー
window.applyCustomOverrides = function (rawName, rawSubject, year) {
  const nameLower = (rawName || "").trim().toLowerCase();
  const subjLower = (rawSubject || "").trim().toLowerCase();

  // 年代をまたいで同じ形状を使う対象のうち、当時すでに存在した領域のみ。
  const stages = year>=1880 && year<1886 && window.TRANSITION?.stages;
  const continuity = stages && stages[Object.keys(stages).findLast(start=>+start<=year)]?.add.includes(rawName);
  // 1. 領土帰属の上書き（台湾・朝鮮・英仏独白伊葡西蘭の植民地など）
  for (const rule of window.TERRITORY_REASSIGN_RULES) {
    if ((year >= rule.from || (continuity && rule.from===1886)) && year <= rule.to) {
      const hit = rule.match.some((m) =>
        rule.exact
          ? nameLower === m.toLowerCase()
          : (nameLower === m.toLowerCase() || nameLower.includes(m.toLowerCase()))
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
