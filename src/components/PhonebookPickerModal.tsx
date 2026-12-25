import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PhoneContact, MfsProvider } from '../types';
import { 
  Contact, 
  Smartphone, 
  Search, 
  Plus, 
  User, 
  Phone, 
  Check, 
  X, 
  Trash2, 
  Clock, 
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface PhonebookPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  onSelectContact: (contact: { name: string; phone: string; svc?: MfsProvider }) => void;
}

export const PhonebookPickerModal: React.FC<PhonebookPickerModalProps> = ({
  isOpen,
  onClose,
  title = 'ফোনবুক থেকে নম্বর নির্বাচন করুন',
  onSelectContact,
}) => {
  const { phonebook, addPhoneContact, deletePhoneContact } = useApp();
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newSvc, setNewSvc] = useState<MfsProvider | ''>('');
  const [newNote, setNewNote] = useState('');
  const [nativeNotice, setNativeNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  // Real Native Device Contact Picker (Contact Picker API)
  const handleOpenNativePhonebook = async () => {
    setNativeNotice(null);

    // Check if Contact Picker API is supported
    if ('contacts' in navigator && 'ContactsManager' in window) {
      try {
        const props = ['name', 'tel'];
        const contacts = await (navigator as any).contacts.select(props, { multiple: false });

        if (contacts && contacts.length > 0) {
          const selected = contacts[0];
          const name = selected.name && selected.name[0] ? selected.name[0] : '';
          const phoneRaw = selected.tel && selected.tel[0] ? selected.tel[0] : '';
          const cleanPhone = phoneRaw.replace(/[^0-9+]/g, '');

          if (cleanPhone) {
            // Also auto-add to app phonebook
            addPhoneContact({
              name: name || 'ফোনবুক পরিচিতি',
              phone: cleanPhone,
            });

            onSelectContact({
              name,
              phone: cleanPhone,
            });
            onClose();
            return;
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.warn('Native contact picker error:', err);
          setNativeNotice('ডিভাইসের ফোনবুক খুলতে সমস্যা হয়েছে। নিচের তালিকা থেকে নম্বর বেছে নিন বা নতুন যোগ করুন।');
        }
      }
    } else {
      setNativeNotice('আপনার এই ব্রাউজারে সরাসরি ডিভাইসের ফোনবুক সমর্থন করে না। আপনি নিচের সংরক্ষণকৃত ফোনবুক ব্যবহার করতে পারেন বা নতুন নম্বর যোগ করতে পারেন।');
    }
  };

  const handleAddNewContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.trim()) return;

    addPhoneContact({
      name: newName.trim() || 'পরিচিতি',
      phone: newPhone.trim(),
      svc: newSvc || undefined,
      note: newNote.trim() || undefined,
    });

    onSelectContact({
      name: newName.trim(),
      phone: newPhone.trim(),
      svc: newSvc || undefined,
    });

    setShowAddForm(false);
    setNewName('');
    setNewPhone('');
    setNewSvc('');
    setNewNote('');
    onClose();
  };

  const filteredContacts = (phonebook || []).filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q) ||
      (c.note || '').toLowerCase().includes(q) ||
      (c.svc || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full p-5 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-3.5 my-8 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Contact className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-sm">
                {title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                ডিভাইসের ফোনবুক ও সেভ করা পরিচিতি তালিকা
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold p-1"
          >
            &times;
          </button>
        </div>

        {/* Primary Action Button: Open Device Native Phonebook */}
        <button
          type="button"
          onClick={handleOpenNativePhonebook}
          className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
        >
          <Smartphone className="w-4 h-4" />
          <span>📱 ফোনের ফোনবুক থেকে সরাসরি নম্বর আনুন</span>
        </button>

        {nativeNotice && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-[11px] font-medium flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{nativeNotice}</span>
          </div>
        )}

        {/* Search Bar & Add Contact Toggle */}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম বা মোবাইল নম্বর দিয়ে খুঁজুন..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold transition-all border border-slate-200 dark:border-zinc-700 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddForm ? 'ফর্ম বন্ধ' : 'নতুন সেভ'}</span>
          </button>
        </div>

        {/* Add Contact Form */}
        {showAddForm && (
          <form onSubmit={handleAddNewContact} className="p-3 bg-slate-50 dark:bg-zinc-800/80 rounded-2xl border border-slate-200 dark:border-zinc-700 space-y-2 text-xs animate-in fade-in">
            <div className="font-bold text-slate-800 dark:text-zinc-200 text-xs">
              ফোনবুকে নতুন পরিচিতি সংরক্ষণ করুন
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-0.5">নাম *</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="গ্রাহক বা এজেন্টের নাম"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-0.5">মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="যেমন: 01712-345678"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-0.5">সার্ভিস (ঐচ্ছিক)</label>
                <select
                  value={newSvc}
                  onChange={(e) => setNewSvc(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">নির্বাচন করুন</option>
                  <option value="বিকাশ">বিকাশ</option>
                  <option value="নগদ">নগদ</option>
                  <option value="রকেট">রকেট</option>
                  <option value="উপায়">উপায়</option>
                  <option value="সেলফিন">সেলফিন</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-0.5">নোট (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="যেমন: নিয়মিত এজেন্ট"
                  className="w-full px-2.5 py-1.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1 rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-zinc-700 font-medium text-xs"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm hover:bg-emerald-500"
              >
                সেভ ও নির্বাচন
              </button>
            </div>
          </form>
        )}

        {/* Contacts Directory List */}
        <div className="space-y-1.5 overflow-y-auto max-h-64 pt-1">
          {filteredContacts.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 space-y-1">
              <Phone className="w-6 h-6 mx-auto text-slate-300 dark:text-zinc-600" />
              <p>কোনো সংরক্ষিত পরিচিতি পাওয়া যায়নি।</p>
              <p className="text-[10px]">উপরের বাটন দিয়ে সরাসরি ফোনের ফোনবুক খুলুন বা নতুন যোগ করুন।</p>
            </div>
          ) : (
            filteredContacts.map((contact) => (
              <div
                key={contact.id}
                className="p-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80 hover:border-emerald-400 dark:hover:border-emerald-600 transition-all flex items-center justify-between gap-2"
              >
                <div 
                  onClick={() => {
                    onSelectContact({
                      name: contact.name,
                      phone: contact.phone,
                      svc: contact.svc,
                    });
                    onClose();
                  }}
                  className="flex-1 cursor-pointer min-w-0"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-xs text-slate-900 dark:text-zinc-100 truncate">
                      {contact.name}
                    </span>
                    {contact.svc && (
                      <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                        {contact.svc}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {contact.phone}
                  </div>
                  {contact.note && (
                    <div className="text-[10px] text-slate-400 truncate">
                      {contact.note}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectContact({
                        name: contact.name,
                        phone: contact.phone,
                        svc: contact.svc,
                      });
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm flex items-center gap-1 transition-all"
                  >
                    <Check className="w-3 h-3" />
                    <span>বাছাই</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deletePhoneContact(contact.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                    title="পরিচিতি মুছুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center text-[10px] text-slate-400">
          <span>মোট পরিচিতি: {phonebook?.length || 0}টি</span>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:underline"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
