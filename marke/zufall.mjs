// Reproduzierbarer Zufall: gleicher Name ergibt immer die gleiche Grafik.
export const zufall = (text) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const rauschen = (rnd) => {
  const n = 64;
  const g = Array.from({ length: n * n }, () => {
    const a = rnd() * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  });
  const s = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const e = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y;
    const d = (i, j) => {
      const q = g[(((Y + j) % n + n) % n) * n + (((X + i) % n + n) % n)];
      return q[0] * (u - i) + q[1] * (v - j);
    };
    const a = d(0, 0) + s(u) * (d(1, 0) - d(0, 0));
    const b = d(0, 1) + s(u) * (d(1, 1) - d(0, 1));
    return a + s(v) * (b - a);
  };
  return (x, y) => e(x, y) + 0.5 * e(x * 2 + 9, y * 2 + 4) + 0.2 * e(x * 4 + 3, y * 4 + 7);
};
