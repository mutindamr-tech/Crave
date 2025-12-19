
import React, { useEffect, useState } from 'react';
import { PlaceSource } from '../types';
import { X, Heart, MapPin, ArrowRight, Trash2, ExternalLink } from 'lucide-react';

interface WishlistModalProps {
  onClose: () => void;
  onSelectPlace: (place: PlaceSource) => void;
}

const WishlistModal: React.FC<WishlistModalProps> = ({ onClose, onSelectPlace }) => {
  const [favorites, setFavorites] = useState<PlaceSource[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('crave_favorites');
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load favorites", e);
    }
  }, []);

  const removeFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = favorites.filter(p => p.id !== id);
    setFavorites(updated);
    localStorage.setItem('crave_favorites', JSON.stringify(updated));
  };

  const handleSelect = (place: PlaceSource) => {
    onSelectPlace(place);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in-up">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-0 relative shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-xl absolute top-0 left-0 right-0 z-10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            Your Wishlist
            <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full border border-slate-700">
              {favorites.length}
            </span>
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-24 space-y-4">
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-slate-600" />
              </div>
              <h3 className="text-white font-bold text-lg mb-1">It's empty here</h3>
              <p className="text-slate-500 text-sm max-w-xs">
                Tap the heart icon on any restaurant to save it for later.
              </p>
            </div>
          ) : (
            favorites.map((place, idx) => (
              <div 
                key={`${place.id}-${idx}`}
                onClick={() => handleSelect(place)}
                className="group relative bg-slate-800 border border-slate-700 hover:border-lime-400/30 rounded-2xl p-4 flex gap-4 cursor-pointer transition-all hover:bg-slate-750"
              >
                {/* Status Indicator */}
                <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${place.status === 'Open' ? 'bg-emerald-500' : 'bg-slate-500'}`} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-bold truncate pr-4">{place.title}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                    <span className="bg-lime-400/10 text-lime-400 px-1.5 py-0.5 rounded font-medium">{place.vibe}</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> Nearby</span>
                  </div>

                  <p className="text-slate-500 text-sm line-clamp-1">{place.description}</p>
                </div>

                {/* Actions */}
                <div className="flex flex-col justify-between items-end pl-2">
                  <button 
                    onClick={(e) => removeFavorite(place.id, e)}
                    className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-slate-500 group-hover:text-lime-400 transition-colors">
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistModal;
