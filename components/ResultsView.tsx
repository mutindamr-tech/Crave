
import React, { useState } from 'react';
import { PlaceSource, SearchResult, Coordinates } from '../types';
import PlaceCard from './PlaceCard';
import MapView from './MapView';
import { ArrowLeft, Map as MapIcon, List } from 'lucide-react';

interface ResultsViewProps {
  data: SearchResult;
  onReset: () => void;
  onSelectPlace: (place: PlaceSource) => void;
  initialViewMode?: 'LIST' | 'MAP';
  userLocation?: Coordinates;
}

const ResultsView: React.FC<ResultsViewProps> = ({ data, onReset, onSelectPlace, initialViewMode = 'LIST', userLocation }) => {
  const [viewMode, setViewMode] = useState<'LIST' | 'MAP'>(initialViewMode);

  return (
    <div className="w-full h-full flex flex-col items-center">
      
      {/* Feed Header - Sticky but high contrast */}
      <div className="w-full max-w-lg px-4 mb-2 flex items-center justify-between sticky top-0 z-40 py-3 bg-slate-900/90 backdrop-blur-md">
        <button 
          onClick={onReset}
          className="p-2 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-all active:scale-90"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <div className="flex bg-slate-800 p-1 rounded-full border border-slate-700 shadow-inner">
           <button 
             onClick={() => setViewMode('LIST')}
             className={`px-5 py-2 rounded-full flex items-center gap-2 text-xs font-black transition-all ${viewMode === 'LIST' ? 'bg-lime-400 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
             <List className="w-3.5 h-3.5" /> LIST
           </button>
           <button 
             onClick={() => setViewMode('MAP')}
             className={`px-5 py-2 rounded-full flex items-center gap-2 text-xs font-black transition-all ${viewMode === 'MAP' ? 'bg-lime-400 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
             <MapIcon className="w-3.5 h-3.5" /> MAP
           </button>
        </div>

        <div className="w-10" />
      </div>

      {/* Content Container - dvh optimized */}
      <div className="w-full max-w-md flex-grow px-4 sm:px-0 relative h-full">
        {data.places.length > 0 ? (
          <>
            {viewMode === 'LIST' ? (
              <div className="flex flex-col gap-6 animate-fade-in-up pb-32 overflow-y-auto h-[calc(100dvh-140px)] snap-y-mandatory no-scrollbar scroll-smooth">
                {data.places.map((place, idx) => (
                  <div key={`${place.id}-${idx}`} className="snap-item-always w-full">
                    <PlaceCard 
                      place={place} 
                      index={idx}
                      onPress={onSelectPlace} 
                    />
                  </div>
                ))}
                
                <div className="text-center py-24 text-slate-500 snap-start flex flex-col items-center gap-4">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🏁</span>
                  </div>
                  <div>
                    <p className="font-bold text-white">End of the line!</p>
                    <p className="text-xs mt-1">Found something you crave?</p>
                  </div>
                  <button 
                    onClick={onReset} 
                    className="px-6 py-2.5 bg-slate-800 text-lime-400 border border-slate-700 rounded-full font-bold text-sm hover:bg-slate-700 transition-all active:scale-95 mt-2"
                  >
                    New Search
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full h-[calc(100dvh-180px)] animate-fade-in-up rounded-[2.5rem] overflow-hidden border border-slate-700 shadow-2xl">
                <MapView 
                   places={data.places} 
                   onSelectPlace={onSelectPlace} 
                   userLocation={userLocation}
                />
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 px-6 bg-slate-800/30 rounded-3xl border border-dashed border-slate-700 mt-10">
             <p className="text-slate-300 text-lg font-medium mb-2">No exact locations found.</p>
             <p className="text-slate-400 text-sm">The AI couldn't pin these on the map. Try a different search term!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsView;
