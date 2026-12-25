import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';

interface SecurityPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
  actionType?: 'edit' | 'delete';
}

export const SecurityPasswordModal: React.FC<SecurityPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = 'নিরাপত্তা পাসওয়ার্ড যাচাইকরণ',
  description = 'এই কাজটি সম্পন্ন করতে আপনার একাউন্ট পাসওয়ার্ড প্রবেশ করান।',
  actionType = 'delete',
}) => {
  const { currentUser } = useApp();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const expectedPassword = currentUser?.password || '123';

    if (password.trim() === expectedPassword.trim()) {
      setPassword('');
      setError(null);
      onSuccess();
    } else {
      setError('ভুল পাসওয়ার্ড! অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-4 border-b flex items-center justify-between text-white ${
          actionType === 'delete' 
            ? 'bg-gradient-to-r from-rose-700 to-red-800 border-rose-900' 
            : 'bg-gradient-to-r from-blue-700 to-indigo-800 border-indigo-900'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                {title}
              </h3>
              <p className="text-[11px] text-white/80">পাসওয়ার্ড সিকিউরিটি লক</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium">
            {description}
          </p>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 block">
              লগইন পাসওয়ার্ড:
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="পাসওয়ার্ড লিখুন..."
                autoFocus
                className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500 font-mono tracking-wider"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500">
              ডিফল্ট পাসওয়ার্ড: <span className="font-mono font-bold text-slate-600 dark:text-zinc-300">{currentUser?.password || '123'}</span>
            </p>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400 font-bold animate-shake">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 font-bold text-xs hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className={`flex-1 py-2.5 rounded-xl text-white font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                actionType === 'delete'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>যাচাই ও কনফার্ম</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
