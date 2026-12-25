import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Menu, 
  Home, 
  Moon, 
  Sun, 
  Languages, 
  Database, 
  Image as ImageIcon, 
  Coins, 
  UserCheck
} from 'lucide-react';

interface HeaderProps {
  onOpenMenu: () => void;
  onGoHome: () => void;
  onOpenBackup: () => void;
  onOpenProprietor: () => void;
  onOpenLogoUpload: () => void;
  activeTab: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenMenu, 
  onGoHome, 
  onOpenBackup, 
  onOpenProprietor,
  onOpenLogoUpload,
  activeTab
}) => {
  const { state, toggleNumeralLang, toggleTheme } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-emerald-800 dark:bg-emerald-950 text-white shadow-md border-b border-emerald-700/50">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Menu Bar Button & Logo */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {/* Menu Bar Hamburger Toggle */}
            <button
              onClick={onOpenMenu}
              type="button"
              className="p-2 rounded-xl bg-emerald-700/70 hover:bg-emerald-700 text-white transition-all shadow-sm border border-emerald-600/40"
              title="মেনুবার খুলুন"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Logo (Uploaded or Default) */}
            <div 
              onClick={onOpenLogoUpload}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-zinc-850 border border-emerald-400/40 flex items-center justify-center shrink-0 overflow-hidden shadow-inner cursor-pointer hover:scale-105 transition-transform p-1"
              title="লোগো আপলোড বা পরিবর্তন করতে ক্লিক করুন"
            >
              {state.business.logo ? (
                <img
                  src={state.business.logo}
                  alt="Company Logo"
                  className="w-full h-full object-contain"
                />
              ) : (
                <Coins className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>

            {/* Title & Account Name */}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 
                  onClick={onGoHome}
                  className="text-base sm:text-lg font-black tracking-tight truncate leading-tight cursor-pointer hover:text-emerald-200 transition-colors"
                  title="হোম পেজে যেতে ক্লিক করুন"
                >
                  BT FT ACCOUNTING
                </h1>
              </div>
              
              <div 
                onClick={onOpenProprietor}
                className="group flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white cursor-pointer transition-colors truncate mt-0.5"
                title="একাউন্টের বিবরণ ও সত্তাধিকারীর তথ্য দেখতে ক্লিক করুন"
              >
                <span className="truncate max-w-[150px] sm:max-w-xs font-semibold">
                  {state.business.accountName || 'BT FT ACCOUNTING'}
                </span>
                <span className="hidden sm:inline text-emerald-400/60">•</span>
                <span className="hidden sm:inline text-[11px] text-emerald-200/90 truncate">
                  {state.business.mobile}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Actions (Home button, Manual Dark Mode, Numeral Toggle, Logo, Profile) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Dedicated Home Button */}
            <button
              onClick={onGoHome}
              type="button"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                activeTab === 'home'
                  ? 'bg-white text-emerald-900 border-white'
                  : 'bg-emerald-700/70 hover:bg-emerald-700 text-white border-emerald-600/40'
              }`}
              title="হোমে ফিরুন (Home Dashboard)"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">হোম</span>
            </button>

            {/* Manual Dark/Light Mode Button */}
            <button
              onClick={toggleTheme}
              type="button"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
                state.theme === 'dark'
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border-zinc-700'
                  : 'bg-emerald-700/70 hover:bg-emerald-700 text-white border-emerald-600/50'
              }`}
              title="ডার্ক মুড ও লাইট মুড পরিবর্তন করুন"
              aria-label="Toggle Dark and Light Mode"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">লাইট মোড</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-emerald-100" />
                  <span className="hidden md:inline">ডার্ক মোড</span>
                </>
              )}
            </button>

            {/* Numeral Lang Switcher */}
            <button
              onClick={toggleNumeralLang}
              type="button"
              className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-emerald-700/60 hover:bg-emerald-700 text-xs font-bold text-emerald-100 hover:text-white transition-all border border-emerald-600/40"
              title={state.numeralLang === 'bn' ? 'বাংলা সংখ্যা চালু (১২৩৪)' : 'English Digits Active (1234)'}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{state.numeralLang === 'bn' ? 'বাং' : 'EN'}</span>
            </button>

            {/* Logo Upload Modal Trigger */}
            <button
              onClick={onOpenLogoUpload}
              type="button"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-slate-950 text-xs font-black transition-all shadow-sm flex items-center gap-1"
              title="লোগো আপলোড ও পরিবর্তন"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">লোগো</span>
            </button>

            {/* Proprietor / Profile Trigger */}
            <button
              onClick={onOpenProprietor}
              type="button"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-black transition-all shadow-sm flex items-center gap-1"
              title="প্রোফাইল ও সত্তাধিকারীর তথ্য"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="hidden md:inline">প্রোফাইল</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
