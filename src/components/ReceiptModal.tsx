import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, 
  Printer, 
  Copy, 
  Check, 
  Store, 
  CheckCircle2,
  Phone,
  MessageCircle,
  Building2,
  User,
  Globe,
  MapPin,
  Image as ImageIcon
} from 'lucide-react';
import { 
  formatCurrency, 
  formatDateTime, 
  amountInBengaliWords 
} from '../utils/numberUtils';

interface ReceiptData {
  from?: string;
  to?: string;
  fromAmt?: number;
  toAmt?: number;
  bdtAmt: number;
  rate?: number;
  commissionPct?: number;
  fixedFee?: number;
  totalFee?: number;
  totalBdt: number;
  mode?: 'sell' | 'buy';
  
  // Specific transfer details
  txn?: string;
  type?: string;
  bankCountry?: 'BD' | 'IN';
  bankOrSvc?: string;
  bankAcctName?: string;
  bankAcctNumber?: string;
  acctOrMob?: string;
  branch?: string;
  senderName?: string;
  senderPhone?: string;
  customerName?: string;
  customerPhone?: string;
  recipientName?: string;
  recipientPhone?: string;
  receiptImage?: string;
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ReceiptData | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const { state } = useApp();
  const [copied, setCopied] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !data) return null;

  const now = new Date().toISOString();
  const receiptNo = data.txn || `REC-${Date.now().toString().slice(-6)}`;
  const inWords = amountInBengaliWords(data.totalBdt || data.bdtAmt);

  const customerName = data.customerName || data.recipientName;
  const customerPhone = data.customerPhone || data.recipientPhone;

  // Generate plain text receipt for WhatsApp / SMS
  const generateReceiptText = () => {
    const lines = [
      `🧾 BT FT ACCOUNTING - অফিসিয়াল ভাউচার রসিদ`,
      `প্রতিষ্ঠান: ${state.business.accountName}`,
      `ফোন: ${state.business.mobile}`,
      state.business.email ? `ইমেইল: ${state.business.email}` : '',
      state.business.website ? `ওয়েব: ${state.business.website}` : '',
      state.business.address ? `ঠিকানা: ${state.business.address}` : '',
      `সত্তাধিকারী: ${state.business.proprietorName} (${state.business.proprietorPhone})`,
      `━━━━━━━━━━━━━━━━━━━━━━━━`,
      `মেমো নং: ${receiptNo}`,
      `তারিখ ও সময়: ${formatDateTime(now, state.numeralLang)}`,
    ];

    if (data.senderName || data.senderPhone) {
      lines.push(`প্রেরক: ${data.senderName || 'নামহীন'} ${data.senderPhone ? `(${data.senderPhone})` : ''}`);
    }
    if (customerName || customerPhone) {
      lines.push(`গ্রাহক/প্রাপক: ${customerName || 'নামহীন'} ${customerPhone ? `(${customerPhone})` : ''}`);
    }

    lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);

    if (data.from && data.to) {
      lines.push(`মুদ্রা বিনিময়: ${formatCurrency(data.fromAmt, state.numeralLang)} ${data.from} ➔ ${formatCurrency(data.toAmt, state.numeralLang)} ${data.to}`);
      if (data.rate) {
        lines.push(`প্রযোজ্য রেট: ${formatCurrency(data.rate, state.numeralLang, 2)} (${data.mode === 'buy' ? 'কেনা' : 'বেচা'})`);
      }
    }

    if (data.bankOrSvc) {
      lines.push(`পদ্ধতি: ${data.bankOrSvc} (${data.bankCountry === 'IN' ? 'ভারত' : 'বাংলাদেশ'})`);
      if (data.bankAcctName) lines.push(`ব্যাংক একাউন্ট নাম: ${data.bankAcctName}`);
      if (data.bankAcctNumber) lines.push(`ব্যাংক একাউন্ট নাম্বার: ${data.bankAcctNumber}`);
      if (data.branch) lines.push(`শাখা: ${data.branch}`);
    }

    lines.push(`টাকার সমতুল্য: ${formatCurrency(data.bdtAmt, state.numeralLang)} টাকা`);

    if (data.totalFee && data.totalFee > 0) {
      lines.push(`সার্ভিস ফি/কমিশন: ${formatCurrency(data.totalFee, state.numeralLang)} টাকা`);
    }

    lines.push(`সর্বমোট টাকা: ${formatCurrency(data.totalBdt || data.bdtAmt, state.numeralLang)} টাকা`);
    lines.push(`কথায়: ${inWords}`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`ধন্যবাদ! আপনার লেনদেনটি বিশ্বস্ততার সাথে সম্পন্ন হয়েছে।`);

    return lines.filter(Boolean).join('\n');
  };

  const handleCopyText = () => {
    const text = generateReceiptText();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(generateReceiptText());
    const phone = customerPhone ? customerPhone.replace(/[^0-9]/g, '') : '';
    const url = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4 my-8 max-h-[92vh] overflow-y-auto">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
          <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-sm flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>BT FT ACCOUNTING - ডিজিটাল ক্যাশ মেমো</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold p-1"
          >
            &times;
          </button>
        </div>

        {/* Printable Voucher Card */}
        <div 
          ref={receiptRef}
          className="bg-emerald-50/40 dark:bg-zinc-800/80 p-5 rounded-3xl border border-emerald-200 dark:border-zinc-700 space-y-3.5 text-xs text-slate-700 dark:text-zinc-300 font-sans shadow-inner print:m-0 print:border-none print:shadow-none"
        >
          {/* Header */}
          <div className="text-center pb-3 border-b border-dashed border-emerald-300 dark:border-zinc-600">
            {state.business.logo ? (
              <div className="w-12 h-12 mx-auto rounded-2xl bg-white dark:bg-zinc-800 p-1 border border-slate-200 dark:border-zinc-700 shadow-sm mb-1.5 flex items-center justify-center overflow-hidden">
                <img
                  src={state.business.logo}
                  alt="Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-2xl bg-emerald-700 text-white font-black text-sm mb-1.5 shadow-sm">
                BT
              </div>
            )}
            <h4 className="font-black text-lg text-slate-900 dark:text-white">
              {state.business.accountName}
            </h4>
            <div className="text-[11px] text-slate-600 dark:text-zinc-400 space-y-0.5 mt-1">
              <div>ফোন: <strong className="text-slate-900 dark:text-white">{state.business.mobile}</strong> | ইমেইল: {state.business.email}</div>
              <div>ওয়েব: {state.business.website} | ঠিকানা: {state.business.address}</div>
              <div className="text-[10px] text-emerald-800 dark:text-emerald-300 font-medium pt-0.5">
                সত্তাধিকারী: {state.business.proprietorName} ({state.business.proprietorPhone})
              </div>
            </div>
            <div className="mt-2 inline-block px-3 py-0.5 rounded-full bg-emerald-200/80 dark:bg-emerald-900/80 text-[10px] font-bold text-emerald-900 dark:text-emerald-200">
              অফিশিয়াল মানি ভাউচার ও ট্রানজ্যাকশন স্লিপ
            </div>
          </div>

          {/* Receipt Meta */}
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
            <div>
              <span>মেমো নং:</span>{' '}
              <strong className="text-slate-800 dark:text-zinc-200 font-mono font-bold">{receiptNo}</strong>
            </div>
            <div className="text-right">
              <span>তারিখ:</span>{' '}
              <strong className="text-slate-800 dark:text-zinc-200">
                {formatDateTime(now, state.numeralLang)}
              </strong>
            </div>

            {/* Sender and Customer info */}
            {(data.senderName || data.senderPhone) && (
              <div className="col-span-2 pt-1 border-t border-slate-200/60 dark:border-zinc-700">
                <span>প্রেরকের বিবরণ:</span>{' '}
                <strong className="text-slate-800 dark:text-zinc-200">{data.senderName || 'নামহীন'}</strong>
                {data.senderPhone && ` (${data.senderPhone})`}
              </div>
            )}

            {(customerName || customerPhone) && (
              <div className="col-span-2">
                <span>গ্রাহক / প্রাপকের বিবরণ:</span>{' '}
                <strong className="text-slate-800 dark:text-zinc-200">{customerName}</strong>
                {customerPhone && ` (${customerPhone})`}
              </div>
            )}
          </div>

          {/* Details Table */}
          <div className="bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-slate-200 dark:border-zinc-700/80 space-y-2 text-xs">
            {data.from && data.to && (
              <div className="flex justify-between items-center pb-1.5 border-b border-slate-100 dark:border-zinc-800">
                <span className="text-slate-500 dark:text-zinc-400">মুদ্রা রূপান্তর:</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">
                  {formatCurrency(data.fromAmt, state.numeralLang)} {data.from} ➔ {formatCurrency(data.toAmt, state.numeralLang)} {data.to}
                </span>
              </div>
            )}

            {data.bankOrSvc && (
              <div className="space-y-1 pb-1.5 border-b border-slate-100 dark:border-zinc-800">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-zinc-400">মাধ্যম:</span>
                  <span className="font-bold text-slate-900 dark:text-zinc-100">
                    {data.bankOrSvc} {data.bankCountry === 'IN' ? '(ভারত 🇮🇳)' : '(বাংলাদেশ 🇧🇩)'}
                  </span>
                </div>
                {data.bankAcctName && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">ব্যাংক একাউন্ট নাম:</span>
                    <strong className="text-slate-800 dark:text-zinc-200">{data.bankAcctName}</strong>
                  </div>
                )}
                {data.bankAcctNumber && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">ব্যাংক একাউন্ট নাম্বার:</span>
                    <strong className="font-mono text-emerald-700 dark:text-emerald-400">{data.bankAcctNumber}</strong>
                  </div>
                )}
                {data.branch && (
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">শাখা:</span>
                    <span>{data.branch}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between text-slate-600 dark:text-zinc-400">
              <span>মূল টাকার পরিমাণ:</span>
              <span className="font-semibold text-slate-800 dark:text-zinc-200">
                {formatCurrency(data.bdtAmt, state.numeralLang)} ৳
              </span>
            </div>

            {data.totalFee && data.totalFee > 0 ? (
              <div className="flex justify-between text-slate-600 dark:text-zinc-400">
                <span>সার্ভিস চার্জ / কমিশন:</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  + {formatCurrency(data.totalFee, state.numeralLang)} ৳
                </span>
              </div>
            ) : null}

            <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-zinc-700 text-sm font-extrabold text-emerald-800 dark:text-emerald-400">
              <span>পরিশোধিত সর্বমোট:</span>
              <span className="text-base tracking-tight">
                {formatCurrency(data.totalBdt || data.bdtAmt, state.numeralLang)} ৳
              </span>
            </div>
          </div>

          {/* Amount In Bengali Words */}
          <div className="p-2.5 rounded-xl bg-emerald-100/60 dark:bg-emerald-950/40 text-[11px] text-emerald-950 dark:text-emerald-300 font-semibold">
            <strong>কথায়:</strong> {inWords}
          </div>

          {/* Attached Receipt Image in Receipt */}
          {data.receiptImage && (
            <div className="pt-2 border-t border-slate-200 dark:border-zinc-700 text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 flex items-center justify-center gap-1">
                <ImageIcon className="w-3 h-3" />
                সংযুক্ত রসিদ স্লিপ
              </span>
              <img
                src={data.receiptImage}
                alt="Receipt slip attachment"
                className="max-h-36 mx-auto rounded-xl border border-slate-200 dark:border-zinc-700 shadow-sm object-contain"
              />
            </div>
          )}

          <div className="text-center text-[10px] text-slate-400 dark:text-zinc-500 pt-1">
            স্বাক্ষর: ____________________ | অনুমোদিত ক্যাশিয়ার ও সত্তাধিকারী
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          <button
            type="button"
            onClick={handleCopyText}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-bold transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'কপি হয়েছে' : 'টেক্সট কপি'}</span>
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>প্রিন্ট / PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
