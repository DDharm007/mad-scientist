import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROPERTIES } from './data/properties';
import type {
  AppRoute,
  AuthUser,
  BookingRecord,
  GuestReview,
  Property,
  SearchFilters,
  ToastMessage,
} from './types';
import { copyTextToClipboard } from './utils/clipboard';
import { createDefaultFilters, filterAndSortProperties } from './utils/filtering';
import { buildShareUrl, parseHashRoute, routeToHash } from './utils/routing';
import {
  parsePersistedBookings,
  parsePersistedReviews,
  parsePersistedUser,
  parsePersistedWishlists,
  safeReadStorage,
  safeRemoveStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from './utils/storage';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FilterModal } from './components/FilterModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DetailPageSkeleton } from './components/Skeletons';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { TripsPage } from './pages/TripsPage';
import { WishlistsPage } from './pages/WishlistsPage';

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { name: 'home' },
  );
  const [filters, setFilters] = useState<SearchFilters>(() => createDefaultFilters());
  const [user, setUser] = useState<AuthUser | null>(() =>
    parsePersistedUser(safeReadStorage(STORAGE_KEYS.user)),
  );
  const [wishlistsByScope, setWishlistsByScope] = useState<Record<string, string[]>>(() =>
    parsePersistedWishlists(safeReadStorage(STORAGE_KEYS.wishlists)),
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    parsePersistedBookings(safeReadStorage(STORAGE_KEYS.bookings)),
  );
  const [customReviews, setCustomReviews] = useState<Record<string, GuestReview[]>>(() =>
    parsePersistedReviews(safeReadStorage(STORAGE_KEYS.reviews)),
  );

  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [simulatedError, setSimulatedError] = useState<string | null>(null);

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: 'signin' | 'signup';
  }>({ open: false, mode: 'signin' });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listingsSectionRef = useRef<HTMLElement | null>(null);
  const listingTimerRef = useRef<number | null>(null);
  const detailTimerRef = useRef<number | null>(null);

  const scopeKey = user ? user.id : 'guest';
  const activeWishlistIds = useMemo(
    () => new Set(wishlistsByScope[scopeKey] ?? []),
    [wishlistsByScope, scopeKey],
  );
  const visibleBookings = useMemo(
    () =>
      user
        ? bookings.filter((b) => b.userId === user.id || b.userId === null)
        : bookings.filter((b) => b.userId === null),
    [bookings, user],
  );

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const triggerListingShimmer = useCallback(() => {
    if (listingTimerRef.current !== null) {
      window.clearTimeout(listingTimerRef.current);
    }
    setIsLoadingListings(true);
    listingTimerRef.current = window.setTimeout(() => {
      setIsLoadingListings(false);
      listingTimerRef.current = null;
    }, 240);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const hash = routeToHash(nextRoute);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(nextRoute);
    }
    if (nextRoute.name === 'stay') {
      if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
      setIsLoadingDetail(true);
      detailTimerRef.current = window.setTimeout(() => {
        setIsLoadingDetail(false);
        detailTimerRef.current = null;
      }, 220);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.name === 'stay') {
        if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
        setIsLoadingDetail(true);
        detailTimerRef.current = window.setTimeout(() => {
          setIsLoadingDetail(false);
          detailTimerRef.current = null;
        }, 200);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    return () => {
      if (listingTimerRef.current !== null) window.clearTimeout(listingTimerRef.current);
      if (detailTimerRef.current !== null) window.clearTimeout(detailTimerRef.current);
    };
  }, []);

  const filteredProperties = useMemo(
    () => filterAndSortProperties(PROPERTIES, filters),
    [filters],
  );

  const handleUpdateFilters = useCallback(
    (partial: Partial<SearchFilters>) => {
      setSimulatedError(null);
      setFilters((prev) => ({ ...prev, ...partial }));
      const shouldShimmer =
        partial.category !== undefined ||
        partial.sortBy !== undefined ||
        partial.minPrice !== undefined ||
        partial.maxPrice !== undefined ||
        partial.propertyTypes !== undefined ||
        partial.amenities !== undefined ||
        partial.instantBookOnly !== undefined ||
        partial.minBedrooms !== undefined ||
        partial.minBeds !== undefined;
      if (shouldShimmer) {
        triggerListingShimmer();
      }
    },
    [triggerListingShimmer],
  );

  const handleClearAllFilters = useCallback(() => {
    setSimulatedError(null);
    setFilters(createDefaultFilters());
    triggerListingShimmer();
    pushToast('All search filters cleared.', 'info');
  }, [triggerListingShimmer, pushToast]);

  const handleQuickSearch = useCallback(() => {
    if (route.name !== 'home') {
      navigate({ name: 'home' });
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      searchInputRef.current?.focus();
    }
  }, [route.name, navigate]);

  const handleSubmitSearch = useCallback(() => {
    setSimulatedError(null);
    triggerListingShimmer();
    listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [triggerListingShimmer]);

  const handleSelectCollection = useCallback(
    (collectionId: 'cliffside-sanctuaries' | 'forest-timber' | 'design-icons') => {
      const mapping = {
        'cliffside-sanctuaries': 'Coastal',
        'forest-timber': 'Cabins',
        'design-icons': 'Design',
      } as const;
      handleUpdateFilters({ category: mapping[collectionId], query: '' });
      listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [handleUpdateFilters],
  );

  const handleToggleWishlist = useCallback(
    (property: Property) => {
      setWishlistsByScope((prev) => {
        const current = new Set(prev[scopeKey] ?? []);
        let saved: boolean;
        if (current.has(property.id)) {
          current.delete(property.id);
          saved = false;
        } else {
          current.add(property.id);
          saved = true;
        }
        const next = { ...prev, [scopeKey]: Array.from(current) };
        safeWriteStorage(STORAGE_KEYS.wishlists, next);
        pushToast(
          saved
            ? `Saved “${property.title}” to your wishlist.`
            : `Removed “${property.title}” from your wishlist.`,
          saved ? 'success' : 'info',
        );
        return next;
      });
    },
    [scopeKey, pushToast],
  );

  const handleCreateBooking = useCallback(
    (booking: BookingRecord) => {
      setBookings((prev) => {
        const next = [booking, ...prev];
        safeWriteStorage(STORAGE_KEYS.bookings, next);
        return next;
      });
      pushToast(`Confirmed! Code ${booking.confirmationCode}`, 'success');
    },
    [pushToast],
  );

  const handleCancelBooking = useCallback(
    (bookingId: string) => {
      setBookings((prev) => {
        const next = prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' as const } : b,
        );
        safeWriteStorage(STORAGE_KEYS.bookings, next);
        return next;
      });
      pushToast('Reservation cancelled.', 'info');
    },
    [pushToast],
  );

  const handleSubmitReview = useCallback(
    (propertyId: string, review: GuestReview) => {
      setCustomReviews((prev) => {
        const next = {
          ...prev,
          [propertyId]: [review, ...(prev[propertyId] ?? [])],
        };
        safeWriteStorage(STORAGE_KEYS.reviews, next);
        return next;
      });
      pushToast('Thank you — your review is now live.', 'success');
    },
    [pushToast],
  );

  const handleShareProperty = useCallback(
    async (property: Property) => {
      const url = buildShareUrl(property.id);
      const copied = await copyTextToClipboard(url);
      pushToast(
        copied ? `Link copied for “${property.title}”.` : `Share link: ${url}`,
        copied ? 'success' : 'info',
      );
    },
    [pushToast],
  );

  const handleAuthSuccess = useCallback(
    (signedInUser: AuthUser) => {
      // Merge any guest wishlist items smoothly into the newly signed-in profile.
      const guestSaved = wishlistsByScope.guest ?? [];
      if (guestSaved.length > 0) {
        setWishlistsByScope((prev) => {
          const merged = Array.from(new Set([...(prev[signedInUser.id] ?? []), ...guestSaved]));
          const next = { ...prev, [signedInUser.id]: merged };
          safeWriteStorage(STORAGE_KEYS.wishlists, next);
          return next;
        });
      }
      setUser(signedInUser);
      safeWriteStorage(STORAGE_KEYS.user, signedInUser);
      pushToast(`Welcome, ${signedInUser.name.split(' ')[0]}!`, 'success');
    },
    [wishlistsByScope.guest, pushToast],
  );

  const handleSignOut = useCallback(() => {
    setUser(null);
    safeRemoveStorage(STORAGE_KEYS.user);
    pushToast('Signed out of local demo session.', 'info');
  }, [pushToast]);

  const handleSimulateError = useCallback(() => {
    navigate({ name: 'home' });
    setSimulatedError(
      'Unable to reach the Solstice availability feed right now (simulated offline error). Click Retry to reload the curated catalog.',
    );
    window.setTimeout(() => {
      listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }, [navigate]);

  const handleRetryError = useCallback(() => {
    setSimulatedError(null);
    triggerListingShimmer();
    pushToast('Catalog refreshed successfully.', 'success');
  }, [triggerListingShimmer, pushToast]);

  const activeProperty =
    route.name === 'stay'
      ? PROPERTIES.find((p) => p.id === route.propertyId || p.slug === route.propertyId)
      : undefined;

  return (
    <ErrorBoundary>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Header
          currentRoute={route}
          user={user}
          wishlistCount={activeWishlistIds.size}
          tripCount={visibleBookings.filter((b) => b.status === 'confirmed').length}
          onNavigate={navigate}
          onQuickSearch={handleQuickSearch}
          onOpenAuth={(mode) => setAuthModalState({ open: true, mode })}
          onSignOut={handleSignOut}
        />

        <main id="main-content" className="app-main">
          {route.name === 'home' && (
            <HomePage
              allProperties={PROPERTIES}
              filteredProperties={filteredProperties}
              filters={filters}
              isLoading={isLoadingListings}
              simulatedError={simulatedError}
              wishlistIds={activeWishlistIds}
              searchInputRef={searchInputRef}
              listingsSectionRef={listingsSectionRef}
              onUpdateFilters={handleUpdateFilters}
              onClearAllFilters={handleClearAllFilters}
              onOpenFiltersModal={() => setFilterModalOpen(true)}
              onSubmitSearch={handleSubmitSearch}
              onRetryError={handleRetryError}
              onToggleWishlist={handleToggleWishlist}
              onOpenProperty={(id) => navigate({ name: 'stay', propertyId: id })}
              onSelectCollection={handleSelectCollection}
            />
          )}

          {route.name === 'stay' && (
            isLoadingDetail ? (
              <DetailPageSkeleton />
            ) : activeProperty ? (
              <PropertyDetailPage
                key={activeProperty.id}
                property={activeProperty}
                initialCheckIn={filters.checkIn}
                initialCheckOut={filters.checkOut}
                initialGuests={filters.guests}
                isWishlisted={activeWishlistIds.has(activeProperty.id)}
                user={user}
                extraReviews={customReviews[activeProperty.id] ?? []}
                onBack={() => navigate({ name: 'home' })}
                onToggleWishlist={handleToggleWishlist}
                onShare={handleShareProperty}
                onCreateBooking={handleCreateBooking}
                onSubmitReview={handleSubmitReview}
                onViewTrips={() => navigate({ name: 'trips' })}
              />
            ) : (
              <NotFoundPage
                invalidId={route.propertyId}
                onBrowseAll={() => navigate({ name: 'home' })}
              />
            )
          )}

          {route.name === 'trips' && (
            <TripsPage
              bookings={visibleBookings}
              properties={PROPERTIES}
              userLabel={user ? user.name : null}
              onOpenProperty={(id) => navigate({ name: 'stay', propertyId: id })}
              onCancelBooking={handleCancelBooking}
              onBrowseAll={() => navigate({ name: 'home' })}
            />
          )}

          {route.name === 'wishlists' && (
            <WishlistsPage
              properties={PROPERTIES}
              wishlistIds={activeWishlistIds}
              userLabel={user ? user.name : null}
              onToggleWishlist={handleToggleWishlist}
              onOpenProperty={(id) => navigate({ name: 'stay', propertyId: id })}
              onBrowseAll={() => navigate({ name: 'home' })}
            />
          )}
        </main>

        <Footer
          onNavigate={navigate}
          onSelectCategory={(category) => handleUpdateFilters({ category })}
          onSimulateError={handleSimulateError}
        />

        <FilterModal
          open={filterModalOpen}
          properties={PROPERTIES}
          filters={filters}
          onClose={() => setFilterModalOpen(false)}
          onApply={handleUpdateFilters}
        />

        <AuthModal
          open={authModalState.open}
          initialMode={authModalState.mode}
          onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
          onSuccess={handleAuthSuccess}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </ErrorBoundary>
  );
};

export default App;
