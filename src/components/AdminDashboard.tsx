import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bike,
  CalendarCheck,
  CheckCircle2,
  LayoutDashboard,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type {
  AdminSummaryResponse,
  BusinessProfile,
  InquiryReceipt,
  MotorcycleCategory,
} from '../types/garage';
import {
  calculateGarageOpenStatus,
  formatMileage,
  formatRupiah,
  sliceMonthlyPerformance,
} from '../utils/garageLogic';

interface AdminDashboardProps {
  profile: BusinessProfile;
  onBackToSite: () => void;
}

type InquiryStatusFilter = 'Semua' | 'Terkonfirmasi' | 'Selesai';
type AdminSection = 'overview' | 'analytics' | 'inquiries' | 'inventory' | 'showroom';

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'analytics', label: 'Grafik & Tren', icon: BarChart3 },
  { id: 'inquiries', label: 'Jadwal Kunjungan', icon: CalendarCheck },
  { id: 'inventory', label: 'Stok Unit', icon: Bike },
  { id: 'showroom', label: 'Info Showroom', icon: MapPin },
];

export function AdminDashboard({ profile, onBackToSite }: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [summary, setSummary] = useState<AdminSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [monthsRange, setMonthsRange] = useState<3 | 6>(6);
  const [activeMonthLabel, setActiveMonthLabel] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<InquiryStatusFilter>('Semua');
  const [inquirySearch, setInquirySearch] = useState('');
  const [updatingCode, setUpdatingCode] = useState<string | null>(null);

  const [inventoryCategory, setInventoryCategory] = useState<MotorcycleCategory>('Semua');

  const openStatus = useMemo(() => calculateGarageOpenStatus(new Date()), []);

  async function fetchSummary() {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/summary');
      if (!response.ok) {
        throw new Error('Gagal memuat ringkasan admin');
      }
      const data = (await response.json()) as AdminSummaryResponse;
      setSummary(data);
    } catch {
      setError('Tidak dapat terhubung ke server. Muat ulang halaman untuk mencoba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchSummary();
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [sidebarOpen]);

  async function handleToggleInquiryStatus(inquiry: InquiryReceipt) {
    const nextStatus = inquiry.status === 'Terkonfirmasi' ? 'Selesai' : 'Terkonfirmasi';
    setUpdatingCode(inquiry.referenceCode);
    try {
      const response = await fetch(
        `/api/admin/inquiries/${encodeURIComponent(inquiry.referenceCode)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (response.ok) {
        const data = (await response.json()) as { inquiry: InquiryReceipt };
        setSummary((prev) =>
          prev
            ? {
                ...prev,
                recentInquiries: prev.recentInquiries.map((item) =>
                  item.referenceCode === inquiry.referenceCode ? data.inquiry : item
                ),
              }
            : prev
        );
      }
    } finally {
      setUpdatingCode(null);
    }
  }

  const chartSeries = useMemo(() => {
    if (!summary) return [];
    return sliceMonthlyPerformance(summary.monthlyPerformance, monthsRange);
  }, [summary, monthsRange]);

  const maxInquiries = useMemo(() => {
    if (chartSeries.length === 0) return 30;
    return Math.max(...chartSeries.map((d) => d.inquiriesCount), 10);
  }, [chartSeries]);

  const activePoint = useMemo(() => {
    if (chartSeries.length === 0) return null;
    if (activeMonthLabel) {
      return (
        chartSeries.find((p) => p.monthLabel === activeMonthLabel) ??
        chartSeries[chartSeries.length - 1]
      );
    }
    return chartSeries[chartSeries.length - 1];
  }, [chartSeries, activeMonthLabel]);

  const filteredInquiries = useMemo(() => {
    if (!summary) return [];
    const q = inquirySearch.trim().toLowerCase();
    return summary.recentInquiries.filter((item) => {
      if (statusFilter !== 'Semua' && item.status !== statusFilter) return false;
      if (!q) return true;
      return `${item.referenceCode} ${item.customerName} ${item.phone} ${item.serviceType} ${
        item.motorcycleTitle ?? ''
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [summary, statusFilter, inquirySearch]);

  const filteredMotorcycles = useMemo(() => {
    if (!summary) return [];
    if (inventoryCategory === 'Semua') return summary.motorcycles;
    return summary.motorcycles.filter((m) => m.category === inventoryCategory);
  }, [summary, inventoryCategory]);

  const pendingInquiriesCount = useMemo(() => {
    if (!summary) return 0;
    return summary.recentInquiries.filter((i) => i.status === 'Terkonfirmasi').length;
  }, [summary]);

  const activeSectionMeta =
    SIDEBAR_ITEMS.find((item) => item.id === activeSection) ?? SIDEBAR_ITEMS[0];

  function handleSelectSection(section: AdminSection) {
    setActiveSection(section);
    setSidebarOpen(false);
  }

  function renderSidebarContent(isMobileDrawer: boolean) {
    return (
      <div className="flex h-full flex-col justify-between bg-white">
        <div>
          <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-neutral-950">
                {profile.name}
              </span>
              <span className="block text-[11px] font-medium text-neutral-500">
                Panel Pengelola
              </span>
            </div>

            {isMobileDrawer && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <nav aria-label="Menu Dashboard Admin" className="space-y-1 p-3">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const rightCount =
                item.id === 'inquiries' && summary
                  ? pendingInquiriesCount
                  : item.id === 'inventory' && summary
                  ? summary.motorcycles.length
                  : null;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] ${
                    isActive
                      ? 'bg-neutral-950 text-white'
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#f97316]' : 'text-neutral-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>

                  {rightCount !== null && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-neutral-300' : 'text-neutral-500'
                      }`}
                    >
                      {rightCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-neutral-200 p-4">
          <div className="mb-3 text-xs">
            <p className="font-medium text-neutral-500">Showroom Cengkareng</p>
            <p
              className={`mt-0.5 font-semibold ${
                openStatus.isOpen ? 'text-emerald-700' : 'text-[#c2410c]'
              }`}
            >
              {openStatus.headline}
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="flex w-full min-h-10 items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Website</span>
          </button>
        </div>
      </div>
    );
  }

  const showKpis = activeSection === 'overview' || activeSection === 'analytics';
  const showCharts = activeSection === 'overview' || activeSection === 'analytics';
  const showInquiries = activeSection === 'overview' || activeSection === 'inquiries';
  const showInventory = activeSection === 'overview' || activeSection === 'inventory';
  const showShowroomInfo = activeSection === 'showroom';

  return (
    <div className="flex min-h-screen bg-[#f6f6f4] text-neutral-950">
      {/* Desktop Persistent Sidebar */}
      <aside
        aria-label="Sidebar Navigasi Admin"
        className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-neutral-200"
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Slide-over Sidebar Drawer */}
      {sidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi Admin"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] border-r border-neutral-200 bg-white shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Workspace Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Menu Trigger (mobile) + Breadcrumb on left, 2 compact actions on right */}
        <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu sidebar"
                aria-expanded={sidebarOpen}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 lg:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="font-semibold text-neutral-950 whitespace-nowrap lg:hidden">
                  {profile.name}
                </span>
                <span className="text-neutral-400 lg:hidden" aria-hidden="true">
                  /
                </span>
                <span className="hidden text-neutral-500 lg:inline whitespace-nowrap">
                  Admin
                </span>
                <span className="hidden text-neutral-400 lg:inline" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-semibold text-neutral-900">
                  {activeSectionMeta.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={fetchSummary}
                disabled={isLoading}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={onBackToSite}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Profil Publik</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-950">
                {activeSection === 'overview' && 'Dashboard Operasional Showroom'}
                {activeSection === 'analytics' && 'Grafik & Tren Penjualan'}
                {activeSection === 'inquiries' && 'Jadwal Kunjungan & Konsultasi'}
                {activeSection === 'inventory' && 'Stok Unit V-Twin Showroom'}
                {activeSection === 'showroom' && 'Informasi Profil & Lokasi Showroom'}
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                {activeSection === 'overview' &&
                  'Ringkasan performa penjualan, stok motor V-Twin, dan jadwal kunjungan pelanggan.'}
                {activeSection === 'analytics' &&
                  'Analisis permintaan bulanan, unit terjual, dan distribusi nilai stok berdasarkan kategori.'}
                {activeSection === 'inquiries' &&
                  'Pantau dan perbarui status kunjungan cek unit maupun konsultasi pengiriman.'}
                {activeSection === 'inventory' &&
                  'Daftar lengkap unit motor V-Twin ready stock di Sedayu Square Blok H-6.'}
                {activeSection === 'showroom' &&
                  'Detail resmi operasional, alamat, Plus Code, dan kontak Vtwin Garage Jakarta Barat.'}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="block text-xs text-neutral-500">Status Operasional WIB</span>
              <span
                className={`text-xs font-semibold ${
                  openStatus.isOpen ? 'text-emerald-700' : 'text-[#c2410c]'
                }`}
              >
                {openStatus.headline}
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={fetchSummary}
                className="rounded border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-900 hover:bg-red-100 cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {isLoading && !summary ? (
            <div className="mt-8 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-28 animate-pulse rounded-lg border border-neutral-200 bg-white p-5"
                  />
                ))}
              </div>
              <div className="h-80 animate-pulse rounded-lg border border-neutral-200 bg-white" />
            </div>
          ) : summary ? (
            <div className="mt-8 space-y-8">
              {/* KPI Metrics */}
              {showKpis && (
                <section aria-label="Ringkasan KPI">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-lg border border-neutral-200 bg-white p-5">
                      <p className="text-xs font-medium text-neutral-500">
                        Total Nilai Stok Ready
                      </p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-neutral-950 tabular-nums">
                        {formatRupiah(summary.inventoryStats.totalInventoryValueIdr)}
                      </p>
                      <p className="mt-1 text-xs text-neutral-600 tabular-nums">
                        {summary.inventoryStats.availableCount} unit siap inspeksi di showroom
                      </p>
                    </div>

                    <div className="rounded-lg border border-neutral-200 bg-white p-5">
                      <p className="text-xs font-medium text-neutral-500">
                        Jadwal Kunjungan Masuk
                      </p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-neutral-950 tabular-nums">
                        {summary.recentInquiries.length} Jadwal
                      </p>
                      <p className="mt-1 text-xs text-neutral-600 tabular-nums">
                        {pendingInquiriesCount} jadwal aktif menunggu konfirmasi
                      </p>
                    </div>

                    <div className="rounded-lg border border-neutral-200 bg-white p-5">
                      <p className="text-xs font-medium text-neutral-500">
                        Reputasi Google Maps
                      </p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-neutral-950 tabular-nums">
                        {summary.ratingSummary.average.toFixed(1)} / 5.0
                      </p>
                      <p className="mt-1 text-xs text-neutral-600 tabular-nums">
                        Berdasarkan {summary.ratingSummary.totalCount} ulasan pelanggan
                      </p>
                    </div>

                    <div className="rounded-lg border border-neutral-200 bg-white p-5">
                      <p className="text-xs font-medium text-neutral-500">Rata-rata Harga Unit</p>
                      <p className="mt-2 font-mono text-2xl font-semibold text-neutral-950 tabular-nums">
                        {formatRupiah(summary.inventoryStats.averagePriceIdr)}
                      </p>
                      <p className="mt-1 text-xs text-neutral-600">
                        Segmen Cruiser, Bobber &amp; Heritage
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Charts Row */}
              {showCharts && (
                <section
                  aria-label="Grafik Performa dan Komposisi Stok"
                  className="grid grid-cols-1 gap-6 xl:grid-cols-12"
                >
                  {/* Chart 1: Monthly Inquiries & Units Sold */}
                  <div className="min-w-0 rounded-lg border border-neutral-200 bg-white p-5 sm:p-6 xl:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                      <div>
                        <h2 className="text-base font-semibold text-neutral-950">
                          Tren Permintaan &amp; Penjualan Unit
                        </h2>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          Perbandingan jadwal masuk dan unit terjual per bulan
                        </p>
                      </div>

                      <div
                        role="group"
                        aria-label="Rentang bulan grafik"
                        className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5"
                      >
                        {([3, 6] as const).map((range) => (
                          <button
                            key={range}
                            type="button"
                            onClick={() => setMonthsRange(range)}
                            aria-pressed={monthsRange === range}
                            className={`rounded px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                              monthsRange === range
                                ? 'bg-white text-neutral-950 shadow-xs'
                                : 'text-neutral-600 hover:text-neutral-950'
                            }`}
                          >
                            {range} Bulan
                          </button>
                        ))}
                      </div>
                    </div>

                    {activePoint && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-neutral-50 px-4 py-2.5 text-xs">
                        <span className="font-semibold text-neutral-900">
                          Bulan {activePoint.monthLabel}
                        </span>
                        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-neutral-700">
                          <span>{activePoint.inquiriesCount} permintaan</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#c2410c]">
                            {activePoint.unitsSold} unit terjual
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Omzet ~Rp {activePoint.revenueMillionIdr} Jt</span>
                        </div>
                      </div>
                    )}

                    <div
                      data-testid="monthly-performance-chart"
                      className="mt-6 flex h-56 items-end justify-between gap-1.5 border-b border-neutral-200 px-1 pb-2 sm:gap-3 sm:px-2"
                    >
                      {chartSeries.map((point) => {
                        const inquiryHeightPct = Math.max(
                          12,
                          Math.round((point.inquiriesCount / maxInquiries) * 100)
                        );
                        const soldHeightPct = Math.max(
                          8,
                          Math.round((point.unitsSold / maxInquiries) * 100 * 3)
                        );
                        const isFocused = activePoint?.monthLabel === point.monthLabel;

                        return (
                          <button
                            key={point.monthLabel}
                            type="button"
                            onMouseEnter={() => setActiveMonthLabel(point.monthLabel)}
                            onFocus={() => setActiveMonthLabel(point.monthLabel)}
                            onClick={() => setActiveMonthLabel(point.monthLabel)}
                            aria-label={`${point.monthLabel}: ${point.inquiriesCount} permintaan, ${point.unitsSold} unit terjual`}
                            className={`group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-md p-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] sm:p-1.5 ${
                              isFocused ? 'bg-neutral-50' : 'hover:bg-neutral-50/60'
                            }`}
                          >
                            <div className="flex h-44 w-full items-end justify-center gap-1 sm:gap-1.5">
                              <div className="flex h-full w-3 flex-col items-center justify-end sm:w-5">
                                <span className="mb-1 font-mono text-[10px] text-neutral-500 tabular-nums">
                                  {point.inquiriesCount}
                                </span>
                                <div
                                  style={{ height: `${inquiryHeightPct}%` }}
                                  className="w-full rounded-t bg-neutral-800 transition-all duration-200 group-hover:bg-neutral-950"
                                />
                              </div>

                              <div className="flex h-full w-3 flex-col items-center justify-end sm:w-5">
                                <span className="mb-1 font-mono text-[10px] font-semibold text-[#c2410c] tabular-nums">
                                  {point.unitsSold}
                                </span>
                                <div
                                  style={{ height: `${Math.min(100, soldHeightPct)}%` }}
                                  className="w-full rounded-t bg-[#c2410c] transition-all duration-200"
                                />
                              </div>
                            </div>

                            <span className="font-mono text-xs font-medium text-neutral-700">
                              {point.monthLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-neutral-600">
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2.5 w-2.5 rounded-xs bg-neutral-800" />
                        <span>Permintaan Kunjungan</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#c2410c]" />
                        <span>Unit Terjual</span>
                      </div>
                    </div>
                  </div>

                  {/* Chart 2: Category Distribution */}
                  <div className="flex min-w-0 flex-col justify-between rounded-lg border border-neutral-200 bg-white p-5 sm:p-6 xl:col-span-5">
                    <div>
                      <div className="border-b border-neutral-100 pb-4">
                        <h2 className="text-base font-semibold text-neutral-950">
                          Komposisi Stok per Kategori
                        </h2>
                        <p className="mt-0.5 text-xs text-neutral-500">
                          Distribusi nilai aset unit ready stock saat ini
                        </p>
                      </div>

                      <div className="mt-6 space-y-5">
                        {summary.inventoryStats.categoryBreakdown.map((item) => (
                          <div key={item.category}>
                            <div className="flex items-baseline justify-between text-sm">
                              <span className="font-semibold text-neutral-900">
                                {item.category}
                                <span className="ml-2 text-xs font-normal text-neutral-500">
                                  ({item.unitCount} unit)
                                </span>
                              </span>
                              <span className="font-mono text-xs font-semibold text-neutral-800 tabular-nums">
                                {item.sharePercent}%
                              </span>
                            </div>
                            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-sm bg-neutral-100">
                              <div
                                style={{ width: `${item.sharePercent}%` }}
                                className="h-full rounded-sm bg-[#c2410c] transition-all duration-300"
                              />
                            </div>
                            <p className="mt-1.5 font-mono text-xs text-neutral-600 tabular-nums">
                              {formatRupiah(item.totalValueIdr)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-neutral-100 pt-4 text-xs leading-relaxed text-neutral-600">
                      <p className="font-semibold text-neutral-900">
                        Lokasi &amp; Kontak Showroom
                      </p>
                      <p className="mt-1">{profile.shortAddress}</p>
                      <p className="mt-0.5 font-mono text-neutral-700">
                        {profile.phone} · Plus Code VPFH+CQ
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Operational Inquiries & Inventory Section */}
              {(showInquiries || showInventory) && (
                <section
                  aria-label="Informasi Operasional Penting"
                  className="grid grid-cols-1 gap-6 xl:grid-cols-12"
                >
                  {showInquiries && (
                    <div
                      className={`min-w-0 rounded-lg border border-neutral-200 bg-white p-5 sm:p-6 ${
                        activeSection === 'inquiries' ? 'xl:col-span-12' : 'xl:col-span-7'
                      }`}
                    >
                      <div className="flex flex-col gap-4 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h2 className="text-base font-semibold text-neutral-950">
                            Jadwal Kunjungan &amp; Konsultasi
                          </h2>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            Data pengajuan pelanggan dari formulir website
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative">
                            <label htmlFor="admin-inquiry-search" className="sr-only">
                              Cari jadwal kunjungan
                            </label>
                            <Search
                              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
                              aria-hidden="true"
                            />
                            <input
                              id="admin-inquiry-search"
                              type="search"
                              value={inquirySearch}
                              onChange={(e) => setInquirySearch(e.target.value)}
                              placeholder="Cari nama atau kode..."
                              className="h-8 w-44 rounded-md border border-neutral-300 pl-8 pr-2.5 text-xs text-neutral-900 focus:border-[#c2410c] focus:outline-none"
                            />
                          </div>

                          <div
                            role="tablist"
                            aria-label="Filter status jadwal"
                            className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5"
                          >
                            {(['Semua', 'Terkonfirmasi', 'Selesai'] as const).map((status) => (
                              <button
                                key={status}
                                role="tab"
                                type="button"
                                aria-selected={statusFilter === status}
                                onClick={() => setStatusFilter(status)}
                                className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                  statusFilter === status
                                    ? 'bg-white text-neutral-950 shadow-xs'
                                    : 'text-neutral-600 hover:text-neutral-950'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {filteredInquiries.length === 0 ? (
                        <div className="py-10 text-center text-sm text-neutral-600">
                          Tidak ada jadwal kunjungan yang sesuai filter.
                        </div>
                      ) : (
                        <div className="mt-2 overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-neutral-200 text-neutral-500">
                                <th className="py-2.5 pr-3 font-medium">Kode &amp; Pelanggan</th>
                                <th className="py-2.5 px-3 font-medium">Layanan &amp; Unit</th>
                                <th className="py-2.5 px-3 font-medium">Tanggal</th>
                                <th className="py-2.5 px-3 font-medium">Status</th>
                                <th className="py-2.5 pl-3 text-right font-medium">Aksi</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                              {filteredInquiries.map((inq) => (
                                <tr key={inq.referenceCode} className="hover:bg-neutral-50">
                                  <td className="py-3 pr-3 align-top">
                                    <span className="block font-mono font-semibold text-neutral-900">
                                      {inq.referenceCode}
                                    </span>
                                    <span className="mt-0.5 block font-medium text-neutral-800">
                                      {inq.customerName}
                                    </span>
                                    <span className="block font-mono text-[11px] text-neutral-500">
                                      {inq.phone}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 align-top">
                                    <span className="block font-medium text-neutral-900">
                                      {inq.serviceType}
                                    </span>
                                    <span className="mt-0.5 block text-neutral-600">
                                      {inq.motorcycleTitle || 'Konsultasi umum'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 align-top font-mono text-neutral-700 tabular-nums whitespace-nowrap">
                                    {inq.preferredDate}
                                  </td>
                                  <td className="py-3 px-3 align-top whitespace-nowrap">
                                    <span
                                      className={`font-semibold ${
                                        inq.status === 'Selesai'
                                          ? 'text-emerald-700'
                                          : 'text-[#c2410c]'
                                      }`}
                                    >
                                      {inq.status}
                                    </span>
                                  </td>
                                  <td className="py-3 pl-3 text-right align-top whitespace-nowrap">
                                    <button
                                      type="button"
                                      disabled={updatingCode === inq.referenceCode}
                                      onClick={() => handleToggleInquiryStatus(inq)}
                                      className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100 cursor-pointer disabled:opacity-50"
                                    >
                                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                      <span>
                                        {inq.status === 'Terkonfirmasi'
                                          ? 'Tandai Selesai'
                                          : 'Aktifkan'}
                                      </span>
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {showInventory && (
                    <div
                      className={`min-w-0 rounded-lg border border-neutral-200 bg-white p-5 sm:p-6 ${
                        activeSection === 'inventory' ? 'xl:col-span-12' : 'xl:col-span-5'
                      }`}
                    >
                      <div className="flex flex-col gap-3 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h2 className="text-base font-semibold text-neutral-950">
                            Daftar Stok Unit Ready
                          </h2>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            Ringkasan harga dan jarak tempuh unit di showroom
                          </p>
                        </div>

                        {activeSection === 'inventory' && (
                          <div
                            role="tablist"
                            aria-label="Filter kategori stok"
                            className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5"
                          >
                            {(['Semua', 'Bobber', 'Cruiser', 'Heritage'] as const).map(
                              (cat) => (
                                <button
                                  key={cat}
                                  role="tab"
                                  type="button"
                                  aria-selected={inventoryCategory === cat}
                                  onClick={() => setInventoryCategory(cat)}
                                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                    inventoryCategory === cat
                                      ? 'bg-white text-neutral-950 shadow-xs'
                                      : 'text-neutral-600 hover:text-neutral-950'
                                  }`}
                                >
                                  {cat}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-neutral-200 text-neutral-500">
                              <th className="py-2.5 pr-3 font-medium">Unit</th>
                              <th className="py-2.5 px-2 text-right font-medium">Odometer</th>
                              <th className="py-2.5 pl-3 text-right font-medium">Harga</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100">
                            {filteredMotorcycles.map((bike) => (
                              <tr key={bike.id} className="hover:bg-neutral-50">
                                <td className="py-3 pr-3">
                                  <span className="block font-medium text-neutral-900">
                                    {bike.model}
                                  </span>
                                  <span className="text-[11px] text-neutral-500">
                                    {bike.year} · {bike.engineCc} cc · {bike.category} ·{' '}
                                    {bike.status}
                                  </span>
                                </td>
                                <td className="py-3 px-2 text-right font-mono text-neutral-700 tabular-nums whitespace-nowrap">
                                  {formatMileage(bike.mileageKm)}
                                </td>
                                <td className="py-3 pl-3 text-right font-mono font-semibold text-neutral-950 tabular-nums whitespace-nowrap">
                                  {formatRupiah(bike.priceIdr)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Showroom Official Details Section */}
              {showShowroomInfo && (
                <section
                  aria-label="Detail Informasi Showroom"
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-7">
                    <h2 className="text-base font-semibold text-neutral-950">
                      Identitas &amp; Alamat Resmi
                    </h2>
                    <dl className="mt-4 divide-y divide-neutral-100 text-sm">
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Nama Bisnis</dt>
                        <dd className="mt-1 font-semibold text-neutral-950">{profile.name}</dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Kategori</dt>
                        <dd className="mt-1 text-neutral-800">{profile.category}</dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Alamat Lengkap</dt>
                        <dd className="mt-1 leading-relaxed text-neutral-800">
                          {profile.address}
                        </dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Plus Code Google Maps</dt>
                        <dd className="mt-1 font-mono text-neutral-800">{profile.plusCode}</dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Telepon / WhatsApp</dt>
                        <dd className="mt-1 font-mono text-neutral-800">{profile.phone}</dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-xs text-neutral-500">Pengiriman</dt>
                        <dd className="mt-1 text-neutral-800">{profile.deliveryNote}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-5">
                    <h2 className="text-base font-semibold text-neutral-950">
                      Jadwal Operasional Showroom
                    </h2>
                    <dl className="mt-4 divide-y divide-neutral-100 text-sm">
                      {profile.hoursSummary.map((row) => (
                        <div key={row.day} className="flex items-center justify-between py-2.5">
                          <dt className="font-medium text-neutral-700">{row.day}</dt>
                          <dd className="font-mono text-xs text-neutral-900 tabular-nums">
                            {row.hours}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </section>
              )}
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
