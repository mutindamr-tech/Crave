
import { User, RestaurantProfile, Booking, BookingStatus, Review, Offer, PlaceSource, PaymentProvider } from '../types';

// Mock Data Store
const users: User[] = [
  { id: 'u1', email: 'user@crave.com', passwordHash: 'password', name: 'Demo User', role: 'USER', phone: '+254700000000' },
  { id: 'u2', email: 'manager@nyama.com', passwordHash: 'password', name: 'Manager Mike', role: 'RESTAURANT_MANAGER' },
  { id: 'u3', email: 'admin@crave.com', passwordHash: 'password', name: 'Super Admin', role: 'ADMIN' },
];

const restaurants: RestaurantProfile[] = [
  { id: 'r1', ownerId: 'u2', name: 'Nyama Mama', description: 'Modern African Diner', address: 'Delta Towers, Westlands', phone: '+254700123456', hours: '8am - 11pm' }
];

const bookings: Booking[] = [
  { id: 'b1', restaurantId: 'r1', restaurantName: 'Nyama Mama', userId: 'u1', customerName: 'Demo User', customerPhone: '+254700000000', date: '2023-11-20', time: '19:00', guests: 2, status: 'CONFIRMED', paymentStatus: 'PAID', createdAt: '2023-11-15' }
];

const reviews: Review[] = [
  { id: 'rv1', userId: 'u1', restaurantId: 'r1', userName: 'Alice', ratingOverall: 5, ratingFood: 5, ratingService: 5, ratingAmbiance: 4, ratingValue: 5, text: 'Amazing food!', date: '2023-10-01', status: 'Published' }
];

const offers: Offer[] = [
    { id: 'o1', restaurantId: 'r1', title: 'Happy Hour', description: 'Half price cocktails', type: 'DISCOUNT', expiryDate: '2023-12-31', isActive: true }
];

export const db = {
  login: async (email: string) => {
    const user = users.find(u => u.email === email);
    return user ? { user, token: 'mock-jwt' } : null;
  },

  getProfile: async (id: string): Promise<RestaurantProfile | undefined> => {
    return restaurants.find(r => r.id === id);
  },
  
  updateProfile: async (id: string, profile: RestaurantProfile) => {
    const idx = restaurants.findIndex(r => r.id === id);
    if (idx !== -1) restaurants[idx] = profile;
  },

  getBookings: async (restaurantId: string): Promise<Booking[]> => {
    return bookings.filter(b => b.restaurantId === restaurantId);
  },

  updateBookingStatus: async (id: string, status: BookingStatus) => {
    const b = bookings.find(b => b.id === id);
    if (b) b.status = status;
  },

  getOffers: async (restaurantId: string): Promise<Offer[]> => {
    return offers.filter(o => o.restaurantId === restaurantId && o.isActive);
  },

  getOffersForManager: async (restaurantId: string): Promise<Offer[]> => {
    return offers.filter(o => o.restaurantId === restaurantId);
  },

  createOffer: async (offer: Omit<Offer, 'id'>) => {
    offers.push({ ...offer, id: `o${offers.length + 1}` });
  },

  toggleOfferStatus: async (id: string) => {
    const o = offers.find(off => off.id === id);
    if (o) o.isActive = !o.isActive;
  },

  getReviews: async (restaurantId: string): Promise<Review[]> => {
    return reviews.filter(r => r.restaurantId === restaurantId && r.status === 'Published');
  },
  
  getAllReviewsForManager: async (restaurantId: string): Promise<Review[]> => {
      return reviews.filter(r => r.restaurantId === restaurantId);
  },

  respondToReview: async (reviewId: string, text: string) => {
    const r = reviews.find(rev => rev.id === reviewId);
    if (r) r.response = { text, date: new Date().toISOString().split('T')[0] };
  },

  reportReview: async (reviewId: string) => {
    const r = reviews.find(rev => rev.id === reviewId);
    if (r) r.status = 'Flagged';
  },

  submitReview: async (review: Omit<Review, 'id' | 'status' | 'date'>) => {
    reviews.push({ ...review, id: `rv${reviews.length + 1}`, status: 'Published', date: new Date().toISOString().split('T')[0] });
  },

  getUsers: async (): Promise<User[]> => {
    return users;
  },

  createBooking: async (booking: Omit<Booking, 'id' | 'status' | 'paymentStatus' | 'createdAt'>): Promise<Booking> => {
    const newBooking: Booking = { 
      ...booking, 
      id: `b${bookings.length + 1}`, 
      status: 'PENDING', 
      paymentStatus: 'PENDING', 
      createdAt: new Date().toISOString() 
    };
    bookings.push(newBooking);
    return newBooking;
  },

  processPayment: async (bookingId: string, amount: number, provider: string, details: any) => {
    const b = bookings.find(bk => bk.id === bookingId);
    if (b) b.paymentStatus = 'PAID';
    return { success: true, transactionId: 'txn_mock' };
  },

  sendConfirmationEmail: async (bookingId: string, email: string) => {
    console.log(`Email sent to ${email} for booking ${bookingId}`);
  },

  getUserBookings: async (userId: string): Promise<Booking[]> => {
    return bookings.filter(b => b.userId === userId);
  },

  checkAvailability: async (restaurantId: string, date: string, guests: number): Promise<string[]> => {
     // Mock availability
     return ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30'];
  },

  getFeaturedPartners: async (): Promise<PlaceSource[]> => {
      return [
          { id: 'fp1', title: 'The Gnostic', description: 'Speakeasy bar', vibe: '#Speakeasy', status: 'Open', location: { latitude: -1.2921, longitude: 36.8219 }, uri: '', hasOffers: true, offerLabel: 'Happy Hour' },
          { id: 'fp2', title: 'Bambino', description: 'Italian Disco and Pizza', vibe: '#ItalianDisco', status: 'Busy', location: { latitude: -1.2925, longitude: 36.8225 }, uri: '', hasOffers: false, offerLabel: undefined },
      ];
  }
};
