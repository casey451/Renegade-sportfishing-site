#!/usr/bin/env python3
"""The drawn map on /info/ (DESIGN-DECISIONS §2.6): the real shoreline around H&M Landing as one SVG path.

Source: U.S. Census Bureau TIGERweb, "Areal Hydrography" (public domain, no attribution needed on the page).
The water polygons (Pacific, San Diego Bay, the yacht basins) are merged, projected to metres around the
landing, clipped to the frame, simplified to about 12 m and written to src/data/harbor-map.json as a path in
a 1600 x 900 box. Not part of the build: run it again only if the frame should change.
Needs: python3, shapely. Usage (from site/): python3 scripts/make_map.py [hydro.geojson]
"""
import json, math, os, sys, urllib.parse, urllib.request
from shapely.geometry import shape, box
from shapely.ops import unary_union
from shapely.affinity import affine_transform

SITE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
LAT0, LON0 = 32.7237, -117.2243          # H&M Landing, 2803 Emerson St
FRAME = (-4100, -1750, 3100, 2300)       # metres east and south of the landing; 16:9. The middle 4:3 (phones) keeps the ocean in view
W = 1600
URL = 'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/1/query?' + urllib.parse.urlencode({
    'geometry': '-117.29,32.68,-117.14,32.77', 'geometryType': 'esriGeometryEnvelope', 'inSR': 4326,
    'spatialRel': 'esriSpatialRelIntersects', 'outFields': 'NAME', 'outSR': 4326, 'f': 'geojson'})

data = json.load(open(sys.argv[1]) if len(sys.argv) > 1 else urllib.request.urlopen(URL, timeout=60))
water = unary_union([shape(f['geometry']).buffer(0) for f in data['features']])
kx, ky = 111320 * math.cos(math.radians(LAT0)), 110574
water = affine_transform(water, [kx, 0, 0, -ky, -LON0 * kx, LAT0 * ky])
x0, y0, x1, y1 = FRAME
s = W / (x1 - x0)
# clip a little outside the frame so the cut edges fall outside the picture and only real shoreline is stroked
water = water.intersection(box(x0 - 400, y0 - 400, x1 + 400, y1 + 400)).simplify(12).buffer(0)

def ring(r):
    pts = [(round((x - x0) * s), round((y - y0) * s)) for x, y in r.coords[:-1]]
    out = [pts[0]] + [p for i, p in enumerate(pts[1:]) if p != pts[i]]
    return 'M' + ' '.join(f'{x} {y}' for x, y in out) + 'Z' if len(out) > 2 else ''

polys = list(water.geoms) if hasattr(water, 'geoms') else [water]
d = ''.join(ring(p.exterior) + ''.join(ring(i) for i in p.interiors) for p in polys if p.area > 2500)
out = {'w': W, 'h': round((y1 - y0) * s), 'water': d, 'dot': [round(-x0 * s), round(-y0 * s)]}
json.dump(out, open(os.path.join(SITE, 'src', 'data', 'harbor-map.json'), 'w'))
print(f"{len(d)} bytes of path, box {out['w']} x {out['h']}, dot at {out['dot']}")
