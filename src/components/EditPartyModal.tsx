import React, { useState, useEffect } from 'react';
import { Party } from '../types';
import { useApp } from '../context/AppContext';
import { X, Edit3, Phone, MapPin, FileText, User } from 'lucide-react';

interface EditPartyModalProps {
  party: Party | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

export const EditPartyModal: React.FC<EditPartyModalProps> = ({
  party,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const { updateParty } = useApp();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [partyType, setPartyType] = useState<'customer' | 'supplier'>('customer');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (party) {
      setName(party.name || '');
      setPhone(party.phone || '');
      setAddress(party.address || '');
      setPartyType(party.type || 'customer');
      setNotes(party.notes || '');
    }
  }, [party]);

  if (!isOpen || !party) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    updateParty(party.id, {
      name: name.trim(),
      phone: phone.trim() || '—',
      address: address.trim() || undefined,
      type: partyType,
      notes: notes.trim() || undefined,
    });

    onUpdated?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50 dark:bg-zinc-800/40">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                পার্টির তথ্য এডিট করুন
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                নাম, মোবাইল নম্বর ও ঠিকানা আপডেট করুন
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 rounded-full"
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
                onClick={() => setPartyType('customer')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                  partyType === 'customer'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50'
                }`}
              >
                কাস্টমার (খরিদ্দার)
              </button>
              <button
                type="button"
                onClick={() => setPartyType('supplier')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                  partyType === 'supplier'
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                    : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50'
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
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
              মোবাইল নম্বর
            </label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
              />
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
              ঠিকানা
            </label>
            <div className="relative">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full text-sm bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
              />
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-zinc-400 mb-1">
              নোট
            </label>
            <div className="relative">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 rounded-xl pl-9 pr-3 py-2 text-slate-800 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
              />
              <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-zinc-700 font-bold text-xs text-slate-600 dark:text-zinc-300"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
            >
              আপডেট সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
