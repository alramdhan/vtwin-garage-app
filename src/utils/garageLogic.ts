import type {
  CategoryBreakdownItem,
  InquiryPayload,
  MonthlyPerformancePoint,
  Motorcycle,
  MotorcycleCategory,
  ReviewItem,
} from '../types/garage';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'year-desc';

export interface FilterCriteria {
  category: MotorcycleCategory;
  query: string;
  sortBy: SortOption;
}

export interface OpenStatusResult {
  isOpen: boolean;
  headline: string;
  detail: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMileage(km: number): string {
  return `${new Intl.NumberFormat('id-ID').format(km)} km`;
}

export function filterAndSortMotorcycles(
  motorcycles: Motorcycle[],
  criteria: FilterCriteria
): Motorcycle[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  const filtered = motorcycles.filter((bike) => {
    const matchesCategory =
      criteria.category === 'Semua' || bike.category === criteria.category;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchable = [
      bike.brand,
      bike.model,
      bike.category,
      String(bike.year),
      String(bike.engineCc),
      bike.color,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.priceIdr - b.priceIdr);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.priceIdr - a.priceIdr);
      break;
    case 'year-desc':
      sorted.sort((a, b) => b.year - a.year || a.mileageKm - b.mileageKm);
      break;
    case 'featured':
    default:
      break;
  }

  return sorted;
}

/**
 * Menghitung status buka/tutup showroom berdasarkan waktu Jakarta (WIB / UTC+7).
 * Jam operasional: Senin - Sabtu pukul 08.00 - 17.00 WIB. Minggu tutup (kunjungan janji temu).
 */
export function calculateGarageOpenStatus(now: Date = new Date()): OpenStatusResult {
  const jakartaFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  const parts = jakartaFormatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const totalMinutes = hour * 60 + minute;

  const openMinutes = 8 * 60; // 08:00 WIB
  const closeMinutes = 17 * 60; // 17:00 WIB

  if (weekday === 'Sun') {
    return {
      isOpen: false,
      headline: 'Tutup · Buka Senin 08.00 WIB',
      detail: 'Khusus hari Minggu melayani kunjungan dengan janji temu.',
    };
  }

  if (totalMinutes >= openMinutes && totalMinutes < closeMinutes) {
    return {
      isOpen: true,
      headline: 'Buka Sekarang · Tutup 17.00 WIB',
      detail: 'Showroom Sedayu Square Blok H-6 siap melayani inspeksi unit.',
    };
  }

  if (totalMinutes < openMinutes) {
    return {
      isOpen: false,
      headline: 'Tutup · Buka pukul 08.00 WIB',
      detail: 'Showroom segera beroperasi pukul 08.00 WIB.',
    };
  }

  const nextDayLabel = weekday === 'Sat' ? 'Senin 08.00 WIB' : 'Besok 08.00 WIB';
  const fridayToSaturday = weekday === 'Fri' ? 'Sabtu 08.00 WIB' : nextDayLabel;

  return {
    isOpen: false,
    headline: `Tutup · Buka ${fridayToSaturday}`,
    detail: 'Anda tetap dapat menjadwalkan kunjungan atau kirim pesan WhatsApp.',
  };
}

export function validateInquiryPayload(payload: InquiryPayload): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.customerName || payload.customerName.trim().length < 2) {
    errors.customerName = 'Nama lengkap minimal 2 karakter.';
  }

  const cleanedPhone = (payload.phone || '').replace(/[\s\-()]/g, '');
  const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
  if (!cleanedPhone) {
    errors.phone = 'Nomor WhatsApp wajib diisi.';
  } else if (!phoneRegex.test(cleanedPhone)) {
    errors.phone = 'Gunakan format nomor Indonesia yang valid (contoh: 0813-6445-6445).';
  }

  if (!payload.preferredDate) {
    errors.preferredDate = 'Pilih tanggal rencana kunjungan atau konsultasi.';
  }

  if (!payload.serviceType) {
    errors.serviceType = 'Pilih jenis layanan yang dibutuhkan.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateReviewPayload(input: {
  authorName: string;
  rating: number;
  comment: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.authorName || input.authorName.trim().length < 2) {
    errors.authorName = 'Nama minimal 2 karakter.';
  }

  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    errors.rating = 'Pilih rating antara 1 hingga 5 bintang.';
  }

  if (!input.comment || input.comment.trim().length < 10) {
    errors.comment = 'Ulasan minimal 10 karakter agar informatif bagi calon pembeli.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeRatingSummary(
  addedReviewsCount: number,
  newReviews: ReviewItem[],
  baseCount = 45,
  baseAverage = 4.8
): { average: number; totalCount: number } {
  if (newReviews.length === 0 || addedReviewsCount === 0) {
    return { average: baseAverage, totalCount: baseCount };
  }

  const recentCustom = newReviews.slice(0, addedReviewsCount);
  const baseSum = baseAverage * baseCount;
  const addedSum = recentCustom.reduce((acc, item) => acc + item.rating, 0);
  const totalCount = baseCount + recentCustom.length;
  const average = Math.round(((baseSum + addedSum) / totalCount) * 10) / 10;

  return { average, totalCount };
}

export function computeInventoryStats(motorcycles: Motorcycle[]): {
  availableCount: number;
  totalInventoryValueIdr: number;
  averagePriceIdr: number;
  categoryBreakdown: CategoryBreakdownItem[];
} {
  const available = motorcycles.filter((m) => m.status === 'Tersedia');
  const availableCount = available.length;
  const totalInventoryValueIdr = available.reduce((acc, m) => acc + m.priceIdr, 0);
  const averagePriceIdr =
    availableCount > 0 ? Math.round(totalInventoryValueIdr / availableCount) : 0;

  const categories: Array<Exclude<MotorcycleCategory, 'Semua'>> = [
    'Bobber',
    'Cruiser',
    'Heritage',
  ];

  const categoryBreakdown: CategoryBreakdownItem[] = categories.map((category) => {
    const group = available.filter((m) => m.category === category);
    const totalValueIdr = group.reduce((acc, m) => acc + m.priceIdr, 0);
    const sharePercent =
      totalInventoryValueIdr > 0
        ? Math.round((totalValueIdr / totalInventoryValueIdr) * 100)
        : 0;

    return {
      category,
      unitCount: group.length,
      totalValueIdr,
      sharePercent,
    };
  });

  return {
    availableCount,
    totalInventoryValueIdr,
    averagePriceIdr,
    categoryBreakdown,
  };
}

export function sliceMonthlyPerformance(
  series: MonthlyPerformancePoint[],
  monthsCount: 3 | 6
): MonthlyPerformancePoint[] {
  if (series.length <= monthsCount) return [...series];
  return series.slice(series.length - monthsCount);
}

