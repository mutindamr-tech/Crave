
import React, { useState } from 'react';
import { X, MessageCircle, Clock, Check, ChefHat, Tag, ArrowRight, Bell, Sparkles } from 'lucide-react';

interface MessagesModalProps {
  onClose: () => void;
}

const MessagesModal: React.FC<MessagesModalProps> = ({ onClose }) => {
  // Mock Data
  const messages = [
    {
      id: 1,
      sender: "Nyama Mama",
      avatarBg: "bg-gradient-to-br from-orange-400 to-red-500",
      icon: <ChefHat className="w-4 h-4 text-white" />,
      title: "Booking Confirmed",
      preview: "We look forward to hosting you tomorrow at 7:00 PM!",
      time: "2h ago",
      unread: true,
      action: "View Ticket"
    },
    {
      id: 2,
      sender: "Crave Rewards",
      avatarBg: "bg-gradient-to-br from-purple-400 to-indigo-500",
      icon: <Sparkles className="w-4 h-4 text-white" />,
      title: "New Reward Unlocked!",
      preview: "You've earned enough points for a free dessert. Redeem now.",
      time: "1d ago",
      unread: false,
      action: "Claim"
    },
    {
      id: 3,
      sender: "The Alchemist",
      avatarBg: "bg-gradient-to-br from-blue-400 to-cyan-500",
      icon: <Bell className="w-4 h-4 text-white" />,
      title: "Event Reminder",
      preview: "Don't miss the Jazz Night starting at 8 PM tonight.",
      time: "3d ago",
      unread: false
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in-up">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-0 relative shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-xl absolute top-0 left-0 right-0 z-10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-lime-400" />
            Messages
            <span className="bg-lime-400 text-slate-900 text-xs px-2 py-0.5 rounded-full font-bold">
              1 New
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
        <div className="flex-1 overflow-y-auto p-6 pt-24 space-y-3">
          {messages.map((msg) => (
            <div 
              key={msg.id}
              className={`relative p-4 rounded-2xl flex gap-4 transition-all group border cursor-pointer hover:shadow-lg ${msg.unread ? 'bg-slate-800 border-lime-400/30' : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'}`}
            >
              <div className={`w-12 h-12 rounded-2xl ${msg.avatarBg} flex items-center justify-center shrink-0 shadow-lg group-hover:scale-105 transition-transform`}>
                {msg.icon}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className={`text-sm font-bold ${msg.unread ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                    {msg.sender}
                  </h4>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium bg-slate-900 px-2 py-0.5 rounded-full">
                     {msg.time}
                  </span>
                </div>
                <p className={`text-sm font-bold mb-1 ${msg.unread ? 'text-lime-400' : 'text-slate-400 group-hover:text-lime-400/80'}`}>
                  {msg.title}
                </p>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {msg.preview}
                </p>
                
                {msg.action && (
                  <div className="mt-3 flex">
                    <button className="text-[10px] font-bold text-slate-300 bg-slate-900/50 hover:bg-white hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-white transition-all flex items-center gap-1 group/btn">
                       {msg.action} <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                )}
              </div>

              {msg.unread && (
                <div className="absolute top-4 right-4">
                   <div className="w-2 h-2 bg-lime-400 rounded-full shadow-[0_0_8px_rgba(163,230,53,0.6)] animate-pulse" />
                </div>
              )}
            </div>
          ))}

          <div className="pt-4 text-center">
            <button className="text-xs text-slate-500 hover:text-lime-400 transition-colors font-bold uppercase tracking-wider">
              Mark all as read
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MessagesModal;
