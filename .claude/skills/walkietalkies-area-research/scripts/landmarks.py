#!/usr/bin/env python3
"""Famous landmarks with no stop yet: checks every article in Wikipedia's
"London landmarks" navbox (the box at the foot of pages like Leadenhall Market)
against data.js, so headline places can't be missed while research chases
listings and plaques. Greenwich Park, London Bridge and the Roman wall were all
missing when this was first run (27 Dec 2026).

  python3 landmarks.py                         # every landmark near any stop on the site
  python3 landmarks.py --area Greenwich        # only those inside one area's extent
  python3 landmarks.py --template "Template:Royal Borough of Greenwich"   # another navbox too
  python3 landmarks.py --all                   # also list the ones already covered
  python3 landmarks.py --area Greenwich --full  # plus fuller lists: tall buildings, stations, piers

--full adds Wikipedia's fuller lists for the navbox's Skyscrapers, Structures
and Transport groups: the tallest buildings and structures in London, every
National Rail, Underground and DLR station, and the River Services piers.
Stations and piers make a long list: they become stops when they have a story
(listed, the first of their kind, a famous design or event), not by default.

A landmark counts as covered when a stop cites its Wikipedia article in
Sources, or a stop whose name matches it is within 400 m. "near the site"
means within --km (default 1) of an existing stop: read the MISSING list and
drop anything outside the site's areas (Westminster and the West End usually
appear, because South Bank stops are across the river).
"""
import argparse
import math
import re
import urllib.parse
from _common import wiki, area_box, existing_stops, named_near, stop_near, default_data_js

ap = argparse.ArgumentParser()
ap.add_argument("--area", help="only landmarks inside this area's OSM extent")
ap.add_argument("--template", action="append", default=[],
                help="extra navbox template(s) to check, e.g. \"Template:London Borough of Southwark\"")
ap.add_argument("--km", type=float, default=1.0, help="site-wide mode: max distance from an existing stop")
ap.add_argument("--data", default=default_data_js(), help="path to data.js (default: auto)")
ap.add_argument("--all", action="store_true", help="also list landmarks already covered")
ap.add_argument("--full", action="store_true", help="also check the tall-building, station and pier lists")
a = ap.parse_args()

templates = ["Template:London landmarks"] + a.template
items = []  # (group, title)
for tpl in templates:
    text = wiki({"action": "parse", "page": tpl, "prop": "wikitext"})["parse"]["wikitext"]
    group = ""
    for line in text.split("\n"):
        g = re.search(r"\|\s*group\d+\s*=\s*(.*)", line)
        if g:
            group = re.sub(r"\[\[:?[^|\]]*\|([^\]]*)\]\]", r"\1", g.group(1))
            group = re.sub(r"<br\s*/?>|\[\[:?|\]\]|\{\{[^}]*\}\}", " ", group)
            group = re.sub(r"\s+", " ", group).strip()
        for t in re.findall(r"^\*+\s*\[\[([^|\]#]+)", line):
            items.append((group, t.strip()))
        for pre, t in re.findall(r"^\*+\s*\{\{(HMS|SS|RMS|HMY)\|([^|}]+)", line):  # ship templates: {{HMS|Belfast}}
            items.append((group, f"{pre} {t.strip()}"))

# Fuller lists: the first link in each table row is the row's subject.
LISTS = [("Tall buildings and structures", "List of tallest buildings and structures in London", None),
         ("Railway stations", "List of London railway stations", None),
         ("Underground stations", "List of London Underground stations", None),
         ("DLR stations", "List of Docklands Light Railway stations", None),
         ("Piers", "London River Services", "Pier")]
if a.full:
    for group, page, must in LISTS:
        text = wiki({"action": "parse", "page": page, "prop": "wikitext", "redirects": 1})["parse"]["wikitext"]
        for row in text.split("\n|-")[1:]:
            m = re.search(r"\[\[([^|\]#:]+)", row)
            if m and (not must or must in m.group(1)):
                items.append((group, m.group(1).strip()))

# Coordinates and redirect targets, 50 titles at a time.
coords, target = {}, {}
titles = sorted({t for _, t in items})
for i in range(0, len(titles), 50):
    d = wiki({"action": "query", "titles": "|".join(titles[i:i + 50]), "prop": "coordinates",
              "colimit": "max", "redirects": 1})["query"]
    for r in d.get("normalized", []) + d.get("redirects", []):
        target[r["from"]] = r["to"]
    for p in d.get("pages", []):
        c = (p.get("coordinates") or [{}])[0]
        coords[p["title"]] = (c.get("lat"), c.get("lon"))

src = open(a.data, encoding="utf-8").read() if a.data else ""
blocks = re.split(r"\n\s*\{ id:'", src)
cited = {}  # wiki article title -> stop id
for b in blocks[1:]:
    sid = b.split("'", 1)[0]
    for u in re.findall(r"wikipedia\.org/wiki/([^'#\s]+)", b):
        cited.setdefault(urllib.parse.unquote(u).replace("_", " "), sid)
existing = existing_stops(a.data)

box = area_box(a.area) if a.area else None


def km_to_nearest(lat, lon):
    best = None
    for _, la, lo in existing["points"]:
        d = math.hypot((la - lat) * 111, (lo - lon) * 111 * math.cos(math.radians(lat)))
        best = d if best is None or d < best else best
    return best


seen = set()
rows = []
for group, t in items:
    title = target.get(target.get(t, t), target.get(t, t))
    if title in seen:
        continue
    seen.add(title)
    lat, lon = coords.get(title, (None, None))
    if lat is None:
        continue
    if box:
        s, n, w, e = box[:4]
        if not (s <= lat <= n and w <= lon <= e):
            continue
    elif km_to_nearest(lat, lon) > a.km:
        continue
    sid = cited.get(title) or cited.get(t) or named_near(title, lat, lon, existing)
    if sid:
        if a.all:
            rows.append((group, title, "covered: " + sid))
        continue
    near = stop_near(lat, lon, existing, metres=120)
    rows.append((group, title, "MISSING" + (f" (stop within 120 m: {near} — check it isn't the same place)" if near else "")))

for group, title, status in rows:
    print(f"{group:28.28} | {title} | {status} | https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}")
print(f"\n{sum(1 for r in rows if r[2].startswith('MISSING'))} missing of {len(seen)} landmarks checked")
