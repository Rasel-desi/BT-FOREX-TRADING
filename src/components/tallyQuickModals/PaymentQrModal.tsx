import React, { useState } from 'react';
import { X, QrCode, Download, Share2, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PaymentQrModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { state } = useApp();

  const [method, setMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank'>('bkash');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const phone = state.business.mobile || '01712-345678';
  const cleanPhone = phone.replace(/[^0-9]/g, '');

  const getDetails = () => {
    switch (method) {
      case 'bkash':
        return { name: 'বিকাশ মার্চেন্ট / পার্সোনাল', num: phone, color: 'text-pink-600', bg: 'bg-pink-50 dark:bg-pink-950/20', border: 'border-pink-500' };
      case 'nagad':
        return { name: 'নগদ মার্চেন্ট / পার্সোনাল', num: phone, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/20', border: 'border-orange-500' };
      case 'rocket':
        return { name: 'রকেট মার্চেন্ট একাউন্ট', num: phone + '8', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/20', border: 'border-purple-500' };
      case 'bank':
        return { name: 'ইসলামী ব্যাংক বাংলাদেশ পিএলসি', num: '২০৫০...৮৯৭', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-500' };
    }
  };

  const curr = getDetails();
  // Generate a reliable QR code image from qrserver
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
    `BT FT PAYMENT: ${curr.name} | Number: ${curr.num} | Business: ${state.business.accountName}`
  )}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(curr.num);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col animate-in fade-in duration-150 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-amber-50/50 dark:bg-amber-950/20">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-sm">
              পেমেন্ট QR কোড
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Method selector */}
        <div className="p-3 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-4 gap-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMethod('bkash')}
            className={`py-1.5 rounded-xl transition-all ${method === 'bkash' ? 'bg-pink-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            বিকাশ
          </button>
          <button
            type="button"
            onClick={() => setMethod('nagad')}
            className={`py-1.5 rounded-xl transition-all ${method === 'nagad' ? 'bg-orange-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            নগদ
          </button>
          <button
            type="button"
            onClick={() => setMethod('rocket')}
            className={`py-1.5 rounded-xl transition-all ${method === 'rocket' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            রকেট
          </button>
          <button
            type="button"
            onClick={() => setMethod('bank')}
            className={`py-1.5 rounded-xl transition-all ${method === 'bank' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            ব্যাংক
          </button>
        </div>

        {/* QR Display */}
        <div className="p-6 flex flex-col items-center space-y-3">
          <div className="p-3 bg-white rounded-2xl border-2 border-slate-200 dark:border-zinc-700 shadow-md">
            <img 
              src={qrUrl} 
              alt="Payment QR" 
              className="w-48 h-48 object-contain"
            />
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
              {curr.name}
            </h4>
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 mt-1">
              <span className="font-mono font-bold text-slate-800 dark:text-zinc-200">{curr.num}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-emerald-600 hover:text-emerald-700 p-1"
                title="কপি"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/40">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-xs"
          >
            QR কোড প্রিন্ট বা ডাউনলোড করুন
          </button>
        </div>
      </div>
    </div>
  );
};
