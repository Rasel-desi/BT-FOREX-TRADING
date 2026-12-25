import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  MessageSquare, 
  Send, 
  Smartphone, 
  Copy, 
  Check, 
  Users, 
  Sparkles 
} from 'lucide-react';

interface TallyMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TEMPLATES = [
  {
    id: 't-1',
    title: 'বকেয়া তাগাদা এসএমএস',
    text: 'শ্রদ্ধেয় গ্রাহক, [ব্যবসার নাম] এর পক্ষ থেকে শুভেচ্ছা। আপনার অ্যাকাউন্টে [টাকার পরিমাণ] ৳ বকেয়া রয়েছে। দ্রুত পরিশোধের জন্য বিনীত অনুরোধ করা হলো। যোগাযোগ: [মোবাইল নাম্বার]',
  },
  {
    id: 't-2',
    title: 'টাকা প্রাপ্তির নিশ্চয়তা রসিদ',
    text: 'শ্রদ্ধেয় গ্রাহক, আপনার প্রেরিত [টাকার পরিমাণ] ৳ সফলভাবে জমা হয়েছে। [ব্যবসার নাম]-এর সাথে লেনদেনের জন্য ধন্যবাদ।',
  },
  {
    id: 't-3',
    title: 'রমজান ও ঈদের আন্তরিক শুভেচ্ছা',
    text: 'পবিত্র মাহে রমজান ও ঈদ উপলক্ষে [ব্যবসার নাম]-এর পক্ষ থেকে আপনাকে ও আপনার পরিবারকে আন্তরিক শুভেচ্ছা ও মোবারকবাদ। ঈদ মোবারক!',
  },
  {
    id: 't-4',
    title: 'নতুন পণ্যের আগমন বিজ্ঞপ্তি',
    text: 'সম্মানিত ব্যবসায়ী ভাই, [ব্যবসার নাম]-এ নতুন চালানের ফ্রেশ পণ্য চলে এসেছে। পাইকারি মূল্যে অর্ডার করতে কল করুন: [মোবাইল নাম্বার]',
  },
];

export const TallyMessageModal: React.FC<TallyMessageModalProps> = ({ isOpen, onClose }) => {
  const { state } = useApp();
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customText, setCustomText] = useState(TEMPLATES[0].text);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const bizName = state.business.accountName || 'BT FT ACCOUNTING';
  const bizPhone = state.business.mobile || '01704290800';

  const handleSelectTemplate = (tpl: typeof TEMPLATES[0]) => {
    setSelectedTemplate(tpl);
    const populated = tpl.text
      .replace(/\[ব্যবসার নাম\]/g, bizName)
      .replace(/\[মোবাইল নাম্বার\]/g, bizPhone);
    setCustomText(populated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(customText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendSms = () => {
    const url = `sms:${phoneNumber}?body=${encodeURIComponent(customText)}`;
    window.open(url, '_blank');
  };

  const handleSendWhatsApp = () => {
    let clean = phoneNumber.replace(/[^0-9]/g, '');
    if (clean.startsWith('0')) clean = '88' + clean;
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(customText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-rose-700 to-red-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-rose-200" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">মেসেজ ও এসএমএস সেন্টার</h3>
              <p className="text-xs text-rose-200/90">পার্টিকে প্রফেশনাল এসএমএস ও নোটিশ পাঠান</p>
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

        {/* SMS Credits Banner */}
        <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border-b border-rose-200 dark:border-rose-900/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
              ফ্রি এসএমএস কোটা: <span className="font-black text-rose-600 dark:text-rose-400">৯৫ টি অবশিষ্ট</span>
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400">
            স্ট্যান্ডার্ড প্যাকেজ
          </span>
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {/* Template Selectors */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
              এসএমএস টেমপ্লেট নির্বাচন করুন
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`p-2.5 rounded-2xl text-left border transition-all ${
                    selectedTemplate.id === tpl.id
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-700 text-rose-950 dark:text-rose-100 font-bold'
                      : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 font-medium'
                  }`}
                >
                  <div className="text-xs truncate">{tpl.title}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Receiver Phone */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
              প্রাপকের মোবাইল নাম্বার
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="tel"
                placeholder="017XXXXXXXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border-none text-xs sm:text-sm font-bold focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Message Content */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
                বার্তার বিষয়বস্তু (সম্পাদনাযোগ্য)
              </label>
              <span className="text-[10px] text-slate-400">
                {customText.length} অক্ষর • {Math.ceil(customText.length / 160) || 1} এসএমএস
              </span>
            </div>
            <textarea
              rows={4}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full p-3 rounded-2xl bg-white dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-normal focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Send Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <button
              type="button"
              onClick={handleSendSms}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>এসএমএস পাঠান</span>
            </button>

            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm"
            >
              <Users className="w-4 h-4" />
              <span>WhatsApp এ পাঠান</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs sm:text-sm transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'কপি হয়েছে' : 'টেক্সট কপি'}</span>
            </button>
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
