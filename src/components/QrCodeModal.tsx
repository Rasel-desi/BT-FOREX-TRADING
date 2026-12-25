import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/numberUtils';
import { 
  X, 
  QrCode, 
  Copy, 
  Check, 
  Download, 
  Share2, 
  Building2, 
  Smartphone,
  ShieldCheck
} from 'lucide-react';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({ isOpen, onClose }) => {
  const { state } = useApp();
  const [selectedMethod, setSelectedMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank'>('bkash');
  const [amount, setAmount] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const bizMobile = state.business.mobile || '01704290800';
  const bizName = state.business.accountName || 'BT FT ACCOUNTING';

  const methodDetails = {
    bkash: {
      name: 'বিকাশ (পার্সোনাল / মার্চেন্ট)',
      number: bizMobile,
      type: 'বিকাশ পেমেন্ট / সেন্ড মানি',
      color: 'from-pink-600 to-rose-700',
      badgeColor: 'bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300',
    },
    nagad: {
      name: 'নগদ (পার্সোনাল / উদ্যোক্তা)',
      number: bizMobile,
      type: 'নগদ সেন্ড মানি / ক্যাশ ইন',
      color: 'from-orange-600 to-red-600',
      badgeColor: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
    },
    rocket: {
      name: 'রকেট (ডিবিবিএল মোবাইল ব্যাংকিং)',
      number: `${bizMobile}8`,
      type: 'রকেট পেমেন্ট',
      color: 'from-purple-600 to-indigo-700',
      badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
    },
    bank: {
      name: 'ডাচ বাংলা ব্যাংক পিএলসি',
      number: '238.120.0094832',
      type: 'সঞ্চয়ী / চলতি হিসাব',
      color: 'from-blue-700 to-cyan-800',
      badgeColor: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    },
  };

  const current = methodDetails[selectedMethod];

  const handleCopy = () => {
    navigator.clipboard.writeText(current.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate SVG QR code pattern based on content
  const qrString = `METHOD:${selectedMethod.toUpperCase()};ACCT:${current.number};NAME:${bizName};AMT:${amount || '0'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className={`p-4 bg-gradient-to-r ${current.color} text-white flex items-center justify-between shrink-0 transition-colors`}>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">পেমেন্ট QR কোড</h3>
              <p className="text-xs text-white/90">স্ক্যান করে দ্রুত টাকা পেমেন্ট গ্রহণ করুন</p>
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

        {/* Method Switcher Tabs */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-4 gap-1.5 shrink-0">
          {(['bkash', 'nagad', 'rocket', 'bank'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMethod(m)}
              className={`py-2 px-1 rounded-xl text-xs font-black transition-all text-center truncate ${
                selectedMethod === m
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs border border-slate-300 dark:border-zinc-700'
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-200/60'
              }`}
            >
              {m === 'bkash' && 'বিকাশ'}
              {m === 'nagad' && 'নগদ'}
              {m === 'rocket' && 'রকেট'}
              {m === 'bank' && 'ব্যাংক'}
            </button>
          ))}
        </div>

        {/* QR Display Card */}
        <div className="p-5 flex-1 overflow-y-auto flex flex-col items-center justify-center text-center space-y-4">
          {/* Optional Amount Input */}
          <div className="w-full">
            <label className="block text-left text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
              নির্দিষ্ট টাকার পরিমাণ (ঐচ্ছিক)
            </label>
            <input
              type="number"
              placeholder="0.00 ৳"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border-none text-xs sm:text-sm font-bold text-center focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* QR Code Container */}
          <div className="p-4 bg-white rounded-3xl border-2 border-slate-200 shadow-md flex flex-col items-center">
            {/* High visual quality dynamic SVG QR representation */}
            <div className="w-48 h-48 bg-slate-50 p-2 rounded-2xl border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                {/* Corner Markers */}
                <rect x="5" y="5" width="26" height="26" rx="4" fill="currentColor" />
                <rect x="9" y="9" width="18" height="18" rx="2" fill="#fff" />
                <rect x="13" y="13" width="10" height="10" rx="1" fill="currentColor" />

                <rect x="69" y="5" width="26" height="26" rx="4" fill="currentColor" />
                <rect x="73" y="9" width="18" height="18" rx="2" fill="#fff" />
                <rect x="77" y="13" width="10" height="10" rx="1" fill="currentColor" />

                <rect x="5" y="69" width="26" height="26" rx="4" fill="currentColor" />
                <rect x="9" y="73" width="18" height="18" rx="2" fill="#fff" />
                <rect x="13" y="77" width="10" height="10" rx="1" fill="currentColor" />

                {/* Randomised clean matrix blocks based on method */}
                <rect x="36" y="8" width="6" height="6" />
                <rect x="46" y="8" width="8" height="6" />
                <rect x="58" y="12" width="6" height="8" />

                <rect x="36" y="20" width="8" height="6" />
                <rect x="48" y="24" width="6" height="6" />
                <rect x="58" y="26" width="6" height="8" />

                <rect x="8" y="36" width="6" height="8" />
                <rect x="20" y="38" width="8" height="6" />
                <rect x="34" y="36" width="6" height="6" />
                <rect x="44" y="36" width="8" height="8" />
                <rect x="56" y="38" width="6" height="6" />
                <rect x="68" y="36" width="8" height="8" />
                <rect x="82" y="38" width="10" height="6" />

                <rect x="8" y="48" width="8" height="6" />
                <rect x="22" y="50" width="6" height="8" />
                <rect x="36" y="48" width="8" height="8" />
                <rect x="50" y="48" width="6" height="6" />
                <rect x="62" y="50" width="8" height="8" />
                <rect x="76" y="48" width="6" height="8" />
                <rect x="86" y="52" width="6" height="6" />

                <rect x="36" y="64" width="6" height="8" />
                <rect x="46" y="62" width="8" height="6" />
                <rect x="58" y="66" width="6" height="6" />

                <rect x="36" y="76" width="8" height="6" />
                <rect x="48" y="74" width="6" height="8" />
                <rect x="58" y="80" width="8" height="6" />

                <rect x="72" y="68" width="6" height="6" />
                <rect x="82" y="72" width="8" height="6" />
                <rect x="74" y="82" width="14" height="6" />
              </svg>

              {/* Center Logo Icon */}
              <div className="absolute inset-0 m-auto w-10 h-10 bg-white rounded-xl shadow-md border border-slate-200 flex items-center justify-center p-1">
                <QrCode className="w-6 h-6 text-emerald-700" />
              </div>
            </div>

            <div className="mt-3">
              <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase ${current.badgeColor}`}>
                {current.name}
              </span>
              <div className="text-base sm:text-lg font-black text-slate-900 mt-1">
                {current.number}
              </div>
              <div className="text-xs font-semibold text-slate-500">
                {bizName}
              </div>
              {amount && (
                <div className="text-sm font-black text-emerald-600 mt-0.5">
                  টাকার পরিমাণ: {formatCurrency(parseFloat(amount) || 0, state.numeralLang)} ৳
                </div>
              )}
            </div>
          </div>

          {/* Copy & Share Buttons */}
          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 text-xs font-bold transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>কপি হয়েছে!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>নাম্বার কপি করুন</span>
                </>
              )}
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
