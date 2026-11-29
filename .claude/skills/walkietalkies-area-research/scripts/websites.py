#!/usr/bin/env python3
"""Find the official website for stops you can visit (the Notion "Website"
field, shown as a "Visit" link on the stop page).

  python3 websites.py --area "Peckham"          # stops in one area with no website yet
  python3 websites.py --all                      # every such stop on the site
  python3 websites.py --id tower-bridge --id golden-hinde
  python3 websites.py --name "The Ivy House" --lat 51.4632 --lon -0.0528 \
      --wiki "The Ivy House, Nunhead"            # a stop not in data.js yet

Two sources, each checked live:
  WD   Wikidata "official website" (P856), via the stop's Wikipedia source
  OSM  the website on an OpenStreetMap feature within 200 m whose name
       shares at least half its words with the stop's

Only venue categories are looked at (pubs, food and drink, museums and
galleries, buildings, parks, river, industry, art); people, plaques and
events have no "Visit" link. Nothing is chosen for you — every line needs
a human read (see "Websites" in SKILL.md): OSM often matches the shop next
door, and Wikidata can be stale or simply wrong.
"""
import argparse
import html
import json
import math
import re
import ssl
import time
import urllib.parse
import urllib.request
import concurrent.futures as cf
from _common import UA, get_json, default_data_js

VENUE = {"pub", "food", "culture", "grand", "green", "maritime", "works", "art"}
ap = argparse.ArgumentParser()
ap.add_argument("--area", help="only stops whose name or area mentions this")
ap.add_argument("--all", action="store_true", help="every venue stop without a website")
ap.add_argument("--id", action="append", default=[], help="these stop ids (repeatable)")
ap.add_argument("--name", help="a stop not in data.js yet: its name")
ap.add_argument("--lat", type=float)
ap.add_argument("--lon", type=float)
ap.add_argument("--wiki", help="with --name: its Wikipedia article title")
ap.add_argument("--redo", action="store_true", help="include stops that already have a website")
ap.add_argument("--data", default=default_data_js())
a = ap.parse_args()


def unq(s):
    return s.replace("\\'", "'").replace("\\\\", "\\")


def load(data_js):
    """id, name, area, cat, lat, lon, refs, web of every stop in data.js."""
    src = open(data_js, encoding="utf-8").read()
    out = []
    for block in re.split(r"\n\s*\{ id:", src)[1:]:
        g = lambda k: (lambda m: unq(m.group(1)) if m else "")(re.search(k + r":'((?:[^'\\]|\\.)*)'", block))
        n = lambda k: (lambda m: float(m.group(1)) if m else None)(re.search(k + r":(-?[\d.]+)", block))
        refs = re.search(r"refs:\[(.*?)\]", block)
        out.append({"id": re.match(r"'([^']+)'", block).group(1), "name": g("name"), "area": g("area"),
                    "cat": g("cat"), "lat": n("lat"), "lon": n("lon"), "web": g("web"),
                    "refs": [unq(r) for r in re.findall(r"'((?:[^'\\]|\\.)*)'", refs.group(1))] if refs else []})
    return out


def plain(s):
    return html.unescape(s)


if a.name:
    stops = [{"id": "(new)", "name": a.name, "area": "", "cat": "grand", "lat": a.lat, "lon": a.lon, "web": "",
              "refs": ["https://en.wikipedia.org/wiki/" + a.wiki.replace(" ", "_")] if a.wiki else []}]
else:
    if not a.data:
        raise SystemExit("data.js not found — pass --data /path/to/walkieTalkies/data.js")
    if not (a.area or a.all or a.id):
        raise SystemExit("say which stops: --area, --all, --id or --name")
    stops = load(a.data)
    if a.id:
        stops = [s for s in stops if s["id"] in a.id]
    else:
        stops = [s for s in stops if s["cat"] in VENUE and (a.redo or not s["web"])]
        if a.area:
            w = re.compile(r"\b" + re.escape(a.area.lower()) + r"\b")
            stops = [s for s in stops if w.search(plain(s["name"] + " " + s["area"]).lower())]
if not stops:
    raise SystemExit("no matching stops")

# --- Wikidata P856 via each stop's Wikipedia source ---------------------
titles = {}
for s in stops:
    for r in s["refs"]:
        m = re.match(r"https?://en\.wikipedia\.org/wiki/([^#?]+)", r)
        if m:
            titles[s["id"]] = urllib.parse.unquote(m.group(1)).replace("_", " ")
            break
qid, wd = {}, {}
ts = sorted(set(titles.values()))
for i in range(0, len(ts), 50):
    d = get_json("https://en.wikipedia.org/w/api.php", {"action": "query", "redirects": 1, "prop": "pageprops",
                 "ppprop": "wikibase_item", "format": "json", "titles": "|".join(ts[i:i + 50])})
    hop = {n["from"]: n["to"] for k in ("normalized", "redirects") for n in d["query"].get(k, [])}
    got = {p["title"]: p.get("pageprops", {}).get("wikibase_item") for p in d["query"]["pages"].values()}
    for t in ts[i:i + 50]:
        x = t
        while x in hop:
            x = hop[x]
        qid[t] = got.get(x)
qs = sorted({q for q in qid.values() if q})
for i in range(0, len(qs), 50):
    d = get_json("https://www.wikidata.org/w/api.php", {"action": "wbgetentities", "props": "claims",
                 "format": "json", "ids": "|".join(qs[i:i + 50])})
    for q, e in d["entities"].items():
        c = [x for x in e.get("claims", {}).get("P856", []) if x["mainsnak"].get("datavalue")]
        c = [x for x in c if x.get("rank") == "preferred"] or [x for x in c if x.get("rank") != "deprecated"]
        if c:
            wd[q] = c[0]["mainsnak"]["datavalue"]["value"]

# --- OpenStreetMap: named features with a website around the stops ------
pts = [s for s in stops if s["lat"] is not None]
osm = []
if pts:
    pad = 0.003
    box = (min(s["lat"] for s in pts) - pad, min(s["lon"] for s in pts) - pad,
           max(s["lat"] for s in pts) + pad, max(s["lon"] for s in pts) + pad)
    q = "[out:json][timeout:180];(nwr[name][website]({0},{1},{2},{3});nwr[name][\"contact:website\"]({0},{1},{2},{3}););out center tags;".format(*box)
    elements = None
    for attempt in range(4):  # Overpass is often briefly busy (429/502/504)
        try:
            req = urllib.request.Request("https://overpass-api.de/api/interpreter",
                                         data=urllib.parse.urlencode({"data": q}).encode(), headers={"User-Agent": UA})
            elements = json.load(urllib.request.urlopen(req, timeout=200))["elements"]
            break
        except Exception as e:
            print("Overpass: %s, retrying…" % e)
            time.sleep(15 * (attempt + 1))
    if elements is None:
        print("Overpass unavailable — OSM candidates skipped this run; try again later.")
    for e in elements or []:
        t = e.get("tags", {})
        la, lo = e.get("lat", e.get("center", {}).get("lat")), e.get("lon", e.get("center", {}).get("lon"))
        if la is not None:
            osm.append((la, lo, t["name"], t.get("website") or t.get("contact:website"),
                        ",".join("%s=%s" % (k, t[k]) for k in ("amenity", "tourism", "historic", "leisure", "craft", "shop") if k in t)))

SKIP = set("the a of and st saint church house london pub inn tavern old new park centre ltd".split())


def words(s):
    s = re.sub(r"\(.*?\)", " ", plain(s).lower().replace("’", "'"))
    return {w for w in re.sub(r"[^a-z0-9]+", " ", s).split() if w not in SKIP}


def near_osm(s):
    if s["lat"] is None:
        return None
    k, best = words(s["name"]), None
    for la, lo, n, w, tags in osm:
        d = math.hypot((s["lat"] - la) * 111000, (s["lon"] - lo) * 111000 * math.cos(math.radians(la)))
        kn = words(n)
        if d > 200 or not k or not kn:
            continue
        ov = len(k & kn) / min(len(k), len(kn))
        if ov >= 0.5 and (best is None or (ov, -d) > (best[0], -best[1])):
            best = (ov, d, n, w, tags)
    return best


# --- Live check: status, where it ends up, page title -------------------
def check(u):
    url = u if re.match(r"https?://", u) else "http://" + u
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; " + UA + ")", "Accept": "text/html"}),
                                   timeout=20, context=ssl.create_default_context())
        body = r.read(200000).decode("utf-8", "ignore")
        t = re.search(r"<title[^>]*>(.*?)</title>", body, re.S | re.I)
        return u, "%s %s | %s" % (r.status, r.geturl(), html.unescape(t.group(1)).strip()[:80] if t else "")
    except urllib.error.HTTPError as e:
        return u, "%s %s | (blocked or gone — open it yourself)" % (e.code, url)
    except Exception as e:
        return u, "DEAD %s | %s" % (url, str(e)[:60])


rows = []
for s in stops:
    q = qid.get(titles.get(s["id"]))
    rows.append((s, wd.get(q), near_osm(s)))
urls = {u for _, w, o in rows for u in (w, o and o[3]) if u}
with cf.ThreadPoolExecutor(10) as ex:
    live = dict(ex.map(check, sorted(urls)))

found = 0
for s, w, o in rows:
    if not (w or o):
        continue
    found += 1
    print("\n%s [%s] %s%s" % (s["id"], s["cat"], plain(s["name"]), "  (has: %s)" % s["web"] if s["web"] else ""))
    if w:
        print("  WD   " + live[w])
    if o:
        print("  OSM  %s (%d m%s, name overlap %.0f%%)  %s" % (o[2], o[1], ", " + o[4] if o[4] else "", o[0] * 100, live[o[3]]))
none = [s["id"] for s, w, o in rows if not (w or o)]
print("\n%d of %d stops have a candidate; none found for %d%s" % (
    found, len(rows), len(none), (": " + ", ".join(none[:40]) + (" …" if len(none) > 40 else "")) if none else ""))
