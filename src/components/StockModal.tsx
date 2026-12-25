import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, toBengaliDigits } from '../utils/numberUtils';
import { 
  X, 
  Package, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Check, 
  AlertCircle,
  TrendingUp,
  Boxes,
  Tag
} from 'lucide-react';

export interface StockItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  lastUpdated: string;
}

const DEFAULT_STOCK_ITEMS: StockItem[] = [
  {
    id: 'st-1',
    name: 'আকবর স্পেশাল চা পাতা',
    category: 'চা ও পানীয়',
    quantity: 120,
    unit: 'প্যাকেট (৫০০ গ্রাম)',
    buyPrice: 210,
    sellPrice: 245,
    lastUpdated: '২০২৬-১১-০১',
  },
  {
    id: 'st-2',
    name: 'প্রিমিয়াম বাসমতি চাল',
    category: 'চাল ও খাদ্য',
    quantity: 45,
    unit: 'বস্তা (২৫ কেজি)',
    buyPrice: 2400,
    sellPrice: 2650,
    lastUpdated: '২০২৬-১১-০২',
  },
  {
    id: 'st-3',
    name: 'বিশুদ্ধ সয়াবিন তেল',
    category: 'ভোজ্যতেল',
    quantity: 30,
    unit: 'কার্টুন (৫ লিটার)',
    buyPrice: 850,
    sellPrice: 920,
    lastUpdated: '২০২৬-১০-২৮',
  },
  {
    id: 'st-4',
    name: 'আমদানি করা চিনি',
    category: 'খাদ্যপণ্য',
    quantity: 65,
    unit: 'বস্তা (৫০ কেজি)',
    buyPrice: 6200,
    sellPrice: 6550,
    lastUpdated: '২০২৬-১১-০৩',
  },
];

interface StockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StockModal: React.FC<StockModalProps> = ({ isOpen, onClose }) => {
  const { state } = useApp();
  const [items, setItems] = useState<StockItem[]>(() => {
    try {
      const saved = localStorage.getItem('bt_ft_stock_items');
      return saved ? JSON.parse(saved) : DEFAULT_STOCK_ITEMS;
    } catch {
      return DEFAULT_STOCK_ITEMS;
    }
  });

  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('সাধারণ পণ্য');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('পিস');
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('bt_ft_stock_items', JSON.stringify(items));
    } catch (e) {
      console.error(e);
    }
  }, [items]);

  if (!isOpen) return null;

  const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.buyPrice), 0);
  const totalSellValue = items.reduce((sum, item) => sum + (item.quantity * item.sellPrice), 0);
  const potentialProfit = totalSellValue - totalValue;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase().trim()) ||
    item.category.toLowerCase().includes(search.toLowerCase().trim())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const q = parseFloat(quantity) || 0;
    const bp = parseFloat(buyPrice) || 0;
    const sp = parseFloat(sellPrice) || 0;

    if (editingId) {
      setItems(prev => prev.map(item => item.id === editingId ? {
        ...item,
        name: name.trim(),
        category: category.trim(),
        quantity: q,
        unit: unit.trim(),
        buyPrice: bp,
        sellPrice: sp,
        lastUpdated: new Date().toISOString().split('T')[0],
      } : item));
      setEditingId(null);
    } else {
      const newItem: StockItem = {
        id: `st-${Date.now()}`,
        name: name.trim(),
        category: category.trim(),
        quantity: q,
        unit: unit.trim(),
        buyPrice: bp,
        sellPrice: sp,
        lastUpdated: new Date().toISOString().split('T')[0],
      };
      setItems(prev => [newItem, ...prev]);
    }

    // Reset
    setName('');
    setCategory('সাধারণ পণ্য');
    setQuantity('');
    setUnit('পিস');
    setBuyPrice('');
    setSellPrice('');
    setIsAdding(false);
  };

  const handleEdit = (item: StockItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setQuantity(item.quantity.toString());
    setUnit(item.unit);
    setBuyPrice(item.buyPrice.toString());
    setSellPrice(item.sellPrice.toString());
    setIsAdding(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('আপনি কি এই স্টক আইটেমটি মুছে ফেলতে চান?')) {
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-rose-800 to-red-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Package className="w-5 h-5 text-rose-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">স্টক হিসাব ও ইনভেন্টরি</h3>
              <p className="text-xs text-rose-200/90">মজুদ পণ্যের হিসাব ও আনুমানিক লাভ-লোকসান</p>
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

        {/* Stock Overview Cards */}
        <div className="p-4 bg-slate-50 dark:bg-zinc-950/50 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">মোট স্টক মূল্য</span>
            <span className="text-sm sm:text-base font-black text-rose-600 dark:text-rose-400">
              {formatCurrency(totalValue, state.numeralLang, 0)} ৳
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">সম্ভাব্য বিক্রয় মূল্য</span>
            <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalSellValue, state.numeralLang, 0)} ৳
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">সম্ভাব্য মোট লাভ</span>
            <span className="text-sm sm:text-base font-black text-blue-600 dark:text-blue-400">
              {formatCurrency(potentialProfit, state.numeralLang, 0)} ৳
            </span>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-slate-200 dark:border-zinc-800">
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">আইটেম সংখ্যা</span>
            <span className="text-sm sm:text-base font-black text-slate-800 dark:text-zinc-200">
              {formatCurrency(items.length, state.numeralLang, 0)} টি
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="পণ্য বা ক্যাটাগরি খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border-none text-xs sm:text-sm font-medium focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAdding(!isAdding);
                setEditingId(null);
                setName('');
                setCategory('সাধারণ পণ্য');
                setQuantity('');
                setUnit('পিস');
                setBuyPrice('');
                setSellPrice('');
              }}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{isAdding ? 'ফর্ম বন্ধ করুন' : 'নতুন পণ্য যোগ'}</span>
            </button>
          </div>

          {/* Add / Edit Form */}
          {isAdding && (
            <form onSubmit={handleSave} className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 space-y-3 animate-in fade-in">
              <h4 className="font-extrabold text-xs sm:text-sm text-rose-900 dark:text-rose-200 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-rose-600" />
                <span>{editingId ? 'পণ্য সংশোধন করুন' : 'নতুন পণ্য অন্তর্ভুক্ত করুন'}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    পণ্যের নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: আকবর চা পাতা"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    ক্যাটাগরি
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="যেমন: মুদি / পানীয়"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      স্টক সংখ্যা *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      একক (Unit)
                    </label>
                    <input
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="পিস / কেজি / বস্তা"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      ক্রয় মূল্য (৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={buyPrice}
                      onChange={(e) => setBuyPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      বিক্রয় মূল্য (৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={sellPrice}
                      onChange={(e) => setSellPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          {/* Product Items Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-400 font-bold border-b border-slate-200 dark:border-zinc-700">
                <tr>
                  <th className="p-3">পণ্য</th>
                  <th className="p-3 text-center">মজুদ</th>
                  <th className="p-3 text-right">ক্রয় / বিক্রয়</th>
                  <th className="p-3 text-right">মোট মান</th>
                  <th className="p-3 text-center">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400">
                      কোনো স্টক আইটেম পাওয়া যায়নি
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const rowValue = item.quantity * item.buyPrice;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="p-3">
                          <div className="font-extrabold text-slate-900 dark:text-zinc-100">{item.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-zinc-400">{item.category}</div>
                        </td>
                        <td className="p-3 text-center font-bold">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            item.quantity <= 10 
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-black' 
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          }`}>
                            {formatCurrency(item.quantity, state.numeralLang, 0)} {item.unit}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="font-semibold text-slate-600 dark:text-zinc-300">
                            {formatCurrency(item.buyPrice, state.numeralLang, 0)} ৳
                          </div>
                          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            বিক্রয়: {formatCurrency(item.sellPrice, state.numeralLang, 0)} ৳
                          </div>
                        </td>
                        <td className="p-3 text-right font-black text-rose-600 dark:text-rose-400">
                          {formatCurrency(rowValue, state.numeralLang, 0)} ৳
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300"
                              title="সম্পাদনা করুন"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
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
