import { Link } from 'react-router-dom';
import { ArrowLeft, ParkingSquare } from 'lucide-react';

export default function Header({ title = 'Parkir Pintar USU', subtitle, backTo, right }) {
  return (
    <header className="bg-green-900 text-white shrink-0" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="flex items-center gap-3 px-4 h-14 max-w-6xl mx-auto w-full">
        {backTo ? (
          <Link to={backTo} aria-label="Kembali" className="-ml-1 p-1 rounded hover:bg-white/10"><ArrowLeft size={22} /></Link>
        ) : (
          <ParkingSquare size={24} aria-hidden />
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-bold text-lg leading-tight truncate">{title}</h1>
          {subtitle && <p className="text-xs text-green-100 leading-tight">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}
