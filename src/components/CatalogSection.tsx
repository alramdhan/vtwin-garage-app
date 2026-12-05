import { Bookmark, Eye, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { Motorcycle, MotorcycleCategory } from '../types/garage';
import { formatMileage, formatRupiah, type SortOption } from '../utils/garageLogic';
import { SafeImage } from './SafeImage';

interface CatalogSectionProps {
  motorcycles: Motorcycle[];
  totalCount: number;
  selectedCategory: MotorcycleCategory;
  searchQuery: string;
  sortBy: SortOption;
  savedIds: string[];
  showSavedOnly: boolean;
  isLoading: boolean;
  onSelectCategory: (cat: MotorcycleCategory) => void;
  onSearchChange: (q: string) => void;
  onSortChange: (sort: SortOption) => void;
  onToggleSavedOnly: () => void;
  onToggleSaveUnit: (id: string) => void;
  onInspectUnit: (bike: Motorcycle) => void;
  onResetFilters: () => void;
}

const CATEGORIES: MotorcycleCategory[] = ['Semua', 'Bobber', 'Cruiser', 'Heritage'];

export function CatalogSection({
  motorcycles,
  totalCount,
  selectedCategory,
  searchQuery,
  sortBy,
  savedIds,
  showSavedOnly,
  isLoading,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onToggleSavedOnly,
  onToggleSaveUnit,
  onInspectUnit,
  onResetFilters,
}: CatalogSectionProps) {
  return (
    <section id="koleksi" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 border-b border-neutral-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-neutral-500">
            01. Katalog Showroom
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl text-balance">
            Koleksi Unit V-Twin Pilihan
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Menampilkan {motorcycles.length} dari {totalCount} unit terkurasi dengan riwayat
            inspeksi lengkap dan opsi pengiriman ke seluruh Indonesia.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSavedOnly}
          aria-pressed={showSavedOnly}
          className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] ${
            showSavedOnly
              ? 'border-[#c2410c] bg-[#c2410c] text-white'
              : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100'
          }`}
        >
          <Bookmark className="h-4 w-4" aria-hidden="true" />
          <span>Unit Tersimpan ({savedIds.length})</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter kategori motor"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-100 p-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] ${
                  active
                    ? 'bg-white text-neutral-950 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <label htmlFor="catalog-search" className="sr-only">
              Cari model, tahun, atau kapasitas cc
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari model, tahun, atau cc..."
              className="h-10 w-full rounded-md border border-neutral-300 bg-white pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
            />
          </div>

          <div className="relative">
            <label htmlFor="catalog-sort" className="sr-only">
              Urutkan unit
            </label>
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-10 w-full rounded-md border border-neutral-300 bg-white pl-9 pr-8 text-sm text-neutral-800 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c] sm:w-auto"
            >
              <option value="featured">Urutkan: Pilihan Utama</option>
              <option value="price-asc">Harga: Terendah ke Tertinggi</option>
              <option value="price-desc">Harga: Tertinggi ke Terendah</option>
              <option value="year-desc">Tahun: Terbaru</option>
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Grid */}
      {isLoading ? (
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {[1, 2, 3, 4].map((skeleton) => (
            <div
              key={skeleton}
              className="animate-pulse overflow-hidden rounded-lg border border-neutral-200 bg-white"
            >
              <div className="aspect-[4/3] bg-neutral-200" />
              <div className="space-y-3 p-6">
                <div className="h-4 w-1/3 bg-neutral-200" />
                <div className="h-6 w-2/3 bg-neutral-200" />
                <div className="h-5 w-1/2 bg-neutral-200" />
              </div>
            </div>
          ))}
        </div>
      ) : motorcycles.length === 0 ? (
        <div
          data-testid="empty-catalog-state"
          className="mt-10 rounded-lg border border-neutral-200 bg-white px-6 py-14 text-center"
        >
          <p className="font-display text-2xl font-bold text-neutral-900">
            Tidak ada unit yang cocok dengan filter Anda
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
            {showSavedOnly
              ? 'Anda belum menyimpan unit motor favorit. Klik tombol Simpan pada kartu unit untuk membandingkan.'
              : 'Coba ubah kata kunci pencarian atau reset filter untuk melihat seluruh unit ready stock di Sedayu Square.'}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-md border border-neutral-300 bg-neutral-950 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Filter Katalog</span>
          </button>
        </div>
      ) : (
        <div
          data-testid="motorcycle-grid"
          className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2"
        >
          {motorcycles.map((bike) => {
            const isSaved = savedIds.includes(bike.id);
            return (
              <article
                key={bike.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-neutral-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
                  <SafeImage
                    src={bike.imageUrl}
                    alt={`${bike.brand} ${bike.model} tahun ${bike.year}`}
                    fallbackTitle={`${bike.brand} ${bike.model}`}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-neutral-500">
                      <span>
                        {bike.brand} · {bike.category}
                      </span>
                      <span className="font-medium text-emerald-700">{bike.status}</span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-neutral-950">
                      {bike.model}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-neutral-600 tabular-nums">
                      <span>Tahun {bike.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bike.engineCc} cc</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatMileage(bike.mileageKm)}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-neutral-600 line-clamp-2">
                      {bike.inspectionSummary}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-4">
                    <div>
                      <span className="block text-xs text-neutral-500">Harga Tunai</span>
                      <span className="font-mono text-lg font-semibold text-neutral-950 tabular-nums">
                        {formatRupiah(bike.priceIdr)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleSaveUnit(bike.id)}
                        aria-pressed={isSaved}
                        aria-label={
                          isSaved
                            ? `Hapus ${bike.model} dari simpanan`
                            : `Simpan ${bike.model}`
                        }
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] ${
                          isSaved
                            ? 'border-[#c2410c] bg-[#c2410c]/10 text-[#9a3412]'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspectUnit(bike)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-neutral-800 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Detail Unit</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
