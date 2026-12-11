// Graf jalan kampus: memecah ruas di setiap persimpangan, lalu menyambungkan tiap pin
// ke titik terdekat di jalan. Rute dicari dengan Dijkstra sehingga garis mengikuti jalan.
import { ROADS, DEFAULT_ZONES, METER_PER_PX } from '../data/parkingZones';

const key = ([x, y]) => `${Math.round(x)},${Math.round(y)}`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function intersect(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]];
  const s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  const e = 1e-6;
  if (t < -e || t > 1 + e || u < -e || u > 1 + e) return null;
  return { t, u, p: [a[0] + t * r[0], a[1] + t * r[1]] };
}

function project(p, a, b) {
  const v = [b[0] - a[0], b[1] - a[1]];
  const len2 = v[0] * v[0] + v[1] * v[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / len2));
  const q = [a[0] + t * v[0], a[1] + t * v[1]];
  return { t, p: q, d: dist(p, q) };
}

function buildGraph(roads, pins) {
  const segs = [];
  roads.forEach((r) => {
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1];
      segs.push({ a, b, cuts: [{ t: 0, p: a }, { t: 1, p: b }] });
    }
  });
  for (let i = 0; i < segs.length; i++) {
    for (let j = i + 1; j < segs.length; j++) {
      const hit = intersect(segs[i].a, segs[i].b, segs[j].a, segs[j].b);
      if (hit) { segs[i].cuts.push({ t: hit.t, p: hit.p }); segs[j].cuts.push({ t: hit.u, p: hit.p }); }
    }
  }
  // Pertigaan: ujung jalan yang berhenti tepat di samping jalan lain (< 18 px) disambungkan.
  const extraLinks = [];
  roads.forEach((r) => {
    [r.pts[0], r.pts[r.pts.length - 1]].forEach((end) => {
      let best = null;
      segs.forEach((s) => {
        if (r.pts.includes(s.a) && r.pts.includes(s.b)) return;
        const pr = project(end, s.a, s.b);
        if (pr.d > 0.5 && pr.d < 18 && (!best || pr.d < best.pr.d)) best = { s, pr };
      });
      if (best) { best.s.cuts.push({ t: best.pr.t, p: best.pr.p }); extraLinks.push([end, best.pr.p]); }
    });
  });
  const pinLinks = [];
  pins.forEach((pin) => {
    const p = [pin.px, pin.py];
    let best = null;
    segs.forEach((s) => { const pr = project(p, s.a, s.b); if (!best || pr.d < best.pr.d) best = { s, pr }; });
    best.s.cuts.push({ t: best.pr.t, p: best.pr.p });
    pinLinks.push([`pin:${pin.id}`, p, best.pr.p]);
  });

  const adj = new Map();
  const coords = new Map();
  const add = (ka, pa, kb, pb) => {
    if (ka === kb) return;
    const w = dist(pa, pb);
    coords.set(ka, pa); coords.set(kb, pb);
    if (!adj.has(ka)) adj.set(ka, []);
    if (!adj.has(kb)) adj.set(kb, []);
    adj.get(ka).push([kb, w]); adj.get(kb).push([ka, w]);
  };
  segs.forEach((s) => {
    const c = s.cuts.sort((x, y) => x.t - y.t);
    for (let i = 0; i < c.length - 1; i++) add(key(c[i].p), c[i].p, key(c[i + 1].p), c[i + 1].p);
  });
  extraLinks.forEach(([a, b]) => add(key(a), a, key(b), b));
  pinLinks.forEach(([kp, p, q]) => add(kp, p, key(q), q));
  return { adj, coords };
}

const GRAPH = buildGraph(ROADS, DEFAULT_ZONES);

function dijkstra(startKey) {
  const d = new Map([[startKey, 0]]);
  const done = new Set();
  while (true) {
    let u = null, best = Infinity;
    for (const [k, v] of d) if (!done.has(k) && v < best) { best = v; u = k; }
    if (u == null) break;
    done.add(u);
    for (const [v, w] of GRAPH.adj.get(u) || []) {
      const nd = best + w;
      if (nd < (d.get(v) ?? Infinity)) { d.set(v, nd); }
    }
  }
  return { d };
}

const cache = new Map();
/** Jarak jalan (meter) dari zona A ke semua zona lain. */
export function routesFrom(zoneId) {
  if (!cache.has(zoneId)) cache.set(zoneId, dijkstra(`pin:${zoneId}`));
  const { d } = cache.get(zoneId);
  return {
    meters: (toId) => { const v = d.get(`pin:${toId}`); return v == null ? null : Math.round((v * METER_PER_PX) / 10) * 10; },
  };
}

export const hasRoadGeo = (zone) => GRAPH.adj.has(`pin:${zone?.code || zone?.id}`);
