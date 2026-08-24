import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const colorStyles = {
    danger: {
      bgIcon: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      btn: 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/25',
    },
    warning: {
      bgIcon: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      btn: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-amber-500/25',
    },
    info: {
      bgIcon: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
      btn: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25',
    },
  }[type];

  return createPortal(
    <AnimatePresence>
      <div 
        onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
        className="fixed inset-0 z-[9999] flex items-start justify-center pt-12 sm:pt-16 p-4 bg-slate-950/35 backdrop-blur-[2px] select-none overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="max-w-md w-full glass-panel p-6 sm:p-7 rounded-3xl shadow-2xl border border-white/10 relative overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onCancel}
            className="absolute top-5 right-5 p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-2xl border ${colorStyles.bgIcon} shrink-0`}>
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2 pr-4">
              <h3 className="text-base font-extrabold text-slate-100">{title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{message}</p>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:bg-slate-900 border border-white/10 rounded-xl transition-all cursor-pointer"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
              }}
              className={`px-5 py-2 text-xs font-bold rounded-xl shadow-lg transition-all cursor-pointer ${colorStyles.btn}`}
            >
              {confirmText}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
