import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ArrowUpDown, 
  Percent, 
  Coins, 
  TrendingUp, 
  TrendingDown, 
  Copy, 
  Check, 
  SendHorizontal, 
  FileText, 
  Calculator,
  Info,
  Sparkles
} from 'lucide-react';
import { 
  formatCurrency, 
  parseNum, 
  safeNum, 
  toEnglishDigits 
} from '../utils/numberUtils';

interface ConverterTabProps {
  onSendToTransfer: (data: {
    bdtAmount: number;
    foreignAmt?: number;
    foreignCurr?: string;
    rate?: number;
    fee?: number;
  }) => void;
  onOpenReceipt: (data: {
    from: string;
    to: string;
    fromAmt: number;
    toAmt: number;
    bdtAmt: number;
    rate: number;
    commissionPct: number;
    fixedFee: number;
    totalFee: number;
    totalBdt: number;
    mode: 'sell' | 'buy';
    profit?: number;
  }) => void;
}

export const ConverterTab: React.FC<ConverterTabProps> = ({ 
  onSendToTransfer, 
  onOpenReceipt 
}) => {
  const { 
    state, 
    allCurrencies, 
    currentMode, 
    setMode, 
    setFromCurrency, 
    setToCurrency, 
    swapCurrencies, 
    convert, 
    toBDT, 
    getEffectiveRate,
    getCurrency
  } = useApp();

  const [inputA, setInputA] = useState<string>('100');
  const [inputB, setInputB] = useState<string>('');
  const [lastEdited, setLastEdited] = useState<'a' | 'b'>('a');
  const [pctCommission, setPctCommission] = useState<string>('0');
  const [fixedCharge, setFixedCharge] = useState<string>('0');
  const [copied, setCopied] = useState<boolean>(false);

  const fromCurr = getCurrency(state.from);
  const toCurr = getCurrency(state.to);

  // Recalculate values whenever rates, mode, currencies, or input changes
  useEffect(() => {
    if (lastEdited === 'a') {
      const valA = parseNum(inputA);
      if (isNaN(valA) || valA === 0) {
        setInputB('');
      } else {
        const res = convert(valA, state.from, state.to, currentMode);
        setInputB(res !== null ? (Math.round(res * 100) / 100).toString() : '');
      }
    } else {
      const valB = parseNum(inputB);
      if (isNaN(valB) || valB === 0) {
        setInputA('');
      } else {
        const res = convert(valB, state.to, state.from, currentMode);
        setInputA(res !== null ? (Math.round(res * 100) / 100).toString() : '');
      }
    }
  }, [inputA, inputB, lastEdited, state.from, state.to, currentMode, state.rates]);

  const handleInputAChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLastEdited('a');
    setInputA(e.target.value);
  };

  const handleInputBChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLastEdited('b');
    setInputB(e.target.value);
  };

  const handleSwap = () => {
    swapCurrencies();
    setLastEdited('a');
    setInputA(inputB || '0');
  };

  // Calculation breakdowns
  const parsedA = parseNum(inputA);
  const parsedB = parseNum(inputB);
  const validCalculation = !isNaN(parsedA) && parsedA > 0;

  // Amount in BDT
  const bdtBaseAmount = validCalculation ? toBDT(state.from, parsedA, currentMode) : null;
  const pct = safeNum(pctCommission);
  const fixed = safeNum(fixedCharge);

  const commissionAmount = bdtBaseAmount !== null ? (bdtBaseAmount * pct) / 100 + fixed : 0;
  const totalWithCommission = bdtBaseAmount !== null ? bdtBaseAmount + commissionAmount : 0;

  // Profit calculation logic (কেনা-বেচা রেটের পার্থক্য + কমিশন)
  let spreadProfit = 0;
  let canCalculateSpread = false;

  if (validCalculation && state.from !== state.to) {
    let ok = true;
    let tempSpread = 0;

    const pairs: [string, number][] = [
      [state.from, parsedA],
      [state.to, parsedB || 0],
    ];

    pairs.forEach(([code, amt]) => {
      if (code === 'BDT') return;
      const rSell = toBDT(code, amt, 'sell');
      const rBuy = toBDT(code, amt, 'buy');
      if (rSell === null || rBuy === null) {
        ok = false;
      } else {
        tempSpread += (rSell - rBuy);
      }
    });

    if (ok) {
      canCalculateSpread = true;
      spreadProfit = tempSpread;
    }
  }

  const totalProfit = spreadProfit + commissionAmount;

  // Active rate for current pair
  const activeRate = getEffectiveRate(state.from !== 'BDT' ? state.from : state.to, currentMode);

  // Rate label explanation
  const getRateDisplayText = () => {
    const target = state.from !== 'BDT' ? fromCurr : toCurr;
    if (target.code === 'BDT') return '১ BDT = ১ BDT';
    const rate = getEffectiveRate(target.code, currentMode);
    if (!rate) return 'রেট সেট করা নেই';
    
    if (target.perHundred) {
      return `১০০ টাকা = ${formatCurrency(rate, state.numeralLang, 2)} ${target.symbol} ${target.name}`;
    }
    return `১ ${target.symbol} ${target.code} = ${formatCurrency(rate, state.numeralLang, 2)} টাকা`;
  };

  // Copy summary to clipboard for WhatsApp or memo
  const handleCopySummary = () => {
    if (!validCalculation || bdtBaseAmount === null) return;
    
    const lines = [
      `💱 মুদ্রা রূপান্তর বিবরণী:`,
      `━━━━━━━━━━━━━━━━━`,
      `${formatCurrency(parsedA, state.numeralLang)} ${fromCurr.code} (${fromCurr.name}) = ${formatCurrency(parsedB, state.numeralLang)} ${toCurr.code} (${toCurr.name})`,
      `প্রযোজ্য রেট: ${getRateDisplayText()}`,
      `রেট মোড: ${currentMode === 'buy' ? 'কেনা রেট (Buy)' : 'বেচা রেট (Sell)'}`,
      `টাকার সমতুল্য: ${formatCurrency(bdtBaseAmount, state.numeralLang)} টাকা`,
    ];

    if (commissionAmount > 0) {
      lines.push(`কমিশন/ফি: ${formatCurrency(commissionAmount, state.numeralLang)} টাকা`);
      lines.push(`সর্বমোট প্রদেয়: ${formatCurrency(totalWithCommission, state.numeralLang)} টাকা`);
    }

    if (state.account) {
      lines.push(`প্রতিষ্ঠান: ${state.account}`);
    }

    const text = lines.join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle transfer push
  const handlePushToTransfer = () => {
    if (!validCalculation || bdtBaseAmount === null) return;
    onSendToTransfer({
      bdtAmount: Math.round(totalWithCommission || bdtBaseAmount),
      foreignAmt: state.from !== 'BDT' ? parsedA : parsedB,
      foreignCurr: state.from !== 'BDT' ? state.from : state.to,
      rate: activeRate || undefined,
      fee: commissionAmount > 0 ? commissionAmount : undefined,
    });
  };

  const handleOpenReceiptModal = () => {
    if (!validCalculation || bdtBaseAmount === null) return;
    onOpenReceipt({
      from: state.from,
      to: state.to,
      fromAmt: parsedA,
      toAmt: parsedB || 0,
      bdtAmt: bdtBaseAmount,
      rate: activeRate || 1,
      commissionPct: pct,
      fixedFee: fixed,
      totalFee: commissionAmount,
      totalBdt: totalWithCommission,
      mode: currentMode,
      profit: totalProfit,
    });
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Rate Mode Toggle: Buy vs Sell */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-bold text-slate-800 dark:text-zinc-100">
              রেট মোড নির্ধারণ করুন
            </span>
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            {getRateDisplayText()}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-zinc-800/60 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('buy')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all ${
              currentMode === 'buy'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            <span>কেনা রেট (Buy)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('sell')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all ${
              currentMode === 'sell'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>বেচা রেট (Sell)</span>
          </button>
        </div>
      </div>

      {/* Main Conversion Cards */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-zinc-800 space-y-3">
        {/* Field A: From Currency */}
        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border-2 border-emerald-500/20 focus-within:border-emerald-500 rounded-2xl p-3.5 transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              যে মুদ্রা থেকে রূপান্তর করবেন (From)
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              {fromCurr.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <select
                value={state.from}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="appearance-none bg-white dark:bg-zinc-800 border border-emerald-300 dark:border-emerald-800 text-slate-800 dark:text-zinc-100 font-bold text-sm rounded-xl py-2 pl-3 pr-8 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                {allCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} - {c.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                <ArrowUpDown className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex-1 relative">
              <input
                type="text"
                inputMode="decimal"
                value={inputA}
                onChange={handleInputAChange}
                placeholder="0.00"
                className="w-full bg-transparent text-right font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-zinc-100 tracking-tight focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center -my-1 relative z-10">
          <button
            type="button"
            onClick={handleSwap}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/80 hover:bg-emerald-200 dark:hover:bg-emerald-800 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700/60 text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95"
            title="মুদ্রা অদলবদল করুন"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>অদলবদল (Swap)</span>
          </button>
        </div>

        {/* Field B: To Currency */}
        <div className="bg-amber-50/70 dark:bg-amber-950/20 border-2 border-amber-500/20 focus-within:border-amber-500 rounded-2xl p-3.5 transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-amber-900 dark:text-amber-300">
              যে মুদ্রায় রূপান্তর হবে (To)
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              {toCurr.name}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <select
                value={state.to}
                onChange={(e) => setToCurrency(e.target.value)}
                className="appearance-none bg-white dark:bg-zinc-800 border border-amber-300 dark:border-amber-800 text-slate-800 dark:text-zinc-100 font-bold text-sm rounded-xl py-2 pl-3 pr-8 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
              >
                {allCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} - {c.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                <ArrowUpDown className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="flex-1 relative">
              <input
                type="text"
                inputMode="decimal"
                value={inputB}
                onChange={handleInputBChange}
                placeholder="0.00"
                className="w-full bg-transparent text-right font-extrabold text-2xl sm:text-3xl text-amber-950 dark:text-amber-200 tracking-tight focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Preset Amount Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5 text-xs">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 whitespace-nowrap">
            শর্টকাট:
          </span>
          {[100, 500, 1000, 5000, 10000, 50000, 100000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => {
                setLastEdited('a');
                setInputA(amt.toString());
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap transition-colors"
            >
              {formatCurrency(amt, state.numeralLang, 0)}
            </button>
          ))}
        </div>

        {/* Commission & Fixed Fee */}
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  কমিশন (%)
                </label>
                <div className="flex gap-1">
                  {['0', '0.5', '1', '1.5', '2'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPctCommission(p)}
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        pctCommission === p
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      {p}%
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  value={pctCommission}
                  onChange={(e) => setPctCommission(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 rounded-xl text-sm font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Percent className="w-3.5 h-3.5 absolute right-3 top-3 text-slate-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  ফিক্সড চার্জ (টাকা)
                </label>
                <div className="flex gap-1">
                  {['0', '50', '100', '200'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFixedCharge(f)}
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        fixedCharge === f
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      {f}৳
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  value={fixedCharge}
                  onChange={(e) => setFixedCharge(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 rounded-xl text-sm font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">
                  ৳
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Summary Box */}
        {validCalculation && bdtBaseAmount !== null && (
          <div className="mt-4 pt-3 border-t border-dashed border-slate-200 dark:border-zinc-700 space-y-2 text-sm">
            <div className="flex justify-between items-center text-slate-600 dark:text-zinc-400">
              <span>টাকার সমতুল্য (মূল হিসেব):</span>
              <span className="font-bold text-slate-800 dark:text-zinc-200">
                {formatCurrency(bdtBaseAmount, state.numeralLang)} ৳
              </span>
            </div>

            {(pct > 0 || fixed > 0) && (
              <div className="flex justify-between items-center text-slate-600 dark:text-zinc-400">
                <span>কমিশন ও অতিরিক্ত ফি:</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  + {formatCurrency(commissionAmount, state.numeralLang)} ৳
                </span>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-zinc-800 text-base font-extrabold text-emerald-700 dark:text-emerald-400">
              <span>সর্বমোট প্রদেয় / প্রাপ্য:</span>
              <span className="text-xl tracking-tight">
                {formatCurrency(totalWithCommission, state.numeralLang)} ৳
              </span>
            </div>

            {/* Profit Simulation Box (লাভের হিসাব) */}
            <div className="mt-3 p-3 bg-slate-50 dark:bg-zinc-800/70 rounded-xl border border-slate-200/80 dark:border-zinc-700/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-zinc-300 mb-2">
                <Coins className="w-3.5 h-3.5 text-emerald-500" />
                <span>ব্যবসায়িক লাভ-ক্ষতির বিশ্লেষণ (Profit / Spread)</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                  <span>কেনা-বেচা রেটের পার্থক্য থেকে:</span>
                  {canCalculateSpread ? (
                    <span className={`font-bold ${spreadProfit < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {spreadProfit > 0 ? '+' : ''}{formatCurrency(spreadProfit, state.numeralLang)} ৳
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">উভয় রেট প্রয়োজন</span>
                  )}
                </div>

                <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                  <span>কমিশন ও সার্ভিস চার্জ থেকে:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    +{formatCurrency(commissionAmount, state.numeralLang)} ৳
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1.5 border-t border-slate-200 dark:border-zinc-700 font-bold text-sm">
                  <span className="text-slate-800 dark:text-zinc-200">নিট সর্বমোট লাভ (Net Profit):</span>
                  <span className={`px-2 py-0.5 rounded-lg text-sm font-extrabold ${
                    totalProfit < 0
                      ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                  }`}>
                    {totalProfit > 0 ? '+' : ''}{formatCurrency(totalProfit, state.numeralLang)} ৳
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'কপি হয়েছে' : 'কপি সারাংশ'}</span>
              </button>

              <button
                type="button"
                onClick={handleOpenReceiptModal}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-100 dark:bg-amber-950/80 hover:bg-amber-200 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 text-xs font-bold transition-all"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>রসিদ / মেমো তৈরি</span>
              </button>

              <button
                type="button"
                onClick={handlePushToTransfer}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all"
              >
                <SendHorizontal className="w-3.5 h-3.5" />
                <span>ট্রান্সফারে পাঠান</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
