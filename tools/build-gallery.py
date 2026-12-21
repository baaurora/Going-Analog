#!/usr/bin/env python3
"""
GOING ANALOG  -  build the gallery

Writes gallery/index.html and one room per event from whatever is sitting
in assets/img/gallery/<slug>/. Re-run it after dropping new prints in and
the counts, the grid and the tiles all follow.

    python3 tools/build-gallery.py

Each event needs, under assets/img/gallery/<slug>/:
    ga<slug>-NN.jpg      the full scan
    t/ga<slug>-NN.jpg    a 440px wide copy for the grid

Make the small copies with:
    sips -s format jpeg -s formatOptions 60 --resampleWidth 440 IN --out OUT
"""

import io, os, sys, time

DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = str(int(time.time()))
NL = "\n"

# ---------------------------------------------------------------- the events
# Newest first. `locked` puts the password door on the room; the word itself
# lives in assets/js/gallery.js, which is the same word as the 12.12 invite.
EVENTS = [
    {
        "slug": "1212",
        "dir": "12.12",
        "mark": "GO.A1212: Birthday Edition",
        "line": "Make a wish and watch it come true.",
        "title": "12.12",
        "tile": "ga1212-25.jpg",
        "tile_alt": "A guest in a star-covered room, HBD written across the bottom of the print",
        "say": ("from the Birthday Edition, scanned as they came back from the lab. "
                "Tap one to hold it up. The ones with writing on them were signed "
                "on the night."),
        "locked": True,
    },
]

BODYCSS = "\n<style>body{min-height:100vh;display:flex;flex-direction:column}</style>"

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TITLE</title>
<meta name="description" content="DESC">
<meta name="theme-color" content="#FFFFFF">
<meta name="robots" content="noindex">
<!-- Same as everywhere else on this site: a reload starts at the top rather
     than at the offset the browser kept, which here would be halfway down a
     wall of photographs, or behind a password. -->
<script>
  if ('scrollRestoration' in history) { try { history.scrollRestoration = 'manual'; } catch (e) {} }
  addEventListener('pageshow', function () { scrollTo({ top: 0, left: 0, behavior: 'instant' }); });
</script>
<link rel="stylesheet" href="UPassets/css/site.css?v=VER">
<link rel="stylesheet" href="UPassets/css/gallery.css?v=VER">BODYCSS
</head>"""

PANEL = """  <div class="panel" id="menuPanel" hidden>
    <div class="panel__in">
      <button class="panel__x" id="menuX" type="button">Close</button>

      <nav class="panel__nav" aria-label="Sections">
        <a href="UP">Home</a>
        <a href="UP#what">How it works</a>
        <a href="UP12.12/">12.12</a>
        <a href="UPgallery/" aria-current="page">Gallery</a>
      </nav>

      <div class="panel__cols">
        <div class="panel__col">
          <p class="panel__k">Calendar</p>
          <div class="ev">
            <span class="ev__m">GO.A1212: Birthday Edition</span>
            <span class="ev__t">Make a wish and watch it come true.</span>
          </div>
        </div>

        <div class="panel__col">
          <p class="panel__k">Past</p>
          <div class="ev">
            <span class="ev__m">GO.A807: The First</span>
            <span class="ev__t">Rain tried to stop us, we learned to dance in it.</span>
          </div>
        </div>

        <div class="panel__col panel__col--end">
          <p class="panel__k">Contact</p>
          <p><a href="mailto:analog@one-600.com">analog@one-600.com</a></p>
          <p><a href="https://www.instagram.com/going.analog___/" target="_blank" rel="noopener">@going.analog___</a></p>
        </div>
      </div>
    </div>
  </div>"""

FOOT = """<footer class="foot">
  <div class="foot__col">
    <p class="foot__k">Going Analog</p>
    <p><span class="foot__one">Phone-free gatherings.</span><br>
       We take your phone at the door and give it back on your way out.</p>
  </div>
  <div class="foot__col foot__col--end">
    <p class="foot__k">Contact</p>
    <p><a href="mailto:analog@one-600.com">analog@one-600.com</a></p>
    <p><a href="https://www.instagram.com/going.analog___/" target="_blank" rel="noopener">@going.analog___</a></p>
  </div>
</footer>"""

LIGHTBOX = """<!-- one print, held up -->
<div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="One print">
  <button class="lb__x" id="lbX" type="button">Close</button>
  <img class="lb__img" id="lbImg" src="" alt="">
  <div class="lb__bar">
    <button class="lb__step" id="lbPrev" type="button" aria-label="Previous print">&larr;</button>
    <span class="lb__n" id="lbN"></span>
    <button class="lb__step" id="lbNext" type="button" aria-label="Next print">&rarr;</button>
  </div>
  <div class="lb__bar">
    <button class="lb__save" id="lbSave" type="button">Save this one</button>
    <span class="lb__note" id="lbNote" role="status"></span>
  </div>
</div>"""

LOCK = """<!-- the door -->
<div class="lock" id="lock">
  <p class="lock__k">TITLE</p>
  <p class="lock__say">These are invite only, same as the night was. Enter the password.</p>
  <form class="lock__form" id="lockForm">
    <input class="lock__in" id="pw" type="password" placeholder="password"
           autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Password">
    <button class="lock__go" type="submit" aria-label="Unlock">&rarr;</button>
  </form>
  <p class="lock__no" id="no" role="alert"></p>
</div>"""

# A turn per print, from a fixed list rather than drawn at random, so the
# wall is laid out the same way on every visit instead of reshuffling
# itself under the reader.
TURNS = [-1.6, 1.2, -0.7, 1.9, -1.3, 0.6, -2.0, 1.5, -1.0, 0.9, -1.8, 1.3]


def head(title, desc, up):
    return (HEAD.replace("TITLE", title).replace("DESC", desc)
                .replace("UP", up).replace("VER", V).replace("BODYCSS", BODYCSS))


def prints_of(slug):
    t = os.path.join(DIR, "assets/img/gallery", slug, "t")
    if not os.path.isdir(t):
        sys.exit("no thumbnails in " + t)
    return sorted(p for p in os.listdir(t) if p.lower().endswith(".jpg"))


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    io.open(path, "w", encoding="utf-8").write(text)
    print("  wrote", os.path.relpath(path, DIR))


def build_room(ev):
    names = prints_of(ev["slug"])
    n = len(names)
    up = "../../"
    items = []
    for i, p in enumerate(names):
        items.append(
            '      <li><button class="print" type="button" style="--r:%sdeg"\n'
            '              aria-label="Print %d of %d, open it larger">\n'
            '        <img src="%sassets/img/gallery/%s/t/%s" width="440" height="541"\n'
            '             loading="lazy" decoding="async" alt="Print %d from %s"></button></li>'
            % (TURNS[i % len(TURNS)], i + 1, n, up, ev["slug"], p, i + 1, ev["title"]))

    body = (head(ev["title"] + " / Gallery / GOING ANALOG",
                 "The prints from " + ev["title"] + (". Invite only." if ev["locked"] else "."),
                 up) + """
<body>

<header class="top">
  <a class="mark" href="UP">GO.A</a>
  <button class="menu-btn" id="menuBtn" type="button"
          aria-expanded="false" aria-controls="menuPanel"><span>Menu</span></button>
</header>

""" + PANEL.replace("UP", up) + """

<main class="page" id="room">
  <p class="page__k"><a href="../">Gallery</a> / MARKCODE</p>
  <h1 class="page__t">TITLE</h1>
  <p class="page__say"><span class="page__count">COUNT prints</span> SAY</p>

  <ul class="prints">
""" + NL.join(items) + """
  </ul>
</main>

""" + FOOT + "\n\n" + LIGHTBOX + ("\n\n" + LOCK if ev["locked"] else "") + """

<script src="UPassets/js/menu.js?v=VER"></script>
<script src="UPassets/js/gallery.js?v=VER"></script>
</body>
</html>
""")
    body = (body.replace("MARKCODE", ev["mark"].split(":")[0])
                .replace("TITLE", ev["title"]).replace("COUNT", str(n))
                .replace("SAY", ev["say"]).replace("UP", up).replace("VER", V))
    write(os.path.join(DIR, "gallery", ev["dir"], "index.html"), body)
    return n


def build_index(counts):
    up = "../"
    tiles = []
    for ev in EVENTS:
        tiles.append("""    <li>
      <a class="ev-card" href="DIR/">
        <img class="ev-card__pic" src="UPassets/img/gallery/SLUG/t/TILE"
             width="440" height="541" alt="ALT">
        <span class="ev-card__m">MARK</span>
        <span class="ev-card__n">LINE</span>
        <span class="ev-card__d">COUNT prints</span>
        LOCKTAG
      </a>
    </li>""".replace("DIR", ev["dir"]).replace("SLUG", ev["slug"])
             .replace("TILE", ev["tile"]).replace("ALT", ev["tile_alt"])
             .replace("MARK", ev["mark"]).replace("LINE", ev["line"])
             .replace("COUNT", str(counts[ev["slug"]]))
             .replace("LOCKTAG", '<span class="ev-card__lock">Password</span>'
                                 if ev["locked"] else "")
             .replace("UP", up))

    body = (head("Gallery / GOING ANALOG",
                 "Every night, once the film comes back.", up) + """
<body>

<header class="top">
  <a class="mark" href="UP">GO.A</a>
  <button class="menu-btn" id="menuBtn" type="button"
          aria-expanded="false" aria-controls="menuPanel"><span>Menu</span></button>
</header>

""" + PANEL.replace("UP", up) + """

<main class="page">
  <p class="page__k">Archive</p>
  <h1 class="page__t">Gallery</h1>
  <p class="page__say">Every night, once the film comes back. One room per night,
     and the ones that were invite only stay invite only.</p>

  <ul class="events">
""" + NL.join(tiles) + """
  </ul>
</main>

""" + FOOT + """

<script src="UPassets/js/menu.js?v=VER"></script>
</body>
</html>
""").replace("UP", up).replace("VER", V)
    write(os.path.join(DIR, "gallery", "index.html"), body)


if __name__ == "__main__":
    print("building the gallery, v=" + V)
    counts = {}
    for ev in EVENTS:
        counts[ev["slug"]] = build_room(ev)
        print("  %s: %d prints" % (ev["title"], counts[ev["slug"]]))
    build_index(counts)
    print("done. Remember to bump ?v= on the other pages if site.css changed.")
