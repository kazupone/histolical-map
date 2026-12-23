// node verify-history.cjs [historical-basemaps の geojson フォルダ]
// データの重複・欠落を調べる。帰属の妥当性は別途史料と照合する。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
global.window = global;
for (const file of ["data","overrides","wartime","puppets-data","cshapes-data","atlas-data","modern-data","mediterranean","americas","sahel","transition","east-africa","shores","eurasia-fixes","history","polity"]) {
  require("./"+file+".js");
}
function contains({type,coordinates},x,y) {
  function inside(ring) {
    let odd=false;
    for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
      const [a,b]=ring[i], [c,d]=ring[j];
      if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) odd=!odd;
    }
    return odd;
  }
  const polygons=type==="Polygon"?[coordinates]:coordinates;
  return polygons.some(rings=>inside(rings[0]) && !rings.slice(1).some(inside));
}
function names(features,x,y) {
  return features.filter(f=>contains(f.geometry,x,y)).map(f=>f.properties.NAME || f.properties.name);
}
for (let year=1886;year<=2019;year++) {
  const features=HistoryMap.modern(year,CSHAPES_FEATURES,false).features;
  assert(features.length>0);
  assert.equal(new Set(features.map(f=>f.properties.NAME)).size,features.length,String(year));
}
for (const [year,x,y,pattern] of [
  [1938,14.05,50.66,/Czechoslovakia/],[1940,24.03,49.84,/ソ連/],[1940,21.01,52.23,/ドイツ/],
  [1940,14.42,50.08,/保護領/],[1940,17.1,48.15,/スロバキア/],[1960,127.8,26.35,/米国/],
  [1972,127.8,26.35,/Japan/],[1991,24.75,59.43,/Russia/],[2026,139.69,35.68,/日本/]
]) {
  const result=names(HistoryMap.modern(year,CSHAPES_FEATURES,true).features,x,y);
  assert.equal(result.length,1,year+" "+result);
  assert.match(result[0],pattern);
}
console.log("1886〜2019年の同名重複なし。近現代の検査地点も合格。");
if (process.argv[2]) {
  const cache=new Map();
  const list=MAP_SNAPSHOTS.filter(t=>t.year<1886);
  require("./verify-places.cjs")(year=>{
    const snap=HistoryMap.snapshot(year,list);
    if(!cache.has(snap.file))cache.set(snap.file,JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    return HistoryMap.historical(cache.get(snap.file),year,snap.year);
  },contains);
  const rome="共和政ローマ", carthage="カルタゴ";
  for(let b=509;b>=27;b--){
    const snap=HistoryMap.snapshot(-b,list);
    if(!cache.has(snap.file))cache.set(snap.file,JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    const features=HistoryMap.historical(cache.get(snap.file),-b,snap.year).features;
    const roman=b===27?"Roman Empire":rome;
    const check=(x,y,owner)=>assert.deepEqual(names(features,x,y),[owner],"BC"+b+" "+x+","+y);
    check(12.49,41.9,roman);
    check(10.32,36.85,b>146?carthage:roman);
    assert.equal(features.some(f=>f.properties.NAME===carthage),b>146);
    check(13.36,38.12,b>241?carthage:roman);
    check(9.1,39.24,b>238?carthage:roman);
    check(15.29,37.07,b>241?"シチリアのギリシア諸都市":b>212?"シュラクサイ王国":roman);
    if(b<=237)check(-.98,37.61,b>209?carthage:roman);
    check(-6.27,36.52,b>206?carthage:roman);
  }
  console.log("紀元前509〜27年のローマ・カルタゴと西地中海の帰属検査に合格。");
  for(const y of [250,260,270,280,290,300,310,320,330,340,350,360,370,380,390,394,395,400]){
    const snap=HistoryMap.snapshot(y,list);
    if(!cache.has(snap.file))cache.set(snap.file,JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    const features=HistoryMap.historical(cache.get(snap.file),y,snap.year).features;
    assert.equal(features.filter(f=>f.properties.NAME==="Roman Empire").length,y<395?1:0);
    for(const [x,z,side] of [[12.49,41.9,"Western"],[2.35,48.85,"Western"],[28.97,41,"Eastern"],[31,30,"Eastern"]]){
      const expected=y<395?"Roman Empire":side+" Roman Empire";
      assert.ok(POLITY_JP_DICT[expected].jp.includes("ローマ"));
      assert.deepEqual(names(features,x,z),[expected],y+" "+x);
    }
  }
  console.log("250〜400年のローマ帝国と東西分裂の表示検査に合格。");
  assert.match(POLITY_JP_DICT["Empire of Alexander"].jp,/マケドニア/);
  for (const y of [-500,-400,-350,-340,-330,-323,-320,-300]) {
    const snap=HistoryMap.snapshot(y,list);
    const file=path.join(process.argv[2],snap.file);
    if (!fs.existsSync(file)) continue;
    const features=HistoryMap.historical(JSON.parse(fs.readFileSync(file)),y,snap.year).features;
    const pella=names(features,22.52,40.76);
    assert.equal(pella.length,1);
    if (y<=-340) {
      assert.match(pella[0],/マケドニア/);
      assert.deepEqual(names(features,23.72,37.98),["Greek city-states"]);
    } else if(y<=-323) {
      assert.equal(pella[0],"Empire of Alexander");
      assert.deepEqual(names(features,44.42,32.54),pella);
    } else if(y===-300) {
      assert.deepEqual(names(features,44.42,32.54),["Seleucid Kingdom"]);
      assert.deepEqual(names(features,31.24,30.04),["Ptolemaic Kingdom"]);
    } else assert.match(pella[0],/後継者/);
  }
  const sahelDates=new Set([1235,1324,1325,1433,1434,1464,1467,1468,1472,1591,1613,1737]);
  for(let y=300;y<=1825;y+=y<1800?10:1)sahelDates.add(y);
  for(const y of sahelDates){
    const snap=HistoryMap.snapshot(y,list);
    if(!cache.has(snap.file))cache.set(snap.file,JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    const features=HistoryMap.historical(cache.get(snap.file),y,snap.year).features;
    function check(x,z,pattern){
      const hits=names(features,x,z);
      assert.equal(hits.length,1,y+" "+x+" "+hits);
      assert.match(hits[0],pattern,y+" "+x+" "+hits);
    }
    if(y<1472)check(-7.97,15.76,y<1200?/ガーナ王国/:y<1240?/ソソ/:/マリ帝国/);
    if(y>=800)check(-.05,16.27,y<1325?/ガオ王国/:y<1400?/マリ帝国/:y<1464?/ガオ王国/:y<1591?/ソンガイ帝国/:y<1613?/モロッコ/:y<1737?/アルマ/:/ガオ周辺/);
    if(y>=1100)check(-3.01,16.77,y<1325?/トゥアレグ/:y<1434?/マリ帝国/:y<1468?/トゥアレグ/:y<1591?/ソンガイ帝国/:y<1613?/モロッコ/:y<1737?/アルマ/:/トゥアレグ/);
    if(y>=1240)check(-4.55,13.9,y<1472?/ジェンネ/:y<1591?/ソンガイ帝国/:y<1613?/モロッコ/:y<1708?/アルマ/:y<1815?/セグー/:/ジェンネ/);
    if(y>=1591)check(1.4,14.2,/デンディ/);
    if(y>=1240 && y<=1670)check(-8.31,11.37,/マリ帝国/);
  }
  console.log("西アフリカの主要地点の検査に合格",sahelDates.size);
  // 中米・アンデス。操作可能な全時点に加え、政権交代の境目も検査する。
  const dates=new Set([1427,1428,1437,1438,1469,1470,1521,1534,1535,1537,1542,1572]);
  for(let y=1400;y<=1823;y+=y<1800?10:1)dates.add(y);
  for(const y of dates){
    const snap=HistoryMap.snapshot(y,list);
    if(!cache.has(snap.file))cache.set(snap.file,JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    const features=HistoryMap.historical(cache.get(snap.file),y,snap.year).features;
    function check(x,z,pattern){
      const hits=names(features,x,z);
      assert.equal(hits.length,1,y+" "+x+" "+hits);
      assert.match(hits[0],pattern,y+" "+x+" "+hits);
    }
    check(-99.13,19.43,y<1428?/テノチティトラン/:y<1521?/アステカ/:y<1535?/スペイン支配/:y<1821?/ヌエバ/:y<1823?/メキシコ第一帝国/:/^メキシコ$/);
    check(-71.97,-13.52,y<1438?/クスコ王国/:y<1534?/インカ帝国/:y<1542?/征服期/:y<1822?/ペルー副王領/:/^ペルー$/);
    if(y<1521)check(-98.24,19.32,/トラスカラ/);
    if(y<1534)check(-79.08,-8.1,y<1470?/Chimú|チムー/:/インカ/);
    if(y>=1537 && y<=1580)check(-73.21,-13.12,y<1572?/新インカ/:/ペルー副王領/);
    if(y===1822){
      check(-90.51,14.63,/メキシコ第一帝国/);
      check(-89.19,13.69,/サンサルバドル/);
    }
  }
  console.log("1400〜1823年のメキシコ・アンデスの検査に合格。");
  for (let year=1800;year<=1885;year++) {
    const snap=HistoryMap.snapshot(year,list);
    if (!cache.has(snap.file)) cache.set(snap.file, JSON.parse(fs.readFileSync(path.join(process.argv[2],snap.file),"utf8")));
    const base=HistoryMap.historical(cache.get(snap.file),year,snap.year).features;
    const custom=HistoryMap.overlays(year,true,PUPPET_STATES);
    for (const [x,y] of [[116.35,39.87],[139.7,35.68]]) assert.equal(names(custom,x,y).length,1,year+" "+x);
    if (year>=1816) for (const [x,y] of [[12.49,41.9],[11.58,48.14],[2.35,48.85]]) {
      assert.equal(names(base,x,y).length,1,year+" "+x);
    }
    if (year===1850) {
      assert.deepEqual(names(base,12.49,41.9),["教皇領"]);
      assert.deepEqual(names(base,11.58,48.14),["バイエルン王国"]);
    }
  }
  const transitionPoints=[
    [-149.9,61.2,"Alaska"],[-100,50,"Canada"],[-100,39,"United States of America"],[-99,19.4,"Mexico"],
    [-82.36,23.12,"Cuba"],[-66.1,18.4,"Puerto Rico"],[-43,72,"Greenland"],[-64.94,18.36,"United States Virgin Islands"],
    [-55,-12,"Brazil"],[-60,-34,"Argentina"],[-69,-49,"Argentina"],[-70,-24,"Chile"],[-75,-8,"Peru"],
    [-79.52,8.98,"Colombia"],[-58.2,6.7,"Guyana"],[-55.2,5.8,"Surinam"],[-52.3,4.9,"French Guyana"],
    [5.62,6.34,"Kingdom of Benin"],[5.24,13.06,"Sokoto Caliphate"],[8.99,13.81,"Sultanate of Damagaram"],
    [-1.62,6.69,"Asante"],[32.58,.31,"Buganda"],[15.31,-4.32,"Congo, Democratic Republic of (Zaire)"],
    [15.26,-4.26,"Congo"],[17,-22,"Namibia"],[31.24,30.05,"Egypt"],[18.45,-33.9,"Cape Colony"],
    [28.04,-26.2,"Transvaal"],[2.1,7.18,"Dahomey"],[9.7,4.05,"Kamerun"],[-16.5,13.4,"Gambia"],
    [3.39,6.45,"Lagos"],[-.19,5.57,"Ghana"],[38.74,9,"Ethiopia"],[47.5,-18.9,"Madagascar (Malagasy)"]
  ];
  for(const year of [1885,1886]){
    const features=year===1886?HistoryMap.modern(year,CSHAPES_FEATURES,true).features:
      [...HistoryMap.historical(cache.get("world_1880.geojson"),year,1880).features.filter(f=>f.properties.atlas),
       ...HistoryMap.overlays(year,true,PUPPET_STATES)];
    for(const [x,z,n] of transitionPoints){
      const expected=year===1885 && n==="Egypt"?"エジプト副王領（イギリス占領下）":n;
      assert.deepEqual(names(features,x,z),[expected],year+" "+n);
    }
  }
  const regions1895=HistoryMap.modern(1895,CSHAPES_FEATURES,true).features;
  assert.deepEqual(names(regions1895,5.62,6.34),["Kingdom of Benin"]);
  assert.deepEqual(names(regions1895,2.1,7.18),["Benin"]);
  assert.match(applyCustomOverrides("Benin","Benin",1895).jp,/ダホメ/);
  assert.match(applyCustomOverrides("Kingdom of Benin","",1895).jp,/ナイジェリア/);
  console.log("1885・1886年の35地点と1895年の両ベニンを確認。");
  console.log("19世紀の基図と日中の補正領域の検査に合格。");
}
