import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  BUSINESS_PROFILE,
  SEED_INQUIRIES,
  SEED_MONTHLY_PERFORMANCE,
  SEED_MOTORCYCLES,
  SEED_REVIEWS,
} from './src/data/seedData';
import type {
  InquiryPayload,
  InquiryReceipt,
  Motorcycle,
  ReviewItem,
} from './src/types/garage';
import {
  computeInventoryStats,
  computeRatingSummary,
  validateInquiryPayload,
  validateReviewPayload,
} from './src/utils/garageLogic';

interface PersistedGarageState {
  reviews: ReviewItem[];
  addedReviewsCount: number;
  inquiries: InquiryReceipt[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STATE_FILE = path.join(DATA_DIR, 'garage-state.json');

function loadState(): PersistedGarageState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedGarageState>;
      return {
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [...SEED_REVIEWS],
        addedReviewsCount:
          typeof parsed.addedReviewsCount === 'number' ? parsed.addedReviewsCount : 0,
        inquiries: Array.isArray(parsed.inquiries)
          ? parsed.inquiries
          : [...SEED_INQUIRIES],
      };
    }
  } catch {
    // Fallback cleanly to deterministic seed state
  }

  return {
    reviews: [...SEED_REVIEWS],
    addedReviewsCount: 0,
    inquiries: [...SEED_INQUIRIES],
  };
}

function saveState(state: PersistedGarageState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only edge cases
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'vtwin-garage' });
  });

  app.get('/api/business-profile', (_req, res) => {
    const state = loadState();
    const summary = computeRatingSummary(
      state.addedReviewsCount,
      state.reviews,
      BUSINESS_PROFILE.reviewCount,
      BUSINESS_PROFILE.rating
    );

    res.json({
      ...BUSINESS_PROFILE,
      rating: summary.average,
      reviewCount: summary.totalCount,
    });
  });

  app.get('/api/motorcycles', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'Semua';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const items: Motorcycle[] = SEED_MOTORCYCLES.filter((bike) => {
      const catOk = category === 'Semua' || bike.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return `${bike.brand} ${bike.model} ${bike.year} ${bike.category}`
        .toLowerCase()
        .includes(q);
    });

    res.json({ motorcycles: items });
  });

  app.get('/api/reviews', (_req, res) => {
    const state = loadState();
    const summary = computeRatingSummary(
      state.addedReviewsCount,
      state.reviews,
      BUSINESS_PROFILE.reviewCount,
      BUSINESS_PROFILE.rating
    );

    res.json({
      reviews: state.reviews,
      rating: summary.average,
      totalCount: summary.totalCount,
    });
  });

  app.post('/api/reviews', (req, res) => {
    const authorName =
      typeof req.body?.authorName === 'string' ? req.body.authorName.trim() : '';
    const rating = Number(req.body?.rating);
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const unitPurchased =
      typeof req.body?.unitPurchased === 'string'
        ? req.body.unitPurchased.trim().slice(0, 60)
        : undefined;

    const validation = validateReviewPayload({ authorName, rating, comment });
    if (!validation.valid) {
      res.status(400).json({ error: 'Validasi gagal', errors: validation.errors });
      return;
    }

    const state = loadState();
    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      authorName: authorName.slice(0, 60),
      rating,
      dateLabel: 'Baru saja',
      unitPurchased: unitPurchased || undefined,
      comment: comment.slice(0, 500),
      verifiedBuyer: false,
    };

    state.reviews = [newReview, ...state.reviews];
    state.addedReviewsCount += 1;
    saveState(state);

    const summary = computeRatingSummary(
      state.addedReviewsCount,
      state.reviews,
      BUSINESS_PROFILE.reviewCount,
      BUSINESS_PROFILE.rating
    );

    res.status(201).json({
      review: newReview,
      rating: summary.average,
      totalCount: summary.totalCount,
    });
  });

  app.post('/api/inquiries', (req, res) => {
    const payload: InquiryPayload = {
      customerName:
        typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '',
      phone: typeof req.body?.phone === 'string' ? req.body.phone.trim() : '',
      serviceType: req.body?.serviceType,
      motorcycleId:
        typeof req.body?.motorcycleId === 'string' ? req.body.motorcycleId.trim() : undefined,
      motorcycleTitle:
        typeof req.body?.motorcycleTitle === 'string'
          ? req.body.motorcycleTitle.trim()
          : undefined,
      preferredDate:
        typeof req.body?.preferredDate === 'string' ? req.body.preferredDate.trim() : '',
      notes: typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '',
    };

    const validation = validateInquiryPayload(payload);
    if (!validation.valid) {
      res.status(400).json({ error: 'Data formulir belum lengkap', errors: validation.errors });
      return;
    }

    const state = loadState();
    const referenceNumber = String(1040 + state.inquiries.length + 1).padStart(4, '0');
    const receipt: InquiryReceipt = {
      ...payload,
      referenceCode: `VTG-2026-${referenceNumber}`,
      createdAt: new Date().toISOString(),
      status: 'Terkonfirmasi',
    };

    state.inquiries = [receipt, ...state.inquiries];
    saveState(state);

    res.status(201).json({ receipt });
  });

  app.get('/api/admin/summary', (_req, res) => {
    const state = loadState();
    const inventoryStats = computeInventoryStats(SEED_MOTORCYCLES);
    const ratingSummary = computeRatingSummary(
      state.addedReviewsCount,
      state.reviews,
      BUSINESS_PROFILE.reviewCount,
      BUSINESS_PROFILE.rating
    );

    const extraInquiries = Math.max(0, state.inquiries.length - SEED_INQUIRIES.length);
    const monthlyPerformance = SEED_MONTHLY_PERFORMANCE.map((point, index) =>
      index === SEED_MONTHLY_PERFORMANCE.length - 1
        ? { ...point, inquiriesCount: point.inquiriesCount + extraInquiries }
        : point
    );

    res.json({
      inventoryStats,
      ratingSummary,
      monthlyPerformance,
      recentInquiries: state.inquiries,
      motorcycles: SEED_MOTORCYCLES,
    });
  });

  app.patch('/api/admin/inquiries/:referenceCode', (req, res) => {
    const referenceCode = req.params.referenceCode;
    const nextStatus = req.body?.status;

    if (nextStatus !== 'Terkonfirmasi' && nextStatus !== 'Selesai') {
      res.status(400).json({ error: 'Status tidak valid' });
      return;
    }

    const state = loadState();
    const index = state.inquiries.findIndex((i) => i.referenceCode === referenceCode);
    if (index === -1) {
      res.status(404).json({ error: 'Jadwal tidak ditemukan' });
      return;
    }

    state.inquiries[index] = {
      ...state.inquiries[index],
      status: nextStatus,
    };
    saveState(state);

    res.json({ inquiry: state.inquiries[index] });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Vtwin Garage server listening on http://localhost:${port}`);
  });
}

startServer();
