import { useEffect } from 'react';
import { Bookmark, Check, MessageCircle, Truck, X } from 'lucide-react';
import type { Motorcycle } from '../types/garage';
import { formatMileage, formatRupiah } from '../utils/garageLogic';
import { SafeImage } from './SafeImage';

interface MotorcycleDetailModalProps {
  motorcycle: Motorcycle | null;
  isSaved: boolean;
  whatsappNumber: string;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onBookInspection: (bike: Motorcycle) => void;
}

export function MotorcycleDetailModal({
  motorcycle,
  isSaved,
  whatsappNumber,
  onClose,
  onToggleSave,
  onBookInspection,
}: MotorcycleDetailModalProps) {
  useEffect(() => {
    if (!motorcycle) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [motorcycle, onClose]);

  if (!motorcycle) return null;

  const waText = encodeURIComponent(
    `Halo Vtwin Garage, saya tertarik dengan unit ${motorcycle.brand} ${motorcycle.model} (${motorcycle.year}) harga ${formatRupiah(
      motorcycle.priceIdr
    )}. Apakah unit masih tersedia?`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-unit-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-neutral-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              {motorcycle.brand} · {motorcycle.category} · {motorcycle.status}
            </p>
            <h2
              id="modal-unit-title"
              className="font-display text-2xl font-bold tracking-tight text-neutral-950"
            >
              {motorcycle.model}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail unit"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg bg-neutral-100 aspect-[4/3]">
              <SafeImage
                src={motorcycle.imageUrl}
                alt={`${motorcycle.brand} ${motorcycle.model}`}
                fallbackTitle={`${motorcycle.brand} ${motorcycle.model}`}
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="mt-5 border-t border-neutral-200 pt-4">
              <p className="text-xs font-semibold text-neutral-900">Hasil Inspeksi Mekanik</p>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                {motorcycle.inspectionSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-baseline justify-between border-b border-neutral-200 pb-4">
                <div>
                  <span className="text-xs text-neutral-500">Harga Tunai Showroom</span>
                  <p className="mt-0.5 font-mono text-2xl font-semibold text-neutral-950 tabular-nums">
                    {formatRupiah(motorcycle.priceIdr)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSave(motorcycle.id)}
                  aria-pressed={isSaved}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium cursor-pointer ${
                    isSaved
                      ? 'border-[#c2410c] bg-[#c2410c]/10 text-[#9a3412]'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? 'Tersimpan' : 'Simpan Unit'}</span>
                </button>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-xs text-neutral-500">Tahun Perakitan</dt>
                  <dd className="mt-0.5 font-mono font-medium text-neutral-900 tabular-nums">
                    {motorcycle.year}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Kapasitas Mesin</dt>
                  <dd className="mt-0.5 font-mono font-medium text-neutral-900 tabular-nums">
                    {motorcycle.engineCc} cc
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Odometer</dt>
                  <dd className="mt-0.5 font-mono font-medium text-neutral-900 tabular-nums">
                    {formatMileage(motorcycle.mileageKm)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Warna Bodi</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">{motorcycle.color}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-neutral-500">Transmisi &amp; Penggerak</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {motorcycle.transmission}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-neutral-500">Kelengkapan Surat</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">{motorcycle.papers}</dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-neutral-200 pt-4">
                <p className="text-xs font-semibold text-neutral-900">Kelengkapan &amp; Catatan Unit</p>
                <ul className="mt-2.5 space-y-2">
                  {motorcycle.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-neutral-700">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#c2410c]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 space-y-3 border-t border-neutral-200 pt-5">
              {motorcycle.deliveryAvailable && (
                <div className="flex items-center gap-2 text-xs text-neutral-600">
                  <Truck className="h-4 w-4 text-neutral-500" aria-hidden="true" />
                  <span>Tersedia pengiriman towing langsung dari Sedayu Square, Jakarta Barat.</span>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onBookInspection(motorcycle)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9a3412] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                >
                  Jadwalkan Cek Unit Ini
                </button>

                <a
                  href={`https://wa.me/${whatsappNumber}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>Tanya via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
