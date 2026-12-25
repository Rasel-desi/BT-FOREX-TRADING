import React, { useState } from 'react';
import { Party } from '../types';
import { formatCurrency, toBengaliDigits } from '../utils/numberUtils';
import { useApp } from '../context/AppContext';
import { X, Send, Copy, Check, MessageSquare, PhoneCall } from 'lucide-react';

interface PartyReminderModalProps {
  party: Party | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PartyReminderModal: React.FC<PartyReminderModalProps> = ({
  party,
  isOpen,
  onClose,
}) => {
  const { state } = useApp();
  const [copied, setCopied] = useState(false);

  if (!isOpen || !party) return null;

  const dueAmount = Math.abs(party.currentBalance);
  const isReceivable = party.currentBalance > 0;

  const messageText = `সম্মানিত ${party.name},
${state.business.accountName} থেকে বিনীতভাবে জানানো যাচ্ছে যে, আপনার নিকট আমাদের ${
    isReceivable ? 'বকেয়া পাওনা' : 'হিসাব ব্যালেন্স'
  } ৳ ${toBengaliDigits(dueAmount.toLocaleString('en-IN'))}/- টাকা। 
অনুগ্রহ করে সুবিধাজনক সময়ে হিসাবটি সমন্বয় বা পরিশোধের ব্যবস্থা করবেন।

ধন্যবাদান্তে,
${state.business.accountName}
মোবাইল: ${state.business.mobile}`;

  const cleanPhone = party.phone.replace(/[^0-9]/g, '');
  // Format international mobile for WhatsApp if BD
  let waNumber = cleanPhone;
  if (waNumber.startsWith('01')) {
    waNumber = '88' + waNumber;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(messageText)}`;
    window.open(url, '_blank');
  };

  const handleSMS = () => {
    const url = `sms:${cleanPhone}?body=${encodeURIComponent(messageText)}`;
    window.location.href = url;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                তাগাদা মেসেজ পাঠাই
              </h3>
              <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                {party.name} • {party.phone}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200 dark:border-zinc-700/60">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">বকেয়া পরিমাণ:</span>
              <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">
                ৳ {formatCurrency(dueAmount, state.numeralLang, 2)}
              </span>
            </div>
            <textarea
              readOnly
              rows={6}
              value={messageText}
              className="w-full text-xs font-mono bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl p-3 text-slate-700 dark:text-zinc-200 focus:outline-hidden resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              <Send className="w-4 h-4" />
              হোয়াটসঅ্যাপে পাঠান
            </button>

            <button
              type="button"
              onClick={handleSMS}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              এসএমএস পাঠান
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 font-medium text-xs text-slate-700 dark:text-zinc-300 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'মেসেজ কপি হয়েছে' : 'মেসেজ টেক্সট কপি করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
