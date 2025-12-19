
import React, { useState, useEffect, useRef } from 'react';
import { PlaceSource, Review, Offer } from '../types';
import { 
  Star, MapPin, ArrowLeft, Clock, DollarSign, Heart, CheckCircle2, 
  Utensils, Smile, Armchair, Wallet, Flag, MessageCircle, Share2, 
  ChevronDown, ChevronUp, BookOpen, X, Sparkles, Loader2, Download, 
  Ticket, Copy, Zap, CalendarCheck, Leaf, Flame, ChevronsDown, 
  ChevronsUp, Info, Calendar as CalendarIcon, Users, Reply, Phone,
  Facebook, Twitter, Instagram, Send, MessageSquare, Check
} from 'lucide-react';
import { db } from '../services/mockDb';
import ReviewModal from './ReviewModal';
import { generateCreativeImage } from '../services/geminiService';

interface RestaurantDetailProps {
  place: PlaceSource;
  onBack: () => void;
  onBook: (date?: string, time?: string, guests?: number) => void;
}

const FULL_MENU_DATA = {
  "Chef's Specials": [
    { name: "Truffle Fries", price: "KSh 450", description: "Crispy shoestring fries with truffle oil & parmesan.", tags: ['Vegetarian', 'GF'] },
    { name: "Spicy Ramen", price: "KSh 1,200", description: "Rich pork broth, soft egg, chashu pork, spicy oil.", tags: ['Spicy'] },
    { name: "Wagyu Sliders", price: "KSh 1,500", description: "Two mini burgers with wagyu beef and secret sauce.", tags: ['Bestseller'] },
  ],
  "Starters & Bites": [
    { name: "Spicy Wings", price: "KSh 800", description: "6pcs wings tossed in scotch bonnet sauce.", tags: ['Spicy'] },
    { name: "Calamari Rings", price: "KSh 950", description: "Golden fried calabari with tartare sauce.", tags: [] },
    { name: "Bruschetta Trio", price: "KSh 700", description: "Tomato basil, mushroom truffle, and olive tapenade.", tags: ['Vegetarian'] }
  ],
  "Mains": [
    { name: "Grilled Salmon", price: "KSh 2,200", description: "Served with mashed potatoes and grilled asparagus.", tags: ['GF', 'Healthy'] },
    { name: "Chicken Alfredo", price: "KSh 1,350", description: "Creamy pasta with grilled chicken breast and parsley.", tags: [] },
    { name: "Swahili Curry", price: "KSh 1,100", description: "Coconut fish curry served with rice or ugali.", tags: ['GF', 'Spicy'] },
    { name: "BBQ Ribs", price: "KSh 1,800", description: "Slow-cooked pork ribs with house-made BBQ glaze.", tags: ['Bestseller'] }
  ],
  "Drinks & Cocktails": [
    { name: "House Lemonade", price: "KSh 300", description: "Freshly squeezed with mint and ginger.", tags: ['Non-Alcoholic'] },
    { name: "Classic Mojito", price: "KSh 850", description: "Rum, mint, lime, soda water.", tags: [] },
    { name: "Espresso Martini", price: "KSh 950", description: "Vodka, coffee liqueur, fresh espresso.", tags: [] },
    { name: "Dawa", price: "KSh 600", description: "Vodka, honey, lime, crushed ice.", tags: ['Bestseller'] }
  ]
};

const RestaurantDetail: React.FC<RestaurantDetailProps> = ({ place, onBack, onBook }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showShareTray, setShowShareTray] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [partySize, setPartySize] = useState<number>(2);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [visualizingItem, setVisualizingItem] = useState<{name: string, description: string} | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [vizPrompt, setVizPrompt] = useState('');
  
  const menuRef = useRef<HTMLDivElement>(null);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["Chef's Specials"]);

  const isCatering = place.title.toLowerCase().includes('catering') || place.vibe?.includes('#Catering');
  const hash = place.title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const imgId = (hash % 70) + 10;
  const imageUrl = `https://picsum.photos/id/${imgId}/800/600`;

  const loadData = () => {
    setLoadingReviews(true);
    db.getReviews(place.id).then(data => {
      setReviews(data);
      setLoadingReviews(false);
    });
    db.getOffers(place.id).then(setOffers);
  };

  const loadAvailability = () => {
    setLoadingAvailability(true);
    setAvailableSlots([]);
    setSelectedTime(null);
    db.checkAvailability(place.id, selectedDate, partySize)
      .then(slots => {
        setAvailableSlots(slots);
        setLoadingAvailability(false);
      })
      .catch(e => {
        setLoadingAvailability(false);
      });
  };

  useEffect(() => {
    loadData();
    try {
      const storedFavorites = localStorage.getItem('crave_favorites');
      if (storedFavorites) {
        const favorites: PlaceSource[] = JSON.parse(storedFavorites);
        setIsFavorite(favorites.some(p => p.id === place.id));
      }
    } catch (e) {}
  }, [place.id]);

  useEffect(() => {
    if (!isCatering) loadAvailability();
  }, [selectedDate, partySize, place.id]);

  const toggleFavorite = () => {
    try {
      const storedFavorites = localStorage.getItem('crave_favorites');
      let favorites: PlaceSource[] = storedFavorites ? JSON.parse(storedFavorites) : [];
      if (isFavorite) {
        favorites = favorites.filter(p => p.id !== place.id);
      } else if (!favorites.some(p => p.id === place.id)) {
        favorites.push(place);
      }
      localStorage.setItem('crave_favorites', JSON.stringify(favorites));
      setIsFavorite(!isFavorite);
    } catch (e) {}
  };

  const calculateAverage = (reviews: Review[]) => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((acc, r) => acc + r.ratingOverall, 0);
    return (total / reviews.length).toFixed(1);
  };

  const shareText = `Check out ${place.title} on Crave! ${place.description}`;
  const shareUrl = window.location.href;

  const handleShareTo = (platform: 'whatsapp' | 'facebook' | 'x' | 'instagram' | 'sms' | 'copy') => {
    let url = '';
    switch (platform) {
      case 'whatsapp':
        url = `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
        window.open(url, '_blank');
        break;
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank');
        break;
      case 'x':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank');
        break;
      case 'sms':
        url = `sms:?body=${encodeURIComponent(shareText + ' ' + shareUrl)}`;
        window.location.href = url;
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl);
        setCopyFeedback(true);
        setTimeout(() => setCopyFeedback(false), 2000);
        break;
      case 'instagram':
        navigator.clipboard.writeText(shareUrl);
        alert("Link copied! Open Instagram and paste it in your Story or Bio.");
        break;
    }
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const openVisualizer = (item: {name: string, description: string}) => {
     setVisualizingItem(item);
     setVizPrompt(`A photorealistic shot of ${item.name}. Professional food photography, cinematic lighting.`);
     setGeneratedImage(null);
  };

  const generateVisual = async () => {
    if (!visualizingItem || !vizPrompt) return;
    setIsGenerating(true);
    try {
      const img = await generateCreativeImage(vizPrompt, '1K');
      setGeneratedImage(img);
    } catch (e: any) {
      alert("Generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    alert(`Code ${code} copied!`);
  };

  const getTagIcon = (tag: string) => {
    switch(tag) {
      case 'Vegetarian': return <Leaf className="w-3 h-3 text-emerald-400" />;
      case 'Spicy': return <Flame className="w-3 h-3 text-red-500" />;
      case 'Bestseller': return <Star className="w-3 h-3 text-yellow-400" />;
      default: return <Info className="w-3 h-3 text-blue-400" />;
    }
  };

  const getTagColor = (tag: string) => {
    switch(tag) {
      case 'Vegetarian': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Spicy': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'Bestseller': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'GF': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      default: return 'bg-slate-700/50 text-slate-300 border-slate-600';
    }
  };

  const handleBookAction = () => {
    onBook(selectedDate, selectedTime || undefined, partySize);
  };

  return (
    <div className="w-full h-full bg-slate-900 animate-fade-in-up pb-32 relative">
      
      {/* Hero Image Area */}
      <div className="relative h-72 sm:h-96 w-full group">
        <img src={imageUrl} alt={place.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />
        
        {/* Header Actions */}
        <div className="absolute top-6 left-0 right-0 px-6 flex justify-between items-center z-20">
            <button onClick={onBack} className="p-2 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>

            <div className="flex gap-3">
                <a href={place.uri} target="_blank" rel="noopener noreferrer" className="p-2 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </a>
                <button onClick={() => setShowShareTray(true)} className="p-2 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
            </div>
        </div>
      </div>

      <div className="px-6 -mt-12 relative z-10">
        <div className="flex justify-between items-end mb-4">
          <div className="flex-1 pr-4">
            <div className="inline-block px-3 py-1 bg-gradient-to-r from-lime-400 to-emerald-400 text-slate-900 text-xs font-bold rounded-full mb-2 shadow-lg">
              {place.vibe}
            </div>
            <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold text-white leading-tight mb-1">{place.title}</h1>
                <button onClick={toggleFavorite} className={`p-2 rounded-full border transition-all ${isFavorite ? 'bg-rose-500/10 border-rose-500/50 text-rose-500' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-lime-400'}`}>
                    <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
            </div>
          </div>
          <div className="flex flex-col items-end bg-slate-800 p-3 rounded-xl border border-slate-700 shrink-0 shadow-lg">
            <div className="flex items-center gap-2">
               <span className="text-3xl font-bold text-white tracking-tighter">{calculateAverage(reviews)}</span>
               <div className="flex flex-col items-start gap-0.5">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={`w-3.5 h-3.5 ${star <= Math.round(Number(calculateAverage(reviews))) ? 'fill-yellow-400 text-yellow-400' : 'fill-slate-700 text-slate-700'}`} />
                    ))}
                  </div>
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wide">{reviews.length} Reviews</span>
               </div>
            </div>
          </div>
        </div>

        <p className="text-slate-300 text-base leading-relaxed mb-6">{place.description}</p>

        {/* Address and Phone */}
        <div className="flex flex-col gap-3 mb-8">
            <div className="flex items-start gap-3 text-slate-300 text-sm">
                <MapPin className="w-5 h-5 text-slate-500 mt-0.5 shrink-0" />
                <span>{place.address || "123 Crave St, Westlands, Nairobi"}</span>
            </div>
            <div className="flex items-center justify-between gap-2 p-3 bg-slate-800/50 border border-slate-700 rounded-xl">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-700 p-2 rounded-full">
                        <Phone className="w-4 h-4 text-lime-400" />
                    </div>
                    <span className="text-white font-mono font-bold">{place.phone || "+254 712 345 678"}</span>
                </div>
                <a href={`tel:${(place.phone || "+254712345678").replace(/\s/g, '')}`} className="px-4 py-2 bg-lime-400 hover:bg-lime-300 text-slate-900 text-xs font-bold rounded-lg transition-colors shadow-lg shadow-lime-400/20 flex items-center gap-2">
                   <Phone className="w-3 h-3 fill-current" /> Call Now
                </a>
            </div>
        </div>

        {/* Primary Call to Actions */}
        <div className="flex gap-3 mb-8">
            <button 
              onClick={handleBookAction} 
              className={`flex-[2] font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-95 ${
                selectedTime 
                  ? 'bg-lime-400 text-slate-900 shadow-[0_0_20px_rgba(163,230,53,0.4)] scale-[1.02]' 
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}
            >
               <CalendarCheck className={`w-5 h-5 ${selectedTime ? 'text-slate-900' : 'text-slate-600'}`} />
               {isCatering ? 'Book' : selectedTime ? `Reserve for ${selectedTime}` : 'Select a Time to Book'}
            </button>
            <button onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} className="flex-1 bg-slate-800 text-white font-bold py-3.5 rounded-xl border border-slate-700 hover:border-lime-400/50 hover:bg-slate-750 transition-all flex items-center justify-center gap-2">
               <BookOpen className="w-5 h-5 text-lime-400" /> Menu
            </button>
            <button onClick={() => setShowShareTray(true)} className="px-4 bg-slate-800 text-white font-bold py-3.5 rounded-xl border border-slate-700 hover:border-lime-400/50 hover:bg-slate-750 transition-all flex items-center justify-center gap-2">
               <Share2 className="w-5 h-5" />
            </button>
        </div>

        {/* Info Row */}
        <div className="flex gap-4 mb-8 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700 shrink-0">
            <Clock className="w-4 h-4 text-lime-400" />
            <span className="text-slate-300 text-sm">Open until 11 PM</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700 shrink-0">
            <DollarSign className="w-4 h-4 text-lime-400" />
            <span className="text-slate-300 text-sm">KSh 1500-3000</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700 shrink-0">
            <MapPin className="w-4 h-4 text-lime-400" />
            <span className="text-slate-300 text-sm">0.8 mi</span>
          </div>
        </div>

        {/* Refined Reserve a Table Widget */}
        {!isCatering && (
          <div className="mb-8 bg-slate-800/40 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-sm">
             <div className="flex items-center justify-between mb-6">
                <div>
                   <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5 text-lime-400" />
                      Check Availability
                   </h3>
                   <p className="text-slate-500 text-xs mt-0.5 font-medium">Plan your visit at {place.title}</p>
                </div>
                <div className="flex items-center bg-slate-900/80 rounded-xl p-1.5 border border-slate-700">
                    <Users className="w-4 h-4 text-lime-400 ml-2 mr-1" />
                    <select 
                      value={partySize} 
                      onChange={(e) => setPartySize(Number(e.target.value))} 
                      className="bg-transparent text-white text-xs font-black focus:outline-none p-1 pr-4 cursor-pointer"
                    >
                       {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Guests</option>)}
                    </select>
                </div>
             </div>

             {/* Date Picker (Horizontal) */}
             <div className="flex gap-3 overflow-x-auto no-scrollbar pb-6">
                {Array.from({length: 10}).map((_, i) => {
                  const d = new Date(); d.setDate(d.getDate() + i);
                  const dateStr = d.toISOString().split('T')[0];
                  const isSelected = selectedDate === dateStr;
                  return (
                     <button 
                       key={i} 
                       onClick={() => setSelectedDate(dateStr)} 
                       className={`flex flex-col items-center justify-center min-w-[70px] py-3 px-2 rounded-2xl transition-all border-2 ${
                         isSelected 
                           ? 'bg-lime-400 text-slate-950 border-lime-400 shadow-[0_0_20px_rgba(163,230,53,0.3)]' 
                           : 'bg-slate-900/50 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'
                       }`}
                     >
                        <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${isSelected ? 'text-slate-800/70' : 'text-slate-600'}`}>
                          {d.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span className="text-xl font-black">{d.getDate()}</span>
                     </button>
                  );
                })}
             </div>
             
             {/* Time Slots Refined Grid */}
             <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Available Times</h4>
                   {selectedTime && (
                      <button 
                        onClick={() => setSelectedTime(null)}
                        className="text-[10px] font-bold text-lime-400 hover:underline"
                      >
                         Clear
                      </button>
                   )}
                </div>

                {loadingAvailability ? (
                   <div className="flex flex-col items-center justify-center py-10 gap-3">
                      <Loader2 className="w-8 h-8 text-lime-400 animate-spin" />
                      <span className="text-slate-500 text-xs font-bold animate-pulse">Syncing with calendar...</span>
                   </div>
                ) : (
                   <>
                     {availableSlots.length > 0 ? (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                           {availableSlots.map((slot) => {
                             const isSelected = selectedTime === slot;
                             return (
                               <button 
                                 key={slot} 
                                 onClick={() => setSelectedTime(isSelected ? null : slot)} 
                                 className={`relative py-3 rounded-xl text-xs font-black transition-all border-2 flex items-center justify-center overflow-hidden group ${
                                   isSelected 
                                     ? 'bg-white text-slate-950 border-white shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-105 z-10' 
                                     : 'bg-slate-900/80 text-white border-slate-700 hover:border-lime-400 hover:text-lime-400'
                                 }`}
                               >
                                 {isSelected && (
                                    <div className="absolute top-0 right-0 p-0.5">
                                       <Check className="w-2.5 h-2.5 text-slate-900 stroke-[4px]" />
                                    </div>
                                 )}
                                 {slot}
                               </button>
                             );
                           })}
                        </div>
                     ) : (
                        <div className="text-center py-8 bg-slate-900/30 rounded-2xl border border-dashed border-slate-700">
                           <Info className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                           <p className="text-slate-400 text-sm font-bold">No slots found for this date.</p>
                        </div>
                     )}
                   </>
                )}
             </div>

             {/* Booking Summary Mini-info */}
             {selectedTime && (
                <div className="mt-6 p-4 bg-lime-400/10 border border-lime-400/20 rounded-2xl flex items-center justify-between animate-fade-in-up">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-lime-400 text-slate-950 rounded-xl flex items-center justify-center">
                         <Clock className="w-5 h-5" />
                      </div>
                      <div>
                         <p className="text-white text-xs font-bold">Selected Slot</p>
                         <p className="text-lime-400 text-lg font-black">{selectedTime}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Party of</p>
                      <p className="text-white text-lg font-black">{partySize} People</p>
                   </div>
                </div>
             )}
          </div>
        )}

        {/* Offers Section */}
        {offers.length > 0 && (
          <div className="mb-8">
            <h3 className="text-2xl font-black text-white flex items-center gap-2 mb-4">
               <Ticket className="w-6 h-6 text-purple-400" /> 
               Exclusive Deals
            </h3>
            <div className="grid gap-4">
              {offers.map(offer => {
                const isHappyHour = offer.title.toLowerCase().includes("happy hour");
                const isNewCustomer = offer.type === 'NEW_CUSTOMER';
                
                return (
                  <div 
                    key={offer.id} 
                    className={`relative p-5 rounded-2xl border-2 border-dashed flex items-center justify-between group ${
                      isHappyHour 
                         ? 'bg-amber-500/10 border-amber-500/40 hover:border-amber-400'
                         : isNewCustomer 
                            ? 'bg-purple-500/10 border-purple-500/40 hover:border-purple-400' 
                            : 'bg-lime-400/10 border-lime-400/40 hover:border-lime-400'
                    }`}
                  >
                     <div className="absolute inset-0 rounded-[14px] overflow-hidden pointer-events-none">
                        <div className={`absolute -right-6 -bottom-6 w-24 h-24 rounded-full opacity-20 blur-xl ${
                            isHappyHour ? 'bg-amber-500' : isNewCustomer ? 'bg-purple-500' : 'bg-lime-400'
                        }`} />
                     </div>

                     <div className="relative z-10 flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-1">
                           {isNewCustomer && (
                             <span className="text-[10px] font-bold bg-purple-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">New!</span>
                           )}
                           {isHappyHour && (
                             <span className="text-[10px] font-bold bg-amber-500 text-slate-900 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1"><Clock className="w-3 h-3"/> Limited Time</span>
                           )}
                           <h4 className="font-bold text-white text-lg leading-tight flex items-center gap-2">
                             {offer.title}
                             <div className="group/info relative">
                                <Info className="w-4 h-4 text-slate-400 hover:text-white cursor-help transition-colors" />
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-4 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl opacity-0 group-hover/info:opacity-100 transition-all duration-200 pointer-events-none z-[60] translate-y-2 group-hover/info:translate-y-0 text-left">
                                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
                                       <Info className="w-3 h-3 text-lime-400" />
                                       <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Offer Details</span>
                                    </div>
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        Valid until <span className="text-white font-bold">{new Date(offer.expiryDate).toLocaleDateString()}</span>.
                                        {offer.type === 'NEW_CUSTOMER' && " One-time use for new accounts only."}
                                        {offer.type === 'BOGO' && " Lower priced item is free."}
                                        <br/>
                                        <span className="text-[10px] text-slate-500 mt-1 block italic">Terms and conditions apply.</span>
                                    </p>
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900/95" />
                                </div>
                             </div>
                           </h4>
                        </div>
                        <p className="text-slate-300 text-sm">{offer.description}</p>
                     </div>

                     {offer.code && (
                       <button 
                         onClick={() => copyCode(offer.code!)}
                         className="relative z-10 bg-slate-800 hover:bg-white hover:text-slate-900 border border-slate-700 text-slate-300 px-4 py-2 rounded-xl font-mono font-bold text-sm transition-all flex items-center gap-2"
                       >
                         <Copy className="w-4 h-4" />
                         {offer.code}
                       </button>
                     )}
                     
                     {!offer.code && (
                        <div className="relative z-10 bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-xs font-bold">
                          Automatic
                        </div>
                     )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Categorized Menu Section */}
        <div className="mb-8 scroll-mt-24" ref={menuRef}>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
             <h3 className="text-2xl font-black text-white flex items-center gap-2">
               <Utensils className="w-6 h-6 text-lime-400" /> 
               Menu
             </h3>
             <div className="flex gap-2">
                <button 
                  onClick={() => setExpandedCategories(Object.keys(FULL_MENU_DATA))}
                  className="px-3 py-1.5 bg-slate-800 text-slate-400 text-xs font-bold rounded-lg hover:text-white hover:bg-slate-700 flex items-center gap-1 transition-colors"
                >
                   <ChevronsDown className="w-3 h-3" /> Expand All
                </button>
                <button 
                  onClick={() => setExpandedCategories([])}
                  className="px-3 py-1.5 bg-slate-800 text-slate-400 text-xs font-bold rounded-lg hover:text-white hover:bg-slate-700 flex items-center gap-1 transition-colors"
                >
                   <ChevronsUp className="w-3 h-3" /> Collapse
                </button>
             </div>
          </div>

          <div className="space-y-3">
             {Object.entries(FULL_MENU_DATA).map(([category, items]) => {
                const isExpanded = expandedCategories.includes(category);
                return (
                   <div key={category} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden transition-all hover:border-lime-400/30">
                      <button 
                        onClick={() => toggleCategory(category)}
                        className="w-full flex items-center justify-between p-5 hover:bg-slate-700/50 transition-colors group"
                      >
                         <h4 className={`font-bold text-lg flex items-center gap-2 ${category === "Chef's Specials" ? 'text-lime-400' : 'text-white'}`}>
                            {category}
                            {category === "Chef's Specials" && <Sparkles className="w-4 h-4 text-lime-400 fill-lime-400 animate-pulse" />}
                         </h4>
                         <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                            <ChevronDown className="w-5 h-5 text-slate-500 group-hover:text-white" />
                         </div>
                      </button>
                      
                      <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                         <div className="overflow-hidden">
                            <div className="px-5 pb-5 bg-slate-900/30 pt-2 border-t border-slate-700/50">
                                {items.map((item, idx) => (
                                   <div key={idx} className="flex flex-col sm:flex-row sm:items-start justify-between py-4 border-t border-slate-700/50 first:border-0 group gap-4">
                                      <div className="flex-1">
                                         <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <div className="text-slate-200 font-bold text-base">{item.name}</div>
                                            {item.tags?.map(tag => (
                                               <span key={tag} className={`text-[10px] px-2 py-0.5 rounded-full border font-bold flex items-center gap-1 ${getTagColor(tag)}`}>
                                                  {getTagIcon(tag)} {tag}
                                               </span>
                                            ))}
                                         </div>
                                         <div className="text-slate-400 text-sm leading-snug">{item.description}</div>
                                      </div>
                                      
                                      <div className="flex items-center justify-between sm:justify-end gap-4 sm:min-w-[120px]">
                                         <div className="text-lime-400 font-bold text-base whitespace-nowrap">{item.price}</div>
                                         {category === "Chef's Specials" && (
                                            <button 
                                              onClick={() => openVisualizer(item)}
                                              className="flex items-center gap-1 text-[10px] font-bold bg-slate-700/50 text-slate-300 px-3 py-1.5 rounded-full hover:bg-lime-400 hover:text-slate-900 transition-all border border-slate-600 hover:border-lime-400 group/vis"
                                              title="Generate AI Image"
                                            >
                                                <Sparkles className="w-3 h-3 group-hover/vis:text-slate-900 text-lime-400" /> Generate Visual
                                            </button>
                                         )}
                                      </div>
                                   </div>
                                ))}
                            </div>
                         </div>
                      </div>
                   </div>
                );
             })}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Reviews</h3>
          
          {loadingReviews ? (
             <div className="text-slate-500 text-sm">Loading reviews...</div>
          ) : (
            <div className="space-y-6">
              {reviews.map(review => (
                <div key={review.id} className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                         <span className="text-white font-bold">{review.userName}</span>
                         {review.bookingId && (
                           <div className="flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20 font-medium">
                             <CheckCircle2 className="w-3 h-3" /> Verified Visit
                           </div>
                         )}
                      </div>
                      <span className="text-slate-500 text-xs">{review.date}</span>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center bg-slate-900 px-2 py-1 rounded-lg">
                        <span className="text-yellow-400 font-bold text-sm mr-1">{review.ratingOverall}</span>
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      </div>
                      <button 
                        onClick={() => {if(confirm("Report this review?")) db.reportReview(review.id)}}
                        className="text-[10px] text-slate-600 hover:text-red-400 flex items-center gap-1"
                      >
                         <Flag className="w-3 h-3" /> Report
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-4">
                    <div className="bg-slate-900/50 p-2 rounded-lg text-center">
                       <Utensils className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Food</div>
                       <div className="text-xs font-bold text-white">{review.ratingFood}</div>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded-lg text-center">
                       <Smile className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Service</div>
                       <div className="text-xs font-bold text-white">{review.ratingService}</div>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded-lg text-center">
                       <Armchair className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Vibe</div>
                       <div className="text-xs font-bold text-white">{review.ratingAmbiance}</div>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded-lg text-center">
                       <Wallet className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                       <div className="text-[10px] text-slate-500 uppercase font-bold">Value</div>
                       <div className="text-xs font-bold text-white">{review.ratingValue}</div>
                    </div>
                  </div>

                  {review.text && <p className="text-slate-300 text-sm leading-relaxed mb-4">"{review.text}"</p>}

                  {/* Review Photos */}
                  {review.photos && review.photos.length > 0 && (
                    <div className="flex gap-2 mb-4 overflow-x-auto pb-2 no-scrollbar">
                      {review.photos.map((photo, idx) => (
                        <div key={idx} className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden border border-slate-700 group cursor-pointer">
                          <img src={photo} alt={`Review photo ${idx+1}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                        </div>
                      ))}
                    </div>
                  )}

                  {review.response && (
                    <div className="mt-4 ml-2 pl-4 border-l-2 border-slate-700 relative">
                       <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-slate-700" />
                       <div className="bg-slate-700/30 p-3 rounded-r-xl rounded-bl-xl border border-slate-700/50">
                          <div className="flex items-center gap-2 mb-1">
                             <div className="bg-lime-400 text-slate-900 p-0.5 rounded-full">
                               <CheckCircle2 className="w-3 h-3" />
                             </div>
                             <span className="text-xs font-bold text-white">Response from {place.title}</span>
                             <span className="text-[10px] text-slate-500">• {review.response.date}</span>
                          </div>
                          <p className="text-slate-300 text-sm">{review.response.text}</p>
                       </div>
                    </div>
                  )}
                </div>
              ))}
              
              <button 
                onClick={() => setShowReviewModal(true)}
                className="w-full py-3 text-slate-400 text-sm font-medium hover:text-white border border-slate-700 rounded-xl hover:bg-slate-800 transition-colors"
              >
                Write a Review
              </button>
            </div>
          )}
        </div>
      </div>

      {showReviewModal && (
        <ReviewModal 
          restaurantId={place.id}
          restaurantName={place.title}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            setShowReviewModal(false);
            loadData();
          }}
        />
      )}

      {/* SHARE TRAY MODAL */}
      {showShareTray && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center pointer-events-none">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto" onClick={() => setShowShareTray(false)} />
           <div className="relative w-full max-w-md bg-slate-900 border-t border-slate-700 rounded-t-[2.5rem] p-8 pointer-events-auto animate-fade-in-up flex flex-col items-center shadow-2xl">
              <div className="w-12 h-1.5 bg-slate-800 rounded-full mb-8" />
              <h3 className="text-xl font-black text-white mb-8 tracking-tight">Share this Vibe</h3>
              
              <div className="grid grid-cols-3 gap-6 w-full mb-10">
                 {/* WhatsApp */}
                 <button onClick={() => handleShareTo('whatsapp')} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 bg-[#25D366]/10 text-[#25D366] rounded-2xl flex items-center justify-center border border-[#25D366]/20 group-active:scale-90 transition-transform">
                       <MessageCircle className="w-7 h-7 fill-current" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">WhatsApp</span>
                 </button>

                 {/* X (Twitter) */}
                 <button onClick={() => handleShareTo('x')} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 bg-white/10 text-white rounded-2xl flex items-center justify-center border border-white/20 group-active:scale-90 transition-transform">
                       <Twitter className="w-6 h-6 fill-current" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">X / Twitter</span>
                 </button>

                 {/* SMS */}
                 <button onClick={() => handleShareTo('sms')} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center border border-blue-500/20 group-active:scale-90 transition-transform">
                       <MessageSquare className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">Message</span>
                 </button>

                 {/* Facebook */}
                 <button onClick={() => handleShareTo('facebook')} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 bg-[#1877F2]/10 text-[#1877F2] rounded-2xl flex items-center justify-center border border-[#1877F2]/20 group-active:scale-90 transition-transform">
                       <Facebook className="w-7 h-7 fill-current" />
                    </div>
                    <span className="text-xs font-bold text-slate-400">Facebook</span>
                 </button>

                 {/* Instagram */}
                 <button onClick={() => handleShareTo('instagram')} className="flex flex-col items-center gap-2 group">
                    <div className="w-14 h-14 bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600 p-[1px] rounded-2xl group-active:scale-90 transition-transform">
                       <div className="w-full h-full bg-slate-900 rounded-[15px] flex items-center justify-center">
                          <Instagram className="w-6 h-6 text-white" />
                       </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400">Instagram</span>
                 </button>

                 {/* Copy Link */}
                 <button onClick={() => handleShareTo('copy')} className="flex flex-col items-center gap-2 group">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all group-active:scale-90 ${copyFeedback ? 'bg-lime-400 border-lime-400 text-slate-900' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                       {copyFeedback ? <CheckCircle2 className="w-7 h-7" /> : <Copy className="w-6 h-6" />}
                    </div>
                    <span className="text-xs font-bold text-slate-400">{copyFeedback ? 'Copied!' : 'Copy Link'}</span>
                 </button>
              </div>

              <button 
                onClick={() => setShowShareTray(false)}
                className="w-full py-4 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-700 transition-colors"
              >
                 Cancel
              </button>
           </div>
        </div>
      )}

      {/* Dish Visualizer Modal */}
      {visualizingItem && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in-up">
           <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-6 relative shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-lime-400" /> Visualize Dish
                </h3>
                <button 
                  onClick={() => setVisualizingItem(null)}
                  className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4">
                 <p className="text-slate-300 font-bold text-lg mb-1">{visualizingItem.name}</p>
                 <p className="text-slate-500 text-sm">{visualizingItem.description}</p>
              </div>

              <div className="mb-6">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Prompt</label>
                 <textarea 
                   value={vizPrompt}
                   onChange={(e) => setVizPrompt(e.target.value)}
                   className="w-full h-24 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-lime-400 resize-none"
                 />
              </div>

              <div className="flex-1 bg-black/40 rounded-xl border border-slate-800 flex items-center justify-center min-h-[250px] mb-6 relative group overflow-hidden">
                 {isGenerating ? (
                    <div className="flex flex-col items-center gap-3">
                       <Loader2 className="w-8 h-8 text-lime-400 animate-spin" />
                       <span className="text-slate-400 text-sm animate-pulse">Dreaming up your dish...</span>
                    </div>
                 ) : generatedImage ? (
                    <>
                       <img src={generatedImage} alt={visualizingItem.name} className="w-full h-full object-contain" />
                       <a 
                         href={generatedImage} 
                         download={`${visualizingItem.name.replace(/\s+/g, '-').toLowerCase()}.png`}
                         className="absolute bottom-4 right-4 p-2 bg-white text-slate-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                       >
                         <Download className="w-4 h-4" />
                       </a>
                    </>
                 ) : (
                    <div className="text-slate-600 text-sm">Image will appear here</div>
                 )}
              </div>

              <button 
                onClick={generateVisual}
                disabled={isGenerating || !vizPrompt}
                className="w-full py-4 bg-lime-400 text-slate-900 font-bold rounded-xl hover:bg-lime-300 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                 {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Generate Visual'}
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDetail;
