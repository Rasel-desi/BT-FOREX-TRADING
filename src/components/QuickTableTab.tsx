import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Table, 
  ArrowUpDown, 
  Copy, 
  Check, 
  Sparkles, 
  Calculator,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { 
  formatCurrency, 
  parseNum, 
  toBengaliDigits 
} from '../utils/numberUtils';

export const QuickTableTab: React.FC = () => {
  const { 
    state, 
    allCurrencies, 
    currentMode, 
    setMode, 
    convert, 
    getCurrency,
    setFromCurrency,
    setToCurrency,
    swapCurrencies
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [customVal, setCustomVal] = useState<string>('75000');

  const fromCurr = getCurrency(state.from);
  const toCurr = getCurrency(state.to);

  const SLABS: [number, string][] = [
    [10000, '১০ হাজার'],
    [50000, '৫০ হাজার'],
    [100000, '১ লক্ষ'],
    [250000, '২.৫ লক্ষ'],
    [500000, '৫ লক্ষ'],
    [1000000, '১০ লক্ষ'],
    [2500000, '২৫ লক্ষ'],
    [5000000, '৫০ লক্ষ'],
    [10000000, '১ কোটি'],
    [50000000, '৫ কোটি'],
    [100000000, '১০ কোটি'],
  ];

  const handleCopyTable = () => {
    const lines = [
      `📊 দ্রুত হিসাব চার্ট (${fromCurr.code} ⇄ ${toCurr.code})`,
      `মোড: ${currentMode === 'buy' ? 'কেনা রেট' : 'বেচা রেট'}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━`,
    ];

    SLABS.forEach(([amt, label]) => {
      const converted = convert(amt, state.from, state.to, currentMode);
      lines.push(`${label} (${formatCurrency(amt, state.numeralLang, 0)} ${fromCurr.symbol}) = ${converted !== null ? formatCurrency(converted, state.numeralLang, 2) : '—'} ${toCurr.symbol}`);
    });

    if (state.account) {
      lines.push(`সৌজন্যে: ${state.account}`);
    }

    navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parsedCustom = parseNum(customVal);
  const customConverted = !isNaN(parsedCustom) && parsedCustom > 0
    ? convert(parsedCustom, state.from, state.to, currentMode)
    : null;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Controls Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>দ্রুত হিসাবের তালিকা (Quick Reference Matrix)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              লক্ষ ও কোটি টাকার স্ল্যাবের হিসাব এক নজরে দেখে নিন
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyTable}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold transition-all border border-slate-200 dark:border-zinc-700 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'তালিকা কপি হয়েছে' : 'সম্পূর্ণ তালিকা কপি'}</span>
          </button>
        </div>

        {/* Currency Pair and Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
          {/* From Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
              উৎস মুদ্রা (From)
            </label>
            <select
              value={state.from}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {allCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          {/* Swap & Mode */}
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={swapCurrencies}
              className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-zinc-700 shrink-0"
              title="মুদ্রা অদলবদল করুন"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>

            <div className="flex-1">
              <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
                রেট মোড
              </label>
              <div className="flex bg-slate-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs">
                <button
                  type="button"
                  onClick={() => setMode('buy')}
                  className={`flex-1 py-1 rounded-lg font-bold transition-all ${
                    currentMode === 'buy'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  কেনা
                </button>
                <button
                  type="button"
                  onClick={() => setMode('sell')}
                  className={`flex-1 py-1 rounded-lg font-bold transition-all ${
                    currentMode === 'sell'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  বেচা
                </button>
              </div>
            </div>
          </div>

          {/* To Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-zinc-400 mb-1">
              গন্তব্য মুদ্রা (To)
            </label>
            <select
              value={state.to}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {allCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom Quick Calculator Field */}
        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
              যেকোনো কাস্টম পরিমাণের তাৎক্ষণিক হিসাব:
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={customVal}
                onChange={(e) => setCustomVal(e.target.value)}
                placeholder="পরিমাণ দিন"
                className="w-32 sm:w-40 px-3 py-1.5 bg-white dark:bg-zinc-800 border border-emerald-300 dark:border-emerald-700 rounded-lg text-xs font-bold text-slate-900 dark:text-zinc-100 text-right focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="absolute left-2.5 top-2 text-[10px] font-bold text-slate-400">
                {fromCurr.symbol}
              </span>
            </div>

            <span className="text-xs font-bold text-slate-400">=</span>

            <div className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-emerald-300 dark:border-emerald-700 rounded-lg text-xs font-extrabold text-emerald-700 dark:text-emerald-300 min-w-32 text-right">
              {customConverted !== null ? (
                <span>{formatCurrency(customConverted, state.numeralLang, 2)} {toCurr.symbol}</span>
              ) : (
                '—'
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Slabs Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-slate-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-zinc-800/80 border-b border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300">
                <th className="py-3 px-4">
                  পরিমাণ (কথায় ও সংখ্যায়) - {fromCurr.flag} {fromCurr.code}
                </th>
                <th className="py-3 px-4 text-right">
                  সমতুল্য মান - {toCurr.flag} {toCurr.code} ({toCurr.name})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-xs sm:text-sm">
              {SLABS.map(([amt, label], idx) => {
                const converted = convert(amt, state.from, state.to, currentMode);
                const isEven = idx % 2 === 0;

                return (
                  <tr 
                    key={amt} 
                    className={`hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors ${
                      isEven ? 'bg-transparent' : 'bg-slate-50/40 dark:bg-zinc-800/20'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-zinc-100">
                          {label}
                        </span>
                        <span className="text-xs font-medium text-slate-400 dark:text-zinc-500">
                          ({formatCurrency(amt, state.numeralLang, 0)} {fromCurr.symbol})
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400 text-sm sm:text-base">
                      {converted !== null ? (
                        <span>
                          {formatCurrency(converted, state.numeralLang, 2)}{' '}
                          <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">
                            {toCurr.symbol}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
