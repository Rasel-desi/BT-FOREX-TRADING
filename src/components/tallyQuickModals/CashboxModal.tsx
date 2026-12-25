import React, { useState, useEffect } from 'react';
import { X, Archive, Plus, ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatBengaliPartyDateTime, parseNum } from '../../utils/numberUtils';

interface CashboxEntry {
  id: string;
  type: 'in' | 'out';
  amount: number;
  reason: string;
  ts: string;
}

const STORAGE_KEY = 'bt_ft_cashbox';

export const CashboxModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { state } = useApp();

  const [openingBalance, setOpeningBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_open');
      if (saved) return parseFloat(saved);
    } catch {}
    return 25000;
  });

  const [entries, setEntries] = useState<CashboxEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'cb_1', type: 'in', amount: 15000, reason: 'আকবর টি থেকে নগদ জমা', ts: new Date().toISOString() },
      { id: 'cb_2', type: 'out', amount: 3500, reason: 'দোকান ভাড়া ও বিদ্যুৎ বিল', ts: new Date().toISOString() },
      { id: 'cb_3', type: 'in', amount: 8200, reason: 'খুচরা নগদ বিক্রয়', ts: new Date().toISOString() },
    ];
  });

  const [showAdd, setShowAdd] = useState(false);
  const [type, setType] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      localStorage.setItem(STORAGE_KEY + '_open', openingBalance.toString());
    } catch {}
  }, [entries, openingBalance]);

  if (!isOpen) return null;

  const totalIn = entries.filter(e => e.type === 'in').reduce((sum, e) => sum + e.amount, 0);
  const totalOut = entries.filter(e => e.type === 'out').reduce((sum, e) => sum + e.amount, 0);
  const closingBalance = openingBalance + totalIn - totalOut;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseNum(amount);
    if (!amt || amt <= 0) return;

    const newEntry: CashboxEntry = {
      id: `cb_${Date.now()}`,
      type,
      amount: amt,
      reason: reason.trim() || (type === 'in' ? 'নগদ জমা' : 'নগদ খরচ'),
      ts: new Date().toISOString(),
    };

    setEntries(prev => [newEntry, ...prev]);
    setAmount('');
    setReason('');
    setShowAdd(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-orange-50/50 dark:bg-orange-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-900/60 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                দৈনিক ক্যাশবক্স হিসাব
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                ক্যাশ ইন, ক্যাশ আউট ও নগদ ক্যাশ ড্রয়ার ব্যালেন্স
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cash Status Cards */}
        <div className="p-4 bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-3 gap-2 text-center">
          <div className="p-2.5 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-700">
            <span className="text-[10px] font-bold text-slate-400 block">মোট ক্যাশ ইন (+)</span>
            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
              ৳ {formatCurrency(totalIn, state.numeralLang, 0)}
            </span>
          </div>

          <div className="p-2.5 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-700">
            <span className="text-[10px] font-bold text-slate-400 block">মোট ক্যাশ আউট (-)</span>
            <span className="text-sm font-black text-rose-600 dark:text-rose-400">
              ৳ {formatCurrency(totalOut, state.numeralLang, 0)}
            </span>
          </div>

          <div className="p-2.5 bg-orange-50/60 dark:bg-orange-950/40 rounded-xl border border-orange-200 dark:border-orange-800">
            <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 block">ক্যাশ ড্রয়ার স্থিতি</span>
            <span className="text-sm font-black text-orange-700 dark:text-orange-300">
              ৳ {formatCurrency(closingBalance, state.numeralLang, 0)}
            </span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-3 border-b border-slate-200 dark:border-zinc-800 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-600 dark:text-zinc-400">
            প্রারম্ভিক ক্যাশ: ৳ {formatCurrency(openingBalance, state.numeralLang, 0)}
          </span>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 py-1.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন ক্যাশ এন্ট্রি</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {showAdd && (
            <form onSubmit={handleAdd} className="p-3.5 bg-orange-50/40 dark:bg-orange-950/20 rounded-2xl border border-orange-200 dark:border-orange-900/50 space-y-2.5 mb-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('in')}
                  className={`py-1.5 rounded-xl font-bold text-xs border ${
                    type === 'in' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  + ক্যাশ ইন (জমা)
                </button>
                <button
                  type="button"
                  onClick={() => setType('out')}
                  className={`py-1.5 rounded-xl font-bold text-xs border ${
                    type === 'out' ? 'bg-rose-600 text-white border-rose-600' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  - ক্যাশ আউট (খরচ)
                </button>
              </div>
              <input
                type="number"
                required
                placeholder="টাকার পরিমাণ (৳) *"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
              />
              <input
                type="text"
                placeholder="বিবরণ / কারণ (যেমন: চা নাস্তা, মাল বিক্রি)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700"
                >
                  নিশ্চিত করুন
                </button>
              </div>
            </form>
          )}

          {entries.map(e => (
            <div key={e.id} className="p-3 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${
                  e.type === 'in' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60'
                }`}>
                  {e.type === 'in' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
                    {e.reason}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {formatBengaliPartyDateTime(e.ts)}
                  </span>
                </div>
              </div>

              <span className={`font-black text-sm ${
                e.type === 'in' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}>
                {e.type === 'in' ? '+' : '-'} ৳ {formatCurrency(e.amount, state.numeralLang, 0)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
