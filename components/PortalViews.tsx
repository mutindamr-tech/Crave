
import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus, RestaurantProfile, Review, Offer, OfferType, User } from '../types';
import { Check, X, Users, Clock, Calendar, ChefHat, BarChart3, TrendingUp, AlertCircle, RefreshCw, MessageCircle, Flag, Star, Image as ImageIcon, Upload, Trash2, Ticket, Plus, Zap, Shield, Ban, Send, Reply, Sparkles } from 'lucide-react';
import { db } from '../services/mockDb';

// --- Analytics View ---
export const AnalyticsView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <h2 className="text-2xl font-bold text-white">Performance Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700">
          <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-lime-400/10 rounded-xl text-lime-400"><Calendar className="w-6 h-6" /></div>
             <span className="text-slate-400 font-medium">Total Bookings</span>
          </div>
          <div className="text-4xl font-bold text-white">142</div>
          <p className="text-lime-400 text-sm mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> +12% this week</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700">
          <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-red-400/10 rounded-xl text-red-400"><AlertCircle className="w-6 h-6" /></div>
             <span className="text-slate-400 font-medium">No-Show Rate</span>
          </div>
          <div className="text-4xl font-bold text-white">4.2%</div>
          <p className="text-slate-500 text-sm mt-2">Within industry average</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700">
          <div className="flex items-center gap-4 mb-2">
             <div className="p-3 bg-purple-400/10 rounded-xl text-purple-400"><Clock className="w-6 h-6" /></div>
             <span className="text-slate-400 font-medium">Peak Time</span>
          </div>
          <div className="text-4xl font-bold text-white">7:30 PM</div>
          <p className="text-slate-500 text-sm mt-2">Friday & Saturday</p>
        </div>
      </div>

      <div className="bg-slate-800/50 p-6 rounded-3xl border border-slate-700 mt-6">
        <h3 className="text-lg font-bold text-white mb-4">Weekly Trend</h3>
        <div className="h-40 flex items-end justify-between gap-2 px-2">
          {[40, 65, 45, 90, 100, 85, 60].map((h, i) => (
            <div key={i} className="w-full bg-slate-700 hover:bg-lime-400 transition-colors rounded-t-xl relative group">
               <div style={{ height: `${h}%` }} className="w-full bg-slate-600 group-hover:bg-lime-400 rounded-t-xl transition-all relative">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {h} covers
                  </div>
               </div>
               <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-500">
                 {['M','T','W','T','F','S','S'][i]}
               </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Profile Management View ---
export const ProfileView: React.FC = () => {
  const [profile, setProfile] = useState<RestaurantProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getProfile('r1').then(p => {
      setProfile(p || null);
      setLoading(false);
    });
  }, []);

  const handleChange = (field: keyof RestaurantProfile, value: string) => {
    if (profile) {
      setProfile({ ...profile, [field]: value });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'heroImage' | 'gallery') => {
    const file = e.target.files?.[0];
    if (file && profile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (field === 'heroImage') {
          setProfile({ ...profile, heroImage: result });
        } else {
          setProfile({ ...profile, gallery: [...(profile.gallery || []), result] });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeGalleryImage = (index: number) => {
      if (profile && profile.gallery) {
          const newGallery = [...profile.gallery];
          newGallery.splice(index, 1);
          setProfile({ ...profile, gallery: newGallery });
      }
  };

  const handleSave = () => {
     if(profile) db.updateProfile('r1', profile);
  };

  if (loading || !profile) return <div className="text-white">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up pb-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Restaurant Profile</h2>
        <button onClick={handleSave} className="px-4 py-2 bg-lime-400 text-slate-900 rounded-xl font-bold text-sm hover:scale-105 transition-transform">
          Save Changes
        </button>
      </div>

      <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 space-y-6">
        <div>
          <label className="block text-slate-400 text-sm font-bold mb-2">Display Name</label>
          <input 
            value={profile.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-lime-400 focus:outline-none"
          />
        </div>
        
        <div>
          <label className="block text-slate-400 text-sm font-bold mb-2">Short Description</label>
          <textarea 
            value={profile.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-lime-400 focus:outline-none h-24"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-2">Address</label>
            <input 
              value={profile.address}
              onChange={(e) => handleChange('address', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm font-bold mb-2">Phone</label>
            <input 
              value={profile.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-lime-400 focus:outline-none"
            />
          </div>
        </div>

        <div>
           <label className="block text-slate-400 text-sm font-bold mb-2">Operating Hours</label>
           <input 
             value={profile.hours}
             onChange={(e) => handleChange('hours', e.target.value)}
             className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:border-lime-400 focus:outline-none"
           />
        </div>

        {/* Media Management Section */}
        <div className="border-t border-slate-700 pt-6">
            <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-lime-400" /> Media Gallery
            </h3>
            
            {/* Hero Image */}
            <div className="mb-6">
                <label className="block text-slate-400 text-sm font-bold mb-2">Hero Image</label>
                <div className="relative group w-full h-48 bg-slate-900 rounded-xl overflow-hidden border-2 border-dashed border-slate-700 hover:border-lime-400/50 transition-colors flex items-center justify-center">
                    {profile.heroImage ? (
                        <>
                            <img src={profile.heroImage} alt="Hero" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white font-bold text-sm bg-black/50 px-3 py-1 rounded-full border border-white/20">Change Image</span>
                            </div>
                        </>
                    ) : (
                        <div className="text-slate-500 flex flex-col items-center">
                            <Upload className="w-8 h-8 mb-2" />
                            <span className="text-sm font-bold">Upload Cover Photo</span>
                        </div>
                    )}
                    <input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        onChange={(e) => handleImageUpload(e, 'heroImage')} 
                        accept="image/*" 
                    />
                </div>
                <p className="text-xs text-slate-500 mt-2">Recommended size: 1200x600px. This image will be displayed at the top of your page.</p>
            </div>

            {/* Gallery Grid */}
            <div>
                <label className="block text-slate-400 text-sm font-bold mb-2">Gallery Photos</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {profile.gallery?.map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group bg-slate-900 border border-slate-700">
                            <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                            <button 
                                onClick={() => removeGalleryImage(idx)} 
                                className="absolute top-2 right-2 p-1.5 bg-red-500 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-lg"
                                title="Remove Image"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    
                    {/* Add New Button */}
                    <div className="aspect-square bg-slate-900 rounded-xl border-2 border-dashed border-slate-700 flex flex-col items-center justify-center relative hover:border-lime-400/50 hover:bg-slate-800/50 transition-all group">
                        <div className="p-3 bg-slate-800 rounded-full group-hover:scale-110 transition-transform mb-2">
                            <Upload className="w-5 h-5 text-lime-400" />
                        </div>
                        <span className="text-xs font-bold text-slate-400 group-hover:text-white">Add Photo</span>
                        <input 
                            type="file" 
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                            onChange={(e) => handleImageUpload(e, 'gallery')} 
                            accept="image/*" 
                        />
                    </div>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};

// --- Bookings Management View ---
export const BookingsView: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const loadBookings = () => {
    setLoading(true);
    db.getBookings('r1').then((data) => {
      setBookings(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id: string, newStatus: BookingStatus) => {
    await db.updateBookingStatus(id, newStatus);
    loadBookings(); // Refresh UI
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch(status) {
      case 'PENDING': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      case 'CONFIRMED': return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'SEATED': return 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30';
      case 'CANCELLED': return 'bg-red-500/20 text-red-500 border-red-500/30';
      case 'NO_SHOW': return 'bg-slate-500/20 text-slate-500 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Live Table Management</h2>
        <div className="flex gap-4">
           <button onClick={loadBookings} className="p-2 bg-slate-800 rounded-lg hover:text-white text-slate-400"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}/></button>
        </div>
      </div>

      <div className="grid gap-4">
        {bookings.length === 0 && <div className="text-slate-500 text-center py-8">No bookings yet.</div>}
        {bookings.map((booking) => (
          <div key={booking.id} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            
            {/* Guest Info */}
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-lg">
                {booking.guests}
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">{booking.customerName}</h3>
                <div className="flex items-center gap-3 text-slate-400 text-sm">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {booking.time} • {booking.date}</span>
                </div>
                <div className="mt-1 flex gap-2">
                   {booking.paymentStatus === 'PAID' && <span className="text-[10px] bg-lime-400 text-slate-900 px-1.5 py-0.5 rounded font-bold">PAID</span>}
                   {booking.notes && <span className="text-lime-400 text-xs italic">"{booking.notes}"</span>}
                </div>
              </div>
            </div>

            {/* Actions & Status */}
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
              <div className={`px-3 py-1 rounded-full border text-xs font-bold ${getStatusBadge(booking.status)}`}>
                {booking.status}
              </div>

              {booking.status === 'PENDING' && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => updateStatus(booking.id, 'CONFIRMED')}
                    className="p-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-900 transition-colors"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => updateStatus(booking.id, 'CANCELLED')}
                    className="p-2 rounded-xl bg-slate-700 hover:bg-red-500 hover:text-white text-slate-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}

              {booking.status === 'CONFIRMED' && (
                <button 
                  onClick={() => updateStatus(booking.id, 'SEATED')}
                  className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-emerald-500 hover:text-white text-slate-300 text-sm font-bold transition-colors"
                >
                  Mark Seated
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Offers Management View ---
export const OffersManagerView: React.FC = () => {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [type, setType] = useState<OfferType>('DISCOUNT');
    const [code, setCode] = useState('');
    const [expiry, setExpiry] = useState('');

    const loadOffers = () => {
        setLoading(true);
        db.getOffersForManager('r1').then((data) => {
            setOffers(data);
            setLoading(false);
        });
    };

    useEffect(() => {
        loadOffers();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        await db.createOffer({
            restaurantId: 'r1',
            title,
            description: desc,
            type,
            code: code || undefined,
            expiryDate: expiry,
            isActive: true
        });
        
        // Reset and reload
        setTitle('');
        setDesc('');
        setType('DISCOUNT');
        setCode('');
        setExpiry('');
        setShowForm(false);
        loadOffers();
    };

    const toggleStatus = async (id: string) => {
        await db.toggleOfferStatus(id);
        loadOffers();
    };

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Special Offers & Deals</h2>
                <button 
                  onClick={() => setShowForm(!showForm)}
                  className="px-4 py-2 bg-lime-400 text-slate-900 rounded-xl font-bold flex items-center gap-2 hover:bg-lime-300 transition-colors"
                >
                    <Plus className="w-4 h-4" /> New Offer
                </button>
            </div>

            {/* Create Offer Form */}
            {showForm && (
                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 mb-6">
                    <h3 className="text-white font-bold mb-4">Create New Offer</h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase mb-1">Title</label>
                                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" placeholder="e.g. 20% Off Lunch" />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase mb-1">Type</label>
                                <select value={type} onChange={e => setType(e.target.value as OfferType)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400">
                                    <option value="DISCOUNT">Percentage Discount</option>
                                    <option value="BOGO">Buy One Get One</option>
                                    <option value="FREEBIE">Free Item</option>
                                    <option value="NEW_CUSTOMER">New Customer Deal</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-slate-400 text-xs font-bold uppercase mb-1">Description</label>
                            <input required value={desc} onChange={e => setDesc(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" placeholder="Details about the offer..." />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase mb-1">Promo Code (Optional)</label>
                                <input value={code} onChange={e => setCode(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" placeholder="e.g. SAVE20" />
                            </div>
                            <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase mb-1">Expiry Date</label>
                                <input type="date" required value={expiry} onChange={e => setExpiry(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-lime-400" />
                            </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                             <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                             <button type="submit" className="px-6 py-2 bg-lime-400 text-slate-900 font-bold rounded-xl hover:bg-lime-300">Publish Offer</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-4">
                {offers.length === 0 && !loading && <div className="text-slate-500 text-center py-8">No offers created yet.</div>}
                {offers.map(offer => (
                    <div key={offer.id} className={`p-5 rounded-2xl border flex items-center justify-between ${offer.isActive ? 'bg-slate-800 border-slate-700' : 'bg-slate-900 border-slate-800 opacity-60'}`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${offer.type === 'NEW_CUSTOMER' ? 'bg-purple-500/20 text-purple-400' : 'bg-lime-400/20 text-lime-400'}`}>
                                <Ticket className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                   <h4 className="text-white font-bold text-lg">{offer.title}</h4>
                                   {offer.type === 'NEW_CUSTOMER' && <span className="bg-purple-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">NEW CUSTOMER</span>}
                                   {!offer.isActive && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">INACTIVE</span>}
                                </div>
                                <p className="text-slate-400 text-sm">{offer.description}</p>
                                <div className="text-xs text-slate-500 mt-1 flex gap-3">
                                   <span>Expires: {offer.expiryDate}</span>
                                   {offer.code && <span className="text-slate-300 font-mono">Code: {offer.code}</span>}
                                </div>
                            </div>
                        </div>
                        <button 
                           onClick={() => toggleStatus(offer.id)}
                           className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${offer.isActive ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-lime-400/30 text-lime-400 hover:bg-lime-400/10'}`}
                        >
                            {offer.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Reviews Management View ---
export const ReviewsManagerView: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});

  const QUICK_REPLIES = [
    { label: "✨ High Praise", text: "Thank you so much for the amazing feedback! ✨ We're thrilled you enjoyed your time with us and can't wait to see you again soon." },
    { label: "🥂 Regulars", text: "Appreciate the review! It's always a pleasure serving you. Hope to see you again soon for another round! 🥂" },
    { label: "👨‍🍳 Compliments", text: "Thanks for the kind words! I've passed your compliments to the chef and our staff. They'll be happy to hear this. 👨‍🍳" },
    { label: "🛠️ Complaint", text: "We're truly sorry to hear about your experience. 🛠️ This doesn't meet our standards. Please DM us your booking details so we can investigate and make it right." },
    { label: "🎶 Good Vibe", text: "Glad you loved the vibe! 🎶 We work hard to curate a great atmosphere, so it's rewarding to hear you enjoyed it." },
    { label: "🎂 Celebration", text: "Happy birthday/anniversary again! 🎂 We're honored you chose to celebrate your special day with us." },
    { label: "🍕 Dish Mention", text: "So glad you liked that specific dish! It's one of our favorites too. 🍕 Hope to see you back for more!" }
  ];

  const loadReviews = () => {
    setLoading(true);
    db.getAllReviewsForManager('r1').then((data) => {
      setReviews(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleReplySubmit = async (reviewId: string) => {
    const text = replyText[reviewId];
    if (!text) return;
    
    await db.respondToReview(reviewId, text);
    setReplyText(prev => ({...prev, [reviewId]: ''}));
    loadReviews();
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-white">Reviews & Moderation</h2>
           <p className="text-slate-500 text-sm">Respond to customer feedback and build your community.</p>
        </div>
        <button onClick={loadReviews} className="p-2 bg-slate-800 rounded-lg hover:text-white text-slate-400"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}/></button>
      </div>

      <div className="space-y-4">
        {reviews.map(review => (
          <div key={review.id} className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
             <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                     {review.userName.charAt(0)}
                   </div>
                   <div>
                      <h4 className="text-white font-bold">{review.userName}</h4>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>{review.date}</span>
                        {review.status === 'Flagged' && <span className="text-red-400 font-bold border border-red-500/30 px-1 rounded flex items-center gap-1"><Flag className="w-3 h-3"/> Flagged</span>}
                        {review.status === 'Pending_Review' && <span className="text-yellow-400 font-bold border border-yellow-500/30 px-1 rounded">Pending</span>}
                      </div>
                   </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-900 px-3 py-1 rounded-lg">
                   <span className="text-yellow-400 font-bold">{review.ratingOverall}</span>
                   <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                </div>
             </div>

             <p className="text-slate-300 text-sm mb-4 leading-relaxed italic">"{review.text}"</p>

             <div className="flex gap-4 text-[10px] text-slate-500 mb-6 bg-slate-900/50 p-3 rounded-xl uppercase font-black tracking-widest">
                <span>Food: <b className="text-white">{review.ratingFood}</b></span>
                <span>Service: <b className="text-white">{review.ratingService}</b></span>
                <span>Vibe: <b className="text-white">{review.ratingAmbiance}</b></span>
                <span>Value: <b className="text-white">{review.ratingValue}</b></span>
             </div>

             {review.response ? (
                <div className="bg-slate-700/30 p-4 rounded-xl border-l-2 border-lime-400">
                   <div className="flex items-center gap-2 mb-2">
                       <Reply className="w-4 h-4 text-lime-400" />
                       <span className="text-xs text-lime-400 font-bold">Your Response</span>
                       <span className="text-[10px] text-slate-500">{review.response.date}</span>
                   </div>
                   <p className="text-slate-300 text-sm">{review.response.text}</p>
                </div>
             ) : (
                <div className="flex flex-col gap-3">
                   <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-3 h-3 text-purple-400" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quick Reply Suggestions</span>
                   </div>
                   
                   {/* Swift Reply Chips */}
                   <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-2">
                      {QUICK_REPLIES.map((qr, idx) => (
                        <button
                          key={idx}
                          onClick={() => setReplyText(prev => ({...prev, [review.id]: qr.text}))}
                          className={`shrink-0 px-4 py-2 rounded-full text-[11px] font-black transition-all border whitespace-nowrap active:scale-95 ${
                            replyText[review.id] === qr.text 
                              ? 'bg-lime-400 text-slate-950 border-lime-400 shadow-lg' 
                              : 'bg-slate-700 text-slate-300 hover:bg-slate-600 border-slate-600 hover:border-slate-500'
                          }`}
                        >
                           {qr.label}
                        </button>
                      ))}
                   </div>

                   <div className="flex gap-2 items-end">
                      <div className="flex-1 relative">
                        <textarea 
                          placeholder="Write a personalized response..."
                          value={replyText[review.id] || ''}
                          onChange={(e) => setReplyText({...replyText, [review.id]: e.target.value})}
                          className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-sm focus:outline-none focus:border-lime-400 min-h-[80px] resize-none"
                        />
                        <div className="absolute bottom-3 right-3 text-[10px] font-bold text-slate-600">
                           {(replyText[review.id] || '').length} chars
                        </div>
                      </div>
                      <button 
                        onClick={() => handleReplySubmit(review.id)}
                        disabled={!replyText[review.id]}
                        className="bg-lime-400 text-slate-900 font-bold px-6 py-3 rounded-2xl text-sm hover:bg-lime-300 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1 transition-all active:scale-95 shadow-lg shadow-lime-400/20"
                      >
                        <Send className="w-5 h-5" />
                        <span className="text-[10px] uppercase font-black">Send</span>
                      </button>
                   </div>
                </div>
             )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Users Management View (Admin Only) ---
export const UsersManagerView: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    db.getUsers().then((data) => {
        setUsers(data);
        setLoading(false);
    });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in-up">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">User Management</h2>
        <button onClick={loadUsers} className="p-2 bg-slate-800 rounded-lg hover:text-white text-slate-400"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}/></button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700">
                <th className="p-4 text-slate-400 font-bold text-xs uppercase">User</th>
                <th className="p-4 text-slate-400 font-bold text-xs uppercase">Role</th>
                <th className="p-4 text-slate-400 font-bold text-xs uppercase">Status</th>
                <th className="p-4 text-slate-400 font-bold text-xs uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-700/20">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white text-xs">
                          {user.name.charAt(0)}
                       </div>
                       <div>
                          <div className="font-bold text-white">{user.name}</div>
                          <div className="text-xs text-slate-500">{user.email}</div>
                       </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                        user.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-400' :
                        user.role === 'RESTAURANT_MANAGER' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-slate-600/20 text-slate-400'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Active
                    </span>
                  </td>
                  <td className="p-4 text-right">
                     <button className="p-2 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-slate-500 transition-colors" title="Suspend User">
                        <Ban className="w-4 h-4" />
                     </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
