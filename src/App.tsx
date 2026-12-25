import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { LoginScreen } from './components/LoginScreen';
import { MenuBarDrawer } from './components/MenuBarDrawer';
import { LogoUploadModal } from './components/LogoUploadModal';
import { ProprietorModal } from './components/ProprietorModal';
import { HomeDashboardTab } from './components/HomeDashboardTab';
import { ConverterTab } from './components/ConverterTab';
import { RatesTab } from './components/RatesTab';
import { QuickTableTab } from './components/QuickTableTab';
import { TransfersTab } from './components/TransfersTab';
import { TransferModal } from './components/TransferModal';
import { ReceiptModal } from './components/ReceiptModal';
import { BackupModal } from './components/BackupModal';
import { PartyTallyTab } from './components/PartyTallyTab';
import { AgentPanelsHub, PanelSection } from './components/AgentPanelsHub';
import { TransferRecord } from './types';
import { 
  Home, 
  Banknote, 
  Calculator, 
  Layers, 
  Table, 
  ShieldCheck, 
  BookOpen,
  Coins,
  Image as ImageIcon,
  Clock
} from 'lucide-react';
import { formatCurrency, formatLiveBengaliDateTime } from './utils/numberUtils';

export type ActiveTab = 'home' | 'tally' | 'panels' | 'transfers' | 'converter' | 'rates' | 'quick';

const MainApp: React.FC = () => {
  const { state, currentUser, agentOrders } = useApp();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activePanelSection, setActivePanelSection] = useState<PanelSection>('admin');

  // Modals & Drawers
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoUploadOpen, setIsLogoUploadOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isProprietorOpen, setIsProprietorOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferModalInitial, setTransferModalInitial] = useState<Partial<TransferRecord> | null>(null);
  
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Sync panel section when user role changes on login/switch
  useEffect(() => {
    if (currentUser?.role === 'bd_mfs_agent') {
      setActivePanelSection('bd_mfs');
    } else if (currentUser?.role === 'in_agent') {
      setActivePanelSection('in_agent');
    } else if (currentUser?.role === 'admin') {
      setActivePanelSection('admin');
    }
  }, [currentUser?.role]);

  // Live ticking date and time for Russell Official Bar
  const [liveTime, setLiveTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const liveDateTime = formatLiveBengaliDateTime(liveTime);

  // If user is not logged in, show LoginScreen
  if (!currentUser) {
    return (
      <LoginScreen
        onSuccess={() => {
          // After fresh login, agents can land directly on their panel if desired
        }}
      />
    );
  }

  const handleOpenPanel = (panel: PanelSection) => {
    setActivePanelSection(panel);
    setActiveTab('panels');
  };

  // Send from converter to transfer
  const handleSendToTransfer = (data: {
    bdtAmount: number;
    foreignAmt?: number;
    foreignCurr?: string;
    rate?: number;
    fee?: number;
  }) => {
    setTransferModalInitial({
      amt: data.bdtAmount,
      foreignAmt: data.foreignAmt,
      foreignCurr: data.foreignCurr,
      rateApplied: data.rate,
      note: data.rate ? `রেট: ${data.rate}` : undefined,
    });
    setIsTransferModalOpen(true);
  };

  // Open receipt from converter
  const handleOpenConverterReceipt = (data: any) => {
    setReceiptData(data);
    setIsReceiptModalOpen(true);
  };

  // Open receipt from transfer record
  const handleViewTransferReceipt = (record: TransferRecord) => {
    setReceiptData({
      txn: record.txn,
      bdtAmt: record.amt,
      totalBdt: record.amt,
      type: record.type,
      bankCountry: record.bankCountry,
      bankOrSvc: record.type === 'bank' ? record.bank : record.type === 'mobile' ? record.svc : 'নগদ',
      bankAcctName: record.bankAcctName || record.acct,
      bankAcctNumber: record.bankAcctNumber || record.acct,
      branch: record.branch,
      senderName: record.senderName,
      senderPhone: record.senderPhone,
      customerName: record.recipientName || record.customerName,
      customerPhone: record.recipientPhone || record.customerPhone,
      from: record.foreignCurr,
      to: 'BDT',
      fromAmt: record.foreignAmt,
      toAmt: record.amt,
      rate: record.rateApplied,
      receiptImage: record.receiptImage,
    });
    setIsReceiptModalOpen(true);
  };

  // Open edit transfer
  const handleEditTransfer = (record: TransferRecord) => {
    setTransferModalInitial(record);
    setIsTransferModalOpen(true);
  };

  const transferCount = state.transfers?.length || 0;
  const pendingAgentOrderCount = (agentOrders || []).filter((o) => o.status === 'pending').length;

  const userRoleBadge =
    currentUser.role === 'bd_mfs_agent'
      ? 'BD MFS এজেন্ট'
      : currentUser.role === 'in_agent'
      ? 'ইন্ডিয়ান এজেন্ট'
      : 'অফিশিয়াল';

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 selection:bg-emerald-500 selection:text-white">
      {/* Header with Menu Bar button, Home button, Logo & Theme toggle */}
      <Header 
        onOpenMenu={() => setIsMenuOpen(true)}
        onGoHome={() => setActiveTab('home')}
        onOpenBackup={() => setIsBackupOpen(true)} 
        onOpenProprietor={() => setIsProprietorOpen(true)}
        onOpenLogoUpload={() => setIsLogoUploadOpen(true)}
        activeTab={activeTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 py-4 space-y-4">
        {/* লোগো পরিবর্তন ও নতুন লেনদেন বোর্ড (Top Board) */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white rounded-3xl p-4 sm:p-5 shadow-md border border-emerald-600/40 relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3.5">
              {/* Uploaded Logo or Default Icon */}
              <div 
                onClick={() => setIsLogoUploadOpen(true)}
                className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-white/30 flex items-center justify-center shrink-0 shadow-lg p-1.5 cursor-pointer hover:scale-105 transition-transform group"
                title="লোগো পরিবর্তন করতে ক্লিক করুন"
              >
                {state.business.logo ? (
                  <img
                    src={state.business.logo}
                    alt="Company Logo"
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <Coins className="w-7 h-7 text-emerald-700 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                    {state.business.accountName || 'BT FT ACCOUNTING'}
                  </h2>
                  <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-md">
                    {userRoleBadge}
                  </span>
                </div>
                <p className="text-xs text-emerald-100/90 font-medium mt-0.5 flex items-center gap-1.5 flex-wrap">
                  <span>ফোন: {state.business.mobile}</span>
                  <span>·</span>
                  <span>সত্তাধিকারী: {state.business.proprietorName}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              {/* লাইভ ডেট ও টাইম (ডান সাইডে উপরে ছোট করে) */}
              <div 
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/40 border border-white/20 text-emerald-100 text-[10px] sm:text-xs font-mono font-bold tracking-tight shadow-2xs backdrop-blur-xs transition-colors tabular-nums"
                title="লাইভ সময় ও তারিখ"
              >
                <Clock className="w-3 h-3 text-emerald-300 shrink-0" />
                <span className="whitespace-nowrap">{liveDateTime.full}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsLogoUploadOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition-all"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>লোগো পরিবর্তন</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar (লোগো পরিবর্তন বোর্ডের নিচে) */}
        <nav className="bg-white dark:bg-zinc-900 rounded-2xl p-1.5 shadow-sm border border-slate-200 dark:border-zinc-800 grid grid-cols-4 sm:grid-cols-7 gap-1">
          {/* 1. Home Tab Button */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'home'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="truncate">হোম</span>
          </button>

          {/* 2. Party Tab Button (হোম এর পর শুধু "পার্টি") */}
          <button
            type="button"
            onClick={() => setActiveTab('tally')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all relative ${
              activeTab === 'tally'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/20'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">পার্টি</span>
            {(state.parties?.length || 0) > 0 && (
              <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md tabular-nums ${
                activeTab === 'tally'
                  ? 'bg-rose-900 text-rose-100'
                  : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
              }`}>
                {formatCurrency(state.parties.length, state.numeralLang, 0)}
              </span>
            )}
          </button>

          {/* 3. Admin & Agent Panels Tab Button */}
          <button
            type="button"
            onClick={() => setActiveTab('panels')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all relative ${
              activeTab === 'panels'
                ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">প্যানেল</span>
            {pendingAgentOrderCount > 0 && (
              <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md tabular-nums ${
                activeTab === 'panels'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
              }`}>
                {formatCurrency(pendingAgentOrderCount, state.numeralLang, 0)}
              </span>
            )}
          </button>

          {/* 4. Fund Transfer Tab Button */}
          <button
            type="button"
            onClick={() => setActiveTab('transfers')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all relative ${
              activeTab === 'transfers'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Banknote className="w-4 h-4 shrink-0" />
            <span className="truncate">ট্রান্সফার</span>
            {transferCount > 0 && (
              <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md tabular-nums ${
                activeTab === 'transfers'
                  ? 'bg-emerald-900 text-emerald-100'
                  : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
              }`}>
                {formatCurrency(transferCount, state.numeralLang, 0)}
              </span>
            )}
          </button>

          {/* 5. Converter Tab Button (কনভার্ট) */}
          <button
            type="button"
            onClick={() => setActiveTab('converter')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'converter'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Calculator className="w-4 h-4 shrink-0" />
            <span className="truncate">কনভার্ট</span>
          </button>

          {/* 6. Rates Board Tab Button */}
          <button
            type="button"
            onClick={() => setActiveTab('rates')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'rates'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="truncate">রেট বোর্ড</span>
          </button>

          {/* 7. Quick Slabs Tab Button */}
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-1 sm:px-2 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'quick'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Table className="w-4 h-4 shrink-0" />
            <span className="truncate">দ্রুত হিসাব</span>
          </button>
        </nav>

        {/* Tab View Content */}
        <div>
          {activeTab === 'home' && (
            <HomeDashboardTab
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenPanel={handleOpenPanel}
              onOpenNewTransfer={() => {
                setTransferModalInitial(null);
                setIsTransferModalOpen(true);
              }}
              onOpenLogoUpload={() => setIsLogoUploadOpen(true)}
              onOpenProprietor={() => setIsProprietorOpen(true)}
              onViewReceipt={handleViewTransferReceipt}
            />
          )}

          {activeTab === 'tally' && (
            <PartyTallyTab 
              onOpenBackup={() => setIsBackupOpen(true)}
              onOpenNewTransfer={() => {
                setTransferModalInitial(null);
                setIsTransferModalOpen(true);
              }}
              onOpenProprietor={() => setIsProprietorOpen(true)}
            />
          )}

          {activeTab === 'panels' && (
            <AgentPanelsHub initialPanel={activePanelSection} />
          )}

          {activeTab === 'transfers' && (
            <TransfersTab
              onOpenNewTransfer={() => {
                setTransferModalInitial(null);
                setIsTransferModalOpen(true);
              }}
              onEditTransfer={handleEditTransfer}
              onViewReceipt={handleViewTransferReceipt}
            />
          )}

          {activeTab === 'converter' && (
            <ConverterTab 
              onSendToTransfer={handleSendToTransfer}
              onOpenReceipt={handleOpenConverterReceipt}
            />
          )}

          {activeTab === 'rates' && <RatesTab />}

          {activeTab === 'quick' && <QuickTableTab />}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-5 border-t border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 text-center text-xs text-slate-500 dark:text-zinc-400">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div 
            onClick={() => setIsProprietorOpen(true)}
            className="flex items-center gap-1.5 font-bold cursor-pointer text-slate-700 dark:text-zinc-300 hover:text-emerald-600"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>BT FT ACCOUNTING</span>
            <span className="font-normal text-slate-400">· {state.business.mobile}</span>
          </div>

          <div 
            onClick={() => setIsProprietorOpen(true)}
            className="text-[11px] text-slate-400 dark:text-zinc-500 cursor-pointer hover:underline"
          >
            সত্তাধিকারী: {state.business.proprietorName} ({state.business.proprietorDesignation})
          </div>
        </div>
      </footer>

      {/* Menu Bar Sliding Drawer */}
      <MenuBarDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenPanel={handleOpenPanel}
        onOpenProprietor={() => setIsProprietorOpen(true)}
        onOpenLogoUpload={() => setIsLogoUploadOpen(true)}
        onOpenBackup={() => setIsBackupOpen(true)}
      />

      {/* Logo Upload Modal */}
      <LogoUploadModal
        isOpen={isLogoUploadOpen}
        onClose={() => setIsLogoUploadOpen(false)}
      />

      {/* Proprietor & Business Details Modal */}
      <ProprietorModal
        isOpen={isProprietorOpen}
        onClose={() => setIsProprietorOpen(false)}
      />

      {/* Transfer Modal */}
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => {
          setIsTransferModalOpen(false);
          setTransferModalInitial(null);
        }}
        initialData={transferModalInitial}
      />

      {/* Digital Receipt / Cash Memo Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => {
          setIsReceiptModalOpen(false);
          setReceiptData(null);
        }}
        data={receiptData}
      />

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
