"""Build eurasia-fixes.js and clean overlapping overlays in puppets-data.js.
Run: python build-eurasia-fixes.py <historical-basemaps-geojson-dir>
"""
import json
import sys
from pathlib import Path
import shapely as sh
from shapely.geometry import shape, mapping, MultiPolygon, Polygon, box

geo_dir = Path(sys.argv[1])
app_dir = Path(__file__).parent

def load_geo(name):
    return json.loads((geo_dir / name).read_text("utf-8"))["features"]

def polygons(g):
    if g is None or g.is_empty:
        return []
    if g.geom_type == "Polygon":
        return [g] if g.area > 0.00001 else []
    return [p for sub in getattr(g, "geoms", []) for p in polygons(sub)]

def clean(g):
    if g is None or g.is_empty:
        return MultiPolygon()
    pts = polygons(sh.make_valid(g))
    if not pts:
        return MultiPolygon()
    u = sh.set_precision(sh.union_all(pts, grid_size=0.0001), 0.0001)
    return MultiPolygon(polygons(sh.make_valid(u)))

def diff(a, b):
    return clean(sh.difference(clean(a), clean(b), grid_size=0.0001))

def uni(*gs):
    valid = [clean(g) for g in gs if g is not None and not g.is_empty]
    return clean(sh.union_all(valid, grid_size=0.0001)) if valid else MultiPolygon()

def inter(a, b):
    return clean(sh.intersection(clean(a), clean(b), grid_size=0.0001))

pool = []
pool_idx = {}

def round_coords(coords):
    if isinstance(coords[0], (int, float)):
        return [round(coords[0], 4), round(coords[1], 4)]
    return [round_coords(c) for c in coords]

def save(g):
    g = clean(g)
    if g.is_empty:
        return None
    mp = mapping(MultiPolygon(polygons(g)))
    mp["coordinates"] = round_coords(mp["coordinates"])
    k = json.dumps(mp, separators=(",", ":"))
    if k not in pool_idx:
        pool_idx[k] = len(pool)
        pool.append(mp)
    return pool_idx[k]

def union_by_name(feats, names):
    if isinstance(names, str):
        names = (names,)
    geoms = [sh.make_valid(shape(f["geometry"])) for f in feats
             if f.get("geometry") and f.get("properties", {}).get("NAME") in names]
    return clean(sh.union_all(geoms)) if geoms else MultiPolygon()

def feat_key(f):
    p = f["geometry"]["coordinates"]
    while isinstance(p[0], list):
        p = p[0]
    return (f["properties"].get("NAME") or "") + "@" + f"{p[0]:.5f},{p[1]:.5f}"

# 1. Load puppets-data.js and cshapes-data.js
puppets_path = app_dir / "puppets-data.js"
puppets_raw = puppets_path.read_text("utf-8")
puppets_prefix = puppets_raw.split("=", 1)[0] + "= "
puppets = json.loads(puppets_raw.split("=", 1)[1].strip().rstrip(";"))

cs = json.JSONDecoder().raw_decode((app_dir / "cshapes-data.js").read_text("utf-8").split("=", 1)[1].lstrip())[0]
atlas_obj = json.JSONDecoder().raw_decode((app_dir / "atlas-data.js").read_text("utf-8").split("=", 1)[1].lstrip())[0]
rus_1815_cut = clean(shape(atlas_obj["cuts"]["1815"]["Russian Empire"]))

def puppet_geom(pid):
    for p in puppets:
        if p["id"] == pid:
            return clean(shape(p["geometry"]))
    return MultiPolygon()

# Clean up puppets-data.js overlaps & add Khalkha (1640-1680)
w1279 = load_geo("world_1279.geojson")
w1300 = load_geo("world_1300.geojson")
w600 = load_geo("world_600.geojson")
w700 = load_geo("world_700.geojson")

daiviet_geom = uni(union_by_name(w1279, "Đại Việt"), union_by_name(w1300, "Đại Việt"))
koguryo_geom = uni(union_by_name(w600, "Koguryo"), union_by_name(w700, "Koguryo"))
ah_1914 = uni(*[
    shape(f["geometry"]) for f in cs
    if f["properties"]["NAME"] == "Austria-Hungary" and f["properties"]["S"] <= 1915 <= f["properties"]["E"]
])

new_puppets = []
puppets = [p for p in puppets if p["id"] not in ("med-tang-early", "em-khalkha", "tibet-independent")]

for p in puppets:
    pid = p["id"]
    if pid == "med-tang-peak":
        full_tang = clean(shape(p["geometry"]))
        early_tang = diff(full_tang, koguryo_geom)
        p_early = dict(p)
        p_early["id"] = "med-tang-early"
        p_early["name"] = "唐帝国（初唐・太宗〜高宗前期）"
        p_early["en"] = "Tang Dynasty - Early (618-667)"
        p_early["from"] = 620
        p_early["to"] = 660
        p_early["geometry"] = mapping(MultiPolygon(polygons(early_tang)))
        new_puppets.append(p_early)

        p_peak = dict(p)
        p_peak["name"] = "唐帝国（盛唐・最大版図）"
        p_peak["from"] = 670
        p_peak["to"] = 750
        p_peak["geometry"] = mapping(MultiPolygon(polygons(full_tang)))
        new_puppets.append(p_peak)
    elif pid in ("med-mongol-1240", "med-mongol-1260", "med-yuan"):
        g = diff(shape(p["geometry"]), daiviet_geom)
        p2 = dict(p)
        p2["geometry"] = mapping(MultiPolygon(polygons(g)))
        new_puppets.append(p2)
    elif pid == "ww1-east-1915":
        g = diff(shape(p["geometry"]), ah_1914)
        p2 = dict(p)
        p2["geometry"] = mapping(MultiPolygon(polygons(g)))
        new_puppets.append(p2)
    else:
        new_puppets.append(p)

# Add Khalkha (Outer Mongolia 1640-1680) between Northern Yuan (to 1630) and Qing incorporation (1690)
n_yuan_g = puppet_geom("em-northern-yuan")
q1650_g = puppet_geom("em-qing-1650")
q1670_g = puppet_geom("em-qing-1670")
dzungar_g = uni(*[shape(p["geometry"]) for p in new_puppets if "dzungar" in p["id"]])
khalkha_g = diff(diff(diff(inter(n_yuan_g, box(87.0, 42.2, 121.0, 53.8)), q1650_g), q1670_g), dzungar_g)
if not khalkha_g.is_empty:
    new_puppets.append({
        "id": "em-khalkha",
        "name": "ハルハ（外モンゴル諸部）",
        "en": "Khalkha Mongols (Outer Mongolia)",
        "kind": "warlord",
        "from": 1640,
        "to": 1680,
        "patron": "Mongol Empire",
        "patronJp": "外モンゴル",
        "capital": "イフ・フレー（ウランバートル）",
        "color": None,
        "desc": "北元解体後、外モンゴル高原を支配したトシェート・ハーン、チェチェン・ハーン、ジャサクト・ハーンのハルハ三部。1688年のジュンガル侵攻を経て1691年ドロン・ノールの会盟で清朝の支配下に入った。",
        "geometry": mapping(MultiPolygon(polygons(khalkha_g)))
    })

puppets = new_puppets
puppets_path.write_text(
    "// Updated by build-eurasia-fixes.py\nwindow.PUPPET_STATES = "
    + json.dumps(puppets, ensure_ascii=False, separators=(",", ":"))
    + ";\n",
    encoding="utf-8",
)
print("Updated puppets-data.js, count:", len(puppets))

# Re-fetch updated helper geometries
def pgeom(pid):
    for p in puppets:
        if p["id"] == pid:
            return clean(shape(p["geometry"]))
    return MultiPolygon()

out = {}

# --- A. BC400: Gojoseon minus Warring States Yan & Independent Egypt (404-343 BCE) ---
w_bc400 = load_geo("world_bc400.geojson")
yan_g = pgeom("warring-yan")
goj_400 = diff(union_by_name(w_bc400, "Gojoseon"), yan_g)
ach_400 = union_by_name(w_bc400, "Achaemenid Empire")
egypt_box = Polygon([(24.5, 22.0), (34.2, 22.0), (34.9, 27.8), (33.8, 31.6), (24.5, 31.6)])
egypt_380 = inter(ach_400, egypt_box)
ach_no_eg_400 = diff(ach_400, egypt_box)
out["gojoseon400"] = save(goj_400)
out["egypt380"] = save(egypt_380)
out["achNoEgypt400"] = save(ach_no_eg_400)

# --- B. BC200 & BC100: Nanyue, Minyue, Peak Western Han (Hexi + Tarim + Lelang), Shunga/Satavahana, Yuezhi/Indo-Greek ---
w_bc200 = load_geo("world_bc200.geojson")
w_bc100 = load_geo("world_bc100.geojson")
w_bc1 = load_geo("world_bc1.geojson")
w_100 = load_geo("world_100.geojson")
w_200 = load_geo("world_200.geojson")

han_bc200 = union_by_name(w_bc200, ("Han", "Han Empire"))
han_bc100 = union_by_name(w_bc100, ("Han", "Han Empire"))
nanyue_raw = uni(union_by_name(w_bc100, "Nan-Yue"), union_by_name(w_bc200, "Nan-Yue"))
minyue_raw = uni(union_by_name(w_bc100, "Min-Yue"), union_by_name(w_bc200, "Min-Yue"))
lingnan_poly = Polygon([(105.0, 18.0), (117.0, 18.0), (117.0, 23.8), (114.2, 25.0), (109.5, 25.2), (106.0, 23.5)])
nanyue_full = diff(uni(nanyue_raw, inter(han_bc100, lingnan_poly)), minyue_raw)
han_pre111_bc200 = diff(diff(han_bc200, nanyue_full), minyue_raw)
han_pre111_bc100 = diff(diff(han_bc100, nanyue_full), minyue_raw)

# Tarim Basin + Hexi Corridor (Western Regions Protectorate)
tang_tarim = inter(pgeom("med-tang-peak"), box(74.5, 35.8, 102.5, 43.2))
han_100_g = union_by_name(w_100, ("Han", "Han Empire"))
xiongnu_bc100 = union_by_name(w_bc100, "Xiongnu")
lelang_g = inter(han_100_g, box(124.0, 37.8, 128.0, 41.0))
han_west_corridor = uni(tang_tarim, inter(han_100_g, box(92.0, 36.5, 105.0, 42.5)))

han_post111_bc100 = uni(han_bc100, nanyue_full, minyue_raw, han_west_corridor, lelang_g)
xiongnu_post111_bc100 = diff(xiongnu_bc100, han_post111_bc100)

out["nanyue"] = save(nanyue_full)
out["minyue"] = save(minyue_raw)
out["hanPre111_200"] = save(han_pre111_bc200)
out["hanPre111_100"] = save(han_pre111_bc100)
out["hanPost111_100"] = save(han_post111_bc100)
out["xiongnuPost111_100"] = save(xiongnu_post111_bc100)
saces_bc100 = diff(union_by_name(w_bc100, "Saces"), han_post111_bc100)
out["saces_bc100"] = save(saces_bc100)

# Merge Western Regions (Hexi + Tarim) cleanly into Han for world_bc1, world_100, world_200
for tag, feats in [("bc1", w_bc1), ("100", w_100), ("200", w_200)]:
    hg = union_by_name(feats, ("Han", "Han Empire"))
    others = uni(*[
        shape(f["geometry"]) for f in feats
        if f.get("geometry") and f["properties"].get("NAME") in ("Parthia", "Parthian Empire", "Xiongnu", "Southern Xiongnu", "Saka Kingdom")
    ])
    merged_han = uni(hg, diff(han_west_corridor, others))
    out[f"han_{tag}"] = save(merged_han)

# BC100 India & Bactria
maurya_bc100 = union_by_name(w_bc100, "Mauryan Empire")
shunga_100 = inter(maurya_bc100, box(70.0, 21.3, 96.0, 32.0))
satavahana_bc100 = diff(maurya_bc100, box(70.0, 21.3, 96.0, 32.0))
kushan_bc100 = union_by_name(w_bc100, "Kushan Empire")
yuezhi_bc100 = diff(inter(kushan_bc100, box(55.0, 34.6, 82.0, 43.0)), han_post111_bc100)
indogreek_bc100 = diff(diff(diff(kushan_bc100, box(55.0, 34.6, 82.0, 43.0)), shunga_100), satavahana_bc100)
out["shunga100"] = save(shunga_100)
out["satavahana_bc100"] = save(satavahana_bc100)
out["yuezhi_bc100"] = save(yuezhi_bc100)
out["indogreek_bc100"] = save(indogreek_bc100)

# --- C. AD100 & AD200: Kushan Empire (Bactria - Gandhara - Mathura/Delhi) & Western Kshatrapas ---
for tag, feats in [("100", w_100), ("200", w_200)]:
    parthia_g = union_by_name(feats, ("Parthia", "Parthian Empire"))
    han_g = shape(pool[out[f"han_{tag}"]])
    sat_g = union_by_name(feats, "Satavahanihara")
    kal_g = union_by_name(feats, "Kalinga")
    saka_raw = union_by_name(feats, "Saka Kingdom")
    w_kshatrapa = diff(inter(saka_raw, box(66.0, 14.0, 79.5, 26.2)), sat_g)
    kushan_base = uni(
        inter(kushan_bc100, box(61.5, 25.5, 81.0, 41.2)),
        inter(union_by_name(feats, "Suren Kingdom"), box(63.0, 26.2, 78.0, 36.0)),
        inter(union_by_name(feats, "Magadha"), box(74.0, 25.5, 81.5, 31.5)),
    )
    kushan_core = diff(kushan_base, uni(parthia_g, han_g, w_kshatrapa, sat_g, kal_g))
    suren_rem = diff(union_by_name(feats, "Suren Kingdom"), uni(kushan_core, parthia_g))
    magadha_rem = diff(union_by_name(feats, "Magadha"), uni(kushan_core, kal_g, sat_g))
    out[f"kushan_{tag}"] = save(kushan_core)
    out[f"wkshatrapa_{tag}"] = save(w_kshatrapa)
    out[f"suren_{tag}"] = save(suren_rem)
    out[f"magadha_{tag}"] = save(magadha_rem)

# --- D. AD700 & AD800: Rashidun/Umayyad unification + Silla/Balhae + Uyghur/Balhae split ---
um_700 = union_by_name(w700, "Umayyad Caliphate")
hej_700 = union_by_name(w700, "Hejaz")
sas_700 = union_by_name(w700, "Sasanian Empire")
iberia_box = box(-10.5, 35.9, 3.5, 44.0)
iberia_700 = inter(um_700, iberia_box)
caliph_full = uni(um_700, hej_700, sas_700)
caliph_no_iberia = diff(caliph_full, iberia_700)
out["caliph700_full"] = save(caliph_full)
out["caliph700_noIberia"] = save(caliph_no_iberia)

silla_700 = union_by_name(w700, "Silla")
tang_peak_g = pgeom("med-tang-peak")
balhae_700 = diff(union_by_name(w700, "Koguryo"), uni(tang_peak_g, silla_700))
out["balhae700"] = save(balhae_700)
karluks_700 = diff(union_by_name(w700, "Karluks"), tang_peak_g)
out["karluks700"] = save(karluks_700)

w900 = load_geo("world_900.geojson")
kyiv_900 = union_by_name(w900, "Kyivan Rus")
vbulg_900 = union_by_name(w900, "Volga Bulgars")
mag_900 = union_by_name(w900, "Magyars")
khazars_900 = diff(union_by_name(w900, "Khazars"), uni(kyiv_900, vbulg_900, mag_900))
out["khazars900"] = save(khazars_900)
w_uyghur_900 = diff(inter(union_by_name(w900, "Uyghurs"), box(85.0, 36.0, 104.0, 44.8)), pgeom("med-liao-early"))
out["westUyghur900"] = save(w_uyghur_900)

w800_feats = load_geo("world_800.geojson")
khazars_800 = diff(union_by_name(w800_feats, "Khazars"), union_by_name(w800_feats, "Magyars"))
out["khazars800"] = save(khazars_800)

w800 = load_geo("world_800.geojson")
uyghur_raw = union_by_name(w800, "Uyghurs")
parhae_raw = union_by_name(w800, "Parhae")
tibet_800 = pgeom("med-tibet-peak")
tang_late_g = pgeom("med-tang-late")
manchuria_box = box(122.5, 39.0, 136.5, 48.2)
balhae_800 = diff(uni(parhae_raw, inter(uyghur_raw, manchuria_box)), uni(tang_late_g, union_by_name(w800, "Silia")))
uyghur_800 = diff(uyghur_raw, uni(manchuria_box, tibet_800, tang_late_g))
out["balhae800"] = save(balhae_800)
out["uyghur800"] = save(uyghur_800)

# --- E. AD1000: Pratiharas minus Palas ---
w1000 = load_geo("world_1000.geojson")
palas_1000 = union_by_name(w1000, "Palas")
prat_1000 = diff(union_by_name(w1000, "Pratiharas"), palas_1000)
out["pratiharas1000"] = save(prat_1000)

# --- F. AD1200: Mongol minus Jin, Kara-Khitai minus Jin/Xia ---
w1200 = load_geo("world_1200.geojson")
jin_g = pgeom("med-jin-jurchen")
xia_g = pgeom("med-western-xia")
mongol_1200 = diff(union_by_name(w1200, "Mongol Empire"), uni(jin_g, xia_g))
karakhitai_1200 = diff(union_by_name(w1200, "Kara Khitai Khaganate"), uni(jin_g, xia_g, mongol_1200))
out["mongol1200"] = save(mongol_1200)
out["karakhitai1200"] = save(karakhitai_1200)

# --- G. AD1279, AD1300, AD1400: Restore Korea (Goryeo / early Joseon), Constantinople (pre-1453), Muscovy (1400) ---
w1492 = load_geo("world_1492.geojson")
korea_base = union_by_name(w1492, ("Korea", "Joseon", "Choson"))
if korea_base.is_empty:
    korea_base = union_by_name(w1200, ("Korea", "Koryo", "Goryeo"))
yuan_g = pgeom("med-yuan")
ming_early_g = pgeom("em-early-ming")
korea_1279 = diff(korea_base, yuan_g)
korea_1400 = diff(korea_base, ming_early_g)
out["korea1279"] = save(korea_1279)
out["korea1400"] = save(korea_1400)

w1400 = load_geo("world_1400.geojson")
ott_1400_raw = union_by_name(w1400, "Ottoman Empire")
byz_1400_raw = union_by_name(w1400, "Byzantine Empire")
const_box = box(28.45, 40.92, 29.15, 41.35)
const_piece = inter(ott_1400_raw, const_box)
byz_1400 = uni(byz_1400_raw, const_piece)
ott_1400 = diff(ott_1400_raw, const_box)
out["byz1400"] = save(byz_1400)
out["ott1400"] = save(ott_1400)

blue_1400_raw = union_by_name(w1400, "Blue Horde")
moscow_1300 = union_by_name(w1300, ("Principality of Moscow", "Muscovy", "Moscow"))
if moscow_1300.is_empty:
    moscow_1300 = inter(blue_1400_raw, box(34.8, 54.2, 41.2, 57.8))
else:
    moscow_1300 = uni(moscow_1300, inter(blue_1400_raw, box(35.2, 54.5, 40.5, 57.5)))
novg_1400 = union_by_name(w1400, ("Principality of Novgorod", "Novgorod"))
pl_1400 = union_by_name(w1400, ("Poland-Lithuania", "Polish-Lithuanian Commonwealth", "Polish–Lithuanian Commonwealth", "Lithuania", "Poland"))
moscow_1400 = diff(moscow_1300, uni(novg_1400, pl_1400))
blue_1400 = diff(blue_1400_raw, moscow_1400)
out["moscow1400"] = save(moscow_1400)
out["blueHorde1400"] = save(blue_1400)

# --- H. AD1492 & AD1500: Clip Chagatai Khanate strictly to Central Asia / Moghulistan + 1517 Ottoman Egypt/Levant ---
w1500 = load_geo("world_1500.geojson")
ming_mid_g = pgeom("em-mid-ming")
nyuan_g = pgeom("em-northern-yuan")
for tag, feats in [("1492", w1492), ("1500", w1500)]:
    chag_raw = union_by_name(feats, "Chagatai Khanate")
    chag_clean = diff(inter(chag_raw, box(60.0, 34.0, 96.0, 49.0)), uni(nyuan_g, ming_mid_g))
    out[f"chagatai_{tag}"] = save(chag_clean)
ott_1517 = uni(union_by_name(w1500, "Ottoman Empire"), union_by_name(w1500, "Mamluke Sultanate"))
out["ott1517_1500"] = save(ott_1517)

# --- I. AD1600, 1650, 1700, 1715: Split Khiva (Khwarazm) vs Bukhara Khanate (Transoxiana) ---
for y in (1600, 1650, 1700, 1715):
    feats = load_geo(f"world_{y}.geojson")
    kh_raw = union_by_name(feats, "Khiva Khanate")
    khiva_part = inter(kh_raw, box(48.0, 37.5, 61.6, 46.5))
    bukhara_part = diff(kh_raw, box(48.0, 37.5, 61.6, 46.5))
    out[f"khiva_{y}"] = save(khiva_part)
    out[f"bukhara_{y}"] = save(bukhara_part)

# --- J. AD1800 & AD1815: Clip Qing Outer Manchuria out of Russian Empire before 1858 Aigun Treaty ---
qing_peak_g = pgeom("em-qing-peak")
for y in (1800, 1815):
    feats = load_geo(f"world_{y}.geojson")
    rus_eurasia = uni(*[shape(f["geometry"]) for f in feats
                        if f.get("geometry") and f["properties"].get("NAME") == "Russian Empire"
                        and shape(f["geometry"]).bounds[2] > 0])
    rus_alaska = uni(*[shape(f["geometry"]) for f in feats
                       if f.get("geometry") and f["properties"].get("NAME") == "Russian Empire"
                       and shape(f["geometry"]).bounds[2] <= 0])
    rus_clipped = uni(diff(rus_eurasia, qing_peak_g), rus_alaska)
    out[f"russiaNoAmur_{y}"] = save(rus_clipped)
out["russiaAsiaNoAmur_1815"] = save(diff(rus_1815_cut, qing_peak_g))
rus_1880_cut = clean(shape(atlas_obj["cuts"]["1880"]["Russian Empire"]))
out["russiaAsia_peak"] = save(diff(rus_1880_cut, qing_peak_g))
out["russiaAsia_1860"] = save(diff(rus_1880_cut, pgeom("em-qing-1860")))
out["russiaAsia_1885"] = save(diff(rus_1880_cut, pgeom("em-qing-1885")))

# --- K. Universal neighbor-vs-overlay border clipper across all pre-1886 snapshots ---
SNAPS = [
    (-3000, "world_bc3000.geojson"), (-2000, "world_bc2000.geojson"), (-1500, "world_bc1500.geojson"),
    (-1000, "world_bc1000.geojson"), (-500, "world_bc500.geojson"), (-400, "world_bc400.geojson"),
    (-323, "world_bc323.geojson"), (-300, "world_bc300.geojson"), (-200, "world_bc200.geojson"),
    (-100, "world_bc100.geojson"), (-1, "world_bc1.geojson"), (100, "world_100.geojson"),
    (200, "world_200.geojson"), (300, "world_300.geojson"), (400, "world_400.geojson"),
    (500, "world_500.geojson"), (600, "world_600.geojson"), (700, "world_700.geojson"),
    (800, "world_800.geojson"), (900, "world_900.geojson"), (1000, "world_1000.geojson"),
    (1100, "world_1100.geojson"), (1200, "world_1200.geojson"), (1279, "world_1279.geojson"),
    (1300, "world_1300.geojson"), (1400, "world_1400.geojson"), (1492, "world_1492.geojson"),
    (1500, "world_1500.geojson"), (1530, "world_1530.geojson"), (1600, "world_1600.geojson"),
    (1650, "world_1650.geojson"), (1700, "world_1700.geojson"), (1715, "world_1715.geojson"),
    (1783, "world_1783.geojson"), (1800, "world_1800.geojson"), (1815, "world_1815.geojson"),
    (1880, "world_1880.geojson"),
]
WINDOWS = [
    (-361, -335, -400), (-149, -147, -200), (-50, -28, -100), (451, 475, 400),
    (642, 660, 700), (711, 750, 700), (1497, 1525, 1500), (1750, 1775, 1715),
    (1800, 1814, 1800), (1815, 1847, 1815), (1848, 1885, 1880),
]

def pick_snap(y):
    for a, b, s in WINDOWS:
        if a <= y <= b:
            return s
    return min(SNAPS, key=lambda t: abs(t[0] - y))[0]

def active_overlay_ids(y):
    ids = []
    for p in puppets:
        if p.get("kind") == "occupation":
            continue
        pid = p["id"]
        if pid == "em-qing-peak" and 1850 < y < 1860:
            ids.append(pid)
            continue
        if y < p["from"] or y > p["to"]:
            continue
        if pid == "em-zheng-taiwan" and y < 1662:
            continue
        if pid.startswith("sync1885-") and not any(
            pid.startswith("sync1885-" + k) for k in ("iran", "egypt", "france-tunisi", "france-algeri", "morocco", "ottoman")
        ):
            continue
        ids.append(pid)
    return tuple(sorted(ids))

puppet_geom_cache = {p["id"]: clean(shape(p["geometry"])) for p in puppets}
# Use regions overrides for jp-heian, med-jin-jurchen, sync1885-ottoman where applicable
if "ottoman" in atlas_obj.get("regions", {}):
    puppet_geom_cache["__ottoman_reg__"] = clean(shape(atlas_obj["regions"]["ottoman"]))

selectable_years = list(range(-3000, 1800, 10)) + list(range(1800, 1886))
stages = []
snap_files = dict(SNAPS)
snap_cache = {}

# Group contiguous runs of (source, active_ids)
prev_key = None
runs = []
for y in selectable_years:
    s = pick_snap(y)
    aids = active_overlay_ids(y)
    k = (s, aids)
    if k != prev_key:
        runs.append((s, y, aids))
        prev_key = k

mask_cuts_cache = {}
SKIP_GENERIC = ("hunter", "gatherer", "farmer", "pastoral", "nomad", "culture", "aboriginal")

for s, start_y, aids in runs:
    if not aids:
        stages.append({"source": s, "start": start_y, "cuts": {}})
        continue
    ck = (s, aids)
    if ck not in mask_cuts_cache:
        if s not in snap_cache:
            snap_cache[s] = load_geo(snap_files[s])
        gs = []
        for pid in aids:
            if pid.startswith("sync1885-ottoman") and "__ottoman_reg__" in puppet_geom_cache:
                gs.append(puppet_geom_cache["__ottoman_reg__"])
            else:
                gs.append(puppet_geom_cache[pid])
        mask = uni(*gs)
        mb = mask.bounds
        cuts = {}
        if not mask.is_empty:
            for f in snap_cache[s]:
                g_raw = f.get("geometry")
                n = (f.get("properties", {}).get("NAME") or "").strip()
                if not g_raw or not n:
                    continue
                nl = n.lower()
                if any(w in nl for w in SKIP_GENERIC):
                    continue
                # Skip features already custom-handled in history.js
                if (s in (1800, 1815) and n == "Russian Empire") or (s in (1492, 1500) and n == "Chagatai Khanate"):
                    continue
                if (s == 1200 and n in ("Mongol Empire", "Kara Khitai Khaganate")) or (s == 800 and n in ("Uyghurs", "Parhae")):
                    continue
                if (s == 700 and n in ("Koguryo", "Karluks", "Umayyad Caliphate", "Sasanian Empire", "Hejaz")):
                    continue
                sg = shape(g_raw)
                b = sg.bounds
                if b[2] <= mb[0] or mb[2] <= b[0] or b[3] <= mb[1] or mb[3] <= b[1]:
                    continue
                sg_c = clean(sg)
                if sg_c.is_empty:
                    continue
                # Intersect only with overlays whose bbox overlaps this feature (maximizes pool reuse across Japan-only sub-stages!)
                local_gs = [og for og in gs if not (b[2] <= og.bounds[0] or og.bounds[2] <= b[0] or b[3] <= og.bounds[1] or og.bounds[3] <= b[1])]
                if not local_gs:
                    continue
                local_mask = uni(*local_gs)
                ia = inter(sg_c, local_mask).area
                if ia > 0.02:
                    rem = diff(sg_c, local_mask)
                    cuts[feat_key(f)] = save(rem)
        mask_cuts_cache[ck] = cuts
    stages.append({"source": s, "start": start_y, "cuts": mask_cuts_cache[ck]})

print("Overlay clip stages:", len(stages), "unique masks:", len(mask_cuts_cache))

payload = json.dumps({"pool": pool, "ids": out, "stages": stages}, separators=(",", ":"))
(app_dir / "eurasia-fixes.js").write_text(
    "// Generated by build-eurasia-fixes.py\nwindow.EURASIA_FIXES = " + payload + ";\n",
    encoding="utf-8",
)
print("Generated eurasia-fixes.js! Pool size:", len(pool), "Bytes:", len(payload))
