import React, { useEffect, useRef, useState } from 'react';
import {
  Heart,
  LogOut,
  Luggage,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import type { AppRoute, AuthUser } from '../types';
import { BrandMark } from './artwork/BrandMark';

interface HeaderProps {
  currentRoute: AppRoute;
  user: AuthUser | null;
  wishlistCount: number;
  tripCount: number;
  onNavigate: (route: AppRoute) => void;
  onQuickSearch: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  user,
  wishlistCount,
  tripCount,
  onNavigate,
  onQuickSearch,
  onOpenAuth,
  onSignOut,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const go = (route: AppRoute) => {
    setProfileOpen(false);
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a
          href="#/"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            go({ name: 'home' });
          }}
          aria-label="Solstice Stays home"
        >
          <BrandMark size={30} />
          <span className="brand-link__text">
            <strong>Solstice</strong> Stays
          </span>
        </a>

        <button
          type="button"
          className="header-search-pill"
          onClick={onQuickSearch}
          aria-label="Open search bar"
        >
          <Search size={15} aria-hidden="true" />
          <span className="header-search-pill__primary">Where to next?</span>
          <span className="header-search-pill__divider" aria-hidden="true" />
          <span className="header-search-pill__muted">Any dates · Guests</span>
        </button>

        <nav className="header-nav" aria-label="Primary navigation">
          <a
            href="#/wishlists"
            className={`nav-link ${currentRoute.name === 'wishlists' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              go({ name: 'wishlists' });
            }}
          >
            <Heart size={16} aria-hidden="true" />
            <span>Wishlists</span>
            {wishlistCount > 0 && (
              <span className="nav-badge" aria-label={`${wishlistCount} saved`}>
                {wishlistCount}
              </span>
            )}
          </a>

          <a
            href="#/trips"
            className={`nav-link ${currentRoute.name === 'trips' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              go({ name: 'trips' });
            }}
          >
            <Luggage size={16} aria-hidden="true" />
            <span>Trips</span>
            {tripCount > 0 && (
              <span className="nav-badge" aria-label={`${tripCount} trips`}>
                {tripCount}
              </span>
            )}
          </a>

          <div className="profile-menu-wrap" ref={profileRef}>
            {user ? (
              <button
                type="button"
                className="profile-trigger is-signed-in"
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
              >
                <span className="avatar-circle avatar-circle--sm">{user.initials}</span>
                <span className="profile-trigger__name">{user.name.split(' ')[0]}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onOpenAuth('signin')}
              >
                <User size={15} aria-hidden="true" />
                <span>Sign in</span>
              </button>
            )}

            {user && profileOpen && (
              <div className="dropdown-menu" role="menu">
                <div className="dropdown-menu__header">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                  <span className="demo-pill">Local demo account</span>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-menu__item"
                  onClick={() => go({ name: 'trips' })}
                >
                  <Luggage size={15} aria-hidden="true" /> My Trips ({tripCount})
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-menu__item"
                  onClick={() => go({ name: 'wishlists' })}
                >
                  <Heart size={15} aria-hidden="true" /> Saved Wishlists ({wishlistCount})
                </button>
                <hr className="dropdown-menu__sep" />
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-menu__item is-danger"
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut();
                  }}
                >
                  <LogOut size={15} aria-hidden="true" /> Sign out
                </button>
              </div>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="mobile-drawer" aria-label="Mobile navigation">
          <div className="container mobile-drawer__inner">
            <button
              type="button"
              className="mobile-drawer__link"
              onClick={() => {
                setMobileOpen(false);
                onQuickSearch();
              }}
            >
              <Search size={18} aria-hidden="true" /> Search stays
            </button>
            <a
              href="#/wishlists"
              className={`mobile-drawer__link ${currentRoute.name === 'wishlists' ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go({ name: 'wishlists' });
              }}
            >
              <Heart size={18} aria-hidden="true" /> Wishlists
              {wishlistCount > 0 && <span className="nav-badge">{wishlistCount}</span>}
            </a>
            <a
              href="#/trips"
              className={`mobile-drawer__link ${currentRoute.name === 'trips' ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go({ name: 'trips' });
              }}
            >
              <Luggage size={18} aria-hidden="true" /> My Trips
              {tripCount > 0 && <span className="nav-badge">{tripCount}</span>}
            </a>
            <hr className="dropdown-menu__sep" />
            {user ? (
              <>
                <div className="mobile-drawer__user">
                  <span className="avatar-circle avatar-circle--sm">{user.initials}</span>
                  <div>
                    <strong>{user.name}</strong>
                    <span>{user.email} · Demo session</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="mobile-drawer__link is-danger"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                >
                  <LogOut size={18} aria-hidden="true" /> Sign out
                </button>
              </>
            ) : (
              <div className="mobile-drawer__auth">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signin');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('signup');
                  }}
                >
                  Create account
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
