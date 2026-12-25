import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  UserProfile,
  UserRole,
  MfsProvider,
  MfsAccountType,
  AgentPanelType,
  AgentOrderStatus,
} from '../../types';
import { INDIA_BANKS } from '../../data/currencies';
import { formatCurrency, formatDateTime, parseNum, toBengaliDigits } from '../../utils/numberUtils';
import {
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Trash2,
  Plus,
  Minus,
  Search,
  RefreshCw,
  Smartphone,
  Globe2,
  ArrowUpRight,
  Ban,
  Check,
  X,
} from 'lucide-react';
import { SecurityPasswordModal } from '../SecurityPasswordModal';

const MFS_PROVIDERS: MfsProvider[] = ['বিকাশ', 'নগদ', 'রকেট', 'উপায়', 'সেলফিন'];

export const AdminPanel: React.FC = () => {
  const {
    state,
    currentUser,
    agentOrders,
    addAgentUser,
    updateAgentUser,
    deleteAgentUser,
    adjustAgentWallet,
    addAgentOrder,
    updateAgentOrder,
    deleteAgentOrder,
    updateRate,
  } = useApp();

  const [subView, setSubView] = useState<'overview' | 'agents' | 'orders'>('overview');
  const [agentFilter, setAgentFilter] = useState<'all' | 'bd_mfs_agent' | 'in_agent'>('all');
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'completed' | 'bd_mfs' | 'in_agent'>('all');
  const [search, setSearch] = useState('');

  // New Agent Form State
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [newRole, setNewRole] = useState<'bd_mfs_agent' | 'in_agent'>('bd_mfs_agent');
  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newPassword, setNewPassword] = useState('123');
  const [newArea, setNewArea] = useState('');
  const [newCommission, setNewCommission] = useState('1.5');
  const [newWalletBdt, setNewWalletBdt] = useState('0');
  const [newWalletInr, setNewWalletInr] = useState('0');
  const [newUpiId, setNewUpiId] = useState('');
  const [newIndianBank, setNewIndianBank] = useState('');
  const [agentFormError, setAgentFormError] = useState('');

  // Wallet Top-up Inline State
  const [walletEditMobile, setWalletEditMobile] = useState<string | null>(null);
  const [walletCurrency, setWalletCurrency] = useState<'BDT' | 'INR'>('BDT');
  const [walletAmount, setWalletAmount] = useState('');

  // Assign Order Modal/Inline Form
  const [showAssignOrder, setShowAssignOrder] = useState(false);
  const [orderPanelType, setOrderPanelType] = useState<AgentPanelType>('bd_mfs');
  const [selectedAgentMobile, setSelectedAgentMobile] = useState('');
  const [orderDirection, setOrderDirection] = useState<'send' | 'receive'>('send');
  const [orderMfsProvider, setOrderMfsProvider] = useState<MfsProvider>('বিকাশ');
  const [orderMfsType, setOrderMfsType] = useState<MfsAccountType>('personal');
  const [orderMfsNumber, setOrderMfsNumber] = useState('');
  const [orderIndianMethod, setOrderIndianMethod] = useState<'BANK' | 'UPI' | 'IMPS' | 'NEFT' | 'CASH'>('BANK');
  const [orderIndianBank, setOrderIndianBank] = useState(INDIA_BANKS[0] || 'State Bank of India (SBI)');
  const [orderIndianAcctName, setOrderIndianAcctName] = useState('');
  const [orderIndianAcctNumber, setOrderIndianAcctNumber] = useState('');
  const [orderIfsc, setOrderIfsc] = useState('');
  const [orderUpiId, setOrderUpiId] = useState('');
  const [orderAmountBdt, setOrderAmountBdt] = useState('');
  const [orderCustomerName, setOrderCustomerName] = useState('');
  const [orderCustomerPhone, setOrderCustomerPhone] = useState('');
  const [orderNote, setOrderNote] = useState('');

  // Live INR Rate Quick Edit
  const currentInrRate = state.rates['INR'] || { buy: 70, sell: 72 };
  const [inrBuy, setInrBuy] = useState(String(currentInrRate.buy));
  const [inrSell, setInrSell] = useState(String(currentInrRate.sell));
  const [rateSaved, setRateSaved] = useState(false);

  // Password confirmation for deleting agent or order
  const [pendingDelete, setPendingDelete] = useState<{ type: 'agent' | 'order'; id: string; label: string } | null>(null);

  const bdAgents = useMemo(() => state.users.filter(u => u.role === 'bd_mfs_agent'), [state.users]);
  const inAgents = useMemo(() => state.users.filter(u => u.role === 'in_agent'), [state.users]);
  const allAgents = useMemo(() => [...bdAgents, ...inAgents], [bdAgents, inAgents]);

  const stats = useMemo(() => {
    const pendingCount = agentOrders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const completedBdt = agentOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + (o.amountBdt || 0), 0);
    const completedInr = agentOrders
      .filter(o => o.status === 'completed' && o.panelType === 'in_agent')
      .reduce((sum, o) => sum + (o.amountInr || 0), 0);
    const totalCommission = agentOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + (o.commissionBdt || 0), 0);
    const totalBdWallet = bdAgents.reduce((s, a) => s + (a.walletBdt || 0), 0);
    const totalInWallet = inAgents.reduce((s, a) => s + (a.walletInr || 0), 0);
    return { pendingCount, completedBdt, completedInr, totalCommission, totalBdWallet, totalInWallet };
  }, [agentOrders, bdAgents, inAgents]);

  const filteredAgents = useMemo(() => {
    return allAgents.filter(a => {
      if (agentFilter !== 'all' && a.role !== agentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.name.toLowerCase().includes(q) ||
          a.mobile.includes(q) ||
          (a.area || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allAgents, agentFilter, search]);

  const filteredOrders = useMemo(() => {
    return agentOrders.filter(o => {
      if (orderFilter === 'pending' && o.status !== 'pending' && o.status !== 'processing') return false;
      if (orderFilter === 'completed' && o.status !== 'completed') return false;
      if (orderFilter === 'bd_mfs' && o.panelType !== 'bd_mfs') return false;
      if (orderFilter === 'in_agent' && o.panelType !== 'in_agent') return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.agentName.toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.mfsNumber || '').includes(q) ||
          (o.indianAcctNumber || '').includes(q) ||
          (o.trxOrUtrId || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [agentOrders, orderFilter, search]);

  const handleSaveInrRate = (e: React.FormEvent) => {
    e.preventDefault();
    const b = parseNum(inrBuy);
    const s = parseNum(inrSell);
    if (!b || !s || b <= 0 || s <= 0) return;
    updateRate('INR', b, s);
    setRateSaved(true);
    setTimeout(() => setRateSaved(false), 2000);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    setAgentFormError('');
    if (!newName.trim() || !newMobile.trim() || !newPassword.trim()) {
      setAgentFormError('নাম, মোবাইল নম্বর এবং পাসওয়ার্ড আবশ্যক।');
      return;
    }
    const res = addAgentUser({
      name: newName.trim(),
      mobile: newMobile.trim(),
      password: newPassword.trim(),
      role: newRole as UserRole,
      area: newArea.trim() || (newRole === 'in_agent' ? 'কলকাতা, ভারত' : 'ঢাকা, বাংলাদেশ'),
      commissionRate: parseNum(newCommission) || (newRole === 'in_agent' ? 1.2 : 1.5),
      walletBdt: parseNum(newWalletBdt) || 0,
      walletInr: parseNum(newWalletInr) || 0,
      upiId: newRole === 'in_agent' ? newUpiId.trim() : undefined,
      indianBankInfo: newRole === 'in_agent' ? newIndianBank.trim() : undefined,
      mfsNumbers: newRole === 'bd_mfs_agent' ? { 'বিকাশ': newMobile.trim(), 'নগদ': newMobile.trim() } : undefined,
      status: 'active',
    });
    if (!res.success) {
      setAgentFormError(res.error || 'এজেন্ট তৈরি ব্যর্থ হয়েছে।');
      return;
    }
    setNewName('');
    setNewMobile('');
    setNewPassword('123');
    setNewArea('');
    setNewWalletBdt('0');
    setNewWalletInr('0');
    setNewUpiId('');
    setNewIndianBank('');
    setShowAddAgent(false);
  };

  const handleWalletAdjust = (mobile: string, sign: 1 | -1) => {
    const val = parseNum(walletAmount);
    if (!val || val <= 0) return;
    adjustAgentWallet(mobile, walletCurrency, sign * val);
    setWalletAmount('');
    setWalletEditMobile(null);
  };

  const handleAssignOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const bdt = parseNum(orderAmountBdt);
    if (!bdt || bdt <= 0) return;

    const targetList = orderPanelType === 'bd_mfs' ? bdAgents : inAgents;
    const assigned = targetList.find(a => a.mobile === selectedAgentMobile) || targetList[0];
    if (!assigned) return;

    const rate = currentInrRate.sell || 70;
    const inrCalc = orderPanelType === 'in_agent' ? Number(((bdt * rate) / 100).toFixed(2)) : undefined;
    const comm = Number(((bdt * (assigned.commissionRate || 1.2)) / 100).toFixed(2));

    addAgentOrder({
      panelType: orderPanelType,
      agentMobile: assigned.mobile,
      agentName: assigned.name,
      direction: orderDirection,
      mfsProvider: orderPanelType === 'bd_mfs' ? orderMfsProvider : undefined,
      mfsAccountType: orderPanelType === 'bd_mfs' ? orderMfsType : undefined,
      mfsNumber: orderPanelType === 'bd_mfs' ? orderMfsNumber.trim() : undefined,
      indianMethod: orderPanelType === 'in_agent' ? orderIndianMethod : undefined,
      indianBank: orderPanelType === 'in_agent' ? orderIndianBank : undefined,
      indianAcctName: orderPanelType === 'in_agent' ? orderIndianAcctName.trim() : undefined,
      indianAcctNumber: orderPanelType === 'in_agent' ? orderIndianAcctNumber.trim() : undefined,
      ifscCode: orderPanelType === 'in_agent' ? orderIfsc.trim() : undefined,
      upiId: orderPanelType === 'in_agent' ? orderUpiId.trim() : undefined,
      amountBdt: bdt,
      amountInr: inrCalc,
      rateApplied: orderPanelType === 'in_agent' ? rate : undefined,
      commissionBdt: comm,
      customerName: orderCustomerName.trim() || 'গ্রাহক',
      customerPhone: orderCustomerPhone.trim(),
      note: orderNote.trim(),
      status: 'pending',
      createdBy: currentUser?.name || 'অ্যাডমিন',
    });

    setOrderAmountBdt('');
    setOrderMfsNumber('');
    setOrderIndianAcctName('');
    setOrderIndianAcctNumber('');
    setOrderIfsc('');
    setOrderUpiId('');
    setOrderCustomerName('');
    setOrderCustomerPhone('');
    setOrderNote('');
    setShowAssignOrder(false);
    setSubView('orders');
  };

  const renderStatusText = (status: AgentOrderStatus) => {
    if (status === 'completed') {
      return <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">সম্পন্ন</span>;
    }
    if (status === 'rejected') {
      return <span className="text-xs font-bold text-rose-600 dark:text-rose-400">বাতিল</span>;
    }
    if (status === 'processing') {
      return <span className="text-xs font-bold text-blue-600 dark:text-blue-400">প্রসেসিং</span>;
    }
    return <span className="text-xs font-bold text-amber-600 dark:text-amber-400">পেন্ডিং</span>;
  };

  return (
    <div className="space-y-4">
      {/* Admin Top Header & Actions */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100">
                এডমিন কন্ট্রোল প্যানেল
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              সকল বাংলাদেশী MFS এজেন্ট ও ইন্ডিয়ান এজেন্ট পরিচালনা, ওয়ালেট সেটেলমেন্ট এবং অর্ডার অনুমোদন
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowAssignOrder(!showAssignOrder);
                setShowAddAgent(false);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>নতুন অর্ডার দিন</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddAgent(!showAddAgent);
                setShowAssignOrder(false);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-zinc-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>নতুন এজেন্ট</span>
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">মোট এজেন্ট নেটওয়ার্ক</div>
            <div className="text-lg font-black text-slate-900 dark:text-zinc-100 tabular-nums mt-1">
              {toBengaliDigits(allAgents.length)} জন
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              BD MFS: {toBengaliDigits(bdAgents.length)} · ইন্ডিয়া: {toBengaliDigits(inAgents.length)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">পেন্ডিং অর্ডার</div>
            <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums mt-1">
              {toBengaliDigits(stats.pendingCount)} টি
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
              মোট অর্ডার: {toBengaliDigits(agentOrders.length)} টি
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">BD এজেন্ট ওয়ালেট স্থিতি</div>
            <div className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
              ৳ {formatCurrency(stats.totalBdWallet, state.numeralLang, 0)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              সম্পন্ন: ৳ {formatCurrency(stats.completedBdt, state.numeralLang, 0)}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-800">
            <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400">ইন্ডিয়ান এজেন্ট ওয়ালেট</div>
            <div className="text-lg font-black text-indigo-700 dark:text-indigo-400 tabular-nums mt-1">
              ₹ {formatCurrency(stats.totalInWallet, state.numeralLang, 0)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums">
              কমিশন: ৳ {formatCurrency(stats.totalCommission, state.numeralLang, 0)}
            </div>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl w-fit">
          {[
            { id: 'overview', label: 'ওভারভিউ ও রেট' },
            { id: 'agents', label: `এজেন্ট তালিকা (${toBengaliDigits(allAgents.length)})` },
            { id: 'orders', label: `অর্ডার কিউ (${toBengaliDigits(agentOrders.length)})` },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubView(t.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                subView === t.id
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Add New Agent Form Panel */}
      {showAddAgent && (
        <form
          onSubmit={handleCreateAgent}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              নতুন এজেন্ট অ্যাকাউন্ট তৈরি করুন
            </h3>
            <button
              type="button"
              onClick={() => setShowAddAgent(false)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {agentFormError && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-600 dark:text-rose-400">
              {agentFormError}
            </div>
          )}

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setNewRole('bd_mfs_agent');
                setNewCommission('1.5');
              }}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                newRole === 'bd_mfs_agent'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>বাংলাদেশী MFS এজেন্ট</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setNewRole('in_agent');
                setNewCommission('1.2');
              }}
              className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                newRole === 'in_agent'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              <span>ইন্ডিয়ান এজেন্ট</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">এজেন্টের নাম *</label>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder={newRole === 'bd_mfs_agent' ? 'যেমন: মদিনা টেলিকম' : 'যেমন: হাওড়া মানি এক্সচেঞ্জ'}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">লগইন মোবাইল নম্বর *</label>
              <input
                type="tel"
                value={newMobile}
                onChange={e => setNewMobile(e.target.value)}
                placeholder={newRole === 'bd_mfs_agent' ? '017XXXXXXXX' : '98300XXXXX'}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">পাসওয়ার্ড *</label>
              <input
                type="text"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">এলাকা / শহর</label>
              <input
                type="text"
                value={newArea}
                onChange={e => setNewArea(e.target.value)}
                placeholder={newRole === 'bd_mfs_agent' ? 'মতিঝিল, ঢাকা' : 'পার্ক স্ট্রিট, কলকাতা'}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">কমিশন রেট (%)</label>
              <input
                type="text"
                value={newCommission}
                onChange={e => setNewCommission(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">
                {newRole === 'bd_mfs_agent' ? 'প্রারম্ভিক ওয়ালেট (৳ BDT)' : 'প্রারম্ভিক ওয়ালেট (₹ INR)'}
              </label>
              <input
                type="text"
                value={newRole === 'bd_mfs_agent' ? newWalletBdt : newWalletInr}
                onChange={e =>
                  newRole === 'bd_mfs_agent' ? setNewWalletBdt(e.target.value) : setNewWalletInr(e.target.value)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 tabular-nums"
              />
            </div>
            {newRole === 'in_agent' && (
              <>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={newUpiId}
                    onChange={e => setNewUpiId(e.target.value)}
                    placeholder="agent@oksbi"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ইন্ডিয়ান ব্যাংক তথ্য</label>
                  <input
                    type="text"
                    value={newIndianBank}
                    onChange={e => setNewIndianBank(e.target.value)}
                    placeholder="SBI / HDFC শাখা"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddAgent(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              এজেন্ট সংরক্ষণ করুন
            </button>
          </div>
        </form>
      )}

      {/* Assign New Order Form */}
      {showAssignOrder && (
        <form
          onSubmit={handleAssignOrder}
          className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
              এজেন্টকে নতুন পেআউট / কালেকশন অর্ডার অ্যাসাইন করুন
            </h3>
            <button
              type="button"
              onClick={() => setShowAssignOrder(false)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setOrderPanelType('bd_mfs');
                setSelectedAgentMobile(bdAgents[0]?.mobile || '');
              }}
              className={`py-2 px-3 rounded-xl border text-xs font-bold ${
                orderPanelType === 'bd_mfs'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
              }`}
            >
              BD মোবাইল ব্যাংকিং এজেন্ট
            </button>
            <button
              type="button"
              onClick={() => {
                setOrderPanelType('in_agent');
                setSelectedAgentMobile(inAgents[0]?.mobile || '');
              }}
              className={`py-2 px-3 rounded-xl border text-xs font-bold ${
                orderPanelType === 'in_agent'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
              }`}
            >
              ইন্ডিয়ান এজেন্ট (INR)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">এজেন্ট নির্বাচন *</label>
              <select
                value={selectedAgentMobile}
                onChange={e => setSelectedAgentMobile(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              >
                {(orderPanelType === 'bd_mfs' ? bdAgents : inAgents).map(a => (
                  <option key={a.mobile} value={a.mobile}>
                    {a.name} ({a.mobile})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ধরণ</label>
              <select
                value={orderDirection}
                onChange={e => setOrderDirection(e.target.value as 'send' | 'receive')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              >
                <option value="send">পেআউট / পাঠানো (Send)</option>
                <option value="receive">কালেকশন / গ্রহণ (Receive)</option>
              </select>
            </div>

            {orderPanelType === 'bd_mfs' ? (
              <>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">MFS মাধ্যম</label>
                  <select
                    value={orderMfsProvider}
                    onChange={e => setOrderMfsProvider(e.target.value as MfsProvider)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                  >
                    {MFS_PROVIDERS.map(p => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">অ্যাকাউন্ট ধরণ ও নম্বর *</label>
                  <div className="flex gap-1.5">
                    <select
                      value={orderMfsType}
                      onChange={e => setOrderMfsType(e.target.value as MfsAccountType)}
                      className="px-2 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                    >
                      <option value="personal">পার্সোনাল</option>
                      <option value="agent">এজেন্ট</option>
                      <option value="merchant">মার্চেন্ট</option>
                    </select>
                    <input
                      type="tel"
                      value={orderMfsNumber}
                      onChange={e => setOrderMfsNumber(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      required
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ইন্ডিয়ান মাধ্যম</label>
                  <select
                    value={orderIndianMethod}
                    onChange={e => setOrderIndianMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                  >
                    <option value="BANK">Indian Bank Transfer</option>
                    <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="IMPS">IMPS</option>
                    <option value="NEFT">NEFT</option>
                    <option value="CASH">ক্যাশ হ্যান্ডওভার</option>
                  </select>
                </div>
                {orderIndianMethod === 'UPI' ? (
                  <div>
                    <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">UPI ID *</label>
                    <input
                      type="text"
                      value={orderUpiId}
                      onChange={e => setOrderUpiId(e.target.value)}
                      placeholder="name@okaxis"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">ব্যাংক</label>
                      <select
                        value={orderIndianBank}
                        onChange={e => setOrderIndianBank(e.target.value)}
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
                      <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">অ্যাকাউন্ট নাম</label>
                      <input
                        type="text"
                        value={orderIndianAcctName}
                        onChange={e => setOrderIndianAcctName(e.target.value)}
                        placeholder="Account Holder Name"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">অ্যাকাউন্ট নম্বর ও IFSC</label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={orderIndianAcctNumber}
                          onChange={e => setOrderIndianAcctNumber(e.target.value)}
                          placeholder="Account No"
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                        />
                        <input
                          type="text"
                          value={orderIfsc}
                          onChange={e => setOrderIfsc(e.target.value)}
                          placeholder="IFSC"
                          className="w-28 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono uppercase"
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">
                টাকার পরিমাণ (৳ BDT) *
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={orderAmountBdt}
                onChange={e => setOrderAmountBdt(e.target.value)}
                placeholder="যেমন: 25000"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-bold tabular-nums"
              />
              {orderPanelType === 'in_agent' && parseNum(orderAmountBdt) > 0 && (
                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold mt-1 tabular-nums">
                  সমতুল্য ইন্ডিয়ান রুপি: ₹{' '}
                  {formatCurrency((parseNum(orderAmountBdt) * (currentInrRate.sell || 70)) / 100, state.numeralLang, 2)} (রেট:{' '}
                  {formatCurrency(currentInrRate.sell, state.numeralLang, 2)})
                </p>
              )}
            </div>

            <div>
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">গ্রাহকের নাম ও ফোন</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={orderCustomerName}
                  onChange={e => setOrderCustomerName(e.target.value)}
                  placeholder="গ্রাহকের নাম"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
                />
                <input
                  type="tel"
                  value={orderCustomerPhone}
                  onChange={e => setOrderCustomerPhone(e.target.value)}
                  placeholder="ফোন"
                  className="w-32 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">মন্তব্য / নির্দেশনা</label>
              <input
                type="text"
                value={orderNote}
                onChange={e => setOrderNote(e.target.value)}
                placeholder="এজেন্টের জন্য বিশেষ কোনো নির্দেশনা থাকলে লিখুন..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAssignOrder(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              অর্ডার পাঠান
            </button>
          </div>
        </form>
      )}

      {/* SUBVIEW 1: OVERVIEW & LIVE INR RATE */}
      {subView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Live INR Rate Control Card */}
          <form
            onSubmit={handleSaveInrRate}
            className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
                  ইন্ডিয়ান রুপি (INR) লাইভ রেট কন্ট্রোল
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  প্রতি ১০০ বাংলাদেশী টাকা = কত ইন্ডিয়ান রুপি
                </p>
              </div>
              <RefreshCw className="w-4 h-4 text-slate-400" />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">কেনা রেট (Buy ₹)</label>
                <input
                  type="text"
                  value={inrBuy}
                  onChange={e => setInrBuy(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">বেচা রেট (Sell ₹)</label>
                <input
                  type="text"
                  value={inrSell}
                  onChange={e => setInrSell(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-mono font-bold tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
            >
              {rateSaved ? <Check className="w-4 h-4" /> : null}
              <span>{rateSaved ? 'রেট আপডেট হয়েছে' : 'রেট আপডেট করুন'}</span>
            </button>
          </form>

          {/* Pending Orders Quick Approval */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
                সাম্প্রতিক পেন্ডিং অর্ডারসমূহ
              </h3>
              <button
                type="button"
                onClick={() => setSubView('orders')}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
              >
                <span>সব দেখুন</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {agentOrders.filter(o => o.status === 'pending').length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">কোনো পেন্ডিং অর্ডার নেই।</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {agentOrders
                  .filter(o => o.status === 'pending')
                  .slice(0, 4)
                  .map(ord => (
                    <div key={ord.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-zinc-100 truncate">
                          {ord.panelType === 'bd_mfs'
                            ? `${ord.mfsProvider} · ${ord.mfsNumber}`
                            : `${ord.indianMethod} · ${ord.upiId || ord.indianBank}`}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                          {ord.agentName} · {ord.customerName}
                        </div>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div className="font-black text-slate-900 dark:text-zinc-100 tabular-nums">
                          ৳ {formatCurrency(ord.amountBdt, state.numeralLang, 0)}
                          {ord.amountInr ? (
                            <span className="block text-[10px] text-indigo-600 dark:text-indigo-400">
                              ₹ {formatCurrency(ord.amountInr, state.numeralLang, 0)}
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => updateAgentOrder(ord.id, { status: 'completed' })}
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100"
                          title="অনুমোদন ও সম্পন্ন করুন"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAgentOrder(ord.id, { status: 'rejected' })}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                          title="বাতিল করুন"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBVIEW 2: AGENTS LIST & WALLET SETTLEMENT */}
      {subView === 'agents' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="এজেন্টের নাম, মোবাইল বা এলাকা দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-xl shrink-0">
              {[
                { id: 'all', label: 'সকল এজেন্ট' },
                { id: 'bd_mfs_agent', label: 'BD MFS' },
                { id: 'in_agent', label: 'ইন্ডিয়ান' },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAgentFilter(f.id as any)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    agentFilter === f.id
                      ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-zinc-800">
            {filteredAgents.map(agent => {
              const isIndian = agent.role === 'in_agent';
              const isSuspended = agent.status === 'suspended';
              const isEditingWallet = walletEditMobile === agent.mobile;

              return (
                <div key={agent.mobile} className="py-3.5 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm text-slate-900 dark:text-zinc-100">
                          {agent.name}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-zinc-400">
                          {isIndian ? 'ইন্ডিয়ান এজেন্ট' : 'BD MFS এজেন্ট'} ·{' '}
                          <span className={isSuspended ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>
                            {isSuspended ? 'স্থগিত' : 'সক্রিয়'}
                          </span>
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 font-mono">
                        {agent.mobile} · {agent.area || '—'} · কমিশন {toBengaliDigits(agent.commissionRate || 0)}%
                        {isIndian && agent.upiId ? ` · UPI: ${agent.upiId}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap justify-between sm:justify-end">
                      <div className="text-left sm:text-right tabular-nums">
                        {isIndian ? (
                          <>
                            <div className="text-sm font-black text-indigo-700 dark:text-indigo-400">
                              ₹ {formatCurrency(agent.walletInr || 0, state.numeralLang, 0)}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                              BDT: ৳ {formatCurrency(agent.walletBdt || 0, state.numeralLang, 0)}
                            </div>
                          </>
                        ) : (
                          <div className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                            ৳ {formatCurrency(agent.walletBdt || 0, state.numeralLang, 0)}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingWallet) {
                              setWalletEditMobile(null);
                            } else {
                              setWalletEditMobile(agent.mobile);
                              setWalletCurrency(isIndian ? 'INR' : 'BDT');
                              setWalletAmount('');
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-200 flex items-center gap-1"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          <span>ওয়ালেট</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateAgentUser(agent.mobile, {
                              status: isSuspended ? 'active' : 'suspended',
                            })
                          }
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
                          title={isSuspended ? 'সক্রিয় করুন' : 'স্থগিত করুন'}
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              type: 'agent',
                              id: agent.mobile,
                              label: agent.name,
                            })
                          }
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          title="এজেন্ট মুছে ফেলুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Inline Wallet Top-up / Deduct Bar */}
                  {isEditingWallet && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 flex flex-wrap items-center gap-2 text-xs">
                      <select
                        value={walletCurrency}
                        onChange={e => setWalletCurrency(e.target.value as 'BDT' | 'INR')}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-bold"
                      >
                        <option value="BDT">৳ BDT</option>
                        <option value="INR">₹ INR</option>
                      </select>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={walletAmount}
                        onChange={e => setWalletAmount(e.target.value)}
                        placeholder="পরিমাণ লিখুন..."
                        className="flex-1 min-w-[120px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-mono tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => handleWalletAdjust(agent.mobile, 1)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>জমা (+)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWalletAdjust(agent.mobile, -1)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                        <span>কর্তন (-)</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: ALL AGENT ORDERS QUEUE */}
      {subView === 'orders' && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="এজেন্ট, গ্রাহক, নম্বর বা TrxID/UTR দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-800 rounded-xl overflow-x-auto">
              {[
                { id: 'all', label: 'সব' },
                { id: 'pending', label: 'পেন্ডিং' },
                { id: 'completed', label: 'সম্পন্ন' },
                { id: 'bd_mfs', label: 'BD MFS' },
                { id: 'in_agent', label: 'ইন্ডিয়ান' },
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${
                    orderFilter === f.id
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
            <p className="text-xs text-slate-400 text-center py-8">কোনো অর্ডার পাওয়া যায়নি।</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {filteredOrders.map(ord => (
                <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-extrabold text-slate-900 dark:text-zinc-100">
                        {ord.panelType === 'bd_mfs'
                          ? `${ord.mfsProvider} (${ord.mfsNumber})`
                          : `${ord.indianMethod}: ${ord.upiId || `${ord.indianBank} (${ord.indianAcctNumber})`}`}
                      </span>
                      <span className="text-slate-400">·</span>
                      {renderStatusText(ord.status)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                      এজেন্ট: <strong className="text-slate-700 dark:text-zinc-300">{ord.agentName}</strong> · গ্রাহক:{' '}
                      {ord.customerName || '—'} · {formatDateTime(ord.ts, state.numeralLang)}
                    </div>
                    {ord.trxOrUtrId && (
                      <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                        TrxID / UTR: {ord.trxOrUtrId}
                      </div>
                    )}
                    {ord.note && <div className="text-[11px] text-slate-400">{ord.note}</div>}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right tabular-nums">
                      <div className="text-sm font-black text-slate-900 dark:text-zinc-100">
                        ৳ {formatCurrency(ord.amountBdt, state.numeralLang, 0)}
                      </div>
                      {ord.amountInr ? (
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          ₹ {formatCurrency(ord.amountInr, state.numeralLang, 2)}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1">
                      {ord.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => updateAgentOrder(ord.id, { status: 'completed' })}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                        >
                          অনুমোদন
                        </button>
                      )}
                      {ord.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => updateAgentOrder(ord.id, { status: 'rejected' })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-rose-50 text-rose-600 text-xs font-bold"
                        >
                          বাতিল
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            type: 'order',
                            id: ord.id,
                            label: `অর্ডার #${ord.id.slice(-4)}`,
                          })
                        }
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Password confirmation modal for deletions */}
      <SecurityPasswordModal
        isOpen={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onSuccess={() => {
          if (pendingDelete?.type === 'agent') {
            deleteAgentUser(pendingDelete.id);
          } else if (pendingDelete?.type === 'order') {
            deleteAgentOrder(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
        actionType="delete"
        title="ডিলিট নিশ্চিতকরণ"
        description={`"${pendingDelete?.label || ''}" স্থায়ীভাবে মুছে ফেলতে আপনার পাসওয়ার্ড দিন।`}
      />
    </div>
  );
};
