"""Python 3 + Shapely 2. Pass historical-basemaps geojson folder.
CShapes 2.0 (ETH, CC BY-NC-SA 4.0): reuse geometry by name, only store cutouts.
Local powers supplement the territorial dataset, not full surveys of effective control.
"""
import sys, json
from pathlib import Path
import shapely as sh
from shapely.geometry import shape, mapping, Polygon, MultiPolygon, box

root = Path(__file__).parent
baseline = json.loads((Path(sys.argv[1])/'world_1880.geojson').read_bytes())['features']
cs = json.loads((root/'cshapes-data.js').read_text('utf8').split('=',1)[1].strip().rstrip(';'))
old = {f['properties']['NAME']:sh.make_valid(shape(f['geometry'])) for f in baseline}
def active(p,y):
    date = y * 10000 + 901
    return p['S']*10000+p['SM']*100+p['SD'] <= date <= p['E']*10000+p['EM']*100+p['ED']

def parts(g):
    if g.geom_type == 'Polygon':
        return [g] if g.area > .000005 else []
    return [p for s in getattr(g,'geoms',[]) for p in parts(s)]

pool, memo = [], {}
def save(g):
    clean = sh.set_precision(sh.union_all(parts(sh.make_valid(g))),.0001)
    if clean.is_empty:
        return None
    obj = mapping(MultiPolygon(parts(clean)))
    key = json.dumps(obj)
    if key not in memo:
        memo[key] = len(pool)
        pool.append(obj)
    return memo[key]

# These groups replace corresponding old features, never European parent territory.
groups = [
 (1880, 'United States of America|Canada|Mexico|Haiti|Dominican Republic|Guatemala|Belize|Honduras|Nicaragua|El Salvador|Costa Rica|Guadeloupe|Mayas',
        'United States of America|Alaska|Canada|Newfoundland|Mexico|Haiti|Dominican Republic|Guatemala|Belize|Honduras|Nicaragua|El Salvador|Costa Rica|Guadeloupe|Cuba|Puerto Rico|Jamaica|Bahamas|Barbados|Trinidad and Tobago|Martinique'),
 (1884, 'Colombia|Ecuador|Kingdom of Brazil|Venezuela|French Guiana|Dutch Guiana|British Guiana|Bolivia|Peru|Argentina|Chile|Paraguay|Uruguay',
        'Colombia|Ecuador|Brazil|Venezuela|French Guyana|Surinam|Guyana|Bolivia|Peru|Argentina|Chile|Paraguay|Uruguay'),
 (1880, 'Cape Colony|Natal|Transvaal|Orange Free State|Basutoland|Ethiopia|Imerina|Madagascar|Senegal (FR)|Sierra Leone|Gold Coast (GB)|Lagos|Liberia|Portuguese Guinea|Spanish Guinea|Mozambique|Angola (Portugal)|Gabon',
        'Cape Colony|Natal|Transvaal|Orange Free State|Lesotho|Ethiopia|Madagascar (Malagasy)|Senegal|Sierra Leone|Ghana|Lagos|Liberia|Guinea-Bissau|Equatorial Guinea|Mozambique|Angola|Gabon|Cape Verde|Reunion|Mauritius'),
 (1884, '', 'Kamerun|German Togoland|Namibia|Spanish West Africa|British Somaliland (Somaliland Republic)|Djibouti'),
 (1885, 'Congo','Congo|Congo, Democratic Republic of (Zaire)|Botswana|British Bechuanaland|Oil Rivers Protectorate|Eritrea')]
# End dates are limits on using the old outlines; they are not dates of extinction.
until = {'Benin':1896,'Sultanate of Damagaram':1898,'Dahomey':1893,'Asante':1895,
         'Sokoto Caliphate':1902,'Oyo':1892,'Futa Toro':1889,'Futa Jalon':1895,
         'Wassoulou Empire':1897,'Kong Empire':1896,'Tukular Caliphate':1892,
         'Kanem-Bornu':1892,'Wadai Empire':1908,'Zululand':1886,'Swaziland':1893,
         'Barotse':1889,'Sultanate of Zanzibar':1889,'Buganda':1893,'Bunyoro':1893,
         'Rwanda':1896,'Burundi':1895,'Luba':1889,'Lunda':1889,'Kuba':1899,
         'Gambia':1888,'Ivory Coast':1892,'Dendi Kingdom':1897}
# Center the two mislocated polygons on Benin City and Zinder; outlines are estimates.
old['Benin'] = Polygon([(5.03,6.16),(5.26,6.72),(5.8,6.88),(6.37,6.52),(6.17,5.94),(5.48,5.85)])
old['Sultanate of Damagaram'] = Polygon([(8.18,13.69),(8.52,14.78),(9.36,15.06),(10.46,14.57),(10.14,13.59),(9.05,13.28)])
# In these cores, prioritize the local state over overlapping protectorate claims.
priority = {'Benin','Sultanate of Damagaram','Asante','Buganda','Dahomey','Zululand','Kuba','Luba','Lunda'}
cores = {n:old[n] for n in priority}
cores['Asante'] = old['Asante'].intersection(box(-3,6.3,1,8))
cores['Sokoto Caliphate'] = old['Sokoto Caliphate'].intersection(box(4.1,11,9.1,13.6)).difference(old['Sultanate of Damagaram'])
cores['Dahomey'] = old['Dahomey'].intersection(box(.9,6.75,2.5,9))
# Small islands not separately catalogued by CShapes and the Danish dependency.
extras = {n:save(old[n]) for n in ['Netherlands Antilles','Kingdom of Hawaii']}
# Spanish and British source features include Caribbean and European pieces.
# Europe is supplied by CShapes-Europe; retain Canary Islands, remove duplicate parts.
canaries = save(old['Spain'].intersection(box(-19,26,-13,30)))
africa = box(-19,-36,52,23)
cached = {}
stages = {}
for y in range(1880,1916):
    selected = [n for start,_,items in groups if start<=y for n in items.split('|')]
    deleted = [n for start,names,_ in groups if start<=y for n in names.split('|') if n]
    local = {n:g for n,g in cores.items() if y<=until[n]}
    claimed = sh.union_all(list(local.values()))
    cuts, fill, footprint = {}, {}, []
    for i,f in enumerate(cs):
        p=f['properties']
        n=p['NAME']
        if not active(p,max(1886,y)) or (y<1886 and n not in selected):
            continue
        if i not in cached:
            g=sh.make_valid(shape(f['geometry']))
            cached[i]=g if g.intersects(africa) else None
        g=cached[i]
        if g is None:
            continue
        # Around Entoto / Addis Ababa the early line misses today's centre by a few km.
        if n=='Ethiopia' and y<1897:
            g=g.union(Polygon([(38.60,9.16),(38.67,8.93),(38.84,8.93),(38.94,9.12)]))
            cuts[n]=save(g)
        if g.intersects(claimed) and g.intersection(claimed).area>.00001:
            g=g.difference(claimed)
            cuts[n]=save(g)
        footprint.append(g.intersection(africa))
    mask = sh.union_all([p for g in footprint for p in parts(g)])
    if y>=1886:
        # CShapes omits the interior of the peninsula in this period.
        gulf = sh.union_all([sh.make_valid(shape(f['geometry'])) for f in cs
            if f['properties']['NAME'] in ('Oman','Turkey (Ottoman Empire)','United Arab Emirates','Qatar','Kuwait')
            and active(f['properties'],y)])
        for n,end in [('Qatar',1915),('Trucial Oman',1891),('Arabia',1915)]:
            if y<=end:
                rest=old[n].difference(gulf)
                if rest.area>.005:
                    fill[n]=save(rest)
                    gulf=gulf.union(rest)
    occupied = claimed
    for n,end in until.items():
        if y>end:
            continue
        g = sh.union_all(parts(old[n].difference(occupied))).difference(mask) if not occupied.covers(old[n]) else Polygon()
        if n in local:
            g=g.union(local[n])
        occupied=sh.union_all(parts(occupied.union(g)))
        if g.area>.006:
            fill[n]=save(g)
    stage=dict(cuts=cuts,fill=fill)
    if y<1886:
        stage.update(drop=deleted+list(until),add=selected)
    if not stages or stage!=list(stages.values())[-1]:
        stages[y]=stage
data=dict(stages=stages,pool=pool,extras=extras,canaries=canaries)
out=json.dumps(data,separators=(',',':'))
print(len(out),len(pool),list(stages))
(root/'transition.js').write_text('// Generated by build-transition.py. CShapes derivatives CC BY-NC-SA 4.0.\nwindow.TRANSITION = '+out+';\n',encoding='utf8')
