/* ==========================================================================
   Hasan Abbas — "My First 30 Days With You"
   Scroll-Driven Isometric People Scene (Lemo-Opuscar Style No. 84 grammar)
   True 30° isometric Canvas 2D, painter's sort by floor footprint, flat
   three-tone warm paper shading, DPR-safe plane transforms, zones that
   rise into shape upon scroll, faceless back-view people obeying rules
   in order, hinged paper cut-away lid, painted serif floor type, order
   arrows, weave fill, and floor verdict bars. Zero dependencies, file:// safe.
   ========================================================================== */

(() => {
  const C30 = Math.cos(Math.PI / 6); // 0.8660254
  const S30 = 0.5;
  const TAU = Math.PI * 2;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
  const ss = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const eo = (t) => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const eio = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  // Colour utilities — shade strictly toward warm paper & warm umber (never grey/violet)
  function parseHex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    const ca = parseHex(a), cb = parseHex(b);
    const r = Math.round(lerp(ca[0], cb[0], t));
    const g = Math.round(lerp(ca[1], cb[1], t));
    const bl = Math.round(lerp(ca[2], cb[2], t));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
  }
  const triCache = Object.create(null);
  function tri(c, lift = 0.22, drop = 0.20) {
    const key = `${c}|${lift}|${drop}`;
    if (!triCache[key]) {
      triCache[key] = [mixHex(c, '#FFF8EA', lift), c, mixHex(c, '#5B4434', drop)];
    }
    return triCache[key];
  }

  // Lemo-Opuscar Style No. 84 Palette (warm apricot paper, ink, persimmon rule accent, sage subject, ginger markings)
  const C = {
    bg: '#F1E8D8',
    paper: '#FAF4E8',
    ink: '#2A2E29',
    soft: '#7A7468',
    ghost: '#D6CCBA',
    accent: '#D0573A',
    accentLt: '#EDBFA9',
    green: '#3D6B59',
    greenMid: '#6E9886',
    greenLt: '#A7C2B2',
    ginger: '#E2AE3A',
    gingerSoft: '#EFE0B8',
    hair: '#2A2624',
    skin: '#D9A882',
    apron: '#EAE2D3',
    apronJoint: '#DDD3C1',
    carpet: '#F2E5CE',
    carpetLane: '#EADAC0',
    carpetEdge: '#DCCAAC',
    wallIn: '#F7F1E6',
    glass: '#C3D8D1',
    screen: '#2F3532',
    umberSoft: '#C5B8A5',
  };

  // Four muted person tops (reads as a balanced four-colour weave)
  const TOPS = ['#B9824F', '#7F98AE', '#8C8199', '#D3C29E'];
  const LEGS = ['#3E4450', '#59534A', '#3A3D42', '#4B4F5A'];

  // Deterministic Isometric Painter's-Sort Renderer (DPR-safe!)
  class IsoRenderer {
    constructor() {
      this.g = null;
      this.w = 1280;
      this.h = 720;
      this.cam = { x: 0, y: 0, z: 0, k: 34, oy: 0.52 };
      this.queue = [];
    }

    P(x, y, z = 0) {
      const dx = x - this.cam.x;
      const dy = y - this.cam.y;
      const dz = z - this.cam.z;
      const k = this.cam.k;
      return [
        this.w * 0.5 + (dx - dy) * C30 * k,
        this.h * (this.cam.oy ?? 0.52) + (dx + dy) * S30 * k - dz * k
      ];
    }

    begin(g, w, h, cam) {
      this.g = g;
      this.w = w;
      this.h = h;
      this.cam = cam;
      this.queue.length = 0;
    }

    // DPR-safe plane transform: multiplies onto current DPR transform instead of overwriting it!
    // 'xy' floor (u = -y up-right, v = +x down-right), 'yz' wall facing +x, 'xz' wall facing +y
    onPlane(x, y, z, plane, fn) {
      const g = this.g;
      const k = this.cam.k;
      const [sx, sy] = this.P(x, y, z);
      const u = plane === 'xz' ? [C30, S30] : [C30, -S30];
      const v = plane === 'xy' ? [C30, S30] : [0, 1];
      g.save();
      g.translate(sx, sy);
      g.transform(u[0] * k, u[1] * k, v[0] * k, v[1] * k, 0, 0);
      fn(g);
      g.restore();
    }

    fillPoly(pts, col, a = 1) {
      if (a <= 0.002) return;
      const g = this.g;
      g.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
        else g.lineTo(pts[i][0], pts[i][1]);
      }
      g.closePath();
      g.fillStyle = col;
      if (a < 1) {
        const prev = g.globalAlpha;
        g.globalAlpha = prev * a;
        g.fill();
        g.globalAlpha = prev;
      } else {
        g.fill();
      }
    }

    // Immediate flat ground rectangle
    floorRect(x0, x1, y0, y1, z, col, a = 1) {
      if (a <= 0.002) return;
      this.fillPoly([
        this.P(x0, y0, z),
        this.P(x1, y0, z),
        this.P(x1, y1, z),
        this.P(x0, y1, z)
      ], col, a);
    }

    // Stroke world polyline on ground up to fraction p
    strokeWorld(pts, z, col, widthM, p = 1, dashM = null, a = 1) {
      if (p <= 0.001 || a <= 0.002) return;
      const g = this.g;
      const spts = pts.map(([x, y]) => this.P(x, y, z));
      let total = 0;
      const lens = [];
      for (let i = 1; i < spts.length; i++) {
        const l = Math.hypot(spts[i][0] - spts[i - 1][0], spts[i][1] - spts[i - 1][1]);
        lens.push(l);
        total += l;
      }
      let rem = total * clamp(p);
      g.save();
      g.globalAlpha *= a;
      g.strokeStyle = col;
      g.lineWidth = Math.max(1, widthM * this.cam.k);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      if (dashM) g.setLineDash(dashM.map((d) => d * this.cam.k));
      g.beginPath();
      g.moveTo(spts[0][0], spts[0][1]);
      for (let i = 1; i < spts.length && rem > 0; i++) {
        const f = Math.min(1, rem / Math.max(1e-5, lens[i - 1]));
        g.lineTo(lerp(spts[i - 1][0], spts[i][0], f), lerp(spts[i - 1][1], spts[i][1], f));
        rem -= lens[i - 1];
      }
      g.stroke();
      g.restore();
    }

    // Queue solid box sorted by floor footprint (x + y at floor level, STYLE.md §2)
    box(x, y, z, w, d, h, col, opts = {}) {
      if (h <= 0.003 || (opts.a != null && opts.a <= 0.003)) return;
      const T = Array.isArray(col) ? col : tri(col);
      const sortDepth = (opts.sortX ?? (x + w * 0.5)) + (opts.sortY ?? (y + d * 0.5)) + (opts.bias ?? 0);
      this.queue.push({
        depth: sortDepth,
        draw: () => this.drawBoxNow(x, y, z, w, d, h, T, opts)
      });
    }

    drawBoxNow(x, y, z, w, d, h, T, opts = {}) {
      const a = opts.a ?? 1;
      const x1 = x + w, y1 = y + d, z1 = z + h;
      // +y face (facing down-left)
      this.fillPoly([
        this.P(x, y1, z), this.P(x1, y1, z), this.P(x1, y1, z1), this.P(x, y1, z1)
      ], opts.yFace || T[1], a);
      // +x face (facing down-right, warm umber drop)
      this.fillPoly([
        this.P(x1, y, z), this.P(x1, y1, z), this.P(x1, y1, z1), this.P(x1, y, z1)
      ], opts.xFace || T[2], a);
      // top face (warm paper lift)
      this.fillPoly([
        this.P(x, y, z1), this.P(x1, y, z1), this.P(x1, y1, z1), this.P(x, y1, z1)
      ], opts.topFace || T[0], a);
      // Optional crisp recessed architectural top cap detail
      if (opts.capCol) {
        const m = Math.min(w, d) * 0.16;
        this.fillPoly([
          this.P(x + m, y + m, z1 + 0.003),
          this.P(x1 - m, y + m, z1 + 0.003),
          this.P(x1 - m, y1 - m, z1 + 0.003),
          this.P(x + m, y1 - m, z1 + 0.003)
        ], opts.capCol, a * (opts.capAlpha ?? 0.35));
      }
      if (opts.decal) opts.decal(this.g, x, y, z1, w, d);
    }

    // Queue arbitrary 3D hinged/faceted polygon (for paper-flap cut-away roof lid!)
    facet(pts3, col, opts = {}) {
      if (opts.a != null && opts.a <= 0.003) return;
      let sx = 0, sy = 0;
      for (const p of pts3) { sx += p[0]; sy += p[1]; }
      const depth = (sx / pts3.length) + (sy / pts3.length) + (opts.bias ?? 0);
      this.queue.push({
        depth,
        draw: () => this.fillPoly(pts3.map((p) => this.P(p[0], p[1], p[2])), col, opts.a ?? 1)
      });
    }

    // Queue billboard person anchored strictly at feet (x, y, z)
    bill(x, y, z, fn, bias = 0.08) {
      this.queue.push({
        depth: x + y + bias,
        draw: () => {
          const g = this.g;
          const [sx, sy] = this.P(x, y, z);
          g.save();
          g.translate(sx, sy);
          g.scale(this.cam.k, this.cam.k);
          fn(g);
          g.restore();
        }
      });
    }

    flush() {
      this.queue.sort((a, b) => a.depth - b.depth);
      for (let i = 0; i < this.queue.length; i++) {
        this.queue[i].draw();
      }
      this.queue.length = 0;
    }
  }

  // Faceless back-view person billboard (faithful to Lemo-Opuscar No. 84 kit.js)
  function drawPerson(g, p, s = {}) {
    if (s.a != null && s.a <= 0.01) return;
    const h = p.h;
    const sw = s.walking ? Math.sin(s.phase || 0) : 0;
    const bob = s.walking ? Math.abs(Math.cos(s.phase || 0)) * 0.014 * h : 0;
    const B = tri(p.top, 0.18, 0.26);
    const Lg = p.legs;
    const Ld = mixHex(Lg, '#15171A', 0.25);

    g.save();
    g.translate(0, -bob);
    if (s.a != null && s.a < 1) g.globalAlpha *= s.a;

    // Legs (animated scissor walk)
    const leg = (hx, fx, col) => {
      g.beginPath();
      g.moveTo(hx - 0.034 * h, -0.49 * h);
      g.lineTo(hx + 0.034 * h, -0.49 * h);
      g.lineTo(fx + 0.028 * h, -0.02 * h);
      g.lineTo(fx - 0.028 * h, -0.02 * h);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      g.beginPath();
      g.ellipse(fx - 0.008 * h, -0.012 * h, 0.04 * h, 0.016 * h, 0, 0, TAU);
      g.fillStyle = '#232524';
      g.fill();
    };
    leg(0.04 * h, 0.045 * h - sw * 0.105 * h, Ld);
    leg(-0.04 * h, -0.045 * h + sw * 0.105 * h, Lg);

    if (p.skirt) {
      const S = tri(p.skirt, 0.15, 0.25);
      g.beginPath();
      g.moveTo(-0.10 * h, -0.62 * h);
      g.lineTo(0.10 * h, -0.62 * h);
      g.lineTo(0.145 * h, -0.38 * h);
      g.lineTo(-0.145 * h, -0.38 * h);
      g.closePath();
      g.fillStyle = S[1];
      g.fill();
    }

    // Counter-swinging arms
    const arm = (sx, swing, col) => {
      g.save();
      g.translate(sx, -0.79 * h);
      g.rotate(swing);
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(-0.026 * h, 0, 0.052 * h, 0.29 * h, 0.026 * h);
      g.fill();
      g.restore();
    };
    const raise = s.raise || 0;
    arm(0.125 * h, lerp(-sw * 0.22 + 0.04, -2.5, raise), B[2]);

    // Two-tone torso (seen from behind)
    g.beginPath();
    g.moveTo(-0.105 * h, -0.50 * h);
    g.lineTo(-0.12 * h, -0.78 * h);
    g.quadraticCurveTo(-0.12 * h, -0.81 * h, -0.09 * h, -0.815 * h);
    g.lineTo(0.09 * h, -0.815 * h);
    g.quadraticCurveTo(0.12 * h, -0.81 * h, 0.12 * h, -0.78 * h);
    g.lineTo(0.105 * h, -0.50 * h);
    g.closePath();
    g.fillStyle = B[1];
    g.fill();

    g.beginPath();
    g.moveTo(0.03 * h, -0.50 * h);
    g.lineTo(0.03 * h, -0.815 * h);
    g.lineTo(0.09 * h, -0.815 * h);
    g.quadraticCurveTo(0.12 * h, -0.81 * h, 0.12 * h, -0.78 * h);
    g.lineTo(0.105 * h, -0.50 * h);
    g.closePath();
    g.fillStyle = B[2];
    g.fill();

    arm(-0.125 * h, lerp(sw * 0.22 - 0.04, 0.2, raise), B[1]);

    // Round hair-dark head + ear sliver (no face)
    g.fillStyle = mixHex(C.skin, '#5A3A2A', 0.15);
    g.fillRect(-0.022 * h, -0.85 * h, 0.044 * h, 0.05 * h);
    if (p.hairLong) {
      g.beginPath();
      g.roundRect(-0.07 * h, -0.90 * h, 0.14 * h, 0.17 * h, 0.05 * h);
      g.fillStyle = C.hair;
      g.fill();
    }
    g.beginPath();
    g.arc(0, -0.885 * h, 0.066 * h, 0, TAU);
    g.fillStyle = C.hair;
    g.fill();
    g.beginPath();
    g.ellipse(-0.058 * h, -0.872 * h, 0.012 * h, 0.02 * h, 0, 0, TAU);
    g.fillStyle = C.skin;
    g.fill();

    g.restore();
  }

  // Seated person (shoulders + back of head visible cleanly above low sage seat back)
  function drawSeated(g, p, a = 1) {
    if (a <= 0.01) return;
    const B = tri(p.top, 0.18, 0.26);
    g.save();
    if (a < 1) g.globalAlpha *= a;
    g.beginPath();
    g.moveTo(-0.22, -0.48);
    g.lineTo(-0.23, -0.92);
    g.quadraticCurveTo(-0.22, -1.0, -0.15, -1.01);
    g.lineTo(0.15, -1.01);
    g.quadraticCurveTo(0.22, -1.0, 0.23, -0.92);
    g.lineTo(0.22, -0.48);
    g.closePath();
    g.fillStyle = B[1];
    g.fill();

    g.beginPath();
    g.moveTo(0.05, -0.48);
    g.lineTo(0.05, -1.01);
    g.lineTo(0.15, -1.01);
    g.quadraticCurveTo(0.22, -1.0, 0.23, -0.92);
    g.lineTo(0.22, -0.48);
    g.closePath();
    g.fillStyle = B[2];
    g.fill();

    g.fillStyle = mixHex(C.skin, '#5A3A2A', 0.15);
    g.fillRect(-0.04, -1.07, 0.08, 0.08);
    if (p.hairLong) {
      g.beginPath();
      g.roundRect(-0.12, -1.20, 0.24, 0.24, 0.08);
      g.fillStyle = C.hair;
      g.fill();
    }
    g.beginPath();
    g.arc(0, -1.15, 0.11, 0, TAU);
    g.fillStyle = C.hair;
    g.fill();
    g.restore();
  }

  // Painted Serif Floor Type (landing character-by-character on the 'xy' plane, scale 1.22 -> 1)
  function drawFloorPhrase(iso, t, cfg) {
    const { x, y, z = 0.01, t0, t1, step = 0.008, scale = 1, segments } = cfg;
    const fadeOut = t1 != null ? 1 - ss(seg(t, t1, t1 + 0.06)) : 1;
    if (fadeOut <= 0.005) return;

    const g = iso.g;
    let u = 0;
    let tc = t0;

    for (const [text, kind] of segments) {
      const isAccent = kind === 'A' || kind === 'na';
      const isBig = kind === 'B' || kind === 'A' || kind === 'n' || kind === 'na';
      const fam = isBig ? '"Space Grotesk", sans-serif' : '"DM Sans", sans-serif';
      const sizeM = (isBig ? 1.44 : 0.86) * scale;
      const weight = isBig ? 700 : 500;
      const targetCol = isAccent ? C.accent : (kind === 'soft' ? C.soft : C.ink);
      const ghostCol = isAccent ? C.accentLt : C.ghost;

      g.font = `${weight} 100px ${fam}`;
      for (const ch of text) {
        if (ch === ' ') {
          u += 0.34 * sizeM;
          continue;
        }
        const mw = g.measureText(ch).width;
        const cw = (mw * sizeM) / 100;
        const a = eo(seg(t, tc, tc + 0.024));
        if (a > 0.005) {
          const dk = ss(seg(t, tc + 0.008, tc + 0.038));
          const popSc = lerp(1.22, 1.0, eo(seg(t, tc, tc + 0.028)));
          iso.onPlane(x, y - u, z, 'xy', (g2) => {
            g2.globalAlpha *= a * fadeOut;
            g2.font = `${weight} 100px ${fam}`;
            g2.textBaseline = 'alphabetic';
            g2.fillStyle = mixHex(ghostCol, targetCol, dk);
            const s = sizeM / 100;
            g2.translate(cw * 0.5, -sizeM * 0.36);
            g2.scale(s * popSc, s * popSc);
            g2.translate(-mw * 0.5, (sizeM * 0.36) / s);
            g2.fillText(ch, 0, 0);
          });
        }
        u += cw + 0.03 * sizeM;
        tc += step;
      }
    }
  }

  // Painted flat order arrow on floor pointing along -y (up-right)
  function drawFloorArrow(iso, x, y0, y1, p, col = C.accent, width = 0.22) {
    if (p <= 0.01) return;
    const ye = lerp(y0, y1, eo(p));
    iso.strokeWorld([[x, y0], [x, ye]], 0.015, col, width, 1);
    if (p > 0.16) {
      const dir = y1 < y0 ? -1 : 1;
      const head = 0.52;
      iso.fillPoly([
        iso.P(x, ye + dir * head * 0.9, 0.02),
        iso.P(x - head * 0.65, ye - dir * head * 0.25, 0.02),
        iso.P(x + head * 0.65, ye - dir * head * 0.25, 0.02),
      ], col, ss(seg(p, 0.15, 0.35)));
    }
  }

  // Clean small flat floor caption (used strictly on spacious floor pads, never cramped cubes)
  function drawFloorCaption(iso, x, y, text, col, sizeM = 0.48, a = 1) {
    if (a <= 0.01) return;
    iso.onPlane(x, y, 0.012, 'xy', (pg) => {
      pg.globalAlpha *= a;
      pg.fillStyle = col;
      pg.font = '600 100px "DM Sans", sans-serif';
      pg.textBaseline = 'alphabetic';
      const s = sizeM / 100;
      pg.scale(s, s);
      pg.fillText(text, 0, 0);
    });
  }

  // Deterministic cast of faceless people in 4 muted tops
  const CAST = Array.from({ length: 24 }, (_, i) => ({
    h: 1.66 + ((i * 37) % 10) * 0.014,
    top: TOPS[i % 4],
    legs: LEGS[(i * 3 + 1) % 4],
    skirt: i % 5 === 2 ? LEGS[(i + 2) % 4] : null,
    hairLong: i % 3 === 1
  }));

  // 12 roadmap ideas (6 user-asked, 6 unasked)
  const IDEAS = [
    { asked: false }, { asked: true  }, { asked: false },
    { asked: true  }, { asked: true  }, { asked: false },
    { asked: false }, { asked: true  }, { asked: true  },
    { asked: true  }, { asked: false }, { asked: false }
  ];

  // Calm keyframe camera track along the continuous studio corridor
  function sampleCamera(p, isNarrow) {
    const scaleAdj = isNarrow ? 0.60 : 1.0;
    const xShift = isNarrow ? 0.9 : 0;
    const oy = isNarrow ? 0.50 : 0.52;
    const stops = [
      { p: 0.00, x: 2.5 + xShift, y:  12.2, k: 31.5 * scaleAdj },
      { p: 0.14, x: 2.2 + xShift, y:  10.9, k: 34.0 * scaleAdj },
      { p: 0.27, x: 2.1 + xShift, y:   9.6, k: 33.8 * scaleAdj },
      { p: 0.42, x: 2.0 + xShift, y:  -1.9, k: 34.8 * scaleAdj },
      { p: 0.55, x: 2.0 + xShift, y:  -3.2, k: 34.0 * scaleAdj },
      { p: 0.70, x: 1.9 + xShift, y: -15.4, k: 35.5 * scaleAdj },
      { p: 0.81, x: 2.0 + xShift, y: -16.8, k: 34.0 * scaleAdj },
      { p: 0.93, x: 2.5 + xShift, y: -29.2, k: 30.2 * scaleAdj },
      { p: 1.00, x: 2.6 + xShift, y: -29.7, k: 29.8 * scaleAdj },
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i], b = stops[i + 1];
      if (p <= b.p) {
        const f = ss(seg(p, a.p, b.p));
        return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: 0, k: lerp(a.k, b.k, f), oy };
      }
    }
    const last = stops[stops.length - 1];
    return { x: last.x, y: last.y, z: 0, k: last.k, oy };
  }

  // Render the entire continuous Isometric People Scene for scroll progress p in [0, 1]
  function renderScene(iso, g, w, h, p, timeSec) {
    const isNarrow = w < 760;
    const cam = sampleCamera(p, isNarrow);
    iso.begin(g, w, h, cam);

    // 1. Full-bleed warm apricot paper ground (runs off every edge — zero box, zero vignette)
    g.fillStyle = C.apron;
    g.fillRect(0, 0, w, h);

    // Faint architectural slab grid (2.6m pitch along both isometric axes)
    g.save();
    g.strokeStyle = C.apronJoint;
    g.lineWidth = Math.max(0.8, 0.035 * cam.k);
    for (let gx = -18; gx <= 26; gx += 2.6) {
      const a = iso.P(gx, 26, 0), b = iso.P(gx, -48, 0);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    for (let gy = -48; gy <= 26; gy += 2.6) {
      const a = iso.P(-18, gy, 0), b = iso.P(26, gy, 0);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
    g.restore();

    // Continuous ginger guide lane connecting all 4 weeks along the floor
    iso.floorRect(3.4, 5.1, -37.5, 19.5, 0.002, C.carpet);
    iso.strokeWorld([[3.4, 19.5], [3.4, -37.5]], 0.006, C.carpetEdge, 0.06, 1);
    iso.strokeWorld([[5.1, 19.5], [5.1, -37.5]], 0.006, C.carpetEdge, 0.06, 1);

    // Directional chevrons painted calmly along the walkway
    for (let cy = 17; cy >= -35; cy -= 3.2) {
      iso.strokeWorld([
        [3.92, cy + 0.35],
        [4.25, cy - 0.15],
        [4.58, cy + 0.35]
      ], 0.008, C.carpetEdge, 0.07, 1);
    }

    // Continuous far cut-away studio wall (-x = -3.8) with clerestory windows
    iso.box(-4.2, -37.5, 0, 0.42, 57, 2.35, C.wallIn, { bias: -4 });
    iso.box(-4.22, -37.5, 2.35, 0.46, 57, 0.18, C.green, { bias: -4 });
    for (let wy = 16.5; wy >= -35; wy -= 4.2) {
      iso.box(-3.84, wy - 2.6, 1.05, 0.08, 2.6, 0.95, C.glass, { bias: -3.9 });
    }

    // Low near parapet (kept short so it never occludes people or floor type)
    iso.box(6.6, -37.5, 0, 0.25, 57, 0.26, C.carpetEdge, { bias: -1.5 });

    /* ----------------------------------------------------------------------
       ZONE 1: WEEK 1 — "I listen." (y ∈ [6.2, 16.4])
       Hinged roof lid flips open; 12 idea blocks rise into shape; 6 users walk
       along orthogonal lanes to elevate the 6 user-asked ideas in sage green.
       ---------------------------------------------------------------------- */
    iso.floorRect(-3.6, 3.2, 6.2, 16.4, 0.003, C.carpet);
    iso.strokeWorld([[-3.2, 15.8], [2.8, 15.8], [2.8, 6.8], [-3.2, 6.8], [-3.2, 15.8]],
      0.007, C.ginger, 0.06, eo(seg(p, 0.01, 0.10)));

    const listenReveal = ss(seg(p, 0.07, 0.22));
    IDEAS.forEach((idea, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const bx = -2.6 + col * 1.9;
      const by = 14.3 - row * 2.25;

      // Blocks come into shape in a smooth wave as the lid opens!
      const riseIn = eo(seg(p, 0.005 + idx * 0.004, 0.065 + idx * 0.004));
      const stagger = clamp((listenReveal - idx * 0.036) / 0.52);
      const baseH = lerp(0.02, 0.34, riseIn);
      const targetH = idea.asked ? lerp(baseH, 0.68, eo(stagger)) : lerp(baseH, 0.06, ss(stagger));
      const colFill = idea.asked
        ? (stagger > 0.28 ? C.green : C.greenLt)
        : (stagger > 0.28 ? C.ghost : C.umberSoft);

      // Subtle floor tile under each idea
      iso.floorRect(bx - 0.12, bx + 1.32, by - 0.12, by + 1.32, 0.005,
        idea.asked && stagger > 0.38 ? C.accentLt : C.carpetLane,
        idea.asked && stagger > 0.38 ? 0.62 : 0.78);

      // Pure sculptural Lemo-Opuscar plinth (recessed warm-paper cap on active ideas, zero overflowing text!)
      iso.box(bx, by, 0, 1.2, 1.2, targetH, colFill, {
        capCol: idea.asked && stagger > 0.35 ? C.paper : null,
        capAlpha: 0.24
      });
    });

    // 6 Users walking orthogonally along ginger axes to point at the 6 user-asked ideas
    const askedIndices = IDEAS.map((it, idx) => (it.asked ? idx : -1)).filter((v) => v >= 0);
    askedIndices.forEach((ideaIdx, pi) => {
      const col = ideaIdx % 3;
      const row = Math.floor(ideaIdx / 3);
      const targetX = -2.6 + col * 1.9 + 1.48;
      const targetY = 14.3 - row * 2.25 + 0.62;
      const startX = 4.25;
      const startY = 18.8 - pi * 0.85;

      const walkT = eio(seg(p, 0.02 + pi * 0.016, 0.16 + pi * 0.016));
      let px, py, walking;
      if (walkT < 0.55) {
        const f = walkT / 0.55;
        px = startX;
        py = lerp(startY, targetY, f);
        walking = walkT > 0.01;
      } else {
        const f = (walkT - 0.55) / 0.45;
        px = lerp(startX, targetX, f);
        py = targetY;
        walking = walkT < 0.98;
      }
      const phase = walkT * 18 + pi * 1.7 + (walking ? timeSec * 1.2 : 0);
      iso.bill(px, py, 0, (gg) => drawPerson(gg, CAST[pi], { walking, phase }));
    });

    // Hinged Paper-Flap Cut-Away Roof Lid (STYLE.md Signature Move: Lid Off!)
    const lidOpen = eo(seg(p, 0.00, 0.095));
    const lidSlide = ss(seg(p, 0.08, 0.135));
    if (lidSlide < 0.99) {
      const angle = lidOpen * Math.PI * 0.64;
      const lidW = 7.2;
      const hx = -3.8;
      const hz = 2.45;
      const liftY = lidSlide * 5.2;
      const ex = hx + Math.cos(angle) * lidW;
      const ez = hz + Math.sin(angle) * lidW;
      const colLid = angle > Math.PI * 0.25 ? C.paper : C.wallIn;
      iso.facet([
        [hx, 6.2 - liftY, hz],
        [ex, 6.2 - liftY, ez],
        [ex, 16.4 - liftY, ez],
        [hx, 16.4 - liftY, hz]
      ], colLid, { bias: 8, a: 1 - lidSlide });
    }

    // Floor Type for Week 1 (clear camera-side floor, DPR-safe!)
    drawFloorPhrase(iso, p, {
      x: 8.5, y: 15.0, t0: 0.02, t1: 0.27, step: 0.004, scale: isNarrow ? 0.86 : 0.95,
      segments: [['12', 'B'], [' ideas → ', 's'], ['6', 'A'], [' asked', 's']]
    });

    /* ----------------------------------------------------------------------
       ZONE 2: WEEK 2 — "I question." (y ∈ [-6.4, 3.2])
       Rises cleanly into shape ONLY as camera arrives (p >= 0.22)!
       Persimmon order arrow guides 4 goal-aligned monoliths into clean spaced
       slots while 2 non-essential ideas peel off into the muted Cut bay.
       ---------------------------------------------------------------------- */
    const z2Appear = eo(seg(p, 0.22, 0.31));
    iso.floorRect(-3.6, 3.2, -6.4, 3.2, 0.003, C.carpet);
    if (z2Appear > 0.01) {
      const goalGlow = ss(seg(p, 0.28, 0.42));
      iso.floorRect(-0.8, 2.7, -5.8, 2.5, 0.005, C.greenLt, 0.28 * goalGlow);
      iso.floorRect(-3.3, -1.3, -4.6, 1.8, 0.005, C.ghost, 0.52 * z2Appear);

      // Persimmon Order Arrow growing along the One Goal lane
      drawFloorArrow(iso, 0.95, 2.5, -5.5, seg(p, 0.29, 0.46), C.accent, 0.22);

      // 4 Goal Keepers separate cleanly with generous spacing (zero block overlap!)
      const sortT = eio(seg(p, 0.30, 0.49));
      for (let ki = 0; ki < 4; ki++) {
        const riseK = eo(seg(p, 0.23 + ki * 0.015, 0.31 + ki * 0.015));
        const startY = 1.9 - ki * 1.45;
        const endY = 1.45 - ki * 2.15;
        const bx = lerp(0.15, 0.30, sortT);
        const by = lerp(startY, endY, sortT);
        const hBox = lerp(0.0, lerp(0.42, 0.72, sortT), riseK);

        iso.floorRect(bx - 0.12, bx + 1.42, by - 0.12, by + 1.32, 0.006, C.accent, 0.17 * sortT * riseK);
        iso.box(bx, by, 0, 1.3, 1.2, hBox, C.green, {
          capCol: C.paper,
          capAlpha: 0.28 * riseK
        });

        // Calm user walking up alongside each keeper
        const walkF = seg(p, 0.27 + ki * 0.02, 0.47 + ki * 0.02);
        const py = lerp(3.4 - ki * 0.95, endY + 0.6, eio(walkF));
        const walking = walkF > 0.02 && walkF < 0.96;
        iso.bill(4.25, py, 0, (gg) => drawPerson(gg, CAST[6 + ki], { walking, phase: walkF * 16 + ki, a: z2Appear }));
      }

      // 2 Cut ideas peel gently left into the muted Cut bay and flatten
      for (let ci = 0; ci < 2; ci++) {
        const riseC = eo(seg(p, 0.24 + ci * 0.02, 0.32 + ci * 0.02));
        const bx = lerp(0.15, -2.9, sortT);
        const by = lerp(0.6 - ci * 2.3, -0.6 - ci * 2.5, sortT);
        const hBox = lerp(0.0, lerp(0.46, 0.09, sortT), riseC);
        iso.box(bx, by, 0, 1.2, 1.15, hBox, C.ghost);
      }
    }

    // Floor Type for Week 2
    drawFloorPhrase(iso, p, {
      x: 8.5, y: 2.1, t0: 0.29, t1: 0.56, step: 0.004, scale: isNarrow ? 0.86 : 0.95,
      segments: [['4', 'A'], [' help the goal · ', 's'], ['8', 'B'], [' cut', 'soft']]
    });

    /* ----------------------------------------------------------------------
       ZONE 3: WEEK 3 — "I validate." (y ∈ [-19.8, -10.5])
       Rises cleanly into shape as camera approaches (p >= 0.48)!
       Two cut-away Test Booths: Dashboard (muted/SKIP) vs Weekly email
       (persimmon "Stand Here" rule outline + PASS ✓ + 5-person queue).
       ---------------------------------------------------------------------- */
    const z3Appear = eo(seg(p, 0.48, 0.57));
    iso.floorRect(-3.6, 3.2, -19.8, -10.5, 0.003, C.carpet);

    if (z3Appear > 0.01) {
      const boothFailT = ss(seg(p, 0.60, 0.72));
      const boothPassT = ss(seg(p, 0.62, 0.76));

      // Low sage partition walls rise cleanly out of the floor
      iso.box(-3.2, -14.2, 0, 5.2, 0.24, 1.15 * z3Appear, C.greenMid, { bias: -0.6 });
      iso.box(-3.2, -19.5, 0, 5.2, 0.24, 1.15 * z3Appear, C.green, { bias: -0.6 });

      // Booth A pad (Dashboard — dims as tester walks away)
      iso.floorRect(-2.6, 2.2, -13.7, -11.0, 0.006, mixHex(C.carpetLane, C.ghost, boothFailT), z3Appear);
      iso.box(-2.2, -13.1, 0, 1.65, 1.45, lerp(0.76, 0.22, boothFailT) * z3Appear,
        boothFailT > 0.45 ? C.umberSoft : C.greenMid);
      // Spacious floor plaque cleanly outside Booth A cube
      drawFloorCaption(iso, 0.05, -11.35, 'Dashboard', boothFailT > 0.45 ? C.soft : C.ink, 0.42, z3Appear * 0.9);

      // Booth B pad (Weekly email — persimmon "Stand Here" rule outline illuminates!)
      iso.floorRect(-2.6, 2.2, -19.0, -16.1, 0.006, mixHex(C.carpetLane, C.accentLt, boothPassT * 0.42), z3Appear);
      iso.strokeWorld([[-2.6, -16.1], [2.2, -16.1], [2.2, -19.0], [-2.6, -19.0], [-2.6, -16.1]],
        0.012, C.accent, 0.11, boothPassT);
      iso.box(-2.2, -18.3, 0, 1.65, 1.45, lerp(0.62, 0.94, boothPassT) * z3Appear, C.green, {
        capCol: C.paper,
        capAlpha: 0.28 * boothPassT
      });
      // Clean floor plaque along Booth B's front-left red edge (100% clear of the user queue!)
      iso.onPlane(-2.05, -15.45, 0.012, 'xy', (pg) => {
        pg.globalAlpha *= z3Appear;
        pg.rotate(Math.PI / 2);
        pg.fillStyle = C.accent;
        pg.font = '600 100px "DM Sans", sans-serif';
        pg.textBaseline = 'alphabetic';
        const s = 0.44 / 100;
        pg.scale(s, s);
        pg.fillText('Weekly email', 0, 0);
      });

      // Isometric wall status displays (DPR-safe onPlane 'yz'!)
      const signH = 0.62 * z3Appear;
      iso.box(-3.68, -13.1, 1.24, 0.12, 1.55, signH, C.screen, {
        bias: -2,
        decal: () => {
          if (z3Appear < 0.6) return;
          iso.onPlane(-3.54, -11.75, 1.48, 'yz', (pg) => {
            pg.globalAlpha *= ss(seg(z3Appear, 0.6, 1.0));
            pg.fillStyle = boothFailT > 0.45 ? C.accentLt : C.ginger;
            pg.font = '600 22px "JetBrains Mono", monospace';
            pg.scale(0.016, 0.016);
            pg.fillText(boothFailT > 0.45 ? 'SKIP' : 'TEST A', 0, 0);
          });
        }
      });
      iso.box(-3.68, -18.3, 1.24, 0.12, 1.55, signH, C.screen, {
        bias: -2,
        decal: () => {
          if (z3Appear < 0.6) return;
          iso.onPlane(-3.54, -16.95, 1.48, 'yz', (pg) => {
            pg.globalAlpha *= ss(seg(z3Appear, 0.6, 1.0));
            pg.fillStyle = boothPassT > 0.45 ? '#8FE5B4' : C.ginger;
            pg.font = '600 22px "JetBrains Mono", monospace';
            pg.scale(0.016, 0.016);
            pg.fillText(boothPassT > 0.45 ? 'PASS ✓' : 'TEST B', 0, 0);
          });
        }
      });

      // 5 Test users queuing cleanly at 0.72m spacing inside Booth B (clear of floor label!)
      for (let qi = 0; qi < 5; qi++) {
        const qWalk = eio(seg(p, 0.54 + qi * 0.024, 0.72 + qi * 0.024));
        const targetX = 0.92 + qi * 0.72;
        const targetY = -17.65;
        let ux, uy, walking;
        if (qWalk < 0.58) {
          const f = qWalk / 0.58;
          ux = 4.25;
          uy = lerp(-9.5 - qi * 0.85, targetY, f);
          walking = qWalk > 0.01;
        } else {
          const f = (qWalk - 0.58) / 0.42;
          ux = lerp(4.25, targetX, f);
          uy = targetY;
          walking = qWalk < 0.96;
        }
        iso.bill(ux, uy, 0, (gg) => drawPerson(gg, CAST[10 + qi], { walking, phase: qWalk * 17 + qi, a: z3Appear }));
      }

      // 1 tester checking Booth A and moving on
      const failWalk = eio(seg(p, 0.55, 0.74));
      const fx = failWalk < 0.45 ? lerp(4.25, 0.9, failWalk / 0.45) : lerp(0.9, 4.25, (failWalk - 0.45) / 0.55);
      const fy = failWalk < 0.45 ? -12.35 : lerp(-12.35, -15.0, (failWalk - 0.45) / 0.55);
      iso.bill(fx, fy, 0, (gg) => drawPerson(gg, CAST[16], { walking: failWalk > 0.02 && failWalk < 0.96, phase: failWalk * 18, a: z3Appear }));
    }

    // Floor Type for Week 3
    drawFloorPhrase(iso, p, {
      x: 8.5, y: -11.4, t0: 0.55, t1: 0.81, step: 0.004, scale: isNarrow ? 0.86 : 0.95,
      segments: [['2', 'B'], [' tested · ', 's'], ['1', 'A'], [' passes', 's']]
    });

    /* ----------------------------------------------------------------------
       ZONE 4: WEEK 4 — "We start." (y ∈ [-36.5, -24.2])
       Rises cleanly ONLY when entering Week 4 (p >= 0.73) — zero clash behind
       the top-right Week pills during Week 3!
       Winning pavilion fills via 4-colour Weave Fill + Floor Verdict Bars.
       ---------------------------------------------------------------------- */
    const z4Appear = eo(seg(p, 0.73, 0.82));
    iso.floorRect(-3.6, 3.2, -36.5, -24.2, 0.003, C.carpet);

    if (z4Appear > 0.01) {
      const liveT = ss(seg(p, 0.76, 0.94));

      // Pavilion border draws cleanly around the launch seating
      iso.strokeWorld([[-3.1, -25.2], [2.6, -25.2], [2.6, -34.2], [-3.1, -34.2], [-3.1, -25.2]],
        0.01, C.green, 0.08, eo(seg(p, 0.74, 0.83)));

      // Winning Product Stage ("WEEKLY EMAIL · LIVE") rises smoothly into shape!
      iso.box(-2.8, -33.2, 0, 1.5, 7.2, lerp(0.55, 0.96, liveT) * z4Appear, C.green, {
        decal: (g2, dx, dy, dz) => {
          if (z4Appear < 0.55) return;
          iso.onPlane(dx + 0.92, dy + 6.45, dz + 0.006, 'xy', (pg) => {
            pg.globalAlpha *= ss(seg(z4Appear, 0.55, 0.95));
            pg.fillStyle = C.paper;
            pg.font = '700 24px "Space Grotesk", sans-serif';
            pg.scale(0.022, 0.022);
            pg.fillText('WEEKLY EMAIL  ·  LIVE', 0, 0);
          });
        }
      });

      // Persimmon Order Arrow sweeping into the launch pavilion
      drawFloorArrow(iso, 4.25, -23.0, -29.2, seg(p, 0.76, 0.88), C.accent, 0.22);

      // 3 rows × 4 low sage seats rise in ripple + 4-colour Weave Fill of seated users
      let seatNum = 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const sx = -0.3 + r * 1.15;
          const sy = -26.4 - c * 1.75;
          const seatRise = eo(seg(p, 0.74 + seatNum * 0.006, 0.81 + seatNum * 0.006));
          if (seatRise > 0.01) {
            iso.box(sx, sy, 0, 0.56, 0.72, 0.36 * seatRise, C.greenLt, { bias: -0.1 });
            iso.box(sx + 0.44, sy, 0.36 * seatRise, 0.12, 0.72, 0.34 * seatRise, C.greenMid, { bias: -0.15 });
          }

          const weaveOrder = ((r + c) % 2 === 0 ? 0 : 6) + Math.floor(seatNum / 2);
          const seatAlpha = eo(seg(p, 0.80 + weaveOrder * 0.010, 0.85 + weaveOrder * 0.010));
          if (seatAlpha > 0.02) {
            const person = CAST[(seatNum * 5 + 3) % CAST.length];
            iso.bill(sx + 0.24, sy + 0.36, 0.22, (gg) => drawSeated(gg, person, seatAlpha), 0.12);
          }
          seatNum++;
        }
      }

      // Native Move: Proportional Verdict Bars painted directly on the clear apron (12 vs 1!)
      const barT = eo(seg(p, 0.82, 0.94));
      const bracketT = ss(seg(p, 0.91, 0.98));
      if (barT > 0.01) {
        const barY0 = -24.8;
        const barLen12 = 9.6 * barT;
        const barLen1 = (9.6 / 12) * barT;

        iso.floorRect(6.4, 7.25, barY0 - barLen12, barY0, 0.008, C.ink);
        iso.floorRect(7.65, 8.5, barY0 - barLen1, barY0, 0.008, C.accent);

        if (bracketT > 0.01) {
          const bStart = barY0 - barLen1 - 0.18;
          const bEnd = barY0 - barLen12;
          iso.strokeWorld([
            [8.05, bStart],
            [8.85, bStart],
            [8.85, bEnd],
            [8.05, bEnd]
          ], 0.012, C.soft, 0.065, bracketT, [0.22, 0.18]);
        }
      }
    }

    // Floor Type for Week 4 (DPR-safe on clear foreground paper!)
    drawFloorPhrase(iso, p, {
      x: isNarrow ? 10.1 : 10.6, y: -24.5, t0: 0.81, t1: null, step: 0.004, scale: isNarrow ? 0.84 : 0.98,
      segments: [['12', 'B'], [' in · ', 's'], ['1', 'A'], [' worth building', 's']]
    });

    // Flush painter's-sorted solids & people!
    iso.flush();
  }

  /* ------------------------------------------------------------------------
     Mount Scroll-Driven Isometric People Scene into #month
     ------------------------------------------------------------------------ */
  function initIsoMonth() {
    const sec = document.getElementById('month');
    const canvas = document.getElementById('isoMonthCanvas');
    if (!sec || !canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const iso = new IsoRenderer();

    const weekBtns = Array.from(sec.querySelectorAll('.iso-wk-btn'));
    const subPanels = Array.from(sec.querySelectorAll('.iso-sub-cue'));
    const progressEl = document.getElementById('isoProgressFill');

    const WEEK_STOPS = [0.16, 0.44, 0.72, 0.96];
    let manualP = 0.0; // starts at 0 so mobile also sees the roof lid smoothly open into Week 1!
    let smoothP = 0.0;
    let activeWeek = -1;
    let mobileIntroDone = false;

    function syncWeekUI(p) {
      const wk = p < 0.27 ? 0 : p < 0.54 ? 1 : p < 0.79 ? 2 : 3;
      if (progressEl) {
        progressEl.style.transform = `scaleX(${clamp(0.10 + p * 0.90).toFixed(4)})`;
      }
      if (wk === activeWeek) return;
      activeWeek = wk;
      weekBtns.forEach((b, i) => {
        const on = i === wk;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      subPanels.forEach((panel, i) => {
        panel.classList.toggle('is-active', i === wk);
        panel.hidden = i !== wk;
      });
    }

    // Click W1..W4 pills: scrolls smoothly on desktop or scrubs cleanly on mobile
    weekBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        mobileIntroDone = true;
        manualP = WEEK_STOPS[i];
        if (window.innerWidth > 900 && !prefersReduced) {
          const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight);
          const top = sec.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: top + WEEK_STOPS[i] * scrollable, behavior: 'smooth' });
        }
      });
    });

    // Touch horizontal swipe on mobile canvas lets users scrub effortlessly between weeks
    let touchX = null;
    canvas.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 900) return;
      touchX = e.touches[0].clientX;
    }, { passive: true });
    canvas.addEventListener('touchend', (e) => {
      if (window.innerWidth > 900 || touchX == null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) {
        mobileIntroDone = true;
        const nextWk = clamp((activeWeek < 0 ? 0 : activeWeek) + (dx < 0 ? 1 : -1), 0, 3);
        manualP = WEEK_STOPS[nextWk];
      }
    }, { passive: true });

    let cw = 1280, ch = 720;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      cw = Math.max(320, Math.round(rect.width));
      ch = Math.max(320, Math.round(rect.height));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { resize(); });
    }

    syncWeekUI(0);

    function frame(now) {
      const rect = sec.getBoundingClientRect();
      const inView = rect.bottom > -240 && rect.top < window.innerHeight + 240;

      if (inView) {
        let targetP = manualP;
        if (window.innerWidth > 900 && !prefersReduced) {
          const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight);
          targetP = clamp(-rect.top / scrollable, 0, 1);
        } else if (!mobileIntroDone && rect.top < window.innerHeight * 0.65) {
          // On mobile first arrival, animate smoothly from lid-closed -> Week 1 settled!
          mobileIntroDone = true;
          manualP = WEEK_STOPS[0];
          targetP = manualP;
        }
        smoothP = prefersReduced ? targetP : lerp(smoothP, targetP, 0.085);
        syncWeekUI(smoothP);
        renderScene(iso, ctx, cw, ch, smoothP, now * 0.001);
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  initIsoMonth();
})();
