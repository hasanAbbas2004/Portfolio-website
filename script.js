/* ==========================================================================
   Hasan Abbas - Interactive Motion & WebGL Engine
   Zero external dependencies. Silky 60fps rAF interpolation, scroll-locked
   WebGL 3D curved Skills canvases (file:// & http:// safe), 4-item Orbital
   Ring -> Vertical 3D Drum for Case Studies, scroll-scrub portals & timeline.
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
     2. Subtle Hero Depth Parallax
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

  /* ------------------------------------------------------------------------
     3. Would you build it? Either answer leads to the same question.
     ------------------------------------------------------------------------ */
  function initBuild() {
    const pick = document.getElementById('buildPick');
    if (!pick) return;
    const picks = {
      yes: { impact: 'Your team loses six weeks, and everything else on the roadmap waits.', count: '<b>6 weeks</b> <span>gone</span>' },
      no: { impact: 'You save six weeks, and your biggest customer walks away.', count: '<b>0 days</b> <span>spent, one customer lost</span>' }
    };
    const $ = (id) => document.getElementById(id);
    const tried = new Set();

    let current = null;

    // My answer shows only while it's hovered; after that, the last pick is back
    const peek = (on) => {
      $('buildReveal').classList.toggle('is-off', !on);
      $('buildImpact').classList.toggle('is-off', on);
      $('buildMine').setAttribute('aria-expanded', String(on));
      pick.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(!on && b.dataset.pick === current)));
      $('buildCount').innerHTML = on ? '<b>2 days</b> <span>spent, customer stays</span>' : picks[current].count;
      $('buildGrid').className = on ? 'build-grid is-mine' : `build-grid is-${current} is-back`;
    };
    $('buildMine').addEventListener('mouseenter', () => peek(true));
    $('buildMine').addEventListener('mouseleave', () => peek(false));
    $('buildMine').addEventListener('blur', () => peek(false));
    // Without a mouse, a tap or Enter shows it and the next one hides it
    let shownByTap = false;
    $('buildMine').addEventListener('pointerdown', () => { shownByTap = $('buildMine').getAttribute('aria-expanded') === 'true'; });
    $('buildMine').addEventListener('keydown', () => { shownByTap = $('buildMine').getAttribute('aria-expanded') === 'true'; });
    $('buildMine').addEventListener('click', (e) => { if (e.pointerType !== 'mouse') peek(!shownByTap); });

    pick.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      current = btn.dataset.pick;
      tried.add(current);
      $('buildAnswer').hidden = false;
      $('buildImpact').textContent = picks[current].impact;
      $('buildNext').hidden = tried.size > 1;
      $('buildMine').hidden = tried.size < 2;
      peek(false);
      const grid = $('buildGrid');
      grid.className = 'build-grid';
      void grid.offsetWidth; // so the days fill again on a second pick
      grid.classList.add(`is-${current}`);
    }));
  }

  // The real case under each week: hover shows it, and so does a tap or Enter
  function initCases() {
    const cases = Array.from(document.querySelectorAll('.case'));
    const set = (box, on) => {
      box.classList.toggle('is-open', on);
      box.querySelector('button').setAttribute('aria-expanded', String(on));
    };
    const closeOthers = (keep) => cases.forEach((c) => { if (c !== keep) set(c, false); });
    cases.forEach((box) => {
      box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { closeOthers(box); set(box, true); } });
      box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(box, false); });
      box.querySelector('button').addEventListener('click', (e) => {
        if (e.pointerType === 'mouse') return;
        closeOthers(box);
        set(box, !box.classList.contains('is-open'));
      });
      box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget) && !box.matches(':hover')) set(box, false); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOthers(null); });
    document.addEventListener('pointerdown', (e) => closeOthers(e.target.closest('.case')));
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

  /* ------------------------------------------------------------------------
     4. Work: two tabs, and a drum of cards you turn by clicking
     ------------------------------------------------------------------------ */
  const WORK = {
    case: {
      sub: 'Who needed it, what I decided, and why.',
      items: [
        { title: 'Cortexa', desc: 'Sales, marketing, and business advice in one place, for owners who don’t have a team for each. Owned two of its three products.', call: '<b>The call I like most:</b> letting the AI say “not sure, call them.”', href: 'work/cortexa.html' },
        { title: 'jobfarming', desc: 'Turns one career profile into a CV, a cover letter, and interview prep for each job, and every line has to be true.', call: '<b>I said no to:</b> numeric scores, auto-applying, and an unnecessary web app.', href: 'work/jobfarming.html' },
        { title: 'Fluorish', desc: 'An AI receptionist for dental clinics. It answers the phone, books the visit and reminds the patient, day or night.', call: '<b>What changed:</b> fewer no-shows, and less work at the front desk.', href: 'work/fluorish.html' },
        { title: 'UK Research Agent', desc: 'A UK client’s competitor research took about a week by hand. Now it takes 4 to 8 hours.', call: '<b>I said no to:</b> one agent that does everything.', href: 'work/uk-research-agent.html' }
      ]
    },
    project: {
      sub: 'For any tech guy looking: I got my hands dirty in these too.',
      items: [
        { title: 'Quilt', desc: 'Gives fund managers a short list of family offices to contact, and shows where every fact came from.', call: '<b>What sets it apart:</b> every fact has a source, a link and a date.', href: 'work/quilt.html', link: 'See how it works →' },
        { title: 'RAVEN', desc: 'AI agents that investigate a Python repository. One plans, one gathers evidence, one runs the code in Docker and one checks every finding.', call: '<b>The rule:</b> if there’s no evidence, RAVEN says so.' },
        { title: 'Trail', desc: 'An AI career counsellor for students. It talks a student through their skills and goals, and looks up what each career asks for today.', call: '<b>What they get:</b> a realistic path to a career, based on what it asks for now.' }
      ]
    }
  };

  function initWork() {
    const sec = document.getElementById('work');
    if (!sec) return;
    const $ = (id) => document.getElementById(id);
    const tabs = Array.from(sec.querySelectorAll('[role="tab"]'));
    const cards = Array.from(sec.querySelectorAll('.work-card'));
    const info = $('workInfo'); // description and link: moves under whichever name is open
    const [desc, call, link] = [$('workDesc'), $('workCall'), $('workLink')];
    let set = 'case';

    function show(idx) {
      const item = WORK[set].items[idx];
      desc.textContent = item.desc;
      call.innerHTML = item.call;
      link.hidden = !item.href;
      if (item.href) link.href = item.href;
      link.textContent = item.link || 'Read the case study →';
      const rows = Array.from($('workList').children);
      rows.forEach((row, i) => row.querySelector('button').setAttribute('aria-expanded', String(i === idx)));
      rows[idx].append(info);
      cards.filter((c) => c.dataset.set === set).forEach((card, i) => {
        const away = i - idx;
        card.style.setProperty('--away', away);
        card.style.setProperty('--far', Math.abs(away));
        card.style.zIndex = 10 - Math.abs(away);
        card.classList.toggle('is-far', Math.abs(away) > 1);
        card.onclick = () => { if (away !== 0) show(i); else if (item.href) window.location.href = item.href; };
      });
    }

    function open(name) {
      set = name;
      const dark = name === 'project';
      sec.classList.toggle('is-dark', dark);
      sec.dataset.navTheme = dark ? 'dark' : 'light';
      tabs.forEach((t) => {
        const on = t.dataset.set === name;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on) $('workStage').setAttribute('aria-labelledby', t.id);
      });
      cards.forEach((c) => { c.hidden = c.dataset.set !== name; });
      $('workSub').textContent = WORK[name].sub;
      $('workList').replaceChildren(...WORK[name].items.map((item, i) => {
        const row = document.createElement('div');
        const h = document.createElement('h3');
        const b = document.createElement('button');
        row.className = 'work-item';
        b.type = 'button';
        b.textContent = item.title;
        b.setAttribute('aria-controls', 'workInfo');
        b.addEventListener('click', () => show(i));
        h.append(b);
        row.append(h);
        return row;
      }));
      show(0);
      window.dispatchEvent(new Event('scroll')); // the menu takes the section's new colour
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => open(t.dataset.set));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + 1) % tabs.length];
        next.focus();
        open(next.dataset.set);
      });
    });
    open('case');

    // The cards rise into place once, when the section comes into view
    const drum = $('workDrum');
    if (prefersReduced || !('IntersectionObserver' in window)) drum.classList.add('is-in');
    else new IntersectionObserver((seen, io) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      drum.classList.add('is-in');
      io.disconnect();
    }, { threshold: 0.3 }).observe(drum);
  }

  // Time since becoming a product manager, in calendar years, months and days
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

  initPreloader();
  initPmCount();
  initNav();
  initHeroParallax();
  initBuild();
  initCases();
  initWork();
  initCopyEmail();
})();
