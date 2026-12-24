import type { AppRoute } from '../types';

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/') {
    return { name: 'home' };
  }

  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  if (normalized === '/trips') {
    return { name: 'trips' };
  }
  if (normalized === '/wishlists') {
    return { name: 'wishlists' };
  }
  if (normalized.startsWith('/stay/')) {
    const rawId = normalized.slice('/stay/'.length).split('?')[0]?.split('/')[0] ?? '';
    try {
      const decoded = decodeURIComponent(rawId).trim();
      return { name: 'stay', propertyId: decoded };
    } catch {
      return { name: 'stay', propertyId: rawId.trim() };
    }
  }

  return { name: 'home' };
}

export function routeToHash(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'trips':
      return '#/trips';
    case 'wishlists':
      return '#/wishlists';
    case 'stay':
      return `#/stay/${encodeURIComponent(route.propertyId)}`;
  }
}

export function buildShareUrl(propertyId: string): string {
  if (typeof window === 'undefined') {
    return `#/stay/${encodeURIComponent(propertyId)}`;
  }
  return `${window.location.origin}${window.location.pathname}#/stay/${encodeURIComponent(propertyId)}`;
}
