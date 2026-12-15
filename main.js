/* Ahmed Sadek — personal site
   The mark: 93 modules that assemble on load, then lean toward the cursor. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------------- the mark ---------------- */
  var host = document.getElementById('mark');
  var M = window.MARK;
  var nodes = [], cur = [], tgt = [], rect = null;
  var leanOn = false, raf = null;

  if (host && M && M.modules) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + M.cols + ' ' + M.rows);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');
    var gap = M.gap, s = 1 - gap, i, m, el;

    for (i = 0; i < M.modules.length; i++) {
      m = M.modules[i];
      var x = m[0] + gap / 2, y = m[1] + gap / 2, k = m[2];
      if (k === 0) {
        el = document.createElementNS(NS, 'rect');
        el.setAttribute('x', x); el.setAttribute('y', y);
        el.setAttribute('width', s); el.setAttribute('height', s);
      } else if (k === 1) {
        el = document.createElementNS(NS, 'circle');
        el.setAttribute('cx', x + s / 2); el.setAttribute('cy', y + s / 2);
        el.setAttribute('r', s / 2);
      } else {
        var ch = s * 0.26;
        el = document.createElementNS(NS, 'polygon');
        el.setAttribute('points', [
          [x + ch, y], [x + s - ch, y], [x + s, y + ch], [x + s, y + s - ch],
          [x + s - ch, y + s], [x + ch, y + s], [x, y + s - ch], [x, y + ch]
        ].map(function (p) { return p[0].toFixed(3) + ',' + p[1].toFixed(3); }).join(' '));
      }
      el.setAttribute('fill', 'currentColor');
      el.style.transformBox = 'fill-box';
      el.style.transformOrigin = 'center';
      el.style.willChange = 'transform';
      svg.appendChild(el);
      nodes.push(el);
      cur.push([0, 0]);
      tgt.push([0, 0]);
    }
    host.appendChild(svg);

    if (reduce) {
      for (i = 0; i < nodes.length; i++) nodes[i].style.opacity = '1';
    } else {
      // start scattered
      for (i = 0; i < nodes.length; i++) {
        var dx = (Math.random() * 2 - 1) * 4.4;
        var dy = (Math.random() * 2 - 1) * 5.4;
        var rot = (Math.random() * 2 - 1) * 42;
        nodes[i].style.transition = 'none';
        nodes[i].style.opacity = '0';
        nodes[i].style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)';
      }
      requestAnimationFrame(function () {
        for (var j = 0; j < nodes.length; j++) {
          var c = M.modules[j][0], r = M.modules[j][1];
          var d = Math.sqrt((c - 6) * (c - 6) + (r - 8) * (r - 8));
          var delay = 80 + d * 42 + Math.random() * 150;
          nodes[j].style.transition =
            'transform 1.15s cubic-bezier(.16,.84,.3,1) ' + delay + 'ms, opacity .8s ease ' + delay + 'ms';
          nodes[j].style.opacity = '1';
          nodes[j].style.transform = 'translate(0px,0px) rotate(0deg)';
        }
      });
      // after it settles, switch to direct manipulation for the lean
      setTimeout(function () {
        for (var k = 0; k < nodes.length; k++) {
          nodes[k].style.transition = 'none';
          nodes[k].style.transform = 'none';
          nodes[k].style.opacity = '1';
        }
        leanOn = true;
        measure();
      }, 1750);
    }
  }

  function measure() {
    if (host) rect = host.getBoundingClientRect();
  }

  function tick() {
    var moving = false;
    for (var i = 0; i < nodes.length; i++) {
      var c = cur[i], t = tgt[i];
      c[0] += (t[0] - c[0]) * 0.14;
      c[1] += (t[1] - c[1]) * 0.14;
      if (Math.abs(t[0] - c[0]) > 0.0012 || Math.abs(t[1] - c[1]) > 0.0012) moving = true;
      nodes[i].style.transform = 'translate(' + c[0].toFixed(3) + 'px,' + c[1].toFixed(3) + 'px)';
    }
    raf = moving ? requestAnimationFrame(tick) : null;
  }

  function leanTo(clientX, clientY) {
    if (!leanOn || !rect || !rect.width) return;
    var ux = (clientX - rect.left) * M.cols / rect.width;
    var uy = (clientY - rect.top) * M.rows / rect.height;
    var R = 5.2, strength = 0.5;
    for (var i = 0; i < M.modules.length; i++) {
      var cx = M.modules[i][0] + 0.5, cy = M.modules[i][1] + 0.5;
      var dx = ux - cx, dy = uy - cy;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < R && d > 0.0001) {
        var f = Math.pow(1 - d / R, 2) * strength;
        tgt[i][0] = dx / d * f;
        tgt[i][1] = dy / d * f;
      } else {
        tgt[i][0] = 0;
        tgt[i][1] = 0;
      }
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function rest() {
    for (var i = 0; i < tgt.length; i++) { tgt[i][0] = 0; tgt[i][1] = 0; }
    if (!raf && leanOn) raf = requestAnimationFrame(tick);
  }

  if (host && !reduce) {
    host.addEventListener('pointermove', function (e) { leanTo(e.clientX, e.clientY); });
    host.addEventListener('pointerdown', function (e) { leanTo(e.clientX, e.clientY); });
    host.addEventListener('pointerleave', rest);
    host.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') rest(); });
    host.addEventListener('pointercancel', rest);
  }

  /* ---------------- header + progress ---------------- */
  var bar = document.getElementById('bar');
  var topbar = document.getElementById('topbar');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (topbar) topbar.classList.toggle('scrolled', y > 16);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    }
    if (host) rect = host.getBoundingClientRect();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', measure);
  measure();
  onScroll();

  /* ---------------- reveal on scroll ---------------- */
  var revealables = document.querySelectorAll('.sec-head, .card, .case, .qbank, .lead li, .also li, .contact > *');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(revealables, function (el) {
      el.classList.add('rv');
      io.observe(el);
    });
  }

  /* ---------------- projects open in place ---------------- */
  var PROJECTS = {
    fodcu: {
      kind: 'Media strategy · 2025–2026',
      title: 'FODCU Student Union Media Strategy 2025–2026',
      desc: 'A whole season for my faculty\u2019s student union: the plan for what gets posted and when, the visual system behind it, the conference and event identities, and the posts themselves. Built with a team, art-directed end to end.',
      imgs: [
        ['assets/work/fodcu-1.jpg', 1200, 342, 'Facebook post mockups from the FODCU media strategy'],
        ['assets/work/fodcu-2.jpg', 1200, 600, 'Slide from the FODCU media strategy deck'],
        ['assets/work/fodcu-3.jpg', 1200, 445, 'Student life section of the FODCU media strategy']
      ],
      link: 'https://www.behance.net/gallery/245226231/FODCU-Student-Union-Media-Strategy-2025-2026'
    },
    'fifa-posters': {
      kind: 'Poster series · 2026',
      title: 'FIFA World Cup 2026 \u2013 Posters Series',
      desc: 'A poster series built around the 2026 World Cup. Each one is a single image with one idea in it: the match, the player, the myth around it. No clutter, no stock layout.',
      imgs: [
        ['assets/work/fifa-posters-1.jpg', 1080, 1350, 'Poster from the World Cup 2026 series'],
        ['assets/work/fifa-posters-2.jpg', 1080, 1350, 'Poster from the World Cup 2026 series'],
        ['assets/work/fifa-posters-3.jpg', 1080, 1350, 'Poster from the World Cup 2026 series']
      ],
      link: 'https://www.behance.net/gallery/253094989/FIFA-World-Cup-2026-Posters-Series'
    },
    'dental-services': {
      kind: 'Social media · Dental',
      title: 'Dental Services Social Media Designs',
      desc: 'A set of social posts for dental services, written and drawn so a patient understands the treatment before they ask the price. Friendly on purpose: most people are nervous before they are curious.',
      imgs: [
        ['assets/work/dental-services-1.jpg', 1200, 600, 'Dental services social media design'],
        ['assets/work/dental-services-2.jpg', 1200, 600, 'Dental services social media design'],
        ['assets/work/dental-services-3.jpg', 1200, 600, 'Dental services social media design']
      ],
      link: 'https://www.behance.net/gallery/231275911/Dental-Services-Social-Media-Designs'
    },
    'sports-poster': {
      kind: 'Poster · Sport',
      title: 'Sports Poster Design | FIFA World Cup 2026',
      desc: 'One poster taken further than the series: same world, more drama. The brief was a single frame that could carry a stadium screen and a phone screen without losing anything.',
      imgs: [
        ['assets/work/sports-poster-1.jpg', 1200, 675, 'Sports poster for the World Cup 2026'],
        ['assets/work/sports-poster-2.jpg', 1200, 1500, 'Sports poster for the World Cup 2026'],
        ['assets/work/sports-poster-3.jpg', 1200, 1500, 'Sports poster for the World Cup 2026']
      ],
      link: 'https://www.behance.net/gallery/251743035/Sports-Poster-Design-FIFA-World-Cup-2026'
    },
    'car-ad': {
      kind: 'Ad visual · Automotive',
      title: 'Car Visual Ad',
      desc: 'A night-set ad concept for the Nissan Sunny, built around one line: drive with confidence. The car sits centre stage in a cracked, moonlit landscape, lit like a film still rather than a catalogue photo.',
      imgs: [
        ['assets/work/car-ad-1.jpg', 1200, 857, 'Night-scene car ad visual'],
        ['assets/work/car-ad-2.jpg', 1200, 857, 'Car ad visual'],
        ['assets/work/car-ad-3.jpg', 1200, 857, 'Car ad visual']
      ],
      link: 'https://www.behance.net/gallery/229313301/Car-Visual-Ad'
    },
    skincare: {
      kind: 'Campaign · Skincare',
      title: 'Skincare Awareness Campaign',
      desc: 'A summer sun-protection campaign for Nivea Sun, run across 1,301 pharmacies. The point was to make sunscreen feel like part of a good day at the beach instead of a warning label.',
      imgs: [
        ['assets/work/skincare-1.jpg', 1200, 857, 'Sun protection campaign visual'],
        ['assets/work/skincare-2.jpg', 1200, 655, 'Sun protection campaign visual'],
        ['assets/work/skincare-3.jpg', 1200, 857, 'Sun protection campaign visual']
      ],
      link: 'https://www.behance.net/gallery/228861961/Skincare-Awareness-Campaign'
    }
  };

  var dlg = document.getElementById('proj');
  var dKind = document.getElementById('proj-kind');
  var dTitle = document.getElementById('proj-title');
  var dDesc = document.getElementById('proj-desc');
  var dImgs = document.getElementById('proj-imgs');
  var dLink = document.getElementById('proj-link');
  var lastFocus = null;

  function openProject(key, trigger) {
    var p = PROJECTS[key];
    if (!p || !dlg) return;
    lastFocus = trigger || document.activeElement;
    dKind.textContent = p.kind;
    dTitle.textContent = p.title;
    dDesc.textContent = p.desc;
    dLink.href = p.link;
    dImgs.innerHTML = '';
    p.imgs.forEach(function (im, idx) {
      var img = document.createElement('img');
      img.src = im[0]; img.width = im[1]; img.height = im[2];
      img.alt = im[3];
      if (idx > 0) img.loading = 'lazy';
      dImgs.appendChild(img);
    });
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    var closeBtn = dlg.querySelector('.proj-close');
    if (closeBtn) closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeProject() {
    if (!dlg) return;
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.card-open'), function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.card');
      openProject(card && card.getAttribute('data-project'), btn);
    });
  });

  if (dlg) {
    var closeBtn = dlg.querySelector('.proj-close');
    if (closeBtn) closeBtn.addEventListener('click', closeProject);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeProject(); });
    dlg.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  /* ---------------- footer year ---------------- */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
