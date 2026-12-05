import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import MainLogo from '/src/assets/images/ic_main.png';

interface HeaderProps {
  onScheduleClick: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#koleksi', label: 'Koleksi Unit' },
  { href: '#tentang', label: 'Tentang Kami' },
  { href: '#ulasan', label: 'Ulasan' },
  { href: '#lokasi', label: 'Lokasi' },
];

export function Header({ onScheduleClick, onOpenAdmin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-[#f6f6f4]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#beranda"
          className="font-display text-2xl font-bold tracking-tight text-neutral-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm"
        >
          {/* Vtwin Garage */}
          <img 
            src={MainLogo}
            width={64}
            
          />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 text-neutral-700 transition-colors duration-150 hover:text-neutral-950 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm"
            >
              {link.label}
            </a>
          ))}
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onOpenAdmin();
            }}
            className="whitespace-nowrap shrink-0 py-1 text-neutral-700 transition-colors duration-150 hover:text-neutral-950 hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm"
          >
            Admin
          </a>
        </nav>

        {/* Zone 3: Single primary CTA on desktop, menu trigger on mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onScheduleClick}
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#c2410c] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Jadwalkan Kunjungan
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-900 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi Seluler"
          className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Panel Admin
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onScheduleClick();
              }}
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-md bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9a3412] cursor-pointer"
            >
              Jadwalkan Kunjungan
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
