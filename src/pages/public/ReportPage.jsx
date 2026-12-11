import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';
import Header from '../../components/layout/Header';
import { submitReport } from '../../lib/reports';

export default function ReportPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [location, setLocation] = useState('');
  const [desc, setDesc] = useState('');
  const [state, setState] = useState({ sending: false, done: false, error: '' });

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return setState((s) => ({ ...s, error: 'Pilih file gambar (JPG/PNG).' }));
    setFile(f); setPreview(URL.createObjectURL(f)); setState((s) => ({ ...s, error: '' }));
  };

  const send = async (e) => {
    e.preventDefault();
    if (!file) return setState({ sending: false, done: false, error: 'Unggah foto bukti terlebih dahulu.' });
    if (!location.trim()) return setState({ sending: false, done: false, error: 'Isi lokasi parkir liar.' });
    setState({ sending: true, done: false, error: '' });
    try {
      await submitReport({ file, location_text: location.trim(), description: desc.trim() });
      setState({ sending: false, done: true, error: '' });
    } catch (err) { setState({ sending: false, done: false, error: err.message || 'Laporan gagal dikirim.' }); }
  };

  return (
    <div className="min-h-screen bg-slate-50 md:py-8">
      <div className="bg-white md:max-w-md md:mx-auto md:rounded-2xl md:shadow-lg md:overflow-hidden min-h-screen md:min-h-0">
        <Header title="Lapor Parkir Liar" subtitle="Laporan Anonim" backTo="/" />
        {state.done ? (
          <div className="p-6 text-center">
            <CheckCircle2 size={56} className="mx-auto text-green-700" />
            <h2 className="text-xl font-bold mt-3">Laporan terkirim</h2>
            <p className="text-slate-600 mt-1">Terima kasih. Admin patroli akan memeriksa laporan Anda.</p>
            <Link to="/" className="mt-6 block bg-green-700 text-white font-bold rounded-xl py-3.5">Kembali ke Peta</Link>
          </div>
        ) : (
          <form onSubmit={send} className="p-5 space-y-5">
            <label className="block cursor-pointer">
              <span className="sr-only">Unggah Foto Bukti</span>
              <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
              {preview ? (
                <img src={preview} alt="Pratinjau foto bukti" className="w-full h-52 object-cover rounded-xl border-2 border-green-700" />
              ) : (
                <div className="h-52 rounded-xl border-2 border-dashed border-slate-400 flex flex-col items-center justify-center gap-2 text-slate-600 hover:border-green-700 hover:text-green-800">
                  <Camera size={40} aria-hidden />
                  <span className="font-semibold">Unggah Foto Bukti</span>
                  <span className="text-xs">Ketuk untuk memotret atau pilih dari galeri</span>
                </div>
              )}
            </label>
            {preview && <p className="text-xs text-slate-500 -mt-3">Ketuk foto untuk mengganti.</p>}
            <div>
              <label htmlFor="loc" className="block text-sm font-bold text-slate-700 mb-1.5">Lokasi Parkir Liar</label>
              <input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Contoh: Depan Auditorium USU"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-green-700 outline-none" />
            </div>
            <div>
              <label htmlFor="desc" className="block text-sm font-bold text-slate-700 mb-1.5">Deskripsi Singkat</label>
              <textarea id="desc" rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Contoh: Mobil hitam parkir di trotoar, menghalangi pejalan kaki"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-green-700 outline-none resize-none" />
            </div>
            {state.error && <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p>}
            <button disabled={state.sending} className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2">
              {state.sending && <Loader2 size={18} className="animate-spin" />} {state.sending ? 'Mengirim…' : 'Kirim Laporan'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
