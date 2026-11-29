#!/usr/bin/env python3
"""List the members of Wikipedia categories for an area — people and places
that the area's own page may never mention.

  python3 category_sweep.py --area "East Dulwich" --also Dulwich   # area + parent area
  python3 category_sweep.py --area Dulwich --people           # just "People from …"
  python3 category_sweep.py --borough Southwark --listed      # listed-building categories
  python3 category_sweep.py --cat "Category:Houses in Dulwich" --depth 1

--area tries: Category:<Area>, People from <Area>, Buildings and structures in
<Area>, Houses in <Area> (missing categories are reported, not fatal).
--listed adds Grade I / II* / II listed buildings in the London Borough of <X>.
Articles that look like an existing stop in data.js are marked "[on site]".
"""
import argparse
from _common import wiki, existing_stops, already_there, default_data_js

ap = argparse.ArgumentParser()
ap.add_argument("--area")
ap.add_argument("--also", action="append", default=[], help="a parent/neighbouring name to sweep too, e.g. Dulwich (repeatable)")
ap.add_argument("--borough", help="e.g. Southwark, Lewisham, Greenwich")
ap.add_argument("--people", action="store_true", help="only the People from <Area> category")
ap.add_argument("--listed", action="store_true", help="add the borough's listed-building categories")
ap.add_argument("--cat", action="append", default=[], help="an explicit category (repeatable)")
ap.add_argument("--depth", type=int, default=1, help="subcategory depth to follow (default 1)")
ap.add_argument("--data", default=default_data_js())
a = ap.parse_args()

cats = list(a.cat)
for name in ([a.area] if a.area else []) + a.also:
    if a.people:
        cats.append("Category:People from " + name)
    else:
        cats += ["Category:" + name, "Category:People from " + name,
                 "Category:Buildings and structures in " + name, "Category:Houses in " + name]
if a.borough and a.listed:
    for g in ("Grade I", "Grade II*", "Grade II"):
        cats.append("Category:%s listed buildings in the London Borough of %s" % (g, a.borough))
if not cats:
    ap.error("give --area, --borough with --listed, or --cat")

existing = existing_stops(a.data)


def members(cat):
    out, cont = [], {}
    while True:
        d = wiki(dict({"action": "query", "list": "categorymembers", "cmtitle": cat,
                       "cmlimit": 500, "cmtype": "page|subcat"}, **cont))
        out += d.get("query", {}).get("categorymembers", [])
        if "continue" not in d:
            return out
        cont = d["continue"]


seen = set()


def sweep(cat, depth, indent=""):
    ms = members(cat)
    pages = [m for m in ms if m["ns"] == 0]
    subs = [m for m in ms if m["ns"] == 14]
    if not ms:
        print("%s%s — no such category (or empty)" % (indent, cat))
        return
    new = [p for p in pages if p["title"] not in seen]
    on = [p for p in new if already_there(p["title"], existing)]
    print("%s%s — %d articles (%d look already on the site), %d subcategories" % (
        indent, cat, len(pages), len(on), len(subs)))
    for p in new:
        seen.add(p["title"])
        mark = "  [on site]" if p in on else ""
        print("%s  - %s%s" % (indent, p["title"], mark))
    if depth > 0:
        for s in subs:
            sweep(s["title"], depth - 1, indent + "  ")
    elif subs:
        print("%s  (subcategories not followed: %s)" % (indent, ", ".join(s["title"] for s in subs)))


for c in cats:
    sweep(c, a.depth)
    print()
