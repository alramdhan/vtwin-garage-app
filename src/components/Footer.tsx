import type { BusinessProfile } from '../types/garage';

interface FooterProps {
  profile: BusinessProfile;
  onOpenAdmin: () => void;
}

export function Footer({ profile, onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-neutral-800 bg-[#111214] text-neutral-400">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <span className="font-display text-2xl font-bold tracking-tight text-white">
              {profile.name}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              {profile.address}
            </p>
            <p className="mt-2 font-mono text-xs text-neutral-500">
              {profile.plusCode} · Telp {profile.phone}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <a href="#beranda" className="hover:text-white transition-colors">
              Beranda
            </a>
            <a href="#koleksi" className="hover:text-white transition-colors">
              Koleksi Unit
            </a>
            <a href="#tentang" className="hover:text-white transition-colors">
              Tentang Kami
            </a>
            <a href="#ulasan" className="hover:text-white transition-colors">
              Ulasan
            </a>
            <a href="#lokasi" className="hover:text-white transition-colors">
              Lokasi &amp; Kontak
            </a>
            <a
              href={profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Instagram
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenAdmin();
              }}
              className="hover:text-white transition-colors"
            >
              Panel Admin
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-neutral-800 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Vtwin Garage Jakarta Barat. Hak cipta dilindungi.</p>
          <p>{profile.deliveryNote}</p>
        </div>
      </div>
    </footer>
  );
}
