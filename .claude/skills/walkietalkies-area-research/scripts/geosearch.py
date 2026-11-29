#!/usr/bin/env python3
"""Every Wikipedia article with coordinates in or around an area — finds
orphan articles the area page never links to (e.g. 549 Lordship Lane, the
Concrete House in East Dulwich).

  python3 geosearch.py --area "East Dulwich"             # the area's OSM extent
  python3 geosearch.py --lat 51.4429 --lon -0.0665 --km 0.5
  python3 geosearch.py --area Catford --all              # include ones already on the site
  python3 geosearch.py --area "Elephant and Castle" --km 0.8   # tighter box round the centre

Covers the area with overlapping 1 km circles, so it reaches its edges (a
single circle from Wikipedia's centre point often doesn't). Prints title,
distance from the centre and URL, nearest first; titles that look like an
existing stop in data.js are marked "[on site]" (hidden unless --all).
"""
import argparse
import math
from _common import wiki, area_box, box_around, existing_stops, already_there, default_data_js

ap = argparse.ArgumentParser()
ap.add_argument("--area")
ap.add_argument("--lat", type=float)
ap.add_argument("--lon", type=float)
ap.add_argument("--km", type=float, help="half-width of the box in km: with --lat/--lon (default 1), or "
                "with --area to replace OSM's extent with a box round the area's centre")
ap.add_argument("--data", default=default_data_js(), help="path to data.js (default: auto)")
ap.add_argument("--all", action="store_true", help="also list titles already on the site")
a = ap.parse_args()

if a.lat is not None and a.lon is not None:
    s, n, w, e, clat, clon = box_around(a.lat, a.lon, a.km or 1.0)
elif a.area:
    s, n, w, e, clat, clon = area_box(a.area)
    if a.km:
        s, n, w, e, clat, clon = box_around(clat, clon, a.km)
else:
    ap.error("give --area or --lat/--lon")

# Grid of points ~1.4 km apart, each searched to 1 km, overlapping to cover the box.
step_lat = 1.4 / 111.0
step_lon = 1.4 / (111.0 * math.cos(math.radians(clat)))
lats = [s + step_lat / 2 + i * step_lat for i in range(max(1, math.ceil((n - s) / step_lat)))]
lons = [w + step_lon / 2 + j * step_lon for j in range(max(1, math.ceil((e - w) / step_lon)))]

found = {}
for la in lats:
    for lo in lons:
        d = wiki({"action": "query", "list": "geosearch", "gscoord": "%f|%f" % (la, lo),
                  "gsradius": 1000, "gslimit": 500})
        for r in d.get("query", {}).get("geosearch", []):
            if s <= r["lat"] <= n and w <= r["lon"] <= e:
                found[r["title"]] = r


def dist(r):
    dy = (r["lat"] - clat) * 111000
    dx = (r["lon"] - clon) * 111000 * math.cos(math.radians(clat))
    return math.hypot(dx, dy)


existing = existing_stops(a.data)
shown = 0
print("Box %.4f–%.4f N, %.4f–%.4f E (%d search points) — %d articles" % (s, n, w, e, len(lats) * len(lons), len(found)))
for r in sorted(found.values(), key=dist):
    on = already_there(r["title"], existing)
    if on and not a.all:
        continue
    shown += 1
    print("%5dm  %s%s  https://en.wikipedia.org/wiki/%s" % (
        dist(r), r["title"], "  [on site]" if on else "", r["title"].replace(" ", "_")))
print("(%d listed%s)" % (shown, "" if a.all else "; titles already on the site hidden — use --all to show"))
if shown > 300 and not a.km:
    print("Long list: the box is %.1f x %.1f km. For a small central area, rerun with --km 0.8 so "
          "nearby landmarks aren't lost among other areas' articles." % ((n - s) * 111, (e - w) * 111 * math.cos(math.radians(clat))))
