import WORKSHOP_INSPECTION_IMAGE from '/src/assets/images/garage_inspection_bay_1796391689857.jpg';
import { SafeImage } from './SafeImage';

const PILLARS = [
  {
    number: '01.',
    title: 'Inspeksi Teknis 42 Titik',
    description:
      'Setiap mesin V-Twin menjalani pemeriksaan kompresi silinder, kelistrikan, belt drive, sistem rem ABS, hingga diagnosis ECU sebelum tampil di showroom.',
  },
  {
    number: '02.',
    title: 'Legalitas Surat Terverifikasi',
    description:
      'Kami menjamin keabsahan BPKB, STNK, faktur pembelian, serta kecocokan nomor rangka dan nomor mesin untuk proses balik nama tanpa kendala.',
  },
  {
    number: '03.',
    title: 'Delivery Towing & Tukar Tambah',
    description:
      'Pengiriman unit aman menggunakan armada towing tertutup ke rumah Anda, serta opsi tukar tambah transparan untuk upgrade ke cc lebih besar.',
  },
];

export function WorkshopAboutSection() {
  return (
    <section
      id="tentang"
      className="border-y border-neutral-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-neutral-500">
                02. Standar Showroom
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl text-balance">
                Spesialis Motor Besar &amp; V-Twin di Jakarta Barat
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600 sm:text-base">
                Berlokasi strategis di kawasan Sedayu Square Blok H-6, Cengkareng Barat,
                Vtwin Garage hadir sebagai ruang temu bagi penggemar cruiser dan bobber yang
                mengutamakan transparansi kondisi unit dan kejelasan riwayat perawatan.
              </p>
            </div>

            <div className="mt-8 divide-y divide-neutral-200 border-t border-neutral-200">
              {PILLARS.map((pillar) => (
                <div key={pillar.number} className="py-5 first:pt-5 last:pb-0">
                  <h3 className="text-base font-semibold text-neutral-950">
                    <span className="mr-2 font-mono text-sm text-[#c2410c]">
                      {pillar.number}{' '}
                    </span>
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900">
              <SafeImage
                src={WORKSHOP_INSPECTION_IMAGE}
                alt="Mekanik senior memeriksa mesin V-Twin dan sistem pembuangan chrome di bengkel"
                fallbackTitle="Inspeksi Teknis Vtwin Garage"
                className="h-full w-full origin-bottom-left scale-[1.28] object-cover object-[22%_bottom]"
              />
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6"
                aria-hidden="false"
              >
                <p className="font-mono text-xs text-neutral-300">
                  Pra-Penjualan · Ruang Inspeksi Vtwin Garage
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  Pengecekan torsi baut rangka, kondisi kelistrikan, dan uji jalan sebelum unit
                  diserahkan ke pemilik baru.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
