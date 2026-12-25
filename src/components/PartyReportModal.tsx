import React, { useState, useMemo } from 'react';
import { Party, PartyTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { 
  formatCurrency, 
  formatBengaliPartyDateTime, 
  toBengaliDigits 
} from '../utils/numberUtils';
import { 
  X, 
  Printer, 
  Download, 
  Share2, 
  FileText, 
  Copy, 
  Check, 
  Calendar,
  MessageCircle,
  Building2,
  UserCheck
} from 'lucide-react';

interface PartyReportModalProps {
  party: Party;
  isOpen: boolean;
  onClose: () => void;
}

export const PartyReportModal: React.FC<PartyReportModalProps> = ({
  party,
  isOpen,
  onClose,
}) => {
  const { state } = useApp();
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'this_month' | 'last_30_days' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [copied, setCopied] = useState(false);

  // Re-fetch party from state to have fresh data
  const currentParty = state.parties.find(p => p.id === party.id) || party;

  // Filter transactions
  const filteredTxs = useMemo(() => {
    const txs = [...(currentParty.transactions || [])];
    const now = new Date();

    if (filterPeriod === 'all') {
      return txs;
    }

    if (filterPeriod === 'this_month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return txs.filter(t => new Date(t.ts).getTime() >= startOfMonth);
    }

    if (filterPeriod === 'last_30_days') {
      const thirtyDaysAgo = now.getTime() - (30 * 24 * 60 * 60 * 1000);
      return txs.filter(t => new Date(t.ts).getTime() >= thirtyDaysAgo);
    }

    if (filterPeriod === 'custom') {
      return txs.filter(t => {
        const time = new Date(t.ts).getTime();
        if (customStartDate && time < new Date(customStartDate).getTime()) return false;
        if (customEndDate && time > new Date(customEndDate).getTime() + (24 * 60 * 60 * 1000)) return false;
        return true;
      });
    }

    return txs;
  }, [currentParty.transactions, filterPeriod, customStartDate, customEndDate]);

  // Sort ascending for chronological report display
  const chronologicalTxs = useMemo(() => {
    return [...filteredTxs].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
  }, [filteredTxs]);

  const totalGave = filteredTxs
    .filter(t => t.type === 'gave')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = filteredTxs
    .filter(t => t.type === 'received')
    .reduce((sum, t) => sum + t.amount, 0);

  const currentBalance = currentParty.currentBalance;
  const isReceivable = currentBalance >= 0;

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = ['ক্রম,তারিখ ও সময়,বিবরণ,দিলাম (Dr),পেলাম (Cr),জের / ব্যালেন্স'];
    const rows = chronologicalTxs.map((t, idx) => {
      const dateStr = formatBengaliPartyDateTime(t.ts).replace(/,/g, '');
      const desc = (t.description || '').replace(/,/g, ' ');
      const gave = t.type === 'gave' ? t.amount : 0;
      const received = t.type === 'received' ? t.amount : 0;
      return `${idx + 1},"${dateStr}","${desc}",${gave},${received},${t.balanceAfter}`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `statement_${currentParty.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateReportText = () => {
    const dateNow = new Date().toLocaleDateString('bn-BD');
    let text = `📄 *পার্টি হিসাব স্টেটমেন্ট রিপোর্ট*\n`;
    text += `🏢 প্রতিষ্ঠান: ${state.business.accountName}\n`;
    text += `👤 গ্রাহক / পার্টি: ${currentParty.name} (${currentParty.phone})\n`;
    text += `📅 রিপোর্ট তারিখ: ${dateNow}\n`;
    text += `---------------------------------\n`;
    text += `🔹 মোট দিলাম: ৳ ${formatCurrency(totalGave, state.numeralLang, 2)}\n`;
    text += `🔹 মোট পেলাম: ৳ ${formatCurrency(totalReceived, state.numeralLang, 2)}\n`;
    text += `🔸 বর্তমান ব্যালেন্স: ${isReceivable ? 'পাবো' : 'দেবো'} ৳ ${formatCurrency(Math.abs(currentBalance), state.numeralLang, 2)}\n`;
    text += `---------------------------------\n`;
    text += `*সর্বশেষ লেনদেনসমূহ:*\n`;
    
    chronologicalTxs.slice(-5).forEach(t => {
      const dateStr = formatBengaliPartyDateTime(t.ts);
      const typeStr = t.type === 'gave' ? 'দিলাম' : 'পেলাম';
      text += `• ${dateStr} - ${typeStr} ৳${formatCurrency(t.amount, state.numeralLang, 0)} (${t.description || ''})\n`;
    });

    text += `\nধন্যবাদ,\n${state.business.accountName}\nফোন: ${state.business.mobile}`;
    return text;
  };

  const handleCopyReport = () => {
    navigator.clipboard.writeText(generateReportText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = currentParty.phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(generateReportText());
    const targetPhone = cleanPhone.startsWith('88') ? cleanPhone : `88${cleanPhone}`;
    window.open(`https://wa.me/${targetPhone}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-zinc-900 w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-800/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-rose-100 dark:bg-rose-950/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-base">
                পার্টি লেজার রিপোর্ট
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {currentParty.name} • স্টেটমেন্ট ভিউ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300 dark:hover:bg-zinc-600 text-slate-700 dark:text-zinc-200 text-xs font-bold transition-all"
              title="প্রিন্ট করুন"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">প্রিন্ট</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300 dark:hover:bg-zinc-600 text-slate-700 dark:text-zinc-200 text-xs font-bold transition-all"
              title="CSV ডাউনলোড"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-3 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setFilterPeriod('all')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                filterPeriod === 'all'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
              }`}
            >
              সব সময় ({toBengaliDigits(currentParty.transactions?.length || 0)})
            </button>

            <button
              type="button"
              onClick={() => setFilterPeriod('this_month')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                filterPeriod === 'this_month'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
              }`}
            >
              চলতি মাস
            </button>

            <button
              type="button"
              onClick={() => setFilterPeriod('last_30_days')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                filterPeriod === 'last_30_days'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
              }`}
            >
              গত ৩০ দিন
            </button>

            <button
              type="button"
              onClick={() => setFilterPeriod('custom')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                filterPeriod === 'custom'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200'
              }`}
            >
              কাস্টম তারিখ
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="flex items-center gap-1 px-3 py-1 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? 'কপি হয়েছে' : 'কপি টেক্সট'}</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>হোয়াটসঅ্যাপ</span>
            </button>
          </div>
        </div>

        {/* Custom date range inputs */}
        {filterPeriod === 'custom' && (
          <div className="p-2.5 bg-slate-50 dark:bg-zinc-800/40 border-b border-slate-200 dark:border-zinc-800 flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-600 dark:text-zinc-400">তারিখ হতে:</span>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            />
            <span className="font-bold text-slate-600 dark:text-zinc-400">পর্যন্ত:</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-2 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
            />
          </div>
        )}

        {/* Printable Statement Body */}
        <div id="party-statement-printable" className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Header in Report */}
          <div className="border-b-2 border-slate-800 pb-4 flex items-start justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                {state.business.accountName || 'BT FT ACCOUNTING'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium mt-0.5">
                {state.business.address}
              </p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium">
                ফোন: {state.business.mobile} • সত্তাধিকারী: {state.business.proprietorName}
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-black text-xs uppercase tracking-wider">
                পার্টি স্টেটমেন্ট রিপোর্ট
              </span>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                তারিখ: {toBengaliDigits(new Date().toLocaleDateString('bn-BD'))}
              </p>
            </div>
          </div>

          {/* Party Info Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-slate-400 font-semibold">পার্টির নাম ও তথ্য:</p>
              <h4 className="font-black text-base text-slate-900 dark:text-zinc-100 mt-0.5">
                {currentParty.name}
              </h4>
              <p className="text-slate-600 dark:text-zinc-300 font-medium mt-0.5">
                মোবাইল: {currentParty.phone}
              </p>
              {currentParty.address && (
                <p className="text-slate-600 dark:text-zinc-300 font-medium">
                  ঠিকানা: {currentParty.address}
                </p>
              )}
            </div>

            <div className="sm:text-right flex flex-col justify-center">
              <p className="text-slate-400 font-semibold">বর্তমান ব্যালেন্সের স্থিতি:</p>
              <div className={`text-xl font-black mt-0.5 ${
                currentBalance === 0
                  ? 'text-slate-500'
                  : isReceivable
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-teal-600 dark:text-teal-400'
              }`}>
                {isReceivable ? 'পাবো' : 'দেবো'} ৳ {formatCurrency(Math.abs(currentBalance), state.numeralLang, 2)}
              </div>
              <p className="text-[11px] text-slate-400">
                পার্টি ধরণ: {currentParty.type === 'customer' ? 'কাস্টমার / খরিদ্দার' : 'সাপ্লায়ার / মহাজন'}
              </p>
            </div>
          </div>

          {/* Financial Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
            <div className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
              <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 block">
                মোট দিলাম / বিক্রয়
              </span>
              <span className="text-base sm:text-lg font-black text-rose-700 dark:text-rose-300 mt-0.5 block">
                {formatCurrency(totalGave, state.numeralLang, 2)}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900">
              <span className="text-[11px] font-bold text-teal-600 dark:text-teal-400 block">
                মোট পেলাম / জমা
              </span>
              <span className="text-base sm:text-lg font-black text-teal-700 dark:text-teal-300 mt-0.5 block">
                {formatCurrency(totalReceived, state.numeralLang, 2)}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
              <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 block">
                মোট ভাউচার সংখ্যা
              </span>
              <span className="text-base sm:text-lg font-black text-blue-700 dark:text-blue-300 mt-0.5 block">
                {toBengaliDigits(filteredTxs.length)} টি
              </span>
            </div>
          </div>

          {/* Statement Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-zinc-700 rounded-2xl">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700 font-extrabold text-slate-700 dark:text-zinc-300">
                  <th className="py-2.5 px-3 w-10 text-center">ক্রম</th>
                  <th className="py-2.5 px-3">তারিখ ও সময়</th>
                  <th className="py-2.5 px-3">লেনদেনের বিবরণ</th>
                  <th className="py-2.5 px-3 text-right bg-rose-50/60 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300">
                    দিলাম (Dr)
                  </th>
                  <th className="py-2.5 px-3 text-right bg-teal-50/60 dark:bg-teal-950/20 text-teal-700 dark:text-teal-300">
                    পেলাম (Cr)
                  </th>
                  <th className="py-2.5 px-3 text-right">জের / স্থিতি</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                {chronologicalTxs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      এই সময়ের মধ্যে কোনো লেনদেন রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  chronologicalTxs.map((t, idx) => {
                    const isGave = t.type === 'gave';
                    const bal = t.balanceAfter;
                    const isBalRec = bal >= 0;
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-zinc-800/40">
                        <td className="py-2.5 px-3 text-center text-slate-400 font-medium">
                          {toBengaliDigits(idx + 1)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                          {formatBengaliPartyDateTime(t.ts)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-zinc-300 font-medium">
                          {t.description || (isGave ? 'পণ্য বিক্রয় / প্রদান' : 'টাকা গ্রহণ / জমা')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-rose-600 bg-rose-50/30 dark:bg-rose-950/10 whitespace-nowrap">
                          {isGave ? formatCurrency(t.amount, state.numeralLang, 2) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-teal-600 bg-teal-50/30 dark:bg-teal-950/10 whitespace-nowrap">
                          {!isGave ? formatCurrency(t.amount, state.numeralLang, 2) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black whitespace-nowrap">
                          <span className={isBalRec ? 'text-rose-600' : 'text-teal-600'}>
                            {isBalRec ? 'পাবো' : 'দেবো'} {formatCurrency(Math.abs(bal), state.numeralLang, 2)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 dark:bg-zinc-800 font-black text-xs border-t-2 border-slate-300 dark:border-zinc-700">
                  <td colSpan={3} className="py-3 px-3 text-slate-800 dark:text-zinc-100">
                    সর্বমোট হিসাব
                  </td>
                  <td className="py-3 px-3 text-right text-rose-700 dark:text-rose-300 bg-rose-100/80 dark:bg-rose-950/60">
                    {formatCurrency(totalGave, state.numeralLang, 2)}
                  </td>
                  <td className="py-3 px-3 text-right text-teal-700 dark:text-teal-300 bg-teal-100/80 dark:bg-teal-950/60">
                    {formatCurrency(totalReceived, state.numeralLang, 2)}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-900 dark:text-zinc-100 font-black">
                    {isReceivable ? 'পাবো' : 'দেবো'} {formatCurrency(Math.abs(currentBalance), state.numeralLang, 2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Footer Signature */}
          <div className="pt-8 flex justify-between text-xs text-slate-500 border-t border-slate-200 dark:border-zinc-800">
            <div>
              <p className="border-t border-slate-400 pt-1 px-4 text-center">গ্রাহকের স্বাক্ষর</p>
            </div>
            <div>
              <p className="border-t border-slate-400 pt-1 px-4 text-center">কর্তৃপক্ষের স্বাক্ষর</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
