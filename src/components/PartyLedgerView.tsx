import React, { useState } from 'react';
import { Party, PartyTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { 
  formatCurrency, 
  formatBengaliPartyDateTime, 
  toBengaliDigits 
} from '../utils/numberUtils';
import { 
  ArrowLeft, 
  Download, 
  Bell, 
  Plus, 
  Trash2, 
  Image as ImageIcon,
  Printer,
  Share2,
  X,
  MoreVertical,
  Edit,
  Edit2,
  FileText
} from 'lucide-react';
import { PartyReminderModal } from './PartyReminderModal';
import { PartyEntryModal } from './PartyEntryModal';
import { EditPartyModal } from './EditPartyModal';
import { SecurityPasswordModal } from './SecurityPasswordModal';
import { EditPartyTransactionModal } from './EditPartyTransactionModal';
import { PartyReportModal } from './PartyReportModal';

interface PartyLedgerViewProps {
  party: Party;
  onBack: () => void;
}

export const PartyLedgerView: React.FC<PartyLedgerViewProps> = ({
  party,
  onBack,
}) => {
  const { state, deletePartyTransaction, deleteParty } = useApp();

  // Find updated party from state
  const currentParty = state.parties.find(p => p.id === party.id) || party;

  // Modals
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isEntryOpen, setIsEntryOpen] = useState(false);
  const [entryType, setEntryType] = useState<'gave' | 'received'>('gave');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isShareActive, setIsShareActive] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Password-protected transaction action states
  const [selectedTxForAction, setSelectedTxForAction] = useState<PartyTransaction | null>(null);
  const [passwordActionType, setPasswordActionType] = useState<'edit' | 'delete' | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isTxEditModalOpen, setIsTxEditModalOpen] = useState(false);
  const [isDeletePartyPasswordOpen, setIsDeletePartyPasswordOpen] = useState(false);

  const handleRequestEditTx = (tx: PartyTransaction) => {
    setSelectedTxForAction(tx);
    setPasswordActionType('edit');
    setIsPasswordModalOpen(true);
  };

  const handleRequestDeleteTx = (tx: PartyTransaction) => {
    setSelectedTxForAction(tx);
    setPasswordActionType('delete');
    setIsPasswordModalOpen(true);
  };

  const handlePasswordSuccess = () => {
    setIsPasswordModalOpen(false);
    if (!selectedTxForAction) return;

    if (passwordActionType === 'delete') {
      deletePartyTransaction(currentParty.id, selectedTxForAction.id);
      setSelectedTxForAction(null);
      setPasswordActionType(null);
    } else if (passwordActionType === 'edit') {
      setIsTxEditModalOpen(true);
    }
  };

  // Totals
  const totalGave = (currentParty.transactions || [])
    .filter(t => t.type === 'gave')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalReceived = (currentParty.transactions || [])
    .filter(t => t.type === 'received')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = currentParty.currentBalance;
  const isReceivable = netBalance >= 0;

  // Initials
  const initials = currentParty.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'P';

  const handlePrint = () => {
    window.print();
  };

  const handleDelete = (txId: string) => {
    if (window.confirm('আপনি কি এই লেনদেনটি মুছে ফেলতে চান?')) {
      deletePartyTransaction(currentParty.id, txId);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col">
      {/* 1. Top Header matching Screenshot 2 */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-1.5 -ml-1 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            title="তালিকায় ফিরে যান"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center text-white font-extrabold text-sm tracking-wider shadow-xs">
            {initials}
          </div>

          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-zinc-100 text-base leading-tight">
              {currentParty.name}
            </h2>
            <div className="text-xs font-bold text-slate-500 dark:text-zinc-400">
              {isReceivable ? 'পাবো' : 'দেবো'}{' '}
              <span className={`font-extrabold ${isReceivable ? 'text-rose-600 dark:text-rose-400' : 'text-teal-600 dark:text-teal-400'}`}>
                {formatCurrency(Math.abs(netBalance), state.numeralLang, 2)}
              </span>
            </div>
          </div>
        </div>

        {/* Report, Download & 3-dots Menu Buttons */}
        <div className="flex items-center gap-1.5 relative">
          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-xs transition-colors"
            title="পার্টি লেজার রিপোর্ট দেখুন"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>রিপোর্ট</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-bold text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-600 dark:text-zinc-400" />
            <span className="hidden sm:inline">ডাউনলোড</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1.5 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            title="মেনু"
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {/* 3-dots dropdown matching Screenshot_20261103-224319_c997d6fb.png */}
          {isMenuOpen && (
            <div 
              className="absolute right-0 top-10 w-36 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-2xl shadow-xl py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsEditOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-2"
              >
                <Edit className="w-3.5 h-3.5 text-blue-500" />
                <span>এডিট</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsDeletePartyPasswordOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>ডিলিট</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Quick Action Bar: Reminder & Report matching Screenshots */}
      <div className="p-3 bg-slate-50/50 dark:bg-zinc-900/50 border-b border-slate-200/60 dark:border-zinc-800 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsReminderOpen(true)}
            className="py-2.5 px-3 rounded-2xl bg-rose-50/80 dark:bg-rose-950/20 hover:bg-rose-100/70 border border-rose-200/60 dark:border-rose-900/40 flex items-center justify-center gap-1.5 text-rose-600 dark:text-rose-400 font-extrabold text-xs sm:text-sm transition-all"
          >
            <Bell className="w-4 h-4" />
            <span>তাগাদা মেসেজ</span>
          </button>

          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            className="py-2.5 px-3 rounded-2xl bg-blue-50/80 dark:bg-blue-950/20 hover:bg-blue-100/70 border border-blue-200/60 dark:border-blue-900/40 flex items-center justify-center gap-1.5 text-blue-600 dark:text-blue-400 font-extrabold text-xs sm:text-sm transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>স্টেটমেন্ট রিপোর্ট</span>
          </button>
        </div>

        {/* Report share switch */}
        <div className="flex items-center justify-between pt-1 px-1">
          <span className="text-xs font-bold text-slate-600 dark:text-zinc-400">
            রিপোর্ট শেয়ার ও প্রিভিউ
          </span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isShareActive}
              onChange={(e) => {
                setIsShareActive(e.target.checked);
                if (e.target.checked) setIsReportOpen(true);
              }}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>
      </div>

      {/* 3. 3-Column Ledger Table matching Screenshot 2 */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300">
              <th className="py-2.5 px-3 text-left w-1/2">লেনদেনের বিবরণ</th>
              <th className="py-2.5 px-3 text-right w-1/4 bg-rose-50/50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300">
                দিলাম
              </th>
              <th className="py-2.5 px-3 text-right w-1/4 bg-teal-50/40 dark:bg-teal-950/20 text-teal-700 dark:text-teal-300">
                পেলাম
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-sm">
            {(!currentParty.transactions || currentParty.transactions.length === 0) ? (
              <tr>
                <td colSpan={3} className="py-8 text-center text-slate-400 dark:text-zinc-500 text-xs">
                  কোনো লেনদেন রেকর্ড পাওয়া যায়নি। নিচের বোতাম চেপে লেনদেন যুক্ত করুন।
                </td>
              </tr>
            ) : (
              currentParty.transactions.map((tx: PartyTransaction) => {
                const dateTimeFormatted = formatBengaliPartyDateTime(tx.ts);
                const [datePart, ...timeParts] = dateTimeFormatted.split(' ');
                const timeStr = timeParts.join(' ');
                const isGave = tx.type === 'gave';
                const bal = tx.balanceAfter;
                const balReceivable = bal >= 0;

                return (
                  <tr key={tx.id} className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors group">
                    {/* Left Column: Date, Time, Description, Balance Pill */}
                    <td className="py-3 px-3 align-top">
                      <div className="space-y-1">
                        <div className="font-extrabold text-slate-900 dark:text-zinc-100 text-sm">
                          {datePart}
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-zinc-500">
                          {timeStr}
                        </div>
                        {tx.description && (
                          <div className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                            {tx.description}
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-1">
                          <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            balReceivable 
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900'
                              : 'bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 border border-teal-200 dark:border-teal-900'
                          }`}>
                            {balReceivable ? 'পাবো' : 'দেবো'} {formatCurrency(Math.abs(bal), state.numeralLang, 2)}
                          </span>

                          {tx.receiptImage && (
                            <button
                              type="button"
                              onClick={() => setPreviewImage(tx.receiptImage || null)}
                              className="text-slate-400 hover:text-emerald-600 transition-colors"
                              title="রসিদের ছবি দেখুন"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Edit & Delete Action Buttons with Password Protection */}
                          <div className="flex items-center gap-1 ml-auto">
                            <button
                              type="button"
                              onClick={() => handleRequestEditTx(tx)}
                              className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                              title="লেনদেন এডিট করুন (পাসওয়ার্ড প্রয়োজন)"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRequestDeleteTx(tx)}
                              className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                              title="লেনদেন ডিলিট করুন (পাসওয়ার্ড প্রয়োজন)"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Middle Column: দিলাম (Debit - shaded pink) */}
                    <td className="py-3 px-3 text-right align-top bg-rose-50/30 dark:bg-rose-950/10 font-bold text-slate-800 dark:text-zinc-200">
                      {isGave ? (
                        <span className="font-black text-slate-900 dark:text-zinc-100">
                          {formatCurrency(tx.amount, state.numeralLang, 2)}
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-zinc-700">—</span>
                      )}
                    </td>

                    {/* Right Column: পেলাম (Credit - green font) */}
                    <td className="py-3 px-3 text-right align-top bg-teal-50/20 dark:bg-teal-950/5 font-bold">
                      {!isGave ? (
                        <span className="font-black text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(tx.amount, state.numeralLang, 2)}
                        </span>
                      ) : (
                        <span className="text-slate-300 dark:text-zinc-700">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Bottom Totals matching Screenshot 2 */}
          <tfoot>
            <tr className="border-t-2 border-slate-300 dark:border-zinc-700 font-extrabold text-sm">
              <td className="py-3 px-3 text-slate-800 dark:text-zinc-100">
                মোট
              </td>
              <td className="py-3 px-3 text-right bg-rose-100/70 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-black">
                {formatCurrency(totalGave, state.numeralLang, 2)}
              </td>
              <td className="py-3 px-3 text-right bg-teal-100/50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 font-black">
                {formatCurrency(totalReceived, state.numeralLang, 2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Bottom Floating/Fixed Action Buttons */}
      <div className="p-3 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setEntryType('gave');
            setIsEntryOpen(true);
          }}
          className="py-3 px-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>৳ দিলাম/বেচা</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setEntryType('received');
            setIsEntryOpen(true);
          }}
          className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>৳ পেলাম</span>
        </button>
      </div>

      {/* Entry Modal */}
      <PartyEntryModal
        party={currentParty}
        isOpen={isEntryOpen}
        onClose={() => setIsEntryOpen(false)}
        initialType={entryType}
      />

      {/* Reminder Modal */}
      <PartyReminderModal
        party={currentParty}
        isOpen={isReminderOpen}
        onClose={() => setIsReminderOpen(false)}
      />

      {/* Edit Party Modal */}
      <EditPartyModal
        party={currentParty}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />

      {/* Security Password Verification Modal */}
      <SecurityPasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setIsPasswordModalOpen(false);
          setSelectedTxForAction(null);
          setPasswordActionType(null);
        }}
        onSuccess={handlePasswordSuccess}
        actionType={passwordActionType || 'delete'}
        title={passwordActionType === 'edit' ? 'লেনদেন এডিট যাচাইকরণ' : 'লেনদেন ডিলিট যাচাইকরণ'}
        description={
          passwordActionType === 'edit'
            ? 'এই লেনদেনের তথ্য পরিবর্তন করতে আপনার পাসওয়ার্ড দিন।'
            : 'এই লেনদেনটি মুছে ফেলতে আপনার নিরাপত্তা পাসওয়ার্ড দিন।'
        }
      />

      {/* Edit Party Transaction Modal */}
      <EditPartyTransactionModal
        party={currentParty}
        transaction={selectedTxForAction}
        isOpen={isTxEditModalOpen}
        onClose={() => {
          setIsTxEditModalOpen(false);
          setSelectedTxForAction(null);
          setPasswordActionType(null);
        }}
      />

      {/* Party Statement Report Modal */}
      <PartyReportModal
        party={currentParty}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* Delete Party Password Verification Modal */}
      <SecurityPasswordModal
        isOpen={isDeletePartyPasswordOpen}
        onClose={() => setIsDeletePartyPasswordOpen(false)}
        onSuccess={() => {
          setIsDeletePartyPasswordOpen(false);
          deleteParty(currentParty.id);
          onBack();
        }}
        actionType="delete"
        title="পার্টি হিসাব ডিলিট যাচাইকরণ"
        description={`"${currentParty.name}" হিসাবটি স্থায়ীভাবে ডিলিট করতে আপনার পাসওয়ার্ড দিন।`}
      />

      {/* Image Lightbox */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-xl max-h-[85vh] overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 p-2">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 p-1.5 bg-slate-900/70 text-white rounded-full hover:bg-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImage}
              alt="Receipt Preview"
              className="max-h-[80vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
