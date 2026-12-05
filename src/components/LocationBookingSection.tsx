import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Instagram,
  MapPin,
  Phone,
  Share2,
} from 'lucide-react';
import type {
  BusinessProfile,
  InquiryReceipt,
  InquiryServiceType,
  Motorcycle,
} from '../types/garage';
import { validateInquiryPayload, type OpenStatusResult } from '../utils/garageLogic';

interface LocationBookingSectionProps {
  profile: BusinessProfile;
  openStatus: OpenStatusResult;
  motorcycles: Motorcycle[];
  preselectedMotorcycleId?: string;
}

const SERVICE_OPTIONS: InquiryServiceType[] = [
  'Cek Unit & Test Ride',
  'Konsultasi Pengiriman',
  'Tukar Tambah Moge',
  'Pencarian Unit Khusus',
];

export function LocationBookingSection({
  profile,
  openStatus,
  motorcycles,
  preselectedMotorcycleId,
}: LocationBookingSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] =
    useState<InquiryServiceType>('Cek Unit & Test Ride');
  const [motorcycleId, setMotorcycleId] = useState(preselectedMotorcycleId || '');
  const [preferredDate, setPreferredDate] = useState('2026-12-05');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);
  const [copiedKey, setCopiedKey] = useState<'address' | 'pluscode' | 'share' | null>(
    null
  );

  useEffect(() => {
    if (preselectedMotorcycleId) {
      setMotorcycleId(preselectedMotorcycleId);
      setServiceType('Cek Unit & Test Ride');
      setReceipt(null);
    }
  }, [preselectedMotorcycleId]);

  async function handleCopy(text: string, key: 'address' | 'pluscode' | 'share') {
    try {
      if (key === 'share' && navigator.share) {
        await navigator.share({
          title: profile.name,
          text: `${profile.name} — ${profile.shortAddress}`,
          url: window.location.href,
        });
        setCopiedKey('share');
      } else {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
      }
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const selectedBike = motorcycles.find((m) => m.id === motorcycleId);
    const payload = {
      customerName,
      phone,
      serviceType,
      motorcycleId: selectedBike?.id,
      motorcycleTitle: selectedBike
        ? `${selectedBike.brand} ${selectedBike.model} (${selectedBike.year})`
        : undefined,
      preferredDate,
      notes,
    };

    const validation = validateInquiryPayload(payload);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrors(data.errors || { form: data.error || 'Gagal mengirim jadwal.' });
        return;
      }

      setReceipt(data.receipt);
      setCustomerName('');
      setPhone('');
      setNotes('');
    } catch {
      setErrors({ form: 'Koneksi ke server bermasalah. Silakan hubungi via WhatsApp.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="lokasi"
      className="border-t border-neutral-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-neutral-200 pb-8">
          <p className="text-xs font-medium tracking-wide text-neutral-500">
            04. Lokasi Showroom &amp; Janji Temu
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl text-balance">
            Kunjungi Vtwin Garage di Sedayu Square
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Temui tim kami langsung di Cengkareng Barat, Jakarta Barat untuk inspeksi fisik,
            cek dokumen, atau jadwalkan konsultasi pengiriman ke kota Anda.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left column: Official Profile Info, Schedule & Directions */}
          <div className="space-y-8 lg:col-span-6">
            <div className="rounded-lg border border-neutral-200 bg-[#f6f6f4] p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#c2410c]" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-semibold text-neutral-950">
                    Alamat Showroom Resmi
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                    {profile.address}
                  </p>
                  <p className="mt-2 font-mono text-xs text-neutral-600">
                    Plus Code: {profile.plusCode}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={profile.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap"
                >
                  <span>Petunjuk Arah Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(profile.address, 'address')}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-100 whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === 'address' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'address' ? 'Alamat Disalin' : 'Salin Alamat'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy('VPFH+CQ', 'pluscode')}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-100 whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === 'pluscode' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'pluscode' ? 'Kode Disalin' : 'Salin VPFH+CQ'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy(window.location.href, 'share')}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-100 whitespace-nowrap cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-neutral-500" aria-hidden="true" />
                  <span>{copiedKey === 'share' ? 'Tautan Disalin' : 'Bagikan'}</span>
                </button>
              </div>
            </div>

            {/* Schedule & Direct Contact */}
            <div className="rounded-lg border border-neutral-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-neutral-500" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-neutral-950">
                    Jam Operasional Showroom
                  </h3>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    openStatus.isOpen ? 'text-emerald-700' : 'text-[#c2410c]'
                  }`}
                >
                  {openStatus.headline}
                </span>
              </div>

              <dl className="mt-4 divide-y divide-neutral-100 text-sm">
                {profile.hoursSummary.map((row) => (
                  <div key={row.day} className="flex items-center justify-between py-2.5">
                    <dt className="font-medium text-neutral-700">{row.day}</dt>
                    <dd
                      className={`font-mono text-xs tabular-nums ${
                        row.isOpen ? 'text-neutral-900' : 'text-neutral-500'
                      }`}
                    >
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-neutral-200 pt-5">
                <a
                  href={`tel:+${profile.whatsappNumber}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5 text-[#c2410c]" aria-hidden="true" />
                  <span className="font-mono">{profile.phone}</span>
                </a>

                <a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 whitespace-nowrap"
                >
                  <Instagram className="h-3.5 w-3.5 text-neutral-700" aria-hidden="true" />
                  <span>instagram.com</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Live Appointment / Consultation Booking Form */}
          <div className="lg:col-span-6">
            <div className="h-full rounded-lg border border-neutral-200 bg-[#f6f6f4] p-6 sm:p-8">
              {receipt ? (
                <div
                  data-testid="booking-confirmation"
                  className="flex h-full flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-emerald-700">
                      {receipt.status} · Kode Booking {receipt.referenceCode}
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-bold text-neutral-950">
                      Jadwal Kunjungan Diterima
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      Tim Vtwin Garage telah mencatat permintaan Anda. Kami akan menghubungi
                      nomor WhatsApp Anda sebelum jadwal kunjungan untuk konfirmasi kesiapan
                      unit.
                    </p>

                    <dl className="mt-6 divide-y divide-neutral-200 rounded-md border border-neutral-200 bg-white px-4 text-sm">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-neutral-500">Nama</dt>
                        <dd className="font-medium text-neutral-900">{receipt.customerName}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-neutral-500">WhatsApp</dt>
                        <dd className="font-mono text-neutral-900">{receipt.phone}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-neutral-500">Layanan</dt>
                        <dd className="font-medium text-neutral-900">{receipt.serviceType}</dd>
                      </div>
                      {receipt.motorcycleTitle && (
                        <div className="flex justify-between gap-4 py-3">
                          <dt className="text-neutral-500">Unit Pilihan</dt>
                          <dd className="font-medium text-neutral-900 text-right">
                            {receipt.motorcycleTitle}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-neutral-500">Tanggal Rencana</dt>
                        <dd className="font-mono text-neutral-900">{receipt.preferredDate}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setReceipt(null)}
                      className="inline-flex min-h-11 items-center justify-center rounded-md bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 cursor-pointer"
                    >
                      Buat Jadwal Lain
                    </button>
                    <a
                      href={`https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(
                        `Halo Vtwin Garage, saya sudah booking jadwal (${receipt.referenceCode}) atas nama ${receipt.customerName} untuk tanggal ${receipt.preferredDate}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100"
                    >
                      Konfirmasi via WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-neutral-950">
                      Jadwalkan Cek Unit atau Konsultasi
                    </h3>
                    <p className="mt-1 text-sm text-neutral-600">
                      Isi formulir untuk memastikan unit siap dinyalakan saat Anda tiba di
                      Sedayu Square Blok H-6.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-neutral-700"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nama Anda"
                        className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                      />
                      {errors.customerName && (
                        <p className="mt-1 text-xs text-red-700">{errors.customerName}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-medium text-neutral-700"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0813-xxxx-xxxx"
                        className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-service"
                        className="block text-xs font-medium text-neutral-700"
                      >
                        Jenis Layanan *
                      </label>
                      <select
                        id="booking-service"
                        value={serviceType}
                        onChange={(e) =>
                          setServiceType(e.target.value as InquiryServiceType)
                        }
                        className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.serviceType && (
                        <p className="mt-1 text-xs text-red-700">{errors.serviceType}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-medium text-neutral-700"
                      >
                        Tanggal Rencana *
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 font-mono text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                      />
                      {errors.preferredDate && (
                        <p className="mt-1 text-xs text-red-700">{errors.preferredDate}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-unit"
                      className="block text-xs font-medium text-neutral-700"
                    >
                      Unit yang Diminati (Opsional)
                    </label>
                    <select
                      id="booking-unit"
                      value={motorcycleId}
                      onChange={(e) => setMotorcycleId(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                    >
                      <option value="">Konsultasi umum / belum menentukan unit</option>
                      {motorcycles.map((bike) => (
                        <option key={bike.id} value={bike.id}>
                          {bike.brand} {bike.model} ({bike.year})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-medium text-neutral-700"
                    >
                      Catatan Tambahan
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Rencana datang Sabtu pukul 10.00 WIB, ingin cek unit dan simulasi pengiriman ke Bekasi..."
                      className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white p-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
                    />
                  </div>

                  {errors.form && <p className="text-xs text-red-700">{errors.form}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-[#c2410c] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9a3412] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                  >
                    {submitting ? 'Mengirim Permintaan...' : 'Kirim Jadwal Kunjungan'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
