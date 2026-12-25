import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  TransferRecord, 
  TransferType, 
  BankCountry, 
  MfsProvider, 
  MfsAccountType 
} from '../types';
import { BANGLADESH_BANKS, INDIA_BANKS } from '../data/currencies';
import { 
  Building2, 
  Smartphone, 
  Banknote, 
  X, 
  Check, 
  AlertCircle,
  Hash,
  User,
  Phone,
  Contact,
  Upload,
  Image,
  Trash2,
  Globe2
} from 'lucide-react';
import { parseNum } from '../utils/numberUtils';
import { PhonebookPickerModal } from './PhonebookPickerModal';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Partial<TransferRecord> | null;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { addTransfer, updateTransfer } = useApp();

  const [type, setType] = useState<TransferType>('bank');
  
  // Bank fields
  const [bankCountry, setBankCountry] = useState<BankCountry>('BD');
  const [bank, setBank] = useState('');
  const [bankAcctName, setBankAcctName] = useState('');
  const [bankAcctNumber, setBankAcctNumber] = useState('');
  const [branch, setBranch] = useState('');
  const [routing, setRouting] = useState('');
  
  // Mobile Banking fields
  const [svc, setSvc] = useState<MfsProvider>('বিকাশ');
  const [mfsType, setMfsType] = useState<MfsAccountType>('personal');
  const [mob, setMob] = useState('');
  
  // Amounts & Txn
  const [txn, setTxn] = useState('');
  const [amt, setAmt] = useState('');
  const [foreignAmt, setForeignAmt] = useState('');
  const [foreignCurr, setForeignCurr] = useState('');
  const [rateApplied, setRateApplied] = useState('');

  // Sender & Recipient fields
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  
  // Receipt Image
  const [receiptImage, setReceiptImage] = useState<string>('');

  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  // Phonebook picker target
  const [phonebookTarget, setPhonebookTarget] = useState<'mobile' | 'sender' | 'recipient' | null>(null);

  const handleContactPicked = (contact: { name: string; phone: string; svc?: MfsProvider }) => {
    if (phonebookTarget === 'mobile') {
      setMob(contact.phone);
      if (contact.svc) setSvc(contact.svc);
      if (!recipientName.trim() && contact.name) {
        setRecipientName(contact.name);
      }
    } else if (phonebookTarget === 'sender') {
      setSenderPhone(contact.phone);
      if (!senderName.trim() && contact.name) {
        setSenderName(contact.name);
      }
    } else if (phonebookTarget === 'recipient') {
      setRecipientPhone(contact.phone);
      if (!recipientName.trim() && contact.name) {
        setRecipientName(contact.name);
      }
    }
    setPhonebookTarget(null);
  };

  useEffect(() => {
    if (initialData) {
      setType(initialData.type || 'bank');
      setBankCountry(initialData.bankCountry || 'BD');
      setBank(initialData.bank || '');
      setBankAcctName(initialData.bankAcctName || initialData.acct || '');
      setBankAcctNumber(initialData.bankAcctNumber || '');
      setBranch(initialData.branch || '');
      setRouting(initialData.routing || '');
      setSvc(initialData.svc || 'বিকাশ');
      setMfsType(initialData.mfsType || 'personal');
      setMob(initialData.mob || '');
      setTxn(initialData.txn || '');
      setAmt(initialData.amt ? initialData.amt.toString() : '');
      setForeignAmt(initialData.foreignAmt ? initialData.foreignAmt.toString() : '');
      setForeignCurr(initialData.foreignCurr || '');
      setRateApplied(initialData.rateApplied ? initialData.rateApplied.toString() : '');
      setSenderName(initialData.senderName || '');
      setSenderPhone(initialData.senderPhone || '');
      setRecipientName(initialData.recipientName || initialData.customerName || '');
      setRecipientPhone(initialData.recipientPhone || initialData.customerPhone || '');
      setReceiptImage(initialData.receiptImage || '');
      setNote(initialData.note || '');
    } else {
      // Default new form
      setType('bank');
      setBankCountry('BD');
      setBank('');
      setBankAcctName('');
      setBankAcctNumber('');
      setBranch('');
      setRouting('');
      setSvc('বিকাশ');
      setMfsType('personal');
      setMob('');
      setTxn(`TXN${Math.floor(100000 + Math.random() * 900000)}`);
      setAmt('');
      setForeignAmt('');
      setForeignCurr('');
      setRateApplied('');
      setSenderName('');
      setSenderPhone('');
      setRecipientName('');
      setRecipientPhone('');
      setReceiptImage('');
      setNote('');
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Handle receipt image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG ইত্যাদি) আপলোড করুন।');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('ছবির সাইজ সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setReceiptImage(result);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setReceiptImage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseNum(amt);

    if (isNaN(parsedAmt) || parsedAmt <= 0) {
      setError('সঠিক অ্যামাউন্ট (টাকা) প্রদান করুন');
      return;
    }
    if (!txn.trim()) {
      setError('ট্রানজ্যাকশন আইডি / রেফারেন্স নম্বর প্রয়োজন');
      return;
    }

    if (type === 'bank') {
      if (!bank.trim()) {
        setError('ব্যাংকের নাম সিলেক্ট করুন');
        return;
      }
      if (!bankAcctName.trim()) {
        setError('ব্যাংক একাউন্ট নাম প্রদান করুন');
        return;
      }
      if (!bankAcctNumber.trim()) {
        setError('ব্যাংক একাউন্ট নাম্বার প্রদান করুন');
        return;
      }
    }

    if (type === 'mobile' && !mob.trim()) {
      setError('মোবাইল ব্যাংকিং নম্বর প্রদান করুন');
      return;
    }

    const payload = {
      type,
      txn: txn.trim(),
      amt: parsedAmt,
      bankCountry: type === 'bank' ? bankCountry : undefined,
      bank: type === 'bank' ? bank.trim() : undefined,
      bankAcctName: type === 'bank' ? bankAcctName.trim() : undefined,
      bankAcctNumber: type === 'bank' ? bankAcctNumber.trim() : undefined,
      acct: type === 'bank' ? `${bankAcctName.trim()} (${bankAcctNumber.trim()})` : undefined,
      branch: type === 'bank' ? (branch.trim() || 'প্রধান শাখা') : undefined,
      routing: type === 'bank' && routing ? routing.trim() : undefined,
      svc: type === 'mobile' ? svc : undefined,
      mfsType: type === 'mobile' ? mfsType : undefined,
      mob: type === 'mobile' ? mob.trim() : undefined,
      foreignAmt: foreignAmt ? parseNum(foreignAmt) : undefined,
      foreignCurr: foreignCurr.trim() || undefined,
      rateApplied: rateApplied ? parseNum(rateApplied) : undefined,
      senderName: senderName.trim() || undefined,
      senderPhone: senderPhone.trim() || undefined,
      recipientName: recipientName.trim() || undefined,
      recipientPhone: recipientPhone.trim() || undefined,
      customerName: recipientName.trim() || undefined,
      customerPhone: recipientPhone.trim() || undefined,
      receiptImage: receiptImage || undefined,
      note: note.trim() || undefined,
    };

    if (initialData?.id) {
      updateTransfer(initialData.id, payload);
    } else {
      addTransfer(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4 my-8 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
          <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-base flex items-center gap-2">
            <Banknote className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{initialData?.id ? 'ট্রান্সফার তথ্য সম্পাদন' : 'নতুন ফান্ড ট্রান্সফার ও রসিদ সংরক্ষণ'}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold p-1"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Transfer Method Selector */}
          <div>
            <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1.5">
              ট্রান্সফার মাধ্যম নির্বাচন করুন *
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setType('bank')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold transition-all border ${
                  type === 'bank'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>ব্যাংক ট্রান্সফার</span>
              </button>

              <button
                type="button"
                onClick={() => setType('mobile')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold transition-all border ${
                  type === 'mobile'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>মোবাইল ব্যাংকিং</span>
              </button>

              <button
                type="button"
                onClick={() => setType('cash')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-bold transition-all border ${
                  type === 'cash'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'bg-slate-50 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>নগদ হ্যান্ডওভার</span>
              </button>
            </div>
          </div>

          {/* Bank Option with BD and IN list */}
          {type === 'bank' && (
            <div className="p-4 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              {/* Country Selection for Bank */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-zinc-700">
                <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 text-xs">
                  <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>ব্যাংকের দেশ নির্বাচন করুন:</span>
                </span>
                
                <div className="flex gap-1.5 bg-white dark:bg-zinc-800 p-1 rounded-xl border border-slate-200 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => {
                      setBankCountry('BD');
                      setBank('');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1 ${
                      bankCountry === 'BD'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>🇧🇩 বাংলাদেশ</span>
                    <span className="text-[10px] opacity-80">({BANGLADESH_BANKS.length}টি)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBankCountry('IN');
                      setBank('');
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1 ${
                      bankCountry === 'IN'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>🇮🇳 ভারত (India)</span>
                    <span className="text-[10px] opacity-80">({INDIA_BANKS.length}টি)</span>
                  </button>
                </div>
              </div>

              {/* Popular Quick Bank Chips */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 block mb-1.5">
                  জনপ্রিয় ব্যাংকসমূহ (১-ক্লিক বাছাই):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(bankCountry === 'BD'
                    ? [
                        'সোনালী ব্যাংক পিএলসি (Sonali Bank PLC)',
                        'ইসলামী ব্যাংক বাংলাদেশ পিএলসি (Islami Bank Bangladesh - IBBL)',
                        'ব্র্যাক ব্যাংক পিএলসি (BRAC Bank PLC)',
                        'ডাচ-বাংলা ব্যাংক লিমিটেড (Dutch-Bangla Bank - DBBL)',
                        'দি সিটি ব্যাংক পিএলসি (City Bank PLC)',
                        'ইস্টার্ন ব্যাংক পিএলসি (Eastern Bank - EBL)',
                        'পূবালী ব্যাংক লিমিটেড (Pubali Bank Ltd)',
                        'জনতা ব্যাংক পিএলসি (Janata Bank PLC)',
                        'অগ্রণী ব্যাংক পিএলসি (Agrani Bank PLC)',
                        'ইউনাইটেড কমার্শিয়াল ব্যাংক পিএলসি (UCB)',
                        'প্রাইম ব্যাংক পিএলসি (Prime Bank PLC)',
                        'আল-আরাফাহ ইসলামী ব্যাংক পিএলসি (Al-Arafah Islami Bank)',
                        'ট্রাস্ট ব্যাংক লিমিটেড (Trust Bank Ltd)',
                      ]
                    : [
                        'স্টেট ব্যাংক অব ইন্ডিয়া (State Bank of India - SBI)',
                        'এইচডিএফসি ব্যাংক (HDFC Bank)',
                        'আইসিআইসিআই ব্যাংক (ICICI Bank)',
                        'পাঞ্জাব ন্যাশনাল ব্যাংক (Punjab National Bank - PNB)',
                        'ব্যাংক অব বরোদা (Bank of Baroda - BOB)',
                        'অ্যাক্সিস ব্যাংক (Axis Bank)',
                        'কানারা ব্যাংক (Canara Bank)',
                        'ইউনিয়ন ব্যাংক অব ইন্ডিয়া (Union Bank of India)',
                        'কোটাক মাহিন্দ্রা ব্যাংক (Kotak Mahindra Bank)',
                        'বন্ধন ব্যাংক (Bandhan Bank)',
                      ]
                  ).map((bName) => (
                    <button
                      key={bName}
                      type="button"
                      onClick={() => setBank(bName)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                        bank === bName
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-emerald-400'
                      }`}
                    >
                      {bName.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Bank Selection Dropdown (Lists ALL Banks) */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  ব্যাংকের পূর্ণ তালিকা ({bankCountry === 'BD' ? `বাংলাদেশের সকল ${BANGLADESH_BANKS.length}টি ব্যাংক` : `ভারতের সকল ${INDIA_BANKS.length}টি প্রধান ব্যাংক`}) *
                </label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white dark:bg-zinc-800 border-2 border-emerald-500/50 dark:border-emerald-600/50 rounded-xl text-slate-800 dark:text-zinc-100 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm cursor-pointer"
                  required
                >
                  <option value="">
                    -- অনুগ্রহ করে ব্যাংক নির্বাচন করুন (মোট {bankCountry === 'BD' ? BANGLADESH_BANKS.length : INDIA_BANKS.length}টি ব্যাংক) --
                  </option>
                  {(bankCountry === 'BD' ? BANGLADESH_BANKS : INDIA_BANKS).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Bank Name Input (if user wants to write custom or selected other) */}
              {(bank.includes('অন্যান্য') || !bank) && (
                <div className="pt-1">
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1 text-[11px]">
                    অথবা ব্যাংকের নাম সরাসরি লিখুন (যদি তালিকায় না থাকে):
                  </label>
                  <input
                    type="text"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    placeholder="যেমন: গ্রামীণ ব্যাংক বা অন্য কোনো শাখা ব্যাংক"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* 2 Separate Distinct Fields for Bank Account Name and Bank Account Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    ব্যাংক একাউন্ট নাম (Account Name) *
                  </label>
                  <input
                    type="text"
                    value={bankAcctName}
                    onChange={(e) => setBankAcctName(e.target.value)}
                    placeholder="হিসাবধারীর পূর্ণ নাম"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    ব্যাংক একাউন্ট নাম্বার (Account Number) *
                  </label>
                  <input
                    type="text"
                    value={bankAcctNumber}
                    onChange={(e) => setBankAcctNumber(e.target.value)}
                    placeholder="হিসাব নম্বর (যেমন: 2050123456789)"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    শাখার নাম (Branch)
                  </label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="যেমন: মতিঝিল শাখা / কলকাতা মেইন"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    রাউটিং নম্বর / IFSC Code
                  </label>
                  <input
                    type="text"
                    value={routing}
                    onChange={(e) => setRouting(e.target.value)}
                    placeholder="যেমন: 125272648 বা SBIN0001234"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Mobile Banking Options */}
          {type === 'mobile' && (
            <div className="p-4 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              <div>
                <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1.5">
                  সার্ভিস নির্বাচন করুন
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(['বিকাশ', 'নগদ', 'রকেট', 'উপায়', 'সেলফিন'] as MfsProvider[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSvc(s)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                        svc === s
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700 dark:text-zinc-300">
                      মোবাইল ব্যাংকিং নম্বর *
                    </label>
                    <button
                      type="button"
                      onClick={() => setPhonebookTarget('mobile')}
                      className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] hover:bg-emerald-200 dark:hover:bg-emerald-900 border border-emerald-300 dark:border-emerald-800 transition-colors shadow-sm"
                      title="ফোনের ফোনবুক বা সংরক্ষিত পরিচিতি থেকে নম্বর নির্বাচন করুন"
                    >
                      <Contact className="w-3.5 h-3.5 text-emerald-600" />
                      <span>ফোনবুক থেকে নিন</span>
                    </button>
                  </div>
                  <input
                    type="tel"
                    value={mob}
                    onChange={(e) => setMob(e.target.value)}
                    placeholder="যেমন: 01712-345678"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 dark:text-zinc-400 mb-1">
                    অ্যাকাউন্টের ধরন
                  </label>
                  <div className="flex bg-white dark:bg-zinc-800 p-0.5 rounded-xl border border-slate-200 dark:border-zinc-700">
                    {(['personal', 'agent', 'merchant'] as MfsAccountType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setMfsType(t)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          mfsType === t
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-600 dark:text-zinc-400'
                        }`}
                      >
                        {t === 'personal' ? 'ব্যক্তিগত' : t === 'agent' ? 'এজেন্ট' : 'মার্চেন্ট'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Amount & Txn ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                অ্যামাউন্ট (টাকা / BDT) *
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={amt}
                onChange={(e) => setAmt(e.target.value)}
                placeholder="যেমন: 50000"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-zinc-100 font-black text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                ট্রানজ্যাকশন আইডি / মেমো নং *
              </label>
              <input
                type="text"
                value={txn}
                onChange={(e) => setTxn(e.target.value)}
                placeholder="যেমন: TXN123456"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          {/* Foreign Currency Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                বৈদেশিক মুদ্রা (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={foreignCurr}
                onChange={(e) => setForeignCurr(e.target.value.toUpperCase())}
                placeholder="যেমন: INR, USD"
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                বৈদেশিক পরিমাণ
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={foreignAmt}
                onChange={(e) => setForeignAmt(e.target.value)}
                placeholder="যেমন: 45000"
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                প্রয়োগকৃত রেট
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={rateApplied}
                onChange={(e) => setRateApplied(e.target.value)}
                placeholder="যেমন: 79.20"
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Sender & Customer Mobile Number Fields (Separate Distinct Fields) */}
          <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
            <h4 className="font-bold text-slate-700 dark:text-zinc-300 text-xs">
              প্রেরক ও গ্রাহকের মোবাইল নম্বর ও নাম
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                  প্রেরকের নাম (Sender Name)
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="যেমন: মো: আরিফুল ইসলাম"
                  className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400">
                    প্রেরকের মোবাইল নম্বর (Sender Mobile)
                  </label>
                  <button
                    type="button"
                    onClick={() => setPhonebookTarget('sender')}
                    className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <Contact className="w-3 h-3" />
                    <span>ফোনবুক</span>
                  </button>
                </div>
                <input
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="যেমন: 01712-345678"
                  className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                  গ্রাহক / প্রাপকের নাম (Customer / Recipient)
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="যেমন: রফিক এন্টারপ্রাইজ"
                  className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400">
                    গ্রাহকের মোবাইল নম্বর (Customer Mobile)
                  </label>
                  <button
                    type="button"
                    onClick={() => setPhonebookTarget('recipient')}
                    className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-0.5"
                  >
                    <Contact className="w-3 h-3" />
                    <span>ফোনবুক</span>
                  </button>
                </div>
                <input
                  type="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="যেমন: 01812-345678"
                  className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Receipt Upload Option (রিসিট আপলোড অপশান) */}
          <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-2">
            <label className="block font-bold text-slate-700 dark:text-zinc-300">
              রসিদ / স্লিপ ছবি আপলোড (Receipt Upload)
            </label>

            {receiptImage ? (
              <div className="relative rounded-2xl overflow-hidden border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900 p-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={receiptImage}
                    alt="Uploaded receipt"
                    className="w-16 h-16 object-cover rounded-xl border border-slate-200 dark:border-zinc-700 shadow-sm"
                  />
                  <div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 text-xs block">
                      রসিদের ছবি সংযুক্ত হয়েছে
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ভাউচার ও খতিয়ানে ছবিটি দৃশ্যমান হবে
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 hover:bg-rose-100 transition-colors"
                  title="ছবি মুছে ফেলুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-emerald-500 rounded-2xl cursor-pointer bg-white dark:bg-zinc-800 transition-colors group">
                <Upload className="w-6 h-6 text-slate-400 group-hover:text-emerald-500 mb-1" />
                <span className="font-bold text-slate-700 dark:text-zinc-300 text-xs">
                  রসিদ বা ব্যাংকের স্লিপ ছবি আপলোড করুন
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">
                  JPG, PNG বা WEBP (সর্বোচ্চ ৫ MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
              মন্তব্য / নোট
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="যেমন: জরুরি রেমিট্যান্স, নগদ পরিশোধিত..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 font-bold"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{initialData?.id ? 'আপডেট করুন' : 'ট্রান্সফার সেভ করুন'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Phonebook Picker Modal */}
      <PhonebookPickerModal
        isOpen={phonebookTarget !== null}
        onClose={() => setPhonebookTarget(null)}
        title={
          phonebookTarget === 'mobile'
            ? 'মোবাইল ব্যাংকিং নম্বর নির্বাচন'
            : phonebookTarget === 'sender'
            ? 'প্রেরকের মোবাইল নম্বর নির্বাচন'
            : 'গ্রাহকের মোবাইল নম্বর নির্বাচন'
        }
        onSelectContact={handleContactPicked}
      />
    </div>
  );
};
