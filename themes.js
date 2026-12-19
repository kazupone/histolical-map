// The date windows select illustrative sites, not the lifetime of a belief or people.
window.AtlasThemes = (() => {
  const pew="https://www.pewresearch.org/religion/feature/religious-composition-by-country-2010-2070/";
  const eth="https://icr.ethz.ch/data/epr/geoepr/";
  const unesco="https://whc.unesco.org/en/list/";
  const faiths=["キリスト教","イスラム教","無宗教・所属なし","仏教","ヒンドゥー教","ユダヤ教","その他の宗教","古代メソポタミア信仰","古代エジプト信仰","古代ギリシア信仰","マヤの信仰","インカの信仰","シク教"];
  const colors=["#3466cd","#128755","#88929e","#e8b124","#e36928","#924ac7","#cf5281","#ae5e40","#c09435","#349cb5","#228276","#a3547b","#da483a"];
  const sanctuaries=[
    [-3000,-400,31.32,45.64,7,"ウルクの神域","https://whc.unesco.org/document/169032#page=100"],
    [-3000,300,29.85,31.25,8,"メンフィスと墓地遺跡",86],
    [-800,390,38.48,22.50,9,"デルフィのアポロン神域",393],
    [-700,2026,31.778,35.235,5,"エルサレム",148],
    [-250,2026,24.696,84.99,3,"ブッダガヤの大菩提寺",1056],
    [100,2026,25.31,83.01,4,"ヴァーラーナシー","https://whc.unesco.org/en/tentativelists/6526/"],
    [330,2026,31.778,35.23,0,"エルサレム・聖墳墓教会",148],
    [500,2026,34.56,112.47,3,"洛陽・龍門石窟",1003],
    [630,2026,21.42,39.83,1,"メッカ巡礼","https://whc.unesco.org/en/tentativelists/1829/"],
    [700,2026,31.778,35.235,1,"エルサレム・岩のドーム",148],
    [760,2026,34.69,135.84,3,"奈良・東大寺",870],
    [800,1200,20.68,-88.57,10,"チチェン・イツァ",483],
    [950,2026,42.88,-8.54,0,"サンティアゴ・デ・コンポステーラ",347],
    [1250,2026,12.03,39.05,0,"ラリベラの岩窟教会群",18],
    [1400,2026,16.77,-3,1,"トンブクトゥのモスク群",119],
    [1450,1532,-13.52,-71.98,11,"クスコの神殿群",273],
    [1610,2026,31.62,74.88,12,"アムリトサル・黄金寺院","https://whc.unesco.org/archive/2005/whc05-29com-inf08B1e.pdf#page=108"]
  ];
  const communities=[
    [-3000,-1600,-18.48,-70.31,"チンチョーロ文化（アリカ）","https://whc.unesco.org/document/189320"],
    [1300,2026,36.44,-105.55,"タオス・プエブロ",492],
    [1500,2026,67.05,-51.8,"イヌイット（グリーンランド西部）",1557],
    [1600,2026,67.3,17.6,"サーミ人（ラポニア）",774],
    [1700,2026,5.3,37.4,"コンソの人々（エチオピア）",1333],
    [1800,2026,-38.14,176.25,"マオリ・テアラワ（ロトルア）","https://teara.govt.nz/en/te-arawa"],
    [1900,2026,42.56,141.36,"アイヌ（白老）","https://ainu-upopoy.jp/"]
  ];
  const translations={
    "Chinese (Han)":"漢民族",Chinese:"華人",Tibetans:"チベット人",Uyghur:"ウイグル人",Uighurs:"ウイグル人",Manchu:"満洲族",Mongolians:"モンゴル人",Mongols:"モンゴル人",Japanese:"日本人",Okinawans:"沖縄の人々（琉球）",Ainu:"アイヌ",Koreans:"朝鮮民族",Taiwanese:"台湾人","Indigenous/Aboriginal Taiwanese":"台湾原住民族",Zhuang:"チワン族",Miao:"ミャオ族",Yi:"イ族","Hui (proper)":"回族",Hui:"回族",Bai:"ペー族",Yao:"ヤオ族",Thai:"タイ人",Malay:"マレー人",Javanese:"ジャワ人",Khmer:"クメール人",Vietnamese:"ベトナム人","Kinh (Vietnamese)":"キン族",Shan:"シャン族",Hmong:"モン族",Balinese:"バリ人",Papuans:"パプア人",
    "Sunni Arabs":"スンナ派アラブ人","Shi'a Arabs":"シーア派アラブ人",Afrobrazilians:"アフリカ系ブラジル人",Kurds:"クルド人",Persians:"ペルシア人",Turks:"トルコ人",Turkish:"トルコ系",Assyrians:"アッシリア人",Berbers:"ベルベル人（アマジグ）",Pashtuns:"パシュトゥーン人",Bengali:"ベンガル人",Armenians:"アルメニア人",Kazakh:"カザフ人",Kazakhs:"カザフ人",Uzbeks:"ウズベク人",Tajiks:"タジク人",Tatars:"タタール人",Chechens:"チェチェン人",Russians:"ロシア人",Ukrainians:"ウクライナ人",Poles:"ポーランド人",Germans:"ドイツ人",French:"フランス人",Spanish:"スペイン人",Basques:"バスク人",Catalans:"カタルーニャ人",Scots:"スコットランド人",Welsh:"ウェールズ人",English:"イングランド人",Greeks:"ギリシア人",Serbs:"セルビア人",Croats:"クロアチア人",Albanians:"アルバニア人",Hungarians:"ハンガリー人",Italians:"イタリア人",
    Tuareg:"トゥアレグ人",Zulu:"ズールー人",Xhosa:"コサ人",Yoruba:"ヨルバ人",Igbo:"イボ人",Oromo:"オロモ人",Somali:"ソマリ人",Hutu:"フツ",Tutsi:"ツチ",Dinka:"ディンカ",Nuer:"ヌエル",San:"サン",Maya:"マヤ人",Aymara:"アイマラ人",Quechua:"ケチュア人",Mapuche:"マプチェ人","American Indians":"アメリカ先住民","Indigenous peoples":"先住民族","African Americans":"アフリカ系アメリカ人",Latinos:"ラテン系",Whites:"白人",Blacks:"黒人",Mestizos:"メスティーソ","English speakers":"英語話者","French speakers":"フランス語話者"
  };
  const historicNames={
    "Dapenkeng culture":"大坌坑文化","Dakapeng culture":"大坌坑文化","Yamnaya culture":"ヤムナヤ文化",
    "Chinchorro culture":"チンチョーロ文化","Pampas cultures":"パンパの諸文化","Hallstatt culture":"ハルシュタット文化",
    "Hopewell Culture":"ホープウェル文化","Urnfield cultures":"骨壺墓地文化","Karasuk culture":"カラスク文化",
    "Aboriginal Tasmanians":"タスマニア先住民","Australian aboriginal hunter-gatherers":"オーストラリア先住民",
    "Taiwanese Tribes":"台湾原住民族","Tungusic Tribes":"ツングース系諸民族","Berber Tribes":"ベルベル諸部族",
    "Tuareg Nomadic Tribes":"トゥアレグ人","Baltic tribes":"バルト系諸部族","Slavonic tribes":"スラヴ諸部族",
    "Slavic tribes":"スラヴ諸部族",Taino:"タイノ人",Innu:"イヌ（Innu・カナダ東部）",Boethuk:"ベオスック",Mapuche:"マプチェ",
    Shuar:"シュアール",Shona:"ショナ人",Nguni:"ングニ諸民族",Ovimbundu:"オヴィンブンド人",
    Teke:"テケ人",Yaka:"ヤカ人",Malays:"マレー人",Navaho:"ナバホ",Pawnee:"ポーニー",
    Cheyenne:"シャイアン",Kiowa:"カイオワ",Crow:"クロウ",Arapaho:"アラパホ",Shoshoni:"ショショーニ",
    Blackfoot:"ブラックフット",Mandan:"マンダン",Ute:"ユート",Caddo:"カドー",Osage:"オセージ",
    Yavapai:"ヤヴァパイ",Miwok:"ミウォク",Pomo:"ポモ",Zuni:"ズニ",Modoc:"モドック",
    "Northern Paiute":"北部パイユート","Southern Paiute":"南部パイユート",Pima:"ピマ",Xhosa:"コサ人"
  };
  function historicName(raw,resolved){
    if(Object.hasOwn(historicNames,raw))return historicNames[raw];
    if(/^(Jōmon|Yayoi|Ainu|Ainus)$/.test(raw))return null; // local Japanese overlays
    if(/諸部族|諸民族|遊牧民|先住民/.test(resolved))return resolved;
    return / (culture[s]?|tribes|peoples)$/i.test(raw.trim())?raw:null;
  }
  function community(name,kind) {
    if (/^(倭国|西夏)|帝国|王国|王朝|諸国|都市国家|共和国|連邦|政権|植民地|保護領|ハン国/.test(name)) return false;
    return kind==="culture" || /文化|文明|(?:人|族)(?:$|（)|^(蝦夷|隼人|アイヌモシリ|イヌイット)/.test(name);
  }
  function point(lat,lng){return {type:"Point",coordinates:[lng,lat]};}
  const link=id=>typeof id==="number"?unesco+id+"/":id;
  const countries=RECENT_MAP.versions["v5.1.2"];
  const jp=new Map(countries.map(([n,j])=>[n,j]));
  const geographicNames={
    Bahamas:"バハマ",Surinam:"スリナム",Czechoslovakia:"チェコスロバキア","Italy/Sardinia":"イタリア",
    Serbia:"セルビア","Macedonia (FYROM/North Macedonia)":"北マケドニア",Yugoslavia:"ユーゴスラビア",
    "Bosnia-Herzegovina":"ボスニア・ヘルツェゴビナ",Rumania:"ルーマニア",
    "Belarus (Byelorussia)":"ベラルーシ","Cote D'Ivoire":"コートジボワール",Congo:"コンゴ共和国",
    "Congo, Democratic Republic of (Zaire)":"コンゴ民主共和国地域","Tanzania (Tanganyika)":"タンザニア地域",
    Zanzibar:"ザンジバル","Zimbabwe (Rhodesia)":"ジンバブエ地域","Madagascar (Malagasy)":"マダガスカル",
    "Iran (Persia)":"イラン","Turkey (Ottoman Empire)":"トルコ","Yemen (Arab Republic of Yemen)":"イエメン",
    "Kyrgyz Republic":"キルギス","Myanmar (Burma)":"ミャンマー","Sri Lanka (Ceylon)":"スリランカ",
    "Cambodia (Kampuchea)":"カンボジア","Vietnam, Republic of":"南ベトナム"
  };
  // Pew reports the five overseas departments separately from metropolitan France.
  function statisticalAreas(){
    const units=[];
    const names={France:"フランス","French Guiana":"フランス領ギアナ",Martinique:"マルティニーク",
      Guadeloupe:"グアドループ",Reunion:"レユニオン",Mayotte:"マヨット"};
    const islands=[];
    const parts={};
    for(const [n,j,id] of countries){
      const g=RECENT_MAP.pool[id];
      if(n==="France"){
        for(const poly of g.coordinates){
          const [lon,lat]=poly[0][0];
          const region=lat>40?"France":lon>50?"Reunion":lon>40?"Mayotte":
            lat<10?"French Guiana":lat<15?"Martinique":"Guadeloupe";
          (parts[region] ||= []).push(poly);
        }
      }else if(n==="Jersey"||n==="Guernsey"){
        islands.push(...(g.type==="Polygon"?[g.coordinates]:g.coordinates));
      }else units.push([n,j,g]);
    }
    for(const [n,coordinates] of Object.entries(parts))units.push([n,names[n],{type:"MultiPolygon",coordinates}]);
    units.push(["Channel Islands","チャンネル諸島",{type:"MultiPolygon",coordinates:islands}]);
    return units;
  }
  const statistical=statisticalAreas();
  function records(mode,y){
    const result=[];
    if(mode==="faith"){
      if(y>=2010){
        const year=y>=2020?2020:2010;
        for(const [n,j,geometry] of statistical){
          const share=FAITH_SHARES[year][n];
          if(!share)continue;
          const [a,x,b,z]=share;
          result.push({geometry,name:j,raw:n,tag:faiths[a],color:colors[a],
            desc:year+"年の推計　"+faiths[a]+" "+x+"% ／ "+faiths[b]+" "+z+"%。色は最多の区分。国教や全住民の信仰を示すものではありません。",url:pew});
        }
      }else for(const [start,end,lat,lng,i,name,id] of sanctuaries){
        if(y>=start&&y<=end)result.push({geometry:point(lat,lng),name,tag:faiths[i],color:colors[i],url:link(id),
          desc:"この時代に関係する聖地・祭祀遺跡の例。周囲の住民の信仰や、施設の継続的な使用を示すものではありません。"});
      }
    }else{
      if(y>=1946){
        for(const [from,to,raw,n,id,wide] of SETTLEMENTS.rows){
          if(Math.min(y,2021)<from||Math.min(y,2021)>to)continue;
          const area=n==="Russia (Soviet Union)"?(y<=1991?"ソ連":"ロシア"):
            n==="Vietnam, Democratic Republic of"?(y<1976?"北ベトナム":"ベトナム"):
            geographicNames[n]||jp.get(n)||n;
          result.push({geometry:SETTLEMENTS.pool[id],name:(translations[raw]||raw)+" · "+area,raw,tag:wide?"全国分布":"居住域",url:eth,
            desc:"GeoEPRの政治的に重要な集団の分布例。言語・宗教などの区分も含みます。多数派や排他的領土を示すものではありません。",wide});
        }
      }
      for(const [start,end,lat,lng,name,id] of communities)if(y>=start&&y<=end)
        result.push({geometry:point(lat,lng),name,tag:"関連地点",url:link(id),desc:"集落・遺跡や文化的なつながりのある場所の一例。居住範囲や集団の存続期間は示していません。"});
    }
    return result;
  }
  // Include holes and multi-part areas when listing overlapping groups.
  function contains(g,{lat,lng}){
    function inside(ring){
      let hit=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [x,y]=ring[i],[a,b]=ring[j];
        if((y>lat)!==(b>lat)&&lng<(a-x)*(lat-y)/(b-y)+x)hit=!hit;
      }
      return hit;
    }
    if(g.type==="Point")return g.coordinates[0]===lng&&g.coordinates[1]===lat;
    return (g.type==="Polygon"?[g.coordinates]:g.coordinates).some(poly=>inside(poly[0])&&!poly.slice(1).some(inside));
  }
  return {records,community,contains,historicName};
})();
