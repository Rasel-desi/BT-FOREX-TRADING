import React, { useState, useEffect } from 'react';
import { Party, PartyTransaction } from '../types';
import { useApp } from '../context/AppContext';
import { parseNum } from '../utils/numberUtils';
import { 
  X, 
  Edit3, 
  Calendar, 
  Camera, 
  Trash2, 
  Check, 
  FileText 
} from 'lucide-react';

interface EditPartyTransactionModalProps {
  party: Party;
  transaction: PartyTransaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EditPartyTransactionModal: React.FC<EditPartyTransactionModalProps> = ({
  party,
  transaction,
  isOpen,
  onClose,
}) => {
  const { updatePartyTransaction } = useApp();

  const [type, setType] = useState<'gave' | 'received'>('gave');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [txnDateTime, setTxnDateTime] = useState('');
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [sendSms, setSendSms] = useState(false);

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setDescription(transaction.description || '');
      setTxnDateTime(
        transaction.ts ? transaction.ts.substring(0, 16) : new Date().toISOString().substring(0, 16)
      );
      setReceiptImage(transaction.receiptImage);
      setSendSms(!!transaction.sendSms);
    }
  }, [transaction]);

  if (!isOpen || !transaction) return null;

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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseNum(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      alert('সঠিক টাকার পরিমাণ দিন!');
      return;
    }

    updatePartyTransaction(party.id, transaction.id, {
      type,
      amount: parsedAmount,
      description: description.trim() || (type === 'gave' ? 'পণ্য বিক্রয় / প্রদান' : 'টাকা গ্রহণ / জমা'),
      ts: new Date(txnDateTime).toISOString(),
      receiptImage,
      sendSms,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-zinc-800 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
              <Edit3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">
                লেনদেন এডিট করুন
              </h3>
              <p className="text-xs text-white/80">{party.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Type Selector (দিলাম/বেচা vs পেলাম) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType('gave')}
              className={`py-2.5 px-3 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                type === 'gave'
                  ? 'bg-rose-50 border-rose-500 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                  : 'border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:bg-slate-50'
              }`}
            >
              <span>৳ দিলাম / বেচা</span>
            </button>

            <button
              type="button"
              onClick={() => setType('received')}
              className={`py-2.5 px-3 rounded-2xl border-2 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                type === 'received'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:bg-slate-50'
              }`}
            >
              <span>৳ পেলাম / জমা</span>
            </button>
          </div>

          {/* Amount Input */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
              টাকার পরিমাণ (৳):
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">
                ৳
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 font-black text-base focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
              বিবরণ (নোট):
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="যেমন: পণ্য বিক্রয়, নগদ জমা, চেক..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              <span>তারিখ ও সময়:</span>
            </label>
            <input
              type="datetime-local"
              value={txnDateTime}
              onChange={(e) => setTxnDateTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Receipt Image upload */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-300">
              রসিদ বা স্লিপের ছবি:
            </label>
            {receiptImage ? (
              <div className="relative inline-block mt-1">
                <img
                  src={receiptImage}
                  alt="Receipt"
                  className="w-24 h-24 object-cover rounded-xl border border-slate-200 dark:border-zinc-700 shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setReceiptImage(undefined)}
                  className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow-sm"
                  title="ছবি মুছুন"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/50 cursor-pointer text-xs font-bold text-slate-600 dark:text-zinc-400">
                <Camera className="w-4 h-4 text-blue-500" />
                <span>নতুন ছবি আপলোড করুন</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 font-bold text-xs hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>সংরক্ষণ করুন</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
