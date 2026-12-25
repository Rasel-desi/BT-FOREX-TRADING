import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Party } from '../types';
import { formatCurrency, toBengaliDigits } from '../utils/numberUtils';
import { 
  X, 
  BellRing, 
  Send, 
  Phone, 
  CheckSquare, 
  Square, 
  MessageCircle, 
  Smartphone,
  ExternalLink,
  Users
} from 'lucide-react';

interface GroupReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GroupReminderModal: React.FC<GroupReminderModalProps> = ({ isOpen, onClose }) => {
  const { state } = useApp();
  const parties = state.parties || [];
  
  // Parties with positive balance (meaning they owe money / বকেয়া আছে)
  const debtors = parties.filter(p => p.currentBalance > 0);
  
  // Selected debtor IDs
  const [selectedIds, setSelectedIds] = useState<string[]>(debtors.map(p => p.id));
  const [customNote, setCustomNote] = useState('');

  if (!isOpen) return null;

  const totalSelectedDue = debtors
    .filter(p => selectedIds.includes(p.id))
    .reduce((sum, p) => sum + p.currentBalance, 0);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === debtors.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(debtors.map(p => p.id));
    }
  };

  const sendSingleWhatsApp = (party: Party) => {
    const bizName = state.business.accountName || 'BT FT ACCOUNTING';
    const amountStr = formatCurrency(party.currentBalance, 'bn', 0);
    const msg = `আসসালামু আলাইকুম ${party.name} সাহেব, ${bizName} এর পক্ষ থেকে বকেয়া তাগাদা। আপনার কাছে মোট ${amountStr} ৳ বকেয়া রয়েছে। অনুগ্রহপূর্বক অতি দ্রুত পরিশোধ করার জন্য অনুরোধ করা হলো।${customNote ? `\nবিশেষ নোট: ${customNote}` : ''}\nধন্যবাদ,\n${bizName}\nযোগাযোগ: ${state.business.mobile}`;
    
    // Clean phone
    let phone = party.phone.replace(/[^0-9]/g, '');
    if (phone.startsWith('0')) {
      phone = '88' + phone;
    }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const sendSingleSms = (party: Party) => {
    const bizName = state.business.accountName || 'BT FT ACCOUNTING';
    const amountStr = formatCurrency(party.currentBalance, 'bn', 0);
    const msg = `সালাম ${party.name}, ${bizName}-এ আপনার মোট বকেয়া ${amountStr} টাকা। দ্রুত পরিশোধের অনুরোধ রইল। যোগাযোগ: ${state.business.mobile}`;
    
    const url = `sms:${party.phone}?body=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-700 to-teal-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <BellRing className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">গ্রুপ তাগাদা ও বকেয়া নোটিশ</h3>
              <p className="text-xs text-emerald-100/90">বকেয়াযুক্ত সকল পার্টিকে একযোগে মেসেজ পাঠান</p>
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

        {/* Due Summary Card */}
        <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between shrink-0">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">
              নির্বাচিত বকেয়া পরিমাণ ({formatCurrency(selectedIds.length, state.numeralLang, 0)} জন)
            </span>
            <div className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400">
              {formatCurrency(totalSelectedDue, state.numeralLang, 0)} ৳
            </div>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50"
          >
            {selectedIds.length === debtors.length ? (
              <>
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                <span>সব আনচেক</span>
              </>
            ) : (
              <>
                <Square className="w-4 h-4 text-slate-400" />
                <span>সব সিলেক্ট</span>
              </>
            )}
          </button>
        </div>

        {/* Body: Custom Note & Party List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
              বার্তা বা বিশেষ তাগাদা নোট (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="যেমন: আগামী ১০ তারিখের মধ্যে পরিশোধ করলে ৫% ক্যাশব্যাক..."
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border-none text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Debtors List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider flex items-center justify-between">
              <span>বকেয়া থাকা পার্টীবৃন্দ ({formatCurrency(debtors.length, state.numeralLang, 0)})</span>
              <span>তাগাদা মাধ্যম</span>
            </h4>

            {debtors.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs sm:text-sm">
                আলহামদুলিল্লাহ! কোনো পার্টির কাছে কোনো বকেয়া নেই।
              </div>
            ) : (
              debtors.map((party) => {
                const isSelected = selectedIds.includes(party.id);
                return (
                  <div
                    key={party.id}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-white dark:bg-zinc-800/90 border-emerald-400 dark:border-emerald-700 shadow-xs'
                        : 'bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 opacity-60'
                    }`}
                  >
                    <div 
                      onClick={() => toggleSelect(party.id)}
                      className="flex items-center gap-3 cursor-pointer min-w-0 flex-1"
                    >
                      <div className="shrink-0">
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-zinc-100 truncate">
                          {party.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {party.phone}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="text-xs sm:text-sm font-black text-rose-600 dark:text-rose-400">
                          {formatCurrency(party.currentBalance, state.numeralLang, 0)} ৳
                        </div>
                        <div className="text-[10px] text-slate-400">বাকি</div>
                      </div>

                      <button
                        type="button"
                        onClick={() => sendSingleWhatsApp(party)}
                        className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 hover:bg-emerald-200 text-emerald-700 dark:text-emerald-300 transition-colors"
                        title="WhatsApp এ তাগাদা পাঠান"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => sendSingleSms(party)}
                        className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/70 hover:bg-blue-200 text-blue-700 dark:text-blue-300 transition-colors"
                        title="SMS এ তাগাদা পাঠান"
                      >
                        <Smartphone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
            প্রতিটি পার্টির পাশে থাকা আইকন চাপলে সরাসরি মেসেজ যাবে
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
          >
            সম্পন্ন
          </button>
        </div>
      </div>
    </div>
  );
};
