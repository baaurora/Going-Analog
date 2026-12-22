/* ============================================================
   GOING ANALOG  —  v2
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var TOP = 10;                       /* running z within the things layer */
  /* ask the same question the stylesheet asks, so layout and script can
     never disagree about which mode the page is in */
  var MQ = window.matchMedia ? window.matchMedia('(max-width: 820px)') : null;
  var SMALL = function () { return MQ ? MQ.matches : window.innerWidth <= 820; };

  /* ---- the 16 kept frames, plus the title card at 0 ---- */
  var P = [
    { t: 1,         sh: 'sq',   alt: 'Going Analog' },
    { f: 'R1-000A', alt: 'A woman laughing behind a paper fan, holding a camera' },
    { f: 'R2-003A', alt: 'Two friends mugging for the camera' },
    { f: 'R2-018A', alt: 'Three friends posing, one sticking their tongue out' },
    { f: 'R2-020A', alt: 'Four friends lined up shoulder to shoulder' },
    { f: 'R2-025A', alt: 'A group sitting in a room with floral wallpaper' },
    { f: 'R3-018A', alt: 'A group leaning in together, mid-conversation' },
    { f: 'R3-019A', alt: 'Three friends in white shirts holding drinks' },
    { f: 'R4-009A', alt: 'Close portrait of a man in a white shirt grinning under flash' },
    { f: 'R4-012A', alt: 'Three people dancing, one holding a folding fan' },
    { f: 'R4-016A', alt: 'Very close frame of two people laughing hard' },
    { f: 'R4-023A', alt: 'A guest beside the table of confiscated phones' },
    { f: 'R5-010A', alt: 'Three women pressed together smiling at the camera' },
    { f: 'R5-012A', alt: 'A woman tilting her head back to shoot a point-and-shoot camera' },
    { f: 'R5-019A', alt: 'Three friends under a large leaf, laughing' },
    { f: 'R6-023A', alt: 'Three friends leaning together for the camera' },
    { f: 'R7-000A', alt: 'A man laughing behind a disposable camera raised to his eye' },
    { f: 'R7-006A', alt: 'Two people holding something glowing between them' },
    { f: 'phone-jail', alt: 'A table of confiscated phones laid out in a numbered organiser' }
  ];

  var OBJ = {
    cam:  'A1-polaroid-camera.png',
    disp: 'A2-disposable-camera.png',
    can:  'A3-film-canister.png',
    neg:  'A4-negative-strip.png',
    clip: 'A11-binder-clip.png',
    pola: 'A12-blank-polaroid.png'
  };

  /* ---- what sits where. x/y are % of the scene, w is px at 1440. ---- */
  /* Prints cascade down the page in overlapping clusters with real size
     variance, so you meet them as you scroll. Objects appear once each:
     one clip, one blank polaroid, one Polaroid camera, one disposable. */
  /* One walk down the page. Every frame overlaps the next, so it reads as a
     line rather than a scatter. x and y are percentages of <main>. Positions
     were solved against the running copy, not eyeballed. */
  var PATH = [
    { p:  3, x:  5.0, y:  6.60, w: 246, rot:  -9, pile: 1, sh: 'sq'   },
    { p:  2, x: 11.4, y:  5.90, w: 254, rot:   7, pile: 1, sh: 'sq'   },
    { p:  1, x:  8.0, y:  4.70, w: 258, rot:  -4, pile: 1, sh: 'sq'   },
    { p:  0, x: 13.6, y:  3.70, w: 276, rot:   5, pile: 1, sh: 'sq', front: 1 },
    { p:  4, x: 18.0, y: 12.50, w: 240, rot:  -7, sh: 'wide' },
    { p:  5, x: 29.0, y: 16.50, w: 190, rot:   5, sh: 'sq'   },
    { p:  6, x: 21.0, y: 21.00, w: 310, rot:   4, sh: 'wide' },
    { p:  7, x: 31.0, y: 25.50, w: 170, rot: -10, sh: 'sq'   },
    { p:  8, x: 17.0, y: 29.50, w: 260, rot:   6, sh: 'wide' },
    { p:  9, x: 10.0, y: 34.00, w: 210, rot:  -4, sh: 'wide' },
    { p: 10, x: 16.0, y: 38.50, w: 180, rot:   9, sh: 'sq'   },
    { p: 11, x: 29.0, y: 42.50, w: 270, rot:  -6, sh: 'wide' },
    { p: 12, x: 46.0, y: 46.50, w: 220, rot:   7, sh: 'sq'   },
    { p: 13, x: 50.0, y: 51.50, w: 300, rot:  -5, sh: 'wide' },
    { p: 14, x: 50.0, y: 57.00, w: 230, rot:  10, sh: 'wide' },
    { p: 15, x: 55.0, y: 61.00, w: 200, rot:  -8, sh: 'sq'   },
    { p: 16, x: 47.0, y: 65.00, w: 240, rot:   5, sh: 'wide' },
    { p: 17, x: 52.0, y: 70.00, w: 210, rot:  -7, sh: 'wide' },
    { p: 18, x: 44.5, y: 64.00, w: 360, rot:  -4, sh: 'tall', front: 1 }
  ];

  var CLIP = { x: 14.8, y: 3.25, w: 92, rot: -38 };

  /* Re-solved for the typewriter setting. Courier runs wider than the old
     sans, so every copy block grew and these had to step out of the way:
     the canister drops below the volumes list, the polaroid camera sits to
     the right of How it works instead of under it, and the disposable moves
     left of the mission. Objects may sit over photographs, never over text. */
  var OBJS = [
    { o: 'can',  x: 76.0, y: 58.0, w: 260, rot:  9 },
    { o: 'cam',  x: 73.5, y: 26.0, w: 300, rot:  6 },
    { o: 'disp', x: 36.5, y: 3.20, w: 300, rot: -8 }
  ];

  /* labels sit in the open space, never within 36px of a frame */
  /* straight sentences, placed in the gaps the walk leaves */
  /* plain sentences, tracking the walk. y order is reading order. */
  /* one run, stepped evenly, each line indented to the shoulder of the
     frame the walk has at that height, so the block traces the path */
  var LABELS = [];

  /* ================= GATE (unchanged from v1) ================= */
  (function gate() {
    var gate = $('#gate'), phone = $('#phone'), jail = $('#jail'),
        stage = $('#stage'), hint = $('#hint'), skip = $('#skip'), site = $('#site');
    if (!gate) return;
    var opened = false, dragging = false, moved = false, id = null;

    function open() {
      if (opened) return;
      opened = true;
      phone.classList.add('is-gone');
      setT(tx, ty, ' scale(.55)');   /* inline transform wins, so carry the shrink */
      jail.classList.add('is-shut');
      hint.textContent = 'THANK YOU. GO INSIDE.';
      hint.classList.add('is-hot');
      try { sessionStorage.setItem('ga_in', '1'); } catch (e) {}
      setTimeout(function () {
        gate.classList.add('is-open');
        site.removeAttribute('inert');
        site.classList.add('is-live');
        setTimeout(function () {
          gate.setAttribute('hidden', '');
          /* The walk is only ever laid out while the gate is still covering
             the page. Once the gate is gone the page is finally in the state
             the dodge has to solve against, so solve it again here. */
          window.dispatchEvent(new Event('ga:in'));
        }, 600);
      }, 620);
    }

    var been = false;
    try { been = sessionStorage.getItem('ga_in') === '1'; } catch (e) {}
    if (been) {
      gate.classList.add('is-open'); gate.setAttribute('hidden', '');
      site.removeAttribute('inert'); site.classList.add('is-live');
      opened = true; return;
    }

    /* The phone is moved with a transform and never with left/top. left/top
       put a layout on the main thread for every pointer event, and the old
       hit test measured three more rects on top of that, which is what made
       this stutter. Everything it needs is measured once, on pointerdown, so
       the drag itself measures nothing, and the writes are folded onto one
       frame instead of one per event. */
    var tx = 0, ty = 0, tx0 = 0, ty0 = 0;   /* where the phone sits, and sat */
    var sx = 0, sy = 0, px = 0, py = 0;     /* pointer: start, and latest */
    var c0x = 0, c0y = 0, jr = null;        /* phone centre and jail, cached */
    var raf = 0, wasHot = null;

    function setT(x, y, extra) {
      phone.style.transform =
        'translateY(-50%) translate3d(' + x + 'px,' + y + 'px,0)' + (extra || '');
    }
    function hotAt(cx, cy) {
      return !!jr && cx > jr.left && cx < jr.right && cy > jr.top && cy < jr.bottom;
    }
    /* only touch the hint when the answer actually changes: rewriting the
       same text every move re-laid it out every move */
    function say(hot) {
      if (hot === wasHot) return;
      wasHot = hot;
      jail.classList.toggle('is-hot', hot);
      hint.classList.toggle('is-hot', hot);
      hint.textContent = hot ? 'LET GO' : 'DRAG YOUR PHONE INTO THE BOX';
    }
    function paint() {
      raf = 0;
      var ddx = px - sx, ddy = py - sy;
      tx = tx0 + ddx; ty = ty0 + ddy;
      setT(tx, ty);
      say(hotAt(c0x + ddx, c0y + ddy));
    }

    phone.addEventListener('pointerdown', function (e) {
      if (opened) return;
      dragging = true; moved = false; id = e.pointerId;
      var r = phone.getBoundingClientRect();
      jr = jail.getBoundingClientRect();
      c0x = r.left + r.width / 2; c0y = r.top + r.height / 2;
      sx = px = e.clientX; sy = py = e.clientY;
      tx0 = tx; ty0 = ty;
      try { phone.setPointerCapture(id); } catch (e) {}
      phone.classList.add('is-held');
    });
    phone.addEventListener('pointermove', function (e) {
      if (!dragging || opened) return;
      moved = true;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    });
    function release() {
      if (!dragging || opened) return;
      dragging = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      phone.classList.remove('is-held');      /* the transition is live again */
      jail.classList.remove('is-hot');
      var ddx = px - sx, ddy = py - sy;
      if (hotAt(c0x + ddx, c0y + ddy)) {
        /* glide the rest of the way in rather than snapping */
        tx = tx0 + (jr.left + jr.width / 2 - c0x);
        ty = ty0 + (jr.top + jr.height * 0.55 - c0y);
        setT(tx, ty);
        open();
      } else {
        tx = 0; ty = 0; setT(0, 0);           /* and glide home on a miss */
        wasHot = null;
        hint.classList.remove('is-hot');
        hint.textContent = 'DRAG YOUR PHONE INTO THE BOX';
      }
    }
    phone.addEventListener('pointerup', release);
    phone.addEventListener('pointercancel', release);

    /* tap, click or keyboard all work. dragging is the nice way in, not the
       only way, so nobody can get stuck staring at a phone that will not move */
    function flyIn() {
      if (opened) return;
      var r = phone.getBoundingClientRect(), jb = jail.getBoundingClientRect();
      tx += jb.left + jb.width / 2 - (r.left + r.width / 2);
      ty += jb.top + jb.height * 0.55 - (r.top + r.height / 2);
      setT(tx, ty);
      setTimeout(open, 300);
    }
    phone.addEventListener('click', function (e) {
      if (opened) return;
      if (e.detail === 0) { open(); return; }   /* keyboard */
      if (!moved) flyIn();
    });
    jail.addEventListener('click', flyIn);
    setTimeout(function () { if (!opened) skip.hidden = false; }, 8000);
    skip.addEventListener('click', open);
  })();

  /* ================= DRAGGING ================= */
  function draggable(el) {
    var id = null, sx = 0, sy = 0, bl = 0, bt = 0, arm = null;
    var px = 0, py = 0, raf = 0;

    function begin(pid) {
      id = pid;
      try { el.setPointerCapture(id); } catch (e) {}
      el.classList.add('is-held');
      el.style.zIndex = String(++TOP);
      el.dataset.moved = '1';
      bl = parseFloat(el.style.left) || 0;
      bt = parseFloat(el.style.top) || 0;
    }

    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      sx = e.clientX; sy = e.clientY;
      if (e.pointerType === 'mouse') { begin(e.pointerId); e.preventDefault(); return; }
      /* touch: press and hold to pick something up, so an ordinary swipe
         still scrolls the page instead of dragging a photograph */
      var pid = e.pointerId;
      arm = setTimeout(function () {
        arm = null;
        el.classList.add('is-armed');
        begin(pid);
      }, 220);
    });

    el.addEventListener('pointermove', function (e) {
      if (id === null) {
        if (arm && (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10)) {
          clearTimeout(arm); arm = null;      /* they meant to scroll */
        }
        return;
      }
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(move);
      if (e.cancelable) e.preventDefault();
    });

    function move() {
      raf = 0;
      el.style.left = (bl + px - sx) + 'px';
      el.style.top = (bt + py - sy) + 'px';
    }

    function up() {
      if (arm) { clearTimeout(arm); arm = null; }
      if (raf) { cancelAnimationFrame(raf); raf = 0; move(); }
      if (id !== null) { el.classList.remove('is-held'); id = null; }
      el.classList.remove('is-armed');
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  }

  /* ================= BUILD THE WALK ================= */
  var host = document.getElementById('cascade');
  var labelHost = document.getElementById('labels');
  var placements = [];

  /* Where the walk is allowed to begin: clear of the mission, measured each
     layout so a copy change moves it rather than needing a new number here. */
  var TOP = 0;
  function measureTop() {
    if (SMALL()) return 0;
    var says = document.querySelector('.says');
    if (!says) return 0;
    var b = says.getBoundingClientRect().bottom - host.getBoundingClientRect().top;
    return Math.max(0, Math.round(b + 46));
  }

  function place(p) {
    var el = p.el, r = host.getBoundingClientRect();
    if (el.dataset.moved) return;
    var small = SMALL();
    var px, x, y;
    if (small) {
      /* the walk narrows into a zigzag so it still reads as one line on a
         phone, sitting behind the copy the way it does everywhere else */
      /* capped, or on a wide phone a tall frame grows past the whole band */
      px = Math.round(Math.min(r.width * (p.kind === 'obj' ? 0.26 : 0.46),
                               p.kind === 'obj' ? 170 : 260));
      /* The zigzag only reads as one line if the two columns actually touch,
         so the offset comes off the frame's real width rather than a fixed
         percentage, which the cap above would otherwise pull apart. */
      var lead = r.width * 0.04;
      x = ((p.i % 2 ? lead + px * 0.55 : lead) / (r.width || 1)) * 100;
      /* The band is a fixed slice of the viewport here, not the whole page,
         so a frame parked near the bottom of it hangs out the far side and
         lands on the copy below. Squeeze the travel by the height of a frame
         and every one of them stays inside the band. */
      var frameH = px * (p.kind === 'obj' ? 1.0 : 1.8);
      y = p.y * Math.max(0, r.height - frameH) / (r.height || 1);
    } else {
      px = Math.round(p.w * Math.min(1, r.width / 1440));
      x = p.x; y = p.y;
    }
    el.style.left = Math.round(r.width * x / 100) + 'px';
    /* The mission now spans the top of the page, so the walk is squeezed into
       what is left underneath it. A uniform squeeze keeps every overlap the
       solve produced, so the path still reads as one line. */
    el.style.top = Math.round(TOP + (r.height - TOP) * y / 100) + 'px';
    el.style.width = px + 'px';
    el.style.setProperty('--pw', px + 'px');
  }

  function makePrint(spec) {
    var p = P[spec.p];
    var fig = document.createElement('figure');
    fig.className = 'thing thing--print ' + spec.sh + (p.t ? ' thing--title' : '');
    fig.style.transform = 'rotate(' + spec.rot + 'deg)';
    var win = document.createElement('div');
    win.className = 'win';
    if (p.t) {
      win.className += ' ';
      var ttl = document.createElement('span');
      ttl.textContent = 'GOING ANALOG';
      win.appendChild(ttl);
      fig.className += ' thing--title';
    } else {
      var img = document.createElement('img');
      img.alt = p.alt; img.loading = 'lazy'; img.decoding = 'async';
      img.addEventListener('error', function () { fig.remove(); });
      img.src = 'photos/' + p.f + '.jpg';
      win.appendChild(img);
    }
    var lip = document.createElement('div');
    lip.className = 'lip';
    fig.appendChild(win); fig.appendChild(lip);
    if (spec.front) fig.classList.add('thing--front');
    return fig;
  }

  function makeObj(file, extra) {
    var d = document.createElement('div');
    d.className = 'thing thing--obj' + (extra || '');
    var img = document.createElement('img');
    img.src = 'assets/objects/' + file;
    img.alt = ''; img.loading = 'lazy';
    img.addEventListener('error', function () { d.remove(); });
    d.appendChild(img);
    return d;
  }

  PATH.forEach(function (spec, i) {
    var el = makePrint(spec);
    host.appendChild(el); draggable(el);
    placements.push({ el: el, i: i, x: spec.x, y: spec.y, w: spec.w, kind: 'print' });
  });

  var clipEl = makeObj(OBJ.clip, ' thing--clip');
  clipEl.style.transform = 'rotate(' + CLIP.rot + 'deg)';
  host.appendChild(clipEl); draggable(clipEl);
  placements.push({ el: clipEl, i: 0, x: CLIP.x, y: CLIP.y, w: CLIP.w, kind: 'obj' });

  OBJS.forEach(function (spec, i) {
    var el = makeObj(OBJ[spec.o]);
    el.style.transform = 'rotate(' + spec.rot + 'deg)';
    host.appendChild(el); draggable(el);
    placements.push({ el: el, i: i + 1, x: spec.x, y: spec.y, w: spec.w, kind: 'obj' });
  });

  LABELS.forEach(function (l) {
    var el = document.createElement('span');
    el.className = 'word dim';
    el.textContent = l.t;
    el.style.left = l.x + '%';
    el.style.top = l.y + '%';
    labelHost.appendChild(el);
  });

  /* Objects sit behind the words, so an overlap does not cover the copy, it
     just makes it unreadable on white. Rather than hand-solve coordinates
     that break the next time the copy changes, any object landing on text
     steps aside: left if there is room, right if not, below the block as a
     last resort. Prints are left alone, the walk is the whole point. */
  var KEEP = '.sec-h, .mission p, .rules li, .vol, .creator p, .reg__head,' +
             '.reg__sub, .reg label, .reg legend, .foot__col';
  function dodgeText() {
    if (SMALL()) return;            /* the phone layout stacks, nothing to dodge */
    var gap = 18, edge = 8;
    var hostR = host.getBoundingClientRect();
    var texts = [].slice.call(document.querySelectorAll(KEEP))
      .map(function (e) { return e.getBoundingClientRect(); })
      .filter(function (r) { return r.width > 4 && r.height > 4; });
    if (!texts.length) return;

    for (var pass = 0; pass < 3; pass++) {
      var moved = false;
      placements.forEach(function (p) {
        if (p.kind !== 'obj' || p.el.dataset.moved) return;
        var r = p.el.getBoundingClientRect(), clash = null;
        texts.forEach(function (t) {
          if (r.right > t.left - gap && r.left < t.right + gap &&
              r.bottom > t.top - gap && r.top < t.bottom + gap) {
            if (!clash || t.left < clash.left) clash = t;
          }
        });
        if (!clash) return;
        moved = true;
        var toLeft  = clash.left - gap - r.width - hostR.left;
        var toRight = clash.right + gap - hostR.left;
        if (toLeft >= edge) {
          p.el.style.left = Math.round(toLeft) + 'px';
        } else if (toRight + r.width <= hostR.width - edge) {
          p.el.style.left = Math.round(toRight) + 'px';
        } else {
          p.el.style.top = Math.round((parseFloat(p.el.style.top) || 0)
                                      + (clash.bottom - r.top) + gap) + 'px';
        }
      });
      if (!moved) break;
    }
  }

  /* A rotated cutout is wider than the box it is placed in: a 92 pixel clip
     at 38 degrees turns its corners out to 129, so an x that looks safe puts
     17 pixels of paper past the edge. The zigzag on a phone starts its first
     column 4 percent in, which is less than that overhang, so the binder clip
     hung off the left of every phone. Measure what is actually painted and
     pull anything that crosses an edge back inside. Left hand overflow costs
     no sideways scroll, but it still reads as a cut. */
  function tuckIn() {
    var r = host.getBoundingClientRect(), edge = 4;
    placements.forEach(function (p) {
      if (p.el.dataset.moved) return;
      var b = p.el.getBoundingClientRect(), dx = 0;
      if (b.left < r.left + edge) dx = (r.left + edge) - b.left;
      else if (b.right > r.right - edge) dx = (r.right - edge) - b.right;
      if (!dx) return;
      p.el.style.left = Math.round((parseFloat(p.el.style.left) || 0) + dx) + 'px';
    });
  }

  function layout() {
    TOP = measureTop();
    placements.forEach(place);
    dodgeText();
    tuckIn();
    labelHost.style.display = SMALL() ? 'none' : '';
  }
  layout();
  window.addEventListener('load', layout);
  /* Courier arrives after the first layout and sets wider than the fallback,
     so the dodge above would otherwise be solved against the wrong text boxes
     and leave an object sitting on the copy until the first resize. */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layout).catch(function () {});
  }
  window.addEventListener('ga:in', layout);
  if (MQ) {
    if (MQ.addEventListener) MQ.addEventListener('change', layout);
    else if (MQ.addListener) MQ.addListener(layout);
  }
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 150); });

/* ================= NAV ================= */
  (function nav() {
    var links = [].slice.call(document.querySelectorAll('[data-nav]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('is-on', a.getAttribute('data-nav') === en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'what'].forEach(function (id) {
      var s = document.getElementById(id); if (s) io.observe(s);
    });
  })();

})();
