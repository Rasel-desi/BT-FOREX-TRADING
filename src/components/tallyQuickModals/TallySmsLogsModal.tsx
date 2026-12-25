import React, { useState } from 'react';
import { X, MessageSquare, Send, Check, Settings, History } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatBengaliPartyDateTime } from '../../utils/numberUtils';

export const TallySmsLogsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { state } = useApp();

  const [activeTab, setActiveTab] = useState<'logs' | 'settings'>('logs');
  const [autoSmsEnabled, setAutoSmsEnabled] = useState(true);
  const [smsTemplate, setSmsTemplate] = useState(
    'প্রিয় {নাম}, {প্রতিষ্ঠান}-এ আপনার লেনদেন সফল হয়েছে। বর্তমান ব্যালেন্স: ৳ {ব্যালেন্স}।'
  );

  if (!isOpen) return null;

  // Build simulated SMS logs from party transactions
  const smsLogs = (state.parties || []).flatMap(p => 
    (p.transactions || []).slice(0, 2).map(tx => ({
      id: `sms_${tx.id}`,
      partyName: p.name,
      phone: p.phone,
      amount: tx.amount,
      type: tx.type,
      ts: tx.ts,
      status: 'পাঠানো হয়েছে'
    }))
  ).slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                এসএমএস ও নোটিফিকেশন হিস্ট্রি
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                লেনদেনের এসএমএস হিস্ট্রি ও সেটিংস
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

        {/* Tab switch */}
        <div className="p-2 border-b border-slate-200 dark:border-zinc-800 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`flex-1 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'logs' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>মেসেজ হিস্ট্রি</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'settings' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>এসএমএস সেটিংস</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {activeTab === 'logs' ? (
            <div className="space-y-2">
              {smsLogs.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  কোনো মেসেজ হিস্ট্রি নেই।
                </div>
              ) : (
                smsLogs.map(log => (
                  <div key={log.id} className="p-3 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-start justify-between gap-2 shadow-2xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-800 dark:text-zinc-100">
                          {log.partyName}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-md">
                          {log.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                        {log.phone} • {log.type === 'gave' ? 'দিলাম' : 'পেলাম'} ৳ {log.amount}
                      </p>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        {formatBengaliPartyDateTime(log.ts)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 cursor-pointer">
                <div>
                  <span className="font-bold text-xs text-slate-800 dark:text-zinc-100 block">
                    অটোমেটিক লেনদেন এসএমএস
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                    প্রতিটি এন্ট্রির পর কাস্টমারকে স্বয়ংক্রিয় এসএমএস যাবে
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={autoSmsEnabled}
                  onChange={(e) => setAutoSmsEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                />
              </label>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1.5">
                  এসএমএস মেসেজ টেমপ্লেট
                </label>
                <textarea
                  rows={4}
                  value={smsTemplate}
                  onChange={(e) => setSmsTemplate(e.target.value)}
                  className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl p-3 text-slate-800 dark:text-zinc-100"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
