import React, { useState, useEffect } from 'react';
import { X, Package, Plus, Search, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency, parseNum } from '../../utils/numberUtils';
import { useApp } from '../../context/AppContext';

interface StockItem {
  id: string;
  name: string;
  category: string;
  qty: number;
  unit: string; // কেজি, প্যাকেট, বস্তা, কার্টন, পিস
  buyPrice: number;
  sellPrice: number;
}

const STORAGE_KEY = 'bt_ft_stock';

export const StockManagerModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { state } = useApp();

  const [items, setItems] = useState<StockItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'stk_1', name: 'প্রিমিয়াম ব্লেন্ড চা পাতা', category: 'চা সামগ্রী', qty: 150, unit: 'কেজি', buyPrice: 420, sellPrice: 500 },
      { id: 'stk_2', name: 'রিফাইন চিনি', category: 'মুদি পণ্য', qty: 25, unit: 'বস্তা', buyPrice: 6500, sellPrice: 6850 },
      { id: 'stk_3', name: 'দুধের গুঁড়া (ফুল ক্রিম)', category: 'দুগ্ধজাত', qty: 80, unit: 'প্যাকেট', buyPrice: 780, sellPrice: 850 },
      { id: 'stk_4', name: 'প্যাকেজিং কার্টন বক্স', category: 'প্যাকেজিং', qty: 450, unit: 'পিস', buyPrice: 22, sellPrice: 30 },
    ];
  });

  const [searchQ, setSearchQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('পিস');
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  if (!isOpen) return null;

  const totalStockValue = items.reduce((sum, item) => sum + (item.qty * item.buyPrice), 0);
  const totalStockItemsCount = items.reduce((sum, item) => sum + item.qty, 0);

  const handleAdjustQty = (id: string, delta: number) => {
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newQty = Math.max(0, item.qty + delta);
      return { ...item, qty: newQty };
    }));
  };

  const handleDeleteItem = (id: string) => {
    if (window.confirm('আপনি কি পণ্যটি স্টক তালিকা থেকে মুছে ফেলতে চান?')) {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: StockItem = {
      id: `stk_${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'সাধারণ',
      qty: Math.max(0, parseNum(qty) || 0),
      unit: unit || 'পিস',
      buyPrice: parseNum(buyPrice) || 0,
      sellPrice: parseNum(sellPrice) || 0,
    };

    setItems(prev => [newItem, ...prev]);
    setName('');
    setCategory('');
    setQty('');
    setBuyPrice('');
    setSellPrice('');
    setShowAdd(false);
  };

  const filteredItems = items.filter(i => 
    i.name.toLowerCase().includes(searchQ.toLowerCase()) ||
    i.category.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                স্টক ও ইনভেন্টরি হিসাব
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                পণ্যের মজুদ ও ক্রয়-বিক্রয় রেট ট্র্যাকিং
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

        {/* Stats Row */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-2 gap-2 text-center">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">মোট মজুদ মূল্য</span>
            <span className="text-base font-black text-rose-600 dark:text-rose-400">
              ৳ {formatCurrency(totalStockValue, state.numeralLang, 0)}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">মোট পণ্য আইটেম</span>
            <span className="text-base font-black text-slate-800 dark:text-zinc-100">
              {formatCurrency(items.length, state.numeralLang, 0)} প্রকার ({formatCurrency(totalStockItemsCount, state.numeralLang, 0)} ইউনিট)
            </span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-3 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="পণ্য বা ক্যাটাগরি সার্চ করুন..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl pl-8 pr-3 py-2 text-slate-800 dark:text-zinc-100"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন স্টক</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {showAdd && (
            <form onSubmit={handleAddItem} className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-200 dark:border-rose-900/50 space-y-2.5 mb-3">
              <div className="font-bold text-xs text-rose-700 dark:text-rose-300">নতুন পণ্যের বিবরণ:</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="পণ্যের নাম *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="ক্যাটাগরি"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  placeholder="পরিমাণ"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
                />
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-2 py-2 text-slate-800 dark:text-zinc-100"
                >
                  <option value="পিস">পিস</option>
                  <option value="কেজি">কেজি</option>
                  <option value="প্যাকেট">প্যাকেট</option>
                  <option value="বস্তা">বস্তা</option>
                  <option value="কার্টন">কার্টন</option>
                  <option value="লিটার">লিটার</option>
                </select>
                <input
                  type="number"
                  placeholder="ক্রয় মূল্য (৳)"
                  value={buyPrice}
                  onChange={(e) => setBuyPrice(e.target.value)}
                  className="text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
                />
              </div>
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
                  className="flex-1 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700"
                >
                  যুক্ত করুন
                </button>
              </div>
            </form>
          )}

          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              কোনো স্টক পণ্য পাওয়া যায়নি।
            </div>
          ) : (
            <div className="space-y-2">
              {filteredItems.map(item => (
                <div key={item.id} className="p-3 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 shadow-2xs">
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span className="px-1.5 py-0.2 bg-slate-100 dark:bg-zinc-800 rounded-md font-bold text-slate-600 dark:text-zinc-300">
                        {item.category}
                      </span>
                      <span>ক্রয়: ৳ {item.buyPrice}</span>
                      <span>•</span>
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        মোট: ৳ {formatCurrency(item.qty * item.buyPrice, state.numeralLang, 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-slate-200 dark:border-zinc-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-zinc-800">
                      <button
                        type="button"
                        onClick={() => handleAdjustQty(item.id, -1)}
                        className="px-2 py-1 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 font-black text-xs"
                      >
                        -
                      </button>
                      <span className="px-2.5 py-1 text-xs font-black text-slate-800 dark:text-zinc-100 min-w-10 text-center">
                        {item.qty} {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustQty(item.id, 1)}
                        className="px-2 py-1 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 font-black text-xs"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg transition-colors"
                      title="মুছুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
