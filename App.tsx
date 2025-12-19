
import React, { useState, useEffect } from 'react';
import Hero from './components/Hero';
import ResultsView from './components/ResultsView';
import Portal from './components/Portal';
import RestaurantDetail from './components/RestaurantDetail';
import BookingFlow from './components/BookingFlow';
import UserProfile from './components/UserProfile';
import FeedbackModal from './components/FeedbackModal';
import RecentlyViewed from './components/RecentlyViewed';
import LiveAssistant from './components/LiveAssistant';
import AuthModal from './components/AuthModal';
import NotificationBar, { NotificationItem, NotificationType } from './components/NotificationBar';
import WishlistModal from './components/WishlistModal';
import MessagesModal from './components/MessagesModal';
import AdSpace from './components/AdSpace';
import { TermsView, PrivacyView, ApiDocsView } from './components/StaticPages';
import { AppState, Coordinates, SearchResult, PlaceSource, User } from './types';
import { searchPlaces } from './services/geminiService';
import { Loader2, UserCircle2, MessageSquarePlus, Mic, LogIn, Map as MapIcon, Heart, MessageCircle, Home, Compass } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [results, setResults] = useState<SearchResult | null>(null);
  const [location, setLocation] = useState<Coordinates | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [initialViewMode, setInitialViewMode] = useState<'LIST' | 'MAP'>('LIST');
  
  // Notification State
  const [notification, setNotification] = useState<NotificationItem | null>(null);

  // Navigation State
  const [isPortalMode, setIsPortalMode] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSource | null>(null);
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const [bookingDefaults, setBookingDefaults] = useState<{date?: string, time?: string, guests?: number}>({});

  const [showUserProfile, setShowUserProfile] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showLiveAssistant, setShowLiveAssistant] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [legalPage, setLegalPage] = useState<'TERMS' | 'PRIVACY' | 'API' | null>(null);
  
  // Recently Viewed State
  const [recentPlaces, setRecentPlaces] = useState<PlaceSource[]>([]);
  const [isScrolled, setIsScrolled] = useState(false);

  const showNotification = (message: string, type: NotificationType = 'info', duration = 5000) => {
    setNotification({
      id: Date.now().toString(),
      message,
      type,
      duration
    });
  };

  // Request location on mount & Load Recents
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("Geolocation denied or failed", error);
        }
      );
    }

    // Load recent places
    try {
      const stored = localStorage.getItem('crave_recent_places');
      if (stored) {
        setRecentPlaces(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load recents", e);
    }

    // Welcome Notification
    setTimeout(() => {
      showNotification("✨ Welcome to Crave! Use code 'NEWFOODIE' for 20% off.", 'promo', 8000);
    }, 2000);

    // Scroll listener for nav styling
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const addToRecents = (place: PlaceSource) => {
    // Filter by title to avoid duplicates since IDs might be unstable in mock
    const updated = [place, ...recentPlaces.filter(p => p.title !== place.title)].slice(0, 3);
    setRecentPlaces(updated);
    localStorage.setItem('crave_recent_places', JSON.stringify(updated));
  };

  const handleSelectPlace = (place: PlaceSource) => {
    setSelectedPlace(place);
    addToRecents(place);
  };

  const handleSearch = async (query: string, viewMode: 'LIST' | 'MAP' = 'LIST') => {
    setState(AppState.SEARCHING);
    setErrorMsg('');
    setLegalPage(null);
    setInitialViewMode(viewMode);
    try {
      const data = await searchPlaces(query, location);
      setResults(data);
      setState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      setErrorMsg("Our AI food critic is having a moment. Try again shortly.");
      setState(AppState.ERROR);
      showNotification("Search failed. Please check your connection.", 'error');
    }
  };

  const handleReset = () => {
    setResults(null);
    setState(AppState.IDLE);
    setSelectedPlace(null);
    setShowBookingFlow(false);
    setShowUserProfile(false);
    setLegalPage(null);
    setErrorMsg('');
  };

  const handleProfileClick = () => {
    if (currentUser) {
      setShowUserProfile(true);
    } else {
      setShowAuthModal(true);
    }
  };

  const handleBookClick = (date?: string, time?: string, guests?: number) => {
    setBookingDefaults({ date, time, guests });
    if (currentUser) {
      setShowBookingFlow(true);
    } else {
      setShowAuthModal(true);
    }
  };

  // Full Screen Overlays
  if (isPortalMode) return <Portal onBackToApp={() => setIsPortalMode(false)} />;
  if (legalPage === 'TERMS') return <TermsView onBack={() => setLegalPage(null)} />;
  if (legalPage === 'PRIVACY') return <PrivacyView onBack={() => setLegalPage(null)} />;
  if (legalPage === 'API') return <ApiDocsView onBack={() => setLegalPage(null)} />;

  // User Profile
  if (showUserProfile && currentUser) {
    return (
      <UserProfile 
        user={currentUser}
        onBack={() => setShowUserProfile(false)} 
        onLogout={() => {
          setCurrentUser(null);
          setShowUserProfile(false);
          showNotification("You have been logged out.", 'info');
        }}
      />
    );
  }

  // Restaurant Detail
  if (selectedPlace) {
    return (
      <div className="relative min-h-screen bg-slate-950 pb-safe font-sans text-slate-200 pt-safe">
        <RestaurantDetail 
          place={selectedPlace} 
          onBack={() => setSelectedPlace(null)} 
          onBook={handleBookClick} 
        />
        {showBookingFlow && currentUser && (
          <BookingFlow 
            restaurant={selectedPlace} 
            user={currentUser}
            onClose={() => setShowBookingFlow(false)} 
            onSuccess={() => {
              setShowBookingFlow(false);
              setSelectedPlace(null);
              showNotification("Booking confirmed! Check your profile for details.", 'success', 6000);
            }}
            initialDate={bookingDefaults.date}
            initialTime={bookingDefaults.time}
            initialGuests={bookingDefaults.guests}
          />
        )}
        {showAuthModal && (
          <AuthModal 
            onClose={() => setShowAuthModal(false)}
            onLoginSuccess={(user) => {
               setCurrentUser(user);
               showNotification(`Welcome back, ${user.name}!`, 'success');
               if (selectedPlace) setShowBookingFlow(true);
            }}
            onSwitchToPartner={() => {
              setShowAuthModal(false);
              setIsPortalMode(true);
            }}
          />
        )}
        <NotificationBar notification={notification} onClose={() => setNotification(null)} />
      </div>
    );
  }

  // Main App Shell
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-lime-400 selection:text-slate-950 overflow-x-hidden flex flex-col font-sans relative pt-safe">
      
      {/* Global Aesthetic Background - Persistent */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"></div>
          {/* Animated Gradients */}
          <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-purple-500/10 rounded-full blur-[100px] animate-pulse" style={{animationDuration: '8s'}} />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-lime-400/5 rounded-full blur-[120px]" />
      </div>

      {/* Navbar - Refined Glassmorphism with Safe Area Handling */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${isScrolled || state !== AppState.IDLE ? 'py-2 pt-safe-top' : 'py-4 sm:py-6 pt-safe-top'}`}>
        {/* Navbar Backdrop */}
        <div className={`absolute inset-0 transition-all duration-500 ${isScrolled || state !== AppState.IDLE ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5 shadow-2xl' : 'bg-transparent'}`} />
        
        <div className="relative max-w-7xl mx-auto px-6 flex justify-between items-center h-14">
            {/* Logo */}
            <div 
              className="text-2xl sm:text-3xl font-black tracking-tighter text-white cursor-pointer flex items-center gap-1 group select-none transition-transform active:scale-95" 
              onClick={handleReset}
            >
              Crave<span className="text-lime-400 inline-block group-hover:rotate-12 transition-transform">.</span>
            </div>
            
            {/* Desktop Nav Items - Glass Pill */}
            <div className="hidden sm:flex items-center gap-1 bg-white/5 p-1.5 rounded-full border border-white/5 backdrop-blur-md shadow-inner">
               <button 
                  onClick={() => setIsPortalMode(true)} 
                  className="px-4 py-2 rounded-full text-xs font-bold text-slate-400 hover:text-white hover:bg-white/10 transition-all"
               >
                 Partner Portal
               </button>
               
               <div className="w-px h-4 bg-white/10 mx-1" />

               <button 
                  onClick={() => setShowMessages(true)} 
                  className="p-2.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-all relative group"
                  title="Messages"
               >
                  <MessageCircle className="w-4 h-4" />
                  <span className="absolute top-2 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse border border-slate-900" />
               </button>

               <button 
                  onClick={() => setShowWishlist(true)} 
                  className="p-2.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-all"
                  title="Wishlist"
               >
                  <Heart className="w-4 h-4" />
               </button>

               <button 
                  onClick={handleProfileClick} 
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ml-1 ${currentUser ? 'bg-lime-400 text-slate-900 shadow-[0_0_15px_rgba(163,230,53,0.4)]' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'}`}
               >
                  {currentUser ? <UserCircle2 className="w-5 h-5" /> : <LogIn className="w-4 h-4" />}
                  <span className="text-xs font-bold">{currentUser ? 'Profile' : 'Sign In'}</span>
               </button>
            </div>

            {/* Mobile Header (Just Messages) */}
            <div className="sm:hidden flex items-center">
               <button 
                  onClick={() => setShowMessages(true)} 
                  className="p-3 bg-slate-800/50 rounded-full text-slate-300 hover:text-white backdrop-blur-md relative"
               >
                  <MessageCircle className="w-5 h-5" />
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-slate-900 animate-pulse" />
               </button>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 flex-grow flex flex-col w-full max-w-7xl mx-auto">
        
        {state === AppState.IDLE && (
          <div className="flex-grow flex flex-col items-center justify-center w-full">
            <Hero onSearch={handleSearch} isSearching={false} />
            <RecentlyViewed places={recentPlaces} onSelect={handleSelectPlace} />
            <AdSpace />
          </div>
        )}

        {state === AppState.SEARCHING && (
          <div className="flex-grow flex flex-col items-center justify-center space-y-8 animate-pulse pt-20">
            <div className="relative w-24 h-24">
               {/* Glowing Orb Loader */}
               <div className="absolute inset-0 bg-lime-400 rounded-full blur-xl opacity-20 animate-ping" />
               <div className="absolute inset-2 bg-lime-400/10 rounded-full border border-lime-400/50 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-lime-400 animate-spin" />
               </div>
            </div>
            <div className="text-center space-y-2">
               <h3 className="text-2xl font-black text-white tracking-tight">Curating your vibe...</h3>
               <p className="text-slate-400 font-medium">Checking the latest spots in town</p>
            </div>
          </div>
        )}

        {state === AppState.ERROR && (
           <div className="flex-grow flex flex-col items-center justify-center p-4 text-center pt-20">
             <div className="bg-slate-900/50 border border-red-500/20 p-8 rounded-[2rem] max-w-md backdrop-blur-md shadow-2xl">
               <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🫠</span>
               </div>
               <h3 className="text-white font-bold text-2xl mb-2">Vibe Check Failed</h3>
               <p className="text-slate-400 mb-8 leading-relaxed text-sm">{errorMsg}</p>
               <button 
                 onClick={handleReset}
                 className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all hover:scale-105 active:scale-95 border border-slate-700"
               >
                 Try Again
               </button>
             </div>
           </div>
        )}

        {state === AppState.RESULTS && results && (
          <div className="pt-20 h-full">
             <ResultsView 
               data={results} 
               onReset={handleReset} 
               onSelectPlace={handleSelectPlace} 
               initialViewMode={initialViewMode}
               userLocation={location}
             />
          </div>
        )}

      </main>

      {/* Desktop Floating Action Buttons - Styled with Gradients */}
      <div className="hidden sm:flex fixed bottom-8 right-8 z-40 flex-col gap-4">
        <button 
          onClick={() => handleSearch("Top rated restaurants near me", 'MAP')}
          className="group relative p-[1px] rounded-full bg-gradient-to-br from-white/10 to-white/5 hover:from-lime-400 hover:to-emerald-400 transition-all shadow-xl hover:shadow-lime-400/20 active:scale-95"
          title="Explore Map"
        >
          <div className="bg-slate-900/90 backdrop-blur-md rounded-full p-4 group-hover:bg-slate-900 transition-colors">
             <MapIcon className="w-6 h-6 text-white group-hover:text-lime-400" />
          </div>
        </button>

        <button 
          onClick={() => setShowLiveAssistant(!showLiveAssistant)}
          className="relative p-4 bg-lime-400 hover:bg-lime-300 rounded-full text-slate-950 shadow-[0_0_25px_rgba(163,230,53,0.4)] hover:shadow-[0_0_40px_rgba(163,230,53,0.6)] transition-all hover:scale-110 active:scale-95 group"
          title="Voice Assistant"
        >
          <div className="absolute inset-0 border-2 border-white/30 rounded-full animate-ping opacity-30" />
          <Mic className="w-6 h-6 fill-current" />
        </button>

        <button 
          onClick={() => setShowFeedback(true)}
          className="group relative p-[1px] rounded-full bg-gradient-to-br from-white/10 to-white/5 hover:from-purple-400 hover:to-pink-400 transition-all shadow-xl hover:shadow-purple-400/20 active:scale-95"
          title="Feedback"
        >
          <div className="bg-slate-900/90 backdrop-blur-md rounded-full p-4 group-hover:bg-slate-900 transition-colors">
            <MessageSquarePlus className="w-6 h-6 text-white group-hover:text-purple-400" />
          </div>
        </button>
      </div>

      {/* Mobile Bottom Floating Nav - Dynamic Island Style */}
      <div className="sm:hidden fixed bottom-6 left-6 right-6 h-[72px] bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-full z-50 flex justify-between items-center px-6 shadow-2xl mb-safe-bottom">
        <button 
          onClick={handleReset} 
          className={`flex flex-col items-center gap-1 transition-all ${state === AppState.IDLE ? 'text-lime-400 scale-110' : 'text-slate-500 hover:text-white'}`}
        >
          <Home className={`w-6 h-6 ${state === AppState.IDLE ? 'fill-current' : ''}`} />
        </button>
        
        <button 
          onClick={() => handleSearch("Restaurants map view", 'MAP')} 
          className="flex flex-col items-center gap-1 text-slate-500 hover:text-white transition-all"
        >
          <Compass className="w-6 h-6" />
        </button>
        
        {/* Center Voice Button */}
        <div className="relative -top-8">
          <button 
            onClick={() => setShowLiveAssistant(true)}
            className="w-16 h-16 bg-lime-400 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(163,230,53,0.5)] text-slate-900 active:scale-95 transition-transform border-4 border-slate-950"
          >
            <Mic className="w-8 h-8 fill-current" />
          </button>
        </div>

        <button 
          onClick={() => setShowWishlist(true)} 
          className="flex flex-col items-center gap-1 text-slate-500 hover:text-rose-400 transition-all"
        >
          <Heart className="w-6 h-6" />
        </button>
        
        <button 
          onClick={handleProfileClick} 
          className={`flex flex-col items-center gap-1 transition-all ${currentUser ? 'text-lime-400' : 'text-slate-500 hover:text-white'}`}
        >
          <UserCircle2 className="w-6 h-6" />
        </button>
      </div>

      {/* Modals & Overlays */}
      {showWishlist && <WishlistModal onClose={() => setShowWishlist(false)} onSelectPlace={handleSelectPlace} />}
      {showMessages && <MessagesModal onClose={() => setShowMessages(false)} />}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
      {showLiveAssistant && <LiveAssistant onClose={() => setShowLiveAssistant(false)} />}
      {showAuthModal && (
        <AuthModal 
          onClose={() => setShowAuthModal(false)} 
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            showNotification(`Welcome back, ${user.name}!`, 'success');
          }}
          onSwitchToPartner={() => {
            setShowAuthModal(false);
            setIsPortalMode(true);
          }}
        />
      )}

      <NotificationBar notification={notification} onClose={() => setNotification(null)} />

      {/* Footer */}
      {state !== AppState.SEARCHING && state !== AppState.RESULTS && (
        <footer className="w-full py-8 text-center text-slate-600 text-xs font-medium border-t border-white/5 mt-auto bg-slate-950/50 relative z-10 mb-24 sm:mb-0 pb-safe-bottom">
          <div className="flex justify-center gap-6 mb-4">
            <button onClick={() => setLegalPage('TERMS')} className="hover:text-lime-400 transition-colors">Terms</button>
            <button onClick={() => setLegalPage('PRIVACY')} className="hover:text-lime-400 transition-colors">Privacy</button>
            <button onClick={() => setLegalPage('API')} className="hover:text-lime-400 transition-colors">Developers</button>
          </div>
          <p className="opacity-50">&copy; {new Date().getFullYear()} Crave App.</p>
        </footer>
      )}
    </div>
  );
};

export default App;
