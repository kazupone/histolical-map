"""Build with Python 3 + Shapely 2. Pass the historical-basemaps geojson folder.
Chronology and maps: see the credits in index.html. Hand-drawn masks are
approximate phases of expansion, not surveyed frontiers.
"""
import json
import sys
from pathlib import Path
import shapely as sh
from shapely.geometry import shape, mapping, MultiPolygon, Polygon, box

root = Path(sys.argv[1])
base = {y: json.loads((root / f'world_{y}.geojson').read_bytes())['features']
        for y in [800,900,1000,1100,1200,1279,1300,1400,1492,1500,1530,1600,1650,1700,1715,1783,1800,1815]}
pool, indices, stages = [], {}, []

def polygons(g):
    if g.geom_type == 'Polygon':
        return [g] if g.area > 0.000001 else []
    return [p for sub in getattr(g, 'geoms', []) for p in polygons(sub)]

def clean(g):
    return sh.set_precision(sh.union_all(polygons(sh.make_valid(g))), 0.00001)

def save(g):
    g = clean(g)
    if g.is_empty:
        return None
    data = mapping(MultiPolygon(polygons(g)))
    key = json.dumps(data)
    if key not in indices:
        indices[key] = len(pool)
        pool.append(data)
    return indices[key]

def land(y, name):
    return clean(sh.union_all([sh.make_valid(shape(f['geometry'])) for f in base[y]
                               if f['properties']['NAME'] == name]))

# Reuse the same source name + first vertex key as the Mediterranean clips.
def key(f):
    p = f['geometry']['coordinates']
    while isinstance(p[0], list):
        p = p[0]
    return (f['properties']['NAME'] or '') + '@' + f'{p[0]:.5f},{p[1]:.5f}'

# Keep control of the Niger trading centres separate from the wider outlines.
gao = Polygon([(-.99,16.45),(-.64,16.94),(.21,16.93),(.91,15.48),(1.46,14.77),(.79,14.45),(-.13,15.6)])
timbuktu = Polygon([(-4.16,16.21),(-3.56,17.12),(-2.34,17.24),(-1.37,16.82),(-1.69,16.22),(-3.03,16.12)])
jenne = Polygon([(-5.15,14.23),(-4.49,14.46),(-4.14,13.91),(-4.73,13.37)])
bend = Polygon([(-5.34,14.2),(-4.69,15.49),(-4.1,16.6),(-3.38,17.2),(-.35,17.57),(.68,16.89),
                (1.01,15.17),(.32,15.01),(-.55,16),(-2.88,15.87),(-3.62,14.4),(-4.51,13.36)])
river = clean(sh.union_all([bend,gao,timbuktu,jenne]))
old = land(1200,'Mali')
heart = land(1650,'Mali')
mali = land(1400,'Mali')
song = land(1500,'Songhai')
dendi = land(1650,'Songhai')
# Keep the southern Manding core after Songhai gains the middle Niger.
south = heart.union(old).intersection(mali)
west = Polygon([(-19,9),(-19,20),(-6,20),(-4.8,17),(-3.8,15),(-4.4,12),(-6,9)])
for start, source in [(800,800),(851,900),(951,1000),(1051,1100),(1100,1100),(1151,1200),
                      (1200,1200),(1235,1200),(1240,1279),(1290,1300),(1325,1300),(1351,1400),
                      (1400,1400),(1434,1400),(1447,1492),(1468,1492),(1472,1492),(1492,1492),(1497,1500),
                      (1526,1530),(1566,1600),(1591,1600),(1613,1600),(1626,1650),(1676,1700),
                      (1708,1715),(1737,1715),(1776,1783),(1800,1800),(1815,1815)]:
    areas, cuts = {}, {}
    if start < 1325 or 1400 <= start < 1468:
        areas['gao'] = gao
    if 1100 <= start < 1325 or 1434 <= start < 1468:
        areas['tuareg'] = timbuktu
    if 1240 <= start < 1472:
        areas['jenne'] = jenne
    if start < 1240:
        if start >= 951:
            areas['manding' if start < 1235 else 'mali'] = old
        if start >= 1200:
            areas['soso'] = land(1200,'Ghana').intersection(box(-11,13,-5,16.7)).difference(old)
    elif start < 1492:
        if start >= 1468:
            areas['song'] = river.difference(jenne) if start < 1472 else river
        span = mali.intersection(west) if start < 1290 else mali.intersection(
            Polygon([(-19,9),(-19,20),(-4.6,20),(-2.5,15),(-2,12),(-5,9)])) if start < 1325 else mali
        if start >= 1400:
            span = span.intersection(box(-19,9,-.94,21))
        areas['mali'] = span.difference(sh.union_all(list(areas.values())))
    elif start < 1591:
        empire = land(source,'Songhai')
        areas['song'] = empire.union(river)
        remnant = land(source,'Mali').union(south) if start < 1526 else south
        areas['late'] = remnant.difference(areas['song'])
    else:
        areas['dendi'] = dendi if start < 1708 else land(min(source,1800),'Songhai')
        if start == 1815:
            areas['delta'] = jenne
        if start < 1708:
            areas['late' if start < 1676 else 'manding'] = heart
        elif source == 1715:
            areas['manding'] = land(source,'Mali')
        territory = river.difference(areas['dendi'])
        if start >= 1708:
            territory = territory.intersection(box(-6,15.6,2,18))
        if start >= 1737:
            areas['tuareg'] = timbuktu
            territory = territory.difference(timbuktu)
        areas['pasha' if start < 1613 else 'arma' if start < 1737 else 'middle'] = territory
    cover = clean(sh.union_all(list(areas.values())))
    assert abs(sum(clean(g).area for g in areas.values()) - cover.area) < .002
    sh.prepare(cover)
    for f in base[source]:
        n = f['properties']['NAME']
        if n in ('Mali','Songhai','Arma') or (n == 'Ghana' and start >= 1200):
            cuts[key(f)] = None
            continue
        g = shape(f['geometry'])
        if n == 'Morocco' and source in (1650,1700):
            cuts[key(f)] = save(clean(g).difference(box(-15,10,5,21)))
            continue
        if not cover.intersects(g):
            continue
        g = clean(g)
        if g.intersection(cover).area > .000001:
            cuts[key(f)] = save(g.difference(cover))
    stages.append(dict(start=start, source=source, areas={k:save(v) for k,v in areas.items()}, cuts=cuts))
    print(start, len(cuts), len(pool))
out = json.dumps(dict(pool=pool, stages=stages), separators=(',',':'),ensure_ascii=False)
Path(__file__).with_name('sahel.js').write_text('// Generated by build-sahel.py\nwindow.SAHEL = '+out+';\n', encoding='utf8')
