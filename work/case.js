/* ==========================================================================
   Hasan Abbas - Case Study Interactive Monograph Engine
   Works cleanly on file:// and http://, desktop, tablet, and mobile.
   Features:
   - Top hairline reading progress bar
   - Adaptive light/dark frosted floating nav + active chapter spy
   - Scroll-triggered staggered reveals & metric count-up
   - Sequential illuminated process timeline on scroll
   - Interactive full-screen cinema image lightbox
   - Animated Before/After comparison bars (UK Research Agent)
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  // Trigger hero blur-to-sharp reveal immediately on paint
  requestAnimationFrame(() => {
    document.body.classList.add('cs-ready');
  });

  // 1. Reading Progress Bar & Adaptive Light/Dark Floating Nav
  const progressBar = document.getElementById('csProgressBar');
  const nav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-pill a[data-section]'));
  const themedSections = Array.from(document.querySelectorAll('[data-nav-theme]'));
  const heroMedia = document.getElementById('csHeroStage');

  // Mobile nav drawer support on case study pages
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (toggle && drawer) {
    const closeDrawer = () => {
      toggle.setAttribute('aria-expanded', 'false');
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) closeDrawer();
      else {
        toggle.setAttribute('aria-expanded', 'true');
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
  }

  function updateScrollHUD() {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = clamp(scrollTop / maxScroll, 0, 1);

    if (progressBar) {
      progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
    }

    // Subtle parallax lift on hero showcase media
    if (heroMedia && !prefersReduced && window.innerWidth > 900 && scrollTop < window.innerHeight * 1.4) {
      heroMedia.style.transform = `translate3d(0, ${(scrollTop * -0.055).toFixed(1)}px, 0)`;
    }

    // Adaptive light/dark floating nav & chapter spy
    const probeY = 76;
    let theme = 'dark';
    let activeId = 'overview';
    for (const sec of themedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        theme = sec.dataset.navTheme || 'light';
        if (sec.id) activeId = sec.id;
      }
    }
    if (nav) nav.setAttribute('data-theme', theme);
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.section === activeId));
  }

  window.addEventListener('scroll', updateScrollHUD, { passive: true });
  window.addEventListener('resize', updateScrollHUD, { passive: true });
  updateScrollHUD();

  // 2. Scroll-Triggered Staggered Reveal Observer
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // 3. Process / Workflow Interactive Step Illumination
  const processCards = Array.from(document.querySelectorAll('.cs-step-card'));
  const processBeam = document.getElementById('csProcessBeam');
  const processCounter = document.getElementById('csProcessCounter');

  if (processCards.length > 0) {
    let activeStep = 0;

    function highlightStep(idx) {
      activeStep = clamp(idx, 0, processCards.length - 1);
      processCards.forEach((card, i) => {
        card.classList.toggle('is-active', i === activeStep);
        card.classList.toggle('is-passed', i <= activeStep);
      });
      if (processBeam) {
        const ratio = processCards.length > 1 ? (activeStep + 1) / processCards.length : 1;
        processBeam.style.transform = `scaleX(${ratio.toFixed(3)})`;
      }
      if (processCounter) {
        processCounter.textContent = `STEP 0${activeStep + 1} / 0${processCards.length}`;
      }
    }

    processCards.forEach((card, i) => {
      card.addEventListener('mouseenter', () => highlightStep(i));
      card.addEventListener('focus', () => highlightStep(i));
      card.addEventListener('click', () => highlightStep(i));
    });

    // Sync gently with scroll position across the process section
    const processSec = document.querySelector('.cs-process');
    if (processSec && !prefersReduced) {
      window.addEventListener('scroll', () => {
        const rect = processSec.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.top < vh * 0.72 && rect.bottom > vh * 0.28) {
          const p = clamp((vh * 0.65 - rect.top) / Math.max(1, rect.height * 0.78), 0, 1);
          highlightStep(Math.round(p * (processCards.length - 1)));
        }
      }, { passive: true });
    }

    highlightStep(0);
  }

  // 4. Interactive Cinema Image Lightbox (Zoom any product screenshot cleanly)
  const zoomTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  if (zoomTriggers.length > 0) {
    const modal = document.createElement('div');
    modal.className = 'cs-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Expanded image preview');
    modal.innerHTML = `
      <button class="cs-lb-close" type="button" aria-label="Close preview">ESC · CLOSE ×</button>
      <figure class="cs-lb-figure">
        <img class="cs-lb-img" alt="">
        <figcaption class="cs-lb-cap"></figcaption>
      </figure>
    `;
    document.body.appendChild(modal);

    const lbImg = modal.querySelector('.cs-lb-img');
    const lbCap = modal.querySelector('.cs-lb-cap');
    const lbClose = modal.querySelector('.cs-lb-close');

    const closeModal = () => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    zoomTriggers.forEach((fig) => {
      const img = fig.querySelector('img');
      if (!img) return;
      fig.style.cursor = 'zoom-in';
      fig.addEventListener('click', () => {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        const cap = fig.querySelector('figcaption');
        lbCap.textContent = cap ? cap.textContent : img.alt;
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  // 5. UK Research Agent: which agent went wrong, and the hours of the week
  const press = (group, btn) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

  const pieces = document.getElementById('splitPieces');
  if (pieces) {
    const answer = document.getElementById('splitAnswer');
    pieces.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      press(pieces, btn);
      answer.textContent = `Fix the ${btn.lastChild.textContent} agent. Leave the other five alone.`;
    }));
  }

  const weekPick = document.getElementById('weekPick');
  if (weekPick) {
    const cells = Array.from(document.querySelectorAll('#weekCal i'));
    const read = document.getElementById('weekRead');
    const lines = {
      40: ['About 40 hours', 'The whole week, for one round of research.'],
      4.5: ['About 4.5 hours', 'Done before Monday is over.'],
      7: ['About 7 hours', 'Still done before Monday is over.']
    };
    const show = (hours) => {
      cells.forEach((cell, i) => cell.style.setProperty('--fill', clamp(hours - i, 0, 1)));
      read.querySelector('b').textContent = lines[hours][0];
      read.querySelector('span').textContent = lines[hours][1];
    };
    weekPick.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      press(weekPick, btn);
      show(Number(btn.dataset.hours));
    }));
    show(4.5);
  }
})();
