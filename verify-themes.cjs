// Run with node verify-themes.cjs. Coordinates are [longitude, latitude].
const assert = require("node:assert/strict");
global.window=global;
for(const f of ["modern-data","faith-data","settlements","themes"])require("./"+f+".js");
const {records,community,contains}=AtlasThemes;
function at(rows,lng,lat){
  return rows.filter(r=>contains(r.geometry,{lat,lng}));
}
for(const name of ["西夏（タングート族）","金王朝（女真族）","フランク族 / フランク王国","マヤ文明（都市国家群）","日本（奈良時代／隼人平定後）"])
  assert(!community(name),name);
for(const name of ["ハン族（北米ユーコン川流域）","蝦夷地（アイヌモシリ）","縄文文化圏","サーミ人"])
  assert(community(name),name);
for(const y of [2010,2020,2026]){
  const faith=records("faith",y);
  assert.equal(faith.length,201);
  assert.equal(new Set(faith.map(r=>r.raw)).size,201);
  for(const [x,y,name] of [[139.7,35.7,"Japan"],[2.35,48.86,"France"],[-53,4,"French Guiana"],
    [55.5,-21.1,"Reunion"],[45.15,-12.8,"Mayotte"],[-61,14.65,"Martinique"],[-61.65,16.15,"Guadeloupe"],
    [-2.12,49.21,"Channel Islands"],[15.31,-4.4,"Democratic Republic of the Congo"]]){
    assert.deepEqual(at(faith,x,y).map(r=>r.raw),[name]);
  }
}
assert(records("faith",2009).every(r=>r.geometry.type==="Point"));
assert(!records("faith",-3000).some(r=>r.tag==="イスラム教"));
assert(records("faith",1200).some(r=>r.name.includes("東大寺")));
assert.equal(at(records("faith",2026),139.7,35.7)[0].tag,"無宗教・所属なし");
assert(records("people",1945).every(r=>r.geometry.type==="Point"));
const people=records("people",2026);
for(const [x,y,name] of [[127.8,26.3,"Japanese"],[127.8,26.3,"Okinawans"],[44,36.2,"Kurds"],[143.91,43.44,"Ainu"]])
  assert(at(people,x,y).some(r=>r.raw===name),name);
assert.equal(people.length,records("people",2021).length);
console.log("分類、居住域の重なり、宗教統計の対応地域・年代を確認。");
