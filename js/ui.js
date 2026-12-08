// Genel arayüz: footer yılı, menü, akordeonlar, sekmeler, görünme animasyonu
(function () {
  // Footer yılı
  document.getElementById('footer-year').textContent = new Date().getFullYear();

  // Nav scroll
  const nav = document.getElementById('main-nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Mobil menü
  const burger = document.getElementById('hamburger');
  const mob = document.getElementById('mobile-menu');

  function setMenu(open) {
    burger.classList.toggle('open', open);
    mob.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => setMenu(!mob.classList.contains('open')));
  mob.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mob.classList.contains('open')) {
      setMenu(false);
      burger.focus();
    }
  });

  // SSS akordeon: aynı anda tek soru açık
  const sssButtons = document.querySelectorAll('.sss-header');
  sssButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.sss-item');
      const wasOpen = item.classList.contains('open');
      sssButtons.forEach(b => {
        b.closest('.sss-item').classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Sekmeler (Çalışma Alanları ve Keşfet). Ok tuşları, Home ve End ile de gezilebilir.
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];

    function activate(tab, moveFocus) {
      tabs.forEach(t => {
        const selected = t === tab;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('active', selected);
      });
      if (moveFocus) tab.focus();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        activate(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
  });

  // Görünme animasyonu
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();
