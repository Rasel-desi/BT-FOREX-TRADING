import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Banknote, 
  Calculator, 
  Layers, 
  Table, 
  Image as ImageIcon, 
  Plus, 
  ArrowRight, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Building2, 
  Phone, 
  CheckCircle2, 
  Sparkles,
  Calendar,
  Globe2,
  FileText,
  UserCheck,
  BookOpen,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { 
  formatCurrency
} from '../utils/numberUtils';
import { PanelSection } from './AgentPanelsHub';

interface HomeDashboardTabProps {
  onNavigate: (tab: 'home' | 'tally' | 'panels' | 'transfers' | 'converter' | 'rates' | 'quick') => void;
  onOpenPanel?: (panel: PanelSection) => void;
  onOpenNewTransfer: () => void;
  onOpenLogoUpload: () => void;
  onOpenProprietor: () => void;
  onViewReceipt: (record: any) => void;
}

export const HomeDashboardTab: React.FC<HomeDashboardTabProps> = ({
  onNavigate,
  onOpenPanel,
  onOpenProprietor,
  onViewReceipt,
}) => {
  const { state, agentOrders } = useApp();

  const totalCount = state.transfers?.length || 0;
  const totalBdt = (state.transfers || []).reduce((sum, item) => sum + (item.amt || 0), 0);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayBdt = (state.transfers || [])
    .filter((item) => (item.ts || '').startsWith(todayStr))
    .reduce((sum, item) => sum + (item.amt || 0), 0);

  const recentTransfers = (state.transfers || []).slice(0, 4);

  // Agent Panel Metrics
  const bdAgentsCount = (state.users || []).filter((u) => u.role === 'bd_mfs_agent').length;
  const inAgentsCount = (state.users || []).filter((u) => u.role === 'in_agent').length;
  const pendingBdOrders = (agentOrders || []).filter((o) => o.panelType === 'bd_mfs' && o.status === 'pending').length;
  const pendingInOrders = (agentOrders || []).filter((o) => o.panelType === 'in_agent' && o.status === 'pending').length;

  // Party Ledger calculations
  const parties = state.parties || [];
  const totalReceivable = parties
    .filter(p => p.currentBalance > 0)
    .reduce((sum, p) => sum + p.currentBalance, 0);

  const totalPayable = parties
    .filter(p => p.currentBalance < 0)
    .reduce((sum, p) => sum + Math.abs(p.currentBalance), 0);

  // Top currencies for quick ticker
  const topCurrencies = ['USD', 'INR', 'SAR', 'AED', 'MYR', 'KWD'];

  const openPanel = (panel: PanelSection) => {
    if (onOpenPanel) onOpenPanel(panel);
    else onNavigate('panels');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Party Account Hero (পার্টির হিসাব) */}
      <div 
        onClick={() => onNavigate('tally')}
        className="bg-gradient-to-r from-red-900 via-rose-800 to-red-900 rounded-3xl p-4 sm:p-5 text-white shadow-md cursor-pointer hover:shadow-lg transition-all group"
      >
        <div className="flex items-center justify-between pb-3 border-b border-white/20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base leading-tight">
                পার্টির হিসাব
              </h3>
              <p className="text-[11px] text-rose-200">
                কাস্টমার ও সাপ্লায়ারের বাকির খতিয়ান · {formatCurrency(parties.length, state.numeralLang, 0)} টি পার্টি
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold bg-white/20 group-hover:bg-white/30 px-3 py-1 rounded-full transition-colors">
            <span>ড্যাশবোর্ড</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        <div className="grid grid-cols-2 divide-x divide-white/20 pt-3 text-center">
          <div>
            <div className="text-xl sm:text-2xl font-black text-rose-200 tabular-nums">
              {formatCurrency(totalReceivable, state.numeralLang, 0)} ৳
            </div>
            <div className="text-xs font-bold text-white/90 mt-0.5">
              মোট পাবো (বকেয়া)
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-emerald-200 tabular-nums">
              {formatCurrency(totalPayable, state.numeralLang, 0)} ৳
            </div>
            <div className="text-xs font-bold text-white/90 mt-0.5">
              মোট দেবো (দেনা)
            </div>
          </div>
        </div>
      </div>

      {/* 3-Panel Access Strip: Admin, BD MFS Agent, Indian Agent */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => openPanel('admin')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-zinc-600 transition-all text-left group flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-zinc-800 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              এডমিন প্যানেল
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              মোট এজেন্ট {formatCurrency(bdAgentsCount + inAgentsCount, state.numeralLang, 0)} · পেন্ডিং {formatCurrency(pendingBdOrders + pendingInOrders, state.numeralLang, 0)}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openPanel('bd_mfs')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all text-left group flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              বাংলাদেশী MFS এজেন্ট
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              বিকাশ · নগদ · রকেট · পেন্ডিং {formatCurrency(pendingBdOrders, state.numeralLang, 0)}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => openPanel('in_agent')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all text-left group flex flex-col justify-between gap-2.5"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Globe2 className="w-4 h-4" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              ইন্ডিয়ান এজেন্ট প্যানেল
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              ভারতীয় ব্যাংক · UPI · পেন্ডিং {formatCurrency(pendingInOrders, state.numeralLang, 0)}
            </div>
          </div>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block mb-1">
            আজকের লেনদেন
          </span>
          <div className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400">
            {formatCurrency(todayBdt, state.numeralLang)} ৳
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block mb-1">
            সর্বমোট ভলিউম
          </span>
          <div className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400">
            {formatCurrency(totalBdt, state.numeralLang)} ৳
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block mb-1">
            মোট সম্পন্ন রেকর্ড
          </span>
          <div className="text-base sm:text-lg font-black text-slate-900 dark:text-zinc-100">
            {formatCurrency(totalCount, state.numeralLang, 0)} টি
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-3.5 shadow-sm border border-slate-200 dark:border-zinc-800">
          <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block mb-1">
            সক্রিয় মুদ্রা সংখ্যা
          </span>
          <div className="text-base sm:text-lg font-black text-blue-600 dark:text-blue-400">
            {formatCurrency(state.customCurrencies?.length ? 32 + state.customCurrencies.length : 32, state.numeralLang, 0)} টি
          </div>
        </div>
      </div>

      {/* 4 Quick Action Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Module 1: Fund Transfer */}
        <div 
          onClick={() => onNavigate('transfers')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer group flex items-start justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
              <Banknote className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                ফান্ড ট্রান্সফার ও খতিয়ান
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                বাংলাদেশ ও ভারতের ব্যাংক ট্রান্সফার, স্লিপ আপলোড ও ক্যাশ মেমো
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all mt-1" />
        </div>

        {/* Module 2: Currency Converter */}
        <div 
          onClick={() => onNavigate('converter')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer group flex items-start justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                BT FT মুদ্রা কনভার্টার
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                কেনা-বেচা রেট, কমিশন ও তাৎক্ষণিক মুনাফা (Profit) ক্যালকুলেটর
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all mt-1" />
        </div>

        {/* Module 3: Exchange Rates */}
        <div 
          onClick={() => onNavigate('rates')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer group flex items-start justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                লাইভ ও কাস্টম রেট বোর্ড
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                সকল দেশের মুদ্রার রেট পরিবর্তন ও স্প্রেড মার্জিন নিয়ন্ত্রণ
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all mt-1" />
        </div>

        {/* Module 4: Quick Reference Table */}
        <div 
          onClick={() => onNavigate('quick')}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all cursor-pointer group flex items-start justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 group-hover:scale-105 transition-transform">
              <Table className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-zinc-100 group-hover:text-emerald-600 transition-colors">
                দ্রুত হিসাবের স্ল্যাব তালিকা
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                ১০ হাজার থেকে ১০ কোটি টাকা পর্যন্ত তাৎক্ষণিক রেফারেন্স তালিকা
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all mt-1" />
        </div>
      </div>

      {/* Currency Exchange Snapshot Ticker */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-zinc-100">
              শীর্ষ মুদ্রা বিনিময় রেট (Current Benchmarks)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rates')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            সব দেখুন →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {topCurrencies.map((code) => {
            const r = state.rates[code];
            const isPerHundred = code === 'INR';
            return (
              <div 
                key={code}
                onClick={() => onNavigate('converter')}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 text-center cursor-pointer hover:border-emerald-400 transition-all"
              >
                <span className="font-extrabold text-xs text-slate-800 dark:text-zinc-200 block">
                  {code}
                </span>
                <span className="text-[10px] text-slate-400 block">
                  {isPerHundred ? '১০০ ৳ =' : '১ ' + code + ' ='}
                </span>
                <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 mt-0.5 block">
                  {r ? formatCurrency(r.sell, state.numeralLang, 2) : '—'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transfers & Proprietor Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Recent Transfers (2 columns) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Banknote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-zinc-100">
                সাম্প্রতিক ফান্ড ট্রান্সফার লেনদেন
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transfers')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              সকল ট্রান্সফার ({totalCount}) →
            </button>
          </div>

          {recentTransfers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              এখনো কোনো ট্রান্সফার সম্পন্ন হয়নি।
            </div>
          ) : (
            <div className="space-y-2">
              {recentTransfers.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700/70 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-xs text-slate-900 dark:text-zinc-100">
                        {item.type === 'bank' ? item.bank : item.type === 'mobile' ? item.svc : 'নগদ'}
                      </span>
                      {item.bankCountry === 'IN' && (
                        <span className="text-[10px] px-1.5 bg-slate-200 dark:bg-zinc-700 rounded font-bold">
                          🇮🇳 ভারত
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 truncate">
                        • {item.recipientName || item.customerName || item.bankAcctName || 'নামহীন'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {item.txn}
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div className="font-black text-xs text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(item.amt, state.numeralLang)} ৳
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewReceipt(item)}
                      className="p-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700"
                      title="রসিদ দেখুন"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Proprietor & Hotline Card (1 column) */}
        <div className="bg-emerald-50/70 dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-emerald-200 dark:border-zinc-800 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <UserCheck className="w-4 h-4" />
              <span>সত্তাধিকারীর তথ্য ও সাপোর্ট</span>
            </div>

            <div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                {state.business.proprietorName}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                {state.business.proprietorDesignation}
              </p>
            </div>

            <div className="text-xs text-slate-600 dark:text-zinc-300 space-y-1">
              <div>হটলাইন: <strong>{state.business.proprietorPhone}</strong></div>
              <div>ইমেইল: <strong>{state.business.proprietorEmail}</strong></div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProprietor}
            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all text-center"
          >
            সম্পূর্ণ প্রোফাইল দেখুন
          </button>
        </div>
      </div>
    </div>
  );
};
