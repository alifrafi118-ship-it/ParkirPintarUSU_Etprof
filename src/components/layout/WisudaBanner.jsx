import { AlertTriangle } from 'lucide-react';

export default function WisudaBanner({ show }) {
  if (!show) return null;
  return (
    <div role="status" className="bg-amber-300 text-slate-800 shrink-0 px-4 py-2 flex items-center gap-2 text-sm font-semibold">
      <AlertTriangle size={18} aria-hidden className="shrink-0" />
      Mode Wisuda: Depan Auditorium Drop-Off Only
    </div>
  );
}
