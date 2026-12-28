/* ==========================================================================
   Hasan Abbas — Interactive Motion & WebGL Engine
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
          activeId = sec.id || activeId;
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
          portrait.style.transform = `translate3d(calc(-50% + ${(curX * -8).toFixed(2)}px), ${(curY * -4 + scrollRatio * 26).toFixed(2)}px, 0)`;
          type.style.transform = `translate3d(${(curX * 10).toFixed(2)}px, ${(scrollRatio * -36).toFixed(2)}px, 0)`;
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     3. Dark Atmospheric ABOUT ME Scroll-Expand Portal
     ------------------------------------------------------------------------ */
  function initAboutPortal() {
    const track = document.getElementById('about');
    const portal = document.getElementById('aboutPortal');
    const spotlight = document.getElementById('aboutSpotlight');
    const backdropImg = document.querySelector('#aboutBackdrop img');
    const hud = document.getElementById('aboutHud');
    const splitAbout = document.getElementById('splitAbout');
    const splitMe = document.getElementById('splitMe');

    if (!track || !portal) return;

    let smoothP = 0;

    function update() {
      if (isMobile() || prefersReduced) {
        requestAnimationFrame(update);
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetP = clamp(-rect.top / scrollable, 0, 1);
      smoothP = lerp(smoothP, targetP, 0.14);

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const splitT = smoothstep(0.05, 0.58, smoothP);
      const splitShift = splitT * (vw * 0.46);
      const splitAlpha = 1 - smoothstep(0.32, 0.62, smoothP);
      if (splitAbout) {
        splitAbout.style.transform = `translate3d(${(-splitShift).toFixed(1)}px, 0, 0)`;
        splitAbout.style.opacity = splitAlpha.toFixed(3);
      }
      if (splitMe) {
        splitMe.style.transform = `translate3d(${splitShift.toFixed(1)}px, 0, 0)`;
        splitMe.style.opacity = splitAlpha.toFixed(3);
      }

      const expandT = smoothstep(0.10, 0.78, smoothP);
      const startW = clamp(vw * 0.21, 220, 300);
      const startH = clamp(vh * 0.36, 280, 370);
      const endW = Math.min(vw * 0.94, 1480);
      const endH = vh * 0.86;

      portal.style.width = `${lerp(startW, endW, expandT).toFixed(1)}px`;
      portal.style.height = `${lerp(startH, endH, expandT).toFixed(1)}px`;
      portal.style.borderRadius = `${lerp(18, 12, expandT).toFixed(1)}px`;

      const spotT = smoothstep(0.20, 0.72, smoothP);
      if (spotlight) {
        spotlight.style.opacity = lerp(0.06, 1, spotT).toFixed(3);
        spotlight.style.transform = `scale(${lerp(1.14, 1.0, spotT).toFixed(4)})`;
      }

      if (backdropImg) {
        backdropImg.style.transform = `scale(${lerp(1.07, 1.0, expandT).toFixed(4)})`;
        backdropImg.style.opacity = lerp(1, 0.42, expandT).toFixed(3);
      }

      const hudT = smoothstep(0.66, 0.90, smoothP);
      if (hud) {
        hud.style.opacity = hudT.toFixed(3);
        hud.style.transform = `translate3d(0, ${(1 - hudT) * 16}px, 0)`;
        hud.classList.toggle('is-interactive', hudT > 0.5);
      }

      requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  /* ------------------------------------------------------------------------
     4. Dark Horizontal Scroll-Pinned Experience & Impact Section
     ------------------------------------------------------------------------ */
  function initExperienceHorizontal() {
    const track = document.getElementById('experience');
    const rail = document.getElementById('expRail');
    const watermark = document.getElementById('expWatermark');
    const progressFill = document.getElementById('expProgressFill');
    const statusLabel = document.getElementById('expStatusLabel');
    const slides = Array.from(document.querySelectorAll('.exp-slide'));
    const tabs = Array.from(document.querySelectorAll('.exp-tab'));

    if (!track || !rail || slides.length === 0) return;

    let smoothP = 0;

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.index);
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const targetScroll = trackTop + (idx / (slides.length - 1)) * scrollable;
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      });
    });

    function update() {
      if (isMobile()) {
        requestAnimationFrame(update);
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetP = clamp(-rect.top / scrollable, 0, 1);
      smoothP = prefersReduced ? targetP : lerp(smoothP, targetP, 0.12);

      const slideWidth = slides[0].offsetWidth;
      const maxX = slideWidth * (slides.length - 1);
      const curX = smoothP * maxX;

      rail.style.transform = `translate3d(${(-curX).toFixed(2)}px, 0, 0)`;

      if (watermark) {
        watermark.style.transform = `translate3d(${(-curX * 0.32).toFixed(2)}px, -50%, 0)`;
      }
      if (progressFill) {
        progressFill.style.transform = `scaleX(${lerp(0.08, 1, smoothP).toFixed(4)})`;
      }

      const activeIdx = clamp(Math.round(smoothP * (slides.length - 1)), 0, slides.length - 1);
      if (statusLabel && slides[activeIdx]) {
        statusLabel.textContent = slides[activeIdx].dataset.label || '';
      }
      tabs.forEach((t, i) => {
        const on = i === activeIdx;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Locked 3D Curved Obsidian Skills Showcase (file:// & http:// safe)
     ------------------------------------------------------------------------ */
  const SKILL_PILLARS = [
    {
      num: '01',
      tag: 'PRODUCT LEADERSHIP',
      title: 'Management',
      cardTitle: 'MANAGEMENT',
      subtitle: 'Talking to users first, scoping tight MVPs, writing crisp PRDs, and cutting scope to hold delivery dates.',
      cardLead: 'Deciding what deserves to be built, cutting scope to hold dates, and owning launch.',
      badge: '9 DISCIPLINES',
      skills: [
        'User interviews', 'MVP scoping', 'PRDs',
        'User stories', 'Acceptance criteria', 'Roadmaps',
        'Success metrics', 'Sprint planning', 'UAT'
      ]
    },
    {
      num: '02',
      tag: 'EXECUTION STACK',
      title: 'Tools',
      cardTitle: 'TOOLS',
      subtitle: 'High-leverage delivery suites, AI-native development tools, and automated CRM & reporting workflows.',
      cardLead: 'Sprint tracking, AI-assisted coding, and automated operational workflows.',
      badge: '9 TOOLS',
      skills: [
        'Jira', 'ClickUp', 'Confluence',
        'Slack', 'Claude Code', 'Cursor',
        'Zapier', 'HubSpot', 'Coda'
      ]
    },
    {
      num: '03',
      tag: 'TECHNICAL DEPTH',
      title: 'Engineering',
      cardTitle: 'ENGINEERING',
      subtitle: 'Production multi-agent architectures, Corrective RAG pipelines, and Python backends — sitting with the tech nerds.',
      cardLead: 'Production multi-agent systems, retrieval pipelines, and backend engineering.',
      badge: '9 TECHNOLOGIES',
      skills: [
        'Multi-agent systems', 'RAG', 'Prompt engineering',
        'LangGraph', 'LangChain', 'Python',
        'FastAPI', 'Django', 'SQL'
      ]
    }
  ];

  function buildSkillCanvas(pillar, narrow) {
    const W = narrow ? 1000 : 1720, H = narrow ? 1160 : 1000;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const roundRect = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    ctx.fillStyle = '#0c0c0f';
    ctx.fillRect(0, 0, W, H);

    const sheen = ctx.createRadialGradient(W * 0.84, H * 0.14, 20, W * 0.84, H * 0.14, W * 0.62);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.085)');
    sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.018)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    roundRect(22, 22, W - 44, H - 44, 30);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const padX = narrow ? 60 : 84;

    ctx.font = '500 29px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = 'rgba(244, 243, 239, 0.7)';
    ctx.textBaseline = 'middle';
    ctx.fillText(narrow ? `${pillar.num} / 03` : `${pillar.num} / 03   ·   ${pillar.tag}`, padX, 94);

    ctx.font = '500 26px "JetBrains Mono", ui-monospace, monospace';
    const badgeW = ctx.measureText(pillar.badge).width + 44;
    const badgeX = W - padX - badgeW;
    roundRect(badgeX, 68, badgeW, 52, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(244, 243, 239, 0.86)';
    ctx.fillText(pillar.badge, badgeX + 22, 95);

    ctx.beginPath();
    ctx.moveTo(padX, 140);
    ctx.lineTo(W - padX, 140);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = narrow ? '700 104px "Space Grotesk", system-ui, sans-serif' : '700 112px "Space Grotesk", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(pillar.cardTitle, padX, 262);

    if (!narrow) {
      ctx.font = '400 38px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(244, 243, 239, 0.78)';
      ctx.fillText(pillar.cardLead, padX, 326);
    }

    const cols = narrow ? 2 : 3, rows = Math.ceil(pillar.skills.length / cols);
    const gapX = 24, gapY = 24;
    const gridTop = narrow ? 320 : 374;
    const gridW = W - padX * 2;
    const gridH = H - gridTop - 70;
    const cellW = (gridW - gapX * (cols - 1)) / cols;
    const cellH = (gridH - gapY * (rows - 1)) / rows;

    pillar.skills.forEach((label, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (cellW + gapX);
      const y = gridTop + row * (cellH + gapY);

      roundRect(x, y, cellW, cellH, 18);
      const tileGrad = ctx.createLinearGradient(x, y, x, y + cellH);
      tileGrad.addColorStop(0, 'rgba(255, 255, 255, 0.068)');
      tileGrad.addColorStop(1, 'rgba(255, 255, 255, 0.024)');
      ctx.fillStyle = tileGrad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(244, 243, 239, 0.55)';
      ctx.textBaseline = 'top';
      ctx.fillText(`0${idx + 1}`, x + 28, y + 24);

      ctx.beginPath();
      ctx.arc(x + cellW - 30, y + 32, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fill();

      ctx.font = `500 ${narrow ? 42 : 47}px "DM Sans", system-ui, sans-serif`;
      ctx.fillStyle = '#f4f3ef';
      ctx.textBaseline = 'bottom';
      ctx.fillText(label, x + 28, y + cellH - 20);
    });

    return c;
  }

  function initSkillsRibbon() {
    const track = document.getElementById('skills');
    const stage = document.getElementById('ribbonStage');
    const canvas = document.getElementById('ribbonCanvas');
    const fallback = document.getElementById('ribbonFallback');
    const titleEl = document.getElementById('skillTitle');
    const subEl = document.getElementById('skillSubtitle');
    const counterEl = document.getElementById('skillCounter');
    const progressFill = document.getElementById('skillProgressFill');
    const prevBtn = document.getElementById('skillPrev');
    const nextBtn = document.getElementById('skillNext');
    const dotBtns = Array.from(document.querySelectorAll('#skillDots .case-dot'));

    if (!track || !stage || !canvas) return;

    const N = SKILL_PILLARS.length;
    const SLOTS = N * 2;
    let mobileTarget = 0;
    let currentPos = 0;
    let velocity = 0;
    let lastActive = -1;

    function updateCaption(idx) {
      const wrapped = ((idx % N) + N) % N;
      if (wrapped === lastActive) return;
      lastActive = wrapped;
      const item = SKILL_PILLARS[wrapped];
      if (titleEl) titleEl.textContent = item.title;
      if (subEl) subEl.textContent = item.subtitle;
      if (counterEl) counterEl.textContent = `0${wrapped + 1} / 0${N}`;
      dotBtns.forEach((b, i) => {
        const on = i === wrapped;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    function goToPillar(idx) {
      const clamped = clamp(idx, 0, N - 1);
      mobileTarget = clamped;
      if (!isMobile()) {
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top + window.scrollY;
        const lockStops = [0.04, 0.50, 0.96];
        window.scrollTo({ top: top + lockStops[clamped] * scrollable, behavior: 'smooth' });
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goToPillar(lastActive - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToPillar(lastActive + 1));
    dotBtns.forEach((btn) => {
      btn.addEventListener('click', () => goToPillar(Number(btn.dataset.skill)));
    });

    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) {
      canvas.hidden = true;
      if (fallback) {
        fallback.hidden = false;
        fallback.innerHTML = SKILL_PILLARS.map((p) =>
          `<div class="fb-skill-card"><h3>${p.num} · ${p.title}</h3><div class="fb-skill-pills">${p.skills.map(s => `<span>${s}</span>`).join('')}</div></div>`
        ).join('');
      }
      updateCaption(0);
      return;
    }

    const vsSrc = `
      attribute vec2 aPos;
      attribute vec2 aUv;
      uniform float uCardOffset;
      uniform float uVelocity;
      uniform float uAspect;
      uniform float uCardW;
      uniform float uCardH;
      varying vec2 vUv;
      varying float vDist;

      void main() {
        vUv = aUv;
        float spacing = uCardW * 1.07;
        float localX = aPos.x * uCardW * 0.5;
        float localY = aPos.y * uCardH * 0.5;
        float worldX = uCardOffset * spacing + localX;

        float flatHalf = uCardW * 0.44;
        float absX = abs(worldX);
        float sgn = worldX < 0.0 ? -1.0 : 1.0;
        float wing = max(0.0, absX - flatHalf);

        float curvedX = sgn * (min(absX, flatHalf) + wing * 0.86 - pow(wing, 1.45) * 0.045);
        float curvedZ = -pow(wing, 1.55) * 0.36;
        float wingWave = sgn * pow(wing, 1.38) * 0.17 + uVelocity * worldX * 0.04;
        float curvedY = localY + wingWave;

        float fovZ = 3.6;
        float zDist = fovZ - curvedZ;
        float scale = fovZ / max(0.85, zDist);

        vec2 ndc = vec2(curvedX * scale / uAspect, curvedY * scale);
        vDist = abs(uCardOffset);

        gl_Position = vec4(ndc, clamp(-curvedZ * 0.12, -0.95, 0.95), 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      uniform sampler2D uTex;
      varying vec2 vUv;
      varying float vDist;

      float roundedBoxSDF(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + vec2(r);
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      void main() {
        vec4 texColor = texture2D(uTex, vUv);
        vec2 p = vUv - 0.5;
        float d = roundedBoxSDF(p, vec2(0.496, 0.496), 0.028);
        float alpha = 1.0 - smoothstep(-0.004, 0.004, d);
        if (alpha < 0.01) discard;
        float dim = mix(1.0, 0.78, clamp(vDist * 0.6, 0.0, 1.0));
        gl_FragColor = vec4(texColor.rgb * dim, alpha);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const segX = 40, segY = 20;
    const verts = [];
    const indices = [];
    for (let iy = 0; iy <= segY; iy++) {
      const v = iy / segY;
      const py = 1 - 2 * v;
      for (let ix = 0; ix <= segX; ix++) {
        const u = ix / segX;
        const px = 2 * u - 1;
        verts.push(px, py, u, v);
      }
    }
    for (let iy = 0; iy < segY; iy++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iy * (segX + 1) + ix;
        const b = a + 1;
        const c = a + (segX + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aUv = gl.getAttribLocation(prog, 'aUv');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

    const uCardOffset = gl.getUniformLocation(prog, 'uCardOffset');
    const uVelocity = gl.getUniformLocation(prog, 'uVelocity');
    const uAspect = gl.getUniformLocation(prog, 'uAspect');
    const uCardW = gl.getUniformLocation(prog, 'uCardW');
    const uCardH = gl.getUniformLocation(prog, 'uCardH');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);

    const textures = SKILL_PILLARS.map(() => gl.createTexture());

    function uploadSkillTextures() {
      SKILL_PILLARS.forEach((pillar, i) => {
        const offscreen = buildSkillCanvas(pillar, isMobile());
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
      });
    }

    uploadSkillTextures();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(uploadSkillTextures);
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = stage.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resizeCanvas();
    let wasNarrow = isMobile();
    window.addEventListener('resize', () => {
      resizeCanvas();
      if (isMobile() !== wasNarrow) {
        wasNarrow = isMobile();
        uploadSkillTextures();
      }
    }, { passive: true });

    let dragging = false;
    let startX = 0;
    let startTarget = 0;
    let movedPx = 0;

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startTarget = mobileTarget;
      movedPx = 0;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      movedPx = Math.max(movedPx, Math.abs(dx));
      if (isMobile()) {
        const sensitivity = Math.max(220, stage.clientWidth * 0.55);
        mobileTarget = clamp(startTarget - dx / sensitivity, 0, N - 1);
      }
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');

      if (isMobile()) {
        mobileTarget = clamp(Math.round(mobileTarget), 0, N - 1);
        return;
      }

      if (movedPx > 45 && e && typeof e.clientX === 'number') {
        const dx = e.clientX - startX;
        goToPillar(lastActive + (dx < 0 ? 1 : -1));
      } else if (movedPx < 10 && e && typeof e.clientX === 'number') {
        const rect = stage.getBoundingClientRect();
        const rel = (e.clientX - rect.left) / rect.width;
        if (rel < 0.27) goToPillar(lastActive - 1);
        else if (rel > 0.73) goToPillar(lastActive + 1);
      }
    };

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    function mapScrollToSkillPos(p) {
      if (p <= 0.10) return 0;
      if (p < 0.44) return smoothstep(0.10, 0.44, p);
      if (p <= 0.56) return 1;
      if (p < 0.90) return 1 + smoothstep(0.56, 0.90, p);
      return 2;
    }

    updateCaption(0);

    function render() {
      let targetPos = mobileTarget;

      if (!isMobile()) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const rawP = clamp(-rect.top / scrollable, 0, 1);
        targetPos = mapScrollToSkillPos(rawP);
        if (progressFill) {
          progressFill.style.transform = `scaleX(${lerp(0.33, 1, rawP).toFixed(4)})`;
        }
      }

      const prev = currentPos;
      currentPos = prefersReduced ? targetPos : lerp(currentPos, targetPos, dragging ? 0.22 : 0.12);
      velocity = lerp(velocity, (currentPos - prev) * 16, 0.14);

      const nearest = clamp(Math.round(currentPos), 0, N - 1);
      updateCaption(nearest);

      const rect = stage.getBoundingClientRect();
      if (rect.bottom > -120 && rect.top < window.innerHeight + 120) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const aspect = canvas.width / Math.max(1, canvas.height);
        // As tall as the stage allows, but never wider than about 72% of it (88% on phones)
        const ratio = isMobile() ? 1000 / 1160 : 1.72;
        const cardH = Math.min(1.56, (2 * aspect * (isMobile() ? 0.88 : 0.72)) / ratio);
        const cardW = cardH * ratio;

        gl.uniform1f(uAspect, aspect);
        gl.uniform1f(uCardW, cardW);
        gl.uniform1f(uCardH, cardH);
        gl.uniform1f(uVelocity, clamp(velocity, -1.4, 1.4));

        const drawOrder = [];
        for (let i = 0; i < SLOTS; i++) {
          let offset = i - ((currentPos % SLOTS) + SLOTS) % SLOTS;
          if (offset > SLOTS / 2) offset -= SLOTS;
          if (offset < -SLOTS / 2) offset += SLOTS;
          if (Math.abs(offset) < 1.88) {
            drawOrder.push({ slot: i, offset, dist: Math.abs(offset) });
          }
        }
        drawOrder.sort((a, b) => b.dist - a.dist);

        for (const item of drawOrder) {
          const dataIdx = item.slot % N;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[dataIdx]);
          gl.uniform1f(uCardOffset, item.offset);
          gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }
      }

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     6. Projects Accordion (RAVEN & Trail only) & Copy Email
     ------------------------------------------------------------------------ */
  function initProjectsAccordionAndContact() {
    const items = Array.from(document.querySelectorAll('#projectsAccordion .acc-item'));
    items.forEach((item) => {
      const trigger = item.querySelector('.acc-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const wasOpen = item.classList.contains('is-open');
        items.forEach((other) => {
          other.classList.remove('is-open');
          const t = other.querySelector('.acc-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });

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
     7. 4-Item 3D Orbital Ring -> Vertical 3D Tilted Drum ("CASE STUDIES")
     ------------------------------------------------------------------------ */
  const CASE_STUDIES = [
    {
      tag: '01 / 04 · PRODUCT OWNERSHIP',
      title: 'Cortexa',
      desc: 'Sales, marketing, and business advice in one place, for owners who don’t have a team for each. Owned two of its three products.',
      decision: '<b>The call I like most:</b> letting the AI say “not sure, call them.”',
      href: 'work/cortexa.html'
    },
    {
      tag: '02 / 04 · EVIDENCE-LOCKED AI',
      title: 'jobfarming',
      desc: 'Turns one career profile into a CV, a cover letter, and interview prep for each job — and every line has to be true.',
      decision: '<b>I said no to:</b> numeric scores, auto-applying, and an unnecessary web app.',
      href: 'work/jobfarming.html'
    },
    {
      tag: '03 / 04 · FUNDRAISING INTELLIGENCE',
      title: 'Quilt',
      desc: 'Gives fund managers a short list of family offices to contact, with a source for every claim — 22 screened, 8 ready, $2.61 per run.',
      decision: '<b>I said yes to:</b> one actionable shortlist instead of four half-better modules.',
      href: 'work/quilt.html'
    },
    {
      tag: '04 / 04 · CLIENT AI PIPELINE',
      title: 'UK Research Agent',
      desc: 'Their seven-step competitor research took about a week by hand. Scoped and delivered an AI workflow that cut it to 4–8 hours.',
      decision: '<b>Key rule:</b> keep their trusted seven-step method with human review checkpoints.',
      href: 'work/uk-research-agent.html'
    }
  ];

  function initCaseStudiesDrum() {
    const track = document.getElementById('work');
    const center = document.getElementById('drumCenter');
    const cards = Array.from(document.querySelectorAll('.drum-card'));
    const emblem = document.getElementById('drumEmblem');
    const leftPanel = document.getElementById('drumLeft');
    const tagEl = document.getElementById('drumTag');
    const titleEl = document.getElementById('drumTitle');
    const descEl = document.getElementById('drumDesc');
    const decisionEl = document.getElementById('drumDecision');
    const linkEl = document.getElementById('drumLink');
    const idxBtns = Array.from(document.querySelectorAll('.drum-idx-btn'));
    const cueEl = document.getElementById('drumCuePill');
    const prevBtn = document.getElementById('drumPrev');
    const nextBtn = document.getElementById('drumNext');

    if (!track || cards.length === 0) return;

    const count = cards.length; // 4 real case studies
    let smoothScrollP = 0;
    let manualIdx = 0;
    let currentDrumIdx = 0;
    let lastShownIdx = -1;

    function syncActiveText(idx) {
      const i = clamp(idx, 0, count - 1);
      if (i === lastShownIdx) return;
      lastShownIdx = i;
      const c = CASE_STUDIES[i];
      if (tagEl) tagEl.textContent = c.tag;
      if (titleEl) titleEl.textContent = c.title;
      if (descEl) descEl.textContent = c.desc;
      if (decisionEl) decisionEl.innerHTML = c.decision;
      if (linkEl) linkEl.href = c.href;
      idxBtns.forEach((btn, bi) => btn.classList.toggle('is-active', bi === i));
    }

    function jumpToCase(idx) {
      manualIdx = clamp(idx, 0, count - 1);
      if (!isMobile()) {
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = track.getBoundingClientRect().top + window.scrollY;
        const p = 0.36 + (manualIdx / (count - 1)) * 0.62;
        window.scrollTo({ top: top + p * scrollable, behavior: 'smooth' });
      }
    }

    idxBtns.forEach((btn) => {
      btn.addEventListener('click', () => jumpToCase(Number(btn.dataset.idx)));
    });
    if (prevBtn) prevBtn.addEventListener('click', () => jumpToCase(lastShownIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => jumpToCase(lastShownIdx + 1));

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.idx);
        if (idx === lastShownIdx && (isMobile() || smoothScrollP > 0.28)) {
          window.location.href = CASE_STUDIES[idx].href;
        } else {
          jumpToCase(idx);
        }
      });
    });

    let dragging = false;
    let dragStartY = 0;
    let dragBaseIdx = 0;
    if (center) {
      center.addEventListener('pointerdown', (e) => {
        dragging = true;
        dragStartY = e.clientY;
        dragBaseIdx = isMobile() ? manualIdx : currentDrumIdx;
        center.setPointerCapture(e.pointerId);
      });
      center.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dy = e.clientY - dragStartY;
        if (isMobile()) {
          manualIdx = clamp(dragBaseIdx - dy / 110, 0, count - 1);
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

    // Architectural 4-corner orbital framing around CASES '26 (keeps all 4 cards upright & legible!)
    const ringOffsets = [
      { ang: -Math.PI * 0.75, tilt: -7 }, // top-left (Cortexa)
      { ang: -Math.PI * 0.25, tilt:  7 }, // top-right (jobfarming)
      { ang:  Math.PI * 0.25, tilt: -7 }, // bottom-right (Quilt)
      { ang:  Math.PI * 0.75, tilt:  7 }  // bottom-left (UK Research Agent)
    ];

    function render() {
      const mobile = isMobile();
      let morphT = 1;
      let drumIdx = manualIdx;
      let ringSpin = 0;

      if (!mobile) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        const rawP = clamp(-rect.top / scrollable, 0, 1);
        smoothScrollP = prefersReduced ? rawP : lerp(smoothScrollP, rawP, 0.12);

        ringSpin = smoothstep(0.0, 0.22, smoothScrollP) * 0.18;
        morphT = smoothstep(0.16, 0.35, smoothScrollP);
        const cycleP = smoothstep(0.35, 0.97, smoothScrollP);
        drumIdx = cycleP * (count - 1);
      }

      currentDrumIdx = lerp(currentDrumIdx, drumIdx, 0.18);

      if (emblem) {
        const emAlpha = 1 - smoothstep(0.15, 0.68, morphT);
        emblem.style.opacity = emAlpha.toFixed(3);
        emblem.style.transform = `scale(${lerp(1, 0.82, morphT).toFixed(3)})`;
      }
      if (leftPanel) {
        leftPanel.classList.toggle('is-visible', mobile || morphT > 0.52);
      }
      if (cueEl) {
        cueEl.textContent = mobile
          ? 'SWIPE OR TAP ARROWS · TAP CARD TO READ CASE STUDY'
          : morphT < 0.4
            ? '↓ SCROLL TO UNFOLD CASE STUDIES DRUM'
            : '↓ SCROLL TO CYCLE · CLICK CARD TO OPEN CASE STUDY';
      }

      const activeRounded = clamp(Math.round(currentDrumIdx), 0, count - 1);
      syncActiveText(activeRounded);

      const ringRX = Math.min(window.innerWidth * 0.24, 305);
      const ringRY = Math.min(window.innerHeight * 0.24, 200);
      const drumRadius = mobile ? 205 : 365;
      const stepAngle = mobile ? 0.92 : 0.80;

      cards.forEach((card, i) => {
        const slot = ringOffsets[i];
        const ang = slot.ang + ringSpin;
        const hx = Math.cos(ang) * ringRX;
        const hy = Math.sin(ang) * ringRY;
        const hz = -24;
        const hRotZ = slot.tilt;
        const hScale = 0.64;

        const delta = i - currentDrumIdx;
        const theta = delta * stepAngle;
        const dx = 0;
        const dy = Math.sin(theta) * drumRadius;
        const activeLift = lerp(42, -55, clamp(Math.abs(delta), 0, 1));
        const dz = (Math.cos(theta) - 1) * drumRadius * 1.05 + activeLift;
        const dRotX = -(theta * 180) / Math.PI * 0.88;
        const dScale = lerp(1.0, 0.70, clamp(Math.abs(delta) * 0.48, 0, 1));

        const x = lerp(hx, dx, morphT);
        const y = lerp(hy, dy, morphT);
        const z = lerp(hz, dz, morphT);
        const rotX = lerp(0, dRotX, morphT);
        const rotZ = lerp(hRotZ, 0, morphT);
        const scale = lerp(hScale, dScale, morphT);

        const drumVis = clamp(1.30 - Math.abs(delta) * 0.62, 0, 1);
        const opacity = lerp(1, drumVis, morphT);

        card.style.transform =
          `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(Math.round(100 - Math.abs(delta) * 20));
        card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      });

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  initPreloader();
  initNav();
  initHeroParallax();
  initAboutPortal();
  initExperienceHorizontal();
  initSkillsRibbon();
  initProjectsAccordionAndContact();
  initCaseStudiesDrum();
})();
