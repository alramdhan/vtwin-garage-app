import { useState, type FormEvent } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import type { ReviewItem } from '../types/garage';
import { validateReviewPayload } from '../utils/garageLogic';

interface ReviewsSectionProps {
  reviews: ReviewItem[];
  averageRating: number;
  totalReviews: number;
  onReviewSubmitted: (
    review: ReviewItem,
    newAverage: number,
    newTotal: number
  ) => void;
}

export function ReviewsSection({
  reviews,
  averageRating,
  totalReviews,
  onReviewSubmitted,
}: ReviewsSectionProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [unitPurchased, setUnitPurchased] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitNotice(null);

    const check = validateReviewPayload({ authorName, rating, comment });
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          unitPurchased,
          rating,
          comment,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrors(data.errors || { form: data.error || 'Gagal mengirim ulasan.' });
        return;
      }

      onReviewSubmitted(data.review, data.rating, data.totalCount);
      setAuthorName('');
      setUnitPurchased('');
      setRating(5);
      setComment('');
      setFormOpen(false);
      setSubmitNotice('Terima kasih, ulasan Anda telah ditambahkan.');
    } catch {
      setErrors({ form: 'Koneksi ke server terganggu. Silakan coba lagi.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="ulasan" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 border-b border-neutral-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-neutral-500">
            03. Bukti Kepuasan Pelanggan
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
              Ulasan Pembeli Vtwin Garage
            </h2>
            <span className="font-mono text-base font-semibold text-neutral-800 tabular-nums">
              {averageRating.toFixed(1)} / 5.0 ({totalReviews} ulasan)
            </span>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Penilaian terverifikasi dari pengendara dan kolektor yang telah bertransaksi di
            showroom Cengkareng Barat maupun melalui pengiriman towing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((prev) => !prev);
            setSubmitNotice(null);
          }}
          aria-expanded={formOpen}
          className="inline-flex min-h-10 items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#c2410c]" aria-hidden="true" />
          <span>{formOpen ? 'Tutup Form Ulasan' : 'Tulis Ulasan'}</span>
        </button>
      </div>

      {submitNotice && (
        <div
          role="status"
          className="mt-6 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          {submitNotice}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-lg border border-neutral-200 bg-white p-6"
        >
          <h3 className="text-base font-semibold text-neutral-950">
            Bagikan Pengalaman Anda di Vtwin Garage
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="review-author"
                className="block text-xs font-medium text-neutral-700"
              >
                Nama Lengkap *
              </label>
              <input
                id="review-author"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Contoh: Adi Nugroho"
                className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
              />
              {errors.authorName && (
                <p className="mt-1 text-xs text-red-700">{errors.authorName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="review-unit"
                className="block text-xs font-medium text-neutral-700"
              >
                Unit / Layanan (Opsional)
              </label>
              <input
                id="review-unit"
                type="text"
                value={unitPurchased}
                onChange={(e) => setUnitPurchased(e.target.value)}
                placeholder="Contoh: Sportster Iron 883"
                className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
              />
            </div>

            <div>
              <label
                htmlFor="review-rating"
                className="block text-xs font-medium text-neutral-700"
              >
                Rating Kepuasan *
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
              >
                <option value={5}>5 Bintang — Sangat Puas</option>
                <option value={4}>4 Bintang — Puas</option>
                <option value={3}>3 Bintang — Cukup</option>
                <option value={2}>2 Bintang — Kurang</option>
                <option value={1}>1 Bintang — Perlu Perbaikan</option>
              </select>
              {errors.rating && <p className="mt-1 text-xs text-red-700">{errors.rating}</p>}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="review-comment"
              className="block text-xs font-medium text-neutral-700"
            >
              Ulasan Anda *
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan kondisi unit, pelayanan tim showroom, atau proses pengiriman..."
              className="mt-1.5 w-full rounded-md border border-neutral-300 p-3 text-sm text-neutral-900 focus:border-[#c2410c] focus:outline-none focus:ring-1 focus:ring-[#c2410c]"
            />
            {errors.comment && <p className="mt-1 text-xs text-red-700">{errors.comment}</p>}
          </div>

          {errors.form && <p className="mt-2 text-xs text-red-700">{errors.form}</p>}

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-10 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-10 rounded-md bg-[#c2410c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#9a3412] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
            </button>
          </div>
        </form>
      )}

      <div data-testid="reviews-list" className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Rating ${review.rating} dari 5 bintang`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${
                        index < review.rating
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-neutral-300'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="text-xs text-neutral-500">{review.dateLabel}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-neutral-700">
                “{review.comment}”
              </p>
            </div>

            <div className="mt-5 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
              <span className="font-semibold text-neutral-900">{review.authorName}</span>
              {review.unitPurchased && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{review.unitPurchased}</span>
                </>
              )}
              {review.verifiedBuyer && (
                <>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-emerald-700">Pembeli Terverifikasi</span>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
