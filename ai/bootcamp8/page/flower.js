// The AI School ikigai, drawn as sacred geometry (Max, 2026-12-10: "include the ikigai - but maybe instead of 4 colors its
// more flower of life"). The four ikigai circles (top, right, bottom, left, as in the logo) sit at the heart of a flower of
// life: 19 equal circles on a six-fold lattice, inside one outer ring. Everything is line, coloured by each design's CSS:
//   .fol   the 19 lattice circles      .iki .iki0-3  the four ikigai circles      .rim  the outer ring
//   .seat  a filled petal per seat (seatFlower)
(() => {
  const lattice = (r, rings) => {
    const pts = [];
    for (let q = -rings; q <= rings; q++) for (let s = -rings; s <= rings; s++) {
      const x = r * (q + s / 2), y = r * s * Math.sqrt(3) / 2;
      if (Math.hypot(x, y) <= rings * r + 0.01) pts.push([+x.toFixed(2), +y.toFixed(2)]);
    }
    // centre first, then outwards, each ring clockwise from the top
    return pts.sort((a, b) => (Math.hypot(...a) - Math.hypot(...b)) || (Math.atan2(a[0], -a[1]) - Math.atan2(b[0], -b[1])));
  };
  let uid = 0;
  window.flowerSVG = ({ r = 50, rings = 2, iki = true, label = 'The AI School ikigai drawn as a flower of life', cls = '' } = {}) => {
    const id = `fol${++uid}`, R = (rings + 1) * r, pad = 2;
    const fol = lattice(r, rings).map(([x, y]) => `<circle class="fol" cx="${x}" cy="${y}" r="${r}"/>`).join('');
    const o = r * 0.62;
    const ik = iki ? [[0, -o], [o, 0], [0, o], [-o, 0]].map(([x, y], i) => `<circle class="iki iki${i}" cx="${x}" cy="${y}" r="${r}"/>`).join('') : '';
    return `<svg class="flower ${cls}" viewBox="${-R - pad} ${-R - pad} ${2 * (R + pad)} ${2 * (R + pad)}" role="img" aria-label="${label}" fill="none">
      <defs><clipPath id="${id}"><circle r="${R}"/></clipPath></defs>
      <g clip-path="url(#${id})">${fol}</g><circle class="rim" r="${R}"/>${ik}</svg>`;
  };
  // One circle of the flower per seat: the team grows the flower (1 = the seed, 7 = the seed of life, up to 10).
  window.seatFlower = (n, r = 30) => {
    const pts = lattice(r, 2), R = 3 * r;
    return `<svg class="seats-flower" viewBox="${-R - 2} ${-R - 2} ${2 * R + 4} ${2 * R + 4}" role="img" aria-label="${n} seat${n > 1 ? 's' : ''}" fill="none">
      ${pts.slice(0, 19).map(([x, y], i) => `<circle class="${i < n ? 'seat' : 'fol'}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}<circle class="rim" r="${R}"/></svg>`;
  };
})();
