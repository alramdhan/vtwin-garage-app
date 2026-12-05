import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGarageOpenStatus,
  computeInventoryStats,
  computeRatingSummary,
  filterAndSortMotorcycles,
  formatRupiah,
  sliceMonthlyPerformance,
  validateInquiryPayload,
  validateReviewPayload,
} from './garageLogic';
import { SEED_MONTHLY_PERFORMANCE, SEED_MOTORCYCLES } from '../data/seedData';

test('formatRupiah formats Indonesian currency cleanly without decimals', () => {
  const formatted = formatRupiah(285000000);
  assert.ok(formatted.includes('285.000.000'));
  assert.ok(formatted.startsWith('Rp'));
});

test('filterAndSortMotorcycles filters by category and search query', () => {
  const bobbers = filterAndSortMotorcycles(SEED_MOTORCYCLES, {
    category: 'Bobber',
    query: '',
    sortBy: 'featured',
  });
  assert.ok(bobbers.length >= 1);
  assert.ok(bobbers.every((b) => b.category === 'Bobber'));

  const searched = filterAndSortMotorcycles(SEED_MOTORCYCLES, {
    category: 'Semua',
    query: '1745',
    sortBy: 'featured',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].engineCc, 1745);
});

test('filterAndSortMotorcycles sorts by price ascending and descending', () => {
  const asc = filterAndSortMotorcycles(SEED_MOTORCYCLES, {
    category: 'Semua',
    query: '',
    sortBy: 'price-asc',
  });
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].priceIdr >= asc[i - 1].priceIdr);
  }

  const desc = filterAndSortMotorcycles(SEED_MOTORCYCLES, {
    category: 'Semua',
    query: '',
    sortBy: 'price-desc',
  });
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].priceIdr <= desc[i - 1].priceIdr);
  }
});

test('calculateGarageOpenStatus accurately reflects WIB open and closed hours', () => {
  // Friday 20:00 WIB -> Closed, opens Saturday 08.00 WIB
  // 20:00 WIB = 13:00 UTC on 2026-12-04 (Friday)
  const fridayEvening = new Date('2026-12-04T13:00:00Z');
  const closedStatus = calculateGarageOpenStatus(fridayEvening);
  assert.equal(closedStatus.isOpen, false);
  assert.match(closedStatus.headline, /Sabtu 08\.00 WIB/);

  // Saturday 10:30 WIB = 03:30 UTC on 2026-12-05 (Saturday)
  const saturdayMorning = new Date('2026-12-05T03:30:00Z');
  const openStatus = calculateGarageOpenStatus(saturdayMorning);
  assert.equal(openStatus.isOpen, true);
  assert.match(openStatus.headline, /Buka Sekarang/);

  // Sunday 11:00 WIB = 04:00 UTC on 2026-12-06 (Sunday)
  const sundayMorning = new Date('2026-12-06T04:00:00Z');
  const sundayStatus = calculateGarageOpenStatus(sundayMorning);
  assert.equal(sundayStatus.isOpen, false);
  assert.match(sundayStatus.headline, /Senin 08\.00 WIB/);
});

test('validateInquiryPayload rejects invalid fields and accepts valid Indonesian WhatsApp numbers', () => {
  const invalid = validateInquiryPayload({
    customerName: 'A',
    phone: '1234',
    serviceType: 'Cek Unit & Test Ride',
    preferredDate: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.preferredDate);

  const valid = validateInquiryPayload({
    customerName: 'Budi Santoso',
    phone: '0813-6445-6445',
    serviceType: 'Cek Unit & Test Ride',
    preferredDate: '2026-12-05',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateReviewPayload enforces comment length and rating range', () => {
  const invalid = validateReviewPayload({
    authorName: 'R',
    rating: 6,
    comment: 'Bagus',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.authorName);
  assert.ok(invalid.errors.rating);
  assert.ok(invalid.errors.comment);

  const valid = validateReviewPayload({
    authorName: 'Hendra Wijaya',
    rating: 5,
    comment: 'Pelayanan sangat ramah, unit mulus dan surat lengkap.',
  });
  assert.equal(valid.valid, true);
});

test('computeRatingSummary updates average cleanly when new reviews are added', () => {
  const base = computeRatingSummary(0, [], 45, 4.8);
  assert.equal(base.average, 4.8);
  assert.equal(base.totalCount, 45);

  const withAdded = computeRatingSummary(
    1,
    [
      {
        id: 'rev-new',
        authorName: 'Test Buyer',
        rating: 5,
        dateLabel: 'Baru saja',
        comment: 'Mantap unitnya.',
        verifiedBuyer: false,
      },
    ],
    45,
    4.8
  );
  assert.equal(withAdded.totalCount, 46);
  assert.equal(withAdded.average, 4.8);
});

test('computeInventoryStats computes total inventory value, average price, and category share', () => {
  const stats = computeInventoryStats(SEED_MOTORCYCLES);
  assert.equal(stats.availableCount, 4);
  assert.equal(stats.totalInventoryValueIdr, 285000000 + 445000000 + 348000000 + 365000000);
  assert.equal(stats.categoryBreakdown.length, 3);
  const bobber = stats.categoryBreakdown.find((c) => c.category === 'Bobber');
  assert.equal(bobber?.unitCount, 2);
});

test('sliceMonthlyPerformance slices last 3 or 6 months cleanly', () => {
  const last3 = sliceMonthlyPerformance(SEED_MONTHLY_PERFORMANCE, 3);
  assert.equal(last3.length, 3);
  assert.equal(last3[0].monthLabel, 'Okt');

  const last6 = sliceMonthlyPerformance(SEED_MONTHLY_PERFORMANCE, 6);
  assert.equal(last6.length, 6);
  assert.equal(last6[0].monthLabel, 'Jul');
});

