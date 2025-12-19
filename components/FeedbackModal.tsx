import React, { useState } from 'react';
import { X, MessageSquare, Bug, Lightbulb, Send, Loader2 } from 'lucide-react';

interface FeedbackModalProps {
  onClose: () => void;
}

type FeedbackType = 'BUG' | 'FEATURE' | 'GENERAL';

const FeedbackModal: React.FC<FeedbackModalProps> = ({ onClose }) => {
  const [type, setType] = useState<FeedbackType>('GENERAL');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSending(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500));
    setIsSending(false);
    setSent(true);
    
    // Auto close after 2 seconds
    setTimeout(onClose, 2000);
  };

  if (sent) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
        <div className="bg-slate-800 rounded-3xl p-8 max-w-sm w-full text-center border border-lime-400/20">
          <div className="w-16 h-16 bg-lime-400/20 text-lime-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Thanks!</h3>
          <p className="text-slate-400">Your feedback helps us make Crave better.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
      <div className="bg-slate-900 rounded-3xl w-full max-w-md border border-slate-700 shadow-2xl overflow-hidden relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6">
          <h2 className="text-2xl font-bold text-white mb-2">Beta Feedback</h2>
          <p className="text-slate-400 text-sm mb-6">Spot a bug? Have an idea? Let us know!</p>

          <div className="flex gap-2 mb-6">
            <button 
              onClick={() => setType('BUG')}
              className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold flex flex-col items-center gap-2 border transition-all ${type === 'BUG' ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              <Bug className="w-5 h-5" /> Bug
            </button>
            <button 
              onClick={() => setType('FEATURE')}
              className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold flex flex-col items-center gap-2 border transition-all ${type === 'FEATURE' ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              <Lightbulb className="w-5 h-5" /> Idea
            </button>
            <button 
              onClick={() => setType('GENERAL')}
              className={`flex-1 py-3 px-2 rounded-xl text-sm font-bold flex flex-col items-center gap-2 border transition-all ${type === 'GENERAL' ? 'bg-lime-400/20 border-lime-400 text-lime-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              <MessageSquare className="w-5 h-5" /> General
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={type === 'BUG' ? "Describe what went wrong..." : "Tell us what you're thinking..."}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 min-h-[120px] focus:outline-none focus:border-lime-400 mb-4 resize-none"
            />
            <button 
              type="submit"
              disabled={isSending || !message.trim()}
              className="w-full bg-white text-slate-900 font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Feedback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;