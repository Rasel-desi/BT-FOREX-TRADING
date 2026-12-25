import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Building2, Plus, Check, MapPin, Phone, Store } from 'lucide-react';

interface MultiBusinessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Branch {
  id: string;
  name: string;
  location: string;
  phone: string;
  isMain?: boolean;
}

const STORAGE_KEY = 'bt_ft_branches';

export const MultiBusinessModal: React.FC<MultiBusinessModalProps> = ({ isOpen, onClose }) => {
  const { state, updateBusinessDetails } = useApp();

  const [branches, setBranches] = useState<Branch[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'b_1', name: state.business.accountName || 'প্রধান শাখা (হেড অফিস)', location: state.business.address || 'মতিঝিল, ঢাকা', phone: state.business.mobile || '01712-345678', isMain: true },
      { id: 'b_2', name: 'চকবাজার পাইকারি শাখা', location: 'চকবাজার, ঢাকা', phone: '01819-887766' },
      { id: 'b_3', name: 'চট্টগ্রাম আঞ্চলিক ডিপো', location: 'খাতুনগঞ্জ, চট্টগ্রাম', phone: '01911-223344' },
    ];
  });

  const [activeBranchId, setActiveBranchId] = useState<string>('b_1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchLocation, setNewBranchLocation] = useState('');
  const [newBranchPhone, setNewBranchPhone] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(branches));
    } catch {}
  }, [branches]);

  if (!isOpen) return null;

  const handleSelectBranch = (b: Branch) => {
    setActiveBranchId(b.id);
    updateBusinessDetails({
      accountName: b.name,
      address: b.location,
      mobile: b.phone,
    });
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    const newB: Branch = {
      id: `b_${Date.now()}`,
      name: newBranchName.trim(),
      location: newBranchLocation.trim() || 'ঢাকা',
      phone: newBranchPhone.trim() || state.business.mobile,
    };

    setBranches(prev => [...prev, newB]);
    setNewBranchName('');
    setNewBranchLocation('');
    setNewBranchPhone('');
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                মাল্টি ব্যবসা ও শাখা হিসাব
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                ব্যবসার শাখা বা আউটলেট পরিবর্তন ও নির্বাচন করুন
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

        {/* Branch List */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          <div className="space-y-2">
            {branches.map((b) => {
              const isSelected = b.id === activeBranchId || state.business.accountName === b.name;
              return (
                <div
                  key={b.id}
                  onClick={() => handleSelectBranch(b)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 shadow-xs'
                      : 'border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500'
                    }`}>
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
                          {b.name}
                        </h4>
                        {b.isMain && (
                          <span className="text-[10px] bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300 px-1.5 py-0.2 rounded-md font-bold">
                            হেড অফিস
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {b.location}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {b.phone}</span>
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-white shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Branch Form */}
          {showAddForm ? (
            <form onSubmit={handleAddBranch} className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200 dark:border-zinc-700 space-y-2.5 mt-3 animate-in fade-in duration-150">
              <div className="font-bold text-xs text-slate-700 dark:text-zinc-300">
                নতুন শাখা যোগ করুন:
              </div>
              <input
                type="text"
                required
                placeholder="শাখার নাম (যেমন: সিলেট ডিপো)"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
              />
              <input
                type="text"
                placeholder="শাখার ঠিকানা"
                value={newBranchLocation}
                onChange={(e) => setNewBranchLocation(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
              />
              <input
                type="tel"
                placeholder="মোবাইল নম্বর"
                value={newBranchPhone}
                onChange={(e) => setNewBranchPhone(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100"
              />
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-1.5 px-3 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                >
                  সংরক্ষণ
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="w-full py-2.5 px-3 rounded-2xl border border-dashed border-slate-300 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center justify-center gap-1.5 mt-2"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন শাখা যুক্ত করুন</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/40">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-xs"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
};
