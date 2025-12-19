
import React, { useState, useEffect, KeyboardEvent, useRef } from 'react';
import { Search, Sparkles, Utensils, ChefHat, Filter, Wifi, Car, Sun, GraduationCap, ArrowRight, Globe, Store, Music, Zap, Moon, Heart, AlertCircle, Check, ChevronDown, X } from 'lucide-react';

interface HeroProps {
  onSearch: (query: string, viewMode?: 'LIST' | 'MAP') => void;
  isSearching: boolean;
}

type Language = 'EN' | 'SW' | 'FR' | 'ES';

const TRANSLATIONS = {
  EN: {
    title: "Crave",
    findYour: "Discover your next",
    placeholder: "Search for ambiance, flavors...",
    nearMe: "NEAR ME",
    filters: "Filters",
    reset: "Reset",
    budget: "Budget",
    cuisine: "Cuisine",
    amenities: "Amenities",
    apply: "Show Results",
    bestOfWeek: "Weekly Vibes",
    viewAll: "See All"
  },
  SW: { title: "Crave", findYour: "Gundua", placeholder: "Tafuta ladha...", nearMe: "KARIBU", filters: "Vichungi", reset: "Weka Upya", budget: "Bajeti", cuisine: "Chakula", amenities: "Vipengele", apply: "Onyesha", bestOfWeek: "Vibe la Wiki", viewAll: "Ona Zote" },
  FR: { title: "Crave", findYour: "Découvrez", placeholder: "Rechercher...", nearMe: "PROCHE", filters: "Filtres", reset: "Rénit.", budget: "Budget", cuisine: "Cuisine", amenities: "Services", apply: "Voir", bestOfWeek: "Top Vibes", viewAll: "Voir Tout" },
  ES: { title: "Crave", findYour: "Descubre", placeholder: "Buscar...", nearMe: "CERCA", filters: "Filtros", reset: "Reiniciar", budget: "Presupuesto", cuisine: "Cocina", amenities: "Servicios", apply: "Ver", bestOfWeek: "Mejor Semana", viewAll: "Ver Todo" }
};

const SEARCH_TERMS_MAP = {
  EN: ["Experience", "Taste", "Moment", "Vibe", "Memory"],
  SW: ["Uzoefu", "Ladha", "Muda", "Vibe", "Kumbukumbu"],
  FR: ["Expérience", "Goût", "Moment", "Ambiance", "Souvenir"],
  ES: ["Experiencia", "Sabor", "Momento", "Ambiente", "Recuerdo"]
};

const LANGUAGES: {code: Language, label: string, flag: string}[] = [
  { code: 'EN', label: 'English', flag: '🇺🇸' },
  { code: 'SW', label: 'Kiswahili', flag: '🇰🇪' },
  { code: 'FR', label: 'Français', flag: '🇫🇷' },
  { code: 'ES', label: 'Español', flag: '🇪🇸' },
];

const BEST_OF_WEEK = [
  { id: 'bw1', title: 'The Gnostic', vibe: '#Speakeasy', rating: 4.9, img: 'https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=1000' }, 
  { id: 'bw2', title: 'Bambino', vibe: '#ItalianDisco', rating: 4.8, img: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1000' },
  { id: 'bw3', title: 'Urban Burger', vibe: '#Gourmet', rating: 4.7, img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000' },
  { id: 'bw4', title: 'Mercado', vibe: '#MexicanFusion', rating: 4.8, img: 'https://images.unsplash.com/photo-1653565985838-51834cb2f584?q=80&w=1000' },
];

const Hero: React.FC<HeroProps> = ({ onSearch, isSearching }) => {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [language, setLanguage] = useState<Language>('EN');
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [activeTermIndex, setActiveTermIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [priceLevel, setPriceLevel] = useState<number>(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [activeDropdown, setActiveDropdown] = useState<'CUISINE' | 'AMENITIES' | 'VIBE' | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[language];
  const searchTerms = SEARCH_TERMS_MAP[language];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTermIndex((prev) => (prev + 1) % searchTerms.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [searchTerms.length]);

  const AMENITIES = [
    { id: 'wifi', label: 'Wifi', query: 'Cafes with fast Wifi', icon: <Wifi className="w-4 h-4"/> },
    { id: 'parking', label: 'Parking', query: 'Places with parking', icon: <Car className="w-4 h-4"/> },
    { id: 'outdoor', label: 'Outdoor', query: 'Rooftops and gardens', icon: <Sun className="w-4 h-4"/> },
    { id: 'study', label: 'Study', query: 'Quiet study friendly spots', icon: <GraduationCap className="w-4 h-4"/> },
    { id: 'live_music', label: 'Live Music', query: 'Places with live music', icon: <Music className="w-4 h-4"/> },
    { id: 'charging', label: 'Charging', query: 'Spots with power outlets', icon: <Zap className="w-4 h-4"/> },
    { id: 'late', label: 'Late Night', query: 'Late night food spots', icon: <Moon className="w-4 h-4"/> },
    { id: 'date', label: 'Date Night', query: 'Romantic restaurants', icon: <Heart className="w-4 h-4"/> },
  ];

  const executeSearch = (overrideText?: string, viewMode: 'LIST' | 'MAP' = 'LIST') => {
    const text = overrideText !== undefined ? overrideText : query;
    if (overrideText === undefined && !text.trim() && selectedCuisines.length === 0) {
      setValidationError("What are you craving?");
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }
    let parts = [text].filter(Boolean);
    if (selectedCuisines.length) parts.push(`cuisine: ${selectedCuisines.join(', ')}`);
    onSearch(parts.join(', '), viewMode);
  };

  return (
    <div className="relative w-full flex flex-col items-center pt-16 sm:pt-24 pb-20 px-0 z-10 min-h-screen overflow-x-hidden bg-slate-950 font-sans">
        
        {/* Ambient Background */}
        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-lime-400/5 rounded-full blur-[120px] mix-blend-screen animate-pulse" />
            <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-[150px] mix-blend-screen" />
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04]"></div>
        </div>

        {/* Brand Header */}
        <div className="text-center px-6 mb-10 animate-fade-in-up">
            <h1 className="text-6xl sm:text-[6rem] font-black tracking-tighter text-white drop-shadow-2xl">
                Crave<span className="text-lime-400">.</span>
            </h1>
            <p className="text-base sm:text-lg font-light tracking-wide text-slate-400 mt-2">
              {t.findYour} <span className="text-white font-medium italic">{searchTerms[activeTermIndex]}</span>
            </p>
        </div>

      {/* Search Bar */}
      <div className="w-full max-w-2xl px-6 relative z-30 animate-fade-in-up mb-12">
        <div className={`relative flex items-center rounded-full p-1.5 transition-all duration-500 bg-slate-900/60 border border-white/10 backdrop-blur-2xl ${isShaking ? 'animate-shake' : ''} ${isInputFocused ? 'ring-2 ring-lime-400/50 bg-slate-900' : ''}`}>
          <div className="pl-4 pr-2 text-slate-400">
             <Search className={`w-5 h-5 ${isInputFocused ? 'text-lime-400' : ''}`} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (validationError) setValidationError(null); }}
            onFocus={() => setIsInputFocused(true)}
            onBlur={() => setIsInputFocused(false)}
            onKeyDown={(e) => e.key === 'Enter' && executeSearch()}
            placeholder={t.placeholder}
            className="w-full bg-transparent border-none text-white text-base font-medium focus:ring-0 focus:outline-none py-3"
          />
          <button 
            onClick={() => executeSearch()} 
            className="bg-lime-400 hover:bg-lime-300 text-slate-950 w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all transform active:scale-90 shadow-lg shadow-lime-400/20"
          >
            <ArrowRight className="w-6 h-6" strokeWidth={3} />
          </button>
        </div>
        {validationError && (
          <div className="absolute top-full left-10 mt-2 text-red-400 text-xs font-bold animate-fade-in-up flex items-center gap-1.5 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-red-500/20">
            <AlertCircle className="w-3.5 h-3.5" /> {validationError}
          </div>
        )}
      </div>

      {/* Categories Grid - Snap Scrolling Optimized */}
      <div className="w-full mb-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="px-6 flex items-center justify-between mb-4">
             <h3 className="text-white font-bold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-lime-400" />
                {t.bestOfWeek}
             </h3>
             <button onClick={() => executeSearch("Trending")} className="text-xs font-bold text-lime-400 uppercase tracking-widest">{t.viewAll}</button>
          </div>
          
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-6 no-scrollbar pb-2">
             {BEST_OF_WEEK.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => executeSearch(item.title)}
                  className="min-w-[180px] snap-start relative h-44 rounded-3xl overflow-hidden group border border-slate-800 active:scale-95 transition-transform"
                >
                   <img src={item.img} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                   <div className="absolute bottom-0 left-0 p-4 text-left">
                      <h4 className="text-white font-black text-sm">{item.title}</h4>
                      <p className="text-lime-400 text-[10px] font-bold mt-0.5">{item.vibe}</p>
                   </div>
                </button>
             ))}
          </div>
      </div>

      {/* Main Pillars */}
      <div className="w-full px-6 mb-12 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 no-scrollbar">
              {[
                { title: "Restaurants", icon: <Utensils />, query: "Top rated restaurants", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=400" },
                { title: "Eateries", icon: <Store />, query: "Casual eateries", img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=400" },
                { title: "Catering", icon: <ChefHat />, query: "Catering services", img: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=400" }
              ].map((pillar, idx) => (
                <button 
                  key={idx}
                  onClick={() => executeSearch(pillar.query)}
                  className="min-w-[85%] sm:min-w-0 flex-1 snap-center relative h-72 rounded-[2.5rem] overflow-hidden group border border-slate-700 shadow-2xl active:scale-95 transition-transform"
                >
                   <img src={pillar.img} className="absolute inset-0 w-full h-full object-cover opacity-60" alt={pillar.title} />
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                   <div className="absolute bottom-0 left-0 p-8 text-left">
                      <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-lime-400 mb-4 border border-white/10">
                         {React.cloneElement(pillar.icon as React.ReactElement, { className: "w-6 h-6" })}
                      </div>
                      <h3 className="text-white font-black text-2xl mb-1">{pillar.title}</h3>
                      <p className="text-slate-400 text-sm font-medium">Explore the best in town</p>
                   </div>
                </button>
              ))}
          </div>
      </div>

      {/* Quick Amenities Tags */}
      <div className="w-full px-6 mb-24 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex flex-wrap justify-center gap-2.5">
             {AMENITIES.map((a) => (
                <button
                  key={a.id}
                  onClick={() => executeSearch(a.query)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black bg-slate-800/40 text-slate-400 border border-slate-700/50 hover:bg-slate-800 hover:text-white hover:border-lime-400 backdrop-blur-md transition-all active:scale-90"
                >
                   {a.icon} {a.label.toUpperCase()}
                </button>
             ))}
          </div>
      </div>
    </div>
  );
};

export default Hero;
