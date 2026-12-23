// 年代別補正。データ源の年と、画面で選んだ年は別に扱う。
window.HistoryMap = (() => {
  const {eu, regions, cuts} = window.ATLAS;
  const europeanNames = {
    Russia:"ロシア帝国", Bavaria:"バイエルン王国", "Papal States":"教皇領", "Ottoman Empire":"オスマン帝国",
    "Kingdom of Naples":"両シチリア王国", "United Kingdom":"イギリス", "Sweden":"スウェーデン＝ノルウェー",
    "Wolfenbuttel":"ブラウンシュヴァイク公国", "Hesse-Darmstadt (Ducal":"ヘッセン大公国",
    "Hesse-Kassel (Electoral)":"ヘッセン選帝侯国", Frankfurt:"フランクフルト自由市", Cracow:"クラクフ共和国",
    Hanover:"ハノーファー王国", "Württemberg":"ヴュルテンベルク王国", Greece:"ギリシャ", Belgium:"ベルギー",
    Baden:"バーデン大公国", Saxony:"ザクセン王国", Parma:"パルマ公国", Italy:"イタリア王国",
    "Saxe-Meiningen":"ザクセン＝マイニンゲン", "Saxe-Weimar":"ザクセン＝ヴァイマル",
    "Saxe-Coburg-Gotha":"ザクセン＝コーブルク＝ゴータ", "Saxe-Altenburg":"ザクセン＝アルテンブルク",
    "Saxe-Gotha-Altenberg":"ザクセン＝ゴータ＝アルテンブルク", "Saxe-Coburg-Saalfeld":"ザクセン＝コーブルク＝ザールフェルト",
    "Saxe-Hildburgchausen":"ザクセン＝ヒルトブルクハウゼン", "Mecklenburg-Strelitz":"メクレンブルク＝シュトレーリッツ",
    "Mecklenburg-Schwerin":"メクレンブルク＝シュヴェリーン", "Hohenzollern-Hechingen":"ホーエンツォレルン＝ヘヒンゲン",
    "Hohenzollern-Sigmaringen":"ホーエンツォレルン＝ジグマリンゲン", "Schaumburg Lippe":"シャウムブルク＝リッペ",
    "Lippe-Detmold":"リッペ＝デトモルト", "Hesse-Homburg":"ヘッセン＝ホンブルク",
    "Anhalt-Bernberg":"アンハルト＝ベルンブルク", "Anhalt-Dessau":"アンハルト＝デッサウ",
    Anhalt:"アンハルト", Reuss:"ロイス諸侯領", Hohengeroldseck:"ホーエンゲロルツエック",
    Oldenburg:"オルデンブルク", Nassau:"ナッサウ", Waldeck:"ヴァルデック", Bremen:"ブレーメン",
    Chechens:"チェチェン人地域", Circassia:"チェルケシア", Malta:"マルタ", "San Marino":"サンマリノ",
    Lucca:"ルッカ", Massa:"マッサ", Modena:"モデナ", Netherlands:"オランダ", Denmark:"デンマーク",
    France:"フランス", Portugal:"ポルトガル", Spain:"スペイン", Switzerland:"スイス", Liechtenstein:"リヒテンシュタイン",
    Andorra:"アンドラ", Iceland:"アイスランド", Tunisia:"チュニジア", Egypt:"エジプト", Serbia:"セルビア",
    Montenegro:"モンテネグロ", Romania:"ルーマニア", Bulgaria:"ブルガリア", Monaco:"モナコ", Luxembourg:"ルクセンブルク"
  };
  function europeName(n,y) {
    if(n==="Germany") return y<1867?"プロイセン王国":y<1871?"北ドイツ連邦":"ドイツ帝国";
    if(n==="Austria-Hungary") return y<1867?"オーストリア帝国":"オーストリア＝ハンガリー帝国";
    if(n==="Piedmont") return y<1861?"サルデーニャ王国":"イタリア王国";
    return europeanNames[n] || n;
  }
  function feature(name,geometry,key=name,desc="",capital="") {
    return {type:"Feature",geometry,properties:{NAME:name,SUBJECTO:key,CAP:capital,BORDERPRECISION:2,atlas:true,desc}};
  }
  // 境界の変更年は、その年の主な出来事が終わった時点で表示。
  const republic = window.MEDITERRANEAN;
  const republicYears = republic.stages.map(s=>-s.bc);
  function mediterranean(base,y,source) {
    const stage = republic.stages.findLast(s=>-s.bc<=y);
    const {pool}=republic;
    const features=[];
    for(const f of base.features){
      const name=f.properties.NAME;
      if(["Rome","Roman Republic","Carthage","Carthaginian Empire"].includes(name))continue;
      if(source===-300 && name==="Italy")continue; // シチリア西部の誤記
      // 同名のギリシア諸都市などを区別するため、元図形の最初の頂点も照合する。
      let point=f.geometry.coordinates;
      while(Array.isArray(point[0]))point=point[0];
      const key=name+"@"+point.slice(0,2).map(v=>v.toFixed(5)).join(",");
      if(!Object.hasOwn(stage.cuts,key))features.push(f);
      else if(stage.cuts[key]!=null)features.push({...f,geometry:pool[stage.cuts[key]]});
    }
    const roman = y<-272 ? "ラティウムからイタリア半島へ拡大。周辺の同盟市を含む。" :
      y<-241 ? "半島の同盟市を含む。第一次ポエニ戦争の講和でシチリア西部を取得。" :
      y<-201 ? "シチリア西部、サルディニアなどへ拡大。ハンニバルの一時的な進軍範囲は含めない。" :
      y<-146 ? "第二次ポエニ戦争後、イベリア半島の東部と南部に進出。カルタゴは北アフリカに存続。" :
      "第三次ポエニ戦争でカルタゴを滅ぼし、旧領の一部をアフリカ属州に編入。";
    const punic = y<-241 ? "北アフリカを中心に西地中海に広がる海洋勢力。海外の交易拠点・従属都市を含む。" :
      y<-201 ? "シチリア西部を失い、その後サルディニア・コルシカも失う。バルカ家のイベリア進出とローマの反攻で勢力圏が変化。" :
      "第二次ポエニ戦争後も北アフリカに存続。紀元前146年、第三次ポエニ戦争で滅亡。";
    for(const id of stage.rome)features.push(feature("共和政ローマ",pool[id],"Roman Empire",roman+" 概略の勢力圏で、すべてが直轄地ではない。","ローマ"));
    for(const id of stage.carthage)features.push(feature("カルタゴ",pool[id],"Carthage",punic+" 海岸部の塗りは勢力圏の目安。","カルタゴ"));
    for(const id of stage.greek)features.push(feature(y<-241?"シチリアのギリシア諸都市":"シュラクサイ王国",pool[id],"Syracuse","シチリア東部の概略。シュラクサイは紀元前212年に陥落。"));
    return {...base,features};
  }
  function snapshot(y,list) {
    // 政権交代をまたぐ先取りを抑止。地域別補正は下で合成する。
    const windows=[[-361,-335,-400],[-149,-147,-200],[-50,-28,-100],[451,475,400],[642,660,700],[711,750,700],
      [1497,1525,1500],[1750,1775,1715],[1800,1814,1800],[1815,1847,1815],[1848,1885,1880]];
    const forced=windows.find(([a,b])=>y>=a&&y<=b);
    return forced ? list.find(t=>t.year===forced[2]) :
      list.reduce((best,t)=>Math.abs(t.year-y)<Math.abs(best.year-y)?t:best);
  }
  // Match unchanged territory across the two map series. Keep the Euro chart and
  // regional overlays. Only reuse outlines in the dated groups in build-transition.py.
  function transition(features,y) {
    if(y<1880 || y>2020)return features;
    const {stages,pool,extras,canaries}=window.TRANSITION;
    const stage=y<=1915?stages[Object.keys(stages).findLast(t=>+t<=y)]:null;
    const islands=new Set(["Greenland","United States Virgin Islands","Antigua and Barbuda","Anguilla","Dominica","Saint Kitts and Nevis"]);
    // Reuse only coastal outlines; names and administration are resolved by year.
    features=features.filter(f=>!islands.has(f.properties.NAME));
    for(const [name,,id] of window.RECENT_MAP.versions["v5.1.2"]){
      if(islands.has(name))features.push(feature(name,window.RECENT_MAP.pool[id],name,"島の輪郭はNatural Earthの海岸線を使用。"));
    }
    const raw=(n,id)=>({type:"Feature",geometry:pool[id],properties:{NAME:n,SUBJECTO:n,atlas:true,BORDERPRECISION:2}});
    if(y<1886){
      const drop=new Set([...stage.drop,"Spain","United Kingdom of Great Britain and Ireland"]);
      features=features.filter(f=>!drop.has(f.properties.NAME));
      features.push(feature("カナリア諸島（スペイン領）",pool[canaries],"Spain"));
      const add=new Set(stage.add);
      for(const f of cshapes(1886,window.CSHAPES_FEATURES,false).features){
        const n=f.properties.NAME;
        if(!add.has(n))continue;
        // U.S. and colonial capitals in the later series can be anachronistic.
        features.push({...f,properties:{...f.properties,atlas:true,CAP:"",BORDERPRECISION:2}});
      }
    }else{
      for(const [name,id] of Object.entries(extras)){
        if(name==="Kingdom of Hawaii" && y>=1898)continue;
        if(name==="Netherlands Antilles" && y>=2010)continue;
        if(!features.some(f=>f.properties.NAME===name))features.push(raw(name,id));
      }
    }
    if(stage){
      features=features.flatMap(f=>{
        const n=f.properties.NAME;
        if(!Object.hasOwn(stage.cuts,n))return [f];
        const id=stage.cuts[n];
        return id==null?[]:[{...f,geometry:pool[id],properties:{...f.properties,BORDERPRECISION:2}}];
      });
      for(const [name,id] of Object.entries(stage.fill)){
        const f=raw(name==="Benin"?"Kingdom of Benin":name,id);
        f.properties.desc="現地勢力や沿岸拠点の概略。植民地の領有主張と実際の支配範囲には差があります。";
        features.push(f);
      }
    }
    return features;
  }
  // Match a source contour by polygon count and initial vertices. Append only
  // the land missing from that contour, keeping the owner's label and color.
  function shores(base,y){
    if(y<1200)return base;
    const {patches,pool}=window.SHORES;
    return {...base,features:base.features.map(f=>{
      const g=f.geometry;
      const polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;
      const r=polys[0]?.[0];
      if(!r?.[1])return f;
      const key=[polys.length,r.length,...r.slice(0,2).flat().map(v=>Math.round(v*10000))].join(",");
      const id=patches[key];
      return id==null?f:{...f,geometry:{type:"MultiPolygon",coordinates:polys.concat(pool[id].coordinates)}};
    })};
  }
  function modern(y,all,war) {
    const base=cshapes(y,all,war);
    const result={...base,features:transition(base.features,y)};
    return shores(y<=1992 ? eastAfrica(result,y,null) : result,y);
  }
  function cshapes(y,all,war) {
    if(y>=2021){
      const {versions,pool}=window.RECENT_MAP;
      const version=y===2021?"v5.0.0":"v5.1.2";
      const label=y===2021?"2021年12月":"2022年5月";
      const features=versions[version].map(([n,j,i])=>feature(n==="Taiwan"?"台湾":j,pool[i],n,
        "Natural Earth "+version+"（"+label+"公開）。実効支配を優先した概略。公開日と境界の調査日は異なり、紛争地の戦線や法的な帰属を示しません。"));
      return {type:"FeatureCollection",features};
    }
    const date=Math.min(y,2019)*10000+901;
    const features=[];
    for(const f of all){
      const p=f.properties, n=p.NAME;
      if(date<p.S*10000+p.SM*100+p.SD || date>p.E*10000+p.EM*100+p.ED) continue;
      if(n==="Czechoslovakia" && war && y>=1939 && y<=1944){
        const note="1939年3月の解体後。戦前の領域を後年の国境で分割した概略。";
        features.push(feature("ベーメン・メーレン保護領",regions.cz,"Germany",note,"プラハ"),
          feature("スロバキア共和国（戦時）",regions.sk,"Slovakia",note,"ブラチスラヴァ"),
          feature("ハンガリー支配下のカルパティア・ルテニア",regions.carpathia,"Hungary",note));
        continue;
      }
      if(n==="Poland" && y===1940 && war){
        const note="1939年の独ソ分割。戦後国境と既存の占領図で近似。北東部など分割線の細部は未確定。";
        features.push(feature("ドイツ占領下・併合下のポーランド",regions.polWest,"Germany",note),
          feature("ソ連占領下の旧ポーランド東部（推定）",regions.polEast,"Soviet Union",note));
        continue;
      }
      let geometry=f.geometry;
      if(n==="Japan" && y>=1946 && y<1972){
        geometry=y<1954?regions.mainland:regions.mainland54;
        features.push(feature(y<1954?"沖縄・奄美など（米国施政下・概略）":"沖縄・琉球諸島（米国施政下・概略）",y<1954?regions.okinawa:regions.okinawa54,"US administration","施政権を表示。1972年5月15日に日本復帰。米国への主権移転を示さない。"));
      }
      const occupied=(/^German /.test(n) && (y<1949 || (y===1949 && n==="German Democratic Republic"))) ||
        (n.startsWith("Korea,") && y<1948);
      features.push({type:"Feature",geometry,properties:{NAME:n,SUBJECTO:n,PARTOF:"",CAP:occupied || (y<1900 && ["Alaska","Mozambique","Botswana","Namibia","Equatorial Guinea","Senegal","Djibouti","Bolivia","Morocco","Ethiopia"].includes(n))?"":p.CAP||"",BORDERPRECISION:3}});
    }
    return {type:"FeatureCollection",features};
  }
  // 同名の土地を区別するため、輪郭の始点も含めて生成済みの差分を参照。
  function clipRegion(f,stage,pool) {
    if(!stage)return f;
    let p=f.geometry.coordinates;
    while(Array.isArray(p[0]))p=p[0];
    const key=(f.properties.NAME||"")+"@"+p.slice(0,2).map(v=>v.toFixed(5)).join(",");
    if(!Object.hasOwn(stage.cuts,key))return f;
    const id=stage.cuts[key];
    return id==null?null:{...f,geometry:pool[id]};
  }

  function sahel(base,y,source) {
    const {pool,stages}=window.SAHEL;
    const stage=stages.findLast(s=>s.source===source && s.start<=y);
    const entries={
      ghana:["ガーナ王国（ワガドゥ）","Wagadu","現在のモーリタニア南東部とマリ西部に栄えた交易国家。現在のガーナ共和国とは位置が異なる。成立年代と衰退の過程には諸説がある。"],
      soso:["ガーナ旧領（ソソ王国の台頭期）","Soso","ガーナ王国の衰退後にソソが台頭。1235年ごろスンジャタに敗れ、1240年ごろ旧都がマリの支配下に入った。"],
      manding:["マンディング地方の諸勢力","Manding","ニジェール川上流域の諸勢力。単一の統一国家を示すものではない。"],
      mali:["マリ帝国","Mali Empire","1235年ごろスンジャタが建国。マンサ・ムーサの時代にガオとトンブクトゥまで勢力を伸ばした。"],
      late:["マリ帝国（縮小期）","Mali Empire","ソンガイの拡大後も南西部で存続。分裂の時期と領域には諸説がある。"],
      gao:[y>=1464?"ソンガイ帝国":"ガオ王国（ソンガイ）","Songhai","ガオを中心とした勢力。1325年ごろマリの支配下に入り、1400年ごろには再び自立が進んだ。"],
      tuareg:["トンブクトゥ（トゥアレグ勢力圏）","Tuareg",y<1325?"トゥアレグによる創建の伝承がある交易地。":y<1468?"1433〜34年ごろマリから支配を奪い、1468年にソンガイが占領。":"1737年のトヤの戦い以後に強まったトゥアレグの影響を示す。アルマの統治機構も残った。"],
      jenne:["ジェンネ（交易都市）","Jenne","内陸デルタの交易都市。独立性の程度は不明。1470年代初めにソンガイが攻略。"],
      song:["ソンガイ帝国","Songhai","スンニ・アリが1468年にトンブクトゥ、1470年代初めにジェンネを攻略。1591年にモロッコ軍の侵攻で崩壊。"],
      pasha:["トンブクトゥ（モロッコ支配期）","Morocco","1591年の侵攻後に成立した軍政。ニジェール川沿いの主要拠点を示す。"],
      arma:["トンブクトゥ政庁（アルマ）","Arma","モロッコ軍に由来するアルマが統治。17世紀初めから現地での自立が進んだ。"],
      delta:["ジェンネ（内陸デルタ）","Jenne","セグーとマシナの勢力が交代した時期。交易都市の位置を示す。"],
      middle:["ガオ周辺（ニジェール川中流の諸勢力）","Middle Niger","アルマと周辺勢力の影響が交錯した地域。単一政権の領土を示さない。"],
      dendi:["デンディ王国（ソンガイ後継国）","Dendi","モロッコの侵攻後、アスキア王家の一部がニジェール川下流方面で支配を続けた。"]
    };
    const make=(k,g)=>{const [name,key,note]=entries[k];return feature(name,g,key,note+" 境界は推定を含む勢力圏。");};
    const features=[];
    for(const original of base.features){
      const f=clipRegion(original,stage,pool);
      if(!f)continue;
      const n=f.properties.NAME;
      if(y<300 && n==="Empire of Ghana")continue;
      if(y<1240 && (n==="Empire of Ghana" || n==="Ghana"))features.push(make("ghana",f.geometry));
      else if(n==="Segu")features.push(feature(y<1712?"セグー周辺（バンバラ）":"セグー王国（バンバラ）",f.geometry,"Segu","ニジェール川中流域で台頭した勢力。領域は概略。"));
      else features.push(f);
    }
    if(stage)for(const [k,id] of Object.entries(stage.areas))features.push(make(k,pool[id]));
    return {...base,features};
  }

  function americas(base,y,source) {
    const {pool,stages}=window.AMERICAS;
    const stage=stages.findLast(s=>s.source===source && s.start<=y);
    const mexico=y<1535?"スペイン支配下のメキシコ":"ヌエバ・エスパーニャ副王領（スペイン領メキシコ）";
    const peru=y<1542?"スペイン征服期のペルー":"ペルー副王領（スペイン領）";
    const entries={
      teno:["テノチティトラン","Aztec Empire","三都市同盟の結成前。メシカの都市を中心とした範囲。"],
      aztec:["アステカ帝国（三都市同盟）","Aztec Empire","1428年にテノチティトラン、テスココ、トラコパンが結んだ同盟。貢納を受けた地域を含む。1521年にテノチティトランが陥落。"],
      tlax:["トラスカラ","Tlaxcala","アステカの支配を免れ、1519年にスペイン勢力と同盟。"],
      cusco:["クスコ王国（初期インカ）","Inca Empire","帝国の拡大に先立つクスコ盆地の中心域。"],
      inca:["インカ帝国","Inca Empire","1438年ごろからクスコを中心に拡大。1470年ごろチムーの都チャン・チャンを征服。"],
      chimu:["チムー王国（アンデス）","Chimú Empire","ペルー北海岸の王国。1470年ごろインカに征服された。"],
      refuge:["新インカ国家（ビルカバンバ）","Inca Empire","クスコ陥落後も山地で抵抗を続けた勢力。1572年に滅亡。"],
      mexico:[mexico,"Spain","1521年の首都陥落から征服が進み、1535年に副王領が成立。先住民の自治地域を含む。"],
      peru:[peru,"Spain","1530年代にスペインの征服が進み、1542年に副王領が成立。行政上の範囲と実際の支配には差がある。"]
    };
    const make=(k,g)=>{const [name,key,note]=entries[k];return feature(name,g,key,note+" 境界は推定を含む概略。");};
    const features=[];
    for(let f of base.features){
      const n=f.properties.NAME;
      f=clipRegion(f,stage,pool);
      if(!f)continue;
      if(n==="Viceroyalty of New Spain" && y<1821)f=make("mexico",f.geometry);
      if(n==="Viceroyalty of Peru" && y<1819)f=make("peru",f.geometry);
      features.push(f);
    }
    if(stage)for(const [k,id] of Object.entries(stage.areas))features.push(make(k,pool[id]));
    return {...base,features};
  }
  function eastAfrica(base,y,source) {
    const {stages,pool,zones}=window.EAST_AFRICA;
    const stage=stages.find(s=>s.source===source);
    const features=[];
    const add=(key,name,subject,desc)=>features.push(feature(name,pool[stage?.areas[key]??zones[key]],subject,desc));
    const federal=y>=1953 && y<=1962;
    const provisional=y===1991 || y===1992;
    for(const original of base.features){
      const f=clipRegion(original,stage,pool);
      if(!f)continue;
      const n=f.properties.NAME;
      if(n==="Ethiopia" && (federal || provisional)){
        features.push({...f,geometry:pool[zones[federal?"federalRest":"rest"]]});
      }else if(n==="Islamic city-states" && stage){
        features.push(feature("スワヒリ海岸の交易都市群",f.geometry,"Swahili coast","インド洋交易に参加した諸都市。沿岸一帯が単一の国家だったことを示さない。"));
      }else if(n==="Zanzibar" && y<1856){
        features.push(feature("スワヒリ海岸の港市圏",f.geometry,"Swahili coast","オマーンとの交易や支配関係を含む沿岸の概略。個々の都市の帰属には時期による差がある。"));
      }else if(n==="Sultanate of Zanzibar" && y<1856){
        features.push(feature("オマーン勢力圏（東アフリカ沿岸）",f.geometry,"Oman","ザンジバルと対岸の交易拠点を結ぶ勢力圏の概略。"));
      }else features.push(f);
    }
    if(stage?.areas.high!=null){
      if(y<1100)add("high","エチオピア北部高原（アクスム衰退後）","Ethiopian highlands","高原の中心域のみ。王朝交代の時期は不確か。");
      else if(y<1270)add("high","ザグウェ朝エチオピア","Zagwe","ロハ（現在のラリベラ）を中心とした高原の概略。成立年は諸説がある。");
      else add("high","エチオピア帝国（ソロモン朝）","Ethiopia","1270年に成立。北部高原を含む勢力圏の概略。");
    }
    if(y>=1504 && y<=1820)add("nile","フンジ・スルタン国（センナール）","Funj","青ナイル流域を中心に栄えた王国。境界は周辺の従属地域を含む概略。");
    if((y>=1821 && y<1848) || (y>=1878 && y<=1884))
      add("nile","エジプト支配下のスーダン","Egypt","エジプト軍の征服後。ナイル流域を中心にした推定範囲。");
    if(y>=1885 && y<=1898)add("nile","マフディー国家（スーダン）","Mahdiyya","1885年にハルツームを攻略。オムドゥルマンを中心とした中核域の概略。1898年は9月2日の敗北直前。");
    if(y>=1848 && y<=1886){
      const egypt=y>=1875 && y<1885;
      add("harar",egypt?"ハラール（エジプト占領下）":"ハラール首長国",egypt?"Egypt":"Harar","都市周辺のみの推定。1875〜1885年のエジプト占領を経て1887年にメネリクが征服。");
    }else if(y>=1887 && y<1897)add("harar","エチオピア支配下のハラール","Ethiopia","1887年にメネリクが征服。都市周辺の推定範囲。");
    if(y>=1200 && y<1890){
      if(y<1700)add("islands","ザンジバル諸島（スワヒリ交易圏）","Swahili coast","交易圏を示す。各時代の宗主権は一様ではない。");
      else if(y<1856)add("islands","ザンジバル（オマーン勢力圏）","Oman","インド洋交易の拠点。1856年の継承を機にオマーンと分離。");
      else add("islands","ザンジバル・スルタン国","Zanzibar","1856年に統治が分かれ、1861年に分離が確定。1890年にイギリス保護領となった。");
    }
    if(federal)add("federal","エリトリア（エチオピアとの連邦）","Ethiopia","1952年9月15日に連邦成立。1962年11月に自治を廃止。9月1日時点の概略。");
    if(provisional)add("provisional","エリトリア（暫定政府）","Eritrea","1991年に暫定政府成立。1993年に独立。独立時の輪郭を使った実効支配の概略。");
    return {...base,features};
  }
  function historical(base,y,source) {
    if(y>=251 && y<=1825)base=sahel(base,y,source);
    if(y>=1400 && y<1821)base=americas(base,y,source);
    if(y>=951)base=eastAfrica(base,y,source);
    if(y>=-509 && y<=-28)base=mediterranean(base,y,source);
    const features=[], seen=new Set();
    const ef = window.EURASIA_FIXES;
    const efGeom = (k) => ef && ef.ids[k] != null ? ef.pool[ef.ids[k]] : null;
    const efStage = ef?.stages?.findLast(s => s.source === source && s.start <= y);
    const pushEf = (k, name, subj, desc="", cap="") => {
      const g = efGeom(k);
      if (g && g.coordinates && g.coordinates.length) features.push(feature(name, g, subj, desc, cap));
    };
    const europe=y>=1816 && y<=1885;
    const replacements=europe?cuts[source]:null;
    for(const rawFeat of base.features) {
      const f = efStage ? clipRegion(rawFeat, efStage, ef.pool) : rawFeat;
      if (!f) continue;
      const n=f.properties.NAME;
      if (n==="Avars" && y>=805) continue;
      if (source===700 && n==="Uyghurs" && y<744) continue;
      if (source===900 && n==="Uyghurs" && ef) {
        pushEf("westUyghur900", "甘州・天山ウイグル（西ウイグル王国）", "Uyghurs", "840年のウイグル可汗国崩壊後、河西回廊・東部天山に移住して定住王国を築いたウイグル勢力。");
        continue;
      }
      if (source===-100 && n==="Saces" && y>-112 && ef) {
        pushEf("saces_bc100", "サカ（塞族）", "Saces", "中央アジア草原〜セミレチエに活動したイラン系遊牧騎馬民族。");
        continue;
      }
      // === 古代〜近世ユーラシアの年代・境界ズレ補正（Cliopatria・学術歴史地図との整合） ===
      if (source===-2000 && n==="Hittites" && y<-1650) continue;
      if (source===-1000 && n==="Hittites" && y>=-900) {
        features.push(feature("フリギア・新ヒッタイト諸国", f.geometry, "Phrygia", "ヒッタイト帝国崩壊（前1180年頃）後にアナトリア〜北シリアに並立した諸王国。"));
        continue;
      }
      if (source===-400 && n==="Gojoseon" && ef) {
        pushEf("gojoseon400", "古朝鮮", "Gojoseon", "遼東〜朝鮮半島北部に栄えた古代国家。戦国燕の進出後の境界概略。");
        continue;
      }
      if (source===-400 && n==="Achaemenid Empire" && y>=-404 && y<=-343 && ef) {
        pushEf("achNoEgypt400", "アケメネス朝ペルシア", "Achaemenid Empire", "前404〜前343年はエジプト（第28〜30王朝）が一時独立を回復していた時期。");
        pushEf("egypt380", "古代エジプト（第28〜30王朝・自立期）", "Egypt", "前404年にアケメネス朝ペルシアから独立を回復し、前343年の再征服まで続いた最後の現地王朝期。");
        continue;
      }
      if (source===-200 && ["Han","Han Empire","Nan-Yue","Min-Yue"].includes(n) && ef) {
        if (y>=-204 && !seen.has("han200")) {
          pushEf("hanPre111_200", "前漢（都：長安）", "Han", "劉邦が建国した初期前漢の領域。嶺南には南越国、福建には閩越が自立していた。");
          pushEf("nanyue", "南越国", "Nan-Yue", "秦末に趙佗が番禺（広州）を都に建てた嶺南〜ベトナム北部の独立王国（前204〜前111年）。");
          pushEf("minyue", "閩越", "Min-Yue", "福建を中心に自立していた越系王国（前111年に漢の武帝が平定）。");
          seen.add("han200");
        } else if (y<-204 && (n==="Nan-Yue" || n==="Min-Yue")) {
          continue;
        } else if (y<-204) {
          features.push(f);
        }
        continue;
      }
      if (source===-100 && ["Han","Han Empire","Nan-Yue","Min-Yue","Xiongnu"].includes(n) && ef) {
        if (!seen.has("han100")) {
          if (y<=-112) {
            pushEf("hanPre111_100", "前漢（都：長安）", "Han", "武帝による南越・西域遠征直前の前漢領域。");
            pushEf("nanyue", "南越国", "Nan-Yue", "嶺南〜ベトナム北部の独立王国（前111年に前漢が平定）。");
            pushEf("minyue", "閩越", "Min-Yue", "福建周辺の王国（前111年に前漢が平定）。");
            const xg = base.features.find(x=>x.properties.NAME==="Xiongnu");
            if (xg) features.push(xg);
          } else {
            pushEf("hanPost111_100", "前漢（都：長安）", "Han", "武帝の遠征により河西回廊・西域（タリム盆地）・嶺南（旧南越）・楽浪郡まで拡大した版図概略。");
            pushEf("xiongnuPost111_100", "匈奴（きょうど）", "Xiongnu", "前漢の河西回廊進出後にモンゴル高原を中心に抗争を続けた遊牧帝国。");
          }
          seen.add("han100");
        }
        continue;
      }
      if (source===-100 && n==="Mauryan Empire" && ef) {
        pushEf("shunga100", y>=-72?"カーンヴァ朝（マガダ）":"シュンガ朝（マガダ）", "Shunga", "前185年のマウリヤ朝滅亡後、ガンジス川流域を支配した王朝。");
        pushEf("satavahana_bc100", "サータヴァーハナ朝（インド）", "Satavahanihara", "デカン高原を中心に繁栄し東西海上交易を担った王朝。");
        continue;
      }
      if (source===-100 && n==="Kushan Empire" && ef) {
        pushEf("yuezhi_bc100", "大月氏・バクトリア（トハリスタン）", "Yuezhi", "匈奴に追われて中央アジア・バクトリアへ南下した大月氏（クシャーナ朝成立前）。");
        pushEf("indogreek_bc100", "インド・グリーク朝", "Indo-Greek", "メナンドロス1世（ミリンダ王）らギリシア系諸王がガンダーラ〜パンジャーブを支配した王国。");
        continue;
      }
      if ((source===-1 || source===100 || source===200) && (n==="Han" || n==="Han Empire") && ef) {
        const tag = source===-1 ? "bc1" : String(source);
        pushEf(`han_${tag}`, "Han", "Han", "西域都護府（タリム盆地・河西回廊）を含む漢王朝の勢力圏概略。");
        continue;
      }
      if ((source===100 || source===200) && ["Kushan Empire","Saka Kingdom","Suren Kingdom","Magadha"].includes(n) && ef) {
        const tag = String(source);
        if (!seen.has("kushan_"+tag)) {
          pushEf(`kushan_${tag}`, "クシャーナ朝", "Kushan Empire", "バクトリアからガンダーラ・北インドまで広がり、カニシカ王のもとで仏教文化と中継貿易が栄えた大帝国。");
          pushEf(`wkshatrapa_${tag}`, "西クシャトラパ（サカ王朝）", "Saka", "西インド（グジャラート・マールワー）を支配したサカ系王朝。");
          pushEf(`suren_${tag}`, "インド・パルティア王国（スレン朝）", "Suren Kingdom", "イラン東部〜インダス下流周辺の勢力圏。");
          pushEf(`magadha_${tag}`, "マガダ地方諸王朝", "Magadha", "ガンジス川中流域の諸政権。");
          seen.add("kushan_"+tag);
        }
        continue;
      }
      if (source===700 && ["Umayyad Caliphate","Sasanian Empire","Hejaz"].includes(n) && ef) {
        if (!seen.has("caliph700")) {
          if (y<711) {
            features.push(feature("西ゴート王国（推定）", regions.iberia, "Visigothic Kingdom", "711年以前。イベリア半島の西ゴート王国領。"));
            pushEf("caliph700_noIberia", y<661?"正統カリフ（イスラーム帝国）":"ウマイヤ朝", y<661?"Rashidun":"Umayyad Caliphate",
              y<661?"アラビア半島からシリア・エジプト・イラク・イラン高原へ拡大した正統カリフ時代の概略。":"ダマスクスを都にアラビア・イランから北アフリカまで広がったイスラーム世界帝国。");
          } else {
            pushEf("caliph700_full", "ウマイヤ朝", "Umayyad Caliphate", "711年のイベリア半島進出から中央アジア・インダス西岸まで広がったウマイヤ朝最大版図の概略。");
          }
          seen.add("caliph700");
        }
        continue;
      }
      if (source===700 && n==="Karluks" && ef) {
        pushEf("karluks700", "カルルク", "Karluks", "アルタイ山脈〜セミレチエ周辺で活動したテュルク系遊牧勢力。");
        continue;
      }
      if ((source===800 || source===900) && n==="Khazars" && ef) {
        pushEf(`khazars${source}`, "ハザール可汗国", "Khazars", "ヴォルガ下流〜北カフカスを中心に東西交易で栄えた遊牧国家。");
        continue;
      }
      if (source===700 && n==="Koguryo" && y>=669 && ef) {
        if (y>=698) pushEf("balhae700", "渤海（ぼっかい）", "Balhae", "698年に大祚栄が建国し「海東の盛国」と呼ばれた満州東部〜沿海州・朝鮮北部の王国。");
        continue;
      }
      if (source===800 && ["Uyghurs","Parhae"].includes(n) && ef) {
        if (!seen.has("steppe800")) {
          if (y<=840) pushEf("uyghur800", "回鶻（ウイグル可汗国）", "Uyghurs", "744年に突厥を滅ぼしてモンゴル高原を支配し、唐を支えた遊牧帝国（840年崩壊）。");
          pushEf("balhae800", "渤海（ぼっかい）", "Balhae", "唐や日本（渤海使）と活発に交流した「海東の盛国」（698〜926年）。");
          seen.add("steppe800");
        }
        continue;
      }
      if (source===1000 && n==="Pratiharas" && ef) {
        pushEf("pratiharas1000", "プラティーハーラ朝（ラージプート）", "Pratiharas", "北インドのカナウジを中心に栄えたラージプート系王朝。");
        continue;
      }
      if (source===1200 && n==="Mongol Empire" && ef) {
        pushEf("mongol1200", y<1206?"モンゴル高原諸部（統一前夜）":"モンゴル帝国", "Mongol Empire",
          y<1206?"1206年のチンギス・ハン即位直前、モンゴル高原でケレイト・ナイマン・モンゴル部などが抗争していた時期。":"1206年にチンギス・ハンがモンゴル高原を統一して建国した遊牧大帝国。");
        continue;
      }
      if (source===1200 && n==="Kara Khitai Khaganate" && ef) {
        pushEf("karakhitai1200", "西遼（カラ・キタイ）", "Kara Khitai", "遼の皇族・耶律大石が中央アジアに建国した帝国（1124〜1218年）。");
        continue;
      }
      if (source===1200 && n==="Buwayhid Emirates") {
        features.push(feature(y<1194?"セルジューク朝（イラン・イラク諸政権）":"ホラズム・シャー朝", f.geometry, y<1194?"WE_Seljuk":"Khwarazm",
          y<1194?"大セルジューク朝分裂後のイラン・イラク諸政権とアッバース朝カリフ領の概略。":"セルジューク朝を滅ぼしてイラン・中央アジアに広がった大帝国（モンゴル侵攻直前）。"));
        continue;
      }
      if (source===1200 && n==="Fatimid Caliphate" && y>=1171) {
        features.push(feature("アイユーブ朝", f.geometry, "Ayyubid", "1171年にサラーフ・アッディーン（サラディン）がファーティマ朝を廃して建国し、エジプト・シリア・ヒジャーズを統治した王朝。"));
        continue;
      }
      if (source===1200 && n==="Sultanate of Delhi" && y<1206) {
        features.push(feature("ゴール朝", f.geometry, "Ghurid", "アフガニスタンから北インドへ進出し、1206年のデリー・スルタン朝成立の母体となったイスラーム王朝。"));
        continue;
      }
      if ((source===1279 || source===1300) && n==="Ilkhanate" && y<1256) {
        features.push(feature("モンゴル帝国（西方遠征・総督統治期）", f.geometry, "Mongol Empire", "フレグによるイルハン国成立（1256年）以前のモンゴル帝国イラン・西アジア支配域。"));
        continue;
      }
      if (source===1400 && (n==="Ottoman Empire" || n==="Byzantine Empire") && ef) {
        if (!seen.has("byzOtt1400")) {
          if (y<1453) {
            pushEf("byz1400", "東ローマ帝国（ビザンツ帝国）", "Byzantine Empire", "1453年の陥落までコンスタンティノープルとペロポネソス半島などを保持した末期の東ローマ帝国。");
            pushEf("ott1400", "オスマン帝国", "Ottoman Empire", "バルカン半島とアナトリア西部へ拡大中のオスマン帝国（コンスタンティノープル攻略前）。");
          } else {
            features.push(feature("オスマン帝国", f.geometry, "Ottoman Empire"));
          }
          seen.add("byzOtt1400");
        }
        continue;
      }
      if (source===1400 && n==="Seljuk Caliphate") {
        features.push(feature("アナトリア諸侯国（カラマン侯国など）", f.geometry, "Karaman", "ルーム・セルジューク朝崩壊後に中央アナトリアで自立しオスマン帝国・ティムール朝と渡り合ったベイリク（君侯国）。"));
        continue;
      }
      if (source===1400 && n==="Blue Horde" && ef) {
        pushEf("moscow1400", "モスクワ大公国", "Russia", "ドミトリー・ドンスコイ以降キプチャク・ハン国からの自立を進めた北東ルーシの中心国家。");
        pushEf("blueHorde1400", "キプチャク・ハン国（ジョチ・ウルス）", "Golden Horde", "ヴォルガ川下流サライを都にステップとルーシ諸公国に宗主権を及ぼしたモンゴル系ハン国。");
        continue;
      }
      if ((source===1492 || source===1500) && n==="Chagatai Khanate" && ef) {
        pushEf(`chagatai_${source}`, "チャガタイ・ハン国（モグーリスタン）", "Chagatai Khanate", "中央アジア東部（天山・タリム盆地周辺）に存続した後期チャガタイ系ハン国。");
        continue;
      }
      if (source===1500 && (n==="Ottoman Empire" || n==="Mamluke Sultanate") && y>=1517 && ef) {
        if (!seen.has("ott1517")) {
          pushEf("ott1517_1500", "オスマン帝国", "Ottoman Empire", "1517年にセリム1世がマムルーク朝を滅ぼし、エジプト・シリア・聖地メッカ/メディナの保護権を獲得した大帝国。");
          seen.add("ott1517");
        }
        continue;
      }
      if (source===1500 && n==="Emirate of the White Sheep Turks" && y>=1501) {
        features.push(feature("サファヴィー朝ペルシア", f.geometry, "Iran", "1501年にイスマーイール1世が白羊朝を破って建国し十二イマーム派シーア派を国教としたイラン王朝。"));
        continue;
      }
      if ([1600,1650,1700,1715].includes(source) && n==="Khiva Khanate" && ef) {
        if (!seen.has("uzbek_"+source)) {
          pushEf(`khiva_${source}`, "ヒヴァ・ハン国", "Khiva", "ホラズム地方（アム川下流）を中心に栄えたウズベク系ハン国。");
          pushEf(`bukhara_${source}`, "ブハラ・ハン国", "Bukhara", "サマルカンド・ブハラ（マー・ワラー・アンナフル）を中心にシャイバーニー朝・ジャーン朝が統治した中央アジアの主要ハン国。");
          seen.add("uzbek_"+source);
        }
        continue;
      }
      if ((source===1800 || source===1815) && n==="Russian Empire" && y<1858 && ef) {
        if (!seen.has("rusAmur_"+source)) {
          if (europe && source===1815) {
            pushEf("russiaAsiaNoAmur_1815", "Russian Empire", "Russia", "1858年アイグン条約・1860年北京条約以前（外満州・沿海州は清帝国領）。");
          } else {
            pushEf(`russiaNoAmur_${source}`, "ロシア帝国", "Russia", "1858年アイグン条約・1860年北京条約以前（外満州・沿海州は清帝国領、アラスカはロシア領）。");
          }
          seen.add("rusAmur_"+source);
        }
        continue;
      }
      // 四帝統治の管区名を未訳の別国家として扱わない。395年以前は東西も一括表示。
      if((source===300 && n?.startsWith("Rome (")) ||
         (source===400 && y<395 && (n==="Western Roman Empire" || n==="Eastern Roman Empire"))){
        if(!seen.has("Roman Empire")){
          features.push(feature("Roman Empire",republic.imperialRome[source],"Roman Empire",
            "複数の皇帝による分担統治や一時的な分離政権を含め、帝国全体の範囲を概略で表示。"));
          seen.add("Roman Empire");
        }
        continue;
      }
      if(source===-1 && n==="Roman Empire"){
        features.push({...f,geometry:republic.pool[republic.empire]});
        continue;
      }
      // ペラを含む本土だけを分割。西地中海のギリシア植民市は残す。
      if(y>=-500 && (source===-500 || source===-400) && n==="Greek city-states" &&
          f.geometry.type==="MultiPolygon" && f.geometry.coordinates.some(poly=>poly[0].some(([x,z])=>x>21 && x<25 && z>39 && z<42))){
        const stage=y<=-450?"core":y<=-360?"kingdom":"philip";
        const [land,rest]=window.ATLAS.macedon[stage];
        const title=y<=-360?"マケドニア王国":"マケドニア王国（フィリッポス2世）";
        features.push({...f,geometry:rest},feature(title,land,"WE_Macedon",
          "アイガイとペラを中心とする王国。王国の中核とフィリッポス2世の拡張を段階的に示す概略図。"));
        continue;
      }
      if(n==="Empire of Alexander" && y>-323){
        features.push(feature("マケドニア帝国（後継者の分立期）",f.geometry,"WE_Macedon",
          "大王の死後、後継者たちが各地を分割統治。塗りは旧帝国の範囲で、統一された実効支配を示さない。"));
        continue;
      }
      const add=(key,name,subject=name)=>{
        if(regions[key].coordinates.length)features.push(feature(name,regions[key],subject,"独立前後の近い時代の領域を用いた概略。係争地や統治の及ばない地域を含む場合があります。"));
      };
      if(source===1800 && n==="Bundelkhand"){
        if(!seen.has(n)){
          features.push(feature(y<1803?"デリー（マラーター支配下）":"デリー（東インド会社支配下）",regions.delhi1800,y<1803?"Maratha":"United Kingdom","1803年9月に支配が移った。都市周辺の範囲は概略。"),
            feature("北インド諸地域（境界未確定）",regions.rest1800,"India regional","元図はブンデールカンドの範囲を過大に描くため、単一国家への帰属は未確定。"));
        }
        seen.add(n);
        continue;
      }
      // In 1815 the Cape is misnamed, while the islands only have a SUBJECTO.
      if(source===1815 && n==="Dutch East Indies" && f.geometry.coordinates[0][0][0][0]<40){
        features.push(feature("ケープ植民地（英領）",f.geometry,"United Kingdom","1806年にイギリスが再占領。"));
        continue;
      }
      if(source===1815 && !n && f.properties.SUBJECTO==="Dutch East Indies"){
        features.push(feature("オランダ領東インド",f.geometry,"Netherlands","近接年代の概略。各島の実効支配には差がある。"));
        continue;
      }
      if(source===1880 && n==="United States of America" && y<1867){
        if(!seen.has(n)){
          add("usa48","アメリカ合衆国","United States");
          add("alaska","ロシア領アラスカ","Russia");
        }
        seen.add(n);
        continue;
      }
      if(source===1815 && y>=1821 && n==="Viceroyalty of New Spain"){
        add(y<1836?"mex":"mexNoTx",y<1823?"メキシコ第一帝国":"メキシコ","Mexico");
        if(y<1823){
          for(const key of ["Guatemala","Honduras","Nicaragua","Costa Rica"])
            add(key,y===1821?"中央アメリカ（独立直後）":"メキシコ第一帝国",y===1821?"Central America":"Mexico");
          add("El Salvador",y===1821?"中央アメリカ（独立直後）":"サンサルバドル（編入抵抗地域・概略）",y===1821?"Central America":"El Salvador");
          continue;
        }
        if(y>=1836)add("texas",y<1846?"テキサス共和国":"アメリカ合衆国",y<1846?"Texas":"United States");
        for(const [key,jp] of Object.entries({Guatemala:"グアテマラ",Honduras:"ホンジュラス","El Salvador":"エルサルバドル",Nicaragua:"ニカラグア","Costa Rica":"コスタリカ"}))
          add(key,y<1839?"中央アメリカ連邦":jp,y<1839?"Central America":key);
        continue;
      }
      if(source===1815 && y>=1819 && n==="Viceroyalty of Peru"){
        add("chile","チリ","Chile");
        const conf=y>=1837&&y<=1839;
        if(y>=1825)add("bolivia",conf?"ペルー・ボリビア連合":"ボリビア",conf?"Peru-Bolivia":"Bolivia");
        add(y>=1825?"peru":"pe1820",y<1822?"ペルー副王領":conf?"ペルー・ボリビア連合":"ペルー",y<1822?"Spain":conf?"Peru-Bolivia":"Peru");
        continue;
      }
      if(source===1815 && y>=1820 && n==="Viceroyalty of New Granada"){
        if(y<1830)features.push(feature("大コロンビア",f.geometry,"Gran Colombia","独立期の概略。"));
        else for(const [k,jp] of Object.entries({Venezuela:"ベネズエラ",Ecuador:"エクアドル",Colombia:"ヌエバ・グラナダ"}))add(k,jp,k);
        continue;
      }
      if(replacements && Object.hasOwn(replacements,n)){
        if(!seen.has(n) && replacements[n]) {
          if (source===1880 && n==="Russian Empire" && ef) {
            pushEf(y<1860?"russiaAsia_peak":y<1864?"russiaAsia_1860":"russiaAsia_1885", "Russian Empire", "Russia");
          } else {
            features.push({...f,geometry:replacements[n]});
          }
        }
        seen.add(n);
        continue;
      }
      if(source===700 && n==="Umayyad Caliphate" && y<711){
        if(!seen.has(n)){
          features.push(feature("西ゴート王国（推定）",regions.iberia,"Visigothic Kingdom","711年以前。近接年代のイベリア半島部分を分離した概略範囲。"));
          features.push(feature(y<661?"正統カリフ時代（推定）":"ウマイヤ朝",regions.um,y<661?"Rashidun":"Umayyad Caliphate","近接年代の輪郭を利用。征服の進行による差を含む。"));
        }
        seen.add(n);
        continue;
      }
      features.push(f);
    }
    if ((source===1279 || source===1300) && ef) {
      pushEf("korea1279", y<1356?"高麗（元朝服属期）":"高麗", "Korea",
        y<1356?"モンゴル侵攻後に元の駙馬国（従属国）として王権と領土を維持していた時期の高麗。":"恭愍王の反元政策により元朝の干渉から自立を回復した高麗末期。");
    } else if (source===1400 && ef) {
      pushEf("korea1400", y<1392?"高麗":"朝鮮王朝（李氏朝鮮）", "Korea",
        y<1392?"高麗王朝末期。":"1392年に李成桂が建国し漢陽（ソウル）を都とした朝鮮半島の統一王朝。");
    }
    if(europe && y<=1860) features.push(feature(y<1860?"トスカーナ大公国":"サルデーニャ王国",regions.tuscany,y<1860?"Tuscany":"Piedmont","トスカーナの範囲は近接年代の地図に基づく概略。"));
    if(europe) for(const [from,to,n,cap,g] of eu){
      if(from<=y && y<=to && !(n==="Tunisia" && y>=1878)) features.push(feature(europeName(n,y),g,n==="Frankfurt"?"Free City Main":n==="Germany" && y<1867?"Prussia":n,
        "ETH CShapes-Europe。欧州部分の年別復元。小国や従属領は一部統合。",cap));
    }
    const result=shores({type:"FeatureCollection",features:transition(features,y)},y);
    if(y>=1811 && y<=1815){
      // Java and unrelated islands share one MultiPolygon. Split after coastline fixes.
      result.features=result.features.flatMap(f=>{
        if(!["Dutch East Indies","オランダ領東インド"].includes(f.properties.NAME))return [f];
        const java=[],others=[];
        for(const poly of f.geometry.coordinates){
          const isJava=poly[0].every(([x,z])=>x>104 && x<115 && z< -5.6 && z> -9) &&
                       poly[0].some(([x])=>x<112);
          (isJava?java:others).push(poly);
        }
        const split=[];
        if(java.length)split.push(feature("イギリス占領下のジャワ",{type:"MultiPolygon",coordinates:java},"United Kingdom","1811年から1816年までイギリスが占領。"));
        if(others.length)split.push(feature("東インド諸島（統治移行期）",{type:"MultiPolygon",coordinates:others},"East Indies","各島の実効支配は一様ではない。"));
        return split;
      });
    }
    return result;
  }
  function overlays(y,war,items) {
    const result=[];
    for(const p of items){
      if(!war && p.kind==="occupation")continue;
      if(p.id==="em-qing-peak" && y>1850 && y<1860){
        result.push({...p,name:"清帝国（条約による国境変動期）",desc:"近接年代の版図。1858年のアイグン条約による境界変更は概略。"});
        continue;
      }
      if(y<p.from || y>p.to)continue;
      if(p.id==="ww2-italy-north" && y===1943)continue;
      if(p.id==="jp-china-1937"){
        result.push({...p,geometry:regions.north37,name:"日本軍占領地（北平・天津周辺の概略）",capital:"",desc:"1937年夏の占領地。近郊の境界は推定。南京は12月陥落。"});
        continue;
      }
      if(p.id.startsWith("sync1885-egypt") && y>=1882){
        result.push({...p,patron:"United Kingdom",patronJp:"イギリス",name:"エジプト副王領（イギリス占領下）"});
        continue;
      }
      if(p.id.startsWith("sync1885-egypt") && y<1882){
        result.push({...p,name:"エジプト副王領",patron:"Egypt",patronJp:"エジプト",desc:"イギリスによる占領は1882年。"});
        continue;
      }
      if(p.id.startsWith("sync1885-france-tunisi") && y<1881){
        result.push({...p,name:"チュニジア（フサイン朝）",patron:"Tunisia",patronJp:"チュニジア",desc:"フランス保護領化は1881年。"});
        continue;
      }
      if(p.id==="ww2-poland-east-ussr" || (p.id==="em-zheng-taiwan" && y<1662))continue;
      if(p.id.startsWith("sync1885-") && !/^sync1885-(iran|egypt|france-tunisi|france-algeri|morocco|ottoman)/.test(p.id))continue;
      if(p.id.startsWith("sync1885-ottoman")) result.push({...p,geometry:regions.ottoman});
      else if(p.id==="jp-heian"){
        result.push({...p,geometry:regions[p.id],desc:"平安時代の概略図。胆沢城築城は802年。北東北の郡制・支配の範囲は時期により異なる。"},
          {id:"north",name:"北東北（蝦夷の居住域・推定）",kind:"culture",en:"Northern Tohoku",patron:"Emishi",geometry:regions.north,desc:"青森県史に基づき、律令国家の直接統治と区別。現代の県境を便宜的に使用。"});
      }else if(p.id==="med-jin-jurchen" && y>=1215){
        result.push({...p,geometry:regions[p.id],capital:"開封"},
          {id:"beijing",name:"モンゴル帝国（中都周辺・推定）",kind:"warlord",en:"Zhongdu",patron:"Mongol Empire",geometry:regions.beijing,desc:"1215年に中都陥落。現代の北京市域で近似。当時の前線は未確定。"});
      }else result.push(p);
    }
    return result.map(p=>({type:"Feature",properties:p,geometry:p.geometry}));
  }
  return {snapshot,modern,historical,overlays,republicYears};
})();
