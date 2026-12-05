import { useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationBookingSection } from './components/LocationBookingSection';
import { MotorcycleDetailModal } from './components/MotorcycleDetailModal';
import { ReviewsSection } from './components/ReviewsSection';
import { WorkshopAboutSection } from './components/WorkshopAboutSection';
import {
  BUSINESS_PROFILE,
  SEED_MOTORCYCLES,
  SEED_REVIEWS,
} from './data/seedData';
import type {
  BusinessProfile,
  Motorcycle,
  MotorcycleCategory,
  ReviewItem,
} from './types/garage';
import {
  calculateGarageOpenStatus,
  filterAndSortMotorcycles,
  type SortOption,
} from './utils/garageLogic';

const SAVED_STORAGE_KEY = 'vtwin_garage_saved_units_v1';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return path === '/admin' || path.startsWith('/admin/') || params.get('page') === 'admin';
}

export default function App() {
  const [isAdminView, setIsAdminView] = useState<boolean>(() => isAdminRoute());
  const [profile, setProfile] = useState<BusinessProfile>(BUSINESS_PROFILE);
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>(SEED_MOTORCYCLES);
  const [reviews, setReviews] = useState<ReviewItem[]>(SEED_REVIEWS);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<MotorcycleCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [activeMotorcycle, setActiveMotorcycle] = useState<Motorcycle | null>(null);
  const [preselectedBookingId, setPreselectedBookingId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminView(isAdminRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateToAdmin() {
    window.history.pushState({}, '', '/admin');
    setIsAdminView(true);
    window.scrollTo({ top: 0 });
  }

  function navigateToPublic() {
    window.history.pushState({}, '', '/');
    setIsAdminView(false);
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadGarageData() {
      try {
        const [profileRes, bikesRes, reviewsRes] = await Promise.all([
          fetch('/api/business-profile'),
          fetch('/api/motorcycles'),
          fetch('/api/reviews'),
        ]);

        if (cancelled) return;

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        }
        if (bikesRes.ok) {
          const bikesData = await bikesRes.json();
          if (Array.isArray(bikesData.motorcycles)) {
            setMotorcycles(bikesData.motorcycles);
          }
        }
        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          if (Array.isArray(reviewsData.reviews)) {
            setReviews(reviewsData.reviews);
          }
          if (typeof reviewsData.rating === 'number' && typeof reviewsData.totalCount === 'number') {
            setProfile((prev) => ({
              ...prev,
              rating: reviewsData.rating,
              reviewCount: reviewsData.totalCount,
            }));
          }
        }
      } catch {
        // Keep deterministic initial data if offline
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadGarageData();
    return () => {
      cancelled = true;
    };
  }, []);

  const openStatus = useMemo(() => calculateGarageOpenStatus(new Date()), []);

  const displayedMotorcycles = useMemo(() => {
    const base = showSavedOnly
      ? motorcycles.filter((bike) => savedIds.includes(bike.id))
      : motorcycles;

    return filterAndSortMotorcycles(base, {
      category: selectedCategory,
      query: searchQuery,
      sortBy,
    });
  }, [motorcycles, showSavedOnly, savedIds, selectedCategory, searchQuery, sortBy]);

  function handleToggleSaveUnit(id: string) {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleResetFilters() {
    setSelectedCategory('Semua');
    setSearchQuery('');
    setSortBy('featured');
    setShowSavedOnly(false);
  }

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleBookFromModal(bike: Motorcycle) {
    setPreselectedBookingId(bike.id);
    setActiveMotorcycle(null);
    scrollToSection('lokasi');
  }

  function handleReviewSubmitted(
    newReview: ReviewItem,
    newAverage: number,
    newTotal: number
  ) {
    setReviews((prev) => [newReview, ...prev]);
    setProfile((prev) => ({
      ...prev,
      rating: newAverage,
      reviewCount: newTotal,
    }));
  }

  if (isAdminView) {
    return <AdminDashboard profile={profile} onBackToSite={navigateToPublic} />;
  }

  return (
    <div className="min-h-screen bg-[#f6f6f4] text-neutral-950 antialiased">
      <Header
        onScheduleClick={() => scrollToSection('lokasi')}
        onOpenAdmin={navigateToAdmin}
      />

      <main>
        <HeroSection
          profile={profile}
          openStatus={openStatus}
          onBrowseCatalog={() => scrollToSection('koleksi')}
          onScheduleClick={() => scrollToSection('lokasi')}
        />

        <CatalogSection
          motorcycles={displayedMotorcycles}
          totalCount={motorcycles.length}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          savedIds={savedIds}
          showSavedOnly={showSavedOnly}
          isLoading={isLoading}
          onSelectCategory={setSelectedCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
          onToggleSaveUnit={handleToggleSaveUnit}
          onInspectUnit={(bike) => setActiveMotorcycle(bike)}
          onResetFilters={handleResetFilters}
        />

        <WorkshopAboutSection />

        <ReviewsSection
          reviews={reviews}
          averageRating={profile.rating}
          totalReviews={profile.reviewCount}
          onReviewSubmitted={handleReviewSubmitted}
        />

        <LocationBookingSection
          profile={profile}
          openStatus={openStatus}
          motorcycles={motorcycles}
          preselectedMotorcycleId={preselectedBookingId}
        />
      </main>

      <Footer profile={profile} onOpenAdmin={navigateToAdmin} />

      <MotorcycleDetailModal
        motorcycle={activeMotorcycle}
        isSaved={activeMotorcycle ? savedIds.includes(activeMotorcycle.id) : false}
        whatsappNumber={profile.whatsappNumber}
        onClose={() => setActiveMotorcycle(null)}
        onToggleSave={handleToggleSaveUnit}
        onBookInspection={handleBookFromModal}
      />
    </div>
  );
}
