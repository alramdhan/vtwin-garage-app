export type MotorcycleCategory = 'Semua' | 'Bobber' | 'Cruiser' | 'Heritage';

export type MotorcycleStatus = 'Tersedia' | 'Dipesan' | 'Terjual';

export interface Motorcycle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  year: number;
  category: Exclude<MotorcycleCategory, 'Semua'>;
  engineCc: number;
  mileageKm: number;
  priceIdr: number;
  color: string;
  transmission: string;
  papers: string;
  status: MotorcycleStatus;
  imageUrl: string;
  highlights: string[];
  inspectionSummary: string;
  deliveryAvailable: boolean;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  dateLabel: string;
  unitPurchased?: string;
  comment: string;
  verifiedBuyer: boolean;
}

export interface BusinessHour {
  day: string;
  hours: string;
  isOpen: boolean;
}

export interface BusinessProfile {
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  address: string;
  shortAddress: string;
  plusCode: string;
  phone: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  googleMapsUrl: string;
  deliveryNote: string;
  hoursSummary: BusinessHour[];
}

export type InquiryServiceType =
  | 'Cek Unit & Test Ride'
  | 'Konsultasi Pengiriman'
  | 'Tukar Tambah Moge'
  | 'Pencarian Unit Khusus';

export interface InquiryPayload {
  customerName: string;
  phone: string;
  serviceType: InquiryServiceType;
  motorcycleId?: string;
  motorcycleTitle?: string;
  preferredDate: string;
  notes?: string;
}

export interface InquiryReceipt extends InquiryPayload {
  referenceCode: string;
  createdAt: string;
  status: 'Terkonfirmasi' | 'Selesai';
}

export interface MonthlyPerformancePoint {
  monthLabel: string;
  unitsSold: number;
  inquiriesCount: number;
  revenueMillionIdr: number;
}

export interface CategoryBreakdownItem {
  category: Exclude<MotorcycleCategory, 'Semua'>;
  unitCount: number;
  totalValueIdr: number;
  sharePercent: number;
}

export interface AdminSummaryResponse {
  inventoryStats: {
    availableCount: number;
    totalInventoryValueIdr: number;
    averagePriceIdr: number;
    categoryBreakdown: CategoryBreakdownItem[];
  };
  ratingSummary: {
    average: number;
    totalCount: number;
  };
  monthlyPerformance: MonthlyPerformancePoint[];
  recentInquiries: InquiryReceipt[];
  motorcycles: Motorcycle[];
}

