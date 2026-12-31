/* KidsPlaybox 互動貼紙故事宣告式 KIT 執行期（40 篇故事共用，包於 IIFE 避免遮蔽 engine.js 音效 FX） */
(() => {
  const m = (e, a, b) => e >= a && e < b;
  const hopA = (e, a, b, n, h) => (e > a && e < b ? Math.abs(Math.sin(((e - a) / (b - a)) * Math.PI * n)) * h : 0);
  const wig = (e, a, b, h, sp = 26) => (m(e, a, b) ? Math.sin((e - a) * sp) * h * hump(a, a + 0.15, b - 0.2, b, e) : 0);
  const word = (A, t, x, y, k, sz = 52, col = '#fffaf0', bg = '#c8502e') => {
    if (k <= 0 || thumb) return;
    const c = A.c;
    c.save();
    c.globalAlpha *= clamp(k * 2);
    c.translate(x, y);
    const z = 0.6 + 0.4 * ss(0, 1, k);
    c.scale(z, z);
    c.font = `${sz}px "PingFang TC","Noto Sans TC",sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(t).width + sz * 0.9;
    const h = sz * 1.55;
    c.fillStyle = bg;
    c.beginPath();
    if (c.roundRect) c.roundRect(-w / 2, -h / 2, w, h, h / 2);
    else c.rect(-w / 2, -h / 2, w, h);
    c.fill();
    c.fillStyle = col;
    c.fillText(t, 0, sz * 0.05);
    c.restore();
  };
  const COL = {
    gold: ['#4a2a24', '#ffe39a'],
    blue: ['#fffaf0', '#2a7ab8'],
    red: ['#fffaf0', '#c8502e'],
    green: ['#fffaf0', '#4f7a52'],
  };
  const fade = (A, a, f) => {
    if (a <= 0 || thumb) return;
    A.c.save();
    A.c.globalAlpha *= clamp(a);
    f();
    A.c.restore();
  };
  const FX = {
    word: (A, f, t, x, y, a, b, col = 'red') => word(A, t, x, y, hump(a, a + 0.3, b - 0.5, b, f), 52, ...COL[col]),
    hearts: (A, t, x, y, a, b) => {
      if (!m(t, a, b)) return;
      for (let i = 0; i < 4; i++) {
        const k = ((t - a) * 0.6 + i / 4) % 1;
        fade(A, Math.sin(k * Math.PI) * hump(a, a + 0.3, b - 0.3, b, t), () => A.put('heart', x + Math.sin(k * 5 + i * 2) * 30 + (i - 1.5) * 50, y - k * 150, 0.8 + k * 0.4));
      }
    },
    drops: (A, t, x, y, a, b) => {
      if (!m(t, a, b)) return;
      for (let i = 0; i < 7; i++) {
        const k = ((t - a) * 1.4 + i / 7) % 1;
        const g = i / 3 - 1;
        fade(A, (1 - k * k) * hump(a, a + 0.1, b - 0.2, b, t), () => A.put('drop', x + g * k * 100, y - Math.sin(k * Math.PI) * 130 * (1 - Math.abs(g) * 0.4), 1.6, g * 60 * k));
      }
    },
    dust: (A, t, x, y, a, b) => {
      if (!m(t, a, b)) return;
      for (let i = 0; i < 4; i++) {
        const k = ((t - a) * 1.1 + i / 4) % 1;
        const g = i % 2 ? 1 : -1;
        fade(A, (1 - k) * hump(a, a + 0.1, b - 0.2, b, t), () => A.put('dust', x + g * (30 + k * 110), y - k * 30 - (i > 1 ? 14 : 0), 0.6 + k * 0.4));
      }
    },
    notes: (A, t, x, y, a, b) => {
      if (!m(t, a, b)) return;
      for (let i = 0; i < 3; i++) {
        const k = ((t - a) * 0.8 + i / 3) % 1;
        fade(A, Math.sin(k * Math.PI), () => A.put('note', x + i * 50 - 50 + Math.sin(k * 6) * 14, y - k * 130, 0.6, Math.sin(k * 5) * 14));
      }
    },
    spark: (A, t, x, y, a, b, r = 120) => {
      if (!m(t, a, b)) return;
      for (let i = 0; i < 6; i++) {
        const k = ((t - a) * 0.9 + i / 6) % 1;
        const g = i * 1.047;
        fade(A, Math.sin(k * Math.PI) * hump(a, a + 0.3, b - 0.3, b, t), () => A.put('spark', x + Math.cos(g) * r * (0.5 + k * 0.5), y + Math.sin(g) * r * 0.6 * (0.5 + k * 0.5), 0.7 + k * 0.5));
      }
    },
    confetti: (A, t, a, b) => {
      if (!m(t, a, b) || thumb) return;
      const c = A.c;
      const cols = ['#d8382a', '#ffd04a', '#3a8ac4', '#4a9a4a', '#f2607a'];
      c.save();
      c.globalAlpha *= hump(a, a + 0.3, b - 0.6, b, t);
      for (let i = 0; i < 46; i++) {
        const x = 640 + ((i * 173.3) % 720) + Math.sin(t * 3 + i) * 14;
        const y = 200 + ((i * 89 + (t - a) * 230) % 640);
        c.save();
        c.translate(x, y);
        c.rotate(t * 3 + i);
        c.fillStyle = cols[i % 5];
        c.fillRect(-9, -5, 18, 10);
        c.restore();
      }
      c.restore();
    },
  };
  const PROP = {
    cloud: [{ hop: 20, fx: ['puff'] }, 0.7],
    bfly: [{ id2: 'bfly.b', hop: 50, fx: ['note'] }, 0.55],
    bird: [{ id2: 'bird.f', hop: 34, fx: ['tweet'] }, 0.55],
    sun: [{ id2: 'sun.o', hop: 18, fx: ['note'] }, 0.8],
  };
  const frame = (o, t) => {
    if (!o || t < 0) return 0;
    if (o.seq) {
      let r = 0;
      for (const [s, img] of o.seq) if (t >= s) r = img;
      return t < (o.end ?? 5.4) ? r : 0;
    }
    if (!o.p) return 0;
    const [a, b] = o.w || [0.2, 2.1];
    return m(t, a, b) ? o.p[Math.floor((t - a) * (o.sp || 3)) % o.p.length] : 0;
  };
  const key = (k, t) => {
    if (!k || t <= k[0][0] || t >= k[k.length - 1][0]) return [0, 0, 1, 0];
    let i = 1;
    while (k[i][0] < t) i++;
    const A = k[i - 1];
    const B = k[i];
    const u = ss(A[0], B[0], t);
    const v = (j) => {
      const d = j === 3 ? 1 : 0;
      return (A[j] ?? d) + ((B[j] ?? d) - (A[j] ?? d)) * u;
    };
    return [v(1), v(2), v(3), v(4)];
  };
  const move = (o, t) => {
    if (!o || t < 0) return [0, 0, 1, 0];
    const [dx, dy, k, r] = key(o.kf, t);
    let y = dy;
    let q = r;
    if (o.hop) {
      const [n, h, a = 0.2, b = 1.4] = o.hop;
      y -= hopA(t, a, b, n, h);
    }
    if (o.wig) {
      const [d, a = 0.2, b = 1.8] = o.wig;
      q += wig(t, a, b, d, 10);
    }
    return [dx, y, k, q];
  };
  const playAll = (s) => {
    for (const [n, ts, f] of s || []) for (const t of ts) later(t, () => play(n, f));
  };

  window.KIT = function KIT(S) {
    const sk = S.seek;
    BOOK({
      side: S.side,
      tray: S.tray,
      pages: S.pages.map((P) => {
        const st = {};
        for (const [id, o] of Object.entries(P.st)) {
          st[id] = {
            img: o.img,
            x: o.x,
            y: o.y ?? 996,
            s: (o.s ?? 0.62) * 1.14,
            ts: o.ts || 1,
            T: o.T || 2.4,
            go: () => playAll(o.snd || [['blip', [0.3]]]),
          };
        }
        const one = (A, d, f) => {
          const fr = frame(d.f, f);
          const [dx, dy, k, r] = move(d.f, f);
          A.put(fr || d.img, d.x + dx, (d.y ?? 996) + dy, (d.s ?? 0.62) * 1.14 * k, r);
        };
        return {
          bg: P.bg,
          FT: P.FT || 6,
          sk: { img: sk[0], hap: sk[1], x: P.sk[0], y: P.sk[1] ?? 1004, s: sk[2] },
          st,
          fgo: () => playAll((P.snd || []).concat([['win', [5]]])),
          draw(A) {
            const f = A.f;
            for (const [n, i, x, y, s] of (P.air || []).map((a, idx) => [a[0], a[0] + idx, a[1], a[2], a[3]])) {
              const [o, d] = PROP[n];
              const mv = n === 'cloud'
                ? [Math.sin(A.t * 0.12 + x) * 10, 0]
                : n === 'bfly'
                  ? [Math.sin(A.t * 0.8 + x) * 16, Math.sin(A.t * 1.9 + x) * 12]
                  : [0, 0];
              if (n === 'sun') A.put('sunr', x, y, s || d, thumb ? 0 : Math.sin(A.t * 0.3) * 8);
              A.sc(i, n, x + mv[0], y + mv[1], s || d, o);
            }
            for (const d of P.dec || []) if (!d.front) one(A, d, f);
            A.seek();
            for (const [id, o] of Object.entries(P.st)) {
              const e = A.e(id);
              const fr = frame(o.a, e) || frame(o.f, f);
              const a = move(o.a, e);
              const b = move(o.f, f);
              A.item(id, { id: fr, dx: a[0] + b[0], dy: a[1] + b[1], k: a[2] * b[2], r: a[3] + b[3] });
            }
            for (const d of P.dec || []) if (d.front) one(A, d, f);
            for (const [n, ...a] of P.fx || []) {
              if (n === 'confetti') FX.confetti(A, f, ...a);
              else if (n === 'word') FX.word(A, f, ...a);
              else FX[n](A, f, ...a);
            }
          },
        };
      }),
    });
  };
})();
