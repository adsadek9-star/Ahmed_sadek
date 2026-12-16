/* Ahmed Sadek · personal site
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
  var revealables = document.querySelectorAll('.sec-head, .card, .case, .qbank, .lead li, .also li, .contact > *, .about');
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
  // No project images or descriptions yet: every work card is a plate with its title.
  // When images arrive, add an entry here keyed to the card and the card opens in place.
  var PROJECTS = {
    '1': {
      title: 'Fifa World Cup',
      link: 'https://www.behance.net/gallery/253094989/FIFA-World-Cup-2026-Posters-Series',
      imgs: [['assets/work/01-fifa-world-cup.jpg', 900, 1125, 'FIFA World Cup 2026 poster: the trophy on a dark table, lit from behind, with the words The Game Is Rigged.']]
    },
    '2': {
      title: 'Sports poster design',
      link: 'https://www.behance.net/gallery/251743035/Sports-Poster-Design-FIFA-World-Cup-2026',
      imgs: [['assets/work/02-sports-poster-design.jpg', 900, 1125, 'Sports poster: Mohamed Salah in an Egypt shirt seated on an ornate chair beside a cheetah, with the headline The Cheetah. Under Control. and Seattle, 27 June 2026, World Cup 2026 Group G.']]
    },
    '3': {
      title: 'Fodcu',
      link: 'https://www.behance.net/gallery/245226231/FODCU-Student-Union-Media-Strategy-2025-2026',
      imgs: [['assets/work/03-fodcu.jpg', 900, 1125, 'FODCU social post mockups: three Facebook posts in a teal identity, including an escape room poster.']]
    },
    '4': {
      title: 'Valentino',
      link: 'https://www.behance.net/gallery/234831359/Valentino-Born-in-Roma',
      imgs: [['assets/work/04-valentino.jpg', 900, 1125, 'Valentino visual: a gold Valentino bottle on a red velvet cushion in front of a lit stone wall, with an Arabic headline across the top.']]
    },
    '5': {
      title: 'Verse visual',
      link: 'https://www.behance.net/gallery/232165049/Verse-visual',
      imgs: [['assets/work/05-verse-visual.jpg', 900, 1125, 'Verse visual: two dark figures, one standing and one falling, inside a column of light through heavy clouds.']]
    },
    '6': {
      title: 'Concept visual',
      link: 'https://www.behance.net/gallery/233443355/Concept-Visual',
      imgs: [['assets/work/06-concept-visual.jpg', 900, 1125, 'Concept visual: a white and red Nike sneaker balanced on the tail of a skateboard against a bright blue sky with the words Just Do It.']]
    },
    '7': {
      title: 'Dental services',
      link: 'https://www.behance.net/gallery/231275911/Dental-Services-Social-Media-Designs',
      imgs: [['assets/work/07-dental-services.jpg', 900, 1125, 'Dental services post: a smiling tooth character lifting a barbell on a blue background, with an Arabic headline above and a line of Arabic copy below.']]
    },
    '8': {
      title: 'Green Office',
      link: '',
      imgs: [['assets/work/08-green-office.jpg', 900, 1125, 'Green Office identity: the leaf-and-G mark with the faculty crest, the GREEN OFFICE wordmark and the Arabic faculty line.']]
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
    dKind.textContent = p.kind || '';
    dTitle.textContent = p.title;
    dDesc.textContent = p.desc || '';
    if (p.link) {
      dLink.href = p.link;
      dLink.style.display = '';
      dLink.innerHTML = (p.linkLabel || (lang === 'ar' ? 'اعرض على Behance' : 'View on Behance')) + ' <span aria-hidden="true">↗</span>';
    } else {
      dLink.removeAttribute('href');
      dLink.style.display = 'none';
    }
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

  /* ---------------- language ---------------- */
  var AR = {
 "skip": "روح على المحتوى",
 "nav.work": "الشغل",
 "nav.products": "المنتجات",
 "nav.leadership": "القيادة",
 "cta.hello": "قولّي أهلاً",
 "hero.eyebrow": "<span class=\"pip\" aria-hidden=\"true\"></span>حلوان، القاهرة، مصر",
  "about.eyebrow": "<span class=\"pip\" aria-hidden=\"true\"></span>حلوان، القاهرة، مصر",
 "about.line": "طالب في سنة تانية طب أسنان في جامعة القاهرة. بصمّم براندات، وبعمل المنتجات اللي بصمّمها.",
 "about.alt": "احمد صادق بدوي في الشارع ليلًا",
 "hero.lede": "بيدرس طب أسنان، بيصمم براندات، <br>وبيبني أبليكيشنز",
 "about.name": "احمد صادق بدوي",
 "card.1.line": "فكرة وإدارة فنية وتصميم بوسترات / فوتوشوب ومعالجة صور / خمس بوسترات مفهومية عن القدرة والسلطة والفساد والإرث وأسطورة الكورة.",
 "card.2.line": "فكرة وإدارة فنية وتصميم بوستر / بوستر ماتش غير رسمي بين مصر وإيران، وصلاح رمز للتحكّم، ومبني على فكرة ترويض الفهد.",
 "card.3.line": "إدارة فنية وإدارة ميديا كمؤسس Brliin Studio / استراتيجية ميديا الاتحاد 2025-2026 ومخرجاتها على السوشيال.",
 "card.4.line": "تصميم جرافيك جوه فريق Bold Frames / مشروع غير رسمي لعطر Valentino، ڤيجوال منتج ثلاثي الأبعاد وتصميم السوشيال.",
 "card.5.line": "تصميم بصري وبوستر / عمل بوستر عن الحب والفقدان.",
 "card.6.line": "فكرة وتصميم سوشيال ميديا / ڤيجوال مفهومي اتعمل كبوست إنستجرام.",
 "card.7.line": "تصميم بوستات سوشيال ميديا / شغل سوشيال ميديا لعيادة أسنان.",
 "hero.now": "دلوقتي: <a href=\"#products\">Senny</a>، مخطّط مذاكرة بيستخدمه أكتر من 150 طالب في طب الأسنان.",
 "legend.design": "تصميم",
 "legend.product": "منتج",
 "legend.leadership": "قيادة",
 "hero.scroll": "انزل",
 "work.h2": "الشغل البصري",
 "work.lede": "سبع شغلانات من آخر كام سنة. عادةً بمسك الشغلة من أولها لآخرها: الفكرة، والخط، والشبكة، والملف اللي بيتنشر.",
 "prod.h2": "المنتجات الرقمية",
 "prod.lede": "تطبيقين، الاتنين شغالين دلوقتي، وبيستخدموهم دفعتي وطلبة ما شفتهاش.",
 "live.1": "شغال دلوقتي",
 "senny.sub": "مخطّط مذاكرة لطلبة طب الأسنان. ببلاش، ومبني على شكل الأسبوع الحقيقي في الكلية.",
 "senny.p1": "عملت Senny لأني كنت بضيّع حساب محاضراتي. ما كنتش عارف أنهي واحدة اتاخدت فعلًا، ولا فاضل كام قبل الامتحان، فرسمت مربّع لكل محاضرة في كشكول. وبعدها صحابي طلبوا مني أنسخلهم الصفحة.",
 "senny.p2": "الكشكول اتكسر أول مرة يومي اتغيّر بسبب مشوار. فحوّلت المربّعات لتطبيق: الأسبوع، والامتحانات، وكل مادة، ومؤقّت تركيز، ولوح ترسم عليه، وجنبه قاموس.",
 "senny.f1b": "150+",
 "senny.f1s": "طالب بيستخدمه",
 "senny.f2b": "السنوات 1–6",
 "senny.f2s": "وجامعات تانية",
 "senny.f3b": "مجاني",
 "senny.f3s": "بلا خطة ولا كارت",
 "chip.1": "مخطّط الأسبوع",
 "chip.2": "عدّاد الامتحانات",
 "chip.3": "صفحات المواد",
 "chip.4": "مؤقّت التركيز",
 "chip.5": "لوح وخرائط ذهنية",
 "chip.6": "قاموس طبي",
 "senny.cta": "افتح Senny <span aria-hidden=\"true\">↗</span>",
 "qbank.live": "شغّال",
 "qbank.sub": "بنك أسئلة للسنة التانية.",
 "qbank.p": "3,000 سؤال اختيار من متعدد في ست مواد. وفيه امتحان تجريبي بمؤقّت، ومراجعة متباعدة، وشرح واضح بعد كل إجابة، وكمان الغلطة الشايعة.",
 "qbank.small": "بيشتغل على نفس حسابات Senny، فالنقط والتقدّم بيمشوا معاك.",
 "qbank.cta": "افتح بنك الأسئلة <span aria-hidden=\"true\">↗</span>",
 "qbank.f1b": "3,000",
 "qbank.f1s": "سؤال",
 "qbank.f2b": "6",
 "qbank.f2s": "مواد",
 "qbank.f3b": "السنة الثانية",
 "qbank.f3s": "دلوقتي بس",
 "lead.h2": "القيادة والمبادرات",
 "lead.lede": "شغل مش موجود على Behance.",
 "lead1.h": "شريك في مسك الإعلام، اتحاد طلاب طب الأسنان",
 "lead1.p": "بمسك الجانب الإعلامي في اتحاد كلية طب الأسنان: خطة الموسم، والبوستات، وهويات المؤتمرات، والفريق اللي بينفّذها.",
 "lead2.h": "ممثّل دفعة السنة الثانية، القصر العيني",
 "lead2.p": "بمثّل دفعتي: جداول الامتحانات، وتحديثات المحاضرات، وجروب ما بينامش.",
 "lead3.h": "مؤسّس Brliin Studio",
 "lead3.p": "استوديو تصميم صغير بدأته ولسه بمسكه، بيشتغل على أنظمة السوشيال ميديا والبوسترات.",
 "also1.s": "عملت الهوية البصرية لمكتب البيئة في الكلية من الأول.",
 "also2.b": "يوم الترحيب",
 "also2.s": "ساعدت في تنظيم الترحيب بالدفعة الجديدة.",
 "also3.b": "المؤتمرات",
 "also3.s": "منظّم في KMC Horizon و Bara El Dars.",
 "closing": "عمري 20 سنة وبدرس طب أسنان في القاهرة. أنا مش مبرمج. وببني أنظمة برضه. ابعتلي فكرة ملخبطة وأنا هرجعلك بحاجة الناس بتفتحها فعلًا. شغلة واحدة خلّصتها أحسن من خمسة بدأتهم. وأهتم بالناس اللي ببني معاهم أكتر من الشغلة نفسها.",
 "contact.h2": "قول <em>أهلاً</em>",
 "contact.lede": "الإيميل أسرع طريقة توصلني. بقرأ كل حاجة.",
 "footer.1": "© 2026 Ahmed Sadek Badawy · القاهرة، مصر",
 "footer.2": "صفحة واحدة. بلا خطوات بناء.",
 "alt.01": "بوستر كأس العالم 2026: الكأس على طاولة مظلمة مضاءة من الخلف، وعليها عبارة The Game Is Rigged.",
 "alt.02": "بوستر رياضي: محمد صلاح بقميص مصر قاعد على كرسي فخم وجنبه فهد، والعنوان The Cheetah. Under Control. وتحته سياتل ٢٧ يونيو ٢٠٢٦ وكأس العالم ٢٠٢٦ المجموعة G.",
 "alt.03": "نماذج بوستات اتحاد طلاب طب الأسنان بهوية فيروزية، بينها بوستر غرفة الهروب.",
 "alt.04": "عمل Valentino: زجاجة ذهبية على وسادة مخمل حمراء أمام حيطة حجرية مضاءة، وعنوان عربي أعلى الصورة.",
 "alt.05": "عمل Verse: شخصيتان داكنتان، واحدة واقفة وواحدة ساقطة، داخل عمود ضوء بين سحب كثيفة.",
 "alt.06": "عمل Concept: حذاء Nike أبيض وأحمر متوازن على مؤخرة سكيت بورد في سماء زرقاء صافية وعليها Just Do It.",
 "alt.07": "بوست خدمات الأسنان: ضرس مبتسم بيرفع بار حديد على خلفية زرقاء، وعنوان عربي فوق وسطر نص عربي تحت.",
 "alt.08": "هوية المكتب الأخضر: شعار الورقة والحرف G مع شعار الكلية، واسم GREEN OFFICE، وسطر الكلية بالعربية.",
 "alt.phone": "شاشة الترحيب في Senny على الهاتف",
 "dlg.close": "إغلاق",
 "nav.aria": "أقسام الموقع"
};
  var EN = {};
  var EN_TITLE = document.title;
  var md = document.querySelector('meta[name="description"]');
  var EN_DESC = md ? md.getAttribute('content') : '';
  var AR_TITLE = 'Ahmed Sadek Badawy · أعمال بصرية ومنتجات رقمية';
  var AR_DESC = 'احمد صادق بدوي، طالب في سنة تانية طب أسنان في جامعة القاهرة. بصمّم براندات وبوسترات وحملات، وببني منتجات: Senny وsenny.qbank.';
  var lang = 'en';

  var i18nEls = document.querySelectorAll('[data-i18n]');
  Array.prototype.forEach.call(i18nEls, function (el) {
    EN[el.getAttribute('data-i18n')] = el.innerHTML;
  });

  function setLang(next) {
    lang = next;
    var ar = next === 'ar';
    var root = document.documentElement;
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';

    Array.prototype.forEach.call(i18nEls, function (el) {
      var k = el.getAttribute('data-i18n');
      var v = ar ? AR[k] : EN[k];
      if (v != null) el.innerHTML = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-alt]'), function (el) {
      if (el.getAttribute('data-en-alt') === null) el.setAttribute('data-en-alt', el.getAttribute('alt') || '');
      var k = el.getAttribute('data-i18n-alt');
      el.setAttribute('alt', (ar && AR[k]) ? AR[k] : el.getAttribute('data-en-alt'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      if (el.getAttribute('data-en-aria') === null) el.setAttribute('data-en-aria', el.getAttribute('aria-label') || '');
      var k = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', (ar && AR[k]) ? AR[k] : el.getAttribute('data-en-aria'));
    });

    var nm=document.querySelector('h1 .nm');
    if (nm){
      var txEl=nm.querySelectorAll('span[aria-hidden="true"]')[1];
      nm.classList[ar?'add':'remove']('is-ar');
      if (txEl) txEl.textContent = ar ? 'احمد صادق بدوي' : 'hmed Sadek Badawy';
      var h1=nm.closest('h1'); if (h1) h1.setAttribute('aria-label', ar ? 'احمد صادق بدوي' : 'Ahmed Sadek Badawy');
    }
    document.title = ar ? AR_TITLE : EN_TITLE;
    if (md) md.setAttribute('content', ar ? AR_DESC : EN_DESC);

    var btn = document.getElementById('lang');
    if (btn) {
      Array.prototype.forEach.call(btn.querySelectorAll('.lg'), function (s) {
        if (s.getAttribute('data-lg') === next) s.classList.add('is-on');
        else s.classList.remove('is-on');
      });
      btn.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
    }
    try { localStorage.setItem('as-lang', next); } catch (e) {}
  }

  var langBtn = document.getElementById('lang');
  if (langBtn) {
    langBtn.addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });
  }
  var savedLang = null;
  try { savedLang = localStorage.getItem('as-lang'); } catch (e) {}
  if (savedLang === 'ar') setLang('ar');

})();

/* ---------------- particle sequence + companion (added) ---------------- */
(function(){
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var host = document.getElementById('mark');
  var M = window.MARK;
  if (!host || !M || !M.modules) return;

  var LINES = { email: { en:'email me, I reply fast', ar:'كلمني بسرعة' } };
  function isAR(){ return (document.documentElement.lang||'en')==='ar'; }
  var SEQUENCE = [
    {type:'word',  nameBeat:true, text:'AHMED SADEK'},
    {type:'combo', text:'hi', glyph:'wave', wave:true},
    {type:'combo', text:'want to Collab?', glyph:'winkOpen', altGlyph:'wink'}
  ];
  var STOPS = [
    {sel:'#work', icon:'eye'},
    {sel:'#products', icon:'cup'},
    {sel:'#leadership', icon:'spark'},
    {sel:'#contact', icon:'mail'}
  ];
  var INK = '#F3E8DE', ACCENT = '#CB5A69';
  var DPM = 18;
  var MODULES = M.modules;
  var N = MODULES.length * DPM;
  var AUTOPLAY = true, AUTO_MS = 9500;

  var stage = document.createElement('canvas');
  stage.className = 'seq-stage';
  stage.setAttribute('aria-hidden','true');
  document.body.appendChild(stage);
  var ctx = stage.getContext('2d');
  var pet = document.getElementById('pet');
  var pctx = pet ? pet.getContext('2d') : null;
  var bub = document.getElementById('pet-bubble');
  var iconEl = document.getElementById('pet-icon');
  var bctx = iconEl ? iconEl.getContext('2d') : null;
  var noteEl0 = document.getElementById('pet-note');
  var note = noteEl0 || {classList:{add:function(){},remove:function(){}},style:{},querySelector:function(){return null;},offsetWidth:0};
  var noteLine = note ? note.querySelector('.pet-line') : null;
  var hero = host.closest ? host.closest('.hero') : document.querySelector('.hero');
  var track = document.getElementById('seq-track');

  var W=0,H=0,DPR=1,unit=1,cx0=0,cy0=0;
  var mods = MODULES.map(function(m,i){ return {c:m[0], r:m[1], k:m[2], i:i, cx:0, cy:0}; });
  var P = [];
  function dotOffset(j){
    if (j===0) return [0,0];
    if (j<7){ var a1=(j-1)/6*Math.PI*2; return [Math.cos(a1)*0.15, Math.sin(a1)*0.15]; }
    var a2=(j-7)/11*Math.PI*2; return [Math.cos(a2)*0.28, Math.sin(a2)*0.28];
  }
  for (var i=0;i<N;i++){
    var mi=Math.floor(i/DPM), j=i%DPM, o=dotOffset(j);
    P.push({mi:mi, ox:o[0], oy:o[1], lx:0, ly:0, sx:0, sy:0,
      delay: ((i*53)%100)/100*0.26,
      color: ((i*37)%100)<12 ? ACCENT : INK,
      seed: ((i*97)%360)*Math.PI/180});
  }
  for (var k=0;k<N;k++){
    P[k].sx = innerWidth*0.5 + (Math.random()-0.5)*innerWidth*1.5;
    P[k].sy = innerHeight*0.5 + (Math.random()-0.5)*innerHeight*1.4;
  }
  function ang(x,y,a,b){ return Math.atan2(y-b, x-a); }

  var maps = {};
  function layout(){
    DPR = Math.min(window.devicePixelRatio||1, 2);
    W = innerWidth; H = innerHeight;
    stage.width = Math.round(W*DPR); stage.height = Math.round(H*DPR);
    stage.style.width = W+'px'; stage.style.height = H+'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
    var mr = host.getBoundingClientRect();
    var size = Math.min(mr.height || 320, H*0.58);
    unit = Math.min(size/16, (mr.width || 280)/14);
    cx0 = mr.left + mr.width/2; cy0 = mr.top + mr.height/2;
    for (var a=0;a<mods.length;a++){ mods[a].cx = (mods[a].c+0.5-7)*unit; mods[a].cy = (mods[a].r+0.5-8)*unit; }
    for (var b=0;b<P.length;b++){
      var p=P[b], mm=mods[p.mi];
      p.lx = mm.cx + p.ox*unit; p.ly = mm.cy + p.oy*unit;
    }
    maps = {};
    FDPR = Math.min(window.devicePixelRatio||1, innerWidth<700?2:1.5);
    FW = W; FH = H;
    fluid.width = Math.round(FW*FDPR); fluid.height = Math.round(FH*FDPR);
    fluid.style.width = FW+'px'; fluid.style.height = FH+'px';
    fctx.setTransform(FDPR,0,0,FDPR,0,0);
    fInit(); fGrid(); buildWordRows(); ring=null;
    drawPet();
  }
  function collect(g,w,h,step){
    var d=g.getImageData(0,0,w,h).data,out=[];
    for (var y=0;y<h;y+=step) for (var x=0;x<w;x+=step) if (d[(y*w+x)*4+3]>140) out.push([x-w/2,y-h/2]);
    return out;
  }
  function fitFont(g,text,maxW,startPx){
    var ar=/[\u0600-\u06FF]/.test(text);
    var stack=ar ? "'Cairo','Tahoma','Arial','Noto Naskh Arabic',system-ui,sans-serif" : "Manrope, system-ui, sans-serif";
    var fs=startPx;
    for (var i=0;i<90;i++){ g.font='700 '+fs+'px '+stack; if (g.measureText(text).width<=maxW) break; fs=Math.floor(fs*0.95); }
    g.font='700 '+fs+'px '+stack;
    return fs;
  }
  function rr(g,x,y,w,h,r){ if (g.roundRect){ g.beginPath(); g.roundRect(x,y,w,h,r); g.fill(); } else g.fillRect(x,y,w,h); }
  function drawGlyph(g,id,size,x,y){
    g.save(); g.translate(x,y);
    var u=size/100; g.scale(u,u); g.translate(-50,-50);
    g.fillStyle='#fff'; g.strokeStyle='#fff'; g.lineCap='round'; g.lineJoin='round';
    if (id==='wave'){
      g.translate(50,50); g.rotate(-0.12); g.translate(-50,-50);
      rr(g,26,46,52,40,12);
      var fg=function(x2,w,h,rot){ g.save(); g.translate(x2+w/2,54); g.rotate(rot); rr(g,-w/2,-h,w,h,w/2); g.restore(); };
      fg(27,9,40,-0.10); fg(41,9,48,-0.02); fg(55,9,44,0.06); fg(69,9,36,0.14);
      g.save(); g.translate(27,64); g.rotate(-0.5); rr(g,-21,-6,27,12,6); g.restore();
    } else if (id==='wink' || id==='winkOpen'){
      g.lineWidth=8; g.beginPath(); g.arc(50,50,44,0,6.2832); g.stroke();
      if (id==='wink'){
        g.lineWidth=9; g.lineCap='round';
        g.beginPath(); g.moveTo(24,40); g.quadraticCurveTo(33,49,42,40); g.stroke();
      } else {
        g.lineWidth=9;
        g.beginPath(); g.moveTo(24,39); g.quadraticCurveTo(33,48,42,39); g.stroke();
      }
      g.beginPath(); g.arc(63,38,7.2,0,6.2832); g.fill();
      g.lineWidth=8; g.beginPath(); g.arc(50,46,22,0.22*Math.PI,0.78*Math.PI); g.stroke();
    } else if (id==='eye'){
      g.lineWidth=7;
      g.beginPath(); g.moveTo(6,50); g.quadraticCurveTo(50,10,94,50); g.quadraticCurveTo(50,90,6,50); g.closePath(); g.stroke();
      g.beginPath(); g.arc(50,50,15,0,6.2832); g.fill();
    } else if (id==='cup'){
      g.beginPath(); g.moveTo(26,44); g.lineTo(66,44); g.lineTo(60,78); g.lineTo(32,78); g.closePath(); g.fill();
      g.lineWidth=7; g.beginPath(); g.arc(69,55,10,-1.25,1.25); g.stroke();
      g.lineWidth=6; g.beginPath(); g.moveTo(22,88); g.lineTo(72,88); g.stroke();
      g.lineWidth=5;
      for (var s2=0;s2<2;s2++){ var sx=40+s2*13; g.beginPath(); g.moveTo(sx,34); g.bezierCurveTo(sx-7,26,sx+7,18,sx,10); g.stroke(); }
    } else if (id==='spark'){
      g.beginPath();
      for (var k3=0;k3<8;k3++){ var a3=k3*Math.PI/4-Math.PI/2, rr3=(k3%2===0)?44:15;
        var vx3=50+Math.cos(a3)*rr3, vy3=50+Math.sin(a3)*rr3;
        if (k3===0) g.moveTo(vx3,vy3); else g.lineTo(vx3,vy3); }
      g.closePath(); g.fill();
    } else if (id==='face'){
      g.lineWidth=7; g.beginPath(); g.arc(50,50,44,0,6.2832); g.stroke();
      g.beginPath(); g.arc(35,42,6.4,0,6.2832); g.fill();
      g.beginPath(); g.arc(65,42,6.4,0,6.2832); g.fill();
      g.lineWidth=7; g.beginPath(); g.arc(50,48,24,0.16*Math.PI,0.84*Math.PI); g.stroke();
    } else if (id==='heart'){
      g.beginPath();
      g.moveTo(50,86); g.bezierCurveTo(6,56,10,24,32,20); g.bezierCurveTo(44,18,50,28,50,34);
      g.bezierCurveTo(50,28,56,18,68,20); g.bezierCurveTo(90,24,94,56,50,86); g.closePath(); g.fill();
    } else if (id==='arrow'){
      g.lineCap='round'; g.lineJoin='miter';
      g.lineWidth=7;                      /* thin shaft: the mask is sampled uniformly, so a thin shaft carries far fewer dots */
      g.beginPath(); g.moveTo(14,14); g.lineTo(58,58); g.stroke();
      g.beginPath();                       /* head: two solid barbs meeting at a sharp tip, with a notch behind */
      g.moveTo(92,92); g.lineTo(46,84); g.lineTo(56,74); g.lineTo(44,64); g.lineTo(84,46);
      g.closePath(); g.fill();
    }
    g.restore();
  }
  function drawSpec(g,spec,alt){
    var CW=1400,CH=620;
    if (spec.type==='word'){
      var fs=fitFont(g,spec.text,CW*0.92,300);
      g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#fff';
      g.fillText(spec.text,CW/2,CH/2);
      return {box:null};
    }
    if (spec.type==='glyph'){
      drawGlyph(g, alt?(spec.altGlyph||spec.id):spec.id, CH*0.9, CW/2, CH/2);
      return {box:[CW/2-CH*0.45,CH/2-CH*0.45,CH*0.9,CH*0.9]};
    }
    var fs2=fitFont(g,spec.text,CW*0.62,260);
    var tw=g.measureText(spec.text).width;
    var gh=Math.min(CH*0.66, fs2*1.75);
    var gap=gh*0.42, total=tw+gap+gh, x0=(CW-total)/2;
    g.textAlign='left'; g.textBaseline='middle'; g.fillStyle='#fff';
    g.fillText(spec.text,x0,CH/2);
    drawGlyph(g, alt?(spec.altGlyph||spec.glyph):spec.glyph, gh, x0+tw+gap+gh/2, CH/2);
    return {box:[x0+tw+gap, CH/2-gh/2, gh, gh]};
  }
  function rawSample(spec,alt){
    var CW=1400,CH=620;
    var c=document.createElement('canvas'); c.width=CW; c.height=CH;
    var g=c.getContext('2d');
    var info=drawSpec(g,spec,alt);
    var pts=collect(g,CW,CH,5);
    if (info.box){
      var b0=info.box, extra=collect(g,CW,CH,3), add=[];
      for (var e2=0;e2<extra.length;e2++){ var q2=extra[e2], ax=q2[0]+CW/2, ay=q2[1]+CH/2;
        if (ax>=b0[0]-6&&ax<=b0[0]+b0[2]+6&&ay>=b0[1]-6&&ay<=b0[1]+b0[3]+6) add.push(q2); }
      if (add.length) pts=pts.concat(add);
    }
    if (!pts.length) pts=[[0,0]];
    var parts=pts.map(function(q){
      if (!info.box) return 0;
      var b=info.box;
      return (q[0]+CW/2>=b[0]-6 && q[0]+CW/2<=b[0]+b[2]+6 && q[1]+CH/2>=b[1]-6 && q[1]+CH/2<=b[1]+b[3]+6) ? 1 : 0;
    });
    return {pts:pts,parts:parts,box:info.box};
  }
  function beatSpec(idx){
    var sp=SEQUENCE[idx];
    if (sp.nameBeat) return {type:'word', text: isAR() ? 'احمد صادق' : 'AHMED SADEK'};
    return sp;
  }
  function sampleBeat(idx){
    var key='s:'+idx+(isAR()?'-ar':'-en');
    if (maps[key]) return maps[key];
    var spec=beatSpec(idx);
    var A=rawSample(spec,false);
    var B=spec.altGlyph?rawSample(spec,true):null;
    var all=A.pts.concat(B?B.pts:[]);
    var minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    for (var i=0;i<all.length;i++){ var q=all[i];
      if(q[0]<minx)minx=q[0]; if(q[0]>maxx)maxx=q[0];
      if(q[1]<miny)miny=q[1]; if(q[1]>maxy)maxy=q[1]; }
    var bw=Math.max(1,maxx-minx), bh=Math.max(1,maxy-miny);
    var targetH=(spec.type==='glyph')?H*0.42:(spec.text && spec.text.length<=3?H*0.30:H*0.235);
    var sc=Math.min(targetH/bh,(W*0.88)/bw,(H*0.72)/bh);
    var mcx=(minx+maxx)/2, mcy=(miny+maxy)/2;
    var norm=function(arr){ return arr.map(function(q){ return [(q[0]-mcx)*sc,(q[1]-mcy)*sc]; }); };
    var rec={A:norm(A.pts), B:B?norm(B.pts):null, parts:A.parts, wave:null};
    if (spec.wave && A.box){
      rec.wave={ cx:(A.box[0]+A.box[2]/2-700-mcx)*sc, cy:(A.box[1]+A.box[3]*0.97-310-mcy)*sc };
    }
    maps[key]=rec;
    return rec;
  }
  function buildBeat(kind){
    var key='m:'+kind+(isAR()?'-ar':'-en');
    if (maps[key]) return maps[key];
    var rec=sampleBeat(+kind.slice(1));
    var pi=P.map(function(_,i){return i;}).sort(function(a,b){ return ang(P[a].lx,P[a].ly,cx0,cy0)-ang(P[b].lx,P[b].ly,cx0,cy0); });
    var qi=rec.A.map(function(_,i){return i;}).sort(function(a,b){ return ang(rec.A[a][0],rec.A[a][1],0,0)-ang(rec.A[b][0],rec.A[b][1],0,0); });
    var nA=rec.A.length, A2=new Array(N), parts2=new Array(N);
    for (var i=0;i<N;i++){ var src=qi[Math.min(nA-1, Math.floor(i*nA/N))]; A2[pi[i]]=rec.A[src]; parts2[pi[i]]=rec.parts[src]; }
    var B2=null;
    if (rec.B){
      B2=new Array(N);
      for (var j=0;j<N;j++){
        var a=A2[j], best=-1, bd=1e9;
        for (var q=0;q<rec.B.length;q+=2){
          var dx=rec.B[q][0]-a[0], dy=rec.B[q][1]-a[1], d=dx*dx+dy*dy;
          if (d<bd){ bd=d; best=q; }
        }
        B2[j]=(bd<900)?rec.B[best]:a;
      }
    }
    var out={A:A2,B:B2,parts:parts2,wave:rec.wave,wink:!!B2};
    maps[key]=out;
    return out;
  }
  var langBtn2=document.getElementById('lang');
  if (langBtn2) langBtn2.addEventListener('click', function(){ for (var mk in maps) delete maps[mk]; });
  var BEATS=['L'].concat(SEQUENCE.map(function(_,i){return 'S'+i;})).concat(['L']);
  var KF=[];
  (function(){
    var HOLD=0.125, MORPH=0.115, p=0;
    for (var i=0;i<BEATS.length;i++){
      KF.push({p:p,k:BEATS[i]}); p+=HOLD;
      KF.push({p:p,k:BEATS[i]}); p+=MORPH;
    }
    for (var j=0;j<KF.length;j++) KF[j].p=KF[j].p/p;
  })();
  function stateAt(p){
    var i=0;
    while (i<KF.length-1 && p>KF[i+1].p) i++;
    var a=KF[i], b=KF[Math.min(i+1,KF.length-1)];
    var span=b.p-a.p, t=span>0?(p-a.p)/span:0;
    return {from:a.k,to:b.k,t:Math.max(0,Math.min(1,t))};
  }
  function posFor(kind,idx,lx,ly){
    if (kind==='L') return [lx+P[idx].lx, ly+P[idx].ly];
    var b=buildBeat(kind), q=b.A[idx];
    return [W/2+q[0], H/2+q[1]];
  }
  function easeInOut(t){ return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; }
  function easeOut(t){ return 1-Math.pow(1-t,3); }

  /* ---------- companion: dots that build words, react to a touch, and ring the email ---------- */
  var fluid=document.createElement('canvas');
  fluid.className='fluid-layer'; fluid.setAttribute('aria-hidden','true');
  document.body.appendChild(fluid);
  var fctx=fluid.getContext('2d');
  var FW=0,FH=0,FDPR=1,fluidAlpha=0,lastFPaint=0;
  var fDots=[], gCell=(innerWidth<700?34:52), gCols=0, gRows=0, grid=null, gridT=null, lastGridY=-1e9, lastGridTs=-1e9, gridDirty=true;
  var mouse={x:-9999,y:-9999,on:false};
  var ring=null, ringOn=false, fluidArrowSettled=false, bgGlow=null;
  var wordRows=[], rowsCSS=false;
  function buildWordRows(){
    var phone = innerWidth<700;
    if (!rowsCSS && phone){
      rowsCSS=true;
      var st=document.createElement('style');
      st.textContent='.word-row{position:relative;height:clamp(96px,26vw,120px);margin:14px 0 0;border-top:1px solid var(--line);border-radius:0}'+
        '.word-row::before{content:"";position:absolute;left:0;top:50%;width:26px;height:1px;background:var(--accent);opacity:.55}'+
        '.word-row::after{content:"";position:absolute;right:0;top:50%;width:26px;height:1px;background:var(--line-2);opacity:.75}';
      document.head.appendChild(st);
    }
    for (var i=0;i<wordRows.length;i++){ if (wordRows[i].parentNode) wordRows[i].parentNode.removeChild(wordRows[i]); }
    wordRows=[];
    if (!phone) return;
    var anchors=[], heads=document.querySelectorAll('.sec-head');
    for (var h=0;h<heads.length;h++) anchors.push(heads[h]);
    var an=document.querySelector('.about-name'); if (an) anchors.push(an);
    var ch=document.querySelector('#contact > h2'); if (ch) anchors.push(ch);
    for (var a=0;a<anchors.length;a++){
      var el=anchors[a], row=document.createElement('div');
      row.className='word-row'; row.setAttribute('aria-hidden','true');
      el.parentNode.insertBefore(row, el.nextSibling);
      wordRows.push(row);
    }
  }
  function visibleHome(){
    if (!wordRows.length) return null;
    var best=null, bestScore=-1e9;
    for (var i=0;i<wordRows.length;i++){
      var r=wordRows[i].getBoundingClientRect();
      if (r.height<20) continue;
      if (r.bottom<70||r.top>innerHeight-60) continue;
      var cy=r.top+r.height/2;
      if (cy>innerHeight-60) continue;
      var score=(cy>innerHeight*0.3)?cy:cy-innerHeight;
      if (score>bestScore){ bestScore=score; best={x:innerWidth/2, docY:(window.pageYOffset||0)+cy, w:r.width}; }
    }
    return best;
  }
  var WORD_BANK_AR=['أهلاً','أهلاً بيك','أهلاً وسهلاً','نورت','منوّر','تشرفنا','يا هلا','يا مرحب','مرحبتين','يلا بينا','يلا نبدأ','خلينا نبدأ','نتعاون','مع بعض','إيد بإيد','شراكة','تعاون','مشروع','فكرة','نعمل حاجة','قولي رأيك','كلمني','ابعتلي','مستعد','جاهز','تعال','نبدأ','عندك فكرة','يلا','تمام','حاضر','بكل سرور','مرحب','أهلين','Senny','Brliin'];
  var WORD_BANK_EN=['hello','hi','hey','say hi','welcome','hello there','let\'s collab','collab','work together','let\'s work','let\'s build','let\'s talk','let\'s start','together','partnership','idea','project','say hello','reach out','hit me up','let\'s go','ready','sure thing','let\'s create','open to work','let\'s chat','hey there','nice one','come in','welcome in','hello hello','let\'s team up','got an idea','Senny','Brliin'];
  function wordBank(){ return (document.documentElement.lang==='ar')?WORD_BANK_AR:WORD_BANK_EN; }
  var HIT_WORD='متلمسنيش';
  var SLOT_START = [5000];
  var NEXT_WORD_GAP = 420000;
  var HOLD_MIN = 12000;              /* a word never swaps sooner than this after it formed */
  var OUT_MS = 420;                 /* the soft dissolve between one word and the next */
  var slots=[], slotSeq=0, nextReplaceAt=0;
  function advancePx(){ return innerWidth<700 ? 1200 : 1500; }
  for (var si=0;si<1;si++) slots.push({on:false,word:'',pts:null,ext:null,cx:0,cy:0,tx:0,ty:0,state:'form',t0:0,pending:'',vis:0,retryAt:0,scrollAcc:0,lastY:null,blockedSince:null});

  addEventListener('pointermove', function(e){
    mouse.x=e.clientX; mouse.y=e.clientY; mouse.on=true;
    if (!bgGlow){ bgGlow=document.querySelector('.bg .glow'); }
    if (bgGlow){ bgGlow.style.setProperty('--mx', e.clientX+'px'); bgGlow.style.setProperty('--my', e.clientY+'px'); }
  }, {passive:true});
  addEventListener('pointerleave', function(){ mouse.on=false; }, {passive:true});
  addEventListener('scroll', function(){ gridDirty=true; }, {passive:true});
  addEventListener('pointerdown', function(e){
    for (var i=0;i<slots.length;i++){
      var s=slots[i];
      if (!s.on || !s.ext) continue;
      if (Math.abs(e.clientX-s.cx)<s.ext.w/2+26 && Math.abs(e.clientY-s.cy)<s.ext.h/2+26){
        s.state='shatter'; s.t0=performance.now(); s.pending=HIT_WORD;
        return;
      }
    }
  }, {passive:true});

  function fCount(){ return innerWidth<700 ? 640 : (innerWidth<1100 ? 900 : 1120); }
  function fInit(){
    var n=fCount(); fDots=[];
    for (var i=0;i<n;i++){
      var mo=MODULES[Math.floor(i*MODULES.length/n)];
      fDots.push({k:mo[2], ac:(((i*37)%100)<12), seed:((i*97)%360)*Math.PI/180,
        sp:0.30+((i*53)%100)/100*0.80, rad:0.50+((i*29)%100)/100*0.80,
        x:innerWidth*(0.04+0.92*Math.random()), y:innerHeight*(0.04+0.92*Math.random()), grp:0, hx:null, hy:null});
    }
  }
  var FSPEC={face:{type:'glyph',id:'face'},wink:{type:'glyph',id:'wink'},heart:{type:'glyph',id:'heart'}};
  function packPts(pts,size,count,mode,maxW){
    var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
    for (var i=0;i<pts.length;i++){ var q=pts[i];
      if(q[0]<mnx)mnx=q[0]; if(q[0]>mxx)mxx=q[0]; if(q[1]<mny)mny=q[1]; if(q[1]>mxy)mxy=q[1]; }
    var bw=Math.max(1,mxx-mnx), bh=Math.max(1,mxy-mny);
    var sc=(mode==='x') ? Math.min(size/bh, (maxW||9999)/bw) : Math.min(size/bw, size/bh);
    var mcx=(mnx+mxx)/2, mcy=(mny+mxy)/2;
    var norm=pts.map(function(q){ return [(q[0]-mcx)*sc,(q[1]-mcy)*sc]; });
    var ord=norm.map(function(_,i){return i;});
    if (mode==='x'){ ord.sort(function(a,b){ return (norm[a][0]-norm[b][0]) || (norm[a][1]-norm[b][1]); }); }
    else { ord.sort(function(a,b){ return ang(norm[a][0],norm[a][1],0,0)-ang(norm[b][0],norm[b][1],0,0); }); }
    var out=new Array(count), n=ord.length;
    for (var j=0;j<count;j++) out[j]=norm[ord[Math.min(n-1,Math.floor(j*n/count))]];
    return {pts:out, w:bw*sc, h:bh*sc};
  }
  function wordTargets(text,capH,count,maxW){
    var ck='w:'+text+':'+Math.round(capH)+':'+count+':'+Math.round(maxW);
    if (maps[ck]) return maps[ck];
    var rec=rawSample({type:'word',text:text},false);
    var packed=packPts(rec.pts,capH,count,'x',maxW);
    maps[ck]=packed; return packed;
  }
  function glyphTargets(id,size,count){
    var ck='g:'+id+':'+Math.round(size)+':'+count;
    if (maps[ck]) return maps[ck];
    var rec=rawSample(FSPEC[id]||FSPEC.face,false);
    var packed=packPts(rec.pts,size,count);
    maps[ck]=packed; return packed;
  }
  var hardRects=[];
  function rgbaA(c){ var m=/rgba?\(([^)]+)\)/.exec(c||''); if(!m) return 1; var q=m[1].split(','); return q.length>3?parseFloat(q[3]):1; }
  function markRect(r,padX,padY){
    var L=r.left-padX,T=r.top-padY,R=r.right+padX,B=r.bottom+padY;
    hardRects.push({l:L,t:T,r:R,b:B});
    var c0=Math.max(0,(L/gCell)|0), c1=Math.min(gCols-1,(R/gCell)|0), r0=Math.max(0,(T/gCell)|0), r1=Math.min(gRows-1,(B/gCell)|0);
    for (var rr=r0;rr<=r1;rr++){ var row=rr*gCols; for (var cc=c0;cc<=c1;cc++){ grid[row+cc]=1; gridT[row+cc]=1; } }
  }
  function fGrid(){
    gCols=Math.ceil(innerWidth/gCell)+1; gRows=Math.ceil(innerHeight/gCell)+1;
    grid=new Uint8Array(gCols*gRows);
    gridT=new Uint8Array(gCols*gRows);
    hardRects=[];
    var texts=document.querySelectorAll('p,h1,h2,h3,h4,a,li,button,img,em,strong,span,b,small,time,label,footer,blockquote');
    for (var i=0;i<texts.length;i++){
      var el=texts[i];
      if (el.closest('.seq-stage')||el.closest('.fluid-layer')||el.closest('.bg')) continue;
      if (el.closest('#pet')||el.closest('#pet-bubble')||el.closest('#pet-note')) continue;
      var rs=null;
      try { var rg=document.createRange(); rg.selectNodeContents(el); rs=rg.getClientRects(); } catch(e){}
      var list=(rs&&rs.length)?rs:[el.getBoundingClientRect()];
      var isImg=(el.tagName==='IMG');
      for (var q=0;q<list.length;q++){
        var r=list[q];
        if (r.width<2||r.height<2||r.bottom<-60||r.top>innerHeight+60) continue;
        var isHead=(/^H[1-4]$/.test(el.tagName))||(el.classList&&el.classList.contains('about-name'));
        markRect(r, isImg?10:(isHead?70:12), isImg?10:16);
      }
    }
    var PANELS='.case,.card,.pill,.plate,.top,.progress,#pet,#pet-bubble,#pet-note,header,footer,dialog,figure,.case-top,.work-head';
    var panels=document.querySelectorAll(PANELS);
    for (var i2=0;i2<panels.length;i2++){
      var p2=panels[i2];
      if (p2.closest('.seq-stage')||p2.closest('.fluid-layer')||p2.closest('.bg')) continue;
      var r2=p2.getBoundingClientRect();
      if (r2.width<60||r2.height<24||r2.bottom<-60||r2.top>innerHeight+60) continue;
      markRect(r2,4,4);
    }
    var divs=document.querySelectorAll('div,section,article,aside,ul,ol,nav');
    for (var i3=0;i3<divs.length;i3++){
      var d3=divs[i3];
      if (d3.closest('.seq-stage')||d3.closest('.fluid-layer')||d3.closest('.bg')||d3.closest('#pet')) continue;
      var cs=getComputedStyle(d3);
      if (parseFloat(cs.borderTopLeftRadius)<6) continue;
      if (rgbaA(cs.backgroundColor)<0.04 && (!cs.backgroundImage||cs.backgroundImage==='none')) continue;
      var r3=d3.getBoundingClientRect();
      if (r3.width<120||r3.height<40||r3.bottom<-60||r3.top>innerHeight+60) continue;
      if (r3.width>innerWidth*0.98 && r3.height>innerHeight*1.2) continue;
      markRect(r3,4,4);
    }
    lastGridY=window.pageYOffset||0; lastGridTs=performance.now(); gridDirty=false;
  }
  function clearRect(x,y,w,h){
    var L=x-w/2,T=y-h/2,R=x+w/2,B=y+h/2;
    for (var i=0;i<hardRects.length;i++){ var q=hardRects[i];
      if (R>q.l && L<q.r && B>q.t && T<q.b) return false; }
    return true;
  }
  function blockedAt(x,y){
    if (!grid) return false;
    var c=(x/gCell)|0, r=(y/gCell)|0;
    if (c<0||r<0||c>=gCols||r>=gRows) return true;
    return !!grid[r*gCols+c];
  }
  function blockedAtT(x,y){
    if (!gridT) return false;
    var c=(x/gCell)|0, r=(y/gCell)|0;
    if (c<0||r<0||c>=gCols||r>=gRows) return true;
    return !!gridT[r*gCols+c];
  }
  function boxFreeT(x,y,w,h){
    if (!gridT) return true;
    var c0=((x-w/2)/gCell)|0, c1=((x+w/2)/gCell)|0, r0=((y-h/2)/gCell)|0, r1=((y+h/2)/gCell)|0;
    for (var r=r0;r<=r1;r++) for (var c=c0;c<=c1;c++){
      if (c<0||r<0||c>=gCols||r>=gRows) return false;
      if (gridT[r*gCols+c]) return false;
    }
    return true;
  }
  function boxBlockedCount(x,y,w,h){
    if (!gridT) return 0;
    var c0=((x-w/2)/gCell)|0, c1=((x+w/2)/gCell)|0, r0=((y-h/2)/gCell)|0, r1=((y+h/2)/gCell)|0, n=0;
    for (var r=r0;r<=r1;r++) for (var c=c0;c<=c1;c++){
      if (c<0||r<0||c>=gCols||r>=gRows) { n++; continue; }
      if (gridT[r*gCols+c]) n++;
    }
    return n;
  }
  function boxFree(x,y,w,h){
    if (!grid) return true;
    var c0=((x-w/2)/gCell)|0, c1=((x+w/2)/gCell)|0, r0=((y-h/2)/gCell)|0, r1=((y+h/2)/gCell)|0;
    for (var r=r0;r<=r1;r++) for (var c=c0;c<=c1;c++){
      if (c<0||r<0||c>=gCols||r>=gRows) return false;
      if (grid[r*gCols+c]) return false;
    }
    return true;
  }
  function fSpot(w,h,self){
    if (!grid) return {x:innerWidth*0.5,y:innerHeight*0.55,ok:false};
    var cands=[];
    for (var r=0;r<gRows;r++){ var row=r*gCols;
      for (var c=0;c<gCols;c++){ if (!grid[row+c]) cands.push(row+c); } }
    for (var i=cands.length-1;i>0;i--){ var jj=(Math.random()*(i+1))|0; var tq=cands[i]; cands[i]=cands[jj]; cands[jj]=tq; }
    var best=null, bestN=1e9;
    for (var k=0;k<cands.length;k++){
      var idx=cands[k], cc=idx%gCols, rr=(idx-cc)/gCols;
      var x=cc*gCell+gCell/2, y=rr*gCell+gCell/2;
      if (x-w/2<10||x+w/2>innerWidth-10||y-h/2<10||y+h/2>innerHeight-10) continue;
      var clash=false;
      for (var q3=0;q3<slots.length;q3++){
        var o3=slots[q3];
        if (o3===self||!o3.on||!o3.ext) continue;
        if (Math.abs(x-o3.cx) < (w/2+o3.ext.w/2+40) && Math.abs(y-o3.cy) < (h/2+o3.ext.h/2+34)){ clash=true; break; }
      }
      if (clash) continue;
      if (!boxFreeT(x,y,w+30,h+30)) continue;
      if (!clearRect(x,y,w+14,h+16)) continue;
      return {x:x,y:y,ok:true};
    }
    return {x:innerWidth*0.5,y:innerHeight*0.55,ok:false};
  }
  function fRingSetup(){
    var mail=document.querySelector('#contact .mail'); if (!mail) return null;
    var m=mail.getBoundingClientRect();
    var r=Math.max(110, Math.min(m.width*0.62, Math.min(innerWidth,innerHeight)*0.44));
    return {cx:m.left+m.width/2, cy:m.top+m.height/2, r:r};
  }
  var capCache={}, fitCache={};
  function capFor(word,availW){
    var key=word+'|'+availW;
    if (capCache[key]!==undefined) return capCache[key];
    var big=innerWidth<700?56:148, small=Math.round(big*0.74), r=0;
    if (wordTargets(word,big,1,1e9).w<=availW) r=big;
    else if (wordTargets(word,small,1,1e9).w<=availW) r=small;
    capCache[key]=r; return r;
  }
  function bankFit(availW){
    var bk=wordBank(), key=availW+'|'+document.documentElement.lang;
    if (fitCache[key]) return fitCache[key];
    var out=[];
    for (var i=0;i<bk.length;i++){ var c=capFor(bk[i],availW); if (c) out.push({w:bk[i],capH:c}); }
    if (!out.length) out.push({w:bk[0],capH:Math.round(56*0.74)});
    fitCache[key]=out; return out;
  }
  function startWord(k,now){
    var bk=wordBank(); var s=slots[k], word=s.pending||bk[(slotSeq*7+k*3)%bk.length];
    slotSeq++;
    var capH = innerWidth<700 ? 56 : 148;
    if (word.length>7) capH=Math.round(capH*0.74);
    var maxW = innerWidth*(innerWidth<700?0.62:0.52);
    var count = 0;
    for (var i=0;i<fDots.length;i++) if (fDots[i].grp===k) count++;
    if (!count) count=1;
    var home=(innerWidth<700)?visibleHome():null;
    var availW=innerWidth<700?Math.round(home?(home.w-20):innerWidth*0.62):maxW;
    if (innerWidth<700){
      var fit=bankFit(availW), pick=fit[(slotSeq*7+k*3)%fit.length];
      word=pick.w; capH=pick.capH;
    }
    if (home){
      var th=wordTargets(word,capH,count,availW);
      s.word=word; s.pts=th.pts; s.ext={w:th.w+12,h:th.h+12};
      s.home={x:home.x,docY:home.docY};
      s.cx=home.x; s.cy=home.docY-(window.pageYOffset||0); s.tx=s.cx; s.ty=s.cy;
      s.state='form'; s.t0=now; s.qout=false; s.on=true; s.pending='';
      s.scrollAcc=0; s.lastY=(window.pageYOffset||0); s.blockedSince=null;
      return;
    }
    s.home=null;
    var t=wordTargets(word,capH,count,maxW);
    var spot=fSpot(Math.max(120,t.w), Math.max(64,t.h),s);
    if (!spot.ok && innerWidth<700){
      var t2=wordTargets(word,Math.round(capH*0.66),count,maxW*0.78);
      var sp2b=fSpot(Math.max(84,t2.w), Math.max(44,t2.h),s);
      if (sp2b.ok){ t=t2; spot=sp2b; }
    }
    s.word=word; s.pts=t.pts; s.ext={w:t.w+12,h:t.h+12};
    s.cx=spot.x; s.cy=spot.y; s.tx=spot.x; s.ty=spot.y;
    s.state='form'; s.t0=now; s.qout=false;
    s.scrollAcc=0; s.lastY=(window.pageYOffset||0); s.blockedSince=null;
    s.on = !!spot.ok;
    if (spot.ok){ s.pending=''; s.fails=0; }
    else if (!s.pending){ s.fails=(s.fails||0)+1; if (s.fails>2){ s.fails=0; } }
  }
  function drawFluid(now,dt){
    if (!fctx||!fDots.length||document.hidden) return;
    var mm=document.querySelector('#contact .mail'), inContact=false;
    if (mm){ var mrect=mm.getBoundingClientRect(); inContact=(mrect.top<innerHeight*0.78 && mrect.bottom>innerHeight*0.22); }
    var on = seqDone && (inContact || (window.pageYOffset||0) > innerHeight*0.35);
    fluidAlpha += ((on?1:0)-fluidAlpha)*Math.min(1,dt*3.2);
    if (fluidAlpha<0.02){ if (fluid.style.opacity!=='0'){ fluid.style.opacity='0'; fctx.clearRect(0,0,FW,FH); } return; }
    fluid.style.opacity=String(fluidAlpha.toFixed(2));
    if (innerWidth<700 && now-lastFPaint<32) return;
    lastFPaint=now;
    var idle=now-lastScroll, y=window.pageYOffset||0;
    if ((gridDirty || Math.abs(y-lastGridY)>60) && now-lastGridTs>120) fGrid();
    ring = inContact ? fRingSetup() : null;
    var near=false;
    if (ring && mouse.on){
      var nx=Math.abs(mouse.x-ring.cx)-ring.r, ny=Math.abs(mouse.y-ring.cy)-ring.r;
      near = (nx*nx+ny*ny) < 6400;
    }
    var ringMode = !!(ring && idle>380);
    var step=Math.min(2.2,Math.max(0.25,dt*60)), t=now/1000;
    if (!ringMode){
      for (var k=0;k<slots.length;k++){
        if (!slots[k].on && seqDone && now-sinceSeq > SLOT_START[k] && now>slots[k].retryAt){ slots[k].retryAt=now+900; startWord(k,now); }
      }
      if (nextReplaceAt===0) nextReplaceAt = now + NEXT_WORD_GAP*(0.85+Math.random()*0.5);
      if (now>nextReplaceAt && slots[0].on && slots[0].state==='hold'){
        slots[0].state='out'; slots[0].t0=now; slots[0].pending='';
        nextReplaceAt = now + NEXT_WORD_GAP*(0.85+Math.random()*0.5);
      }
    }
    for (var kv=0;kv<slots.length;kv++){ var sv=slots[kv];
      var want=(sv.on&&!ringMode&&sv.state!=='out')?1:0;
      sv.vis += (want-sv.vis)*Math.min(1,dt*2.6); }
    fctx.clearRect(0,0,FW,FH);
    var base=innerWidth<700?1.35:1.95;
    for (var i=0;i<fDots.length;i++){
      var d=fDots[i], tx, ty, k3;
      if (ringMode){
        var step2=6.2832/fDots.length, ra=(i*step2)+t*0.42;
        tx=ring.cx+Math.cos(ra)*ring.r; ty=ring.cy+Math.sin(ra)*ring.r;
        if (near){ var ux=tx-mouse.x, uy=ty-mouse.y, ul=Math.sqrt(ux*ux+uy*uy)||1, push=Math.max(0,1-ul/240)*190;
          tx+=ux/ul*push; ty+=uy/ul*push; }
        k3=near?0.075:0.10;
      } else {
        var s=slots[d.grp];
        if (!s.on || !s.pts){
          if (d.hx==null || d.hx>innerWidth-10 || d.hy>innerHeight-10){ d.hx=16+Math.random()*(innerWidth-32); d.hy=16+Math.random()*(innerHeight-32); }
          tx=d.hx+Math.cos(t*d.sp*0.5+d.seed)*30;
          ty=d.hy+Math.sin(t*d.sp*0.4+d.seed*1.7)*24;
          k3=0.02;
        }
        else {
          var p=s.pts[i% s.pts.length] || [0,0];
          if (s.state==='form'){ tx=s.cx+p[0]; ty=s.cy+p[1]; k3=0.085; }
          else if (s.state==='shatter'){
            var e2=Math.min(1,(now-s.t0)/900), dd=(0.4+e2*1.6);
            tx=s.cx+p[0]+Math.cos(d.seed*3.7)*260*dd;
            ty=s.cy+p[1]+Math.sin(d.seed*2.3)*200*dd;
            k3=0.05;
          } else if (s.state==='react'){ tx=s.cx+p[0]*0.9; ty=s.cy+p[1]*0.9; k3=0.09; }
          else { tx=s.cx+p[0]; ty=s.cy+p[1]; k3=0.07; }
          if (mouse.on && s.state!=='shatter'){
            var mx=tx-mouse.x, my=ty-mouse.y, m2=mx*mx+my*my;
            if (m2<12000){ var md=Math.sqrt(m2)||1, ps=(110-md)*1.2; tx+=mx/md*ps; ty+=my/md*ps; }
          }
        }
      }
      d.x+=(tx-d.x)*Math.min(1,k3*step); d.y+=(ty-d.y)*Math.min(1,k3*step);
      var wordOn = slots[d.grp].vis>0.18;
      if (!ringMode && (wordOn ? blockedAtT(d.x,d.y) : blockedAt(d.x,d.y))) continue;
      var sz=d.k===0?base*1.7:base*1.1;
      var amb = ringMode?1:Math.max(0.22,slots[d.grp].vis);
      if (wordOn){
        fctx.globalAlpha=0.34*fluidAlpha*slots[d.grp].vis;
        fctx.fillStyle='#120A0C';
        if (d.k===0) fctx.fillRect(d.x-sz/2+1.5,d.y-sz/2+1.5,sz,sz);
        else { fctx.beginPath(); fctx.arc(d.x+1.5,d.y+1.5,sz/2,0,6.2832); fctx.fill(); }
      }
      fctx.globalAlpha=(d.ac?0.66:0.5)*fluidAlpha*amb;
      fctx.fillStyle=d.ac?ACCENT:INK;
      if (d.k===0) fctx.fillRect(d.x-sz/2,d.y-sz/2,sz,sz);
      else { fctx.beginPath(); fctx.arc(d.x,d.y,sz/2,0,6.2832); fctx.fill(); }
    }
    fctx.globalAlpha=1;
    for (var k4=0;k4<slots.length;k4++){
      var sl=slots[k4];
      if (!sl.on || ringMode) continue;
      var age=now-sl.t0;
      if (sl.home){
        sl.cx=sl.home.x;
        sl.cy=sl.home.docY-(window.pageYOffset||0);
        if (sl.cy-sl.ext.h/2<74||sl.cy>innerHeight-30){ sl.state='out'; sl.t0=now; sl.pending=''; sl.qout=true; sl.home=null; }
        else if (sl.state==='form' && age>1100){ sl.state='hold'; sl.t0=now; }
        else if (sl.state==='out' && age>(sl.qout?240:OUT_MS)){ startWord(k4,now); }
        continue;
      }
      if (sl.state==='form' && !clearRect(sl.cx,sl.cy,sl.ext.w+14,sl.ext.h+16)){ sl.state='out'; sl.t0=now; sl.pending=''; sl.qout=true; }
      else if (sl.state==='form' && age>1100){ sl.state='hold'; sl.t0=now; }
      else if (sl.state==='hold'){
        var yy=window.pageYOffset||0;
        if (sl.lastY==null) sl.lastY=yy;
        sl.scrollAcc += Math.abs(yy-sl.lastY); sl.lastY=yy;
        if (!clearRect(sl.cx,sl.cy,sl.ext.w+14,sl.ext.h+16)){
          var sp2=fSpot(Math.max(120,sl.ext.w),Math.max(64,sl.ext.h),sl);
          var pathOK=false;
          if (sp2.ok){
            pathOK=true;
            for (var pi=1;pi<=8;pi++){
              var fx=sl.cx+(sp2.x-sl.cx)*pi/8, fy=sl.cy+(sp2.y-sl.cy)*pi/8;
              if (!clearRect(fx,fy,sl.ext.w+14,sl.ext.h+16)){ pathOK=false; break; }
            }
          }
          if (pathOK){ sl.tx=sp2.x; sl.ty=sp2.y; }
          else { sl.state='out'; sl.t0=now; sl.pending=''; sl.qout=true; }
        }
        if (Math.random()<0.004){ var sp4=fSpot(Math.max(120,sl.ext.w),Math.max(64,sl.ext.h),sl); if (sp4.ok){ sl.tx=sp4.x; sl.ty=sp4.y; } }
        sl.cx+=(sl.tx-sl.cx)*Math.min(1,0.22*dt);
        sl.cy+=(sl.ty-sl.cy)*Math.min(1,0.22*dt);
        if (sl.scrollAcc>advancePx() && age>HOLD_MIN){ sl.state='out'; sl.t0=now; sl.pending=''; }
      }
      else if (sl.state==='out' && age>(sl.qout?240:OUT_MS)){ startWord(k4,now); }
      else if (sl.state==='shatter' && age>900){
        var gid=['face','wink','heart'][(slotSeq+k4)%3], count2=0;
        for (var q2=0;q2<fDots.length;q2++) if (fDots[q2].grp===k4) count2++;
        var g=glyphTargets(gid, innerWidth<700?104:170, count2||1);
        var gs=fSpot(Math.max(120,g.w),Math.max(64,g.h),sl);
        if (gs.ok){ sl.cx=gs.x; sl.cy=gs.y; sl.tx=gs.x; sl.ty=gs.y; }
        sl.pts=g.pts; sl.ext={w:g.w,h:g.h}; sl.state='react'; sl.t0=now; sl.on=!!gs.ok;
      }
      else if (sl.state==='react'){
        var scrolled = (now-lastScroll)<130;
        if ((sl.pending && scrolled) || age>2600){ startWord(k4,now); }
      }
    }
    ringOn=ringMode; fluidArrowSettled=ringMode && !near;
  }
  var SVGNS='http://www.w3.org/2000/svg';
  function markASVG(){
    var svg=document.createElementNS(SVGNS,'svg');
    svg.setAttribute('viewBox','0 0 14 16');
    svg.setAttribute('class','dA');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    for (var i=0;i<MODULES.length;i++){
      var m=MODULES[i], mx=m[0]+0.5, my=m[1]+0.5, sz=0.84, el;
      if (m[2]===0){ el=document.createElementNS(SVGNS,'rect');
        el.setAttribute('x',(mx-sz/2).toFixed(3)); el.setAttribute('y',(my-sz/2).toFixed(3));
        el.setAttribute('width',sz); el.setAttribute('height',sz); }
      else if (m[2]===1){ el=document.createElementNS(SVGNS,'circle');
        el.setAttribute('cx',mx); el.setAttribute('cy',my); el.setAttribute('r',sz/2); }
      else { el=document.createElementNS(SVGNS,'polygon'); var pp=[];
        for (var v=0;v<8;v++){ var a=Math.PI/8+v*Math.PI/4;
          pp.push((mx+Math.cos(a)*(sz/2)*1.06).toFixed(3)+','+(my+Math.sin(a)*(sz/2)*1.06).toFixed(3)); }
        el.setAttribute('points',pp.join(' ')); }
      svg.appendChild(el);
    }
    return svg;
  }
  function mountMarkA(){
    var slots=document.querySelectorAll('.dA');
    for (var i=0;i<slots.length;i++){ if (slots[i].firstChild) continue; slots[i].appendChild(markASVG()); }
  }

  function drawPet(){
    if (!pctx) return;
    var cw=pet.width, ch=pet.height;
    pctx.setTransform(1,0,0,1,0,0); pctx.clearRect(0,0,cw,ch);
    var u=Math.min(cw/14, ch/16), px=(cw-14*u)/2, py=(ch-16*u)/2;
    pctx.fillStyle=INK;
    for (var i=0;i<mods.length;i++){
      var m=mods[i], x=px+(m.c+0.5)*u, y=py+(m.r+0.5)*u, s=u*0.84;
      if (m.k===0) pctx.fillRect(x-s/2,y-s/2,s,s);
      else if (m.k===1){ pctx.beginPath(); pctx.arc(x,y,s/2,0,6.2832); pctx.fill(); }
      else {
        pctx.beginPath();
        for (var v=0;v<8;v++){
          var a=Math.PI/8+v*Math.PI/4, vx=x+Math.cos(a)*(s/2)*1.06, vy=y+Math.sin(a)*(s/2)*1.06;
          if (v===0) pctx.moveTo(vx,vy); else pctx.lineTo(vx,vy);
        }
        pctx.closePath(); pctx.fill();
      }
    }
  }
  function drawIcon(id){
    if (!bctx) return;
    var S=96,u=S/100;
    bctx.setTransform(1,0,0,1,0,0); bctx.clearRect(0,0,S,S);
    bctx.fillStyle=INK; bctx.strokeStyle=INK; bctx.lineCap='round'; bctx.lineJoin='round';
    if (id==='eye'){
      bctx.lineWidth=7*u;
      bctx.beginPath(); bctx.moveTo(10*u,50*u); bctx.quadraticCurveTo(50*u,14*u,90*u,50*u); bctx.quadraticCurveTo(50*u,86*u,10*u,50*u); bctx.closePath(); bctx.stroke();
      bctx.beginPath(); bctx.arc(50*u,50*u,13*u,0,6.2832); bctx.fill();
    } else if (id==='cup'){
      bctx.beginPath(); bctx.moveTo(24*u,44*u); bctx.lineTo(68*u,44*u); bctx.lineTo(62*u,78*u); bctx.lineTo(30*u,78*u); bctx.closePath(); bctx.fill();
      bctx.lineWidth=7*u; bctx.beginPath(); bctx.arc(71*u,56*u,10*u,-1.2,1.2); bctx.stroke();
      bctx.lineWidth=6*u; bctx.beginPath(); bctx.moveTo(20*u,88*u); bctx.lineTo(74*u,88*u); bctx.stroke();
      bctx.lineWidth=5*u;
      for (var i=0;i<2;i++){ var x=(38+i*14)*u; bctx.beginPath(); bctx.moveTo(x,34*u); bctx.bezierCurveTo(x-8*u,26*u,x+8*u,18*u,x,10*u); bctx.stroke(); }
    } else if (id==='spark'){
      bctx.beginPath();
      for (var k2=0;k2<8;k2++){
        var a=k2*Math.PI/4-Math.PI/2, r=(k2%2===0)?44*u:14*u;
        var x2=50*u+Math.cos(a)*r, y2=50*u+Math.sin(a)*r;
        if (k2===0) bctx.moveTo(x2,y2); else bctx.lineTo(x2,y2);
      }
      bctx.closePath(); bctx.fill();
    } else if (id==='mail'){
      bctx.lineWidth=7*u;
      bctx.beginPath();
      if (bctx.roundRect) bctx.roundRect(14*u,30*u,72*u,42*u,8*u); else bctx.rect(14*u,30*u,72*u,42*u);
      bctx.stroke();
      bctx.beginPath(); bctx.moveTo(15*u,34*u); bctx.lineTo(50*u,60*u); bctx.lineTo(85*u,34*u); bctx.stroke();
    }
  }

  var lastScroll=performance.now(), lastY=0, vel=0, petLag=0, petLagTarget=0;
  var settled=false, currentStop=-1, petShown=false;
  var STEP_MS=880, STEP_SPAN=0.2, STEP_HOLD=0.055;
  var step=0, animating=false, animFrom=0, animTo=0, animStart=0, lastWheelTs=-1e9, touchArmed=true;
  var smooth=0, intro=0, ready=false, last=performance.now(), heroText=false, lastStageY=-1e9, lastStageW=-1;

  addEventListener('scroll', function(){
    var y=window.pageYOffset||document.documentElement.scrollTop;
    if (!seqDone){
      if (y>0){ window.scrollTo(0,0); y=0; }
      if (!animating) advance();
    }
    vel=y-lastY; lastY=y; lastScroll=performance.now();
    petLagTarget=Math.max(-70,Math.min(70, petLagTarget-vel*0.5));
  }, {passive:true});
  function setHeroText(on){
    if (!hero || heroText===on) return;
    heroText=on;
    hero.classList[on?'add':'remove']('seq-auto');
  }
  var seqDone=false;
  function finishSeq(){
    if (seqDone) return;
    seqDone=true;

    if (autoTimer){ clearTimeout(autoTimer); autoTimer=null; }
    setHeroText(false); if (host) host.style.opacity='1';
    if (hero) hero.classList.add('seq-done');
    if (stage) stage.style.opacity='0';
    setTimeout(function(){
      if (!stage) return;
      ctx.clearRect(0,0,W,H);
      layout();
      fGrid();
    }, 760);
  }
  function stepTarget(i){ return i===0 ? 0 : i*STEP_SPAN + STEP_HOLD; }
  var AUTO_STEP=1750, autoTimer=null, sinceSeq=0;
  function scheduleAuto(){
    if (autoTimer){ clearTimeout(autoTimer); autoTimer=null; }
    if (seqDone) return;
    autoTimer=setTimeout(function(){
      autoTimer=null;
      if (seqDone) return;
      advance();
      if (!seqDone) scheduleAuto();
    }, AUTO_STEP);
  }
  function advance(){
    if (seqDone || step>=4) return;
    if (animating){ smooth=animTo; animating=false; }   /* a skip lands the beat in flight, then takes the next one */
    step++;
    animating=true; animFrom=smooth; animTo=stepTarget(step); animStart=performance.now();
    scheduleAuto();
  }
  addEventListener('wheel', function(e){
    if (seqDone) return;
    if (e.cancelable) e.preventDefault();
    var t=performance.now(), fresh=(t-lastWheelTs)>110;
    lastWheelTs=t;
    if (fresh) advance();
  }, {passive:false});
  addEventListener('touchstart', function(){ if (!seqDone) touchArmed=true; }, {passive:true});
  addEventListener('touchmove', function(e){
    if (seqDone) return;
    if (e.cancelable) e.preventDefault();
    if (touchArmed){ touchArmed=false; advance(); }
  }, {passive:false});
  addEventListener('keydown', function(e){
    if (seqDone) return;
    var k=e.key;
    if (k===' '||k==='Spacebar'||k==='PageDown'||k==='ArrowDown'||k==='End'){
      if (e.cancelable) e.preventDefault();
      advance();
    }
  });
  function sectionAt(){
    var mid=innerHeight*0.5, best=-1;
    for (var i=0;i<STOPS.length;i++){
      var el=document.querySelector(STOPS[i].sel);
      if (!el) continue;
      var r=el.getBoundingClientRect();
      if (r.top<mid && r.bottom>mid) best=i;
    }
    return best;
  }
  function applyLang(){
    if (!noteLine) return;
    var ar=(document.documentElement.lang==='ar');
    noteLine.textContent = ar ? LINES.email.ar : LINES.email.en;
    noteLine.dir = ar ? 'rtl' : 'ltr';
    if (note) note.classList[ar?'add':'remove']('is-ar');
  }
  try { new MutationObserver(applyLang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']}); } catch(e){}
  applyLang();

  function draw(now){
    var dt=Math.min(0.05,(now-last)/1000); last=now;
    if (!ready){ requestAnimationFrame(draw); return; }
    intro=Math.min(1,intro+dt/1.2);
    var ie=easeOut(intro);

    var y=window.pageYOffset||document.documentElement.scrollTop;
    if (intro>=1 && !heroText && !seqDone) setHeroText(true);
    if (animating){
      var pr=Math.min(1,(now-animStart)/STEP_MS);
      smooth = animFrom + (animTo-animFrom)*easeInOut(pr);
      if (pr>=1){ animating=false; smooth=animTo; if (step>=4) finishSeq(); }
    }
    if (seqDone) smooth=1;

    var mr=host.getBoundingClientRect();
    var lx = mr.left + mr.width/2, ly = mr.top + mr.height/2;
    var mix = Math.min(1, smooth*2);
    if (smooth > 0.8) mix = Math.max(0, 1 - (smooth-0.8)/0.2);
    lx = lx + (W/2 - lx)*mix;
    ly = ly + (H/2 - ly)*mix;

    var st=stateAt(smooth), e=easeInOut(st.t);
    var logoW=(st.from==='L'&&st.to==='L')?1:(st.from==='L'?1-e:(st.to==='L'?e:0));

    var stageY=window.pageYOffset||0;
    var stageDirty = !seqDone || animating || smooth<1 || Math.abs(stageY-lastStageY)>0.5 || W!==lastStageW;
    if (stageDirty){
      lastStageY=stageY; lastStageW=W;
    ctx.clearRect(0,0,W,H);
    if (!seqDone){
    var g=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*0.62);
    g.addColorStop(0,'rgba(122,27,42,0.26)');
    g.addColorStop(0.55,'rgba(122,27,42,0.09)');
    g.addColorStop(1,'rgba(20,12,14,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    }

    var animBeat=null, animW=0;
    if (st.from===st.to){ if (st.from!=='L'){ animBeat=st.from; animW=1; } }
    else if (st.to!=='L'){ animBeat=st.to; animW=e; }
    else { animBeat=st.from; animW=1-e; }
    var bd=animBeat?buildBeat(animBeat):null;
    var ph=(now/1000)%2.7, winkAmt=0;
    if (ph<0.42){ var qq=ph/0.42; winkAmt=(qq<0.45)?qq/0.45:1-(qq-0.45)/0.55; }
    var waveA=0.17*Math.sin(now/1000*6.3);

    if (!seqDone){
    var r=Math.max(1.7,Math.min(2.6,W/560));
    for (var i2=0;i2<N;i2++){
      var p=P[i2];
      var pa=posFor(st.from,i2,lx,ly);
      var pb=(st.from===st.to)?pa:posFor(st.to,i2,lx,ly);
      var d=p.delay, tt=Math.min(1,Math.max(0,(e-d)/(1-d)));
      var x=pa[0]+(pb[0]-pa[0])*tt, y2=pa[1]+(pb[1]-pa[1])*tt;
      if (st.from!==st.to){
        var outP=Math.min(1,tt/0.42), inP=Math.max(0,(tt-0.42)/0.58);
        var fly=easeOut(outP), land=easeInOut(inP);
        var R=(Math.min(W,H)*0.34+80)*p.sp;
        var sx=pa[0]+Math.cos(p.seed)*R*fly, sy=pa[1]+Math.sin(p.seed)*R*fly*0.85;
        x=sx+(pb[0]-sx)*land; y2=sy+(pb[1]-sy)*land;
      }
      if (bd){
        if (bd.wink && winkAmt>0){
          var wk=winkAmt*animW;
          x+=(bd.B[i2][0]-bd.A[i2][0])*wk;
          y2+=(bd.B[i2][1]-bd.A[i2][1])*wk;
        }
        if (bd.wave && bd.parts[i2]===1 && animW>0){
          var wa=waveA*animW, wx=W/2+bd.wave.cx, wy=H/2+bd.wave.cy;
          var ddx=x-wx, ddy=y2-wy;
          x=wx+ddx*Math.cos(wa)-ddy*Math.sin(wa);
          y2=wy+ddx*Math.sin(wa)+ddy*Math.cos(wa);
        }
      }
      x=p.sx+(x-p.sx)*ie; y2=p.sy+(y2-p.sy)*ie;
      ctx.beginPath(); ctx.arc(x,y2,r,0,6.2832);
      ctx.fillStyle=p.color; ctx.globalAlpha=0.55+0.45*ie; ctx.fill();
    }
    ctx.globalAlpha=1;

    }
    var ma=logoW*ie;
    if (ma>0.01){
      var s=unit*0.86*(0.9+0.1*logoW);
      ctx.fillStyle=INK; ctx.globalAlpha=ma;
      for (var m2=0;m2<mods.length;m2++){
        var mm=mods[m2], mx=lx+mm.cx, my=ly+mm.cy;
        if (mm.k===0) ctx.fillRect(mx-s/2,my-s/2,s,s);
        else if (mm.k===1){ ctx.beginPath(); ctx.arc(mx,my,s/2,0,6.2832); ctx.fill(); }
        else {
          ctx.beginPath();
          for (var v=0;v<8;v++){
            var a2=Math.PI/8+v*Math.PI/4, px2=mx+Math.cos(a2)*(s/2)*1.06, py2=my+Math.sin(a2)*(s/2)*1.06;
            if (v===0) ctx.moveTo(px2,py2); else ctx.lineTo(px2,py2);
          }
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    stage.style.opacity = String(1-Math.max(0,Math.min(1,(smooth-0.92)/0.08)));
    }

    drawFluid(now,dt);
    if (pet){
      petLagTarget*=0.94;
      petLag += (petLagTarget-petLag)*Math.min(1,dt*8);
      var petOn = false; /* the small mark is replaced by the fluid field */
      if (petOn!==petShown){ petShown=petOn; pet.style.opacity=petOn?'0.92':'0'; }
      settled=(now-lastScroll)>650;
      var idx=sectionAt();
      var mailEl=document.querySelector('#contact .mail');
      if (mailEl){
        var mr0=mailEl.getBoundingClientRect();
        if (mr0.top<innerHeight*0.72 && mr0.bottom>innerHeight*0.28) idx=STOPS.length-1;
      }
      if (settled && petOn && idx!==-1){
        if (idx!==currentStop){ currentStop=idx; drawIcon(STOPS[idx].icon); if (bub) bub.classList.add('on'); }
      } else if ((!settled || !petOn) && currentStop!==-1){
        currentStop=-1; if (bub) bub.classList.remove('on');
      }
      var petY=petLag;
      var mail=document.querySelector('#contact .mail');
      var isContact = settled && fluidArrowSettled && idx===STOPS.length-1 && mail;
      if (isContact){
        var rect=mail.getBoundingClientRect();
        var ar=(document.documentElement.lang==='ar');
        var narrow=innerWidth<700;
        note.classList[ar?'add':'remove']('is-ar');
        note.classList[narrow?'add':'remove']('is-narrow');
        note.classList.add('on');
        if (narrow){
          note.style.left=''; note.style.top='';
          if (bub) bub.classList.remove('on');
        } else {
          note.style.top=Math.round(rect.top+window.pageYOffset+rect.height/2-19)+'px';
          var nw=note.offsetWidth||220;
          note.style.left=Math.round((ar? rect.left-nw-18 : rect.right+18) + window.pageXOffset)+'px';
        }
        petY=rect.top+rect.height/2-innerHeight/2+petLag*0.4;
      } else {
        note.classList.remove('on');
      }
      pet.style.transform='translateY('+petY.toFixed(1)+'px)';
      if (bub) bub.style.marginTop=(-27+petY).toFixed(1)+'px';
    }
    requestAnimationFrame(draw);
  }

  function boot(){
    mountMarkA();
    layout();
    host.style.opacity='0';
    setHeroText(true);
    if (window.pageYOffset > 2) finishSeq();
    ready=true;
    setTimeout(function(){ if (!seqDone && step===0) advance(); }, 900);
    requestAnimationFrame(draw);
  }
  if (document.fonts && document.fonts.load){
    Promise.all([document.fonts.load('700 100px Manrope'), document.fonts.load('700 100px Cairo','احمد صادق هلا تمام يلا')]).then(boot).catch(boot);
  } else boot();
  addEventListener('resize', function(){ layout(); buildWordRows(); });
})();
