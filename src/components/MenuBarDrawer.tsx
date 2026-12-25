import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Home, 
  Banknote, 
  Calculator, 
  Layers, 
  Table, 
  UserCheck, 
  Image as ImageIcon, 
  Database, 
  Moon, 
  Sun, 
  LogOut, 
  X, 
  Building2, 
  Phone, 
  Coins, 
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Smartphone,
  Globe2
} from 'lucide-react';
import { PanelSection } from './AgentPanelsHub';

interface MenuBarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onSelectTab: (tab: any) => void;
  onOpenPanel?: (panel: PanelSection) => void;
  onOpenProprietor: () => void;
  onOpenLogoUpload: () => void;
  onOpenBackup: () => void;
}

export const MenuBarDrawer: React.FC<MenuBarDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onOpenPanel,
  onOpenProprietor,
  onOpenLogoUpload,
  onOpenBackup,
}) => {
  const { state, currentUser, agentOrders, toggleTheme, logout } = useApp();

  if (!isOpen) return null;

  const handleTabClick = (tabKey: string) => {
    onSelectTab(tabKey);
    onClose();
  };

  const handlePanelClick = (panel: PanelSection) => {
    if (onOpenPanel) {
      onOpenPanel(panel);
    } else {
      onSelectTab('panels');
    }
    onClose();
  };

  const pendingBd = (agentOrders || []).filter((o) => o.panelType === 'bd_mfs' && o.status === 'pending').length;
  const pendingIn = (agentOrders || []).filter((o) => o.panelType === 'in_agent' && o.status === 'pending').length;

  const roleText =
    currentUser?.role === 'bd_mfs_agent'
      ? 'BD MFS এজেন্ট'
      : currentUser?.role === 'in_agent'
      ? 'ইন্ডিয়ান এজেন্ট'
      : 'এডমিন';

  const menuItems = [
    {
      id: 'home',
      label: 'হোম ড্যাশবোর্ড',
      subtext: 'মূল পাতা ও সংক্ষিপ্ত পরিসংখ্যান',
      icon: Home,
      action: () => handleTabClick('home'),
    },
    {
      id: 'tally',
      label: 'পার্টির হিসাব',
      subtext: 'কাস্টমার ও সাপ্লায়ার লেনদেন ও খতিয়ান',
      icon: BookOpen,
      action: () => handleTabClick('tally'),
      count: state.parties?.length || 0,
    },
    {
      id: 'transfers',
      label: 'ফান্ড ট্রান্সফার ও খতিয়ান',
      subtext: 'বাংলাদেশ ও ভারত ব্যাংক ট্রান্সফার',
      icon: Banknote,
      action: () => handleTabClick('transfers'),
      count: state.transfers?.length || 0,
    },
    {
      id: 'converter',
      label: 'BT FT কনভার্টার',
      subtext: 'মুদ্রা রূপান্তর ও লাভ-ক্ষতির হিসাব',
      icon: Calculator,
      action: () => handleTabClick('converter'),
    },
    {
      id: 'rates',
      label: 'মুদ্রা বিনিময় রেট বোর্ড',
      subtext: 'কেনা-বেচা রেট ও স্প্রেড বিশ্লেষণ',
      icon: Layers,
      action: () => handleTabClick('rates'),
    },
    {
      id: 'quick',
      label: 'দ্রুত হিসাবের স্ল্যাব তালিকা',
      subtext: 'লক্ষ ও কোটি টাকার দ্রুত চার্ট',
      icon: Table,
      action: () => handleTabClick('quick'),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-xs sm:max-w-sm h-full shadow-2xl border-r border-slate-200 dark:border-zinc-800 flex flex-col justify-between animate-in slide-in-from-left duration-200">
        {/* Top Header in Menu */}
        <div>
          <div className="p-4 bg-emerald-800 dark:bg-emerald-950 text-white flex items-center justify-between border-b border-emerald-700/50">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 border border-emerald-400/30 flex items-center justify-center shrink-0 overflow-hidden shadow-inner p-1">
                {state.business.logo ? (
                  <img
                    src={state.business.logo}
                    alt="Logo"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Coins className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="font-extrabold text-sm sm:text-base leading-tight truncate">
                  {state.business.accountName || 'BT FT ACCOUNTING'}
                </h3>
                <p className="text-[11px] text-emerald-200 truncate mt-0.5">
                  {state.business.mobile}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-emerald-700/60 hover:bg-emerald-700 text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* User Profile Quick Banner */}
          {currentUser && (
            <div 
              onClick={() => {
                onOpenProprietor();
                onClose();
              }}
              className="p-3 bg-emerald-50/70 dark:bg-zinc-800/80 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between cursor-pointer hover:bg-emerald-100/50 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {currentUser.name ? currentUser.name[0] : 'U'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-zinc-100 truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                    {roleText} · <span className="font-mono">{currentUser.mobile}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
          )}

          {/* Navigation Links */}
          <div className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-300px)]">
            {/* Dedicated Panels Section */}
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-3 py-1 block">
              অ্যাডমিন ও এজেন্ট প্যানেল
            </span>

            <button
              type="button"
              onClick={() => handlePanelClick('admin')}
              className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-xl bg-slate-900 dark:bg-zinc-800 text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate leading-tight">এডমিন প্যানেল</div>
                  <div className="text-[10px] text-slate-400 truncate">এজেন্ট, ওয়ালেট ও অর্ডার নিয়ন্ত্রণ</div>
                </div>
              </div>
              {(pendingBd + pendingIn) > 0 && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 tabular-nums">
                  {pendingBd + pendingIn}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handlePanelClick('bd_mfs')}
              className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate leading-tight">বাংলাদেশী MFS এজেন্ট</div>
                  <div className="text-[10px] text-slate-400 truncate">বিকাশ, নগদ, রকেট, উপায়, সেলফিন</div>
                </div>
              </div>
              {pendingBd > 0 && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {pendingBd}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handlePanelClick('in_agent')}
              className="w-full flex items-center justify-between p-2.5 rounded-2xl text-left text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  <Globe2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate leading-tight">ইন্ডিয়ান এজেন্ট প্যানেল</div>
                  <div className="text-[10px] text-slate-400 truncate">ভারতীয় ব্যাংক, UPI, IMPS ও INR</div>
                </div>
              </div>
              {pendingIn > 0 && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 tabular-nums">
                  {pendingIn}
                </span>
              )}
            </button>

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-3 pt-3 pb-1 block">
              প্রধান মেনু
            </span>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm font-bold'
                      : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`p-1.5 rounded-xl ${
                      isActive ? 'bg-emerald-700 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate leading-tight">
                        {item.label}
                      </div>
                      <div className={`text-[10px] truncate ${isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-zinc-500'}`}>
                        {item.subtext}
                      </div>
                    </div>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md tabular-nums ${
                      isActive ? 'bg-emerald-800 text-white' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 px-3 pt-3 pb-1 block">
              সেটিংস ও প্রশাসন
            </span>

            {/* Profile & Proprietor link */}
            <button
              type="button"
              onClick={() => {
                onOpenProprietor();
                onClose();
              }}
              className="w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left transition-all"
            >
              <div className="p-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                  প্রোফাইল ও সত্তাধিকারী
                </div>
                <div className="text-[10px] text-slate-400">
                  প্রতিষ্ঠান ও সত্তাধিকারীর তথ্য
                </div>
              </div>
            </button>

            {/* Logo Upload Button */}
            <button
              type="button"
              onClick={() => {
                onOpenLogoUpload();
                onClose();
              }}
              className="w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left transition-all"
            >
              <div className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                  লোগো আপলোড ও পরিবর্তন
                </div>
                <div className="text-[10px] text-slate-400">
                  কাস্টম ব্র্যান্ড লোগো সেট করুন
                </div>
              </div>
            </button>

            {/* Backup & Restore */}
            <button
              type="button"
              onClick={() => {
                onOpenBackup();
                onClose();
              }}
              className="w-full flex items-center gap-2.5 p-2.5 rounded-2xl text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 text-left transition-all"
            >
              <div className="p-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                <Database className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                  ডাটা ব্যাকআপ ও রিস্টোর
                </div>
                <div className="text-[10px] text-slate-400">
                  JSON ডাটা সেভ ও ট্রান্সফার
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Footer actions in Drawer */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 space-y-2">
          {/* Theme switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-300"
          >
            <div className="flex items-center gap-2">
              {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-emerald-600" />}
              <span>{state.theme === 'dark' ? 'লাইট মোড অন করুন' : 'ডার্ক মোড অন করুন'}</span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400">টগল</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-300 font-bold text-xs transition-all border border-rose-200 dark:border-rose-900"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট করুন</span>
          </button>
        </div>
      </div>

      {/* Outside click detector */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
