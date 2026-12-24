export type PropertyCategory =
  | 'Coastal'
  | 'Cabins'
  | 'Design'
  | 'Alpine'
  | 'Countryside'
  | 'Urban'
  | 'Lakefront'
  | 'Tropical';

export type PropertyType =
  | 'House'
  | 'Cabin'
  | 'Villa'
  | 'Chalet'
  | 'Pavilion'
  | 'Riad'
  | 'Cottage'
  | 'Lodge';

export type SceneVariant =
  | 'big-sur'
  | 'kyoto'
  | 'amalfi'
  | 'lofoten'
  | 'patagonia'
  | 'joshua-tree'
  | 'byron-bay'
  | 'dolomites'
  | 'queenstown'
  | 'marrakech'
  | 'azores'
  | 'banff';

export type SceneFrame = 'exterior' | 'interior' | 'terrace' | 'detail';

export type SortOption =
  | 'recommended'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc';

export type ReviewSortOption = 'newest' | 'highest' | 'lowest';

export type AmenityKey =
  | 'ocean-view'
  | 'fireplace'
  | 'hot-tub'
  | 'kitchen'
  | 'wifi'
  | 'workspace'
  | 'ev-charger'
  | 'pool'
  | 'sauna'
  | 'air-conditioning'
  | 'heating'
  | 'patio'
  | 'coffee-bar'
  | 'parking'
  | 'bikes'
  | 'soaking-tub';

export interface GalleryScene {
  id: string;
  frame: SceneFrame;
  caption: string;
  alt: string;
  palette: {
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    accent: string;
    structure: string;
    structureDark: string;
    warmLight: string;
    foliage: string;
    water?: string;
    ground: string;
  };
}

export interface HostProfile {
  name: string;
  title: string;
  isSuperhost: boolean;
  joinedYear: number;
  responseRate: number;
  responseTime: string;
  languages: string[];
  bio: string;
  avatarColor: string;
  initials: string;
}

export interface RatingBreakdown {
  cleanliness: number;
  accuracy: number;
  checkIn: number;
  communication: number;
  location: number;
  value: number;
}

export interface GuestReview {
  id: string;
  authorName: string;
  authorLocation: string;
  date: string; // YYYY-MM-DD
  rating: number; // 1..5
  comment: string;
  stayLabel: string;
  userId?: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  location: string;
  city: string;
  region: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  neighborhoodSummary: string;
  neighborhoodHighlights: string[];
  propertyType: PropertyType;
  categories: PropertyCategory[];
  sceneVariant: SceneVariant;
  featuredCollection?: 'cliffside-sanctuaries' | 'forest-timber' | 'design-icons';
  nightlyRate: number; // USD integer
  cleaningFee: number; // USD integer
  serviceFeeRate: number; // decimal e.g. 0.12
  minNights: number;
  maxNights: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  instantBook: boolean;
  rating: number;
  reviewCount: number;
  ratingBreakdown: RatingBreakdown;
  amenities: AmenityKey[];
  houseRules: string[];
  description: string[];
  host: HostProfile;
  gallery: GalleryScene[];
  reviews: GuestReview[];
}

export interface SearchFilters {
  query: string;
  category: PropertyCategory | 'All';
  checkIn: string;
  checkOut: string;
  guests: GuestBreakdown;
  minPrice: number | null;
  maxPrice: number | null;
  propertyTypes: PropertyType[];
  minBedrooms: number;
  minBeds: number;
  amenities: AmenityKey[];
  instantBookOnly: boolean;
  sortBy: SortOption;
}

export interface GuestBreakdown {
  adults: number;
  children: number;
  infants: number;
}

export interface PriceBreakdown {
  nights: number;
  nightlyRate: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  total: number;
}

export interface BookingRecord {
  id: string;
  confirmationCode: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  sceneVariant: SceneVariant;
  userId: string | null;
  guestName: string;
  checkIn: string;
  checkOut: string;
  guests: GuestBreakdown;
  pricing: PriceBreakdown;
  status: 'confirmed' | 'cancelled';
  createdAt: string; // ISO string
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  joinedYear: number;
  initials: string;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'stay'; propertyId: string }
  | { name: 'trips' }
  | { name: 'wishlists' };

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}
