
import React, { useState, useRef } from 'react';
import { Wand2, Image as ImageIcon, Video, X, Download, Loader2, Sparkles, MonitorPlay } from 'lucide-react';
import { generateCreativeImage, editCreativeImage, generateCreativeVideo, ensureApiKey } from '../services/geminiService';

interface CreativeSuiteProps {
  onClose: () => void;
}

type Tab = 'GENERATE' | 'EDIT' | 'ANIMATE';

const CreativeSuite: React.FC<CreativeSuiteProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('GENERATE');
  
  // State
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [inputImage, setInputImage] = useState<{data: string, mime: string} | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setPrompt('');
    setInputImage(null);
    setResult(null);
    setError('');
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    resetState();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix
        const base64Data = base64String.split(',')[1];
        const mime = file.type;
        setInputImage({ data: base64Data, mime });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const url = await generateCreativeImage(prompt, size);
      setResult(url);
    } catch (e: any) {
      setError(e.message || "Failed to generate image.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!prompt || !inputImage) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      // Edit uses gemini-2.5-flash-image which might not force key selection in all environments,
      // but ensureApiKey is safe to call.
      await ensureApiKey();
      const url = await editCreativeImage(inputImage.data, inputImage.mime, prompt);
      setResult(url);
    } catch (e: any) {
      setError(e.message || "Failed to edit image.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnimate = async () => {
    if (!inputImage) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const url = await generateCreativeVideo(inputImage.data, inputImage.mime);
      setResult(url);
    } catch (e: any) {
      setError(e.message || "Failed to animate video.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in-up">
      <div className="bg-slate-900 rounded-3xl w-full max-w-4xl h-[85vh] border border-slate-700 shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-lime-400" />
            Creative Studio
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
          
          {/* Sidebar */}
          <div className="w-full md:w-64 bg-slate-800/50 p-4 border-r border-slate-700 flex flex-row md:flex-col gap-2 shrink-0">
            <button 
              onClick={() => handleTabChange('GENERATE')}
              className={`flex-1 md:flex-none flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'GENERATE' ? 'bg-lime-400 text-slate-900' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
            >
              <Wand2 className="w-5 h-5" /> Generate
            </button>
            <button 
              onClick={() => handleTabChange('EDIT')}
              className={`flex-1 md:flex-none flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'EDIT' ? 'bg-lime-400 text-slate-900' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
            >
              <ImageIcon className="w-5 h-5" /> Edit
            </button>
            <button 
              onClick={() => handleTabChange('ANIMATE')}
              className={`flex-1 md:flex-none flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'ANIMATE' ? 'bg-lime-400 text-slate-900' : 'text-slate-400 hover:bg-slate-700 hover:text-white'}`}
            >
              <Video className="w-5 h-5" /> Animate
            </button>

            <div className="mt-auto hidden md:block text-xs text-slate-500 p-2">
               Powered by Gemini 2.5 & Veo
            </div>
          </div>

          {/* Main Area */}
          <div className="flex-1 p-6 overflow-y-auto flex flex-col">
            
            {/* Controls */}
            <div className="space-y-6 mb-8">
              
              {/* Image Uploader for Edit/Animate */}
              {(activeTab === 'EDIT' || activeTab === 'ANIMATE') && (
                <div className="w-full">
                   <div 
                     onClick={() => fileInputRef.current?.click()}
                     className="w-full h-32 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-lime-400 hover:text-lime-400 hover:bg-slate-800/50 transition-all cursor-pointer overflow-hidden"
                   >
                     {inputImage ? (
                        <img 
                          src={`data:${inputImage.mime};base64,${inputImage.data}`} 
                          className="h-full object-contain" 
                          alt="Upload preview" 
                        />
                     ) : (
                       <>
                         <ImageIcon className="w-8 h-8 mb-2" />
                         <span className="font-medium text-sm">Click to upload source image</span>
                       </>
                     )}
                   </div>
                   <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                </div>
              )}

              {/* Prompt Input */}
              {activeTab !== 'ANIMATE' && (
                <div>
                  <label className="block text-slate-400 text-sm font-bold mb-2">Prompt</label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={activeTab === 'GENERATE' ? "A futuristic cyberpunk noodle bar..." : "Add a neon sign that says CRAVE..."}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-lime-400 min-h-[100px] resize-none"
                  />
                </div>
              )}

              {/* Resolution Selector for Generate */}
              {activeTab === 'GENERATE' && (
                <div>
                  <label className="block text-slate-400 text-sm font-bold mb-2">Quality</label>
                  <div className="flex gap-2">
                    {(['1K', '2K', '4K'] as const).map(s => (
                      <button 
                        key={s}
                        onClick={() => setSize(s)}
                        className={`px-4 py-2 rounded-lg font-bold text-sm border ${size === s ? 'bg-slate-700 border-lime-400 text-lime-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Action Button */}
              <button 
                onClick={activeTab === 'GENERATE' ? handleGenerate : activeTab === 'EDIT' ? handleEdit : handleAnimate}
                disabled={loading || (activeTab !== 'ANIMATE' && !prompt) || ((activeTab === 'EDIT' || activeTab === 'ANIMATE') && !inputImage)}
                className="w-full py-4 bg-lime-400 text-slate-900 font-bold rounded-xl hover:bg-lime-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    <Sparkles className="w-5 h-5" /> 
                    {activeTab === 'GENERATE' ? 'Generate Image' : activeTab === 'EDIT' ? 'Remix Image' : 'Generate Video'}
                  </>
                )}
              </button>

              {error && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded-lg">{error}</p>}
            </div>

            {/* Results Area */}
            <div className="flex-1 bg-black/20 rounded-2xl flex items-center justify-center min-h-[300px] border border-slate-800 relative group overflow-hidden">
               {loading ? (
                 <div className="flex flex-col items-center gap-4">
                   <Loader2 className="w-10 h-10 text-lime-400 animate-spin" />
                   <p className="text-slate-400 animate-pulse">Creating masterpiece...</p>
                 </div>
               ) : result ? (
                 <>
                   {activeTab === 'ANIMATE' ? (
                     <video src={result} controls autoPlay loop className="max-w-full max-h-full rounded-lg shadow-2xl" />
                   ) : (
                     <img src={result} alt="Generated result" className="max-w-full max-h-full rounded-lg shadow-2xl object-contain" />
                   )}
                   <a 
                     href={result} 
                     download={`crave-creation.${activeTab === 'ANIMATE' ? 'mp4' : 'png'}`}
                     className="absolute bottom-4 right-4 p-3 bg-white text-slate-900 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-105"
                   >
                     <Download className="w-5 h-5" />
                   </a>
                 </>
               ) : (
                 <div className="text-center text-slate-500">
                    <MonitorPlay className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>Your creation will appear here</p>
                 </div>
               )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CreativeSuite;
