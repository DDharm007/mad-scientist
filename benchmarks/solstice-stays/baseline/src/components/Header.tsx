import { useEffect, useRef, useState } from 'react';
import {
  Heart,
  LogOut,
  Menu,
  Search,
  Luggage,
  User,
  X,
} from 'lucide-react';
import type { AppRoute, AuthUser } from '../types';
import { BrandMark } from './BrandMark';
import { formatDateRange } from '../utils/pricing';

interface HeaderProps {
  route: AppRoute;
  user: AuthUser | null;
  searchQuery: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  wishlistCount: number;
  tripsCount: number;
  onNavigate: (route: AppRoute) => void;
  onFocusSearch: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSignOut: () => void;
}

export function Header({
  route,
  user,
  searchQuery,
  checkIn,
  checkOut,
  guests,
  wishlistCount,
  tripsCount,
  onNavigate,
  onFocusSearch,
  onOpenAuth,
  onSignOut,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const hasSearch = Boolean(searchQuery || checkIn || checkOut || guests > 1);
  const guestLabel = `${guests} ${guests === 1 ? 'guest' : 'guests'}`;

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => {
            onNavigate({ view: 'home' });
            setMobileOpen(false);
          }}
          aria-label="Solstice Stays home"
        >
          <BrandMark />
        </button>

        {/* Quick Search Trigger */}
        <button
          type="button"
          className={`header-search-pill ${hasSearch ? 'has-query' : ''}`}
          onClick={() => {
            onFocusSearch();
            setMobileOpen(false);
          }}
          aria-label="Quick search stays"
        >
          <span className="pill-segment pill-segment-primary">
            {searchQuery || 'Anywhere'}
          </span>
          <span className="pill-divider" aria-hidden="true" />
          <span className="pill-segment">
            {checkIn || checkOut ? formatDateRange(checkIn, checkOut) : 'Any dates'}
          </span>
          <span className="pill-divider" aria-hidden="true" />
          <span className="pill-segment pill-segment-muted">{guestLabel}</span>
          <span className="pill-search-icon" aria-hidden="true">
            <Search size={14} />
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="header-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${route.view === 'wishlists' ? 'is-active' : ''}`}
            onClick={() => onNavigate({ view: 'wishlists' })}
          >
            <Heart size={16} aria-hidden="true" />
            <span>Wishlists</span>
            {wishlistCount > 0 && (
              <span className="nav-badge" aria-label={`${wishlistCount} saved`}>
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`nav-link ${route.view === 'trips' ? 'is-active' : ''}`}
            onClick={() => onNavigate({ view: 'trips' })}
          >
            <Luggage size={16} aria-hidden="true" />
            <span>Trips</span>
            {tripsCount > 0 && (
              <span className="nav-badge nav-badge-sage" aria-label={`${tripsCount} trips`}>
                {tripsCount}
              </span>
            )}
          </button>

          <div className="user-menu-wrap" ref={menuRef}>
            {user ? (
              <button
                type="button"
                className="profile-button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
              >
                <span className="avatar-chip">{user.initials}</span>
                <span className="profile-name">{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm header-signin-btn"
                onClick={() => onOpenAuth('signin')}
              >
                <User size={15} aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )}

            {menuOpen && user && (
              <div className="dropdown-menu" role="menu">
                <div className="dropdown-user-meta">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                  <span className="demo-tag">Local demo account</span>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-item"
                  onClick={() => {
                    onNavigate({ view: 'trips' });
                    setMenuOpen(false);
                  }}
                >
                  <Luggage size={15} />
                  <span>My Trips ({tripsCount})</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-item"
                  onClick={() => {
                    onNavigate({ view: 'wishlists' });
                    setMenuOpen(false);
                  }}
                >
                  <Heart size={15} />
                  <span>Saved Wishlists ({wishlistCount})</span>
                </button>
                <div className="dropdown-sep" />
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-item dropdown-item-danger"
                  onClick={() => {
                    onSignOut();
                    setMenuOpen(false);
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Accessible Mobile Drawer */}
      {mobileOpen && (
        <div id="mobile-drawer" className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            <button
              type="button"
              className="mobile-nav-item"
              onClick={() => {
                onNavigate({ view: 'home' });
                setMobileOpen(false);
              }}
            >
              <Search size={18} />
              <span>Explore stays</span>
            </button>
            <button
              type="button"
              className="mobile-nav-item"
              onClick={() => {
                onNavigate({ view: 'wishlists' });
                setMobileOpen(false);
              }}
            >
              <Heart size={18} />
              <span>Wishlists</span>
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </button>
            <button
              type="button"
              className="mobile-nav-item"
              onClick={() => {
                onNavigate({ view: 'trips' });
                setMobileOpen(false);
              }}
            >
              <Luggage size={18} />
              <span>My Trips</span>
              {tripsCount > 0 && <span className="nav-badge nav-badge-sage">{tripsCount}</span>}
            </button>
            <div className="mobile-drawer-sep" />
            {user ? (
              <>
                <div className="mobile-user-summary">
                  <span className="avatar-chip">{user.initials}</span>
                  <div>
                    <strong>{user.name}</strong>
                    <span className="muted-sm">{user.email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mobile-nav-item danger"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="mobile-auth-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  onClick={() => {
                    onOpenAuth('signin');
                    setMobileOpen(false);
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={() => {
                    onOpenAuth('signup');
                    setMobileOpen(false);
                  }}
                >
                  Create Demo Account
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
