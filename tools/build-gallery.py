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
        "dir": "12.12",
        "mark": "GO.A1212: Birthday Edition",
        "line": "Make a wish and watch it come true.",
        "title": "12.12",
        "tile_slug": "1212",
        "tile": "ga1212-06.jpg",
        "tile_alt": "The three birthday girls, arm in arm against the star wall",
        "locked": True,
        # A night can hold more than one kind of print. These come out as
        # separate walls down the one room, in this order.
        "sets": [
            {"slug": "1212",      "label": "Polaroids",   "kind": "pola"},
            {"slug": "1212-film", "label": "Disposables", "kind": "film"},
            # Off a camera, not off a phone: the door policy held. These were
            # saved to Bianca's roll in one sitting and they keep that order,
            # so the wall runs the way the night ran. Same square treatment as
            # the film, since they come back both ways up too.
            {"slug": "1212-cam",  "label": "Digital",     "kind": "film",
             "wall": "cam", "uprights_first": True},
            # `deal` means this one is not a wall of its own. The cards are
            # spaced out down the room so you come upon them between the
            # photographs, the way they turned up on the night.
            {"slug": "1212-wish", "label": "Wishes", "kind": "wish", "deal": True},
        ],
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
  <p class="lock__say">These are invite only. Enter the password.</p>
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
# The cards were loose on a table rather than pinned, so they lie at a looser
# angle than the prints. Fixed, like the prints: the same room every visit.
WISHTURNS = [2.2, -1.5, 1.1, -2.5, 1.7, -1.0, 2.7, -1.9, 1.4, -2.2, 0.8, -1.6]


def head(title, desc, up):
    return (HEAD.replace("TITLE", title).replace("DESC", desc)
                .replace("UP", up).replace("VER", V).replace("BODYCSS", BODYCSS))


def jpeg_size(path):
    """Width and height straight out of a JPEG's SOF marker.

    The film frames come back from the lab both ways up, so the page cannot
    assume one shape for all of them. Reading it here rather than leaning on
    Pillow keeps this script runnable on a plain Python with nothing
    installed, which is the whole point of it.
    """
    with open(path, "rb") as f:
        if f.read(2) != b"\xff\xd8":
            return None
        while True:
            b = f.read(1)
            if not b:
                return None
            if b != b"\xff":
                continue
            while b == b"\xff":
                b = f.read(1)
            m = b[0]
            if m in (0xD8, 0xD9) or 0xD0 <= m <= 0xD7:
                continue
            ln = f.read(2)
            if len(ln) < 2:
                return None
            ln = (ln[0] << 8) + ln[1]
            # the SOF markers carry the dimensions; DHT, DAC and the restarts do not
            if m in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                     0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                d = f.read(5)
                return ((d[3] << 8) + d[4], (d[1] << 8) + d[2])
            f.seek(ln - 2, 1)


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
    up = "../../"

    # Walls are photographs, by medium. Anything marked `deal` is threaded
    # through them instead of getting a wall of its own.
    def ordered(st):
        names = prints_of(st["slug"])
        if not st.get("uprights_first"):
            return names
        # A row of the grid is as tall as the tallest frame in it, so an
        # upright standing next to a landscape leaves a hole under the
        # landscape. Standing the uprights together means a row holds one
        # shape or the other and sits to its own height. The order inside
        # each group is left alone, so the night still runs in sequence
        # within them. Measured, not assumed from the file name.
        tall, wide = [], []
        for p in names:
            w, h = jpeg_size(os.path.join(DIR, "assets/img/gallery",
                                          st["slug"], "t", p)) or (1, 1)
            (tall if h > w else wide).append(p)
        return tall + wide

    walls = [(st, ordered(st)) for st in ev["sets"] if not st.get("deal")]
    cards = [(st, p) for st in ev["sets"] if st.get("deal")
             for p in prints_of(st["slug"])]

    total = sum(len(ns) for _, ns in walls)
    # One card after roughly every total/len(cards) photographs, which spreads
    # them across both walls rather than banking them at either end.
    drops = {}
    for i, c in enumerate(cards):
        drops.setdefault(int(round((i + 0.5) * total / len(cards))), []).append(c)

    def tile(n, st, p, kind):
        if kind == "pola":
            w, h = 440, 541
            turn, cls = ' style="--r:%sdeg"' % TURNS[(n - 1) % len(TURNS)], ""
            label, alt = "Print %d" % n, "Print %d from %s" % (n, ev["title"])
        else:
            # Film comes back both ways up, and a card is whatever size the pad
            # was, so each one carries its own shape. A fixed box would crop the
            # upright frames in half.
            w, h = jpeg_size(os.path.join(DIR, "assets/img/gallery",
                                          st["slug"], "t", p)) or (560, 374)
            if kind == "film":
                turn, cls = "", " print--film"
                label, alt = "Print %d" % n, "Print %d from %s" % (n, ev["title"])
            else:
                turn = ' style="--r:%sdeg"' % WISHTURNS[(n - 1) % len(WISHTURNS)]
                cls, label = " print--wish", "A wish"
                # Deliberately not a transcription. The door on this room is a
                # door and not a safe, and these are people's own wishes.
                alt = "A wish someone wrote at %s, in marker on an index card" % ev["title"]
        return ('      <li><button class="print%s" type="button"%s\n'
                '              aria-label="%s, open it larger">\n'
                '        <img src="%sassets/img/gallery/%s/t/%s" width="%d" height="%d"\n'
                '             loading="lazy" decoding="async" alt="%s"></button></li>'
                % (cls, turn, label, up, st["slug"], p, w, h, alt))

    sets, n, seen = [], 0, 0
    for st, names in walls:
        items = []
        for p in names:
            n += 1
            items.append(tile(n, st, p, st["kind"]))
            seen += 1
            for cst, cp in drops.get(seen, []):
                n += 1
                items.append(tile(n, cst, cp, "wish"))
        sets.append(
            '  <section class="set">\n'
            '    <h2 class="set__t">%s <span class="set__n">%d</span></h2>\n'
            '    <ul class="prints%s">\n%s\n    </ul>\n'
            '  </section>'
            % (st["label"], len(names),
               (" prints--film" if st["kind"] == "film" else "")
               + (" prints--" + st["wall"] if st.get("wall") else ""),
               NL.join(items)))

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
""" + (NL + NL).join(sets) + """
</main>

""" + FOOT + "\n\n" + LIGHTBOX + ("\n\n" + LOCK if ev["locked"] else "") + """

<script src="UPassets/js/menu.js?v=VER"></script>
<script src="UPassets/js/gallery.js?v=VER"></script>
</body>
</html>
""")
    body = (body.replace("MARKCODE", ev["mark"].split(":")[0])
                .replace("TITLE", ev["title"]).replace("COUNT", str(n))
                .replace("UP", up).replace("VER", V))
    write(os.path.join(DIR, "gallery", ev["dir"], "index.html"), body)
    return n


def build_index():
    up = "../"
    tiles = []
    for ev in EVENTS:
        tw, th = jpeg_size(os.path.join(DIR, "assets/img/gallery",
                                        ev["tile_slug"], "t", ev["tile"])) or (440, 541)
        tiles.append("""    <li>
      <a class="ev-card" href="DIR/">
        <img class="ev-card__pic" src="UPassets/img/gallery/TILESLUG/t/TILE"
             width="TILEW" height="TILEH" alt="ALT">
        <span class="ev-card__m">MARK</span>
      </a>
    </li>""".replace("DIR", ev["dir"]).replace("TILESLUG", ev["tile_slug"])
             .replace("TILEW", str(tw)).replace("TILEH", str(th))
             .replace("TILE", ev["tile"]).replace("ALT", ev["tile_alt"])
             .replace("MARK", ev["mark"])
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
  <h1 class="page__t">Gallery</h1>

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
        counts[ev["dir"]] = build_room(ev)
        print("  %s: %d prints" % (ev["title"], counts[ev["dir"]]))
    build_index()
    print("done. Remember to bump ?v= on the other pages if site.css changed.")
