import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AgentOrder } from '../../types';
import { INDIA_BANKS } from '../../data/currencies';
import { formatCurrency, formatDateTime, parseNum, toBengaliDigits } from '../../utils/numberUtils';
import {
  Globe2,
  Plus,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Search,
  Upload,
  Eye,
  X,
  Building2,
} from 'lucide-react';

export const IndianAgentPanel: React.FC = () => {
  const { state, currentUser, agentOrders, addAgentOrder, updateAgentOrder } = useApp();

  const inAgents = useMemo(() => state.users.filter(u => u.role === 'in_agent'), [state.users]);
  const [viewedAgentMobile, setViewedAgentMobile] = useState<string>(() => {
    if (currentUser?.role === 'in_agent') return currentUser.mobile;
    return inAgents[0]?.mobile || '';
  });

  const activeAgent = useMemo(() => {
    if (currentUser?.role === 'in_agent') return currentUser;
    return inAgents.find(a => a.mobile === viewedAgentMobile) || inAgents[0] || null;
  }, [currentUser, inAgents, viewedAgentMobile]);

  const inrRate = state.rates['INR'] || { buy: 70, sell: 72 };
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  // New Indian Payout / Collection Form
  const [direction, setDirection] = useState<'send' | 'receive'>('send');
  const [indianMethod, setIndianMethod] = useState<'BANK' | 'UPI' | 'IMPS' | 'NEFT' | 'CASH'>('BANK');
  const [indianBank, setIndianBank] = useState(INDIA_BANKS[0] || 'State Bank of India (SBI)');
  const [indianAcctName, setIndianAcctName] = useState('');
  const [indianAcctNumber, setIndianAcctNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [upiId, setUpiId] = useState('');
  const [amountInr, setAmountInr] = useState('');
  const [amountBdt, setAmountBdt] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [utrId, setUtrId] = useState('');
  const [note, setNote] = useState('');

  // Complete Order Inline Box
  const [completingOrderId, setCompletingOrderId] = useState<string | null>(null);
  const [confirmUtr, setConfirmUtr] = useState('');
  const [confirmReceipt, setConfirmReceipt] = useState<string | undefined>(undefined);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const myOrders = useMemo(() => {
    return agentOrders.filter(
      o => o.panelType === 'in_agent' && (!activeAgent || o.agentMobile === activeAgent.mobile)
    );
  }, [agentOrders, activeAgent]);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const pendingCount = myOrders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const todayInr = myOrders
      .filter(o => o.status === 'completed' && o.ts.startsWith(todayStr))
      .reduce((s, o) => s + (o.amountInr || 0), 0);
    const totalCompletedInr = myOrders
      .filter(o => o.status === 'completed')
      .reduce((s, o) => s + (o.amountInr || 0), 0);
    const totalCommission = myOrders
      .filter(o => o.status === 'completed')
      .reduce((s, o) => s + (o.commissionBdt || 0), 0);
    return { pendingCount, todayInr, totalCompletedInr, totalCommission };
  }, [myOrders]);

  const filteredOrders = useMemo(() => {
    return myOrders.filter(o => {
      if (statusFilter === 'pending' && o.status !== 'pending' && o.status !== 'processing') return false;
      if (statusFilter === 'completed' && o.status !== 'completed') return false;
      if (methodFilter !== 'all' && o.indianMethod !== methodFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (o.indianBank || '').toLowerCase().includes(q) ||
          (o.indianAcctName || '').toLowerCase().includes(q) ||
          (o.indianAcctNumber || '').includes(q) ||
          (o.upiId || '').toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.trxOrUtrId || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myOrders, statusFilter, methodFilter, search]);

  const handleInrChange = (val: string) => {
    setAmountInr(val);
    const n = parseNum(val);
    const rate = direction === 'send' ? inrRate.sell : inrRate.buy;
    if (n > 0 && rate > 0) {
      setAmountBdt(((n * 100) / rate).toFixed(2));
    } else {
      setAmountBdt('');
    }
  };

  const handleBdtChange = (val: string) => {
    setAmountBdt(val);
    const n = parseNum(val);
    const rate = direction === 'send' ? inrRate.sell : inrRate.buy;
    if (n > 0 && rate > 0) {
      setAmountInr(((n * rate) / 100).toFixed(2));
    } else {
      setAmountInr('');
    }
  };

  const handleAddIndianEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const inrVal = parseNum(amountInr);
    const bdtVal = parseNum(amountBdt);
    if (!inrVal || inrVal <= 0 || !activeAgent) return;

    const rate = direction === 'send' ? inrRate.sell : inrRate.buy;
    const finalBdt = bdtVal > 0 ? bdtVal : Number(((inrVal * 100) / rate).toFixed(2));
    const comm = Number(((finalBdt * (activeAgent.commissionRate || 1.2)) / 100).toFixed(2));

    addAgentOrder({
      panelType: 'in_agent',
      agentMobile: activeAgent.mobile,
      agentName: activeAgent.name,
      direction,
      indianMethod,
      indianBank: indianMethod === 'CASH' ? 'Cash Counter' : indianBank,
      indianAcctName: indianAcctName.trim() || undefined,
      indianAcctNumber: indianAcctNumber.trim() || undefined,
      ifscCode: ifscCode.trim().toUpperCase() || undefined,
      upiId: upiId.trim() || undefined,
      amountBdt: finalBdt,
      amountInr: inrVal,
      rateApplied: rate,
      commissionBdt: comm,
      customerName: customerName.trim() || indianAcctName.trim() || 'গ্রাহক',
      customerPhone: customerPhone.trim(),
      trxOrUtrId: utrId.trim() || undefined,
      note: note.trim(),
      status: utrId.trim() ? 'completed' : 'pending',
      createdBy: currentUser?.name || activeAgent.name,
    });

    setIndianAcctName('');
    setIndianAcctNumber('');
    setIfscCode('');
    setUpiId('');
    setAmountInr('');
    setAmountBdt('');
    setCustomerName('');
    setCustomerPhone('');
    setUtrId('');
    setNote('');
    setShowNewForm(false);
  };

  const handleReceiptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setConfirmReceipt(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleCompleteOrder = (orderId: string) => {
    updateAgentOrder(orderId, {
      status: 'completed',
      trxOrUtrId: confirmUtr.trim() || `UTR${Date.now().toString().slice(-10)}`,
      receiptImage: confirmReceipt,
    });
    setCompletingOrderId(null);
    setConfirmUtr('');
    setConfirmReceipt(undefined);
  };

  const handleCopySlip = (ord: AgentOrder) => {
    const lines = [
      `ইন্ডিয়ান এজেন্ট পেআউট স্লিপ (${ord.indianMethod})`,
      ord.indianMethod === 'UPI'
        ? `UPI ID: ${ord.upiId}`
        : `ব্যাংক: ${ord.indianBank} | A/C: ${ord.indianAcctNumber || '—'} | IFSC: ${ord.ifscCode || '—'}`,
      ord.indianAcctName ? `অ্যাকাউন্ট নাম: ${ord.indianAcctName}` : '',
      `পরিমাণ (INR): ₹ ${formatCurrency(ord.amountInr || 0, state.numeralLang, 2)}`,
      `সমতুল্য (BDT): ৳ ${formatCurrency(ord.amountBdt, state.numeralLang, 2)} (রেট: ${ord.rateApplied || inrRate.sell})`,
      ord.trxOrUtrId ? `UTR / Ref: ${ord.trxOrUtrId}` : '',
      `অবস্থা: ${ord.status === 'completed' ? 'সম্পন্ন' : 'পেন্ডিং'}`,
      `এজেন্ট: ${ord.agentName}`,
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard.writeText(lines);
    setCopiedId(ord.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Indian Agent Header Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100">
                ইন্ডিয়ান এজেন্ট প্যানেল (INR / Bank / UPI)
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {activeAgent
                ? `${activeAgent.name} · ${activeAgent.mobile} · ${activeAgent.area || 'ভারত'}`
                : 'ভারতীয় ব্যাংক, UPI, IMPS ও NEFT পেআউট পরিচালনা'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser?.role === 'admin' && inAgents.length > 1 && (
              <select
                value={activeAgent?.mobile || ''}
                onChange={e => setViewedAgentMobile(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-xs font-bold text-slate-800 dark:text-zinc-100"
              >
                {inAgents.map(a => (
                  <option key={a.mobile} value={a.mobile}>
                    {a.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setShowNewForm(!showNewForm)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন INR পেআউট</span>
            </button>
          </div>
        </div>

        {/* Dual-Currency KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">INR ওয়ালেট ব্যালেন্স</div>
            <div className="text-lg font-black text-indigo-700 dark:text-indigo-400 tabular-nums mt-1">
              ₹ {formatCurrency(activeAgent?.walletInr || 0, state.numeralLang, 0)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              BDT স্থিতি: ৳ {formatCurrency(activeAgent?.walletBdt || 0, state.numeralLang, 0)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">পেন্ডিং INR অর্ডার</div>
            <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums mt-1">
              {toBengaliDigits(stats.pendingCount)} টি
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              আজকের পেআউট: ₹ {formatCurrency(stats.todayInr, state.numeralLang, 0)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">লাইভ রেট (১০০ ৳ =)</div>
            <div className="text-lg font-black text-slate-900 dark:text-zinc-100 tabular-nums mt-1">
              ₹ {formatCurrency(inrRate.sell, state.numeralLang, 2)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              কেনা: ₹ {formatCurrency(inrRate.buy, state.numeralLang, 2)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">সর্বমোট সম্পন্ন ও কমিশন</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
              ₹ {formatCurrency(stats.totalCompletedInr, state.numeralLang, 0)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              কমিশন: ৳ {formatCurrency(stats.totalCommission, state.numeralLang, 0)}
            </div>
          </div>
        </div>

        {/* Indian Agent Settlement Info Bar */}
        {activeAgent && (activeAgent.upiId || activeAgent.indianBankInfo) && (
          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-zinc-400">
            {activeAgent.upiId && (
              <span>
                এজেন্ট UPI: <strong className="font-mono text-slate-900 dark:text-zinc-100">{activeAgent.upiId}</strong>
              </span>
            )}
            {activeAgent.indianBankInfo && (
              <span>
                ব্যাংক: <strong className="text-slate-900 dark:text-zinc-100">{activeAgent.indianBankInfo}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* New Indian Payout Form */}
      {showNewForm && (
        <form
          onSubmit={handleAddIndianEntry}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              নতুন ইন্ডিয়ান ব্যাংক / UPI পেআউট এন্ট্রি
            </h3>
            <button type="button" onClick={() => setShowNewForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ধরণ</label>
              <select
                value={direction}
                onChange={e => setDirection(e.target.value as 'send' | 'receive')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              >
                <option value="send">ভারতে পেআউট (BDT → INR)</option>
                <option value="receive">ভারত থেকে রিসিভ (INR → BDT)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">পেমেন্ট মাধ্যম</label>
              <select
                value={indianMethod}
                onChange={e => setIndianMethod(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              >
                <option value="BANK">Indian Bank Transfer</option>
                <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="IMPS">IMPS Instant</option>
                <option value="NEFT">NEFT</option>
                <option value="CASH">ক্যাশ হ্যান্ডওভার</option>
              </select>
            </div>

            {indianMethod === 'UPI' ? (
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">প্রাপকের UPI ID *</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="যেমন: rahul.sen@okhdfcbank"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                />
              </div>
            ) : indianMethod !== 'CASH' ? (
              <>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ইন্ডিয়ান ব্যাংক</label>
                  <select
                    value={indianBank}
                    onChange={e => setIndianBank(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                  >
                    {INDIA_BANKS.map(b => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">অ্যাকাউন্ট হোল্ডারের নাম *</label>
                  <input
                    type="text"
                    value={indianAcctName}
                    onChange={e => setIndianAcctName(e.target.value)}
                    placeholder="Account Holder Name"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">অ্যাকাউন্ট নম্বর *</label>
                  <input
                    type="text"
                    value={indianAcctNumber}
                    onChange={e => setIndianAcctNumber(e.target.value)}
                    placeholder="Account Number"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">IFSC কোড *</label>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={e => setIfscCode(e.target.value)}
                    placeholder="যেমন: SBIN0001892"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono uppercase"
                  />
                </div>
              </>
            ) : null}

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">পরিমাণ (₹ INR) *</label>
              <input
                type="text"
                inputMode="decimal"
                value={amountInr}
                onChange={e => handleInrChange(e.target.value)}
                placeholder="যেমন: 35000"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">সমতুল্য (৳ BDT)</label>
              <input
                type="text"
                inputMode="decimal"
                value={amountBdt}
                onChange={e => handleBdtChange(e.target.value)}
                placeholder="অটো ক্যালকুলেট হবে"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">গ্রাহকের নাম ও ফোন</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="গ্রাহকের নাম"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  placeholder="+91..."
                  className="w-32 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">UTR / Reference ID (ঐচ্ছিক)</label>
              <input
                type="text"
                value={utrId}
                onChange={e => setUtrId(e.target.value)}
                placeholder="UTR দিলে সাথে সাথে সম্পন্ন হবে"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">মন্তব্য</label>
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="যেমন: হাসপাতাল বিল, ব্যবসা পেমেন্ট..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      {/* Indian Payout Orders Queue */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ব্যাংক, অ্যাকাউন্ট নম্বর, UPI ID বা UTR দিয়ে খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              value={methodFilter}
              onChange={e => setMethodFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-xs font-bold text-slate-700 dark:text-zinc-200"
            >
              <option value="all">সব মাধ্যম</option>
              <option value="BANK">BANK</option>
              <option value="UPI">UPI</option>
              <option value="IMPS">IMPS</option>
              <option value="NEFT">NEFT</option>
              <option value="CASH">CASH</option>
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-xl">
              {[
                { id: 'all', label: 'সকল' },
                { id: 'pending', label: 'পেন্ডিং' },
                { id: 'completed', label: 'সম্পন্ন' },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id as any)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    statusFilter === f.id
                      ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">কোনো ইন্ডিয়ান পেআউট অর্ডার পাওয়া যায়নি।</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {filteredOrders.map(ord => {
              const isCompleting = completingOrderId === ord.id;
              return (
                <div key={ord.id} className="py-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <span className="font-extrabold text-slate-900 dark:text-zinc-100">
                          {ord.indianMethod === 'UPI'
                            ? `UPI · ${ord.upiId}`
                            : `${ord.indianBank || ord.indianMethod} · ${ord.indianAcctName || ord.customerName}`}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span
                          className={`font-bold ${
                            ord.status === 'completed'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : ord.status === 'rejected'
                              ? 'text-rose-600'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {ord.status === 'completed'
                            ? 'সম্পন্ন'
                            : ord.status === 'rejected'
                            ? 'বাতিল'
                            : 'পেন্ডিং'}
                        </span>
                      </div>

                      {ord.indianAcctNumber && (
                        <div className="text-[11px] font-mono text-slate-600 dark:text-zinc-300">
                          A/C: {ord.indianAcctNumber} {ord.ifscCode ? `· IFSC: ${ord.ifscCode}` : ''}
                        </div>
                      )}

                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        গ্রাহক: <strong className="text-slate-700 dark:text-zinc-300">{ord.customerName}</strong> ·{' '}
                        {formatDateTime(ord.ts, state.numeralLang)}
                        {ord.rateApplied ? ` · রেট: ${formatCurrency(ord.rateApplied, state.numeralLang, 2)}` : ''}
                      </div>

                      {ord.trxOrUtrId && (
                        <div className="text-[11px] font-mono text-indigo-700 dark:text-indigo-400">
                          UTR / Ref: {ord.trxOrUtrId}
                        </div>
                      )}
                      {ord.note && <div className="text-[11px] text-slate-400">{ord.note}</div>}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <div className="text-left sm:text-right tabular-nums">
                        <div className="text-base font-black text-indigo-700 dark:text-indigo-400">
                          ₹ {formatCurrency(ord.amountInr || 0, state.numeralLang, 2)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                          ৳ {formatCurrency(ord.amountBdt, state.numeralLang, 0)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {ord.receiptImage && (
                          <button
                            type="button"
                            onClick={() => setPreviewImg(ord.receiptImage || null)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300"
                            title="স্লিপ দেখুন"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleCopySlip(ord)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300"
                          title="স্লিপ কপি করুন"
                        >
                          {copiedId === ord.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {ord.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setCompletingOrderId(isCompleting ? null : ord.id);
                                setConfirmUtr('');
                                setConfirmReceipt(undefined);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>UTR নিশ্চিত</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateAgentOrder(ord.id, { status: 'rejected' })}
                              className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100"
                              title="বাতিল করুন"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* UTR & Payment Slip Confirmation Box */}
                  {isCompleting && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 flex flex-wrap items-center gap-2 text-xs">
                      <input
                        type="text"
                        value={confirmUtr}
                        onChange={e => setConfirmUtr(e.target.value)}
                        placeholder="UTR / Reference Number লিখুন..."
                        className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-mono uppercase"
                      />
                      <label className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-bold text-slate-600 dark:text-zinc-300 cursor-pointer flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{confirmReceipt ? 'স্লিপ যুক্ত' : 'স্লিপ'}</span>
                        <input type="file" accept="image/*" onChange={handleReceiptFile} className="hidden" />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleCompleteOrder(ord.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                      >
                        পেআউট সম্পন্ন করুন
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Receipt Preview Lightbox */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setPreviewImg(null)}
        >
          <div className="relative max-w-lg w-full bg-white dark:bg-zinc-900 rounded-2xl p-3">
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="absolute top-2 right-2 p-1 rounded-full bg-slate-900/70 text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={previewImg} alt="Indian Payout Receipt" className="max-h-[75vh] mx-auto rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
