import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  TrendingDown, 
  Save, 
  RotateCcw, 
  Plus, 
  Search, 
  Check, 
  AlertCircle, 
  Clock, 
  Layers,
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';
import { 
  formatCurrency, 
  formatDateTime, 
  parseNum 
} from '../utils/numberUtils';
import { Currency } from '../types';

export const RatesTab: React.FC = () => {
  const { 
    state, 
    allCurrencies, 
    updateRate, 
    resetAllRatesToBenchmark, 
    addCustomCurrency 
  } = useApp();

  const [search, setSearch] = useState('');
  const [editingRates, setEditingRates] = useState<Record<string, { buy: string; sell: string }>>(() => {
    const init: Record<string, { buy: string; sell: string }> = {};
    allCurrencies.forEach((c) => {
      if (c.code !== 'BDT') {
        const r = state.rates[c.code] || { buy: 0, sell: 0 };
        init[c.code] = {
          buy: r.buy ? r.buy.toString() : '',
          sell: r.sell ? r.sell.toString() : '',
        };
      }
    });
    return init;
  });

  const [saveStatus, setSaveStatus] = useState<Record<string, string>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newSymbol, setNewSymbol] = useState('');
  const [newFlag, setNewFlag] = useState('🌐');
  const [newBuy, setNewBuy] = useState('');
  const [newSell, setNewSell] = useState('');
  const [newPerHundred, setNewPerHundred] = useState(false);
  const [addError, setAddError] = useState('');

  // Handle single currency save
  const handleSaveRate = (code: string) => {
    const r = editingRates[code];
    if (!r) return;
    const buyVal = parseNum(r.buy);
    const sellVal = parseNum(r.sell);

    if (isNaN(buyVal) || buyVal <= 0 || isNaN(sellVal) || sellVal <= 0) {
      setSaveStatus(prev => ({ ...prev, [code]: 'ভুল রেট! সঠিক সংখ্যা লিখুন' }));
      return;
    }

    updateRate(code, buyVal, sellVal);
    setSaveStatus(prev => ({ ...prev, [code]: 'সংরক্ষিত!' }));
    setTimeout(() => {
      setSaveStatus(prev => {
        const next = { ...prev };
        delete next[code];
        return next;
      });
    }, 2500);
  };

  // Reset to benchmark
  const handleResetBenchmark = () => {
    if (confirm('আপনি কি সকল মুদ্রার রেট বাজার মানদণ্ড রেটে রূপান্তর করতে চান?')) {
      resetAllRatesToBenchmark();
      // update local inputs
      const next: Record<string, { buy: string; sell: string }> = {};
      allCurrencies.forEach((c) => {
        if (c.code !== 'BDT') {
          const r = state.rates[c.code];
          if (r) {
            next[c.code] = { buy: r.buy.toString(), sell: r.sell.toString() };
          }
        }
      });
      setEditingRates(next);
    }
  };

  // Add custom currency
  const handleAddCurrency = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    const name = newName.trim();
    const buy = parseNum(newBuy);
    const sell = parseNum(newSell);

    if (!code || !name) {
      setAddError('মুদ্রার কোড ও নাম আবশ্যক');
      return;
    }
    if (isNaN(buy) || buy <= 0 || isNaN(sell) || sell <= 0) {
      setAddError('কেনা ও বেচা রেট সঠিকভাবে পূরণ করুন');
      return;
    }

    const newCurr: Currency = {
      code,
      name,
      symbol: newSymbol.trim() || code,
      flag: newFlag.trim() || '🌐',
      perHundred: newPerHundred,
      country: name,
    };

    addCustomCurrency(newCurr, buy, sell);
    setEditingRates(prev => ({
      ...prev,
      [code]: { buy: buy.toString(), sell: sell.toString() },
    }));

    setShowAddModal(false);
    setNewCode('');
    setNewName('');
    setNewSymbol('');
    setNewBuy('');
    setNewSell('');
    setNewPerHundred(false);
    setAddError('');
  };

  const filteredCurrencies = allCurrencies
    .filter((c) => c.code !== 'BDT')
    .filter((c) => {
      const q = search.toLowerCase();
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>মুদ্রা বিনিময় রেট বোর্ড (Exchange Rates)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              প্রতিটি মুদ্রার কেনা ও বেচা রেট কাস্টমাইজ করুন এবং স্প্রেড বিশ্লেষণ করুন
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetBenchmark}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold transition-all border border-slate-200 dark:border-zinc-700"
              title="ডিফল্ট বাজার রেটে রিসেট করুন"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>বাজার রেট রিস্টোর</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন মুদ্রা</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-3 relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="মুদ্রার নাম বা কোড দিয়ে খুঁজুন (যেমন: USD, রিয়াল, রিংগিত...)"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Currency Rate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredCurrencies.map((curr) => {
          const currentInput = editingRates[curr.code] || {
            buy: state.rates[curr.code]?.buy?.toString() || '',
            sell: state.rates[curr.code]?.sell?.toString() || '',
          };

          const buyNum = parseNum(currentInput.buy);
          const sellNum = parseNum(currentInput.sell);
          const spread = !isNaN(sellNum) && !isNaN(buyNum) ? sellNum - buyNum : 0;
          const status = saveStatus[curr.code];
          const stamp = state.stamps[curr.code];

          return (
            <div
              key={curr.code}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-800/60 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Currency Title & Flag */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl" role="img" aria-label={curr.country}>
                      {curr.flag}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-sm text-slate-800 dark:text-zinc-100">
                          {curr.code}
                        </span>
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.2 rounded-full border border-emerald-200 dark:border-emerald-900">
                          {curr.symbol}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                        {curr.name}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 block">
                      {curr.perHundred ? '১০০ টাকা = ? মুদ্রা' : '১ মুদ্রা = ? টাকা'}
                    </span>
                    {spread !== 0 && (
                      <span className={`text-[11px] font-bold ${spread > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                        স্প্রেড: {formatCurrency(spread, state.numeralLang, 2)} ৳
                      </span>
                    )}
                  </div>
                </div>

                {/* Input Fields */}
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="bg-slate-50 dark:bg-zinc-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-zinc-700/80 focus-within:border-emerald-500">
                    <label className="flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      <TrendingDown className="w-3 h-3 text-emerald-500" />
                      <span>কেনা রেট (Buy)</span>
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={currentInput.buy}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingRates((prev) => ({
                          ...prev,
                          [curr.code]: { ...prev[curr.code], buy: val },
                        }));
                      }}
                      placeholder="0.00"
                      className="w-full bg-transparent font-extrabold text-base text-slate-800 dark:text-zinc-100 focus:outline-none"
                    />
                  </div>

                  <div className="bg-slate-50 dark:bg-zinc-800/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-zinc-700/80 focus-within:border-emerald-500">
                    <label className="flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      <TrendingUp className="w-3 h-3 text-emerald-500" />
                      <span>বেচা রেট (Sell)</span>
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={currentInput.sell}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingRates((prev) => ({
                          ...prev,
                          [curr.code]: { ...prev[curr.code], sell: val },
                        }));
                      }}
                      placeholder="0.00"
                      className="w-full bg-transparent font-extrabold text-base text-slate-800 dark:text-zinc-100 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Card Footer: Timestamp & Save Button */}
              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500 truncate">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {stamp ? formatDateTime(stamp, state.numeralLang) : 'আপডেট করা হয়নি'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {status && (
                    <span className={`text-[11px] font-bold ${status.includes('ভুল') ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {status}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSaveRate(curr.code)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm active:scale-95"
                  >
                    <Save className="w-3 h-3" />
                    <span>সেভ</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Currency Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-500" />
                <span>নতুন মুদ্রা যুক্ত করুন</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            {addError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 text-xs font-medium flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{addError}</span>
              </div>
            )}

            <form onSubmit={handleAddCurrency} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    মুদ্রা কোড (৩ অক্ষর)
                  </label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    placeholder="যেমন: CNY, QAR"
                    maxLength={5}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    পতাকা ইমোজি
                  </label>
                  <input
                    type="text"
                    value={newFlag}
                    onChange={(e) => setNewFlag(e.target.value)}
                    placeholder="যেমন: 🇨🇳, 🇶🇦"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                  মুদ্রার নাম (বাংলায়)
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="যেমন: চাইনিজ ইউয়ান, কাতারি রিয়াল"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                  প্রতীক / সিম্বল (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  placeholder="যেমন: ¥, QR"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    কেনা রেট (Buy)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newBuy}
                    onChange={(e) => setNewBuy(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    বেচা রেট (Sell)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newSell}
                    onChange={(e) => setNewSell(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="perHundred"
                  checked={newPerHundred}
                  onChange={(e) => setNewPerHundred(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <label htmlFor="perHundred" className="text-slate-700 dark:text-zinc-300 font-medium">
                  ১০০ টাকার ফরম্যাট (যেমন: ১০০ টাকা = ? রুপি)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 font-semibold"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
