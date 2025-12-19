
import React, { useState } from 'react';
import { X, ExternalLink, Sparkles } from 'lucide-react';

const AdSpace: React.FC = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="w-full max-w-3xl px-4 mt-8 mb-2 relative z-20 animate-fade-in-up">
      <div className="relative bg-gradient-to-r from-purple-900/40 to-blue-900/40 border border-white/10 rounded-2xl p-4 sm:p-6 overflow-hidden group">
        
        {/* Close Button */}
        <button 
          onClick={(e) => { e.stopPropagation(); setVisible(false); }}
          className="absolute top-2 right-2 p-1 text-slate-400 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition-colors z-30"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-4 sm:gap-6 relative z-10">
           {/* Ad Image / Icon */}
           <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20 transform group-hover:scale-105 transition-transform duration-500">
              <span className="text-3xl animate-bounce-subtle">🍕</span>
           </div>

           <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                 <span className="bg-white/10 text-white text-[10px] font-bold px-2 py-0.5 rounded border border-white/5 uppercase tracking-wider">Ad</span>
                 <h4 className="text-white font-bold text-sm sm:text-base truncate">Uber Eats: 50% Off</h4>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                 First time user? Use code <span className="text-amber-400 font-mono font-bold">CRAVE50</span> for huge savings on delivery.
              </p>
           </div>

           <a 
             href="#" 
             onClick={(e) => e.preventDefault()}
             className="shrink-0 bg-white text-slate-900 p-3 rounded-xl font-bold text-xs hover:bg-slate-200 transition-colors flex items-center gap-2 shadow-lg active:scale-95"
           >
             <span className="hidden sm:inline">Get Deal</span>
             <ExternalLink className="w-3 h-3" />
           </a>
        </div>

        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      </div>
    </div>
  );
};

export default AdSpace;
