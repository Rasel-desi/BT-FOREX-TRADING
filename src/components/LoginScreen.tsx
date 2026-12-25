import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Lock, 
  Phone, 
  User, 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  Coins, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Smartphone,
  Globe2
} from 'lucide-react';
import { UserRole } from '../types';

interface LoginScreenProps {
  onSuccess?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSuccess }) => {
  const { state, login, register } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('bd_mfs_agent');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!mobile.trim() || !password.trim()) {
      setError('মোবাইল নম্বর এবং পাসওয়ার্ড উভয়ই প্রদান করুন।');
      return;
    }

    if (isRegister) {
      if (!name.trim()) {
        setError('অনুগ্রহ করে আপনার নাম প্রদান করুন।');
        return;
      }
      const res = register({
        mobile: mobile.trim(),
        name: name.trim(),
        password: password.trim(),
        email: email.trim() || undefined,
        role,
        status: 'active',
        walletBdt: 0,
        walletInr: 0,
      });

      if (!res.success) {
        setError(res.error || 'রেজিস্ট্রেশন ব্যর্থ হয়েছে।');
        return;
      }
      if (onSuccess) onSuccess();
    } else {
      const res = login(mobile.trim(), password.trim());
      if (!res.success) {
        setError(res.error || 'লগইন ব্যর্থ হয়েছে।');
        return;
      }
      if (onSuccess) onSuccess();
    }
  };

  const handleQuickDemo = (demoMobile: string) => {
    login(demoMobile, '123');
    if (onSuccess) onSuccess();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-slate-900 to-zinc-950 flex flex-col justify-center items-center p-4 selection:bg-emerald-500 selection:text-white">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header Card */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-zinc-800 border border-white/30 backdrop-blur-md flex items-center justify-center shadow-lg mb-3 overflow-hidden p-1">
            {state.business.logo ? (
              <img
                src={state.business.logo}
                alt="Logo"
                className="w-full h-full object-contain"
              />
            ) : (
              <Coins className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>
          
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center gap-1.5">
            <span>BT FT ACCOUNTING</span>
          </h1>
          <p className="text-xs text-emerald-100/90 font-medium mt-1">
            ব্যাংক ট্রান্সফার ও ফান্ড ট্রান্সফার অ্যাকাউন্টিং সিস্টেম
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-7 space-y-4">
          <div className="text-center">
            <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100">
              {isRegister ? 'নতুন অ্যাকাউন্ট খুলুন' : 'অ্যাকাউন্টে প্রবেশ করুন'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {isRegister ? 'নিচের তথ্যগুলো দিয়ে নিবন্ধন সম্পন্ন করুন' : 'আপনার নিবন্ধিত মোবাইল নম্বর ও পাসওয়ার্ড দিন'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {isRegister && (
              <>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                    প্যানেল / অ্যাকাউন্টের ধরন *
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        role === 'admin'
                          ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-slate-900 dark:border-zinc-100'
                          : 'bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>এডমিন</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('bd_mfs_agent')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        role === 'bd_mfs_agent'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>BD MFS এজেন্ট</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('in_agent')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                        role === 'in_agent'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      <Globe2 className="w-3.5 h-3.5" />
                      <span>ইন্ডিয়ান এজেন্ট</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    আপনার পূর্ণ নাম *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="যেমন: মো: রাসেল মিয়া"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required={isRegister}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                মোবাইল নম্বর *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="যেমন: 01712345678"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                  ইমেইল ঠিকানা (ঐচ্ছিক)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="যেমন: 017rasel@gmail.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                পাসওয়ার্ড *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড লিখুন"
                  className="w-full pl-9 pr-10 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <span>{isRegister ? 'নিবন্ধন সম্পন্ন করুন' : 'লগইন করুন'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Toggle Register / Login */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              {isRegister
                ? 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন করুন'
                : 'নতুন অ্যাকাউন্ট তৈরি করতে চান? এখানে চাপুন'}
            </button>
          </div>

          {/* 3 Demo Panel Login Shortcuts */}
          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 text-center">
              দ্রুত ডেমো প্যানেল লগইন (পাসওয়ার্ড: 123)
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('01712345678')}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-zinc-800 hover:bg-slate-800 dark:hover:bg-zinc-700 text-white font-bold text-xs transition-all flex items-center justify-between border border-slate-800 dark:border-zinc-700"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>এডমিন প্যানেল</span>
                </span>
                <span className="font-mono text-[11px] text-slate-300">01712345678</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('01811223344')}
                className="w-full py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs transition-all flex items-center justify-between border border-emerald-200 dark:border-emerald-900"
              >
                <span className="flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>বাংলাদেশী MFS এজেন্ট</span>
                </span>
                <span className="font-mono text-[11px] opacity-80">01811223344</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('9830011223')}
                className="w-full py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 font-bold text-xs transition-all flex items-center justify-between border border-indigo-200 dark:border-indigo-900"
              >
                <span className="flex items-center gap-2">
                  <Globe2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>ইন্ডিয়ান এজেন্ট প্যানেল</span>
                </span>
                <span className="font-mono text-[11px] opacity-80">9830011223</span>
              </button>
            </div>
          </div>
        </div>

        {/* Security badge */}
        <div className="py-2.5 px-4 bg-slate-50 dark:bg-zinc-800/80 border-t border-slate-100 dark:border-zinc-800 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>আপনার তথ্য নিরাপদ এবং এনক্রিপ্ট রাখা হয়</span>
        </div>
      </div>
    </div>
  );
};
