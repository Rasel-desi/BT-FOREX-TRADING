import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PhonebookPickerModal } from './PhonebookPickerModal';
import { X, UserPlus, Phone, MapPin, FileText, BookOpen } from 'lucide-react';
import { parseNum } from '../utils/numberUtils';

interface AddPartyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (partyId: string) => void;
}

export const AddPartyModal: React.FC<AddPartyModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { addParty } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [partyType, setPartyType] = useState<'customer' | 'supplier'>('customer');
  const [hasOpeningBalance, setHasOpeningBalance] = useState(false);
  const [balanceType, setBalanceType] = useState<'receivable' | 'payable'>('receivable');
  const [openingAmount, setOpeningAmount] = useState('');
  const [notes, setNotes] = useState('');

  const [isPhonebookOpen, setIsPhonebookOpen] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const amt = parseNum(openingAmount);
    const openingBalance = hasOpeningBalance && amt > 0
      ? { type: balanceType, amount: amt }
      : undefined;

    addParty(
      {
        name: name.trim(),
        phone: phone.trim() || '—',
        address: address.trim() || undefined,
        type: partyType,
        notes: notes.trim() || undefined,
      },
      openingBalance
    );

    // Reset
    setName('');
    setPhone('');
    setAddress('');
    setHasOpeningBalance(false);
    setOpeningAmount('');
    setNotes('');
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-xs">
        <div 
          className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-800/40">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                  নতুন পার্টি যোগ করুন
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  কাস্টমার বা সাপ্লায়ার খতিয়ান ও হিসাব তৈরি করুন
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
            {/* Party Type Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1.5">
                পার্টির ধরন
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPartyType('customer');
                    setBalanceType('receivable');
                  }}
                  className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                    partyType === 'customer'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  কাস্টমার (খরিদ্দার)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPartyType('supplier');
                    setBalanceType('payable');
                  }}
                  className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                    partyType === 'supplier'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  সাপ্লায়ার (মহাজন)
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                পার্টির নাম / দোকানের নাম <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="যেমন: আকবর টি, রফিকুল ইসলাম"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
              />
            </div>

            {/* Phone with Phonebook picker */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400">
                  মোবাইল নম্বর
                </label>
                <button
                  type="button"
                  onClick={() => setIsPhonebookOpen(true)}
                  className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 font-bold hover:underline"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  ফোনবুক থেকে নিন
                </button>
              </div>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3.5 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                />
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                ঠিকানা / এলাকা (ঐচ্ছিক)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="যেমন: চকবাজার, ঢাকা"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3.5 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                />
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>

            {/* Opening Balance */}
            <div className="p-3 bg-slate-50 dark:bg-zinc-800/40 rounded-2xl border border-slate-200 dark:border-zinc-700 space-y-2.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasOpeningBalance}
                  onChange={(e) => setHasOpeningBalance(e.target.checked)}
                  className="w-4 h-4 rounded-sm text-rose-600 focus:ring-rose-500 border-slate-300"
                />
                <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                  পূর্বের কোনো বকেয়া বা পাওনা আছে?
                </span>
              </label>

              {hasOpeningBalance && (
                <div className="space-y-2 pt-1 animate-in fade-in duration-100">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBalanceType('receivable')}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-colors ${
                        balanceType === 'receivable'
                          ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 border-rose-500'
                          : 'border-slate-200 dark:border-zinc-700 text-slate-500'
                      }`}
                    >
                      আমি পাবো (বকেয়া)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBalanceType('payable')}
                      className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-colors ${
                        balanceType === 'payable'
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 border-teal-500'
                          : 'border-slate-200 dark:border-zinc-700 text-slate-500'
                      }`}
                    >
                      আমি দেবো (দেনা)
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      placeholder="টাকার পরিমাণ (৳)"
                      value={openingAmount}
                      onChange={(e) => setOpeningAmount(e.target.value)}
                      className="w-full text-sm bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl pl-7 pr-3 py-2 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                    />
                    <span className="text-sm font-bold text-slate-400 absolute left-2.5 top-2">৳</span>
                  </div>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
                নোট (ঐচ্ছিক)
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="অন্যান্য তথ্য..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3.5 py-2 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30"
                />
                <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm shadow-md transition-all active:scale-[0.99]"
              >
                পার্টি সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Phonebook Picker */}
      <PhonebookPickerModal
        isOpen={isPhonebookOpen}
        onClose={() => setIsPhonebookOpen(false)}
        onSelectContact={(contact) => {
          setPhone(contact.phone);
          if (!name.trim()) setName(contact.name);
          setIsPhonebookOpen(false);
        }}
      />
    </>
  );
};
