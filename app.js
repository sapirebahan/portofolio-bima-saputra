/* =====================================================================
   INTERACTIVE PORTFOLIO LOGIC — BIMA SAPUTRA
===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Scroll progress bar & sticky navbar state
  const progressBar = document.getElementById('scrollProgress');
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (navbar) navbar.classList.toggle('scrolled', scrollTop > 36);

    // Highlight active section in navbar
    let activeIdx = -1;
    sections.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 160) activeIdx = idx;
    });
    navLinks.forEach((a, idx) => a.classList.toggle('active', idx === activeIdx));
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // 2. Mobile drawer toggle
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileDrawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Reveal-on-scroll animation (with safe fallback so nothing ever stays hidden)
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01 });
    reveals.forEach(el => io.observe(el));
    // Ensure fast anchor jumps or tall viewports always reveal everything cleanly
    const sweepReveal = () => {
      reveals.forEach(el => {
        if (el.getBoundingClientRect().top <= window.innerHeight + 120) {
          el.classList.add('is-visible');
        }
      });
    };
    window.addEventListener('scroll', sweepReveal, { passive: true });
    setTimeout(() => reveals.forEach(el => el.classList.add('is-visible')), 700);
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // 4. Hero subtle mouse parallax on floating chips (desktop only)
  const hero = document.getElementById('hero');
  const chips = document.querySelectorAll('.hero .float-chip');
  if (hero && chips.length && window.matchMedia('(min-width: 921px) and (pointer: fine)').matches) {
    hero.addEventListener('mousemove', e => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      chips.forEach((chip, i) => {
        const factor = (i + 1) * 7;
        chip.style.transform = `translate(${nx * factor}px, ${ny * factor}px)`;
      });
    });
    hero.addEventListener('mouseleave', () => {
      chips.forEach(chip => { chip.style.transform = ''; });
    });
  }

  // 5. Experience tabs (single vs "Lihat Semua")
  const expTabs = document.querySelectorAll('[data-exp-tab]');
  const expPanels = document.querySelectorAll('[data-exp-panel]');
  expTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.expTab;
      expTabs.forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      expPanels.forEach(panel => {
        const show = target === 'all' || panel.dataset.expPanel === target;
        panel.classList.toggle('is-shown', show);
      });
    });
  });

  // 6. Interactive SEO Funnel state toggle (Kondisi Awal vs Proyeksi Optimasi)
  const seoData = {
    before: [
      { lbl: 'Traffic CTR', val: '2,0%', sub: '2.000 visitors/bln', cls: '' },
      { lbl: 'LP Bottleneck', val: '5,0%', sub: '95% drop-off (1.900 pergi)', cls: 'warn' },
      { lbl: 'Free-to-Paid', val: '10,0%', sub: '10 paid users/bln', cls: '' },
      { lbl: 'Batas CAC', val: 'Rp 50 rb', sub: 'Target efisiensi', cls: '' },
    ],
    after: [
      { lbl: 'Traffic CTR', val: '2% → 3%', sub: '3.000 visitors/bln', cls: 'good' },
      { lbl: 'LP Conversion', val: '5% → 8%', sub: '240 leads/bln', cls: 'good' },
      { lbl: 'Free-to-Paid', val: '10% → 15%', sub: '36 paid users/bln', cls: 'good' },
      { lbl: 'Sim. CAC', val: 'Rp 33,3 rb', sub: '< batas Rp 50 rb', cls: 'good' },
    ],
  };

  const seoBtns = document.querySelectorAll('[data-seo-mode]');
  const funnelGrid = document.getElementById('seoFunnelGrid');
  seoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.seoMode;
      seoBtns.forEach(b => b.classList.toggle('active', b === btn));
      if (funnelGrid && seoData[mode]) {
        funnelGrid.innerHTML = seoData[mode].map(s => `
          <div class="funnel-step ${s.cls}">
            <div class="funnel-lbl">${s.lbl}</div>
            <div class="funnel-val">${s.val}</div>
            <div class="funnel-sub">${s.sub}</div>
          </div>
        `).join('');
      }
    });
  });

  // 7. Skills pillar filter
  const skillBtns = document.querySelectorAll('[data-skill-filter]');
  const pillarCards = document.querySelectorAll('[data-pillar]');
  skillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.skillFilter;
      skillBtns.forEach(b => b.classList.toggle('active', b === btn));
      pillarCards.forEach(card => {
        const dim = filter !== 'all' && card.dataset.pillar !== filter;
        card.classList.toggle('dimmed', dim);
      });
    });
  });

  // 8. Image Lightbox Modal
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCaption');

  document.querySelectorAll('[data-lightbox]').forEach(btn => {
    btn.addEventListener('click', () => {
      const img = btn.querySelector('img');
      if (!img || !lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
      if (lightboxCap) lightboxCap.textContent = btn.dataset.caption || img.alt || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  // 9. Live Interactive Sales Dashboard Modal
  const dashModal = document.getElementById('dashboardModal');
  const dashFrame = document.getElementById('dashboardIframe');
  const openDashBtn = document.getElementById('openDashboardBtn');
  if (openDashBtn && dashModal && dashFrame) {
    openDashBtn.addEventListener('click', () => {
      if (!dashFrame.src || dashFrame.src === 'about:blank') {
        dashFrame.src = 'dashboard-sales.html';
      }
      dashModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  // Close modals (button, backdrop click, Escape key)
  function closeAllModals() {
    document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });
  document.querySelectorAll('.modal').forEach(m => {
    m.addEventListener('click', e => {
      if (e.target === m) closeAllModals();
    });
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllModals();
  });

  // 10. One-click Copy Contact + Toast notification
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Disalin: ${value}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(`Disalin: ${value}`);
      }
    });
  });

  // 11. Subtle hero counter animation on load
  document.querySelectorAll('[data-count-to]').forEach(el => {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const useDot = el.dataset.sep === 'dot';
    const dur = 550;
    const start = performance.now();

    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      let val = (target * eased).toFixed(decimals);
      if (useDot) {
        val = val.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      }
      el.textContent = val + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
});
