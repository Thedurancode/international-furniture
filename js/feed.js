(function () {
  'use strict';

  var PHONE = '+19087559788';
  var MAPS = 'https://www.google.com/maps/dir/?api=1&destination=124+E+Front+St+Plainfield+NJ+07060';

  // Hours from the store's Google listing (checked Dec 2026). 0 = Sunday.
  var HOURS = [
    { d: 'Sunday', o: 11, c: 17 },
    { d: 'Monday', o: 11, c: 22 },
    { d: 'Tuesday', o: 10, c: 21 },
    { d: 'Wednesday', o: 10, c: 21 },
    { d: 'Thursday', o: 10, c: 21 },
    { d: 'Friday', o: 10, c: 21 },
    { d: 'Saturday', o: 10, c: 21 }
  ];

  var SLIDES = [
    { id: 'living', room: 'Living room', video: 'lamp-sofa',
      title: 'Lamps on, feet up',
      caption: 'Deep sectionals and soft throw pillows for the room everyone ends up in.',
      points: ['Sectionals, sofas and loveseats', 'Accent pillows and table lamps', 'Ask about delivery in Union County'] },
    { room: 'Living room', video: 'sofa-linen',
      title: 'Light linen, bright room',
      caption: 'Pale fabrics and clean arms keep a small living room feeling open.',
      points: ['Light fabric sofas', 'Accent chairs', 'Side tables and lighting'] },
    { room: 'Living room', video: 'cushions',
      title: 'Plump it up',
      caption: 'Swap the pillows, change the whole sofa. Mix and match in the showroom.',
      points: ['Throw pillows in every color', 'Wall art and mirrors'] },
    { id: 'bedroom', room: 'Bedroom', video: 'bedroom-modern',
      title: 'Low bed, clean lines',
      caption: 'Modern platform beds with matching dressers and nightstands.',
      points: ['Queen and king bedroom sets', 'Dressers, mirrors and nightstands', 'Mattresses'] },
    { room: 'Bedroom', video: 'bedroom-classic',
      title: 'Classic and a little grand',
      caption: 'Traditional frames, carved details and rugs to pull it together.',
      points: ['Traditional bedroom sets', 'Area rugs', 'Accent chairs for the corner'] },
    { id: 'dining', room: 'Dining', video: 'dining-black',
      title: 'Seats six, easy',
      caption: 'A dark table and modern chairs for the nights the whole family comes over.',
      points: ['Dining sets for 4 to 8', 'Extra chairs sold by the pair'] },
    { room: 'Dining', video: 'dining-glass',
      title: 'Glass top, long table',
      caption: 'Glass and upholstered chairs for a dining room that feels like an event.',
      points: ['Glass and wood dining tables', 'Upholstered dining chairs', 'Buffets and china cabinets'] },
    { room: 'Whole home', video: 'apartment',
      title: 'Do the whole place',
      caption: 'Moving in? Furnish the living room, dining room and bedroom in one trip.',
      points: ['Living, dining and bedroom in one store', 'Ask about financing options', 'Ask about delivery and setup'] },
    { room: 'Details', video: 'pillows',
      title: 'Finish with color',
      caption: 'Bold pillows and throws are the fastest way to make a room yours.',
      points: ['Decorative pillows and throws', 'Lamps and décor'] }
  ];

  var feed = document.getElementById('feed');
  var bar = document.getElementById('progress-bar');
  var toast = document.getElementById('toast');
  var backdrop = document.getElementById('backdrop-img');

  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var saved = store.get('if-saved') || {};

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var lowData = conn.saveData || /2g|3g/.test(conn.effectiveType || '');
  var autoplay = !reduceMotion && !lowData;

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4l8 7.5-8 7.5v-4.6c-5 0-8.3 1.6-10.5 5.1.9-5.1 3.8-9.6 10.5-10.5V4z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.5 15.5 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V7a5 5 0 0110 0v1h3l-1 13H5L4 8h3zm2 0h6V7a3 3 0 00-6 0v1z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function slideHTML(s, i) {
    var on = !!saved[s.video];
    return '<section class="slide" data-i="' + i + '" data-room="' + esc(s.room) + '"' + (s.id ? ' id="' + s.id + '"' : '') + ' aria-label="' + esc(s.title) + '">' +
      '<video class="clip" muted loop playsinline preload="none" poster="assets/poster/' + s.video + '.webp" data-src="assets/video/' + s.video + '.mp4"></video>' +
      '<button class="tap" type="button" aria-label="Pause video"></button>' +
      '<span class="paused-icon" aria-hidden="true">' + ICON.play + '</span>' +
      '<div class="shade" aria-hidden="true"></div>' +
      '<div class="rail">' +
        '<button type="button" class="rail-btn save' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-act="save"><span class="disc">' + ICON.heart + '</span><span class="lbl">' + (on ? 'Saved' : 'Save') + '</span></button>' +
        '<button type="button" class="rail-btn" data-act="share"><span class="disc">' + ICON.share + '</span><span class="lbl">Share</span></button>' +
        '<a class="rail-btn" href="tel:' + PHONE + '"><span class="disc">' + ICON.phone + '</span><span class="lbl">Call</span></a>' +
        '<a class="rail-btn" href="' + MAPS + '" target="_blank" rel="noopener"><span class="disc">' + ICON.pin + '</span><span class="lbl">Visit</span></a>' +
      '</div>' +
      '<div class="caption">' +
        '<p class="handle">International Furniture <span>Plainfield, NJ</span></p>' +
        '<h2>' + esc(s.title) + '</h2>' +
        '<p class="cap">' + esc(s.caption) + '</p>' +
        '<button type="button" class="shop-chip" data-act="shop">' + ICON.bag + '<span><b>' + esc(s.room) + '</b> Ask in store</span></button>' +
      '</div>' +
    '</section>';
  }

  function hoursHTML() {
    var now = new Date(); var today = now.getDay();
    var out = '';
    for (var k = 1; k <= 7; k++) {
      var i = k % 7; var h = HOURS[i];
      out += '<li' + (i === today ? ' class="today"' : '') + '><span>' + h.d + '</span><span>' + fmt(h.o) + ' to ' + fmt(h.c) + '</span></li>';
    }
    return out;
  }
  function fmt(h) { var ap = h >= 12 ? 'pm' : 'am'; var x = h % 12 || 12; return x + ap; }
  function openStatus() {
    // Evaluate in store time (America/New_York)
    var parts;
    try {
      parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    } catch (e) { return ''; }
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }, d = 0, hr = 0, mn = 0;
    parts.forEach(function (p) { if (p.type === 'weekday') d = wd[p.value]; if (p.type === 'hour') hr = +p.value % 24; if (p.type === 'minute') mn = +p.value; });
    var t = hr + mn / 60, h = HOURS[d];
    if (t >= h.o && t < h.c) return '<span class="dot open"></span>Open now until ' + fmt(h.c);
    if (t < h.o) return '<span class="dot"></span>Opens today at ' + fmt(h.o);
    var n = HOURS[(d + 1) % 7];
    return '<span class="dot"></span>Closed now. Opens ' + n.d + ' at ' + fmt(n.o);
  }

  function visitHTML() {
    return '<section class="slide visit" id="visit" data-room="Visit" aria-labelledby="visit-title">' +
      '<div class="visit-inner">' +
        '<p class="status" id="status">' + openStatus() + '</p>' +
        '<h2 id="visit-title" class="visit-title"><span>Come sit</span><span>on it.</span></h2>' +
        '<address class="visit-addr"><a href="' + MAPS + '" target="_blank" rel="noopener">124 E Front St<br>Plainfield, NJ 07060</a></address>' +
        '<a class="visit-phone" href="tel:' + PHONE + '">(908) 755-9788</a>' +
        '<div class="map"><iframe title="Map to International Furniture, 124 E Front St, Plainfield" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=International+Furniture,+124+E+Front+St,+Plainfield,+NJ+07060&z=16&output=embed"></iframe></div>' +
        '<ul class="hours">' + hoursHTML() + '</ul>' +
        '<div class="visit-actions">' +
          '<a class="btn btn-tag" href="tel:' + PHONE + '">Call the showroom</a>' +
          '<a class="btn btn-ghost" href="' + MAPS + '" target="_blank" rel="noopener">Get directions</a>' +
        '</div>' +
        '<p class="fine">Downtown Plainfield, between Park Ave and Watchung Ave. Videos show the styles we carry; stock on the floor changes every week.</p>' +
        '<p class="fine copy">&copy; ' + new Date().getFullYear() + ' International Furniture</p>' +
      '</div>' +
    '</section>';
  }

  feed.innerHTML = SLIDES.map(slideHTML).join('') + visitHTML();
  var hd = document.getElementById('hours-desktop'); if (hd) hd.innerHTML = hoursHTML();

  var slides = Array.prototype.slice.call(feed.querySelectorAll('.slide'));
  var current = null;

  function load(v) { if (v && !v.src && v.dataset.src) { v.src = v.dataset.src; } }

  function activate(slide) {
    if (current === slide) return;
    current = slide;
    var i = slides.indexOf(slide);
    slides.forEach(function (s, j) {
      var v = s.querySelector('video');
      if (!v) return;
      if (Math.abs(j - i) <= 1) load(v);
      if (s !== slide) { v.pause(); s.classList.remove('is-paused'); }
    });
    var v = slide.querySelector('video');
    if (v) {
      if (autoplay && !slide.classList.contains('user-paused')) {
        var p = v.play(); if (p && p.catch) p.catch(function () { slide.classList.add('is-paused'); });
      } else { slide.classList.add('is-paused'); }
      backdrop.src = v.getAttribute('poster');
    }
    var room = slide.dataset.room;
    document.querySelectorAll('.tabs a').forEach(function (a) {
      var t = a.dataset.tab;
      var match = (t === 'living' && room === 'Living room') || (t === 'bedroom' && room === 'Bedroom') ||
                  (t === 'dining' && room === 'Dining') || (t === 'visit' && room === 'Visit');
      if (match) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('on-visit', room === 'Visit');
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.6) activate(e.target); });
  }, { root: feed, threshold: [0.6] });
  slides.forEach(function (s) { io.observe(s); });

  // Progress bar for the playing clip
  (function tick() {
    var v = current && current.querySelector('video');
    bar.style.transform = 'scaleX(' + (v && v.duration ? v.currentTime / v.duration : 0) + ')';
    requestAnimationFrame(tick);
  })();

  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  function toggleSave(slide, forceOn) {
    var s = SLIDES[+slide.dataset.i]; if (!s) return;
    var btn = slide.querySelector('.save');
    var on = forceOn ? true : !saved[s.video];
    if (on) saved[s.video] = 1; else delete saved[s.video];
    store.set('if-saved', saved);
    btn.classList.toggle('is-on', on); btn.setAttribute('aria-pressed', on);
    btn.querySelector('.lbl').textContent = on ? 'Saved' : 'Save';
    say(on ? 'Saved. Show this screen in the store.' : 'Removed from saved');
  }

  function burst(slide, x, y) {
    if (reduceMotion) return;
    var h = document.createElement('span');
    h.className = 'burst'; h.innerHTML = ICON.heart;
    var r = slide.getBoundingClientRect();
    h.style.left = (x - r.left) + 'px'; h.style.top = (y - r.top) + 'px';
    slide.appendChild(h);
    setTimeout(function () { h.remove(); }, 800);
  }

  // Tap to pause, double-tap to save
  var lastTap = 0, tapTimer;
  feed.addEventListener('click', function (e) {
    var slide = e.target.closest('.slide'); if (!slide) return;
    var act = e.target.closest('[data-act]');
    if (act) {
      var a = act.dataset.act;
      if (a === 'save') toggleSave(slide);
      if (a === 'share') share(slide);
      if (a === 'shop') openSheet(+slide.dataset.i, act);
      return;
    }
    if (!e.target.closest('.tap')) return;
    var now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer); lastTap = 0;
      burst(slide, e.clientX, e.clientY); toggleSave(slide, true);
      return;
    }
    lastTap = now;
    tapTimer = setTimeout(function () {
      var v = slide.querySelector('video'); if (!v) return;
      load(v);
      if (v.paused) { v.play(); slide.classList.remove('is-paused', 'user-paused'); e.target.setAttribute('aria-label', 'Pause video'); }
      else { v.pause(); slide.classList.add('is-paused', 'user-paused'); e.target.setAttribute('aria-label', 'Play video'); }
    }, 260);
  });

  function share(slide) {
    var s = SLIDES[+slide.dataset.i];
    var data = { title: 'International Furniture, Plainfield', text: s.title + ' at International Furniture, 124 E Front St, Plainfield NJ', url: location.href.split('#')[0] };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(function () { say('Link copied'); }, function () { say(data.url); });
    else say(data.url);
  }

  // Bottom sheet
  var sheet = document.getElementById('sheet'), opener = null;
  function openSheet(i, from) {
    var s = SLIDES[i]; opener = from;
    document.getElementById('sheet-room').textContent = s.room;
    document.getElementById('sheet-title').textContent = s.title;
    document.getElementById('sheet-body').textContent = s.caption;
    document.getElementById('sheet-points').innerHTML = s.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    document.getElementById('sheet-text').href = 'sms:' + PHONE + '?&body=' + encodeURIComponent('Hi! I saw "' + s.title + '" on your website. Do you have something like it in stock?');
    sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add('open'); });
    sheet.querySelector('.sheet-grab').focus();
  }
  function closeSheet() {
    sheet.classList.remove('open');
    setTimeout(function () { sheet.hidden = true; }, reduceMotion ? 0 : 260);
    if (opener) opener.focus();
  }
  sheet.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSheet(); });

  document.addEventListener('keydown', function (e) {
    if (!sheet.hidden && e.key === 'Escape') { closeSheet(); return; }
    if (!sheet.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      e.preventDefault();
      var i = slides.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1);
      if (slides[i]) slides[i].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

  // Tabs scroll inside the feed
  document.querySelectorAll('.tabs a, a.mini-mark, a.wordmark').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var t = id === 'top' ? slides[0] : document.getElementById(id);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // Swipe hint on first slide
  if (!store.get('if-swiped')) {
    slides[0].insertAdjacentHTML('beforeend', '<p class="hint" aria-hidden="true">Swipe up</p>');
    feed.addEventListener('scroll', function once() { store.set('if-swiped', 1); var h = feed.querySelector('.hint'); if (h) h.remove(); feed.removeEventListener('scroll', once); }, { passive: true });
  }

  setInterval(function () { var st = document.getElementById('status'); if (st) st.innerHTML = openStatus(); }, 60000);

  if (location.hash) { var t0 = document.getElementById(location.hash.slice(1)); if (t0) t0.scrollIntoView(); }
  activate(slides[0]);
})();
