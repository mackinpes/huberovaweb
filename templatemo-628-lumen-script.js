/*
  Lumen Eighty Template
  https://templatemo.com/tm-628-lumen-eighty
*/

(function () {
  'use strict';

  /* ============ SPA ROUTER ============ */
  var pages = document.querySelectorAll('.page');
  var routeLinks = document.querySelectorAll('[data-route]');
  var navLinks = document.querySelectorAll('.main-nav .nav-link, .mobile-nav .m-link[data-route]');
  var validRoutes = ['home', 'about', 'portfolio', 'catalogue', 'inquire'];
  var currentRoute = null;
  var transitioning = false;

  function updateHash(route) {
    /* Sandboxed iframes block the History API, so fail silently and route in memory */
    try {
      history.replaceState(null, '', '#' + route);
    } catch (err) {
      try { location.hash = route; } catch (err2) { /* fully sandboxed, in-memory routing only */ }
    }
  }

  function setActiveNav(route) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-route') === route);
    });
  }

  function showPage(route, anchor) {
    var target = document.getElementById('page-' + route);
    if (!target) return;
    pages.forEach(function (p) { p.classList.remove('active'); });
    target.classList.add('active');
    setActiveNav(route);
    currentRoute = route;
    observeReveals(target);
    if (anchor) {
      var el = document.getElementById(anchor);
      if (el) {
        var top = el.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: top, behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function navigate(route, anchor, pushHash) {
    if (validRoutes.indexOf(route) === -1) route = 'home';
    if (transitioning) return;
    if (route === currentRoute) {
      if (anchor) {
        var el = document.getElementById(anchor);
        if (el) {
          var top = el.getBoundingClientRect().top + window.pageYOffset - 90;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
      if (pushHash !== false) updateHash(route);
      return;
    }
    var current = document.getElementById('page-' + currentRoute);
    if (pushHash !== false) updateHash(route);
    if (current) {
      transitioning = true;
      current.style.transition = 'opacity 0.3s ' + 'cubic-bezier(0.16, 1, 0.3, 1)' + ', transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
      current.style.opacity = '0';
      current.style.transform = 'translateY(-16px)';
      setTimeout(function () {
        current.style.transition = '';
        current.style.opacity = '';
        current.style.transform = '';
        transitioning = false;
        showPage(route, anchor);
      }, 300);
    } else {
      showPage(route, anchor);
    }
  }

  routeLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var route = link.getAttribute('data-route');
      var anchor = link.getAttribute('data-anchor');
      closeMobileNav();
      navigate(route, anchor);
    });
  });

  window.addEventListener('hashchange', function () {
    var route = location.hash.replace('#', '') || 'home';
    if (route !== currentRoute) navigate(route, null, false);
  });

  /* ============ REVEAL ON SCROLL ============ */
  var observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }

  function observeReveals(scope) {
    var items = (scope || document).querySelectorAll('.reveal:not(.visible), .img-reveal:not(.visible)');
    items.forEach(function (item) {
      if (observer) { observer.observe(item); } else { item.classList.add('visible'); }
    });
  }

  /* Mandatory fallback so content is never hidden in iframe previews */
  setTimeout(function () {
    document.querySelectorAll('.page.active .reveal:not(.visible), .page.active .img-reveal:not(.visible), .instagram-section .img-reveal:not(.visible)').forEach(function (item) {
      item.classList.add('visible');
    });
  }, 3000);

  /* ============ MOBILE NAV ============ */
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  function closeMobileNav() {
    menuToggle.classList.remove('open');
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', function () {
    var isOpen = mobileNav.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  document.querySelectorAll('.m-sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sub = btn.closest('li').querySelector('.m-sub');
      var isOpen = sub.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.querySelector('.caret').style.transform = isOpen ? 'rotate(225deg)' : 'rotate(45deg)';
    });
  });

  /* ============ DESKTOP DROPDOWN KEYBOARD SUPPORT ============ */
  document.querySelectorAll('.has-drop').forEach(function (item) {
    var trigger = item.querySelector('.nav-link');
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        item.classList.add('drop-open');
        var first = item.querySelector('.dropdown a');
        if (first) first.focus();
      }
      if (e.key === 'Escape') item.classList.remove('drop-open');
    });
    item.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!item.contains(document.activeElement)) item.classList.remove('drop-open');
      }, 10);
    });
  });

  /* ============ INQUIRY FORM -> GOOGLE SHEETS ============ */
  /* Paste the Web app URL from Google Apps Script (see google-apps-script.gs) */
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyuuKWLvdsWYgxRkbdsFXti95xo2dph_-yTFXToPKdCyV0TZwx8YiMUt3GrKt6K65HS/exec';

  var form = document.getElementById('inquireForm');
  var note = document.getElementById('formNote');

  function showNote(text, isError) {
    note.textContent = text;
    note.classList.toggle('error', !!isError);
    note.classList.add('show');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (form.elements.website.value) return; /* spam trap */
    var btn = form.querySelector('button[type="submit"]');
    var label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t('msg.sending', 'Sending…');
    note.classList.remove('show');
    var data = new URLSearchParams(new FormData(form));
    data.delete('website');
    fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () {
        showNote(t('msg.ok', 'Thank you. Your inquiry has been received and I will reply within two working days.'), false);
        form.reset();
      })
      .catch(function () {
        showNote(t('msg.err', 'Your message could not be sent. Please try again or email ghuberova@gmail.com.'), true);
      })
      .then(function () { btn.disabled = false; btn.textContent = t('f.send', label); });
  });

  /* ============ PARALLAX ON PHOTOS ============ */
  var parallaxImgs = document.querySelectorAll('[data-parallax]');
  var ticking = false;
  function parallax() {
    parallaxImgs.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var progress = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.setProperty('--py', (progress * -40).toFixed(1) + 'px');
    });
    ticking = false;
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
  }

  /* ============ LANGUAGE SWITCH (EN default / SK) ============ */
  var SK = {
    'meta.title': 'HÜBEROVÁ – Dokumentárna a komerčná fotografka a filmárka',
    'meta.desc': 'Gitka Hüberová – dokumentárna a komerčná fotografka a filmárka. Portréty, produktová a firemná fotografia, hudobné videoklipy a dokumentárny film.',
    'aria.primary': 'Hlavná navigácia',
    'aria.mobile': 'Mobilná navigácia',
    'aria.menu': 'Otvoriť menu',
    'aria.lang': 'Jazyk',
    'nav.home': 'DOMOV', 'nav.about': 'O MNE', 'nav.portfolio': 'PORTFÓLIO', 'nav.services': 'SLUŽBY', 'nav.contact': 'KONTAKT',
    'm.home': 'Domov', 'm.about': 'O mne', 'm.portfolio': 'Portfólio', 'm.services': 'Služby', 'm.contact': 'Kontakt',
    'hero.lede': 'DOKUMENTÁRNA/KOMERČNÁ FOTOGRAFKA A FILMÁRKA',
    'quote': 'Inšpirovaná prírodou a jedinečnými príbehmi, ktoré v sebe nosí každý z nás a ktoré stoja za zachytenie.',
    'alt.interior': 'Detail interiéru',
    'alt.featured': 'Vybraná práca',
    'alt.atelier': 'Dielňa LUMEN // 80 s pracovnými stolmi a ručným náradím',
    'atelier.title': 'ZDOKUMENTUJME VÁŠ PRÍBEH',
    'cta.contact': 'Kontaktujte ma',
    'portfolio.title': 'Portfólio',
    'alt.portfolio': 'Portfólio',
    'services.title': 'Služby',

    'alt.c1': 'Portréty', 'c1.title': 'PORTRÉTY', 'c1.cat': 'Osobné a brandingové portréty', 'c1.price': 'Od 300&nbsp;&euro;',
    'c1.l1': 'Predprodukcia, inšpiračné fotografie', 'c1.l2': 'Fotenie na mieste až do 2 hodín', 'c1.l3': 'Vedenie pri pózovaní', 'c1.l4': '20 retušovaných fotografií', 'c1.l5': 'Online odovzdanie do 3 týždňov',

    'alt.c2': 'Produktová, komerčná a firemná fotografia', 'c2.title': 'PRODUKTOVÁ, KOMERČNÁ A FIREMNÁ FOTOGRAFIA', 'c2.cat': 'Produktová, komerčná a firemná fotografia', 'c2.price': 'Od 420&nbsp;&euro;',
    'c2.l1': 'Predprodukcia, koncept a zoznam záberov', 'c2.l2': 'Polodenné alebo celodenné fotenie', 'c2.l3': 'Retušované fotografie pre web a tlač', 'c2.l4': 'Licencia na komerčné použitie',

    'alt.c3': 'Dokumentárna fotografia', 'c3.title': 'DOKUMENTÁRNA FOTOGRAFIA', 'c3.cat': 'Skutoční ľudia, skutočné okamihy', 'c3.price': 'Od 700&nbsp;&euro;',
    'c3.l1': 'Predprodukcia, koncept a inšpiračné fotografie', 'c3.l2': 'Dokumentovanie až do 4 hodín', 'c3.l3': '40+ upravených fotografií', 'c3.l4': 'Online galéria a súbory pripravené na tlač', 'c3.l5': 'Online odovzdanie do 5 týždňov',

    'alt.c4': 'Hudobné videoklipy', 'c4.title': 'HUDOBNÉ VIDEOKLIPY', 'c4.cat': 'Od konceptu po finálny strih', 'c4.price': 'Od 1000&nbsp;&euro;',
    'c4.l1': 'Predprodukcia, koncept a treatment', 'c4.l2': 'Polodenné alebo celodenné natáčanie', 'c4.l3': 'Strih a farebné korekcie', 'c4.l4': 'Odovzdanie pre web a sociálne siete',

    'alt.c5': 'Značkový a komerčný film', 'c5.title': 'ZNAČKOVÝ A KOMERČNÝ FILM', 'c5.cat': 'Pohyblivý obraz pre váš príbeh', 'c5.price': 'Od 1500&nbsp;&euro;',
    'c5.l1': 'Scenár a storyboard', 'c5.l2': 'Natáčanie a záznam zvuku', 'c5.l3': 'Strih, farebné korekcie a hudba', 'c5.l4': 'Krátke strihy pre sociálne siete', 'c5.l5': 'Viacdňové natáčanie', 'c5.l6': 'Odovzdanie pre web a streamovacie platformy', 'c5.l7': 'Dĺžka do 5 minút',

    'alt.c6': 'Dokumentárny film', 'c6.title': 'DOKUMENTÁRNY FILM', 'c6.cat': 'Ľudské príbehy na plátne', 'c6.price': 'Od 3700&nbsp;&euro;',
    'c6.l1': 'Rešerš a vývoj', 'c6.l2': 'Viacdňové natáčanie na mieste', 'c6.l3': 'Strih, farebné korekcie a hudba', 'c6.l4': 'Verzie pripravené pre festivaly, streamovacie platformy a sociálne siete', 'c6.l5': 'Dĺžka do 20 minút',

    'alt.work': 'Gitka Hüberová pri práci',
    'wf.title': 'Príbehy, ktoré stoja za uchovanie.',
    'wf.copy': 'Úprimné fotografie a filmy, tvarované podľa ľudí a miest, ku ktorým patria.',

    'alt.about': 'O mne',
    'about.eyebrow': 'O mne',
    'about.title': 'AHOJ! SOM GITKA\n            Poďme sa spoznať',
    'about.p1': 'Filmárstvo a fotografovanie sú jej vášňou už viac ako 7 rokov. Vyštudovala dokumentárnu tvorbu na Akadémii umení v Banskej Bystrici na Slovensku, študovala filmovú a televíznu réžiu na Univerzite umení v Belehrade v Srbsku a absolvovala stáž vo filmárstve v Lisabone v Portugalsku.',
    'about.p2': 'Bola súčasťou mnohých projektov, od portrétnej fotografie, hudobných videoklipov a dokumentárnych filmov až po komerčnú tvorbu a televízne relácie. Margita získala filmové ocenenia za dokumentárny film The Blockade (2025), krátky hraný film Green Lies (2025) a za fotografiu.',
    'about.p3': 'Jej filmy sa premietali na mnohých európskych festivaloch a fotografických výstavách, ako sú Slovak Press Photo 2026 a Duemila30 v Miláne v Taliansku. Najviac ju napĺňajú ľudské príbehy v spojení s prírodou, vo fotografii aj vo filmárstve.',

    'contact.title': 'Kontakt',
    'contact.lede': 'Povedzte mi o svojom projekte a o príbehu, ktorý chcete rozprávať. Odpoviem osobne do dvoch pracovných dní.',
    'contact.address': 'Adresa',
    'contact.addr': 'Jilemnického 670<br>Sučany 038 52, Slovensko',
    'contact.contact': 'Kontakt',
    'f.name': 'Celé meno',
    'f.email': 'E-mail',
    'f.interest': 'Záujem',
    'opt.1': 'Portréty',
    'opt.2': 'Produktová, komerčná a firemná fotografia',
    'opt.3': 'Dokumentárna fotografia',
    'opt.4': 'Hudobné videoklipy',
    'opt.5': 'Značkový a komerčný film',
    'opt.6': 'Dokumentárny film',
    'opt.7': 'Niečo iné',
    'f.message': 'O vašom projekte',
    'f.ph': 'Čo máte na mysli, kde a kedy, a čokoľvek iné, čo by som mala vedieť.',
    'f.send': 'Odoslať dopyt',
    'msg.sending': 'Odosielam…',
    'msg.ok': 'Ďakujem. Váš dopyt bol prijatý a odpoviem do dvoch pracovných dní.',
    'msg.err': 'Vašu správu sa nepodarilo odoslať. Skúste to prosím znova alebo napíšte na ghuberova@gmail.com.',

    'alt.igprofile': 'Profil na Instagrame',
    'alt.igpost': 'Príspevok na Instagrame',
    'ig.followers': '716 sledujúcich',
    'ig.follow': 'Sledovať',

    'foot.rights': 'Všetky práva vyhradené.',
    'foot.made': 'Dizajn a realizácia:'
  };

  var I18N_ATTRS = ['alt', 'placeholder', 'aria-label'];
  var metaDesc = document.querySelector('meta[name="description"]');
  var EN_TITLE = document.title;
  var EN_DESC = metaDesc ? metaDesc.getAttribute('content') : '';
  var currentLang = 'en';

  /* remember the original English text of every translatable element */
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.__en = el.innerHTML;
  });
  I18N_ATTRS.forEach(function (attr) {
    document.querySelectorAll('[data-i18n-' + attr + ']').forEach(function (el) {
      el['__en_' + attr] = el.getAttribute(attr);
    });
  });

  function t(key, enText) {
    return (currentLang === 'sk' && SK[key] !== undefined) ? SK[key] : enText;
  }

  function setLang(lang) {
    currentLang = (lang === 'sk') ? 'sk' : 'en';
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      el.innerHTML = (currentLang === 'sk' && SK[key] !== undefined) ? SK[key] : el.__en;
    });
    I18N_ATTRS.forEach(function (attr) {
      document.querySelectorAll('[data-i18n-' + attr + ']').forEach(function (el) {
        var key = el.getAttribute('data-i18n-' + attr);
        el.setAttribute(attr, (currentLang === 'sk' && SK[key] !== undefined) ? SK[key] : el['__en_' + attr]);
      });
    });

    document.title = t('meta.title', EN_TITLE);
    if (metaDesc) metaDesc.setAttribute('content', t('meta.desc', EN_DESC));

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      var on = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    /* the year lives inside the translated footer line */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    try { localStorage.setItem('huberova-lang', currentLang); } catch (err) { /* storage unavailable */ }
  }

  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-lang')); });
  });

  /* ============ INIT ============ */
  document.getElementById('year').textContent = new Date().getFullYear();
  var initial = location.hash.replace('#', '');
  if (validRoutes.indexOf(initial) === -1) initial = 'home';
  showPage(initial, null);

  var savedLang = 'en';
  try { savedLang = localStorage.getItem('huberova-lang') || 'en'; } catch (err) { /* storage unavailable */ }
  if (savedLang === 'sk') setLang('sk');
})();
