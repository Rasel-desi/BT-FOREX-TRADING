import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { TransferRecord } from '../types';
import { 
  Building2, 
  Smartphone, 
  Banknote, 
  Plus, 
  Search, 
  Copy, 
  Check, 
  Trash2, 
  Edit3, 
  FileText, 
  Download, 
  DollarSign,
  Calendar,
  Layers,
  Image as ImageIcon,
  Eye,
  X,
  Phone,
  User
} from 'lucide-react';
import { 
  formatCurrency, 
  formatDateTime 
} from '../utils/numberUtils';

interface TransfersTabProps {
  onOpenNewTransfer: () => void;
  onEditTransfer: (record: TransferRecord) => void;
  onViewReceipt: (record: TransferRecord) => void;
}

export const TransfersTab: React.FC<TransfersTabProps> = ({
  onOpenNewTransfer,
  onEditTransfer,
  onViewReceipt,
}) => {
  const { state, deleteTransfer } = useApp();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Image preview modal state
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Statistics calculation
  const stats = useMemo(() => {
    const list = state.transfers || [];
    const totalCount = list.length;
    const totalBdt = list.reduce((sum, item) => sum + (item.amt || 0), 0);

    const todayStr = new Date().toISOString().split('T')[0];
    const todayBdt = list
      .filter((item) => (item.ts || '').startsWith(todayStr))
      .reduce((sum, item) => sum + (item.amt || 0), 0);

    return { totalCount, totalBdt, todayBdt };
  }, [state.transfers]);

  // Filter transfers
  const filteredTransfers = useMemo(() => {
    return (state.transfers || []).filter((item) => {
      if (filterType !== 'all' && item.type !== filterType) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTxn = (item.txn || '').toLowerCase().includes(q);
        const matchCustomer = (item.recipientName || item.customerName || '').toLowerCase().includes(q);
        const matchSender = (item.senderName || '').toLowerCase().includes(q);
        const matchPhone = (item.recipientPhone || item.customerPhone || '').toLowerCase().includes(q) ||
                           (item.senderPhone || '').toLowerCase().includes(q) ||
                           (item.mob || '').toLowerCase().includes(q);
        const matchBank = (item.bank || '').toLowerCase().includes(q) || (item.branch || '').toLowerCase().includes(q);
        const matchAcctName = (item.bankAcctName || '').toLowerCase().includes(q);
        const matchAcctNum = (item.bankAcctNumber || item.acct || '').toLowerCase().includes(q);
        const matchSvc = (item.svc || '').toLowerCase().includes(q);

        return matchTxn || matchCustomer || matchSender || matchPhone || matchBank || matchAcctName || matchAcctNum || matchSvc;
      }
      return true;
    });
  }, [state.transfers, filterType, search]);

  // Copy plain text receipt
  const handleCopySummary = (e: TransferRecord) => {
    const lines: string[] = [
      `🧾 BT FT ACCOUNTING - ট্রান্সফার স্লিপ`,
      `━━━━━━━━━━━━━━━━━━━━━━━━`,
    ];
    if (state.business.accountName) lines.push(`প্রতিষ্ঠান: ${state.business.accountName}`);
    if (state.business.mobile) lines.push(`ফোন: ${state.business.mobile}`);
    
    if (e.type === 'bank') {
      lines.push(`মাধ্যম: ব্যাংক ট্রান্সফার (${e.bankCountry === 'IN' ? 'ভারত 🇮🇳' : 'বাংলাদেশ 🇧🇩'})`);
      lines.push(`ব্যাংক: ${e.bank}`);
      lines.push(`হিসাবের নাম: ${e.bankAcctName || e.acct}`);
      lines.push(`হিসাব নম্বর: ${e.bankAcctNumber || e.acct}`);
      if (e.branch) lines.push(`শাখা: ${e.branch}`);
      if (e.routing) lines.push(`রাউটিং / IFSC: ${e.routing}`);
    } else if (e.type === 'mobile') {
      lines.push(`মাধ্যম: মোবাইল ব্যাংকিং (${e.svc})`);
      lines.push(`মোবাইল নম্বর: ${e.mob} (${e.mfsType === 'personal' ? 'ব্যক্তিগত' : e.mfsType === 'agent' ? 'এজেন্ট' : 'মার্চেন্ট'})`);
    } else {
      lines.push(`মাধ্যম: কাউন্টার নগদ লেনদেন`);
    }

    if (e.senderName) lines.push(`প্রেরক: ${e.senderName} ${e.senderPhone ? `(${e.senderPhone})` : ''}`);
    if (e.recipientName || e.customerName) {
      lines.push(`গ্রাহক/প্রাপক: ${e.recipientName || e.customerName} ${e.recipientPhone || e.customerPhone ? `(${e.recipientPhone || e.customerPhone})` : ''}`);
    }

    lines.push(`ট্রানজ্যাকশন আইডি: ${e.txn}`);
    lines.push(`পরিমাণ: ${formatCurrency(e.amt, state.numeralLang)} টাকা`);

    if (e.foreignAmt && e.foreignCurr) {
      lines.push(`সমতুল্য বৈদেশিক মুদ্রা: ${formatCurrency(e.foreignAmt, state.numeralLang)} ${e.foreignCurr}`);
    }
    if (e.rateApplied) {
      lines.push(`রেট: ${formatCurrency(e.rateApplied, state.numeralLang, 2)}`);
    }

    lines.push(`তারিখ ও সময়: ${formatDateTime(e.ts, state.numeralLang)}`);

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedId(e.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (id: string) => {
    if (confirm('আপনি কি এই ট্রান্সফার রেকর্ডটি মুছে ফেলতে চান?')) {
      deleteTransfer(id);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (!state.transfers || state.transfers.length === 0) {
      alert('এক্সপোর্ট করার মতো কোনো ডাটা নেই');
      return;
    }

    const headers = [
      'তারিখ', 
      'মাধ্যম', 
      'দেশ',
      'ট্রানজ্যাকশন আইডি', 
      'পরিমাণ (টাকা)', 
      'ব্যাংক/সার্ভিস', 
      'ব্যাংক একাউন্ট নাম',
      'ব্যাংক একাউন্ট নাম্বার',
      'প্রেরকের নাম',
      'প্রেরকের মোবাইল',
      'গ্রাহক/প্রাপকের নাম',
      'গ্রাহকের মোবাইল',
      'মন্তব্য'
    ];

    const rows = state.transfers.map((t) => [
      `"${new Date(t.ts).toLocaleDateString('bn-BD')}"`,
      `"${t.type === 'bank' ? 'ব্যাংক' : t.type === 'mobile' ? 'মোবাইল ব্যাংকিং' : 'নগদ'}"`,
      `"${t.bankCountry === 'IN' ? 'ভারত' : 'বাংলাদেশ'}"`,
      `"${t.txn}"`,
      `"${t.amt}"`,
      `"${t.bank || t.svc || 'নগদ'}"`,
      `"${t.bankAcctName || t.acct || ''}"`,
      `"${t.bankAcctNumber || ''}"`,
      `"${t.senderName || ''}"`,
      `"${t.senderPhone || ''}"`,
      `"${t.recipientName || t.customerName || ''}"`,
      `"${t.recipientPhone || t.customerPhone || ''}"`,
      `"${t.note || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BT_FT_ACCOUNTING_Transfers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              মোট ট্রান্সফার সংখ্যা
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-zinc-100">
              {formatCurrency(stats.totalCount, state.numeralLang, 0)} টি
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              সর্বমোট ভলিউম
            </div>
            <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(stats.totalBdt, state.numeralLang)} ৳
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-zinc-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              আজকের লেনদেন
            </div>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
              {formatCurrency(stats.todayBdt, state.numeralLang)} ৳
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 dark:border-zinc-800 space-y-3.5">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>ফান্ড ট্রান্সফার ও লেনদেন খতিয়ান (BT FT Ledger)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              বাংলাদেশ ও ভারত ব্যাংক ট্রান্সফার, রসিদ আপলোড এবং খতিয়ান ট্র্যাকিং
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold transition-all border border-slate-200 dark:border-zinc-700"
              title="CSV ফাইলে ডাউনলোড করুন"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV এক্সপোর্ট</span>
            </button>

            <button
              type="button"
              onClick={onOpenNewTransfer}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন ট্রান্সফার</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ট্রানজ্যাকশন আইডি, ব্যাংক, হিসাব নাম/নম্বর বা প্রেরক/গ্রাহকের মোবাইল নম্বর দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'সকল' },
              { id: 'bank', label: 'ব্যাংক' },
              { id: 'mobile', label: 'মোবাইল ব্যাংকিং' },
              { id: 'cash', label: 'নগদ' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  filterType === f.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transfers List */}
        {filteredTransfers.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
              <Banknote className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
              {search || filterType !== 'all'
                ? 'কোনো তথ্য খুঁজে পাওয়া যায়নি'
                : 'এখনো কোনো ট্রান্সফার সেভ করা হয়নি। উপরের বোতামে ক্লিক করে যুক্ত করুন।'}
            </p>
            <button
              type="button"
              onClick={onOpenNewTransfer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>প্রথম ট্রান্সফার যোগ করুন</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {filteredTransfers.map((item) => {
              const isBank = item.type === 'bank';
              const isMobile = item.type === 'mobile';
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80 hover:border-emerald-300 dark:hover:border-emerald-700/60 transition-all space-y-3"
                >
                  {/* Top line: Amount & Type badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-xl shrink-0 ${
                        isBank
                          ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                          : isMobile
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                      }`}>
                        {isBank ? <Building2 className="w-5 h-5" /> : isMobile ? <Smartphone className="w-5 h-5" /> : <Banknote className="w-5 h-5" />}
                      </div>

                      <div>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 tracking-tight">
                            {formatCurrency(item.amt, state.numeralLang)} ৳
                          </span>

                          {item.foreignAmt && item.foreignCurr && (
                            <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 bg-white dark:bg-zinc-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-zinc-700">
                              ≈ {formatCurrency(item.foreignAmt, state.numeralLang)} {item.foreignCurr}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-400 dark:text-zinc-500">
                          {formatDateTime(item.ts, state.numeralLang)}
                        </div>
                      </div>
                    </div>

                    {/* Txn ID & Country Badge */}
                    <div className="text-right flex items-center gap-1.5">
                      {isBank && (
                        <span className="text-xs px-2 py-0.5 rounded-lg bg-slate-200/80 dark:bg-zinc-700 font-bold text-slate-700 dark:text-zinc-200">
                          {item.bankCountry === 'IN' ? '🇮🇳 ভারত' : '🇧🇩 বাংলাদেশ'}
                        </span>
                      )}
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-zinc-700/80 text-[11px] font-mono font-bold text-slate-700 dark:text-zinc-300">
                        {item.txn}
                      </span>
                    </div>
                  </div>

                  {/* Bank/MFS Detailed Information */}
                  <div className="text-xs text-slate-600 dark:text-zinc-300 space-y-2 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                    {isBank && (
                      <div className="space-y-1.5">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{item.bank}</span>
                          {item.branch && <span className="text-slate-400 font-normal">· {item.branch}</span>}
                        </div>

                        {/* Distinct Bank Account Name & Bank Account Number */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-zinc-800 text-[11px]">
                          <div>
                            <span className="text-slate-400">ব্যাংক একাউন্ট নাম:</span>{' '}
                            <strong className="text-slate-800 dark:text-zinc-200 font-bold">
                              {item.bankAcctName || item.acct || '—'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-400">ব্যাংক একাউন্ট নাম্বার:</span>{' '}
                            <strong className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                              {item.bankAcctNumber || item.acct || '—'}
                            </strong>
                          </div>
                          {item.routing && (
                            <div className="sm:col-span-2 text-slate-400">
                              রাউটিং / IFSC: <span className="font-mono font-semibold text-slate-600 dark:text-zinc-300">{item.routing}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {isMobile && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div>
                          <strong>{item.svc}</strong> (
                          {item.mfsType === 'personal'
                            ? 'ব্যক্তিগত'
                            : item.mfsType === 'agent'
                            ? 'এজেন্ট'
                            : 'মার্চেন্ট'}
                          )
                        </div>
                        <div className="text-slate-500 dark:text-zinc-400 font-medium">
                          মোবাইল: <strong className="font-mono text-emerald-700 dark:text-emerald-400">{item.mob}</strong>
                        </div>
                      </div>
                    )}

                    {!isBank && !isMobile && (
                      <div>
                        <strong>নগদ লেনদেন / কাউন্টার হ্যান্ডওভার</strong>
                      </div>
                    )}

                    {/* Sender and Customer Mobile details */}
                    {(item.senderName || item.senderPhone || item.recipientName || item.customerName || item.recipientPhone || item.customerPhone) && (
                      <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        {(item.senderName || item.senderPhone) && (
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              প্রেরক: <strong className="text-slate-800 dark:text-zinc-200">{item.senderName || 'নামহীন'}</strong>
                              {item.senderPhone && <span className="font-mono ml-1">({item.senderPhone})</span>}
                            </span>
                          </div>
                        )}

                        {(item.recipientName || item.customerName || item.recipientPhone || item.customerPhone) && (
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              গ্রাহক: <strong className="text-slate-800 dark:text-zinc-200">{item.recipientName || item.customerName}</strong>
                              {(item.recipientPhone || item.customerPhone) && (
                                <span className="font-mono ml-1">({item.recipientPhone || item.customerPhone})</span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Receipt Uploaded Image Thumbnail Preview */}
                    {item.receiptImage && (
                      <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={item.receiptImage}
                            alt="Receipt"
                            className="w-10 h-10 object-cover rounded-lg border border-slate-200 dark:border-zinc-700 shadow-sm cursor-pointer hover:scale-105 transition-transform"
                            onClick={() => setPreviewImage(item.receiptImage || null)}
                          />
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5" />
                            রসিদ ছবি সংযুক্ত
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPreviewImage(item.receiptImage || null)}
                          className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-zinc-400 hover:text-emerald-600 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>ছবি দেখুন</span>
                        </button>
                      </div>
                    )}

                    {item.note && (
                      <div className="text-[11px] text-slate-400 italic">
                        নোট: {item.note}
                      </div>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopySummary(item)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold border border-slate-200 dark:border-zinc-700 transition-all"
                      title="হোয়াটসঅ্যাপ বা এসএমএস এর জন্য কপি করুন"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'কপি হয়েছে' : 'কপি'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onViewReceipt(item)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-200 dark:border-amber-800 transition-all"
                      title="ডিজিটাল রসিদ ও ভাউচার দেখুন"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>রসিদ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditTransfer(item)}
                      className="p-2 rounded-xl bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 transition-all"
                      title="এডিট করুন"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl bg-white dark:bg-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-500 border border-slate-200 dark:border-zinc-700 transition-all"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox image preview modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative max-w-2xl w-full bg-white dark:bg-zinc-900 rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
              <span className="font-bold text-sm text-slate-800 dark:text-zinc-200">
                সংযুক্ত রসিদ / স্লিপ
              </span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto flex items-center justify-center bg-slate-50 dark:bg-zinc-950 rounded-2xl p-2">
              <img
                src={previewImage}
                alt="Receipt Full Preview"
                className="max-h-[70vh] w-auto object-contain rounded-xl shadow-md"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
