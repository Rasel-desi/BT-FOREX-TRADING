import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { MfsProvider, MfsAccountType, AgentOrder } from '../../types';
import { formatCurrency, formatDateTime, parseNum, toBengaliDigits } from '../../utils/numberUtils';
import {
  Smartphone,
  Plus,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Search,
  Contact,
  Upload,
  Eye,
  X,
} from 'lucide-react';
import { PhonebookPickerModal } from '../PhonebookPickerModal';

const MFS_PROVIDERS: MfsProvider[] = ['বিকাশ', 'নগদ', 'রকেট', 'উপায়', 'সেলফিন'];

export const BdMfsAgentPanel: React.FC = () => {
  const { state, currentUser, agentOrders, addAgentOrder, updateAgentOrder } = useApp();

  // Pick active BD MFS Agent (if logged in as BD MFS agent use them, else admin selects/views first BD MFS agent)
  const bdAgents = useMemo(() => state.users.filter(u => u.role === 'bd_mfs_agent'), [state.users]);
  const [viewedAgentMobile, setViewedAgentMobile] = useState<string>(() => {
    if (currentUser?.role === 'bd_mfs_agent') return currentUser.mobile;
    return bdAgents[0]?.mobile || '';
  });

  const activeAgent = useMemo(() => {
    if (currentUser?.role === 'bd_mfs_agent') return currentUser;
    return bdAgents.find(a => a.mobile === viewedAgentMobile) || bdAgents[0] || null;
  }, [currentUser, bdAgents, viewedAgentMobile]);

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  // New MFS Order State
  const [direction, setDirection] = useState<'send' | 'receive'>('send');
  const [mfsProvider, setMfsProvider] = useState<MfsProvider>('বিকাশ');
  const [mfsAccountType, setMfsAccountType] = useState<MfsAccountType>('personal');
  const [mfsNumber, setMfsNumber] = useState('');
  const [amountBdt, setAmountBdt] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [trxId, setTrxId] = useState('');
  const [note, setNote] = useState('');
  const [showPhonebook, setShowPhonebook] = useState(false);

  // Order Completion Inline Box
  const [completingOrderId, setCompletingOrderId] = useState<string | null>(null);
  const [confirmTrxId, setConfirmTrxId] = useState('');
  const [confirmReceipt, setConfirmReceipt] = useState<string | undefined>(undefined);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const myOrders = useMemo(() => {
    return agentOrders.filter(
      o => o.panelType === 'bd_mfs' && (!activeAgent || o.agentMobile === activeAgent.mobile)
    );
  }, [agentOrders, activeAgent]);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const pendingCount = myOrders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const todayVolume = myOrders
      .filter(o => o.status === 'completed' && o.ts.startsWith(todayStr))
      .reduce((s, o) => s + o.amountBdt, 0);
    const totalCompleted = myOrders
      .filter(o => o.status === 'completed')
      .reduce((s, o) => s + o.amountBdt, 0);
    const totalCommission = myOrders
      .filter(o => o.status === 'completed')
      .reduce((s, o) => s + (o.commissionBdt || 0), 0);

    const byProvider: Record<string, number> = {};
    MFS_PROVIDERS.forEach(p => {
      byProvider[p] = myOrders
        .filter(o => o.status === 'completed' && o.mfsProvider === p)
        .reduce((s, o) => s + o.amountBdt, 0);
    });

    return { pendingCount, todayVolume, totalCompleted, totalCommission, byProvider };
  }, [myOrders]);

  const filteredOrders = useMemo(() => {
    return myOrders.filter(o => {
      if (statusFilter === 'pending' && o.status !== 'pending' && o.status !== 'processing') return false;
      if (statusFilter === 'completed' && o.status !== 'completed') return false;
      if (providerFilter !== 'all' && o.mfsProvider !== providerFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (o.mfsNumber || '').includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.trxOrUtrId || '').toLowerCase().includes(q) ||
          (o.mfsProvider || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myOrders, statusFilter, providerFilter, search]);

  const handleAddMfsEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseNum(amountBdt);
    if (!amt || amt <= 0 || !mfsNumber.trim() || !activeAgent) return;

    const comm = Number(((amt * (activeAgent.commissionRate || 1.5)) / 100).toFixed(2));
    addAgentOrder({
      panelType: 'bd_mfs',
      agentMobile: activeAgent.mobile,
      agentName: activeAgent.name,
      direction,
      mfsProvider,
      mfsAccountType,
      mfsNumber: mfsNumber.trim(),
      amountBdt: amt,
      commissionBdt: comm,
      customerName: customerName.trim() || 'গ্রাহক',
      customerPhone: mfsNumber.trim(),
      trxOrUtrId: trxId.trim() || undefined,
      note: note.trim(),
      status: trxId.trim() ? 'completed' : 'pending',
      createdBy: currentUser?.name || activeAgent.name,
    });

    setMfsNumber('');
    setAmountBdt('');
    setCustomerName('');
    setTrxId('');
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
      trxOrUtrId: confirmTrxId.trim() || `MFS${Date.now().toString().slice(-8)}`,
      receiptImage: confirmReceipt,
    });
    setCompletingOrderId(null);
    setConfirmTrxId('');
    setConfirmReceipt(undefined);
  };

  const handleCopySlip = (ord: AgentOrder) => {
    const text = [
      `বাংলাদেশ মোবাইল ব্যাংকিং স্লিপ (${ord.mfsProvider})`,
      `নম্বর: ${ord.mfsNumber} (${ord.mfsAccountType === 'personal' ? 'পার্সোনাল' : ord.mfsAccountType === 'agent' ? 'এজেন্ট' : 'মার্চেন্ট'})`,
      `পরিমাণ: ৳ ${formatCurrency(ord.amountBdt, state.numeralLang, 2)}`,
      `গ্রাহক: ${ord.customerName || '—'}`,
      ord.trxOrUtrId ? `TrxID: ${ord.trxOrUtrId}` : '',
      `অবস্থা: ${ord.status === 'completed' ? 'সম্পন্ন' : 'পেন্ডিং'}`,
      `এজেন্ট: ${ord.agentName}`,
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopiedId(ord.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* BD MFS Agent Header Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100">
                বাংলাদেশী মোবাইল ব্যাংকিং এজেন্ট প্যানেল
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              {activeAgent
                ? `${activeAgent.name} · ${activeAgent.mobile} · ${activeAgent.area || 'বাংলাদেশ'}`
                : 'বিকাশ, নগদ, রকেট, উপায় ও সেলফিন এজেন্ট কার্যক্রম'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser?.role === 'admin' && bdAgents.length > 1 && (
              <select
                value={activeAgent?.mobile || ''}
                onChange={e => setViewedAgentMobile(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-xs font-bold text-slate-800 dark:text-zinc-100"
              >
                {bdAgents.map(a => (
                  <option key={a.mobile} value={a.mobile}>
                    {a.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setShowNewForm(!showNewForm)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন MFS লেনদেন</span>
            </button>
          </div>
        </div>

        {/* Agent KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">এজেন্ট ওয়ালেট ব্যালেন্স</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
              ৳ {formatCurrency(activeAgent?.walletBdt || 0, state.numeralLang, 0)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">পেন্ডিং রিকোয়েস্ট</div>
            <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums mt-1">
              {toBengaliDigits(stats.pendingCount)} টি
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">আজকের সম্পন্ন লেনদেন</div>
            <div className="text-lg font-black text-slate-900 dark:text-zinc-100 tabular-nums mt-1">
              ৳ {formatCurrency(stats.todayVolume, state.numeralLang, 0)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              মোট কমিশন ({toBengaliDigits(activeAgent?.commissionRate || 1.5)}%)
            </div>
            <div className="text-lg font-black text-blue-700 dark:text-blue-400 tabular-nums mt-1">
              ৳ {formatCurrency(stats.totalCommission, state.numeralLang, 0)}
            </div>
          </div>
        </div>

        {/* MFS Provider Breakdown Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {MFS_PROVIDERS.map(provider => {
            const num = activeAgent?.mfsNumbers?.[provider];
            const vol = stats.byProvider[provider] || 0;
            const active = providerFilter === provider;
            return (
              <button
                key={provider}
                type="button"
                onClick={() => setProviderFilter(active ? 'all' : provider)}
                className={`p-2.5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-700/80 hover:border-emerald-400'
                }`}
              >
                <div className={`text-xs font-extrabold ${active ? 'text-white' : 'text-slate-900 dark:text-zinc-100'}`}>
                  {provider}
                </div>
                <div className={`text-[10px] font-mono truncate mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500 dark:text-zinc-400'}`}>
                  {num || 'নম্বর সেট নেই'}
                </div>
                <div className={`text-xs font-black tabular-nums mt-1 ${active ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  ৳ {formatCurrency(vol, state.numeralLang, 0)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* New MFS Transaction Form */}
      {showNewForm && (
        <form
          onSubmit={handleAddMfsEntry}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              নতুন মোবাইল ব্যাংকিং লেনদেন যুক্ত করুন
            </h3>
            <button type="button" onClick={() => setShowNewForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">লেনদেনের ধরণ</label>
              <select
                value={direction}
                onChange={e => setDirection(e.target.value as 'send' | 'receive')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              >
                <option value="send">সেন্ড মানি / ক্যাশ-ইন (পাঠানো)</option>
                <option value="receive">ক্যাশ-আউট / গ্রহণ (Receive)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">MFS মাধ্যম ও ধরণ</label>
              <div className="flex gap-1.5">
                <select
                  value={mfsProvider}
                  onChange={e => setMfsProvider(e.target.value as MfsProvider)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                >
                  {MFS_PROVIDERS.map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={mfsAccountType}
                  onChange={e => setMfsAccountType(e.target.value as MfsAccountType)}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                >
                  <option value="personal">পার্সোনাল</option>
                  <option value="agent">এজেন্ট</option>
                  <option value="merchant">মার্চেন্ট</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">মোবাইল নম্বর *</label>
              <div className="flex gap-1.5">
                <input
                  type="tel"
                  value={mfsNumber}
                  onChange={e => setMfsNumber(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  required
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPhonebook(true)}
                  className="px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-200"
                  title="ফোনবুক থেকে বাছাই করুন"
                >
                  <Contact className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">পরিমাণ (৳ BDT) *</label>
              <input
                type="text"
                inputMode="decimal"
                value={amountBdt}
                onChange={e => setAmountBdt(e.target.value)}
                placeholder="যেমন: 10000"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">গ্রাহকের নাম</label>
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="গ্রাহকের নাম"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">TrxID (ঐচ্ছিক - দিলে সাথে সাথে সম্পন্ন হবে)</label>
              <input
                type="text"
                value={trxId}
                onChange={e => setTrxId(e.target.value)}
                placeholder="যেমন: BKA9845120X"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono uppercase"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">নোট</label>
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="অতিরিক্ত বিবরণ..."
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
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      {/* MFS Orders Queue */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="মোবাইল নম্বর, গ্রাহক বা TrxID খুঁজুন..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-xl shrink-0">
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

        {filteredOrders.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">কোনো মোবাইল ব্যাংকিং লেনদেন পাওয়া যায়নি।</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {filteredOrders.map(ord => {
              const isCompleting = completingOrderId === ord.id;
              return (
                <div key={ord.id} className="py-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-extrabold text-slate-900 dark:text-zinc-100">
                          {ord.mfsProvider} · {ord.mfsNumber}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-600 dark:text-zinc-400">
                          {ord.direction === 'send' ? 'পাঠানো' : 'গ্রহণ'}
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
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        গ্রাহক: <strong className="text-slate-700 dark:text-zinc-300">{ord.customerName}</strong> ·{' '}
                        {formatDateTime(ord.ts, state.numeralLang)}
                        {ord.commissionBdt ? ` · কমিশন: ৳${formatCurrency(ord.commissionBdt, state.numeralLang, 0)}` : ''}
                      </div>
                      {ord.trxOrUtrId && (
                        <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                          TrxID: {ord.trxOrUtrId}
                        </div>
                      )}
                      {ord.note && <div className="text-[11px] text-slate-400">{ord.note}</div>}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <div className="text-base font-black text-slate-900 dark:text-zinc-100 tabular-nums">
                        ৳ {formatCurrency(ord.amountBdt, state.numeralLang, 0)}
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
                                setConfirmTrxId('');
                                setConfirmReceipt(undefined);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>সম্পন্ন করুন</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateAgentOrder(ord.id, { status: 'rejected' })}
                              className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100"
                              title="প্রত্যাখ্যান করুন"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* TrxID & Slip Confirmation Box */}
                  {isCompleting && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 flex flex-wrap items-center gap-2 text-xs">
                      <input
                        type="text"
                        value={confirmTrxId}
                        onChange={e => setConfirmTrxId(e.target.value)}
                        placeholder="TrxID লিখুন (যেমন: BKA9845120X)"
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
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      >
                        নিশ্চিত করুন
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Phonebook Picker */}
      <PhonebookPickerModal
        isOpen={showPhonebook}
        onClose={() => setShowPhonebook(false)}
        onSelectContact={c => {
          setMfsNumber(c.phone);
          if (c.svc) setMfsProvider(c.svc);
          if (!customerName) setCustomerName(c.name);
          setShowPhonebook(false);
        }}
      />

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
            <img src={previewImg} alt="MFS Receipt" className="max-h-[75vh] mx-auto rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};
