import { useEffect, useRef, useState } from 'react';
import { Plus, Minus, Maximize } from 'lucide-react';
import { MAP_W, MAP_H, ROADS, BUILDINGS, LANDMARKS } from '../../data/parkingZones';

const FULL_VIEW = [0, 0, MAP_W, MAP_H];
const poly = (pts) => pts.map((p) => p.join(',')).join(' ');

/**
 * Denah SVG kampus USU (ditelusuri dari citra peta acuan).
 * Bisa diperbesar (tombol / scroll) dan digeser (drag).
 * target = parkiran tujuan pengalihan → digambar garis putus-putus hijau dari zona penuh.
 */
export default function CampusMap({ zones = [], selectedId, target, onSelect }) {
  const [view, setView] = useState(FULL_VIEW);
  const svgRef = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);

  const from = zones.find((z) => z.id === selectedId);
  const P = (z) => [(z.x / 100) * MAP_W, (z.y / 100) * MAP_H];
  const zoom = MAP_W / view[2];
  const s = 1 / Math.sqrt(zoom); // pin & label mengecil sedikit saat diperbesar

  // Saat pengalihan muncul, pastikan zona penuh & tujuan terlihat.
  useEffect(() => {
    if (!from || !target) return;
    const [ax, ay] = P(from), [bx, by] = P(target);
    const [x, y, w, h] = view;
    const inView = (px, py) => px > x && px < x + w && py > y && py < y + h;
    if (!inView(ax, ay) || !inView(bx, by)) setView(FULL_VIEW);
  }, [from?.id, target?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoomBy = (f) => setView(([x, y, w, h]) => {
    const nw = Math.min(MAP_W, Math.max(300, w * f));
    if (nw >= MAP_W) return FULL_VIEW;
    const nh = nw * (h / w);
    return [x + (w - nw) / 2, y + (h - nh) / 2, nw, nh];
  });

  const onDown = (e) => { drag.current = { x: e.clientX, y: e.clientY, view }; moved.current = false; };
  const onMove = (e) => {
    if (!drag.current || !svgRef.current) return;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    if (!moved.current && Math.hypot(dx, dy) < 6) return;
    moved.current = true;
    const r = svgRef.current.getBoundingClientRect();
    const [x, y, w, h] = drag.current.view;
    const k = Math.max(w / r.width, h / r.height);
    setView([x - dx * k, y - dy * k, w, h]);
  };
  const onUp = () => { drag.current = null; };
  const tap = (z) => { if (!moved.current) onSelect?.(z); };

  return (
    <div className="relative w-full h-full bg-[#D5DDE5] overflow-hidden">
      <svg ref={svgRef} viewBox={view.join(' ')} preserveAspectRatio="xMidYMid meet"
        className="w-full h-full touch-none select-none cursor-grab active:cursor-grabbing"
        role="img" aria-label="Denah parkir kampus USU"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
        onWheel={(e) => zoomBy(e.deltaY < 0 ? 0.8 : 1.25)}>
        <rect x={-MAP_W} y={-MAP_H} width={MAP_W * 3} height={MAP_H * 3} fill="#D5DDE5" />
        {/* area kampus */}
        <rect x="320" y="282" width="845" height="1285" fill="#DDE4EB" />

        {BUILDINGS.map((b, i) => b.ellipse
          ? <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill="#C9DCCB" stroke="#B4C8B7" strokeWidth="4" />
          : <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="8"
              fill={b.dark ? '#94A3B8' : b.water ? '#BFDBFE' : b.green ? '#C9DCCB' : '#E2E8F0'}
              stroke={b.green || b.water ? 'none' : '#CBD5E1'} strokeWidth="2" />)}

        {ROADS.map((r, i) => (
          <polyline key={i} points={poly(r.pts)} fill="none" stroke="#F1F5F9" strokeWidth={r.w || 20} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {ROADS.filter((r) => r.name).map((r) => {
          const [lx, ly, v] = r.label;
          return (
            <text key={r.name} x={lx} y={ly} fontSize={22 * s} fill="#475569" fontWeight="700"
              transform={v ? `rotate(90 ${lx} ${ly})` : undefined}>{r.name}</text>
          );
        })}

        {LANDMARKS.filter((l) => !l.minor || zoom > 1.4).map((l, i) => (
          <g key={i} pointerEvents="none">
            <circle cx={l.x} cy={l.y} r={7 * s} fill={l.gate ? '#1E293B' : '#64748B'} />
            <text x={l.end ? l.x - 12 * s : l.x + 12 * s} y={l.y + 7 * s} textAnchor={l.end ? 'end' : 'start'}
              fontSize={20 * s} fontWeight="600" fill="#334155" stroke="#F8FAFC" strokeWidth={5 * s} paintOrder="stroke">{l.name}</text>
          </g>
        ))}

        {from && target && (
          <line x1={P(from)[0]} y1={P(from)[1]} x2={P(target)[0]} y2={P(target)[1]}
            stroke="#15803D" strokeWidth={8 * s} strokeDasharray="6,6" strokeLinecap="round" />
        )}

        {zones.filter((z) => z.x != null).map((z) => {
          const [cx, cy] = P(z);
          const active = z.id === selectedId || z.id === target?.id;
          const fill = z.dropOffOnly ? '#D97706' : z.status === 'PENUH' ? '#DC2626' : '#15803D';
          const r = (active ? 36 : 28) * s;
          return (
            <g key={z.id} onClick={() => tap(z)} className="cursor-pointer" role="button" tabIndex={0}
              aria-label={`${z.name}, ${z.status}`} onKeyDown={(e) => e.key === 'Enter' && onSelect?.(z)}>
              {active && <circle cx={cx} cy={cy} r={r + 16 * s} fill={fill} fillOpacity=".25" />}
              <circle cx={cx} cy={cy} r={r} fill={fill} stroke="#fff" strokeWidth={6 * s} />
              <text x={cx} y={cy + 9 * s} textAnchor="middle" fontSize={24 * s} fontWeight="800" fill="#fff">{z.code?.slice(1) || ''}</text>
            </g>
          );
        })}

        {/* Label zona dipilih (di atas pin) dan tujuan pengalihan (di bawah pin) */}
        {[from && { z: from, up: true }, target && { z: target, up: false }].filter(Boolean).map(({ z, up }) => {
          const [cx, cy] = P(z);
          const fill = z.dropOffOnly ? '#D97706' : z.status === 'PENUH' ? '#DC2626' : '#15803D';
          const label = z.name.length > 30 ? z.name.slice(0, 29) + '…' : z.name;
          const w = 400 * s, h = 52 * s;
          const by = up ? cy - 56 * s - h : cy + 56 * s;
          return (
            <g key={`lbl-${z.id}`} pointerEvents="none">
              <rect x={cx - w / 2} y={by} width={w} height={h} rx={12 * s} fill="#fff" stroke={fill} strokeWidth={4 * s} />
              <text x={cx} y={by + h * 0.66} textAnchor="middle" fontSize={23 * s} fontWeight="700" fill="#1E293B">{label}</text>
            </g>
          );
        })}
      </svg>

      <div className="absolute right-3 top-12 md:top-3 flex flex-col rounded-xl overflow-hidden shadow-md border border-slate-200 bg-white">
        <button onClick={() => zoomBy(0.7)} aria-label="Perbesar peta" className="p-2.5 hover:bg-slate-50 border-b border-slate-200"><Plus size={18} /></button>
        <button onClick={() => zoomBy(1.43)} aria-label="Perkecil peta" className="p-2.5 hover:bg-slate-50 border-b border-slate-200"><Minus size={18} /></button>
        <button onClick={() => setView(FULL_VIEW)} aria-label="Tampilkan seluruh peta" className="p-2.5 hover:bg-slate-50"><Maximize size={18} /></button>
      </div>
    </div>
  );
}