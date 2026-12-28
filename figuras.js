// Muñecos animados. Cada figura es una función de t (0 = inicio, 1 = final del movimiento)
// que devuelve el SVG en un lienzo de 200 x 160 con el suelo en y = 150.
const Figuras = (() => {
  const SKIN = '#d9976a', SKIN2 = '#b97a50', TOP = '#2b2e35', LEG = '#4b515d', LEG2 = '#353a44', HAIR = '#3a2417',
    SHOE = '#ffffff', FRAME = '#8b929e', PAD = '#ffffff', IRON = '#24262b', M = 'var(--m)';
  const ARM = [26, 24], LEGS = [30, 29], RAD = Math.PI / 180;
  const n = v => Math.round(v * 10) / 10;
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t;
  const pol = (p, deg, r) => [p[0] + r * Math.cos(deg * RAD), p[1] + r * Math.sin(deg * RAD)];
  const line = (pts, w, c, x = '') => `<polyline points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const dot = (p, r, c, x = '') => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="${c}" ${x}/>`;
  const box = (x, y, w, h, c, r = 3) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${c}"/>`;
  const oval = (p, rx, ry, a, c) => `<ellipse rx="${rx}" ry="${ry}" fill="${c}" transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)})"/>`;
  const shape = (pts, c) => `<polygon points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`;

  // Codo o rodilla: articulación intermedia para dos huesos de longitud fija.
  const joint = (a, b, [l1, l2], side) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01;
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * side;
    const ux = dx / d, uy = dy / d;
    return [a[0] + ux * k - uy * h, a[1] + uy * k + ux * h];
  };
  // Músculo sobre un hueso, desplazado hacia un lado.
  const belly = (a, b, side, w = 5.5, off = 2.4) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = -(b[1] - a[1]) / d * off * side, oy = (b[0] - a[0]) / d * off * side;
    const f = q => { const p = mix(a, b, q); return [p[0] + ox, p[1] + oy]; };
    return line([f(.22), f(.78)], w, M);
  };
  const arm = (s, e, h, far) => line([s, e], far ? 8 : 9.5, far ? SKIN2 : SKIN) + line([e, h], far ? 7 : 8, far ? SKIN2 : SKIN) + dot(h, far ? 4.2 : 4.8, far ? SKIN2 : SKIN);
  const leg = (h, k, f, far, toe = 0) => line([h, k], far ? 12 : 13.5, far ? LEG2 : LEG) + line([k, f], far ? 8 : 9, far ? SKIN2 : SKIN)
    + line([pol(f, toe + 90, 1.5), pol(pol(f, toe + 90, 1.5), toe, 9)], 6.5, far ? '#d5d8de' : SHOE);
  const head = (p, back) => dot(p, 9.5, SKIN) + (back ? dot([p[0], p[1] - .5], 9.6, HAIR) : '');
  const sideHead = (p, tilt = 0) => `<g transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(tilt)})"><circle r="9.5" fill="${SKIN}"/><path d="M9 -3A9.5 9.5 0 1 0 -6 7.4C-4.500 3 -4 -1 0 -3.500Z" fill="${HAIR}"/><circle cx="9.300" cy="1.500" r="1.800" fill="${SKIN}"/></g>`;
  const torso = (s, h) => line([s, h], 18, TOP) + line([mix(s, h, .78), h], 17, LEG);
  const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;

  // Material
  const floor = `<rect x="8" y="150" width="184" height="3" rx="1.500" fill="#00000022"/>`;
  const dumbbell = (p, a = 0, s = 1) => `<g transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(a)}) scale(${s})"><rect x="-9" y="-2" width="18" height="4" fill="${FRAME}"/><rect x="-15" y="-7.500" width="7" height="15" rx="2" fill="${IRON}"/><rect x="8" y="-7.500" width="7" height="15" rx="2" fill="${IRON}"/></g>`;
  const disc = (p, r) => dot(p, r, IRON) + dot(p, r * .62, '#3d414a') + dot(p, r * .2, FRAME);
  const wire = (...p) => line(p, 1.6, IRON);
  const steel = (...p) => line(p, 5, FRAME);
  const pad = (a, b, w = 9) => line([a, b], w + 2, '#00000018') + line([a, b], w, PAD);
  const stack = (x, t, top = 12) => { // torre con placas que suben
    const y = 116 - t * 26; let s = line([[x - 11, top], [x - 11, 149]], 3.5, FRAME) + line([[x + 11, top], [x + 11, 149]], 3.5, FRAME) + line([[x - 11, top], [x + 11, top]], 5, FRAME) + wire([x, top], [x, y]);
    for (let i = 0; i < 2; i++) s += box(x - 9, y + i * 7, 18, 6, IRON, 1.5);
    for (let i = 2; i < 5; i++) s += box(x - 9, 116 + i * 7, 18, 6, IRON, 1.5);
    return s;
  };

  // Cuerpo de perfil mirando a la derecha
  const side = o => {
    const { s, h } = o, up = angle(h, s);
    const eN = o.eN || joint(s, o.hN, ARM, o.elbow ?? 1), eF = o.eF || (o.hF && joint(s, o.hF, ARM, o.elbowF ?? o.elbow ?? 1));
    // De pie, la pierna casi estirada
    const bones = f => { const d = Math.hypot(f[0] - h[0], f[1] - h[1]) * (o.up ? 1.012 : 0); return d ? [d * .51, d * .49] : LEGS; };
    const kN = o.kN || joint(h, o.fN, bones(o.fN), o.knee ?? -1), kF = o.kF || (o.fF && joint(h, o.fF, bones(o.fF), o.knee ?? -1));
    const m = o.m || '', q = pol(mix(s, h, .3), up + 90, 5), b = pol(mix(s, h, .45), up - 90, 5.5);
    return (o.hF ? arm(s, eF, o.hF, true) + (o.gripF || '') : '') + (o.fF ? leg(h, kF, o.fF, true, o.toeF ?? o.toe) : '')
      + line([s, pol(s, up + (o.nod || 0), 11)], 7, SKIN2) + torso(s, h)
      + (m.includes('pecho') ? oval(q, 9, 4.5, up, M) : '') + (m.includes('dorsal') ? oval(b, 12, 4.5, up, M) : '')
      + leg(h, kN, o.fN, false, o.toe)
      + (m.includes('cuad') ? belly(h, kN, -1, 6.5, 3) : '') + (m.includes('femoral') ? belly(h, kN, 1, 6.5, 3) : '')
      + (m.includes('gluteo') ? dot(pol(h, up - 100, 3), 7, M) : '') + (m.includes('gemelo') ? belly(mix(kN, o.fN, -.1), mix(kN, o.fN, .8), 1, 6, 2.5) : '')
      + (o.mid || '') + sideHead(pol(s, up + (o.nod || 0), 16), up + 90 + (o.nod || 0)) + (o.over || '') + arm(s, eN, o.hN)
      + (m.includes('triceps') ? belly(s, eN, o.tri ?? 1) : '') + (m.includes('biceps') ? belly(s, eN, -(o.tri ?? 1)) : '')
      + (m.includes('hombro') ? dot(s, 6.5, M) : '') + (o.grip || '');
  };

  // Cuerpo de frente (o de espaldas). Los brazos se dan del lado izquierdo y se reflejan en x = 100.
  const mir = p => [200 - p[0], p[1]];
  const front = o => {
    const s = [85, o.sy], h = [92, o.sy + 40], S = mir(s), H = mir(h), m = o.m || '';
    const L = o.arm, Rr = o.armR || [mir(L[0]), mir(L[1])];
    const legs = o.seat ? leg2([92, h[1]], [80, h[1] + 7], [80, 144]) : leg2(h, [89, h[1] + 29], [87, 144]);
    const arms = arm(s, L[0], L[1]) + arm(S, Rr[0], Rr[1]);
    const T = shape([[s[0] + 1, s[1] + 1], [S[0] - 1, S[1] + 1], [H[0] - 1, H[1]], [h[0] + 1, h[1]]], TOP) + shape([[h[0], h[1] - 3], [H[0], H[1] - 3], [H[0], H[1] + 1], [h[0], h[1] + 1]], LEG);
    let mm = '';
    if (m.includes('pecho')) mm += oval([92.5, o.sy + 11], 7.5, 5.5, -8, M) + oval([107.5, o.sy + 11], 7.5, 5.5, 8, M);
    if (m.includes('dorsal')) mm += oval([90, o.sy + 19], 5, 13, -12, M) + oval([110, o.sy + 19], 5, 13, 12, M);
    const sh = m.includes('hombro') ? dot(s, 7, M) + dot(S, 7, M) : m.includes('hombroD') ? dot(S, 7.5, M) : '';
    return (o.armsBehind ? arms + (o.behind || '') : '') + legs + line([[100, o.sy], [100, o.sy - 9]], 8, SKIN2) + T + mm + (o.armsBehind ? '' : '') + head([100, o.sy - 17], o.back)
      + (o.back ? '' : `<path d="M90.500 ${o.sy - 18}a9.500 9.500 0 0 1 19 0q-9.500 -6 -19 0z" fill="${HAIR}"/>`) + (o.armsBehind ? '' : (o.under || '') + arms) + sh;
  };
  const leg2 = (h, k, f) => [0, 1].map(i => { const g = i ? mir : p => p; return line([g(h), g(k)], 13, LEG) + line([g(k), g(f)], 9, SKIN) + oval([g(f)[0], 147], 6.5, 3.6, 0, SHOE); }).join('');
  const seatFront = y => box(76, y + 42, 48, 8, PAD, 4) + steel([100, y + 52], [100, 148]) + steel([84, 148], [116, 148]);

  const F = {
    pressInclinado: t => {
      const h = [94, 118], s = pol(h, -140, 42), a = mix([74, 76], [66, 44], t);
      return steel([70, 112], [62, 148]) + steel([104, 128], [112, 148]) + steel([52, 148], [122, 148]) + pad([95, 128], [116, 126]) + pad([88, 126], [45, 90])
        + side({ s, h, hF: [a[0] + 6, a[1] - 1], hN: a, fN: [136, 145], fF: [142, 145], elbow: -1, m: 'pecho', gripF: dumbbell([a[0] + 6, a[1] - 1]), grip: dumbbell(a, 0, 1.1) });
    },
    pressSentado: t => {
      const h = [78, 112], s = [76, 71], a = mix([96, 88], [121, 90], t);
      return stack(34, t) + steel([45, 20], [112, 20]) + steel([112, 20], [a[0] + 6, a[1] - 6]) + dot([112, 20], 5, IRON) + pad([65, 64], [66, 108]) + pad([70, 124], [98, 124]) + steel([84, 130], [84, 148]) + steel([44, 148], [104, 148])
        + side({ s, h, hF: [a[0] + 2, a[1] - 3], hN: a, fN: [110, 145], fF: [116, 145], elbow: 1, m: 'pecho', over: line([[a[0] + 5, a[1] - 9], [a[0] + 1, a[1] + 8]], 5, IRON) });
    },
    pecDeck: t => {
      const e = mix([62, 72], [74, 90], t), h = mix([42, 62], [85, 74], t), y = 66;
      return [0, 1].map(i => { const g = i ? mir : p => p; return steel(g([100, 18]), g([h[0], 18]), g([h[0], 48])); }).join('') + dot([100, 18], 6, IRON) + pad([100, 58], [100, 104], 26) + seatFront(y)
        + front({ sy: y, seat: 1, arm: [e, h], m: 'pecho', under: '' }) + [h, mir(h)].map(p => line([[p[0], 48], [p[0], p[1] + 10]], 5, IRON) + dot(p, 4.8, SKIN)).join('');
    },
    pecDeckInverso: t => {
      const e = mix([76, 72], [61, 66], t), h = mix([92, 66], [38, 62], t), y = 66;
      return [0, 1].map(i => { const g = i ? mir : p => p; return steel(g([100, 18]), g([h[0], 18]), g([h[0], 44])) + line([g([h[0], 44]), g([h[0], h[1] + 9])], 5, IRON); }).join('') + dot([100, 18], 6, IRON) + pad([100, 62], [100, 100], 30) + seatFront(y)
        + front({ sy: y, seat: 1, arm: [e, h], m: 'hombro', back: 1, armsBehind: 1 });
    },
    pressMilitar: t => {
      const e = mix([66, 88], [73, 47], t), h = mix([64, 63], [76, 23], t), y = 70;
      return [0, 1].map(i => { const g = i ? mir : p => p; return steel(g([36, 148]), g([36, 60])) + steel(g([36, 78]), g([48, h[1]]), g([h[0], h[1]])) + dot(g([36, 78]), 5, IRON); }).join('') + steel([28, 148], [172, 148]) + pad([100, 50], [100, 106], 28) + seatFront(y)
        + front({ sy: y, seat: 1, arm: [e, h], m: 'hombro' }) + [h, mir(h)].map(p => line([[p[0] - 8, p[1]], [p[0] + 8, p[1]]], 5, IRON) + dot(p, 4.8, SKIN)).join('');
    },
    lateralPolea: t => {
      const a = mix(82, -4, t), S = [115, 52], e = pol(S, a, 25), h = pol(e, a + 6, 24);
      return stack(30, t, 10) + steel([41, 138], [52, 138]) + dot([54, 138], 5, IRON)
        + front({ sy: 52, arm: [[72, 74], [89, 88]], armR: [e, h], m: 'hombroD' }) + wire([54, 138], h) + line([pol(h, a + 90, 6), pol(h, a - 90, 6)], 4.5, IRON) + dot(h, 4.6, SKIN);
    },
    triceps: t => {
      const e = [92, 76], h = pol(e, mix(-42, 72, t), 24), s = [88, 51];
      return stack(160, t, 8) + steel([160, 8], [122, 8]) + dot([122, 12], 5, IRON) + wire([122, 12], h)
        + side({ s, h: [84, 92], up: 1, hF: [h[0] + 4, h[1] - 1], eF: [95, 75], eN: e, hN: h, fN: [80, 145], fF: [94, 145], m: 'triceps', over: line([pol(h, 100, 7), pol(h, -80, 7)], 5, IRON) });
    },
    tricepsNuca: t => {
      const s = [98, 56], e = [104, 31], h = pol(e, mix(158, 272, t), 23), d = pol(h, mix(158, 272, t), 8);
      return side({ s, h: [96, 95], up: 1, hF: [h[0] + 3, h[1] + 1], eF: [109, 32], eN: e, hN: h, fN: [90, 145], fF: [106, 145], nod: 8, m: 'triceps', tri: 1, over: dumbbell(d, mix(158, 272, t), .95) });
    },
    // Para los ejercicios añadidos a mano
    otro: t => {
      const h = mix([75, 101], [79, 62], t), a = mix(0, 12, t);
      return front({ sy: 50, arm: [[74, 76], h] }) + dumbbell(h, a, 1.05) + dumbbell(mir(h), -a, 1.05) + dot(h, 4.6, SKIN) + dot(mir(h), 4.6, SKIN);
    },
    // Con un solo brazo: el otro, en la cintura
    tricepsUni: t => {
      const a = mix(-42, 72, t), e = [92, 76], h = pol(e, a, 24), s = [88, 51];
      return stack(160, t, 8) + steel([160, 8], [122, 8]) + dot([122, 12], 5, IRON) + wire([122, 12], h)
        + side({ s, h: [84, 92], up: 1, eF: [66, 68], hF: [79, 85], eN: e, hN: h, fN: [80, 145], fF: [94, 145], m: 'triceps', over: line([pol(h, a + 90, 6), pol(h, a - 90, 6), pol(h, a, 9), pol(h, a + 90, 6)], 2.5, IRON) });
    },
    tricepsNucaUni: t => {
      const s = [98, 56], e = [104, 31], a = mix(158, 272, t), h = pol(e, a, 23);
      return side({ s, h: [96, 95], up: 1, eF: [121, 70], hF: [106, 87], eN: e, hN: h, fN: [90, 145], fF: [106, 145], nod: 8, m: 'triceps', over: dumbbell(h, a + 90, .9) });
    },
    remoUnilateral: t => {
      const h = [70, 91], s = [111, 82], a = mix([113, 130], [98, 103], t);
      return steel([62, 124], [56, 148]) + steel([140, 124], [146, 148]) + pad([48, 121], [152, 121])
        + side({ s, h, hF: [130, 114], elbowF: -1, kF: [82, 113], fF: [54, 114], toeF: 150, hN: a, elbow: 1, fN: [66, 145], nod: -14, m: 'dorsal', over: dumbbell(a, 0, 1.15) });
    },
    jalon: t => {
      const y = 74, h = mix([60, 32], [58, 74], t), s = [85, y], e = joint(s, h, [27, 25], -1);
      return steel([100, 6], [178, 6], [178, 148]) + dot([100, 8], 5, IRON) + wire([100, 8], [100, h[1] - 2]) + seatFront(y) + steel([128, 148], [186, 148])
        + front({ sy: y, seat: 1, arm: [e, h], m: 'dorsal', back: 1 }) + line([[42, h[1] + 7], [54, h[1] - 1], [146, h[1] - 1], [158, h[1] + 7]], 4.5, IRON) + [h, mir(h)].map(p => dot(p, 4.8, SKIN)).join('') + pad([74, 111], [88, 111], 8) + pad([112, 111], [126, 111], 8);
    },
    remoT: t => {
      const h = [70, 100], s = [101, 73], a = mix([124, 114], [100, 101], t);
      return stack(174, t, 40) + dot([158, 140], 5, IRON) + steel([163, 140], [158, 140]) + wire([158, 140], a) + box(68, 146, 60, 4, FRAME, 2)
        + side({ s, h, hF: [a[0] + 3, a[1] - 3], hN: a, elbow: 1, fN: [82, 142], fF: [92, 142], nod: 6, m: 'dorsal', over: line([[a[0] - 5, a[1] - 8], [a[0] + 5, a[1] + 8]], 5, IRON) });
    },
    pullOver: t => {
      const s = [84, 53], a = mix(-38, 68, t), e = pol(s, a + 8, 26), h = pol(e, a - 8, 24);
      return stack(168, t, 8) + steel([168, 8], [146, 8]) + dot([146, 12], 5, IRON) + wire([146, 12], h)
        + side({ s, h: [72, 92], up: 1, eN: e, hN: h, eF: [e[0] + 3, e[1] - 1], hF: [h[0] + 3, h[1] - 1], fN: [74, 145], fF: [86, 145], m: 'dorsal', over: line([pol(h, a + 90, 8), pol(h, a - 90, 8)], 5, IRON) });
    },
    predicador: t => {
      const e = [104, 93], a = mix(24, -112, t), h = pol(e, a, 24), s = [83, 77];
      return stack(168, t, 40) + steel([104, 96], [104, 148]) + steel([157, 148], [70, 148]) + pad([68, 128], [90, 128]) + steel([79, 132], [79, 148])
        + side({ s, h: [77, 117], hF: [h[0] + 3, h[1] - 2], eF: [107, 91], eN: e, hN: h, fN: [106, 145], fF: [112, 145], m: 'biceps', mid: pad([93, 95], [116, 110], 10) + line([[106, 97], h], 4, FRAME) + dot([106, 97], 5, IRON), over: line([pol(h, a + 90, 7), pol(h, a - 90, 7)], 5, IRON) });
    },
    bayesian: t => {
      const s = [110, 51], e = mix([99, 74], [104, 76], t), h = pol(e, mix(112, -48, t), 24);
      return stack(28, t, 20) + steel([39, 136], [48, 136]) + dot([50, 136], 5, IRON) + wire([50, 136], h)
        + side({ s, h: [106, 92], up: 1, hF: [120, 98], hN: h, eN: e, elbowF: 1, fN: [90, 145], fF: [122, 145], m: 'biceps', over: line([pol(h, mix(202, 42, t), 6), pol(h, mix(22, -138, t), 6)], 5, IRON) });
    },
    martillo: t => {
      const s = [98, 51], e = [98, 77], e2 = [102, 76], a = mix(84, -58, t), b = mix(-20, 80, t), h = pol(e, a, 24), g = pol(e2, b, 24);
      return side({ s, h: [96, 92], up: 1, eF: e2, hF: g, gripF: dumbbell(g, b + 90, .95), eN: e, hN: h, fN: [90, 145], fF: [104, 145], m: 'biceps', over: dumbbell(h, a + 90, 1.05) });
    },
    prensa: t => {
      const h = [80, 118], s = pol(h, -138, 41), f = mix([112, 94], [121, 77], t), u = -45;
      const c = pol(f, u, 7), p1 = pol(c, u - 90, 20), p2 = pol(c, u + 90, 20), d = pol(c, u, 17);
      return steel([92, 146], [184, 54]) + steel([60, 148], [186, 148]) + steel([180, 58], [180, 148]) + pad([84, 128], [50, 97]) + pad([82, 129], [98, 127], 8) + steel([70, 122], [66, 148])
        + line([c, pol(c, u, 34)], 5, FRAME) + disc(d, 15) + line([p1, p2], 7, IRON)
        + side({ s, h, hN: [84, 126], elbow: 1, fN: f, fF: [f[0] - 3, f[1] - 5], toe: -135, knee: -1, m: 'cuad' });
    },
    cuadriceps: t => {
      const h = [78, 98], s = [70, 58], k = [108, 98], f = pol(k, mix(98, 4, t), 29), a = mix(98, 4, t), p = pol(f, a - 90, 7);
      return stack(30, t, 30) + pad([59, 54], [66, 94]) + pad([74, 110], [104, 110]) + steel([88, 116], [88, 148]) + steel([40, 148], [118, 148])
        + line([[108, 106], pol(p, a - 90, 3)], 4, FRAME) + dot([108, 106], 5, IRON)
        + side({ s, h, hN: [90, 104], hF: [94, 103], elbow: 1, kN: k, fN: f, kF: [107, 99], fF: [106, 128], toe: a - 90, toeF: 0, m: 'cuad' }) + dot(p, 6, PAD, 'stroke="#00000030"');
    },
    gemelo: t => {
      const k = mix([110, 104], [110, 95], t), f = mix([106, 134], [108, 124], t), h = [80, 106], s = [80, 65], v = [k[0] - 2, k[1] - 12];
      return pad([66, 121], [92, 121]) + steel([79, 126], [79, 148]) + steel([60, 148], [170, 148]) + steel([116, 140], [116, 148]) + box(106, 137, 24, 6, FRAME, 2)
        + steel([160, 148], [160, 104]) + line([[160, 104], v], 5, FRAME) + dot([160, 104], 5, IRON) + disc(mix([160, 104], v, .52), 14)
        + line([h, k], 12, LEG2) + side({ s, h, kN: k, fN: f, toe: mix(20, 62, t), hN: [106, v[1] - 6], hF: [110, v[1] - 7], elbow: 1, m: 'gemelo' }) + pad([k[0] - 11, k[1] - 11], [k[0] + 6, k[1] - 11], 9);
    },
    pesoMuerto: t => {
      const h = mix([64, 104], [88, 89], t), s = mix([97, 79], [90, 48], t), a = mix([101, 127], [99, 96], t);
      return side({ s, h, hF: [a[0] + 2, a[1]], hN: a, elbow: 1, fN: [88, 145], fF: [93, 145], nod: mix(10, 0, t), m: 'femoral gluteo', over: disc(a, 21) }) + dot(a, 4, FRAME);
    }
  };
  const draw = (id, t) => floor + F[id](t);
  return { draw, ids: Object.keys(F) };
})();
