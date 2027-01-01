/* ==========================================================================
   Hasan Abbas — Interactive Motion Engine (NEWWW)
   Zero external dependencies. Preloader, PM counter, adaptive nav,
   scroll-locked 1-by-1 3D Drum for Case Studies (#work) and Projects (#projects),
   real-world case popovers, and clipboard copy. (Isometric #month runs in iso-month.js)
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 900;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ------------------------------------------------------------------------
     0. Organic Wavy Ring Preloader & Hero Entrance
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('preloader');
    const pathEl = document.getElementById('preloader-path');
    const orbEl = document.getElementById('preloader-orb');

    const skipIntro = prefersReduced || (window.location.hash && window.location.hash !== '#home');
    if (!preloader || skipIntro) {
      if (preloader) preloader.remove();
      document.body.classList.remove('is-loading');
      document.body.classList.add('is-ready');
      return;
    }

    const cx = 160, cy = 160, baseR = 114, samples = 220;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const theta = (i / samples) * Math.PI * 2 - Math.PI / 2;
      const wave = 8.2 * Math.sin(7 * theta + 0.4) + 3.4 * Math.cos(11 * theta - 0.8);
      const r = baseR + wave;
      pts.push([cx + r * Math.cos(theta), cy + r * Math.sin(theta)]);
    }
    const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + ' Z';
    pathEl.setAttribute('d', d);

    const totalLen = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${totalLen}`;
    pathEl.style.strokeDashoffset = `${totalLen}`;

    const duration = 1120;
    const start = performance.now();

    function step(now) {
      const raw = clamp((now - start) / duration, 0, 1);
      const eased = raw < 0.5
        ? 4 * raw * raw * raw
        : 1 - Math.pow(-2 * raw + 2, 3) / 2;

      pathEl.style.strokeDashoffset = `${totalLen * (1 - eased)}`;
      const pt = pathEl.getPointAtLength(totalLen * eased);
      orbEl.setAttribute('cx', pt.x.toFixed(2));
      orbEl.setAttribute('cy', pt.y.toFixed(2));

      if (raw < 1) {
        requestAnimationFrame(step);
      } else {
        preloader.classList.add('is-exit');
        document.body.classList.remove('is-loading');
        requestAnimationFrame(() => document.body.classList.add('is-ready'));
        setTimeout(() => {
          preloader.classList.add('is-done');
          setTimeout(() => preloader.remove(), 700);
        }, 160);
      }
    }
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     1. Adaptive Navigation Theme, Active Section Spy & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNav() {
    const nav = document.getElementById('siteNav');
    const links = Array.from(document.querySelectorAll('.nav-pill a'));
    const themedSections = Array.from(document.querySelectorAll('[data-nav-theme]'));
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

    function updateNavState() {
      const probeY = 76;
      let activeTheme = 'light';
      let activeId = 'home';

      for (const sec of themedSections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          activeTheme = sec.dataset.navTheme || 'light';
          activeId = sec.dataset.navId || sec.id || activeId;
        }
      }
      if (nav) nav.setAttribute('data-theme', activeTheme);
      links.forEach(a => {
        a.classList.toggle('is-active', a.dataset.section === activeId);
      });
    }

    window.addEventListener('scroll', updateNavState, { passive: true });
    window.addEventListener('resize', updateNavState, { passive: true });
    updateNavState();
  }

  /* ------------------------------------------------------------------------
     2. Subtle Hero Depth Parallax & PM Time Counter
     ------------------------------------------------------------------------ */
  function initHeroParallax() {
    if (prefersReduced) return;
    const hero = document.getElementById('home');
    const portrait = document.getElementById('heroPortrait');
    const type = document.getElementById('heroType');
    if (!hero || !portrait || !type) return;

    let mouseX = 0, mouseY = 0, curX = 0, curY = 0;

    window.addEventListener('pointermove', (e) => {
      if (isMobile()) return;
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    function tick() {
      if (!isMobile() && document.body.classList.contains('is-ready')) {
        const rect = hero.getBoundingClientRect();
        if (rect.bottom > 0) {
          curX = lerp(curX, mouseX, 0.06);
          curY = lerp(curY, mouseY, 0.06);
          const scrollRatio = clamp(-rect.top / window.innerHeight, 0, 1);
          portrait.style.transform = `translate3d(${(curX * -8).toFixed(2)}px, ${(curY * -4 + scrollRatio * 26).toFixed(2)}px, 0)`;
          type.style.transform = `translate3d(${(curX * 10).toFixed(2)}px, ${(scrollRatio * -36).toFixed(2)}px, 0)`;
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initPmCount() {
    const el = document.getElementById('pmCount');
    if (!el) return;
    const [y, m, d] = el.dataset.since.split('-').map(Number);
    const unit = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const update = () => {
      const now = new Date();
      let months = (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m;
      if (now.getDate() < d) months--;
      const from = new Date(y, m - 1 + months, d);
      const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - from) / 864e5);
      el.textContent = `${unit(Math.floor(months / 12), 'year')}, ${unit(months % 12, 'month')}, ${unit(days, 'day')} and counting`;
    };
    update();
    setInterval(update, 60000);
  }

  /* ------------------------------------------------------------------------
     3. Reusable Scroll-Locked 1-by-1 3D Drum Engine (Case Studies & Projects)
     ------------------------------------------------------------------------ */
  function createScrollDrum(opts) {
    const track = document.getElementById(opts.trackId);
    const center = document.getElementById(opts.centerId);
    const leftPanel = document.getElementById(opts.leftId);
    const emblem = opts.emblemId ? document.getElementById(opts.emblemId) : null;
    const tagEl = document.getElementById(opts.tagId);
    const titleEl = document.getElementById(opts.titleId);
    const descEl = document.getElementById(opts.descId);
    const callEl = document.getElementById(opts.callId);
    const linkEl = document.getElementById(opts.linkId);
    const cueEl = document.getElementById(opts.cueId);
    const prevBtn = document.getElementById(opts.prevId);
    const nextBtn = document.getElementById(opts.nextId);
    const cards = Array.from(track ? track.querySelectorAll('.drum-card') : []);
    const idxBtns = Array.from(track ? track.querySelectorAll('.drum-idx-btn') : []);

    if (!track || cards.length === 0) return;

    const items = opts.items;
    const count = items.length;
    const hasOrbitIntro = Boolean(emblem);
    let smoothScrollP = 0;
    let manualIdx = 0;
    let currentDrumIdx = 0;
    let lastShownIdx = -1;
    let dragging = false;
    let moved = false;

    function syncActiveText(idx) {
      const i = clamp(idx, 0, count - 1);
      if (i === lastShownIdx) return;
      lastShownIdx = i;
      const item = items[i];
      if (tagEl) tagEl.textContent = item.tag;
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
      if (callEl) callEl.innerHTML = item.call;
      if (linkEl) {
        if (item.href) {
          linkEl.href = item.href;
          linkEl.textContent = item.cta || 'Read the case study →';
          linkEl.hidden = false;
        } else {
          linkEl.hidden = true;
        }
      }
      idxBtns.forEach((btn, bi) => btn.classList.toggle('is-active', bi === i));
    }

    function jumpTo(idx) {
      manualIdx = clamp(idx, 0, count - 1);
      if (!isMobile()) {
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top + window.scrollY;
        const startP = hasOrbitIntro ? 0.34 : 0.04;
        const endP = 0.96;
        const p = count > 1 ? lerp(startP, endP, manualIdx / (count - 1)) : 0.5;
        window.scrollTo({ top: top + p * scrollable, behavior: 'smooth' });
      }
    }

    idxBtns.forEach((btn) => btn.addEventListener('click', () => jumpTo(Number(btn.dataset.idx))));
    if (prevBtn) prevBtn.addEventListener('click', () => jumpTo(lastShownIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => jumpTo(lastShownIdx + 1));

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        if (moved) return; // the end of a drag, not a click
        const idx = Number(card.dataset.idx);
        const activeReady = isMobile() || !hasOrbitIntro || smoothScrollP > 0.25;
        if (idx === lastShownIdx && activeReady && items[idx].href) {
          window.location.href = items[idx].href;
        } else {
          jumpTo(idx);
        }
      });
    });

    // Swipe sideways on a phone, drag up or down with a mouse
    let dragStartX = 0;
    let dragStartY = 0;
    let dragBaseIdx = 0;
    if (center) {
      center.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragBaseIdx = isMobile() ? manualIdx : currentDrumIdx;
      });
      center.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (!moved) {
          if (Math.hypot(dx, dy) < 6) return;
          moved = true;
          center.setPointerCapture(e.pointerId); // only once it is a drag, or cards never get their click
        }
        if (isMobile()) {
          manualIdx = clamp(dragBaseIdx - dx / 110, 0, count - 1);
        } else {
          window.scrollBy(0, -dy * 0.25);
          dragStartY = e.clientY;
        }
      });
      const stopDrag = () => {
        if (!dragging) return;
        dragging = false;
        if (isMobile()) manualIdx = Math.round(manualIdx);
      };
      center.addEventListener('pointerup', stopDrag);
      center.addEventListener('pointercancel', stopDrag);
    }

    syncActiveText(0);

    const ringOffsets = [
      { ang: -Math.PI * 0.75, tilt: -7 },
      { ang: -Math.PI * 0.25, tilt:  7 },
      { ang:  Math.PI * 0.25, tilt: -7 },
      { ang:  Math.PI * 0.75, tilt:  7 }
    ];

    function render() {
      const rect = track.getBoundingClientRect();
      if (rect.bottom > -250 && rect.top < window.innerHeight + 250) {
        const mobile = isMobile();
        let morphT = 1;
        let drumIdx = manualIdx;
        let ringSpin = 0;

        if (!mobile) {
          const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
          const rawP = clamp(-rect.top / scrollable, 0, 1);
          smoothScrollP = prefersReduced ? rawP : lerp(smoothScrollP, rawP, 0.11);

          if (hasOrbitIntro) {
            ringSpin = smoothstep(0.0, 0.20, smoothScrollP) * 0.16;
            morphT = smoothstep(0.14, 0.32, smoothScrollP);
            const cycleP = smoothstep(0.32, 0.96, smoothScrollP);
            drumIdx = cycleP * (count - 1);
          } else {
            // Smooth dwelling 1-by-1 across 3 projects (0 -> 1 -> 2)
            const cycleP = smoothstep(0.05, 0.95, smoothScrollP);
            drumIdx = cycleP * (count - 1);
          }
        }

        currentDrumIdx = lerp(currentDrumIdx, drumIdx, 0.16);

        if (emblem) {
          const emAlpha = 1 - smoothstep(0.15, 0.65, morphT);
          emblem.style.opacity = emAlpha.toFixed(3);
          emblem.style.transform = `scale(${lerp(1, 0.82, morphT).toFixed(3)})`;
        }
        if (leftPanel) {
          leftPanel.classList.toggle('is-visible', mobile || !hasOrbitIntro || morphT > 0.50);
        }
        if (cueEl) {
          cueEl.textContent = mobile
            ? opts.mobileCue
            : hasOrbitIntro && morphT < 0.4
              ? '↓ SCROLL TO UNFOLD · 1 BY 1'
              : opts.desktopCue;
        }

        const activeRounded = clamp(Math.round(currentDrumIdx), 0, count - 1);
        syncActiveText(activeRounded);

        const ringRX = Math.min(window.innerWidth * 0.24, 305);
        const ringRY = Math.min(window.innerHeight * 0.24, 198);
        const drumRadius = mobile ? 205 : 360;
        const stepAngle = mobile ? 0.92 : 0.82;

        cards.forEach((card, i) => {
          const delta = i - currentDrumIdx;
          const theta = delta * stepAngle;
          const dx = 0;
          const dy = Math.sin(theta) * drumRadius;
          const activeLift = lerp(42, -55, clamp(Math.abs(delta), 0, 1));
          const dz = (Math.cos(theta) - 1) * drumRadius * 1.05 + activeLift;
          const dRotX = -(theta * 180) / Math.PI * 0.88;
          const dScale = lerp(1.0, 0.70, clamp(Math.abs(delta) * 0.48, 0, 1));
          const drumVis = clamp(1.28 - Math.abs(delta) * 0.64, 0, 1);

          let x = dx, y = dy, z = dz, rotX = dRotX, rotZ = 0, scale = dScale, opacity = drumVis;

          if (hasOrbitIntro && ringOffsets[i]) {
            const slot = ringOffsets[i];
            const ang = slot.ang + ringSpin;
            const hx = Math.cos(ang) * ringRX;
            const hy = Math.sin(ang) * ringRY;
            x = lerp(hx, dx, morphT);
            y = lerp(hy, dy, morphT);
            z = lerp(-24, dz, morphT);
            rotX = lerp(0, dRotX, morphT);
            rotZ = lerp(slot.tilt, 0, morphT);
            scale = lerp(0.64, dScale, morphT);
            opacity = lerp(1, drumVis, morphT);
          }

          card.style.transform =
            `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
            `rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          card.style.opacity = opacity.toFixed(3);
          card.style.zIndex = String(Math.round(100 - Math.abs(delta) * 20));
          card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
        });
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     4. Real-World Case Popovers (Tails.com, MTV, Dropbox, Votizen)
     ------------------------------------------------------------------------ */
  function initCases() {
    const cases = Array.from(document.querySelectorAll('.case'));
    const set = (box, on) => {
      box.classList.toggle('is-open', on);
      const btn = box.querySelector('button');
      if (btn) btn.setAttribute('aria-expanded', String(on));
    };
    const closeOthers = (keep) => cases.forEach((c) => { if (c !== keep) set(c, false); });
    cases.forEach((box) => {
      box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { closeOthers(box); set(box, true); } });
      box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(box, false); });
      const btn = box.querySelector('button');
      if (btn) {
        btn.addEventListener('click', (e) => {
          if (e.pointerType === 'mouse') return; // hovering has already opened it
          const isOpen = box.classList.contains('is-open');
          closeOthers(box);
          set(box, !isOpen);
        });
      }
      box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget) && !box.matches(':hover')) set(box, false); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOthers(null); });
    document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.case')) closeOthers(null); });
  }

  function initCopyEmail() {
    const copyBtn = document.getElementById('copyEmailBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.dataset.email || 'ha170104pk@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          const original = copyBtn.textContent;
          copyBtn.textContent = 'Copied ✓';
          setTimeout(() => { copyBtn.textContent = original; }, 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      });
    }
  }

  function initAboutReveal() {
    const about = document.getElementById('about');
    if (!about || prefersReduced) return;

    about.classList.add('me-animate');

    const reveal = () => about.classList.add('is-revealed');

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Double rAF guarantees the browser paints the initial hidden state before transitioning
            requestAnimationFrame(() => requestAnimationFrame(reveal));
            io.unobserve(about);
            break;
          }
        }
      }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });
      io.observe(about);
    } else {
      reveal();
    }
  }

  // Boot Landing Page
  initPreloader();
  initPmCount();
  initNav();
  initHeroParallax();
  initCases();
  initCopyEmail();
  initAboutReveal();

  createScrollDrum({
    trackId: 'work',
    centerId: 'caseCenter',
    leftId: 'caseLeft',
    emblemId: 'caseEmblem',
    tagId: 'caseTag',
    titleId: 'caseTitle',
    descId: 'caseDesc',
    callId: 'caseCall',
    linkId: 'caseLink',
    cueId: 'caseCuePill',
    prevId: 'casePrev',
    nextId: 'caseNext',
    desktopCue: '↓ SCROLL TO CYCLE · CLICK CARD TO OPEN CASE STUDY',
    mobileCue: 'TAP ARROWS OR SWIPE · TAP CARD TO OPEN',
    items: [
      {
        tag: '01 / 04 · PRODUCT OWNERSHIP',
        title: 'Cortexa',
        desc: 'Sales, marketing, and business advice in one place, for owners who don’t have a team for each. Product manager who also built two of its three modules.',
        call: '<b>The call I like most:</b> letting the AI say “not sure, call them.”',
        href: 'work/cortexa.html',
        cta: 'Read the case study →'
      },
      {
        tag: '02 / 04 · EVIDENCE-LOCKED AI',
        title: 'jobfarming',
        desc: 'Turns one career profile into a CV, a cover letter, and interview prep for each job, and every line has to be true.',
        call: '<b>I said no to:</b> numeric scores, auto-applying, and an unnecessary web app.',
        href: 'work/jobfarming.html',
        cta: 'Read the case study →'
      },
      {
        tag: '03 / 04 · VOICE AI RECEPTIONIST',
        title: 'Fluorish',
        desc: 'An AI receptionist for dental clinics. It answers the phone, books the visit and reminds the patient, day or night.',
        call: '<b>What changed:</b> fewer no-shows, and less work at the front desk.',
        href: 'work/fluorish.html',
        cta: 'Read the case study →'
      },
      {
        tag: '04 / 04 · MULTI-AGENT PIPELINE',
        title: 'UK Research Agent',
        desc: 'A UK client’s competitor research took about a week by hand. Now it takes 4 to 8 hours.',
        call: '<b>I said no to:</b> one agent that does everything.',
        href: 'work/uk-research-agent.html',
        cta: 'Read the case study →'
      }
    ]
  });

  createScrollDrum({
    trackId: 'projects',
    centerId: 'projCenter',
    leftId: 'projLeft',
    emblemId: null,
    tagId: 'projTag',
    titleId: 'projTitle',
    descId: 'projDesc',
    callId: 'projCall',
    linkId: 'projLink',
    cueId: 'projCuePill',
    prevId: 'projPrev',
    nextId: 'projNext',
    desktopCue: '↓ SCROLL TO STEP THROUGH PROJECTS 1 BY 1',
    mobileCue: 'TAP ARROWS OR SWIPE THROUGH PROJECTS',
    items: [
      {
        tag: '01 / 03 · FUNDRAISING INTELLIGENCE',
        title: 'Quilt',
        desc: 'Gives fund managers a short list of family offices to contact, and shows where every fact came from.',
        call: '<b>What sets it apart:</b> every fact has a source, a link and a date.',
        href: 'work/quilt.html',
        cta: 'See how it works →'
      },
      {
        tag: '02 / 03 · MULTI-AGENT SYSTEM',
        title: 'RAVEN',
        desc: 'AI agents that investigate a Python repository. One plans, one gathers evidence, one runs the code in Docker and one checks every finding.',
        call: '<b>The rule:</b> if there’s no evidence, RAVEN says so.',
        href: ''
      },
      {
        tag: '03 / 03 · AI CAREER COUNSELLOR',
        title: 'Trail',
        desc: 'An AI career counsellor for students. It talks a student through their skills and goals, and looks up what each career asks for today.',
        call: '<b>What they get:</b> a realistic path to a career, based on what it asks for now.',
        href: ''
      }
    ]
  });
})();
