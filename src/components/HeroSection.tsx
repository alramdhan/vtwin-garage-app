import { ArrowDownRight, MapPin, Phone, Star, Truck } from 'lucide-react';
import type { BusinessProfile } from '../types/garage';
import type { OpenStatusResult } from '../utils/garageLogic';
import SHOWROOM_HERO_IMAGE from '/src/assets/images/hero_vtwin_showroom_1796391687379.png';

interface HeroSectionProps {
  profile: BusinessProfile;
  openStatus: OpenStatusResult;
  onBrowseCatalog: () => void;
  onScheduleClick: () => void;
}

export function HeroSection({
  profile,
  openStatus,
  onBrowseCatalog,
  onScheduleClick,
}: HeroSectionProps) {
  return (
    <section id="beranda" className="bg-[#111214] text-neutral-100">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={SHOWROOM_HERO_IMAGE}
            alt="Interior showroom Vtwin Garage dengan deretan motor cruiser V-Twin di Jakarta Barat"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0d0e10] via-[#0d0e10]/75 to-[#0d0e10]/20"
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-wide text-neutral-300">
              <span>{profile.category}</span>
              <span className="mx-2 text-neutral-500" aria-hidden="true">
                ·
              </span>
              <span>Cengkareng Barat, Jakarta Barat</span>
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-tight text-white text-balance">
              Kurasi Motor Besar &amp; V-Twin Bekas Siap Jalan.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Setiap unit di showroom Sedayu Square Blok H-6 melewati inspeksi mekanis 42 titik,
              verifikasi legalitas BPKB/STNK resmi, dan siap dikirim via towing tertutup ke seluruh Indonesia.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#c2410c] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111214] whitespace-nowrap cursor-pointer"
              >
                <span>Jelajahi Koleksi Unit</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onScheduleClick}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-neutral-600 bg-neutral-900/70 px-5 py-3 text-sm font-medium text-neutral-100 transition-colors duration-150 hover:border-neutral-400 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 whitespace-nowrap cursor-pointer"
              >
                <Phone className="h-4 w-4 text-neutral-300" aria-hidden="true" />
                <span>Hubungi {profile.phone}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column showroom trust & location strip */}
      <div className="border-t border-neutral-800 bg-[#16181b]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-neutral-800 px-4 sm:grid-cols-2 sm:divide-y-0 sm:divide-x sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="py-5 sm:pr-6">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-400">
              <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>Reputasi Google</span>
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-white tabular-nums">
              {profile.rating.toFixed(1)} / 5.0{' '}
              <span className="font-sans text-sm font-normal text-neutral-400">
                ({profile.reviewCount} ulasan)
              </span>
            </p>
          </div>

          <div className="py-5 sm:px-6">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-400">
              <MapPin className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
              <span>Showroom Resmi</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-white leading-snug">
              Sedayu Square, Ruko Blok H-6
            </p>
            <p className="mt-0.5 text-xs text-neutral-400">Cengkareng Barat, Jakarta Barat</p>
          </div>

          <div className="py-5 sm:pr-6 lg:px-6">
            <div className="text-xs font-medium text-neutral-400">Status Operasional</div>
            <p
              className={`mt-1.5 text-sm font-semibold ${
                openStatus.isOpen ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {openStatus.headline}
            </p>
            <p className="mt-0.5 text-xs text-neutral-400">Senin – Sabtu, 08.00–17.00 WIB</p>
          </div>

          <div className="py-5 sm:pl-6">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-400">
              <Truck className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
              <span>Pengiriman &amp; Layanan</span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-white">Delivery Towing Tertutup</p>
            <p className="mt-0.5 text-xs text-neutral-400">Jabodetabek &amp; luar kota</p>
          </div>
        </div>
      </div>
    </section>
  );
}
