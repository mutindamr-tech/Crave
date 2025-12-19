
import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info, Sparkles, Bell } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'info' | 'promo';

export interface NotificationItem {
  id: string;
  message: string;
  type: NotificationType;
  duration?: number;
}

interface NotificationBarProps {
  notification: NotificationItem | null;
  onClose: () => void;
}

const NotificationBar: React.FC<NotificationBarProps> = ({ notification, onClose }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (notification && notification.duration !== 0) {
      const timer = setTimeout(handleClose, notification.duration || 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose();
      setIsExiting(false);
    }, 300); // Match animation duration
  };

  if (!notification) return null;

  const getIcon = () => {
    switch (notification.type) {
      case 'success': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'error': return <AlertCircle className="w-5 h-5 text-red-400" />;
      case 'promo': return <Sparkles className="w-5 h-5 text-amber-400" />;
      default: return <Bell className="w-5 h-5 text-blue-400" />;
    }
  };

  const getStyles = () => {
    switch (notification.type) {
      case 'success': return 'bg-emerald-500/10 border-emerald-500/20 shadow-[0_8px_30px_rgb(16,185,129,0.1)]';
      case 'error': return 'bg-red-500/10 border-red-500/20 shadow-[0_8px_30px_rgb(239,68,68,0.1)]';
      case 'promo': return 'bg-amber-500/10 border-amber-500/20 shadow-[0_8px_30px_rgb(245,158,11,0.1)]';
      default: return 'bg-blue-500/10 border-blue-500/20 shadow-[0_8px_30px_rgb(59,130,246,0.1)]';
    }
  };

  return (
    <div className={`fixed top-4 left-0 right-0 z-[150] flex justify-center pointer-events-none transition-all duration-300 ease-out ${isExiting ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}>
       <div className={`pointer-events-auto backdrop-blur-xl border rounded-2xl p-4 flex items-start gap-4 max-w-md w-[90%] mx-auto ${getStyles()}`}>
          <div className="mt-0.5 shrink-0 animate-bounce-subtle">{getIcon()}</div>
          <div className="flex-1">
            <p className="text-sm font-bold text-white leading-snug">{notification.message}</p>
          </div>
          <button 
            onClick={handleClose} 
            className="shrink-0 p-1 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
       </div>
    </div>
  );
};

export default NotificationBar;
