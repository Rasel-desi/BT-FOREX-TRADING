import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateTime } from '../utils/numberUtils';
import { 
  X, 
  Archive, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Trash2, 
  Calendar, 
  Wallet,
  Clock
} from 'lucide-react';

export interface CashEntry {
  id: string;
  type: 'in' | 'out';
  amount: number;
  description: string;
  category: string;
  timestamp: string;
}

const DEFAULT_CASH_ENTRIES: CashEntry[] = [
  {
    id: 'ce-1',
    type: 'in',
    amount: 25000,
    description: 'আকবর টি থেকে নগদ জমা গ্রহণ',
    category: 'পার্টি কালেকশন',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'ce-2',
    type: 'out',
    amount: 3200,
    description: 'দোকান বিদ্যুৎ বিল ও চা নাস্তা খরচ',
    category: 'অফিস খরচ',
    timestamp: new Date().toISOString(),
  },
  {
    id: 'ce-3',
    type: 'in',
    amount: 15000,
    description: 'কাউন্টার নগদ বিক্রয় ক্যাশ',
    category: 'নগদ বিক্রি',
    timestamp: new Date().toISOString(),
  },
];

interface CashboxModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CashboxModal: React.FC<CashboxModalProps> = ({ isOpen, onClose }) => {
  const { state } = useApp();
  const [entries, setEntries] = useState<CashEntry[]>(() => {
    try {
      const saved = localStorage.getItem('bt_ft_cashbox_entries');
      return saved ? JSON.parse(saved) : DEFAULT_CASH_ENTRIES;
    } catch {
      return DEFAULT_CASH_ENTRIES;
    }
  });

  const [openingBalance, setOpeningBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('bt_ft_cashbox_opening');
      return saved ? parseFloat(saved) : 50000;
    } catch {
      return 50000;
    }
  });

  const [isAdding, setIsAdding] = useState(false);
  const [entryType, setEntryType] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('সাধারণ লেনদেন');

  useEffect(() => {
    try {
      localStorage.setItem('bt_ft_cashbox_entries', JSON.stringify(entries));
      localStorage.setItem('bt_ft_cashbox_opening', openingBalance.toString());
    } catch (e) {
      console.error(e);
    }
  }, [entries, openingBalance]);

  if (!isOpen) return null;

  const totalCashIn = entries
    .filter(e => e.type === 'in')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalCashOut = entries
    .filter(e => e.type === 'out')
    .reduce((sum, e) => sum + e.amount, 0);

  const currentCashInHand = openingBalance + totalCashIn - totalCashOut;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !description.trim()) return;

    const newEntry: CashEntry = {
      id: `ce-${Date.now()}`,
      type: entryType,
      amount: amt,
      description: description.trim(),
      category: category.trim(),
      timestamp: new Date().toISOString(),
    };

    setEntries(prev => [newEntry, ...prev]);
    setAmount('');
    setDescription('');
    setCategory('সাধারণ লেনদেন');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('আপনি কি এই ক্যাশ রেকর্ডটি মুছে ফেলতে চান?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-orange-600 to-amber-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Archive className="w-5 h-5 text-orange-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">ক্যাশবাক্স ও দৈনিক নগদ ক্যাশ হিসাব</h3>
              <p className="text-xs text-orange-100/90">দোকানের ড্রয়ার ও ক্যাশ কাউন্টারের রিয়েল-টাইম হিসাব</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cash Balance Big Card */}
        <div className="p-4 bg-gradient-to-r from-slate-900 to-zinc-900 text-white border-b border-slate-800 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-slate-400 block mb-0.5">
                বর্তমান ক্যাশ কাউন্টারে আছে (হাতে নগদ)
              </span>
              <div className="text-2xl sm:text-3xl font-black text-amber-400">
                {formatCurrency(currentCashInHand, state.numeralLang, 0)} ৳
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEntryType('in');
                  setIsAdding(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-md transition-all active:scale-95"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>+ ক্যাশ জমা (In)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEntryType('out');
                  setIsAdding(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-md transition-all active:scale-95"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>- ক্যাশ খরচ (Out)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800 text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 block">শুরুর ব্যালেন্স</span>
              <span className="text-xs font-bold text-slate-200">
                {formatCurrency(openingBalance, state.numeralLang, 0)} ৳
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-emerald-400 block">মোট জমা (+)</span>
              <span className="text-xs font-black text-emerald-300">
                +{formatCurrency(totalCashIn, state.numeralLang, 0)} ৳
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-rose-400 block">মোট খরচ (-)</span>
              <span className="text-xs font-black text-rose-300">
                -{formatCurrency(totalCashOut, state.numeralLang, 0)} ৳
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {/* Add Entry Form */}
          {isAdding && (
            <form onSubmit={handleAddEntry} className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-300 dark:border-zinc-700 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${entryType === 'in' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <span>{entryType === 'in' ? 'নগদ ক্যাশ গ্রহণ (Cash In)' : 'নগদ ক্যাশ প্রদান/খরচ (Cash Out)'}</span>
                </h4>
                <div className="flex rounded-xl bg-slate-200 dark:bg-zinc-700 p-0.5">
                  <button
                    type="button"
                    onClick={() => setEntryType('in')}
                    className={`px-2.5 py-1 text-xs font-black rounded-lg transition-colors ${
                      entryType === 'in' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    জমা
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryType('out')}
                    className={`px-2.5 py-1 text-xs font-black rounded-lg transition-colors ${
                      entryType === 'out' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    খরচ
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    টাকার পরিমাণ *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    ক্যাটাগরি
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: সেলস / নাস্তা / পরিবহন"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  বিবরণ / নোট *
                </label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: আজমত আলীর বকেয়া আদায়"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm ${
                    entryType === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  ক্যাশে যোগ করুন
                </button>
              </div>
            </form>
          )}

          {/* Cash Ledger Entries Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
              আজকের ক্যাশবক্স লেনদেন তালিকা
            </h4>

            {entries.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs sm:text-sm">
                আজকের কোনো ক্যাশ এন্ট্রি নেই
              </div>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-2xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      entry.type === 'in'
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600'
                        : 'bg-rose-100 dark:bg-rose-950/70 text-rose-600'
                    }`}>
                      {entry.type === 'in' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>

                    <div className="min-w-0">
                      <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-zinc-100 truncate">
                        {entry.description}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span className="font-medium">{entry.category}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatDateTime(entry.timestamp, state.numeralLang)}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className={`text-sm sm:text-base font-black ${
                        entry.type === 'in' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}>
                        {entry.type === 'in' ? '+' : '-'}{formatCurrency(entry.amount, state.numeralLang, 0)} ৳
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">
                        {entry.type === 'in' ? 'জমা হয়েছে' : 'খরচ হয়েছে'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-600 transition-colors"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
