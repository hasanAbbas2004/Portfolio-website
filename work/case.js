/* ==========================================================================
   Hasan Abbas - Case Study Interactive Monograph Engine
   Works cleanly on file:// and http://, desktop, tablet, and mobile.
   Features:
   - Top hairline reading progress bar & adaptive light/dark floating nav
   - Scroll-triggered staggered reveals & illuminated process steps
   - Interactive full-screen cinema image lightbox
   - Smooth 60fps rAF-damped Messy Desk -> Cortexa Window merge choreography
   - Interactive UK Research Agent 6-agent picker & 40-hour calendar
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a), 0, 1);
  const ss = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const eio = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const eo = (t) => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };

  requestAnimationFrame(() => {
    document.body.classList.add('cs-ready');
  });

  // 1. Reading Progress Bar & Adaptive Light/Dark Floating Nav
  const progressBar = document.getElementById('csProgressBar');
  const nav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-pill a[data-section]'));
  const themedSections = Array.from(document.querySelectorAll('[data-nav-theme]'));
  const heroMedia = document.getElementById('csHeroStage');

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

    if (heroMedia && !prefersReduced && window.innerWidth > 900 && scrollTop < window.innerHeight * 1.4) {
      heroMedia.style.transform = `translate3d(0, ${(scrollTop * -0.055).toFixed(1)}px, 0)`;
    }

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

  // 4. Interactive Cinema Image Lightbox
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

  // 5. Cortexa Messy Desk -> One Desk Smooth Damped 60fps Scroll Choreography
  function initCortexaMerge() {
    const merge = document.querySelector('.merge');
    if (!merge || prefersReduced) return;

    const stageEl = merge.querySelector('.stage');
    const beforeEl = merge.querySelector('.say.before');
    const afterEl = merge.querySelector('.say.after');
    const deskEl = merge.querySelector('.desk');
    const wiresEl = merge.querySelector('.wires');
    const wirePaths = Array.from(merge.querySelectorAll('.wires path'));
    const things = Array.from(merge.querySelectorAll('.thing'));
    const winEl = merge.querySelector('.window');
    if (!beforeEl || !afterEl || !winEl || !deskEl || things.length === 0) return;

    // Activate JS-driven smooth pinned mode + subtle scroll cue
    merge.classList.add('is-js-merge');
    const cue = document.createElement('div');
    cue.className = 'merge-cue';
    cue.textContent = '↓ SCROLL TO BRING IT ONTO ONE DESK';
    if (stageEl) stageEl.appendChild(cue);

    // Measure SVG wire lengths for smooth stroke retract dissolve
    const pathLens = wirePaths.map((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 260;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = '0';
      return len;
    });

    // Parse resting desktop/mobile percentages so we animate PURE GPU translate3d (zero layout thrash!)
    const cardData = things.map((el, i) => {
      const cs = el.style;
      const x = parseFloat(cs.getPropertyValue('--x')) || 50;
      const y = parseFloat(cs.getPropertyValue('--y')) || 50;
      const mx = parseFloat(cs.getPropertyValue('--mx')) || 50;
      const my = parseFloat(cs.getPropertyValue('--my')) || 50;
      const r = parseFloat(cs.getPropertyValue('--r')) || 0;
      // Outer cards begin dissolving slightly earlier so inner cards never pile up clumsily on top of them
      const distFromCenter = Math.hypot(x - 50, y - 50) / 50;
      return { el, x, y, mx, my, r, stagger: clamp(1 - distFromCenter, 0, 1) * 0.08 + (i % 3) * 0.025 };
    });

    let smoothP = 0;

    function tick() {
      const rect = merge.getBoundingClientRect();
      const scrollable = Math.max(1, merge.offsetHeight - window.innerHeight);

      if (rect.bottom > -240 && rect.top < window.innerHeight + 240) {
        const rawP = clamp(-rect.top / scrollable, 0, 1);
        // Ultra-smooth damped inertia removes stepped wheel jitter completely
        smoothP = lerp(smoothP, rawP, 0.075);

        const mobile = window.innerWidth <= 860;
        const dw = deskEl.clientWidth || 1000;
        const dh = deskEl.clientHeight || 480;

        // Scroll cue softly disappears once scrolling starts
        cue.style.opacity = (1 - ss(seg(smoothP, 0.04, 0.16))).toFixed(3);

        // Beat 1 (0.00 - 0.15): Calm reading hold on the messy desk
        // Beat 2 (0.12 - 0.34): Tangled SVG wires retract smoothly and fade away
        const wireOut = ss(seg(smoothP, 0.12, 0.34));
        if (wiresEl) wiresEl.style.opacity = (1 - wireOut).toFixed(3);
        wirePaths.forEach((p, idx) => {
          p.style.strokeDashoffset = (pathLens[idx] * wireOut).toFixed(1);
        });

        // Beat 3 (0.18 - 0.56): Magnetic inward pull + graceful dissolve BEFORE any text pileup!
        cardData.forEach((c) => {
          const tMove = eio(seg(smoothP, 0.17 + c.stagger, 0.54 + c.stagger));
          // Fade completes cleanly as cards reach halfway to center — zero overlapping card soup!
          const fade = 1 - ss(seg(smoothP, 0.28 + c.stagger * 0.9, 0.50 + c.stagger * 0.9));
          const bx = mobile ? c.mx : c.x;
          const by = mobile ? c.my : c.y;
          // Move 62% of the way toward center in px via pure GPU translate3d
          const dxPx = ((50 - bx) / 100) * dw * 0.62 * tMove;
          const dyPx = ((50 - by) / 100) * dh * 0.62 * tMove;
          const curR = lerp(c.r, 0, tMove);
          const curSc = lerp(1.0, 0.72, tMove);

          c.el.style.transform = `translate3d(calc(-50% + ${dxPx.toFixed(1)}px), calc(-50% + ${dyPx.toFixed(1)}px), 0) rotate(${curR.toFixed(2)}deg) scale(${curSc.toFixed(3)})`;
          c.el.style.opacity = fade.toFixed(3);
          c.el.style.pointerEvents = fade > 0.35 ? 'auto' : 'none';
        });

        // Beat 4 (0.38 - 0.64): Silky editorial copy cross-glide
        const beforeOut = ss(seg(smoothP, 0.36, 0.50));
        beforeEl.style.opacity = (1 - beforeOut).toFixed(3);
        beforeEl.style.transform = `translate3d(0, ${(-beforeOut * 16).toFixed(1)}px, 0)`;
        beforeEl.style.pointerEvents = beforeOut < 0.5 ? 'auto' : 'none';

        const afterIn = eo(seg(smoothP, 0.48, 0.66));
        afterEl.style.opacity = afterIn.toFixed(3);
        afterEl.style.transform = `translate3d(0, ${((1 - afterIn) * 16).toFixed(1)}px, 0)`;
        afterEl.style.pointerEvents = afterIn > 0.5 ? 'auto' : 'none';

        // Beat 5 (0.42 - 0.78): Unified Cortexa window blooms smoothly out of the receding cards, then holds 0.78 - 1.00!
        const winIn = eo(seg(smoothP, 0.42, 0.78));
        const winAlpha = ss(seg(smoothP, 0.42, 0.64));
        const winScale = lerp(0.90, 1.0, winIn);
        const winY = lerp(22, 0, winIn);
        winEl.style.opacity = winAlpha.toFixed(3);
        winEl.style.transform = `translate3d(0, ${winY.toFixed(1)}px, 0) scale(${winScale.toFixed(4)})`;
        winEl.style.pointerEvents = winAlpha > 0.4 ? 'auto' : 'none';
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
  initCortexaMerge();

  // 6. UK Research Agent: which agent went wrong, and the hours of the week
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
