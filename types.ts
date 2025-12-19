
export interface PlaceSource {
  id: string;
  title: string;
  uri: string;
  vibe: string;
  description: string;
  status: 'Open' | 'Busy' | 'Closed' | 'Wait' | 'Full';
  location: Coordinates;
  hasOffers?: boolean;
  offerLabel?: string;
  address?: string;
  phone?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeId?: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        content: string;
      }[];
    };
  };
}

export interface SearchResult {
  text: string;
  places: PlaceSource[];
}

export enum AppState {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// --- User App Types ---

export type ReviewStatus = 'Published' | 'Pending_Review' | 'Flagged' | 'Removed';

export interface Review {
  id: string; // review_id
  userId: string; // user_id
  restaurantId: string; // restaurant_id
  bookingId?: string; // booking_id (Optional, for verification)
  userName: string; // Denormalized for display
  userAvatar?: string;
  
  ratingOverall: number; // overall_rating
  ratingFood: number; // rating_food
  ratingService: number; // rating_service
  ratingAmbiance: number; // rating_ambiance
  ratingValue: number; // rating_value
  
  text?: string; // comment_text
  photos?: string[]; // photo_urls
  
  date: string; // review_date
  status: ReviewStatus;

  // New Moderation Fields
  response?: {
    text: string;
    date: string;
  };
  reportCount?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: string;
  description: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  avatarUrl: string;
}

// --- Backend / Database Schema Types ---

export type UserRole = 'USER' | 'RESTAURANT_MANAGER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  passwordHash: string; // Simulated
  name: string;
  role: UserRole;
  phone?: string;
}

export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'REFUNDED';
export type PaymentProvider = 'MPESA' | 'CARD' | 'PAYPAL' | 'WALLET';

export interface Transaction {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  provider: PaymentProvider;
  mpesaReceiptNumber?: string;
  transactionRef?: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  timestamp: string;
}

// --- Offers / Deals Types ---

export type OfferType = 'DISCOUNT' | 'BOGO' | 'FREEBIE' | 'NEW_CUSTOMER';

export interface Offer {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  type: OfferType;
  code?: string;
  expiryDate: string;
  isActive: boolean;
}

// --- Portal Types ---

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'SEATED' | 'CANCELLED' | 'NO_SHOW';

export interface Booking {
  id: string;
  restaurantId: string;
  restaurantName: string; // Denormalized for simpler UI
  userId?: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  guests: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
}

export interface RestaurantProfile {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  hours: string;
  heroImage?: string;
  gallery?: string[];
}

export type PortalTab = 'DASHBOARD' | 'BOOKINGS' | 'REVIEWS' | 'OFFERS' | 'PROFILE' | 'ANALYTICS' | 'USERS';
