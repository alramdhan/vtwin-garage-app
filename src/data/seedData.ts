import type { BusinessProfile, Motorcycle, ReviewItem } from '../types/garage';

export const SHOWROOM_HERO_IMAGE = '/src/assets/images/hero_vtwin_showroom_1796391687379.png';
export const WORKSHOP_INSPECTION_IMAGE = '/src/assets/images/garage_inspection_bay_1796391689857.jpg';

export const BUSINESS_PROFILE: BusinessProfile = {
  name: 'Vtwin Garage',
  category: 'Dealer Motor V-Twin & Moge Bekas Terpercaya',
  rating: 4.8,
  reviewCount: 45,
  address:
    'SEDAYU SQUARE, Ruko, Blok H-6, RT.2/RW.12, Cengkareng Bar., Kecamatan Cengkareng, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11730',
  shortAddress: 'Sedayu Square, Ruko Blok H-6, Cengkareng Barat, Jakarta Barat',
  plusCode: 'VPFH+CQ West Cengkareng, West Jakarta City, Jakarta',
  phone: '0813-6445-6445',
  whatsappNumber: '6281364456445',
  instagramHandle: '@vtwingarage',
  instagramUrl: 'https://www.instagram.com/',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=SEDAYU+SQUARE+Blok+H-6+Cengkareng+Barat+Jakarta+Barat+11730',
  deliveryNote: 'Tersedia layanan pengiriman unit via towing tertutup ke seluruh Jabodetabek & Jawa-Bali.',
  hoursSummary: [
    { day: 'Senin', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Selasa', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Rabu', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Kamis', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Jumat', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Sabtu', hours: '08.00 – 17.00 WIB', isOpen: true },
    { day: 'Minggu', hours: 'Khusus Janji Temu', isOpen: false },
  ],
};

export const SEED_MOTORCYCLES: Motorcycle[] = [
  {
    id: 'vtg-883-iron',
    slug: 'sportster-iron-883-matte-black-2019',
    brand: 'Harley-Davidson',
    model: 'Sportster Iron 883 Custom',
    year: 2019,
    category: 'Bobber',
    engineCc: 883,
    mileageKm: 6420,
    priceIdr: 285000000,
    color: 'Matte Charcoal Black',
    transmission: '5-Speed Manual · Belt Drive',
    papers: 'Full Paper (BPKB & STNK Resmi Pajak Hidup)',
    status: 'Tersedia',
    imageUrl: '/src/assets/images/bike_sportster_iron_1796391688344.jpg',
    highlights: [
      'Knalpot stainless dual slip-on suara V-Twin padat',
      'Jok solo kulit jahitan diamond custom',
      'Ban Avon Safety Mileage kondisi 92%',
      'Bebas rembes, kelistrikan orisinal dan sehat',
    ],
    inspectionSummary:
      'Lulus inspeksi 42 titik di Vtwin Garage: kompresi mesin seimbang, belt drive bersih tanpa retak, oli mesin & primary baru diganti.',
    deliveryAvailable: true,
  },
  {
    id: 'vtg-1745-dyna',
    slug: 'dyna-low-rider-1745-obsidian-chrome-2020',
    brand: 'Harley-Davidson',
    model: 'Dyna Low Rider Chrome 107',
    year: 2020,
    category: 'Cruiser',
    engineCc: 1745,
    mileageKm: 4180,
    priceIdr: 445000000,
    color: 'Obsidian Gloss & Mirror Chrome',
    transmission: '6-Speed Cruise Drive · Belt Drive',
    papers: 'Full Paper ATPM (BPKB, STNK, Faktur Lengkap)',
    status: 'Tersedia',
    imageUrl: '/src/assets/images/bike_fatboy_chrome_1796391688117.jpg',
    highlights: [
      'Mesin Milwaukee-Eight 107 cu.in torsi instan',
      'Paket chrome orisinal pabrik terawat bebas oksidasi',
      'Velg alloy machined double disc depan',
      'Servis berkala tercatat lengkap',
    ],
    inspectionSummary:
      'Unit kolektor dengan jarak tempuh rendah. Diagnosis ECU bersih tanpa fault code, sistem pengereman ABS responsif, siap touring jauh.',
    deliveryAvailable: true,
  },
  {
    id: 'vtg-1200-forty-eight',
    slug: 'sportster-1200-gunmetal-bobber-2021',
    brand: 'Harley-Davidson',
    model: 'Forty-Eight 1200 Gunmetal Edition',
    year: 2021,
    category: 'Bobber',
    engineCc: 1202,
    mileageKm: 3250,
    priceIdr: 348000000,
    color: 'Satin Gunmetal & Tan Saddle',
    transmission: '5-Speed Manual · Belt Drive',
    papers: 'Full Paper (BPKB & STNK Jakarta Barat)',
    status: 'Tersedia',
    imageUrl: '/src/assets/images/bike_rebel_dark_1796391689394.jpg',
    highlights: [
      'Blacked-out Evolution 1200cc V-Twin dengan filter udara Screamin Eagle',
      'Headlamp Daymaker LED & stang dragbar ergonomis',
      'Jok kulit cokelat tan jahitan tangan',
      'Ban Avon Cobra Chrome tebal 95%',
    ],
    inspectionSummary:
      'Kondisi nyaris baru. Rangka lurus 100%, suspensi depan-belakang kering, pengisian aki dan starter bertenaga penuh.',
    deliveryAvailable: true,
  },
  {
    id: 'vtg-1133-heritage',
    slug: 'softail-heritage-1133-metallic-bronze-2018',
    brand: 'Indian / V-Twin Heritage',
    model: 'Heritage Classic 1133 Spoke',
    year: 2018,
    category: 'Heritage',
    engineCc: 1133,
    mileageKm: 8900,
    priceIdr: 365000000,
    color: 'Metallic Bronze & Chrome',
    transmission: '6-Speed Manual · Belt Drive',
    papers: 'Full Paper Resmi (BPKB & STNK Hidup)',
    status: 'Tersedia',
    imageUrl: '/src/assets/images/bike_heritage_bronze_1796391689716.jpg',
    highlights: [
      'Cat metallic bronze orisinal dengan pinstripe halus',
      'Velg jari-jari chrome klasik + ban Metzeler',
      'Dual exhaust chrome panjang berkarakter halus',
      'Posisi berkendara santai ideal untuk dalam kota & luar kota',
    ],
    inspectionSummary:
      'Sudah melewati inspeksi menyeluruh dan detailing bodi. Kampas rem, cairan rem, dan seal suspensi dalam kondisi prima.',
    deliveryAvailable: true,
  },
];

export const SEED_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    authorName: 'Hendrik Gunawan',
    rating: 5,
    dateLabel: '2 minggu lalu',
    unitPurchased: 'Sportster Iron 883',
    comment:
      'Tempat paling jujur kalau cari moge V-Twin bekas di Jakarta Barat. Semua riwayat servis dijelaskan terbuka, test ride di Sedayu Square juga nyaman. Unit langsung dikirim pakai towing sampai rumah di PIK dengan aman.',
    verifiedBuyer: true,
  },
  {
    id: 'rev-2',
    authorName: 'Reza Darmawan',
    rating: 5,
    dateLabel: '1 bulan lalu',
    unitPurchased: 'Dyna Low Rider 107',
    comment:
      'Kondisi motor sesuai foto dan deskripsi. Mekanik di Vtwin Garage sangat paham detail mesin V-Twin, tidak ada PR sama sekali saat dibawa pulang. Surat-surat BPKB dan faktur langsung dibantu cek keabsahannya.',
    verifiedBuyer: true,
  },
  {
    id: 'rev-3',
    authorName: 'Andika Pratama',
    rating: 5,
    dateLabel: '2 bulan lalu',
    unitPurchased: 'Forty-Eight 1200',
    comment:
      'Respon WhatsApp cepat dan sangat membantu konsultasi sebelum datang ke Ruko Blok H-6. Bisa tukar tambah unit dengan harga transparan. Rekomen banget untuk penghobi cruiser.',
    verifiedBuyer: true,
  },
  {
    id: 'rev-4',
    authorName: 'Daniel Sutanto',
    rating: 4,
    dateLabel: '3 bulan lalu',
    unitPurchased: 'Heritage Classic 1133',
    comment:
      'Showroom rapi dan unit pilihannya terkurasi. Proses negosiasi santai tanpa tekanan, pengiriman ke Bandung pakai towing tertutup tepat waktu.',
    verifiedBuyer: true,
  },
];

export const SEED_MONTHLY_PERFORMANCE = [
  { monthLabel: 'Jul', unitsSold: 2, inquiriesCount: 14, revenueMillionIdr: 640 },
  { monthLabel: 'Agu', unitsSold: 3, inquiriesCount: 19, revenueMillionIdr: 985 },
  { monthLabel: 'Sep', unitsSold: 2, inquiriesCount: 17, revenueMillionIdr: 710 },
  { monthLabel: 'Okt', unitsSold: 4, inquiriesCount: 24, revenueMillionIdr: 1380 },
  { monthLabel: 'Nov', unitsSold: 3, inquiriesCount: 21, revenueMillionIdr: 1090 },
  { monthLabel: 'Des', unitsSold: 4, inquiriesCount: 28, revenueMillionIdr: 1445 },
];

export const SEED_INQUIRIES = [
  {
    referenceCode: 'VTG-2026-1040',
    customerName: 'Bagas Prakoso',
    phone: '0812-8840-2190',
    serviceType: 'Cek Unit & Test Ride' as const,
    motorcycleId: 'vtg-883-iron',
    motorcycleTitle: 'Harley-Davidson Sportster Iron 883 Custom (2019)',
    preferredDate: '2026-12-05',
    notes: 'Rencana datang Sabtu pukul 10.00 WIB dari Puri Indah.',
    createdAt: '2026-12-03T09:15:00.000Z',
    status: 'Terkonfirmasi' as const,
  },
  {
    referenceCode: 'VTG-2026-1039',
    customerName: 'Kevin Halim',
    phone: '0811-9022-7711',
    serviceType: 'Konsultasi Pengiriman' as const,
    motorcycleId: 'vtg-1745-dyna',
    motorcycleTitle: 'Harley-Davidson Dyna Low Rider Chrome 107 (2020)',
    preferredDate: '2026-12-06',
    notes: 'Tanya estimasi towing tertutup ke Surabaya Barat.',
    createdAt: '2026-12-02T14:30:00.000Z',
    status: 'Terkonfirmasi' as const,
  },
  {
    referenceCode: 'VTG-2026-1038',
    customerName: 'Dimas Hartono',
    phone: '0818-7731-4500',
    serviceType: 'Tukar Tambah Moge' as const,
    motorcycleId: 'vtg-1200-forty-eight',
    motorcycleTitle: 'Harley-Davidson Forty-Eight 1200 Gunmetal Edition (2021)',
    preferredDate: '2026-12-01',
    notes: 'Trade-in dari Kawasaki Vulcan S 2022 full paper.',
    createdAt: '2026-12-01T11:00:00.000Z',
    status: 'Selesai' as const,
  },
];

