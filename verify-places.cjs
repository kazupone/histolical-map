// Run from verify-history.cjs. Test the Japanese name after filtering and overlays,
// rather than just the name recorded in the source polygon.
module.exports = function verifyPlaces(load,contains){
  const checks=new Map(), sites=new Set();
  function site(name,x,y,periods){
    sites.add(name);
    for(const [years,pattern] of periods){
      for(const year of years){
        if(!checks.has(year))checks.set(year,[]);
        checks.get(year).push({name,x,y,pattern});
      }
    }
  }
  site("アクスム",38.72,14.13,[
    [[100,300,500,700,900],/アクスム王国/],[[1000],/北部高原/],[[1100,1200,1260],/ザグウェ/],
    [[1270,1300,1400,1490,1700,1886,1941,2026],/エチオピア/]]);
  site("ラリベラ",39.05,12.03,[[[1100,1150,1200,1240,1260],/ザグウェ/],[[1270,1300,1400],/ソロモン朝/]]);
  for(const [name,x,y] of [["センナール",33.57,13.55],["ハルツーム付近",32.53,15.6]]){
    site(name,x,y,[
      [[1510,1520,1530,1570,1650,1700,1710,1750,1780,1800,1815,1820],/フンジ/],
      [[1821,1847,1848,1877,1878,1884],/エジプト/],[[1885,1886,1890,1898],/マフディー/],
      [[1899,1955,1956,2026],/スーダン/] ]);
  }
  site("ハラール",42.13,9.31,[[[1848,1874,1885,1886],/首長国/],[[1875,1878,1884],/エジプト/],[[1887,1896,1897,2026],/エチオピア/] ]);
  site("アスマラ",38.93,15.33,[[[1900,1940],/イタリア/],[[1941,1952],/イギリス軍政/],[[1953,1962],/連邦/],
    [[1963,1990],/^エチオピア$/],[[1991,1992],/暫定政府/],[[1993,2026],/^エリトリア$/]]);
  site("アディスアベバ",38.74,9.02,[[[1886,1896,1935,1941,1953,1962,1991,1993,2026],/エチオピア/],[[1936,1940],/イタリア.*エチオピア/] ]);
  site("ザンジバル",39.2,-6.16,[[[1200,1450,1510,1650],/スワヒリ/],[[1710,1800,1815,1855],/オマーン/],
    [[1856,1885,1886,1889],/スルタン国/],[[1890,1963],/イギリス/],[[1964,2020,2021,2026],/タンザニア/] ]);
  site("ケープ東部",25,-33.5,[[[1815,1816,1847,1848,1885,1886],/ケープ/] ]);
  site("バンカ島",106.1,-2.15,[[[1811,1815],/東インド諸島/]]);
  site("ジャカルタ",106.83,-6.2,[[[1650,1700,1799],/東インド会社/],[[1800,1816,1847,1848,1885,1886],/オランダ領東インド/],
    [[1811,1815],/イギリス.*ジャワ/],[[1965,2026],/インドネシア/] ]);
  site("ニューヨーク",-74,40.72,[[[1650,1660],/ニューアムステルダム/],[[1670,1700],/ニューヨーク/],[[1710,1750],/北米植民地/],
    [[1800,1815,1848,1885,1886,1936,1965,2020,2021,2026],/アメリカ合衆国/] ]);
  site("イスタンブール",28.97,41.01,[[[1650,1710,1800,1815,1850,1885,1886,1900],/オスマン/],[[1936,1965,2020,2026],/トルコ/] ]);
  site("クスコ",-71.97,-13.52,[[[1490,1530],/インカ/],[[1550,1710,1800],/ペルー副王領/] ]);
  site("メキシコ市",-99.13,19.43,[[[1490,1520],/アステカ/],[[1550,1800],/ヌエバ/],[[1821,1885,2026],/メキシコ/] ]);
  site("ローマ",12.49,41.9,[[[-300],/共和政/],[[260,350],/ローマ帝国/],[[1490,1700],/教皇/],[[1885,1886,2026],/イタリア/] ]);
  site("北京",116.4,39.9,[[[1490],/明/],[[1700,1885,1886],/清/],[[2026],/中華人民共和国/] ]);
  site("京都",135.77,35.01,[[[1490,1700,1885,1886,2026],/日本/] ]);
  site("シドニー",151.2,-33.86,[[[1885,1886],/ニューサウスウェールズ/],[[1965,2026],/オーストラリア/] ]);
  const errors=[];
  let count=0;
  for(const war of [true,false]){
    const {resolvePolityInfo,shouldDisplayFeature}=createPolityResolver(()=>war);
    for(const [year,points] of checks){
      const map=year>=1886?HistoryMap.modern(year,CSHAPES_FEATURES,war):load(year);
      const land=map.features.filter(f=>shouldDisplayFeature(f.properties,year));
      const overlays=HistoryMap.overlays(year,war,PUPPET_STATES);
      for(const {name,x,y,pattern} of points){
        count++;
        const hits=[];
        for(const f of land){
          const p=f.properties;
          if(contains(f.geometry,x,y))hits.push(resolvePolityInfo(p.NAME,p.SUBJECTO,year).displayName);
        }
        for(const f of overlays)if(contains(f.geometry,x,y))hits.push(f.properties.name);
        if(hits.length!==1 || !pattern.test(hits[0])){
          const type=!hits.length?"空白":hits.length>1?"重複":"国名不一致";
          errors.push([type,year,name,x,y,war?"戦時ON":"戦時OFF",hits.join(" / "),pattern].join(" "));
        }
      }
    }
  }
  if(errors.length)throw Error(errors.join("\n"));
  console.log("地名・座標検査合格",sites.size,"地点",checks.size,"時点",count,"件（戦時表示ON/OFF）");
};
