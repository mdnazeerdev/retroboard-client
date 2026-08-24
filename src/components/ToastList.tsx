import React from 'react';
import { useBoard, type ToastMessage } from '../context/BoardContext';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, LogIn, LogOut } from 'lucide-react';

export const ToastList: React.FC = () => {
  const { toasts, removeToast, theme } = useBoard();

  const getIcon = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-400" />;
      case 'join':
        return <LogIn className="w-5 h-5 text-indigo-400" />;
      case 'leave':
        return <LogOut className="w-5 h-5 text-amber-400" />;
      default:
        return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getAccentBorder = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/40 shadow-emerald-500/10';
      case 'error':
        return 'border-rose-500/40 shadow-rose-500/10';
      case 'join':
        return 'border-indigo-500/40 shadow-indigo-500/10';
      case 'leave':
        return 'border-amber-500/40 shadow-amber-500/10';
      default:
        return 'border-blue-500/40 shadow-blue-500/10';
    }
  };

  const isLight = theme === 'light';

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-200 ${
              isLight
                ? 'bg-white/95 text-slate-900 border-slate-200/80 shadow-slate-300/50'
                : 'bg-slate-950/95 text-slate-100 border-white/10 shadow-black/50'
            } ${getAccentBorder(toast.type)}`}
          >
            <div className="flex-shrink-0 mt-0.5">{getIcon(toast.type)}</div>
            <div className={`flex-1 text-xs sm:text-sm font-semibold leading-relaxed ${
              isLight ? 'text-slate-900' : 'text-slate-100'
            }`}>
              {toast.message}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className={`flex-shrink-0 p-1 rounded-lg transition-colors cursor-pointer ${
                isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
