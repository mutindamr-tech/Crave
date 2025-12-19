
import React from 'react';
import { MapPin, Navigation, Star, Clock, Ticket, Armchair, Mountain, Heart, Users, Utensils, Moon, Martini, Sparkles, TrendingUp, Globe, ChefHat, Truck, Music, Flame, Leaf } from 'lucide-react';
import { PlaceSource } from '../types';

interface PlaceCardProps {
  place: PlaceSource;
  index: number;
  onPress: (place: PlaceSource) => void;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, index, onPress }) => {
  const imageUrl = `https://loremflickr.com/800/1000/restaurant,food,interior,dining?lock=${index + 10}`;

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'Open': return 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
      case 'Wait': return 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]';
      case 'Full': return 'bg-red-500';
      case 'Busy': return 'bg-amber-500';
      case 'Closed': return 'bg-red-500';
      default: return 'bg-slate-500';
    }
  };

  const isClosed = place.status === 'Closed';
  const hasUri = Boolean(place.uri);

  return (
    <div 
      role="button"
      tabIndex={isClosed ? -1 : 0}
      onClick={() => !isClosed && onPress(place)}
      className={`relative w-full h-[calc(100dvh-180px)] sm:h-[600px] rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-800 transition-all focus:outline-none focus:ring-4 focus:ring-lime-400 active:scale-[0.98] ${
        isClosed ? 'cursor-not-allowed opacity-90 grayscale-[0.5]' : 'cursor-pointer group'
      }`}
    >
      <img src={imageUrl} alt={place.title} loading="lazy" className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ${!isClosed && 'group-hover:scale-105'}`} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90" />

      {/* Badges */}
      {place.hasOffers && (
        <div className="absolute top-6 right-6 z-10">
           <div className={`text-white text-xs font-black px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 backdrop-blur-md border border-white/10 ${place.offerLabel?.includes('Happy Hour') ? 'bg-amber-500/80' : 'bg-purple-500/80'}`}>
             <Ticket className="w-3.5 h-3.5 fill-current" />
             {place.offerLabel || 'SPECIAL'}
           </div>
        </div>
      )}

      <div className="absolute top-0 left-0 p-6 flex flex-col items-start gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md bg-black/40 border border-white/10">
          <div className={`w-2 h-2 rounded-full ${getStatusColor(place.status)} ${!isClosed && 'animate-pulse'}`} />
          <span className="text-[10px] font-black text-white uppercase tracking-widest">{place.status}</span>
        </div>
        <div className="px-4 py-1.5 rounded-full bg-lime-400 text-slate-950 font-black text-[10px] uppercase tracking-widest shadow-lg">
          {place.vibe}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-8 flex flex-col gap-3">
        <div className="space-y-1">
          <h2 className="text-3xl sm:text-4xl font-black text-white leading-none tracking-tight drop-shadow-md">
            {place.title}
          </h2>
          <div className="flex items-center gap-2 text-slate-300 text-xs font-bold">
             <MapPin className="w-3.5 h-3.5 text-lime-400" />
             <span>{Math.floor(Math.random() * 5) + 1} mi • <Star className="inline w-3 h-3 text-yellow-400 fill-current mb-0.5" /> {(4 + Math.random()).toFixed(1)}</span>
          </div>
        </div>

        <p className="text-slate-200 text-sm font-medium line-clamp-2 leading-relaxed opacity-90">
          {place.description}
        </p>

        <div className="flex gap-3 mt-2">
          <button 
            className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg transition-all ${
              isClosed ? 'bg-slate-700 text-slate-400 border border-slate-600' : 'bg-white text-slate-950 hover:bg-lime-400'
            }`}
          >
            {isClosed ? 'Closed' : 'Details'}
          </button>
          <button 
             onClick={(e) => { e.stopPropagation(); hasUri && window.open(place.uri, '_blank'); }}
             className="w-16 bg-slate-800/80 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-center text-lime-400"
          >
            <Navigation className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;
