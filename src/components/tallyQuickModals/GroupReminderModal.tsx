import React, { useState } from 'react';
import { X, BellRing, Send, Check, PhoneCall, Copy, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, toBengaliDigits } from '../../utils/numberUtils';

export const GroupReminderModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { state } = useApp();

  const dueParties = (state.parties || []).filter(p => p.currentBalance > 0);
  const totalReceivable = dueParties.reduce((sum, p) => sum + p.currentBalance, 0);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => dueParties.map(p => p.id));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === dueParties.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(dueParties.map(p => p.id));
    }
  };

  const getReminderMsg = (name: string, amt: number) => {
    return `সম্মানিত ${name}, ${state.business.accountName} থেকে জানানো যাচ্ছে যে, আপনার নিকট বকেয়া পাওনা ৳ ${toBengaliDigits(amt.toLocaleString('en-IN'))} টাকা। দ্রুত পরিশোধের অনুরোধ রইল। ধন্যবাদান্তে: ${state.business.mobile}`;
  };

  const handleSendWhatsApp = (party: typeof dueParties[0]) => {
    let cleanPhone = party.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('01')) cleanPhone = '88' + cleanPhone;
    const msg = getReminderMsg(party.name, party.currentBalance);
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleSendSMS = (party: typeof dueParties[0]) => {
    const cleanPhone = party.phone.replace(/[^0-9]/g, '');
    const msg = getReminderMsg(party.name, party.currentBalance);
    window.location.href = `sms:${cleanPhone}?body=${encodeURIComponent(msg)}`;
  };

  const handleCopy = (party: typeof dueParties[0]) => {
    const msg = getReminderMsg(party.name, party.currentBalance);
    navigator.clipboard.writeText(msg);
    setCopiedId(party.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-emerald-50/50 dark:bg-emerald-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                গ্রুপ তাগাদা ও মেসেজ
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                সকল বকেয়া কাস্টমারকে এক ক্লিকে তাগাদা পাঠান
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

        {/* Total Summary */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block">মোট বকেয়া পাওনাদার</span>
            <span className="text-base font-black text-rose-600 dark:text-rose-400">
              {dueParties.length} জন (৳ {formatCurrency(totalReceivable, state.numeralLang, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {selectedIds.length === dueParties.length ? 'সব আনসিলেক্ট' : 'সব সিলেক্ট'}
          </button>
        </div>

        {/* Parties List */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {dueParties.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              কোনো বকেয়া পাওনাদার পার্টি নেই!
            </div>
          ) : (
            dueParties.map(p => (
              <div 
                key={p.id}
                className="p-3 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => toggleSelect(p.id)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
                      {p.name}
                    </h4>
                    <span className="text-xs text-rose-600 dark:text-rose-400 font-bold">
                      পাবো ৳ {formatCurrency(p.currentBalance, state.numeralLang, 2)}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-1.5">• {p.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSendWhatsApp(p)}
                    className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    title="হোয়াটসঅ্যাপে তাগাদা পাঠান"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSendSMS(p)}
                    className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100"
                    title="এসএমএস পাঠান"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(p)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200"
                    title="কপি"
                  >
                    {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
