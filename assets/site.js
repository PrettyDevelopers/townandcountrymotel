(function () {
  'use strict';
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function calm() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function show(k, on) { $$('[data-if="' + k + '"]').forEach(function (e) { e.hidden = !on; }); }

  /* ---------- Header: dropdowns, mobile menu, accordion ---------- */
  var open = '', mobile = false, acc = '';
  function renderHeader() {
    show('stayOpen', open === 'stay'); show('exploreOpen', open === 'explore');
    show('mobile', mobile); show('accStay', acc === 'stay'); show('accExplore', acc === 'explore');
    $$('[data-dd]').forEach(function (b) {
      var on = open === b.getAttribute('data-dd');
      b.setAttribute('aria-expanded', String(on));
      var s = $('svg', b); if (s) s.style.transform = on ? 'rotate(180deg)' : 'rotate(0deg)';
    });
    var mb = $('[data-mobile]');
    if (mb) { mb.setAttribute('aria-expanded', String(mobile)); mb.textContent = mobile ? 'Close' : 'Menu'; }
    $$('[data-acc]').forEach(function (b) {
      var on = acc === b.getAttribute('data-acc');
      b.setAttribute('aria-expanded', String(on));
      var s = $('[data-sign]', b); if (s) s.textContent = on ? '-' : '+';
    });
  }

  /* ---------- Carousel ---------- */
  function csInfo(r) {
    var tr = $('.cs-track', r), sl = $$('.cs-slide', tr), cur = 0, best = Infinity;
    sl.forEach(function (s, i) { var d = Math.abs(s.offsetLeft - tr.scrollLeft); if (d < best) { best = d; cur = i; } });
    return { tr: tr, sl: sl, cur: cur };
  }
  function csMark(r, i) { $$('.cs-dot', r).forEach(function (d, n) { d.setAttribute('aria-current', String(n === i)); }); }
  function csGo(r, i) {
    var o = csInfo(r), k = Math.max(0, Math.min(o.sl.length - 1, i));
    o.tr.scrollTo({ left: o.sl[k].offsetLeft, behavior: calm() ? 'auto' : 'smooth' });
    csMark(r, k);
  }
  $$('.cs-track').forEach(function (t) {
    t.addEventListener('scroll', function () { var r = t.closest('.cs'); csMark(r, csInfo(r).cur); }, { passive: true });
  });

  /* ---------- Lightbox ---------- */
  var caps = ['Deluxe Double room', 'Room en suite bathroom', 'Guests sharing tea in the room', 'Deluxe Twin Room'];
  var lb = -1, opener = null;
  function renderLb() {
    show('lbOpen', lb >= 0);
    for (var i = 0; i < 4; i++) show('lb' + i, lb === i);
    var c = $('#lb-cap'), n = $('#lb-count');
    if (c) c.textContent = caps[lb] || '';
    if (n) n.textContent = lb >= 0 ? (lb + 1) + ' / ' + caps.length : '';
  }
  function lbOpen(i, el) {
    opener = el; lb = i; renderLb(); doc.body.style.overflow = 'hidden';
    setTimeout(function () { var b = $('.lb-x'); if (b) b.focus(); }, 60);
  }
  function lbClose() {
    lb = -1; renderLb(); doc.body.style.overflow = '';
    if (opener && opener.focus) setTimeout(function () { opener.focus(); }, 60);
  }
  function lbStep(d) { lb = (lb + d + caps.length) % caps.length; renderLb(); }
  var lbEl = $('.lb');
  if (lbEl) {
    lbEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowRight') lbStep(1);
      else if (e.key === 'ArrowLeft') lbStep(-1);
      else if (e.key === 'Tab') {
        var f = $$('button', lbEl), a = doc.activeElement;
        if (!f.length) return;
        if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    lbEl.addEventListener('click', function (e) { if (!e.target.closest('button, img, figcaption')) lbClose(); });
  }

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = $('#enq-form');
  function val(id) { var e = doc.getElementById(id); return e ? e.value.trim() : ''; }
  function setErr(k, on) { show(k, on); }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = val('tc-name'), email = val('tc-email'), phone = val('tc-phone'), room = $('#tc-room'), msg = val('tc-message');
      var arrive = val('tc-arrive'), depart = val('tc-depart');
      var okName = !!name, okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), okMsg = !!msg, okDate = !(arrive && depart && depart <= arrive);
      setErr('nameError', !okName); setErr('emailError', !okEmail); setErr('messageError', !okMsg); setErr('dateError', !okDate);
      if (!(okName && okEmail && okMsg && okDate)) {
        var first = $('[data-if$="Error"]:not([hidden])'); if (first && first.previousElementSibling) first.previousElementSibling.focus();
        return;
      }
      var roomText = room && room.value ? room.options[room.selectedIndex].text : 'Not sure yet';
      var lines = ['Name: ' + name, 'Email: ' + email, 'Phone: ' + (phone || '-'), 'Room type: ' + roomText, 'Check-in: ' + (arrive || '-'), 'Check-out: ' + (depart || '-'), '', msg];
      var href = 'mailto:townandcountrymotelstrathfield@gmail.com?subject=' + encodeURIComponent('Website enquiry from ' + name) + '&body=' + encodeURIComponent(lines.join('\n'));
      show('showForm', false); show('sent', true);
      window.location.href = href;
    });
  }

  /* ---------- Delegated clicks ---------- */
  doc.addEventListener('click', function (e) {
    var t = e.target;
    var dd = t.closest('[data-dd]');
    if (dd) { var k = dd.getAttribute('data-dd'); open = open === k ? '' : k; renderHeader(); return; }
    if (t.closest('[data-mobile]')) { mobile = !mobile; open = ''; renderHeader(); return; }
    var ac = t.closest('[data-acc]');
    if (ac) { var a = ac.getAttribute('data-acc'); acc = acc === a ? '' : a; renderHeader(); return; }
    var cs = t.closest('[data-cs]');
    if (cs) {
      var r = cs.closest('.cs'), m = cs.getAttribute('data-cs'), cur = csInfo(r).cur;
      if (m === 'prev') csGo(r, cur - 1); else if (m === 'next') csGo(r, cur + 1); else csGo(r, Number(cs.getAttribute('data-i')) || 0);
      return;
    }
    var mq = t.closest('[data-mq]');
    if (mq) {
      var root = mq.closest('.mq'), on = root.classList.toggle('paused');
      mq.setAttribute('aria-label', on ? 'Play scrolling highlights' : 'Pause scrolling highlights');
      var s = $('.mqb-t', mq); if (s) s.textContent = on ? 'Play' : 'Pause';
      return;
    }
    var lo = t.closest('[data-lb]');
    if (lo) { lbOpen(Number(lo.getAttribute('data-lb')), lo); return; }
    var lc = t.closest('[data-lbc]');
    if (lc) { var x = lc.getAttribute('data-lbc'); if (x === 'close') lbClose(); else lbStep(x === 'next' ? 1 : -1); return; }
    if (t.closest('[data-act="reset"]')) {
      if (form) form.reset(); ['nameError', 'emailError', 'messageError', 'dateError'].forEach(function (k) { setErr(k, false); });
      show('sent', false); show('showForm', true); return;
    }
    if (!t.closest('.hdr') && (open || mobile)) { open = ''; mobile = false; renderHeader(); }
  });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (open || mobile) && lb < 0) { open = ''; mobile = false; renderHeader(); }
  });
})();
