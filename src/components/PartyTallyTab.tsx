import React, { useState, useMemo } from 'react';
import { Party } from '../types';
import { useApp } from '../context/AppContext';
import { 
  formatCurrency, 
  getRelativeTimeBengali, 
  toBengaliDigits 
} from '../utils/numberUtils';
import { 
  Search, 
  UserPlus, 
  ChevronRight, 
  SlidersHorizontal, 
  Download, 
  BookOpen, 
  FileText, 
  QrCode, 
  Cloud, 
  MessageSquare, 
  Archive,
  Headphones,
  X,
  Plus
} from 'lucide-react';
import { PartyLedgerView } from './PartyLedgerView';
import { PartyEntryModal } from './PartyEntryModal';
import { AddPartyModal } from './AddPartyModal';
import { MultiBusinessModal } from './tallyQuickModals/MultiBusinessModal';
import { BusinessNotesModal } from './tallyQuickModals/BusinessNotesModal';
import { PaymentQrModal } from './tallyQuickModals/PaymentQrModal';
import { TallySmsLogsModal } from './tallyQuickModals/TallySmsLogsModal';
import { CashboxModal } from './tallyQuickModals/CashboxModal';

const AVATAR_COLORS = [
  'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
  'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300',
  'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300',
  'bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300',
  'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300',
];

interface PartyTallyTabProps {
  onOpenBackup?: () => void;
  onOpenNewTransfer?: () => void;
  onOpenProprietor?: () => void;
}

export const PartyTallyTab: React.FC<PartyTallyTabProps> = ({ 
  onOpenBackup,
  onOpenNewTransfer,
  onOpenProprietor,
}) => {
  const { state } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'receivable' | 'payable' | 'settled'>('all');
  const [partyTypeFilter, setPartyTypeFilter] = useState<'all' | 'customer' | 'supplier'>('all');

  // Selected party for ledger view
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);

  // Modals
  const [isAddPartyOpen, setIsAddPartyOpen] = useState(false);
  const [entryModalParty, setEntryModalParty] = useState<Party | null>(null);

  // Quick Service Modals
  const [isMultiBusinessOpen, setIsMultiBusinessOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isSmsLogsOpen, setIsSmsLogsOpen] = useState(false);
  const [isCashboxOpen, setIsCashboxOpen] = useState(false);

  const parties = state.parties || [];

  // Calculate totals matching Screenshot 1
  const totalReceivable = useMemo(() => {
    return parties
      .filter(p => p.currentBalance > 0)
      .reduce((sum, p) => sum + p.currentBalance, 0);
  }, [parties]);

  const totalPayable = useMemo(() => {
    return parties
      .filter(p => p.currentBalance < 0)
      .reduce((sum, p) => sum + Math.abs(p.currentBalance), 0);
  }, [parties]);

  const customerCount = parties.filter(p => p.type === 'customer').length;
  const supplierCount = parties.filter(p => p.type === 'supplier').length;

  // Filtered party list
  const filteredParties = useMemo(() => {
    return parties.filter(p => {
      // Search
      const cleanQ = searchQuery.toLowerCase().trim();
      const matchSearch = 
        !cleanQ ||
        p.name.toLowerCase().includes(cleanQ) ||
        p.phone.includes(cleanQ) ||
        (p.address && p.address.toLowerCase().includes(cleanQ));

      if (!matchSearch) return false;

      // Party Type
      if (partyTypeFilter !== 'all' && p.type !== partyTypeFilter) {
        return false;
      }

      // Balance status
      if (filterType === 'receivable' && p.currentBalance <= 0) return false;
      if (filterType === 'payable' && p.currentBalance >= 0) return false;
      if (filterType === 'settled' && p.currentBalance !== 0) return false;

      return true;
    });
  }, [parties, searchQuery, filterType, partyTypeFilter]);

  // If a party ledger is selected, view full ledger statement view (Screenshot 2)
  if (selectedParty) {
    return (
      <PartyLedgerView
        party={selectedParty}
        onBack={() => setSelectedParty(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Top Crimson Themed Banner */}
      <div className="bg-gradient-to-r from-red-800 via-rose-700 to-red-800 rounded-3xl text-white p-4 sm:p-5 shadow-md overflow-hidden relative">
        <div className="flex items-center justify-between pb-3 border-b border-white/20">
          <div className="flex items-center gap-2">
            {onOpenNewTransfer && (
              <button
                type="button"
                onClick={onOpenNewTransfer}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-rose-900 hover:bg-rose-50 text-xs sm:text-sm font-black shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন লেনদেন</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenProprietor?.()}
              className="flex items-center gap-1.5 text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl cursor-pointer transition-colors border border-white/20"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>সাপোর্ট</span>
            </button>
          </div>
        </div>

        {/* 6-Grid Quick Action Icons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mt-4 text-center">
          <button
            type="button"
            onClick={() => setIsMultiBusinessOpen(true)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <BookOpen className="w-5 h-5 text-emerald-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">মাল্টি ব্যবসা</span>
          </button>

          <button
            type="button"
            onClick={() => setIsNotesOpen(true)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <FileText className="w-5 h-5 text-amber-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">ব্যবসার নোট</span>
          </button>

          <button
            type="button"
            onClick={() => setIsQrOpen(true)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <QrCode className="w-5 h-5 text-amber-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">QR কোড</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenBackup?.()}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <Cloud className="w-5 h-5 text-cyan-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">ডাটা ব্যাকআপ</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSmsLogsOpen(true)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <MessageSquare className="w-5 h-5 text-rose-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">ম্যাসেজ</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCashboxOpen(true)}
            className="flex flex-col items-center gap-1.5 cursor-pointer group hover:scale-105 transition-transform"
          >
            <div className="w-10 h-10 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center transition-colors">
              <Archive className="w-5 h-5 text-orange-300" />
            </div>
            <span className="text-[11px] font-bold text-slate-100">ক্যাশবক্স</span>
          </button>
        </div>
      </div>

      {/* 2. Big Balance Hero Card matching Screenshot 1 */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-zinc-800">
        <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-zinc-800 text-center">
          {/* মোট পাবো (Red) */}
          <div 
            onClick={() => setFilterType(filterType === 'receivable' ? 'all' : 'receivable')}
            className="px-2 py-1 cursor-pointer hover:bg-rose-50/50 dark:hover:bg-rose-950/20 rounded-2xl transition-colors"
          >
            <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">
              {formatCurrency(totalReceivable, state.numeralLang, 0)}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300 mt-1 flex items-center justify-center gap-1">
              <span>মোট পাবো</span>
              {filterType === 'receivable' && <span className="w-2 h-2 rounded-full bg-rose-600"></span>}
            </div>
          </div>

          {/* মোট দেবো (Green/Teal) */}
          <div 
            onClick={() => setFilterType(filterType === 'payable' ? 'all' : 'payable')}
            className="px-2 py-1 cursor-pointer hover:bg-teal-50/50 dark:hover:bg-teal-950/20 rounded-2xl transition-colors"
          >
            <div className="text-2xl sm:text-3xl font-black text-teal-600 dark:text-teal-400">
              {formatCurrency(totalPayable, state.numeralLang, 0)}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-zinc-300 mt-1 flex items-center justify-center gap-1">
              <span>মোট দেবো</span>
              {filterType === 'payable' && <span className="w-2 h-2 rounded-full bg-teal-600"></span>}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Search Bar & Filter Button matching Screenshot 1 */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="খোঁজ (নাম, ফোন বা ঠিকানা)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl pl-10 pr-9 py-2.5 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30 shadow-xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            // Toggle party type filter
            if (partyTypeFilter === 'all') setPartyTypeFilter('customer');
            else if (partyTypeFilter === 'customer') setPartyTypeFilter('supplier');
            else setPartyTypeFilter('all');
          }}
          className={`p-2.5 rounded-2xl border transition-colors shadow-xs ${
            partyTypeFilter !== 'all'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-600'
              : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
          }`}
          title="কাস্টমার/সাপ্লায়ার ফিল্টার"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="p-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors shadow-xs"
          title="রিপোর্ট ডাউনলোড"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>

      {/* 4. Subheader & Filter Chips matching Screenshot 1 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="text-xs font-extrabold text-slate-600 dark:text-zinc-400">
          কাস্টমার {toBengaliDigits(customerCount)} / সাপ্লায়ার {toBengaliDigits(supplierCount)}
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filterType === 'all'
                ? 'bg-slate-800 text-white border-slate-800 dark:bg-zinc-200 dark:text-zinc-900'
                : 'border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-100'
            }`}
          >
            সব
          </button>
          <button
            type="button"
            onClick={() => setFilterType('receivable')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filterType === 'receivable'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50'
            }`}
          >
            পাবো
          </button>
          <button
            type="button"
            onClick={() => setFilterType('payable')}
            className={`px-3 py-1 rounded-full border transition-all ${
              filterType === 'payable'
                ? 'bg-teal-600 text-white border-teal-600'
                : 'border-slate-200 dark:border-zinc-800 text-teal-600 dark:text-teal-400 hover:bg-teal-50'
            }`}
          >
            দেবো
          </button>
        </div>
      </div>

      {/* 5. Party List Cards matching Screenshot 1 */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-slate-200 dark:border-zinc-800 divide-y divide-slate-100 dark:divide-zinc-800/80 overflow-hidden">
        {filteredParties.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-slate-400 dark:text-zinc-500 text-xs font-medium">
              কোনো পার্টির হিসাব পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => setIsAddPartyOpen(true)}
              className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs"
            >
              <UserPlus className="w-3.5 h-3.5" />
              নতুন পার্টি যোগ করুন
            </button>
          </div>
        ) : (
          filteredParties.map((party, idx) => {
            const isReceivable = party.currentBalance >= 0;
            const bal = Math.abs(party.currentBalance);
            const timeAgo = getRelativeTimeBengali(party.lastTransactionDate || new Date().toISOString());
            const colorClass = AVATAR_COLORS[idx % AVATAR_COLORS.length];

            const initials = party.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(w => w[0])
              .join('')
              .toUpperCase() || 'P';

            return (
              <div
                key={party.id}
                onClick={() => setSelectedParty(party)}
                className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors group"
              >
                {/* Left: Avatar + Name + Relative time */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm shrink-0 shadow-2xs ${colorClass}`}>
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <h4 className="font-extrabold text-slate-900 dark:text-zinc-100 text-sm sm:text-base leading-snug truncate group-hover:text-rose-600 transition-colors">
                      {party.name}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-zinc-500 font-medium mt-0.5">
                      <span>{timeAgo}</span>
                      {party.type === 'supplier' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 rounded-md">
                          সাপ্লায়ার
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Balance amount with red/green indicator + Chevron */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <div className={`font-black text-base sm:text-lg ${
                      party.currentBalance === 0
                        ? 'text-slate-400'
                        : isReceivable
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-teal-600 dark:text-teal-400'
                    }`}>
                      {formatCurrency(bal, state.numeralLang, 2)}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      {party.currentBalance === 0
                        ? 'পরিশোধিত'
                        : isReceivable
                        ? 'পাবো'
                        : 'দেবো'}
                    </div>
                  </div>

                  <ChevronRight className="w-5 h-5 text-slate-300 dark:text-zinc-600 group-hover:text-slate-600 dark:group-hover:text-zinc-300 transition-colors" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 6. Floating Action Button (FAB) at Bottom Right matching Screenshot 1 */}
      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-30">
        <button
          type="button"
          onClick={() => setIsAddPartyOpen(true)}
          className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white shadow-xl flex items-center justify-center transition-all group"
          title="নতুন পার্টি যোগ করুন"
        >
          <UserPlus className="w-6 h-6 group-hover:scale-110 transition-transform" />
        </button>
      </div>

      {/* Add Party Modal */}
      <AddPartyModal
        isOpen={isAddPartyOpen}
        onClose={() => setIsAddPartyOpen(false)}
      />

      {/* Quick Entry Modal */}
      <PartyEntryModal
        party={entryModalParty}
        isOpen={!!entryModalParty}
        onClose={() => setEntryModalParty(null)}
      />

      {/* Quick Service Modals */}
      <MultiBusinessModal
        isOpen={isMultiBusinessOpen}
        onClose={() => setIsMultiBusinessOpen(false)}
      />

      <BusinessNotesModal
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
      />

      <PaymentQrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
      />

      <TallySmsLogsModal
        isOpen={isSmsLogsOpen}
        onClose={() => setIsSmsLogsOpen(false)}
      />

      <CashboxModal
        isOpen={isCashboxOpen}
        onClose={() => setIsCashboxOpen(false)}
      />
    </div>
  );
};
