#!/usr/bin/env python3
"""Find photos used by more than one stop — every stop should have its own.

  python3 check_images.py                          # every shared photo on the site
  python3 check_images.py --area "Honor Oak"       # just stops in one area
  python3 check_images.py --url <image url> ...    # is a proposed photo already taken?

Reads the repo's data.js (pass --data if it isn't found automatically). Two
stops sharing a photo is either a lazy fallback (a street view reused for
several stops) or a sign the two stops are duplicates of each other
(e.g. "dyson-plaque" and "sir-frank-watson-dyson") — check which.
"""
import argparse
import re
from collections import defaultdict
from urllib.parse import unquote
from _common import default_data_js

ap = argparse.ArgumentParser()
ap.add_argument("--area", help="only stops whose name or area mentions this")
ap.add_argument("--url", nargs="*", default=[], help="proposed image URL(s) to check")
ap.add_argument("--data", default=default_data_js())
a = ap.parse_args()
if not a.data:
    raise SystemExit("data.js not found — pass --data /path/to/walkieTalkies/data.js")

src = open(a.data, encoding="utf-8").read()
# Each stop: id, img, name, area (as written by scripts/export-from-notion.js).
stops = [dict(zip(("id", "img", "name", "area"), m)) for m in re.findall(
    r"id:'((?:[^'\\]|\\.)*)', img:'((?:[^'\\]|\\.)*)', name:'((?:[^'\\]|\\.)*)', area:'((?:[^'\\]|\\.)*)'", src)]


def key(url):
    # The Commons file name, so the same photo matches at any thumbnail size.
    m = re.search(r"/commons/(?:thumb/)?[0-9a-f]/[0-9a-f]{2}/([^/?#]+)", url or "")
    return unquote(m.group(1)) if m else (url or "").split("?")[0]


by = defaultdict(list)
for s in stops:
    if s["img"]:
        by[key(s["img"])].append(s)

if a.url:
    for u in a.url:
        users = by.get(key(u), [])
        print(("TAKEN by " + ", ".join(s["id"] for s in users)) if users else "free", " ", key(u))
    raise SystemExit(0)

if a.area:
    q = a.area.lower()
    pick = lambda s: q in (s["name"] + " " + s["area"]).lower()
else:
    pick = lambda s: True

shared = [(f, ss) for f, ss in by.items() if len(ss) > 1 and any(pick(s) for s in ss)]
shared.sort(key=lambda x: -len(x[1]))
print("%d photos shared by %d stops%s" % (len(shared), sum(len(ss) for _, ss in shared),
                                          " (involving %s)" % a.area if a.area else ""))
for f, ss in shared:
    print("\n%d x %s" % (len(ss), f))
    for s in ss:
        print("    %s  (%s)" % (s["id"], s["area"]))
