import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PROPERTIES, PROPERTY_BY_ID } from './data/properties';
import type {
  AppRoute,
  AuthUser,
  Booking,
  CategoryId,
  FilterState,
  Property,
  Review,
  ToastItem,
} from './types';
import {
  DEFAULT_FILTERS,
  countModalFilters,
  filterAndSortProperties,
  getActiveFilterChips,
  type ActiveFilterChip,
} from './utils/filters';
import {
  loadBookings,
  loadCustomReviews,
  loadSession,
  loadWishlists,
  saveBookings,
  saveCustomReviews,
  saveSession,
  saveWishlists,
  type CustomReviewsMap,
  type WishlistMap,
} from './utils/storage';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoryStrip } from './components/CategoryStrip';
import { PropertyCard } from './components/PropertyCard';
import { FilterModal } from './components/FilterModal';
import { PropertyDetail } from './components/PropertyDetail';
import { AuthModal } from './components/AuthModal';
import { TripsView } from './components/TripsView';
import { WishlistsView } from './components/WishlistsView';
import {
  CuratedCollections,
  SiteFooter,
  ValuePropositionStrip,
} from './components/EditorialSections';
import { DetailSkeleton, ListingSkeletonGrid } from './components/Skeletons';
import {
  AppErrorBoundary,
  EmptyResultsState,
  PropertyNotFoundState,
  RecoverableErrorState,
} from './components/ErrorStates';
import { ToastStack } from './components/Toast';

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  if (hash === '/trips') return { view: 'trips' };
  if (hash === '/wishlists') return { view: 'wishlists' };
  if (hash.startsWith('/property/')) {
    const id = decodeURIComponent(hash.slice('/property/'.length)).trim();
    return { view: 'property', id };
  }
  return { view: 'home' };
}

function routeToHash(route: AppRoute): string {
  switch (route.view) {
    case 'trips':
      return '#/trips';
    case 'wishlists':
      return '#/wishlists';
    case 'property':
      return `#/property/${encodeURIComponent(route.id)}`;
    case 'home':
    default:
      return '#/';
  }
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Persisted client state
  const [user, setUser] = useState<AuthUser | null>(() => loadSession());
  const [wishlistMap, setWishlistMap] = useState<WishlistMap>(() => loadWishlists());
  const [allBookings, setAllBookings] = useState<Booking[]>(() => loadBookings());
  const [customReviewsMap, setCustomReviewsMap] = useState<CustomReviewsMap>(() =>
    loadCustomReviews(),
  );

  // UX feedback states
  const [isListingLoading, setIsListingLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [simulatedError, setSimulatedError] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listingTimerRef = useRef<number | null>(null);
  const detailTimerRef = useRef<number | null>(null);

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'success') => {
      const id = `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const triggerListingLoad = useCallback(() => {
    setSimulatedError(false);
    setIsListingLoading(true);
    if (listingTimerRef.current) window.clearTimeout(listingTimerRef.current);
    listingTimerRef.current = window.setTimeout(() => {
      setIsListingLoading(false);
    }, 240);
  }, []);

  const triggerDetailLoad = useCallback(() => {
    setIsDetailLoading(true);
    if (detailTimerRef.current) window.clearTimeout(detailTimerRef.current);
    detailTimerRef.current = window.setTimeout(() => {
      setIsDetailLoading(false);
    }, 220);
  }, []);

  // Sync route with browser hash (supports browser Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (next.view === 'property') {
        triggerDetailLoad();
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [triggerDetailLoad]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (listingTimerRef.current) window.clearTimeout(listingTimerRef.current);
      if (detailTimerRef.current) window.clearTimeout(detailTimerRef.current);
    };
  }, []);

  const navigate = useCallback(
    (next: AppRoute) => {
      const targetHash = routeToHash(next);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        setRoute(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  // Active user key for wishlists & bookings (falls back to 'guest' when logged out)
  const ownerKey = user?.id ?? 'guest';

  const savedIds = useMemo(() => wishlistMap[ownerKey] ?? [], [wishlistMap, ownerKey]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const savedProperties = useMemo(
    () =>
      savedIds
        .map((id) => PROPERTY_BY_ID.get(id))
        .filter((item): item is Property => Boolean(item)),
    [savedIds],
  );

  const userBookings = useMemo(
    () =>
      allBookings
        .filter((b) => b.userId === ownerKey)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [allBookings, ownerKey],
  );

  const filteredProperties = useMemo(
    () => filterAndSortProperties(PROPERTIES, filters),
    [filters],
  );

  const activeChips = useMemo(() => getActiveFilterChips(filters), [filters]);
  const modalFilterCount = useMemo(() => countModalFilters(filters), [filters]);

  const handleToggleSave = useCallback(
    (propertyId: string) => {
      const property = PROPERTY_BY_ID.get(propertyId);
      setWishlistMap((prev) => {
        const current = prev[ownerKey] ?? [];
        const exists = current.includes(propertyId);
        const updatedList = exists
          ? current.filter((id) => id !== propertyId)
          : [propertyId, ...current];
        const nextMap = { ...prev, [ownerKey]: updatedList };
        saveWishlists(nextMap);
        if (property) {
          pushToast(
            exists
              ? `Removed ${property.title} from wishlist`
              : `Saved ${property.title} to wishlist`,
            exists ? 'info' : 'success',
          );
        }
        return nextMap;
      });
    },
    [ownerKey, pushToast],
  );

  const handleAuthenticated = useCallback(
    (nextUser: AuthUser, mode: 'signin' | 'signup') => {
      setUser(nextUser);
      saveSession(nextUser);

      // Merge any guest wishlist items into the newly authenticated user's wishlist
      setWishlistMap((prev) => {
        const guestItems = prev.guest ?? [];
        if (guestItems.length === 0) return prev;
        const merged = Array.from(new Set([...(prev[nextUser.id] ?? []), ...guestItems]));
        const next = { ...prev, [nextUser.id]: merged, guest: [] };
        saveWishlists(next);
        return next;
      });

      // Attach any guest bookings to this profile
      setAllBookings((prev) => {
        if (!prev.some((b) => b.userId === 'guest')) return prev;
        const updated = prev.map((b) =>
          b.userId === 'guest' ? { ...b, userId: nextUser.id } : b,
        );
        saveBookings(updated);
        return updated;
      });

      pushToast(
        mode === 'signup'
          ? `Welcome to Solstice Stays, ${nextUser.name.split(' ')[0]}!`
          : `Signed in as ${nextUser.name}`,
        'success',
      );
    },
    [pushToast],
  );

  const handleSignOut = useCallback(() => {
    setUser(null);
    saveSession(null);
    pushToast('Signed out of your local demo session.', 'info');
  }, [pushToast]);

  const handleConfirmBooking = useCallback(
    (booking: Booking) => {
      setAllBookings((prev) => {
        const next = [booking, ...prev];
        saveBookings(next);
        return next;
      });
      pushToast(`Reservation ${booking.confirmationCode} confirmed!`, 'success');
    },
    [pushToast],
  );

  const handleCancelBooking = useCallback(
    (bookingId: string) => {
      setAllBookings((prev) => {
        const next = prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' as const } : b,
        );
        saveBookings(next);
        return next;
      });
      pushToast('Reservation cancelled.', 'info');
    },
    [pushToast],
  );

  const handleAddReview = useCallback(
    (propertyId: string, review: Review) => {
      setCustomReviewsMap((prev) => {
        const next = {
          ...prev,
          [propertyId]: [review, ...(prev[propertyId] ?? [])],
        };
        saveCustomReviews(next);
        return next;
      });
      pushToast('Thank you! Your review has been posted.', 'success');
    },
    [pushToast],
  );

  const handleShareProperty = useCallback(
    async (property: Property) => {
      const url = `${window.location.origin}${window.location.pathname}#/property/${encodeURIComponent(property.id)}`;
      try {
        await navigator.clipboard.writeText(url);
        pushToast(`Copied link for ${property.title}`, 'success');
      } catch {
        pushToast(`Link ready: #/property/${property.id}`, 'info');
      }
    },
    [pushToast],
  );

  const scrollToListings = () => {
    const el = document.getElementById('listings-anchor');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (category: CategoryId) => {
    setFilters((prev) => ({ ...prev, category, collection: '' }));
    if (route.view !== 'home') {
      navigate({ view: 'home' });
      window.setTimeout(scrollToListings, 80);
    } else {
      triggerListingLoad();
      scrollToListings();
    }
  };

  const handleSelectCollection = (collection: 'architectural' | 'horizon' | 'quiet_wild') => {
    setFilters((prev) => ({ ...prev, collection, category: 'all' }));
    triggerListingLoad();
    scrollToListings();
  };

  const handleRemoveChip = (chip: ActiveFilterChip) => {
    setFilters((prev) => chip.clear(prev));
    triggerListingLoad();
  };

  const handleClearAll = () => {
    setFilters(DEFAULT_FILTERS);
    triggerListingLoad();
  };

  const handleFocusSearch = () => {
    if (route.view !== 'home') {
      navigate({ view: 'home' });
      window.setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }
    searchInputRef.current?.focus();
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSimulateError = () => {
    setSimulatedError(true);
    if (route.view !== 'home') {
      navigate({ view: 'home' });
    }
    window.setTimeout(scrollToListings, 60);
  };

  const activeProperty =
    route.view === 'property' ? PROPERTY_BY_ID.get(route.id) : undefined;

  return (
    <AppErrorBoundary>
      <div className="app-shell">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Header
          route={route}
          user={user}
          searchQuery={filters.query}
          checkIn={filters.checkIn}
          checkOut={filters.checkOut}
          guests={filters.guests}
          wishlistCount={savedIds.length}
          tripsCount={userBookings.filter((b) => b.status === 'confirmed').length}
          onNavigate={navigate}
          onFocusSearch={handleFocusSearch}
          onOpenAuth={(mode) => {
            setAuthMode(mode);
            setAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
        />

        <main id="main-content" className="main-content">
          {route.view === 'home' && (
            <>
              <HeroSection
                query={filters.query}
                checkIn={filters.checkIn}
                checkOut={filters.checkOut}
                guests={filters.guests}
                resultsCount={filteredProperties.length}
                searchInputRef={searchInputRef}
                onSearchChange={(patch) => {
                  setFilters((prev) => ({ ...prev, ...patch }));
                  setSimulatedError(false);
                }}
                onSearchSubmit={() => {
                  triggerListingLoad();
                  scrollToListings();
                }}
                onQuickFeatureClick={() =>
                  navigate({ view: 'property', id: 'saltwind-cliff-pavilion' })
                }
              />

              <CategoryStrip
                activeCategory={filters.category}
                sortBy={filters.sortBy}
                modalFilterCount={modalFilterCount}
                chips={activeChips}
                resultsCount={filteredProperties.length}
                onSelectCategory={handleSelectCategory}
                onChangeSort={(sortBy) => {
                  setFilters((prev) => ({ ...prev, sortBy }));
                  triggerListingLoad();
                }}
                onOpenFilters={() => setFilterModalOpen(true)}
                onRemoveChip={handleRemoveChip}
                onClearAll={handleClearAll}
              />

              <section className="listings-section" aria-label="Vacation rental listings">
                <div className="container">
                  {simulatedError ? (
                    <RecoverableErrorState
                      onRetry={() => {
                        setSimulatedError(false);
                        triggerListingLoad();
                      }}
                    />
                  ) : isListingLoading ? (
                    <ListingSkeletonGrid count={Math.max(3, Math.min(6, filteredProperties.length || 6))} />
                  ) : filteredProperties.length === 0 ? (
                    <EmptyResultsState onClear={handleClearAll} />
                  ) : (
                    <div className="property-grid">
                      {filteredProperties.map((property) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          saved={savedSet.has(property.id)}
                          onToggleSave={handleToggleSave}
                          onOpen={(id) => navigate({ view: 'property', id })}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <CuratedCollections onSelectCollection={handleSelectCollection} />
              <ValuePropositionStrip />
            </>
          )}

          {route.view === 'property' &&
            (isDetailLoading ? (
              <DetailSkeleton />
            ) : activeProperty ? (
              <PropertyDetail
                property={activeProperty}
                customReviews={customReviewsMap[activeProperty.id] ?? []}
                saved={savedSet.has(activeProperty.id)}
                user={user}
                searchCheckIn={filters.checkIn}
                searchCheckOut={filters.checkOut}
                searchGuests={filters.guests}
                onBack={() => navigate({ view: 'home' })}
                onToggleSave={handleToggleSave}
                onShare={handleShareProperty}
                onConfirmBooking={handleConfirmBooking}
                onAddReview={handleAddReview}
                onOpenTrips={() => navigate({ view: 'trips' })}
                onOpenAuth={() => {
                  setAuthMode('signin');
                  setAuthModalOpen(true);
                }}
              />
            ) : (
              <PropertyNotFoundState
                invalidId={route.id}
                onReturnHome={() => navigate({ view: 'home' })}
              />
            ))}

          {route.view === 'trips' && (
            <TripsView
              bookings={userBookings}
              onExplore={() => navigate({ view: 'home' })}
              onOpenProperty={(id) => navigate({ view: 'property', id })}
              onCancelBooking={handleCancelBooking}
            />
          )}

          {route.view === 'wishlists' && (
            <WishlistsView
              savedProperties={savedProperties}
              onToggleSave={handleToggleSave}
              onOpenProperty={(id) => navigate({ view: 'property', id })}
              onExplore={() => navigate({ view: 'home' })}
            />
          )}
        </main>

        <SiteFooter
          onSelectCategory={handleSelectCategory}
          onNavigateTrips={() => navigate({ view: 'trips' })}
          onNavigateWishlists={() => navigate({ view: 'wishlists' })}
          onSimulateError={handleSimulateError}
        />

        <FilterModal
          open={filterModalOpen}
          filters={filters}
          properties={PROPERTIES}
          onClose={() => setFilterModalOpen(false)}
          onApply={(next) => {
            setFilters(next);
            triggerListingLoad();
            scrollToListings();
          }}
        />

        <AuthModal
          open={authModalOpen}
          initialMode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleAuthenticated}
        />

        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    </AppErrorBoundary>
  );
}
export default App;
