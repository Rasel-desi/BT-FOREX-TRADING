import React, { useState, useRef } from 'react';
import { Party } from '../types';
import { useApp } from '../context/AppContext';
import { 
  formatCurrency, 
  formatBengaliPartyDateTime, 
  getRelativeTimeBengali, 
  parseNum,
  toBengaliDigits 
} from '../utils/numberUtils';
import { 
  ArrowLeft, 
  Bell, 
  FileSpreadsheet, 
  Camera, 
  Calendar, 
  Clock, 
  Check, 
  X,
  FileText,
  MoreVertical,
  Edit2,
  Trash2
} from 'lucide-react';
import { PartyReminderModal } from './PartyReminderModal';
import { EditPartyModal } from './EditPartyModal';
import { PartyReportModal } from './PartyReportModal';
import { SecurityPasswordModal } from './SecurityPasswordModal';

interface PartyEntryModalProps {
  party: Party | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenLedger?: (party: Party) => void;
  initialType?: 'gave' | 'received';
}

export const PartyEntryModal: React.FC<PartyEntryModalProps> = ({
  party,
  isOpen,
  onClose,
  onOpenLedger,
  initialType = 'gave',
}) => {
  const { addPartyTransaction, deleteParty, state } = useApp();

  const [type, setType] = useState<'gave' | 'received'>(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  
  // 3-dots menu & edit modal state matching Screenshot_20261103-224319_c997d6fb.png
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Exact Date and Time picker state
  const [txnDateTime, setTxnDateTime] = useState<string>(() => {
    const now = new Date();
    // format as YYYY-MM-DDTHH:mm
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  });
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Message toggle (no tally text)
  const [sendSms, setSendSms] = useState(false);

  // Receipt image attachment
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reminder modal state
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isDeletePasswordOpen, setIsDeletePasswordOpen] = useState(false);

  if (!isOpen || !party) return null;

  const currentBal = party.currentBalance;
  const isReceivable = currentBal >= 0;
  const absBal = Math.abs(currentBal);
  const lastActiveStr = getRelativeTimeBengali(party.lastTransactionDate || new Date().toISOString());

  // Generate initials for avatar circle
  const initials = party.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'P';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('ছবির আকার সর্বোচ্চ ৫MB হতে পারবে।');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setReceiptImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseNum(amount);
    if (!parsedAmount || parsedAmount <= 0) return;

    addPartyTransaction({
      partyId: party.id,
      type,
      amount: parsedAmount,
      description: description.trim() || (type === 'gave' ? 'পণ্য বিক্রয় / প্রদান' : 'টাকা গ্রহণ / জমা'),
      ts: new Date(txnDateTime).toISOString(),
      receiptImage,
      sendSms,
    });

    // Reset fields
    setAmount('');
    setDescription('');
    setReceiptImage(undefined);
    onClose();
  };

  const displayDateStr = formatBengaliPartyDateTime(new Date(txnDateTime).toISOString());

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
        <div 
          className="bg-white dark:bg-zinc-900 w-full max-w-lg h-full sm:h-auto sm:max-h-[92vh] sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in fade-in duration-150"
          onClick={(e) => {
            e.stopPropagation();
            if (isMenuOpen) setIsMenuOpen(false);
          }}
        >
          {/* Top Bar matching Screenshots */}
          <div className="px-4 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 -ml-1 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                title="ফিরে যান"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="w-10 h-10 rounded-full bg-cyan-700 flex items-center justify-center text-white font-extrabold text-sm tracking-wider shadow-xs">
                {initials}
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-zinc-100 text-base leading-tight">
                  {party.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                  {party.phone}
                </p>
              </div>
            </div>

            {/* Right actions: 3-dots popup menu and close */}
            <div className="flex items-center gap-1 relative">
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

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full"
                title="বন্ধ করুন"
              >
                <X className="w-5 h-5" />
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
                      setIsEditModalOpen(true);
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-bold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-blue-600" />
                    <span>এডিট</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsDeletePasswordOpen(true);
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors border-t border-slate-100 dark:border-zinc-800 mt-1 pt-1"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    <span>ডিলিট</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Subheader: Current Balance & Quick Action Pills */}
          <div className="px-4 py-3 bg-slate-50/70 dark:bg-zinc-800/40 border-b border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                {isReceivable ? 'পাবো' : 'দেবো'}{' '}
                <span className={`font-extrabold text-sm ${isReceivable ? 'text-rose-600 dark:text-rose-400' : 'text-teal-600 dark:text-teal-400'}`}>
                  ৳ {formatCurrency(absBal, state.numeralLang, 2)}
                </span>
                <span className="text-[11px] text-slate-400 ml-1">
                  ({lastActiveStr})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsReminderOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-300 transition-colors"
              >
                <Bell className="w-3.5 h-3.5 text-rose-500" />
                <span>তাগাদা</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onOpenLedger) {
                    onOpenLedger(party);
                  } else {
                    setIsReportOpen(true);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-300 transition-colors"
                title="পার্টি লেজার রিপোর্ট"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
                <span>রিপোর্ট</span>
              </button>
            </div>
          </div>

          {/* Form Body matching Screenshot 3 */}
          <form onSubmit={handleConfirm} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Two Big Toggle Cards */}
              <div className="grid grid-cols-2 gap-3">
                {/* 1. দিলাম/বেচা (Give / Debit) */}
                <button
                  type="button"
                  onClick={() => setType('gave')}
                  className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all ${
                    type === 'gave'
                      ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 shadow-sm'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="text-lg">৳</span>
                  <span>দিলাম/বেচা</span>
                </button>

                {/* 2. পেলাম (Received / Credit) */}
                <button
                  type="button"
                  onClick={() => setType('received')}
                  className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all ${
                    type === 'received'
                      ? 'border-teal-500 bg-teal-50/60 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 shadow-sm'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="text-lg">৳</span>
                  <span>পেলাম</span>
                </button>
              </div>

              {/* Amount input */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-2xl font-extrabold text-slate-400">৳</span>
                </div>
                <input
                  type="number"
                  step="any"
                  required
                  autoFocus
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-2xl font-black bg-slate-50 dark:bg-zinc-800/60 border border-slate-300 dark:border-zinc-700 rounded-2xl pl-10 pr-4 py-3.5 text-slate-900 dark:text-zinc-100 placeholder:text-slate-300 dark:placeholder:text-zinc-600 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                />
              </div>

              {/* Description Input */}
              <div className="relative">
                <div className="absolute top-3.5 left-3.5 pointer-events-none text-slate-400">
                  <FileText className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="বিবরণ (যেমন: nogod cash joma, kapor dokan, চা পাতা চালান)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-zinc-800/60 border border-slate-300 dark:border-zinc-700 rounded-2xl pl-10 pr-4 py-3 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                />
              </div>

              {/* Quick Toolbar Row: Date Chip, Message Switch (No tally text), Photo Button */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {/* Date & Time chip */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                    className="flex items-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-200 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{displayDateStr}</span>
                  </button>

                  {/* Native Date Time popover if toggled */}
                  {isDatePickerOpen && (
                    <div className="absolute left-0 top-full mt-2 z-20 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-3 rounded-2xl shadow-xl space-y-2">
                      <div className="text-[11px] font-bold text-slate-500">তারিখ ও সময় নির্ধারণ করুন:</div>
                      <input
                        type="datetime-local"
                        value={txnDateTime}
                        onChange={(e) => {
                          setTxnDateTime(e.target.value);
                          setIsDatePickerOpen(false);
                        }}
                        className="text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-lg p-2 text-slate-800 dark:text-zinc-100"
                      />
                    </div>
                  )}
                </div>

                {/* Message toggle switch (Tally text removed!) */}
                <label className="flex items-center gap-2 cursor-pointer bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 py-1.5 px-3 rounded-xl">
                  <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    ম্যাসেজ
                  </span>
                  <input
                    type="checkbox"
                    checked={sendSms}
                    onChange={(e) => setSendSms(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600 relative"></div>
                </label>

                {/* Slip / Photo Attachment Button */}
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex items-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
                      receiptImage
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{receiptImage ? 'ছবি যুক্ত আছে' : 'ছবি'}</span>
                  </button>
                </div>
              </div>

              {/* Photo Preview if attached */}
              {receiptImage && (
                <div className="relative inline-block mt-2">
                  <img
                    src={receiptImage}
                    alt="Receipt slip"
                    className="w-24 h-24 object-cover rounded-xl border border-slate-300 dark:border-zinc-700 shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setReceiptImage(undefined)}
                    className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full shadow-md hover:bg-rose-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Full-width Submit button matching Screenshot 3 */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={!amount || parseNum(amount) <= 0}
                className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-extrabold text-base shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                <span>নিশ্চিত</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Reminder Modal */}
      <PartyReminderModal
        party={party}
        isOpen={isReminderOpen}
        onClose={() => setIsReminderOpen(false)}
      />

      {/* Edit Party Modal */}
      <EditPartyModal
        party={party}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      {/* Delete Party Password Verification Modal */}
      <SecurityPasswordModal
        isOpen={isDeletePasswordOpen}
        onClose={() => setIsDeletePasswordOpen(false)}
        onSuccess={() => {
          setIsDeletePasswordOpen(false);
          deleteParty(party.id);
          onClose();
        }}
        actionType="delete"
        title="পার্টি হিসাব ডিলিট যাচাইকরণ"
        description={`"${party.name}" হিসাবটি স্থায়ীভাবে ডিলিট করতে আপনার পাসওয়ার্ড দিন।`}
      />

      {/* Party Report Modal */}
      <PartyReportModal
        party={party}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />
    </>
  );
};
