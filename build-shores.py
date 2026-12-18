"""Python 3 / Shapely 2. Arguments: historical-basemaps folder, Natural Earth 10m admin-1 GeoJSON.
Only add missing land at specific port cities. No change to land borders.
"""
import json, sys
from pathlib import Path
import shapely as sh
from shapely.geometry import shape, mapping, box, Point, MultiPolygon

root=Path(__file__).parent
def data(name):
    return json.JSONDecoder().raw_decode((root/name).read_text('utf8').split('window.',1)[1].split('=',1)[1].strip())[0]
def parts(g):
    if g.geom_type=='Polygon':
        return [g] if g.area>.0000002 else []
    return [p for child in getattr(g,'geoms',[]) for p in parts(child)]
def key(g):
    p=g['coordinates']
    if g['type']=='Polygon':
        p=[p]
    r=p[0][0]
    return ','.join(map(str,[len(p),len(r),round(r[0][0]*10000),round(r[0][1]*10000),round(r[1][0]*10000),round(r[1][1]*10000)]))

provinces=json.loads(Path(sys.argv[2]).read_bytes())['features']
def land(names,bounds):
    return sh.union_all([sh.make_valid(shape(f['geometry'])) for f in provinces if f['properties']['name'] in names]).intersection(box(*bounds)).simplify(.0006)
masks={
 'ny':land(['New York'],[-74.04,40.69,-73.86,40.88]),
 'bosporus':land(['Istanbul'],[28.88,40.96,29.03,41.09]),
 'bangka':land(['Bangka-Belitung'],[105,-3.4,106.9,-1.4]),
 'java':land(['Jakarta Raya'],[106.68,-6.33,106.98,-6.08]),
 'isles':land(['Zanzibar South and Central','Kaskazini-Unguja','Zanzibar West','Kusini-Pemba','Kaskazini-Pemba'],[39,-6.6,40,-4.8])
}
for k,pt in zip(masks,[(-74,40.72),(28.97,41.01),(106.1,-2.15),(106.83,-6.2),(39.2,-6.16)]):
    print(k,masks[k].covers(Point(pt)))
masks['javaBangka']=masks['java'].union(masks['bangka'])
patches, pool, memo = {},[],{}
def add(obj,k):
    g=sh.make_valid(shape(obj))
    m=masks[k]
    delta=sh.set_precision(sh.union_all(parts(m.difference(g))),.00001)
    if delta.is_empty:
        return
    out=mapping(MultiPolygon(parts(delta)))
    s=json.dumps(out)
    if s not in memo:
        memo[s]=len(pool)
        pool.append(out)
    id=key(obj)
    if id in patches:
        assert patches[id]==memo[s],id
    patches[id]=memo[s]
for y in [1650,1700,1715,1783,1800,1815,1880]:
    for f in json.loads((Path(sys.argv[1])/f'world_{y}.geojson').read_bytes())['features']:
        n=f['properties']['NAME'] or f['properties'].get('SUBJECTO')
        if n in ['New Amsterdam','British American colonies','United States','United States of America']:
            add(f['geometry'],'ny')
        if n in ['Dutch East Indies','Netherlands Indies']:
            if shape(f['geometry']).intersects(masks['bangka']):
                add(f['geometry'],'javaBangka' if shape(f['geometry']).intersects(masks['java']) else 'bangka')
            elif shape(f['geometry']).intersects(masks['java']):
                add(f['geometry'],'java')
atlas=data('atlas-data.js')
add(atlas['regions']['usa48'],'ny')
for a,b,n,c,g in atlas['eu']:
    if n=='Ottoman Empire':
        add(g,'bosporus')
keys={'United States of America':'ny','Turkey (Ottoman Empire)':'bosporus','Turkey':'bosporus',
      'Tanzania (Tanganyika)':'isles','United Republic of Tanzania':'isles','Zanzibar':'isles','Indonesia':'java'}
for f in data('cshapes-data.js'):
    n=f['properties']['NAME']
    if n in keys and (n!='Tanzania (Tanganyika)' or f['properties']['E']>=1964):
        if n=='Tanzania (Tanganyika)' and not shape(f['geometry']).intersects(masks['isles']):
            continue
        add(f['geometry'],keys[n])
recent=data('modern-data.js')
for version in recent['versions'].values():
    for n,_,i in version:
        if n in keys:
            add(recent['pool'][i],keys[n])
east=data('east-africa.js')
add(east['pool'][east['zones']['islands']],'isles')
print(len(patches),len(pool))
(root/'shores.js').write_text('// Coastline patches from Natural Earth and historical maps. CShapes derivatives CC BY-NC-SA 4.0.\nwindow.SHORES = '+json.dumps(dict(pool=pool,patches=patches),separators=(',',':'))+';\n',encoding='utf8')
