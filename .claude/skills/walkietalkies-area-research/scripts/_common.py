"""Shared helpers for the WalkieTalkies area-research scripts (stdlib only)."""
import json
import os
import re
import time
import urllib.parse
import urllib.request

# A real User-Agent, as Wikimedia asks; no personal contact details.
UA = "WalkieTalkies/1.0 (https://walkietalkies.warface.co.uk)"


def get_json(url, params=None, pause=0.3):
    if params:
        url = url + ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
            time.sleep(pause)
            return data
        except Exception:
            time.sleep(2 * (attempt + 1))
    raise RuntimeError("request failed: " + url)


def wiki(params):
    params = dict(params, format="json", formatversion="2")
    return get_json("https://en.wikipedia.org/w/api.php", params)


def area_box(area):
    """The area's extent from OpenStreetMap: (south, north, west, east, lat, lon).
    OSM's box for a suburb is roughly 2 km either side of its centre, wider for a
    town — enough to reach the edges that Wikipedia's single point misses
    (Wikipedia puts East Dulwich at its northern end, 2 km from Lordship Lane's
    southern stretch)."""
    for q in (area + ", London", area):
        d = get_json("https://nominatim.openstreetmap.org/search",
                     {"format": "json", "limit": 1, "q": q}, pause=1.1)
        if d:
            s, n, w, e = (float(x) for x in d[0]["boundingbox"])
            lat, lon = float(d[0]["lat"]), float(d[0]["lon"])
            if (n - s) * 111 < 1.0:      # mapped as a point (Honor Oak): use ~1.5 km either side
                return box_around(lat, lon, 1.5)
            return s, n, w, e, lat, lon
    lat, lon = area_centre(area)
    return lat - 0.02, lat + 0.02, lon - 0.032, lon + 0.032, lat, lon


def box_around(lat, lon, km):
    import math
    dlat = km / 111.0
    dlon = km / (111.0 * math.cos(math.radians(lat)))
    return lat - dlat, lat + dlat, lon - dlon, lon + dlon, lat, lon


def area_centre(area):
    """Coordinates of an area's Wikipedia article ("East Dulwich" -> lat, lon)."""
    for title in (area, area + ", London"):
        d = wiki({"action": "query", "prop": "coordinates", "titles": title, "redirects": 1})
        pages = d.get("query", {}).get("pages", [])
        if pages and pages[0].get("coordinates"):
            c = pages[0]["coordinates"][0]
            return c["lat"], c["lon"]
    raise SystemExit("No coordinates found for '%s' — pass --lat/--lon instead." % area)


def _norm(s):
    s = re.sub(r"&[a-z]+;", " ", s.lower())
    s = re.sub(r"\(.*?\)", " ", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def existing_stops(data_js):
    """Normalised names and addresses of the stops already in the repo's data.js."""
    if not data_js or not os.path.exists(data_js):
        return None
    src = open(data_js, encoding="utf-8").read()
    names = [_norm(m) for m in re.findall(r"name:'((?:[^'\\]|\\.)*)'", src)]
    addrs = [_norm(m) for m in re.findall(r"addr:'((?:[^'\\]|\\.)*)'", src)]
    points = [(i, float(la), float(lo)) for i, la, lo in
              re.findall(r"id:'([^']+)'[^\n]*\n\s*lat:(-?[\d.]+), lon:(-?[\d.]+)", src)]
    named = [(i, _norm(n), float(la), float(lo)) for i, n, la, lo in
             re.findall(r"id:'([^']+)'[^\n]*?name:'((?:[^'\\]|\\.)*)'[^\n]*\n\s*lat:(-?[\d.]+), lon:(-?[\d.]+)", src)]
    return {"names": names, "addrs": addrs, "points": points, "named": named}


def already_there(title, existing):
    """Rough check: does an existing stop's name contain this title (or vice versa)?"""
    if not existing:
        return False
    t = _norm(title)
    if not t:
        return False
    return any(t == n or (len(t) > 6 and (t in n or n in t)) for n in existing["names"] if n)


def stop_near(lat, lon, existing, metres=50):
    """The id of an existing stop within `metres` of a point, or None. Catches
    stops whose name differs from the source's ("NUMBER 549 AND GATE PIERS" is
    the Concrete House)."""
    import math
    if not existing or lat is None:
        return None
    best = None
    for i, la, lo in existing.get("points", []):
        d = math.hypot((la - lat) * 111000, (lo - lon) * 111000 * math.cos(math.radians(lat)))
        if d <= metres and (best is None or d < best[0]):
            best = (d, i)
    return best and best[1]


def named_near(title, lat, lon, existing, metres=400):
    """The id of a nearby stop whose name's words all appear in this title, or
    None. Catches a stop inside a bigger listing: "The Phoenix" is part of
    "DENMARK HILL STATION ... WITH PHOENIX AND FIRKIN PUBLIC HOUSE", pinned
    200 m away. The distance limit keeps "The Crown" from matching every Crown."""
    import math
    if not existing or lat is None:
        return None
    words = set(_norm(title).split())
    for i, n, la, lo in existing.get("named", []):
        w = [x for x in n.split() if x not in ("the", "a", "of", "and")]
        if not w or not set(w) <= words:
            continue
        if math.hypot((la - lat) * 111000, (lo - lon) * 111000 * math.cos(math.radians(lat))) <= metres:
            return i
    return None


def site_areas(app_js=None):
    """The areas the site has pages for, as searchable names. Reads
    AREA_INFO in areas.js (the current layout: 'key': { name:'Name', ...}),
    falling back to AREA_DESCRIPTIONS in an older app.js."""
    repo = os.path.expanduser("~/Documents/Projects/walkieTalkies")
    cands = ([app_js] if app_js else []) + ["areas.js", os.path.join(repo, "areas.js"),
                                            "app.js", os.path.join(repo, "app.js")]
    for p in cands:
        if not (p and os.path.exists(p)):
            continue
        src = open(p, encoding="utf-8").read()
        if "AREA_INFO = {" in src:
            names = re.findall(r"^\s*'[a-z -]+':\s*\{\s*name:'([^']+)'", src, re.M)
            if names:
                return [n.replace("&amp;", "and") for n in names]
        if "AREA_DESCRIPTIONS = {" in src:
            block = src.split("AREA_DESCRIPTIONS = {", 1)[1].split("};", 1)[0]
            keys = re.findall(r"^\s*'([a-z ]+)':", block, re.M)
            fix = {"elephant": "Elephant and Castle"}
            return [fix.get(k, k.title()) for k in keys]
    raise SystemExit("areas.js not found — pass --app path/to/areas.js")


def postcodes(points):
    """Postcode for each (lat, lon) via postcodes.io (free, no key), in batches
    of 100; None where there's no postcode within 300 m."""
    out = []
    for k in range(0, len(points), 100):
        body = json.dumps({"geolocations": [{"latitude": la, "longitude": lo, "radius": 300, "limit": 1}
                                            for la, lo in points[k:k + 100]]}).encode()
        for attempt in range(4):
            try:
                req = urllib.request.Request("https://api.postcodes.io/postcodes", data=body, method="POST",
                                             headers={"User-Agent": UA, "Content-Type": "application/json"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    res = json.load(r)["result"]
                break
            except Exception:
                time.sleep(2 * (attempt + 1))
        else:
            raise RuntimeError("postcodes.io failed")
        out += [(x["result"][0]["postcode"] if x.get("result") else None) for x in res]
        time.sleep(0.3)
    return out


def site_postcodes(data_js):
    """Postcode districts the site already covers (from data.js), e.g. {'SE22', 'DA6'}."""
    if not data_js or not os.path.exists(data_js):
        return set()
    return set(re.findall(r"pc:'([A-Z]+\d+)'", open(data_js, encoding="utf-8").read()))


def area_postcodes(data_js):
    """{area name (lower case): set of postcode districts} — the districts that
    make up at least a fifth of each area's existing stops (Dulwich -> SE21)."""
    from collections import Counter
    if not data_js or not os.path.exists(data_js):
        return {}
    pairs = re.findall(r"area:'((?:[^'\\]|\\.)*)', pc:'([A-Z]+\d+)'", open(data_js, encoding="utf-8").read())
    by = {}
    for area, pc in pairs:
        by.setdefault(area.lower(), Counter())[pc] += 1
    return {a: {pc for pc, n in c.items() if n >= 0.2 * sum(c.values())} for a, c in by.items()}


def default_data_js():
    """data.js in the current directory or the walkieTalkies repo, if found."""
    for p in ("data.js", os.path.expanduser("~/Documents/Projects/walkieTalkies/data.js")):
        if os.path.exists(p):
            return p
    return None
