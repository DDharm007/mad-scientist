export type CategoryId =
  | 'all'
  | 'coastal'
  | 'cabins'
  | 'design'
  | 'alpine'
  | 'countryside'
  | 'urban'
  | 'lakefront'
  | 'tropical';

export type PropertyType =
  | 'Entire home'
  | 'Cabin'
  | 'Villa'
  | 'Loft'
  | 'Chalet'
  | 'Riad';

export type SortOption =
  | 'recommended'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc';

export type SceneArchetype =
  | 'cliff_pavilion'
  | 'kyoto_machiya'
  | 'amalfi_villa'
  | 'lofoten_rorbu'
  | 'patagonia_glass'
  | 'desert_monolith'
  | 'byron_surf'
  | 'dolomites_chalet'
  | 'mirror_lodge'
  | 'marrakech_riad'
  | 'azores_crater'
  | 'banff_aframe';

export type SceneMood = 'golden' | 'morning' | 'twilight' | 'interior' | 'terrace';

export interface GalleryScene {
  id: string;
  label: string;
  caption: string;
  archetype: SceneArchetype;
  mood: SceneMood;
  variant: 'exterior' | 'interior' | 'view';
}

export interface HostProfile {
  name: string;
  initials: string;
  avatarColor: string;
  sinceYear: number;
  isSuperhost: boolean;
  responseRate: number;
  responseTime: string;
  bio: string;
  languages: string[];
}

export interface ReviewRatings {
  cleanliness: number;
  accuracy: number;
  checkIn: number;
  communication: number;
  location: number;
  value: number;
}

export interface Review {
  id: string;
  authorName: string;
  authorLocation: string;
  date: string;
  rating: number;
  comment: string;
  ratings: ReviewRatings;
  isUserSubmitted?: boolean;
}

export interface Property {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  region: string;
  country: string;
  categories: Exclude<CategoryId, 'all'>[];
  propertyType: PropertyType;
  collection: 'architectural' | 'horizon' | 'quiet_wild';
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  nightlyRate: number;
  cleaningFee: number;
  serviceFeeRate: number;
  rating: number;
  reviewCount: number;
  instantBook: boolean;
  featured?: boolean;
  description: string;
  highlights: string[];
  amenities: string[];
  houseRules: string[];
  neighborhoodSummary: string;
  coordinates: { lat: number; lng: number };
  host: HostProfile;
  gallery: GalleryScene[];
  reviews: Review[];
}

export interface FilterState {
  query: string;
  category: CategoryId;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice: number;
  maxPrice: number;
  propertyTypes: PropertyType[];
  minBedrooms: number;
  minBeds: number;
  amenities: string[];
  instantBookOnly: boolean;
  sortBy: SortOption;
  collection: '' | 'architectural' | 'horizon' | 'quiet_wild';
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

export interface Booking {
  id: string;
  confirmationCode: string;
  propertyId: string;
  userId: string;
  checkIn: string;
  checkOut: string;
  guests: GuestBreakdown;
  pricing: PriceBreakdown;
  createdAt: string;
  status: 'confirmed' | 'cancelled';
  specialRequests?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  createdAt: string;
}

export interface StoredAccount extends AuthUser {
  passwordHash: string;
}

export type AppRoute =
  | { view: 'home' }
  | { view: 'property'; id: string }
  | { view: 'trips' }
  | { view: 'wishlists' };

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}
