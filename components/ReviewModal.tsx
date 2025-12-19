
import React, { useState } from 'react';
import { X, Star, Utensils, Smile, Armchair, Wallet, Loader2, Camera, Trash2 } from 'lucide-react';
import { db } from '../services/mockDb';

interface ReviewModalProps {
  restaurantId: string;
  restaurantName: string;
  onClose: () => void;
  onSuccess: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ restaurantId, restaurantName, onClose, onSuccess }) => {
  const [ratings, setRatings] = useState({
    food: 0,
    service: 0,
    ambiance: 0,
    value: 0
  });
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const overallRating = Math.round(
    (ratings.food + ratings.service + ratings.ambiance + ratings.value) / 4
  );

  const handleRate = (category: keyof typeof ratings, score: number) => {
    setRatings(prev => ({ ...prev, [category]: score }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setPhotos(prev => [...prev, ev.target!.result as string].slice(0, 4));
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (Object.values(ratings).some(r => r === 0)) return;
    
    setIsSubmitting(true);
    try {
      await db.submitReview({
        userId: 'u1', // Mock user
        userName: 'Alex Doe', // Mock user
        restaurantId,
        ratingOverall: overallRating,
        ratingFood: ratings.food,
        ratingService: ratings.service,
        ratingAmbiance: ratings.ambiance,
        ratingValue: ratings.value,
        text,
        photos // Include photos in submission
      });
      setIsSubmitting(false);
      onSuccess();
    } catch (e) {
      console.error(e);
      setIsSubmitting(false);
    }
  };

  const renderStars = (category: keyof typeof ratings, icon: React.ReactNode, label: string) => (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm font-bold text-slate-300 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => handleRate(category, star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star 
              className={`w-8 h-8 ${star <= ratings[category] ? 'fill-yellow-400 text-yellow-400' : 'text-slate-700'}`} 
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-slate-900 rounded-3xl w-full max-w-lg border border-slate-700 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">Review {restaurantName}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          {renderStars('food', <Utensils className="w-4 h-4 text-lime-400" />, 'Food')}
          {renderStars('service', <Smile className="w-4 h-4 text-lime-400" />, 'Service')}
          {renderStars('ambiance', <Armchair className="w-4 h-4 text-lime-400" />, 'Ambiance')}
          {renderStars('value', <Wallet className="w-4 h-4 text-lime-400" />, 'Value')}

          <div className="mt-6">
            <label className="block text-sm font-bold text-slate-300 mb-2">Tell us more (Optional)</label>
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="What did you love? What could be better?"
              className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:border-lime-400 focus:outline-none resize-none"
            />
            <div className="text-right text-xs text-slate-500 mt-1 mb-4">
              {text.length}/500
            </div>

            {/* Photo Upload Section */}
            <div className="mb-2">
              <label className="block text-sm font-bold text-slate-300 mb-2">Add Photos</label>
              <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {/* Upload Button */}
                <label className="w-20 h-20 shrink-0 bg-slate-800 border border-dashed border-slate-600 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-lime-400 hover:text-lime-400 text-slate-400 transition-colors group">
                  <Camera className="w-6 h-6 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold">Upload</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
                </label>
                
                {/* Previews */}
                {photos.map((photo, idx) => (
                  <div key={idx} className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden group border border-slate-700">
                    <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removePhoto(idx)}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 bg-slate-900">
           <button 
             onClick={handleSubmit}
             disabled={isSubmitting || Object.values(ratings).some(r => r === 0)}
             className="w-full bg-lime-400 text-slate-900 font-bold py-4 rounded-xl hover:bg-lime-300 disabled:opacity-50 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
           >
             {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Review'}
           </button>
        </div>

      </div>
    </div>
  );
};

export default ReviewModal;
