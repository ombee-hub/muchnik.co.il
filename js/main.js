(function () {
  'use strict';

  var PHONE_INTL = '972523868916';

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile drawer
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('drawer');
  var overlay = document.querySelector('.drawer-overlay');
  var closeBtn = document.querySelector('.drawer-close');
  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) closeBtn.focus(); else toggle.focus({ preventScroll: true });
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () { setDrawer(true); });
    closeBtn.addEventListener('click', function () { setDrawer(false); });
    overlay.addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) setDrawer(false);
    });
  }

  // Compound dropdown (header): button toggles, Esc / outside click closes; chevron flips up/down
  document.querySelectorAll('.has-sub').forEach(function (item) {
    var btn = item.querySelector('.sub-toggle');
    if (!btn) return;
    function set(open) { item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'סגירת תפריט המתחם' : 'פתיחת תפריט המתחם'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!item.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  // Compound list inside the mobile drawer
  document.querySelectorAll('.drawer-sub').forEach(function (sub) {
    var btn = sub.querySelector('.drawer-sub-toggle'), list = sub.querySelector('.drawer-sub-list');
    if (!btn || !list) return;
    btn.addEventListener('click', function () {
      var open = !sub.classList.contains('open');
      sub.classList.toggle('open', open);
      list.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'סגירת תפריט המתחם' : 'פתיחת תפריט המתחם');
    });
    // close the drawer when jumping to an anchor on the same page
    list.addEventListener('click', function (e) { if (e.target.closest('a') && document.body.classList.contains('drawer-open')) setDrawer(false); });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.parentElement.children.length > 2 ? (i % 3) * 80 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Gallery filter (gallery.html) — #rooms / #yard in the URL preselects a group
  var filters = document.querySelectorAll('[data-filter]');
  var galleryItems = document.querySelectorAll('#gallery [data-group]');
  function applyFilter(key) {
    var found = false;
    filters.forEach(function (b) { var on = b.getAttribute('data-filter') === key; b.setAttribute('aria-pressed', String(on)); if (on) found = true; });
    if (!found) { key = 'all'; filters[0] && filters[0].setAttribute('aria-pressed', 'true'); }
    galleryItems.forEach(function (it) { it.hidden = key !== 'all' && it.getAttribute('data-group') !== key; });
  }
  if (filters.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-filter');
        applyFilter(key);
        history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
      });
    });
    if (location.hash) applyFilter(location.hash.slice(1));
  }

  // Lightbox — every [data-lb] button opens its group
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
    var list = [], idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + list.length) % list.length;
      var btn = list[idx], inner = btn.querySelector('img');
      lbImg.src = btn.getAttribute('data-full');
      lbImg.alt = inner ? inner.alt : '';
      lbCount.textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
      lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = list.length < 2;
    }
    function open(btn) {
      var g = btn.getAttribute('data-lb');
      list = Array.prototype.filter.call(document.querySelectorAll('[data-lb="' + g + '"]'), function (b) { return !b.hidden; });
      lastFocus = btn;
      lb.hidden = false; lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      show(list.indexOf(btn));
      lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('open'); lb.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lb]');
      if (btn && !lb.contains(btn)) { e.preventDefault(); open(btn); }
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx + 1);   // RTL: left = next
      else if (e.key === 'ArrowRight') show(idx - 1);
      else if (e.key === 'Tab') {                     // keep focus inside
        var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return !b.hidden; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // swipe on touch screens
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(dx > 0 ? idx + 1 : idx - 1);
    });
  }

  // Contact form → WhatsApp message
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  function fmtDate(v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var ok = true, firstBad = null;
    [
      ['name', name.length > 1],
      ['phone', /^\d{9,10}$/.test(phone.replace(/\D/g, ''))],
      ['consent', form.consent.checked]
    ].forEach(function (pair) {
      var input = form[pair[0]];
      input.closest('.field').classList.toggle('invalid', !pair[1]);
      input.setAttribute('aria-invalid', String(!pair[1]));
      if (!pair[1]) { ok = false; if (!firstBad) firstBad = input; }
    });
    if (!ok) {
      var labels = { name: 'שם מלא', phone: 'טלפון תקין (9–10 ספרות)', consent: 'אישור מדיניות הפרטיות' };
      var bad = Array.prototype.map.call(form.querySelectorAll('[aria-invalid="true"]'), function (el) { return labels[el.name]; }).filter(Boolean);
      note.textContent = 'חסר: ' + bad.join(', ') + '.';
      note.classList.add('error');
      firstBad.focus();
      return;
    }
    note.classList.remove('error');
    note.textContent = '';

    var cin = fmtDate(form.checkin.value), cout = fmtDate(form.checkout.value);
    var text = 'שלום הדס ויוסי, הגעתי מהאתר של צימרים מוצ\'ניק.\n' +
      'שם: ' + name + '\n' +
      'טלפון: ' + phone +
      (cin || cout ? '\nתאריכים: ' + (cin || '?') + ' – ' + (cout || '?') : '') +
      (form.guests.value.trim() ? '\nאורחים: ' + form.guests.value.trim() : '') +
      (form.cabins.value ? '\nמספר צימרים: ' + form.cabins.value : '') +
      (form.message.value.trim() ? '\nהודעה: ' + form.message.value.trim() : '');

    window.open('https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

    var success = document.getElementById('formSuccess');
    form.classList.add('is-sent');
    success.hidden = false;
    success.setAttribute('tabindex', '-1');
    success.focus();
    form.reset();
  });
  if (form) ['name', 'phone', 'consent'].forEach(function (n) {
    form[n].addEventListener(n === 'consent' ? 'change' : 'input', function () {
      this.closest('.field').classList.remove('invalid');
      this.removeAttribute('aria-invalid');
    });
  });
  var again = document.getElementById('formAgain');
  if (again && form) again.addEventListener('click', function () {
    form.classList.remove('is-sent');
    document.getElementById('formSuccess').hidden = true;
    form.name.focus();
  });
  // checkout can't be before checkin
  if (form) form.checkin.addEventListener('change', function () { form.checkout.min = this.value; });

  // Area recommendations — filter chips (#food / #hikes … in the URL preselects) + details dialog
  var recChips = document.querySelectorAll('[data-rec-filter]');
  var recCards = document.querySelectorAll('.rec-card');
  var recEmpty = document.getElementById('recEmpty');
  function applyRec(key) {
    var found = false, shown = 0;
    recChips.forEach(function (b) { var on = b.getAttribute('data-rec-filter') === key; b.setAttribute('aria-pressed', String(on)); if (on) found = true; });
    if (!found) { key = 'all'; recChips[0] && recChips[0].setAttribute('aria-pressed', 'true'); }
    recCards.forEach(function (c) {
      var show = key === 'all' || (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + key + ' ') > -1;
      c.hidden = !show; if (show) shown++;
    });
    if (recEmpty) recEmpty.hidden = shown > 0;
  }
  if (recChips.length) {
    recChips.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-rec-filter');
        applyRec(key);
        history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
      });
    });
  }
  var dlg = document.getElementById('recDialog');
  if (dlg && typeof dlg.showModal === 'function') {
    var dImg = dlg.querySelector('.dlg-media img'), dTags = dlg.querySelector('.rec-tags'),
        dTitle = dlg.querySelector('h2'), dText = dlg.querySelector('.dlg-text'), lastRec = null;
    function openRec(card, push) {
      var img = card.querySelector('.media img');
      dImg.src = img.getAttribute('src'); dImg.alt = img.alt;
      dTags.innerHTML = card.querySelector('.rec-tags').innerHTML;
      dTitle.textContent = card.querySelector('h3').textContent;
      dText.innerHTML = card.querySelector('.rec-full').innerHTML;
      lastRec = card.querySelector('.rec-open');
      dlg.showModal();
      dlg.querySelector('.dlg-body').scrollTop = 0;
      if (push) history.replaceState(null, '', '#' + card.id);
    }
    document.querySelectorAll('.rec-open').forEach(function (b) {
      b.addEventListener('click', function () { openRec(b.closest('.rec-card'), true); });
    });
    dlg.querySelector('.dlg-close').addEventListener('click', function () { dlg.close(); });
    // links between recommendations inside the dialog (#rec-869 …)
    dlg.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#rec-"]'); if (!a) return;
      var card = document.querySelector(a.getAttribute('href')); if (!card) return;
      e.preventDefault(); dlg.close(); openRec(card, true);
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      if (/^#rec-/.test(location.hash)) history.replaceState(null, '', location.pathname);
      if (lastRec) lastRec.focus({ preventScroll: true });
    });
    // deep link from the old site: area.html#rec-1234
    var target = location.hash && /^#rec-\d+$/.test(location.hash) && document.querySelector(location.hash);
    if (target) openRec(target, false);
  }
  if (recChips.length && location.hash && !/^#rec-/.test(location.hash)) applyRec(location.hash.slice(1));

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
