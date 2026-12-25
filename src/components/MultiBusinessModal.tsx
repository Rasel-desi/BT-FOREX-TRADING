import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  Building2, 
  Check, 
  Plus, 
  Store, 
  ShieldCheck, 
  MapPin, 
  Phone, 
  UserCheck 
} from 'lucide-react';

interface MultiBusinessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProprietor: () => void;
}

interface BusinessBranch {
  id: string;
  name: string;
  category: string;
  address: string;
  mobile: string;
}

const DEFAULT_BRANCHES: BusinessBranch[] = [
  {
    id: 'b-1',
    name: 'Bagha Travels & Money Exchange',
    category: 'ট্রাভেল ও মানি এক্সচেঞ্জ',
    address: 'বাঘা বাজার, রাজশাহী, বাংলাদেশ',
    mobile: '01704290800',
  },
  {
    id: 'b-2',
    name: 'Akbor Tea & General Store',
    category: 'পাইকারি চা ও মুদি ব্যবসা',
    address: 'স্টেশন রোড, বাঘা, রাজশাহী',
    mobile: '01711223344',
  },
  {
    id: 'b-3',
    name: 'BT FT Accounting Head Office',
    category: 'প্রধান একাউন্টিং শাখা',
    address: 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা',
    mobile: '01900112233',
  },
];

export const MultiBusinessModal: React.FC<MultiBusinessModalProps> = ({
  isOpen,
  onClose,
  onOpenProprietor,
}) => {
  const { state, updateBusinessDetails } = useApp();
  const [branches, setBranches] = useState<BusinessBranch[]>(() => {
    try {
      const saved = localStorage.getItem('bt_ft_multi_businesses');
      return saved ? JSON.parse(saved) : DEFAULT_BRANCHES;
    } catch {
      return DEFAULT_BRANCHES;
    }
  });

  const [activeBranchId, setActiveBranchId] = useState<string>(() => {
    return branches[0]?.id || 'b-1';
  });

  const [isAdding, setIsAdding] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCategory, setNewBranchCategory] = useState('');
  const [newBranchAddress, setNewBranchAddress] = useState('');
  const [newBranchMobile, setNewBranchMobile] = useState('');

  if (!isOpen) return null;

  const handleSelectBranch = (b: BusinessBranch) => {
    setActiveBranchId(b.id);
    updateBusinessDetails({
      accountName: b.name,
      address: b.address,
      mobile: b.mobile,
    });
  };

  const handleCreateBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    const newB: BusinessBranch = {
      id: `b-${Date.now()}`,
      name: newBranchName.trim(),
      category: newBranchCategory.trim() || 'সাধারণ ব্যবসা',
      address: newBranchAddress.trim() || state.business.address,
      mobile: newBranchMobile.trim() || state.business.mobile,
    };

    const updated = [...branches, newB];
    setBranches(updated);
    try {
      localStorage.setItem('bt_ft_multi_businesses', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    handleSelectBranch(newB);
    setIsAdding(false);
    setNewBranchName('');
    setNewBranchCategory('');
    setNewBranchAddress('');
    setNewBranchMobile('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-800 to-teal-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <Store className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">মাল্টি ব্যবসা শাখা ও প্রতিষ্ঠান</h3>
              <p className="text-xs text-emerald-200/90">একাধিক ব্যবসা প্রতিষ্ঠান ও ব্রাঞ্চ সহজে পরিবর্তন করুন</p>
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

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {/* Active Business Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                বর্তমানে সক্রিয় ব্যবসা
              </span>
              <div className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
                {state.business.accountName}
              </div>
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                {state.business.mobile} • {state.business.address}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProprietor();
              }}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-emerald-300 dark:border-emerald-700 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 shrink-0"
            >
              সম্পাদনা
            </button>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
              আপনার অন্যান্য ব্যবসা প্রতিষ্ঠান ({branches.length})
            </h4>

            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAdding ? 'বাতিল' : 'নতুন শাখা'}</span>
            </button>
          </div>

          {/* Add Branch Form */}
          {isAdding && (
            <form onSubmit={handleCreateBranch} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-300 dark:border-zinc-700 space-y-2.5 animate-in fade-in">
              <h5 className="font-extrabold text-xs text-slate-800 dark:text-zinc-200">
                নতুন ব্যবসা প্রতিষ্ঠান যোগ করুন
              </h5>
              <div>
                <input
                  type="text"
                  required
                  placeholder="প্রতিষ্ঠানের নাম (যেমন: বাঘা ইলেকট্রনিক্স)"
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-medium"
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="ব্যবসার ধরন (যেমন: ইলেকট্রনিক্স ও মোবাইল শপ)"
                  value={newBranchCategory}
                  onChange={(e) => setNewBranchCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="মোবাইল নাম্বার"
                  value={newBranchMobile}
                  onChange={(e) => setNewBranchMobile(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-medium"
                />
                <input
                  type="text"
                  placeholder="ঠিকানা"
                  value={newBranchAddress}
                  onChange={(e) => setNewBranchAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-medium"
                />
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm hover:bg-emerald-700"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          )}

          {/* Branch List */}
          <div className="space-y-2">
            {branches.map((b) => {
              const isCurrent = state.business.accountName === b.name;
              return (
                <div
                  key={b.id}
                  onClick={() => handleSelectBranch(b)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-700 shadow-xs'
                      : 'bg-white dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-emerald-600 text-white font-black'
                        : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
                    }`}>
                      <Store className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-zinc-100 truncate">
                        {b.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{b.category}</span>
                        <span>•</span>
                        <span>{b.mobile}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isCurrent ? (
                      <span className="flex items-center gap-1 text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                        <Check className="w-3.5 h-3.5" />
                        <span>চালু আছে</span>
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 hover:text-emerald-600">
                        সুইচ করুন
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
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
