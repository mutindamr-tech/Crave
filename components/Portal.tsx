
import React, { useState } from 'react';
import { PortalTab, User } from '../types';
import { BookingsView, ProfileView, AnalyticsView, ReviewsManagerView, OffersManagerView, UsersManagerView } from './PortalViews';
import { LayoutDashboard, Users, UserCircle, LogOut, Loader2, MessageSquare, ShieldCheck, ArrowRight, Ticket, Briefcase, BarChart3, Building2, UserCog } from 'lucide-react';
import { db } from '../services/mockDb';

interface PortalProps {
  onBackToApp: () => void;
}

const Portal: React.FC<PortalProps> = ({ onBackToApp }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab>('BOOKINGS');
  
  // Auth Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const result = await db.login(email);
      if (result) {
        if (result.user.role === 'RESTAURANT_MANAGER') {
            setCurrentUser(result.user);
            setActiveTab('BOOKINGS'); // Managers land on Bookings
        } else if (result.user.role === 'ADMIN') {
            setCurrentUser(result.user);
            setActiveTab('USERS'); // Admins land on User Management
        } else {
            setError("Access denied. Please use the Crave App for customer accounts.");
        }
      } else {
        setError("Invalid business credentials.");
      }
    } catch (e) {
      setError("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Abstract Data Visualization Background */}
        <div className="absolute inset-0 w-full h-full z-0 opacity-20 pointer-events-none">
           <div className="absolute top-10 left-10 w-64 h-64 border border-lime-400/20 rounded-full animate-spin-slow" style={{ animationDuration: '20s' }} />
           <div className="absolute bottom-10 right-10 w-96 h-96 border border-blue-500/20 rounded-full animate-spin-slow" style={{ animationDuration: '30s', animationDirection: 'reverse' }} />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-b from-slate-900 via-slate-900/0 to-slate-900 z-10" />
           
           {/* Grid */}
           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
           <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        </div>

        <button 
          onClick={onBackToApp} 
          className="absolute top-8 left-8 text-slate-500 hover:text-white transition-colors z-20 flex items-center gap-2 text-sm font-bold tracking-wide uppercase"
        >
          ← Return to Consumer App
        </button>
        
        <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 min-h-[600px]">
          
          {/* Left Side - Brand & Vision */}
          <div className="w-full md:w-5/12 bg-slate-800 p-10 flex flex-col justify-between relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-br from-lime-400/5 to-transparent pointer-events-none" />
             
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                   <div className="w-10 h-10 bg-lime-400 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(163,230,53,0.4)]">
                      <BarChart3 className="w-6 h-6 text-slate-900" />
                   </div>
                   <h1 className="text-3xl font-black text-white tracking-tighter">
                     Crave<span className="text-lime-400">Biz</span>
                   </h1>
                </div>
                <p className="text-slate-400 text-lg leading-relaxed">
                  Powering the next generation of hospitality with AI-driven insights and seamless booking management.
                </p>
             </div>

             <div className="relative z-10 mt-12 md:mt-0 space-y-6">
                <div className="flex items-start gap-4">
                   <div className="p-2 bg-slate-700/50 rounded-lg border border-slate-600/50"><ShieldCheck className="w-5 h-5 text-emerald-400" /></div>
                   <div>
                      <h4 className="text-white font-bold text-sm">Secure Access</h4>
                      <p className="text-slate-500 text-xs">End-to-end encrypted dashboard.</p>
                   </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="p-2 bg-slate-700/50 rounded-lg border border-slate-600/50"><Building2 className="w-5 h-5 text-blue-400" /></div>
                   <div>
                      <h4 className="text-white font-bold text-sm">Enterprise Ready</h4>
                      <p className="text-slate-500 text-xs">Manage multi-location franchises.</p>
                   </div>
                </div>
             </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="w-full md:w-7/12 p-10 md:p-16 flex flex-col justify-center bg-slate-900/50 backdrop-blur-sm">
             <div className="mb-10">
               <h2 className="text-3xl font-bold text-white mb-2">Partner Workspace</h2>
               <p className="text-slate-400">Please enter your organization credentials.</p>
             </div>
             
             <form onSubmit={handleLogin} className="space-y-6">
               <div className="space-y-4">
                 <div>
                   <label className="block text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Work Email</label>
                   <div className="relative group">
                      <Briefcase className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 group-focus-within:text-lime-400 transition-colors" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 pl-12 text-white focus:border-lime-400 focus:ring-1 focus:ring-lime-400/50 focus:outline-none transition-all"
                        placeholder="name@company.com"
                      />
                   </div>
                 </div>
                 <div>
                   <label className="block text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Password</label>
                   <input 
                     type="password"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:border-lime-400 focus:ring-1 focus:ring-lime-400/50 focus:outline-none transition-all"
                     placeholder="••••••••"
                   />
                 </div>
               </div>
               
               {error && (
                 <div className="p-4 bg-red-500/10 border-l-4 border-red-500 text-red-400 text-sm font-medium animate-pulse">
                   {error}
                 </div>
               )}
               
               <button 
                 type="submit"
                 disabled={loading}
                 className="w-full bg-lime-400 text-slate-900 font-bold py-4 rounded-xl hover:bg-lime-300 transition-all flex justify-center items-center gap-2 shadow-lg hover:shadow-lime-400/20"
               >
                 {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <>Access Dashboard <ArrowRight className="w-5 h-5" /></>}
               </button>
             </form>

             <div className="mt-8 pt-8 border-t border-slate-800">
                <p className="text-[10px] text-slate-500 font-mono text-center mb-2">FOR DEMO PURPOSES USE:</p>
                <div className="flex gap-4 justify-center">
                   <div className="text-[10px] bg-slate-800 px-3 py-1 rounded text-blue-400 font-mono">
                      admin@crave.com
                   </div>
                   <div className="text-[10px] bg-slate-800 px-3 py-1 rounded text-emerald-400 font-mono">
                      manager@nyama.com
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    );
  }

  // Dashboard UI
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col md:flex-row">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-slate-800/50 border-r border-slate-700 flex flex-col backdrop-blur-md">
        <div className="p-6">
           <div className="text-2xl font-black text-white cursor-pointer flex items-center gap-2" onClick={onBackToApp}>
             <div className="w-8 h-8 bg-lime-400 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-slate-900" />
             </div>
             <span>Crave<span className="text-lime-400">Biz</span></span>
           </div>
        </div>

        {/* Role Badge */}
        <div className="px-6 mb-6">
           <div className={`p-4 rounded-2xl border ${currentUser.role === 'ADMIN' ? 'bg-purple-500/10 border-purple-500/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
              <div className="flex items-center gap-3 mb-1">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${currentUser.role === 'ADMIN' ? 'bg-purple-500 text-white' : 'bg-blue-500 text-white'}`}>
                    {currentUser.role === 'ADMIN' ? <ShieldCheck className="w-4 h-4"/> : <Building2 className="w-4 h-4"/>}
                 </div>
                 <div className="overflow-hidden">
                    <p className="text-white text-xs font-bold truncate">Logged in as</p>
                    <p className={`text-xs font-black truncate uppercase tracking-wider ${currentUser.role === 'ADMIN' ? 'text-purple-400' : 'text-blue-400'}`}>
                       {currentUser.role === 'ADMIN' ? 'Admin' : 'Manager'}
                    </p>
                 </div>
              </div>
           </div>
        </div>

        <div className="px-6 pb-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
           Main Menu
        </div>

        <nav className="space-y-1 flex-grow px-4">
          {currentUser.role === 'RESTAURANT_MANAGER' && (
            <>
              <button 
                onClick={() => setActiveTab('BOOKINGS')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'BOOKINGS' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
              >
                <Users className="w-5 h-5" />
                Bookings
              </button>
              
              <button 
                onClick={() => setActiveTab('OFFERS')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'OFFERS' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
              >
                <Ticket className="w-5 h-5" />
                Offers & Deals
              </button>

              <button 
                onClick={() => setActiveTab('REVIEWS')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'REVIEWS' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
              >
                <MessageSquare className="w-5 h-5" />
                Reviews
              </button>
            </>
          )}

          {/* Admin Specific */}
          {currentUser.role === 'ADMIN' && (
            <button 
                onClick={() => setActiveTab('USERS')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'USERS' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
            >
                <UserCog className="w-5 h-5" />
                User Management
            </button>
          )}

          {/* Analytics available to both */}
          <button 
            onClick={() => setActiveTab('ANALYTICS')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'ANALYTICS' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            {currentUser.role === 'ADMIN' ? 'Global Analytics' : 'Performance'}
          </button>
          
          {currentUser.role === 'RESTAURANT_MANAGER' && (
            <button 
                onClick={() => setActiveTab('PROFILE')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${activeTab === 'PROFILE' ? 'bg-lime-400 text-slate-900 shadow-lg shadow-lime-400/10' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
            >
                <UserCircle className="w-5 h-5" />
                Profile Settings
            </button>
          )}
        </nav>

        <div className="p-6 border-t border-slate-700/50">
            <button 
            onClick={() => setCurrentUser(null)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-400 hover:text-white hover:bg-red-500 transition-colors rounded-xl border border-slate-700 hover:border-red-500 font-bold text-sm"
            >
            <LogOut className="w-4 h-4" />
            Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-6 md:p-10 overflow-y-auto bg-slate-900 relative">
        {/* Subtle texture for dashboard area */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#a3e635 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        <div className="relative z-10">
           {activeTab === 'BOOKINGS' && <BookingsView />}
           {activeTab === 'REVIEWS' && <ReviewsManagerView />}
           {activeTab === 'OFFERS' && <OffersManagerView />}
           {activeTab === 'PROFILE' && <ProfileView />}
           {activeTab === 'ANALYTICS' && <AnalyticsView />}
           {activeTab === 'USERS' && <UsersManagerView />}
        </div>
      </main>
    </div>
  );
};

export default Portal;
