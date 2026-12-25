/* ============================================================
   GOING ANALOG  —  THE GALLERY
   Two jobs, each guarded on the markup being there, so the one
   file can load on the index and in a locked room alike:

     1. the lock, the same word and the same session key as the
        12.12 invite, so one way in covers both
     2. holding one print up, with the arrows and Escape

   This is NOT the old camera wall. Nothing here writes to
   storage except the fact that the password was accepted.
   ============================================================ */
(function gallery() {
  var $ = function (s) { return document.querySelector(s); };

  /* ------------------------------------------------------------
     THE LOCK
     ------------------------------------------------------------ */
  (function lockUp() {
    var lock = $('#lock');
    if (!lock) return;

    var WORD = 'LUCKYTHREE', KEY = 'ga_1212';
    var form = $('#lockForm'), pw = $('#pw'), no = $('#no'), room = $('#room');

    var opened = false;
    function open() {
      if (opened) return;
      opened = true;
      /* Start at the top of the wall, not at whatever offset the page
         was left at while the password was being typed. */
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      lock.classList.add('is-open');
      if (room) room.removeAttribute('aria-hidden');
      setTimeout(function () { lock.hidden = true; }, 500);
    }

    var seen = false;
    try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
    if (seen) { open(); }
    else {
      if (room) room.setAttribute('aria-hidden', 'true');
      setTimeout(function () { pw.focus(); }, 120);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var tried = (pw.value || '').trim().toUpperCase().replace(/\s+/g, '');
      if (tried === WORD) {
        try { sessionStorage.setItem(KEY, '1'); } catch (e2) {}
        no.textContent = '';
        open();
      } else {
        no.textContent = 'Not it. Ask whoever sent you.';
        pw.value = '';
        pw.focus();
      }
    });
  })();

  /* ------------------------------------------------------------
     PACKING THE MIXED WALLS

     The polaroids are all one shape so they tile by themselves. The film
     and the digital photographs are not: a landscape frame sharing a row
     with an upright one used to sit in a cell as tall as the upright and
     leave the rest blank. Giving every tile a row span the size of its own
     height lets the short ones stop where they stop.

     The height is readable before the pictures arrive, because every img
     carries width and height, so this does not wait on the network.
     ------------------------------------------------------------ */
  (function pack() {
    var walls = [].slice.call(document.querySelectorAll('.prints--film'));
    if (!walls.length || !window.requestAnimationFrame) return;

    function lay() {
      walls.forEach(function (ul) {
        ul.classList.add('is-packed');
        var cs = getComputedStyle(ul);
        var unit = parseFloat(cs.gridAutoRows) || 4;
        var kids = [].slice.call(ul.children);
        /* Drop every span first, so each tile is measured at its natural
           height and not at the one the last column count gave it. */
        kids.forEach(function (li) { li.style.gridRowEnd = ''; });
        var spans = kids.map(function (li) {
          return Math.max(1, Math.ceil(li.getBoundingClientRect().height / unit));
        });
        kids.forEach(function (li, i) { li.style.gridRowEnd = 'span ' + spans[i]; });
      });
    }

    lay();
    /* The column count changes with the window, and so therefore does every
       height. One pass per frame is plenty. */
    var raf = 0;
    window.addEventListener('resize', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; lay(); });
    });
    /* A late web font or a slow stylesheet can change the heights after the
       first pass, so settle it once more when the page is done. */
    window.addEventListener('load', lay);
  })();

  /* ------------------------------------------------------------
     ONE PRINT, HELD UP
     ------------------------------------------------------------ */
  (function lightbox() {
    var box = $('#lb');
    if (!box) return;

    var prints = [].slice.call(document.querySelectorAll('.print'));
    if (!prints.length) return;

    var img = $('#lbImg'), num = $('#lbN'),
        prev = $('#lbPrev'), next = $('#lbNext'), x = $('#lbX'),
        save = $('#lbSave'), note = $('#lbNote');
    var at = -1, cameFrom = null, asked = 0;

    /* What the file is called once it is on someone's phone. "ga1212-04.jpg"
       means nothing in a camera roll; this does. */
    var SET = (document.querySelector('.page__t') || {}).textContent || 'going-analog';
    function saveName(i) {
      return 'going-analog-' + SET.trim().replace(/[^0-9a-z]+/gi, '') +
             '-' + String(i + 1).padStart(2, '0') + '.jpg';
    }

    /* The grid shows a 440px thumbnail. Held up it should be the full
       scan, which is the same name one folder up. */
    function fullOf(el) {
      return el.querySelector('img').getAttribute('src').replace('/t/', '/');
    }

    /* Putting the full scan straight into src looks right on a fast desktop and
       is wrong on a phone: the browser keeps the PREVIOUS print on screen until
       the new file has decoded, while the counter has already moved on. You tap
       print 150 and spend a second looking at print 40 labelled 150 of 227.

       So the thumbnail goes up first. It is the print you just tapped, it is
       already in the cache because it is on the wall behind you, and it appears
       in the same frame as the number. The scan replaces it once it has decoded.
       `asked` settles the race when someone holds the arrow down: a scan that
       arrives after a later print was asked for is dropped rather than shown. */
    function show(i) {
      if (i < 0 || i >= prints.length) return;
      at = i;
      var el = prints[i], thumb = el.querySelector('img');
      var src = fullOf(el), mine = ++asked;

      img.alt = thumb.getAttribute('alt') || '';
      num.textContent = (i + 1) + ' / ' + prints.length;
      prev.disabled = i === 0;
      next.disabled = i === prints.length - 1;
      if (note) note.textContent = '';

      var pre = new Image();
      pre.onload = function () { if (mine === asked) img.src = src; };
      pre.src = src;
      /* Already seen once, so there is nothing to stand in for. */
      if (pre.complete) { img.src = src; }
      else { img.src = thumb.currentSrc || thumb.src; }

      /* Next is what nearly everyone asks for next. Fetch it quietly now so
         the arrow is instant and the stand-in is never needed twice. */
      if (i + 1 < prints.length) { (new Image()).src = fullOf(prints[i + 1]); }
    }

    function openAt(i, from) {
      cameFrom = from || null;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      show(i);
      x.focus();
    }

    function close() {
      box.hidden = true;
      document.body.style.overflow = '';
      /* Put the reader back on the print they opened, not at the top. */
      if (cameFrom) { cameFrom.focus(); cameFrom = null; }
    }

    prints.forEach(function (el, i) {
      el.addEventListener('click', function () { openAt(i, el); });
    });

    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    x.addEventListener('click', close);

    /* Saving one.

       A phone wants the share sheet: on iOS that is the only route to
       "Save Image" from a web page, and it also opens AirDrop and Messages,
       which is how these actually travel. Everything else gets a download,
       which works because the file is served from this same site and the
       download attribute is honoured for same-origin links.

       The share path needs the bytes, so the file is fetched first. If the
       fetch or the share is refused, the download is still there underneath,
       and a share the reader simply cancels is not an error to report. */
    function canShareFile(file) {
      try { return !!(navigator.canShare && navigator.canShare({ files: [file] })); }
      catch (e) { return false; }
    }

    function fallbackDownload(url, name) {
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
    }

    save.addEventListener('click', function () {
      if (at < 0) return;
      var url = fullOf(prints[at]), name = saveName(at);
      note.textContent = '';
      if (!(window.fetch && navigator.share)) { fallbackDownload(url, name); return; }

      save.disabled = true;
      note.textContent = 'Getting it\u2026';
      fetch(url).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.blob();
      }).then(function (blob) {
        var file = new File([blob], name, { type: blob.type || 'image/jpeg' });
        if (!canShareFile(file)) { fallbackDownload(url, name); return; }
        return navigator.share({ files: [file] });
      }).catch(function (err) {
        /* AbortError is the reader closing the sheet. Nothing went wrong. */
        if (!err || err.name !== 'AbortError') fallbackDownload(url, name);
      }).then(function () {
        save.disabled = false;
        note.textContent = '';
      });
    });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') { close(); }
      else if (e.key === 'ArrowLeft') { show(at - 1); }
      else if (e.key === 'ArrowRight') { show(at + 1); }
    });
  })();
})();
