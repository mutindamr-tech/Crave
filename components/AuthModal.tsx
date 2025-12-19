
import React, { useState } from 'react';
import { X, Mail, Lock, ArrowRight, Loader2, Github, Briefcase, Utensils, Facebook, Smartphone, Chrome } from 'lucide-react';
import { User } from '../types';
import { db } from '../services/mockDb';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  onSwitchToPartner?: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLoginSuccess, onSwitchToPartner }) => {
  const [email, setEmail] = useState('user@crave.com');
  const [password, setPassword] = useState('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Track which provider is currently loading
  const [activeProvider, setActiveProvider] = useState<'email' | 'google' | 'facebook' | 'phone' | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setActiveProvider('email');
    setError('');

    try {
      const result = await db.login(email);
      
      if (result) {
        if (result.user.role === 'USER') {
          onLoginSuccess(result.user);
          onClose();
        } else {
          setError("This account is for Business access.");
        }
      } else {
        if (isSignUp) {
           setTimeout(() => {
              const newUser: User = { 
                id: 'u_new', 
                email, 
                passwordHash: 'hash', 
                name: 'New Foodie', 
                role: 'USER',
                phone: '' 
              };
              onLoginSuccess(newUser);
              onClose();
           }, 1000);
        } else {
            setError("Invalid email or password.");
        }
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      if(!isSignUp) {
        setLoading(false);
        setActiveProvider(null);
      }
    }
  };

  const handleProviderLogin = (provider: 'google' | 'facebook' | 'phone') => {
    setLoading(true);
    setActiveProvider(provider);
    setError('');

    // Simulate OAuth/OTP Latency
    setTimeout(() => {
      let mockUser: User;
      
      switch(provider) {
        case 'google':
          mockUser = { id: 'u_g', name: 'Google User', email: 'user@gmail.com', passwordHash: '', role: 'USER', avatarUrl: 'https://lh3.googleusercontent.com/a/default-user' } as any;
          break;
        case 'facebook':
          mockUser = { id: 'u_fb', name: 'Facebook User', email: 'user@facebook.com', passwordHash: '', role: 'USER' };
          break;
        case 'phone':
          mockUser = { id: 'u_ph', name: 'Mobile User', email: '', phone: '+254712345678', passwordHash: '', role: 'USER' };
          break;
      }
      
      onLoginSuccess(mockUser);
      onClose();
      setLoading(false);
      setActiveProvider(null);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in-up">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-[2rem] p-8 relative shadow-2xl overflow-hidden group">
        
        {/* Decorative ambient light */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-lime-400/20 rounded-full blur-3xl group-hover:bg-lime-400/30 transition-all duration-1000" />
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6 relative z-10">
          <div className="w-14 h-14 bg-gradient-to-tr from-lime-400 to-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg rotate-3">
             <Utensils className="w-7 h-7 text-slate-900" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight mb-1">
             {isSignUp ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p className="text-slate-400 text-sm font-medium">
             {isSignUp ? 'Join the community & start craving.' : 'Your next favorite meal awaits.'}
          </p>
        </div>

        {/* Social Login Buttons */}
        <div className="space-y-3 relative z-10 mb-6">
           <button 
             onClick={() => handleProviderLogin('google')}
             disabled={loading}
             className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-3 relative overflow-hidden"
           >
             {activeProvider === 'google' ? <Loader2 className="w-5 h-5 animate-spin text-slate-900"/> : (
               <>
                 <Chrome className="w-5 h-5 text-blue-500" /> {/* Proxy for Google Icon */}
                 <span>Continue with Google</span>
               </>
             )}
           </button>

           <div className="flex gap-3">
             <button 
               onClick={() => handleProviderLogin('facebook')}
               disabled={loading}
               className="flex-1 bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
             >
               {activeProvider === 'facebook' ? <Loader2 className="w-5 h-5 animate-spin text-white"/> : (
                 <>
                   <Facebook className="w-5 h-5 fill-current" />
                   <span>Facebook</span>
                 </>
               )}
             </button>
             <button 
               onClick={() => handleProviderLogin('phone')}
               disabled={loading}
               className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-lime-400/50 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
             >
               {activeProvider === 'phone' ? <Loader2 className="w-5 h-5 animate-spin text-lime-400"/> : (
                 <>
                   <Smartphone className="w-5 h-5 text-lime-400" />
                   <span>Phone</span>
                 </>
               )}
             </button>
           </div>
        </div>

        {/* Divider */}
        <div className="relative z-10 flex items-center gap-3 mb-6">
           <div className="h-px bg-slate-800 flex-1"></div>
           <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Or continue with email</span>
           <div className="h-px bg-slate-800 flex-1"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <div className="relative group/input">
               <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within/input:text-lime-400 transition-colors" />
               <input 
                 type="email" 
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/50 transition-all placeholder:text-slate-600"
                 placeholder="name@example.com"
               />
            </div>
          </div>

          <div>
            <div className="relative group/input">
               <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within/input:text-lime-400 transition-colors" />
               <input 
                 type="password" 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/50 transition-all placeholder:text-slate-600"
                 placeholder="••••••••"
               />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex flex-col items-center text-center">
               <p className="text-red-400 text-sm font-bold mb-1">{error}</p>
               {error.includes("Business") && onSwitchToPartner && (
                 <button 
                   onClick={onSwitchToPartner} 
                   className="text-xs text-white underline hover:text-lime-400"
                 >
                   Go to Partner Portal →
                 </button>
               )}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-lime-400 to-emerald-400 text-slate-900 font-black py-4 rounded-xl hover:brightness-110 transition-all shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_30px_rgba(163,230,53,0.5)] flex items-center justify-center gap-2 mt-2 active:scale-[0.98]"
          >
            {activeProvider === 'email' ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                {isSignUp ? 'Create Account' : 'Sign In'} <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3 text-center relative z-10">
            <button 
              onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
              className="text-slate-400 text-sm hover:text-white transition-colors"
            >
              {isSignUp ? "Already a member? Sign In" : "Don't have an account? Sign Up"}
            </button>

            {onSwitchToPartner && (
              <button 
                onClick={onSwitchToPartner}
                className="group flex items-center justify-center gap-2 mt-2 px-4 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 transition-all"
              >
                <Briefcase className="w-3.5 h-3.5 text-lime-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold text-slate-400 group-hover:text-white uppercase tracking-wider">Partner Login</span>
              </button>
            )}
        </div>
        
        {!isSignUp && (
          <div className="mt-4 text-center opacity-30 hover:opacity-80 transition-opacity">
             <p className="text-[10px] text-slate-500 font-mono">
               Demo: user@crave.com / password
             </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default AuthModal;
