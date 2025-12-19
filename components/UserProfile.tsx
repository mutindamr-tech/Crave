
import React, { useEffect, useState } from 'react';
import { User, Settings, CalendarClock, LogOut, Award, Gift, Sparkles, ChevronRight, Phone, Mail } from 'lucide-react';
import { Booking, User as UserType } from '../types';
import { db } from '../services/mockDb';

interface UserProfileProps {
  user: UserType;
  onBack: () => void;
  onLogout: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onBack, onLogout }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Use passed user object, but mock avatar if missing
  const avatarUrl = "https://i.pravatar.cc/150?u=" + user.id;

  useEffect(() => {
    db.getUserBookings(user.id).then(setBookings);
  }, [user.id]);

  // Points Logic
  const POINTS_PER_BOOKING = 150;
  const REWARD_THRESHOLD = 1000;
  
  const completedBookingsCount = bookings.filter(b => b.status === 'SEATED' || b.status === 'CONFIRMED').length;
  const totalPoints = completedBookingsCount * POINTS_PER_BOOKING;
  const progressPercentage = Math.min((totalPoints / REWARD_THRESHOLD) * 100, 100);
  const pointsToNextReward = Math.max(0, REWARD_THRESHOLD - totalPoints);

  return (
    <div className="min-h-screen bg-slate-900 pt-20 px-6 animate-fade-in-up pb-12">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
           <img src={avatarUrl} alt={user.name} className="w-20 h-20 rounded-full border-2 border-lime-400" />
           <div className="flex-grow">
             <h2 className="text-2xl font-bold text-white">{user.name}</h2>
             <p className="text-slate-400 flex items-center gap-2 text-sm"><Mail className="w-3 h-3"/> {user.email}</p>
             {user.phone && <p className="text-slate-500 flex items-center gap-2 text-xs mt-1"><Phone className="w-3 h-3"/> {user.phone}</p>}
           </div>
           <button onClick={onBack} className="text-xs text-lime-400 hover:underline mt-1 self-start">
             ← Back
           </button>
        </div>

        <div className="space-y-8">
          
          {/* Crave Points Section */}
          <section className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-3xl border border-slate-700 relative overflow-hidden group shadow-xl">
             {/* Decorative background elements */}
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Award className="w-40 h-40 text-lime-400" />
            </div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-white font-bold text-xl flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-lime-400" />
                        Crave Points
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">Earn 150 pts per booking.</p>
                </div>
                <div className="text-right">
                    <div className="text-4xl font-black text-white tracking-tighter">
                        {totalPoints}
                    </div>
                    <div className="text-xs font-bold text-lime-400 uppercase tracking-widest">PTS</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                 <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                    <span>Member Level</span>
                    <span>{progressPercentage < 100 ? `${pointsToNextReward} pts to reward` : 'Reward Unlocked!'}</span>
                 </div>
                 <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-700/50">
                    <div 
                      className="h-full bg-gradient-to-r from-lime-500 to-emerald-400 rounded-full shadow-[0_0_15px_rgba(163,230,53,0.5)] transition-all duration-1000 ease-out" 
                      style={{ width: `${progressPercentage}%` }}
                    />
                 </div>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-3 flex items-center gap-3 border border-slate-700/50 hover:border-lime-400/30 transition-colors cursor-pointer group/reward">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${progressPercentage >= 100 ? 'bg-lime-400 text-slate-900 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                    <Gift className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-white font-bold text-sm group-hover/reward:text-lime-400 transition-colors">
                        {progressPercentage >= 100 ? 'Claim: Free Dessert' : 'Next: Free Dessert'}
                    </p>
                    <p className="text-slate-500 text-xs">Reach {REWARD_THRESHOLD} points to unlock.</p>
                 </div>
                 <ChevronRight className="ml-auto w-4 h-4 text-slate-600 group-hover/reward:text-lime-400 transition-colors" />
              </div>

            </div>
          </section>

          <section>
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-lime-400" />
              Your Bookings
            </h3>
            {bookings.length === 0 ? (
               <div className="p-4 bg-slate-800 rounded-2xl text-slate-500 text-sm">No bookings yet. Go explore!</div>
            ) : (
              <div className="space-y-3">
                {bookings.map(booking => (
                  <div key={booking.id} className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white font-bold">{booking.restaurantName}</h4>
                      <span className={`text-xs px-2 py-1 rounded font-bold ${booking.status === 'CONFIRMED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mb-2">{booking.date} • {booking.time} • {booking.guests} Guests</p>
                    {booking.paymentStatus === 'PAID' && <div className="text-lime-400 text-xs flex items-center gap-1">✓ Paid via M-Pesa (+150 pts)</div>}
                    <div className="w-full bg-slate-700 h-px my-2" />
                    <button className="text-slate-400 text-xs hover:text-white">View Ticket</button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-lime-400" />
              Settings
            </h3>
            <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
               <button className="w-full text-left p-4 hover:bg-slate-700 text-slate-300 border-b border-slate-700">Payment Methods</button>
               <button className="w-full text-left p-4 hover:bg-slate-700 text-slate-300 border-b border-slate-700">Dietary Preferences</button>
               <button 
                 onClick={onLogout}
                 className="w-full text-left p-4 hover:bg-slate-700 text-red-400 flex items-center gap-2 transition-colors"
               >
                 <LogOut className="w-4 h-4" /> Sign Out
               </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
