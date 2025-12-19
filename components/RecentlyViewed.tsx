import React from 'react';
import { PlaceSource } from '../types';
import { History } from 'lucide-react';

interface RecentlyViewedProps {
  places: PlaceSource[];
  onSelect: (place: PlaceSource) => void;
}

const RecentlyViewed: React.FC<RecentlyViewedProps> = ({ places, onSelect }) => {
  if (places.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-4 px-6 animate-fade-in-up z-20">
      <div className="flex items-center gap-2 mb-4 text-slate-500 justify-center sm:justify-start">
        <History className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-widest">Recently Viewed</span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {places.map((place) => (
          <button 
            key={`${place.id}-${place.title}`}
            onClick={() => onSelect(place)}
            className="flex flex-col items-start text-left bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 hover:border-lime-400/30 p-4 rounded-2xl transition-all group backdrop-blur-sm w-full"
          >
            <h4 className="text-white font-bold text-sm leading-tight group-hover:text-lime-400 transition-colors line-clamp-1 w-full">
              {place.title}
            </h4>
            <div className="flex items-center gap-2 mt-2 w-full">
               <span className="text-[10px] font-bold text-slate-900 bg-lime-400/90 px-1.5 py-0.5 rounded truncate max-w-full">
                 {place.vibe}
               </span>
               <div className={`w-1.5 h-1.5 rounded-full ${place.status === 'Open' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RecentlyViewed;