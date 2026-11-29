#!/usr/bin/env python3
"""Everything on Historic England's National Heritage List for England around
an area — the same records as historicengland.org.uk/listing/the-list, which
blocks scripts (this public data service doesn't):

  listed      listed buildings (Grade I, II*, II)
  scheduled   scheduled monuments (archaeology, ruins, early structures)
  parks       registered parks and gardens (Grade I, II*, II)
  battlefields, wrecks (protected wreck sites), whs (World Heritage Sites)

All types are searched unless --types narrows it, and results are grouped by type.

  python3 nhle_listings.py --area "East Dulwich"                 # the area's OSM extent
  python3 nhle_listings.py --lat 51.4429 --lon -0.0665 --km 0.3
  python3 nhle_listings.py --area Greenwich --grade II*           # Grade I and II* only
  python3 nhle_listings.py --area Bermondsey --types scheduled,parks
  python3 nhle_listings.py --all-areas --new-only --out nhle/   # every area page on the site

Each entry is checked against data.js by name *and* by location: anything
within 50 m of an existing stop is marked [on site: <id>] (the Concrete House
is listed as "NUMBER 549 AND GATE PIERS", which no name match would catch),
A listing within 400 m whose name holds every word of a stop's name is kept
but marked [names stop: <id>]: it may be the same place under a bigger name
(the Phoenix pub is inside "DENMARK HILL STATION ... WITH PHOENIX AND FIRKIN
PUBLIC HOUSE", and Denmark Hill station was missed because of it), or a
neighbour with its own story (Tower Bridge Magistrates' Court). Decide which.
--new-only hides those, leaving what's missing.

--all-areas reads the site's areas from AREA_DESCRIPTIONS in app.js and sweeps
each one. OSM extents overlap, so each entry is filed once, under the area
sharing its postcode district (from the area's existing stops — SE22 goes to
East Dulwich, not to Forest Hill because its centre is closer), falling back to
the nearest centre; entries whose postcode district isn't one the
site covers (the City across the river from Bankside and Elephant) are
dropped. Every listed entry shows its postcode, ready for the Postcode field.
With --out, each area's list is written to
<out>/<area>.txt and only a summary table is printed.

Works in tiles of about 1 km so busy areas don't overflow. Prints grade,
list entry, name and the Historic England URL (good for the Sources field).
Names come back as listed, often in capitals ("NUMBER 549 AND GATE PIERS"),
so compare with existing stops by address as well as name. Minor street
furniture and individual graves (phone kiosks, monuments in burial grounds,
lamp posts, bollards, boundary stones, pillar boxes, railings on their own)
are hidden unless --minor; war memorials and drinking fountains are kept.
"""
import re
import argparse
import math
import os
from _common import get_json, area_box, box_around, existing_stops, already_there, stop_near, named_near, site_areas, postcodes, site_postcodes, area_postcodes, default_data_js

SERVICE = ("https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/"
           "National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/%d/query")
# Layers of the service: name -> (layer id, label, has a Grade field)
TYPES = {"listed": (0, "Listed buildings", True), "scheduled": (6, "Scheduled monuments", False),
         "parks": (7, "Registered parks and gardens", True), "battlefields": (8, "Registered battlefields", False),
         "wrecks": (9, "Protected wreck sites", False), "whs": (10, "World Heritage Sites", False)}
ORDER = {"I": 0, "II*": 1, "II": 2}

ap = argparse.ArgumentParser()
ap.add_argument("--area")
ap.add_argument("--all-areas", action="store_true", help="sweep every area page on the site (from app.js)")
ap.add_argument("--app", help="path to app.js for --all-areas (default: the repo's)")
ap.add_argument("--new-only", action="store_true", help="hide entries that look already on the site")
ap.add_argument("--out", help="with --all-areas: write one <area>.txt per area here, print a summary")
ap.add_argument("--lat", type=float)
ap.add_argument("--lon", type=float)
ap.add_argument("--km", type=float, default=1.0, help="half-width when using --lat/--lon (default 1)")
ap.add_argument("--types", default=",".join(TYPES), help="comma list of: " + ", ".join(TYPES) + " (default all)")
ap.add_argument("--grade", choices=["I", "II*", "II"], default="II", help="lowest grade of listed buildings / parks to show (default II = all)")
ap.add_argument("--minor", action="store_true", help="also list kiosks, graves, lamp posts and similar")
ap.add_argument("--data", default=default_data_js())
a = ap.parse_args()

MINOR = re.compile(r"^(K\d+ TELEPHONE KIOSK|TELEPHONE KIOSK|MONUMENT TO|MONUMENTS? (TO|IN)|TOMB|CHEST TOMB|HEADSTONE|"
                   r"GRAVE|MAUSOLEUM OF|LAMP|BOLLARD|MILESTONE|BOUNDARY (STONE|MARKER|POST|WALL)|"
                   r"PILLAR BOX|POST BOX|RAILINGS|WALL TO|GATES? AND RAILINGS)", re.I)
existing = existing_stops(a.data)
COVERED = site_postcodes(a.data)
wanted = [t.strip() for t in a.types.split(",") if t.strip()]
bad = [t for t in wanted if t not in TYPES]
if bad:
    ap.error("unknown type(s): " + ", ".join(bad))


def sweep(S, N, W, E, clat):
    """{type: {ListEntry: attributes + lat/lon}} for one box."""
    ny = max(1, math.ceil((N - S) * 111.0))                            # ~1 km tiles
    nx = max(1, math.ceil((E - W) * 111.0 * math.cos(math.radians(clat))))
    out = {}
    for t in wanted:
        layer, label, graded = TYPES[t]
        found = {}
        # Big, sparse designations (parks, World Heritage Sites) are polygons — one query for the whole box is enough.
        tiles = [(0, 0, 1, 1)] if t != "listed" else [(i, j, ny, nx) for i in range(ny) for j in range(nx)]
        for i, j, nyy, nxx in tiles:
            box = "%f,%f,%f,%f" % (W + (E - W) * j / nxx, S + (N - S) * i / nyy,
                                   W + (E - W) * (j + 1) / nxx, S + (N - S) * (i + 1) / nyy)
            d = get_json(SERVICE % layer, {"geometry": box, "geometryType": "esriGeometryEnvelope", "inSR": 4326,
                                           "spatialRel": "esriSpatialRelIntersects",
                                           "outFields": "Name,ListEntry" + (",Grade" if graded else ""),
                                           "returnGeometry": "true" if t == "listed" else "false",
                                           "returnCentroid": "false" if t == "listed" else "true",
                                           "outSR": 4326, "f": "json"})
            if d.get("error"):
                raise SystemExit("NHLE error (%s): %s" % (t, d["error"]))
            for f in d.get("features", []):
                at = dict(f["attributes"])
                pts = (f.get("geometry") or {}).get("points") or []
                c = f.get("centroid")                      # parks, monuments etc. are shapes: use their centre
                at["lon"], at["lat"] = pts[0] if pts else ((c["x"], c["y"]) if c else (None, None))
                found[at["ListEntry"]] = at
        out[t] = found
    return out


def report(results, lines):
    """Append the printable report for one area to `lines`; return {type: count shown}."""
    counts = {}
    for t in wanted:
        layer, label, graded = TYPES[t]
        rows = list(results.get(t, {}).values())
        hidden, onsite = 0, 0
        if graded:
            rows = [r for r in rows if ORDER.get(r.get("Grade"), 9) <= ORDER[a.grade]]
        if t == "listed" and not a.minor:
            keep = [r for r in rows if not MINOR.search(r["Name"].strip())]
            hidden, rows = len(rows) - len(keep), keep
        need = [r for r in rows if r.get("lat") is not None and "pc" not in r]
        for r, pc in zip(need, postcodes([(r["lat"], r["lon"]) for r in need])):
            r["pc"] = pc
        if a.all_areas and COVERED:
            rows = [r for r in rows if r.get("pc") is None and r.get("lat") is None
                    or (r.get("pc") or "").split(" ")[0] in COVERED]
        for r in rows:
            r["_on"] = stop_near(r.get("lat"), r.get("lon"), existing) or (
                "?" if already_there(r["Name"], existing) else None)
            r["_rel"] = None if r["_on"] else named_near(r["Name"], r.get("lat"), r.get("lon"), existing)
        if a.new_only:
            onsite = sum(1 for r in rows if r["_on"])
            rows = [r for r in rows if not r["_on"]]
        rows.sort(key=lambda r: (ORDER.get(r.get("Grade"), 9), r["Name"]))
        extra = []
        if graded and a.grade != "II":
            extra.append("grade %s or above" % a.grade)
        if hidden:
            extra.append("%d minor hidden — use --minor" % hidden)
        if onsite:
            extra.append("%d already on site hidden" % onsite)
        lines.append("\n%s: %d%s" % (label, len(rows), " (" + "; ".join(extra) + ")" if extra else ""))
        for r in rows:
            mark = "" if not r["_on"] else ("  [on site?]" if r["_on"] == "?" else "  [on site: %s]" % r["_on"])
            if r.get("_rel"):
                mark = "  [names stop: %s]" % r["_rel"]
            loc = "  (%.5f, %.5f%s)" % (r["lat"], r["lon"], ", " + r["pc"] if r.get("pc") else "") if r.get("lat") is not None else ""
            lines.append("  %-4s %s  %s%s%s  https://historicengland.org.uk/listing/the-list/list-entry/%s" % (
                r.get("Grade") or "", r["ListEntry"], r["Name"], mark, loc, r["ListEntry"]))
        counts[t] = len(rows)
    return counts


if a.all_areas:
    areas = site_areas(a.app)
    boxes = {}
    for name in areas:
        boxes[name] = area_box(name)
    raw = {name: sweep(*b[:4], b[4]) for name, b in boxes.items()}
    # Postcodes for every entry once, so they can decide which area gets it.
    uniq = {}
    for res in raw.values():
        for found in res.values():
            for le, at in found.items():
                if at.get("lat") is not None:
                    uniq[le] = at
    keys = list(uniq)
    pcs = dict(zip(keys, postcodes([(uniq[k]["lat"], uniq[k]["lon"]) for k in keys])))
    for res in raw.values():
        for found in res.values():
            for le, at in found.items():
                if le in pcs:
                    at["pc"] = pcs[le]
    # File each entry once (OSM extents overlap): under an area whose stops share its postcode
    # district, else the area whose centre is nearest.
    APC = area_postcodes(a.data)
    owner = {}
    for name, res in raw.items():
        for t, found in res.items():
            for le, at in found.items():
                if at.get("lat") is None:
                    owner.setdefault((t, le), (name, 0, 1))
                    continue
                c = boxes[name]
                d = (at["lat"] - c[4]) ** 2 + ((at["lon"] - c[5]) * math.cos(math.radians(c[4]))) ** 2
                miss = 0 if (at.get("pc") or "").split(" ")[0] in APC.get(name.lower(), set()) else 1
                if (t, le) not in owner or (miss, d) < owner[(t, le)][2:0:-1]:
                    owner[(t, le)] = (name, d, miss)
    if a.out:
        os.makedirs(a.out, exist_ok=True)
    print("%-22s %s" % ("Area", "  ".join("%11s" % t for t in wanted)))
    for name in areas:
        res = {t: {le: at for le, at in found.items()
                   if owner[(t, le)][0] == name}
               for t, found in raw[name].items()}
        lines = ["%s" % name]
        counts = report(res, lines)
        print("%-22s %s" % (name, "  ".join("%11d" % counts[t] for t in wanted)))
        if a.out:
            with open(os.path.join(a.out, name.lower().replace(" ", "-") + ".txt"), "w") as fh:
                fh.write("\n".join(lines) + "\n")
        else:
            print("\n".join(lines) + "\n")
    if a.out:
        print("\nFull lists in %s/<area>.txt" % a.out.rstrip("/"))
    raise SystemExit(0)

if a.lat is not None and a.lon is not None:
    S, N, W, E, clat, clon = box_around(a.lat, a.lon, a.km)
elif a.area:
    S, N, W, E, clat, clon = area_box(a.area)
else:
    ap.error("give --area, --lat/--lon or --all-areas")

print("Box %.4f–%.4f N, %.4f–%.4f E" % (S, N, W, E))
lines = []
report(sweep(S, N, W, E, clat), lines)
print("\n".join(lines))
