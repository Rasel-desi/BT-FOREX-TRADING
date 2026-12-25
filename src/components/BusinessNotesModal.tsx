import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, 
  FileText, 
  Plus, 
  Trash2, 
  Pin, 
  Search, 
  Calendar, 
  Copy, 
  Check,
  Tag
} from 'lucide-react';

export interface BusinessNote {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  isPinned: boolean;
}

const DEFAULT_NOTES: BusinessNote[] = [
  {
    id: 'note-1',
    title: 'আকবর টি সাপ্লাই পেমেন্ট শর্ত',
    content: 'প্রতি মাসের ১০ তারিখের মধ্যে পূর্বের মাসের সমস্ত চালানের বিল পরিশোধ করা হবে। ৫% নগদ কমিশন প্রযোজ্য।',
    category: 'পেমেন্ট শর্ত',
    date: '২০২৬-১১-০১',
    isPinned: true,
  },
  {
    id: 'note-2',
    title: 'ব্যাংক চেক ক্লিয়ারিং অনুস্মারক',
    content: 'ডাচ বাংলা ব্যাংকের চেক নং ৮৯৩২৩ ক্লিয়ারিং-এ জমা দেওয়া আছে। আগামী রবিবারে ব্যালেন্স চেক করতে হবে।',
    category: 'জরুরি অনুস্মারক',
    date: '২০২৬-১১-০২',
    isPinned: true,
  },
  {
    id: 'note-3',
    title: 'ভারত মানি ট্রান্সফার পার্টনার যোগাযোগ',
    content: 'এসবিআই কলকাতা ব্রাঞ্চের মাধ্যমে ফান্ড ড্রাফট পাঠানোর বিষয়ে কথা হয়েছে। এক্সচেঞ্জ রেট কনফার্মেশন প্রয়োজন।',
    category: 'ট্রান্সফার নোট',
    date: '২০২৬-১০-২৯',
    isPinned: false,
  },
];

interface BusinessNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BusinessNotesModal: React.FC<BusinessNotesModalProps> = ({ isOpen, onClose }) => {
  const [notes, setNotes] = useState<BusinessNote[]>(() => {
    try {
      const saved = localStorage.getItem('bt_ft_business_notes');
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('সাধারণ নোট');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('bt_ft_business_notes', JSON.stringify(notes));
    } catch (e) {
      console.error(e);
    }
  }, [notes]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newNote: BusinessNote = {
      id: `note-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      category: category.trim(),
      date: new Date().toISOString().split('T')[0],
      isPinned,
    };

    setNotes(prev => [newNote, ...prev]);
    setTitle('');
    setContent('');
    setCategory('সাধারণ নোট');
    setIsPinned(false);
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('আপনি কি এই নোটটি মুছে ফেলতে চান?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const togglePin = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  const handleCopy = (note: BusinessNote) => {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    setCopiedId(note.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredNotes = notes
    .filter(n => 
      n.title.toLowerCase().includes(search.toLowerCase().trim()) ||
      n.content.toLowerCase().includes(search.toLowerCase().trim()) ||
      n.category.toLowerCase().includes(search.toLowerCase().trim())
    )
    .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">ব্যবসার জরুরি নোট</h3>
              <p className="text-xs text-amber-100/90">পেমেন্ট শর্ত, লেনদেনের চুক্তি ও স্মরণিকা</p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {/* Action Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="নোট খুঁজুন..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border-none text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{isAdding ? 'বন্ধ করুন' : 'নতুন নোট'}</span>
            </button>
          </div>

          {/* New Note Form */}
          {isAdding && (
            <form onSubmit={handleSave} className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 space-y-3 animate-in fade-in">
              <h4 className="font-extrabold text-xs sm:text-sm text-amber-950 dark:text-amber-200">
                নতুন ব্যবসায়িক নোট তৈরি করুন
              </h4>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  নোটের শিরোনাম *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="যেমন: পার্টির সাথে বিশেষ চুক্তি"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  ক্যাটাগরি
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="যেমন: পেমেন্ট চুক্তি / স্মরণিকা"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  বিস্তারিত বিবরণ *
                </label>
                <textarea
                  required
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="নোটের বিস্তারিত লিখুন..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs sm:text-sm font-normal"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>উপরে পিন করে রাখুন</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                  >
                    সেভ করুন
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Notes List */}
          <div className="space-y-2.5">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-slate-400 dark:text-zinc-500 text-xs sm:text-sm font-medium">
                কোনো নোট সংরক্ষিত নেই
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div 
                  key={note.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    note.isPinned 
                      ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60' 
                      : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {note.isPinned && (
                        <Pin className="w-3.5 h-3.5 text-amber-600 fill-amber-600 shrink-0" />
                      )}
                      <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-zinc-100">
                        {note.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400">
                      {note.category}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-300 mt-2 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-zinc-800/60 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{note.date}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(note)}
                        className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-500 dark:text-zinc-400"
                        title="কপি করুন"
                      >
                        {copiedId === note.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePin(note.id)}
                        className={`p-1 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800 ${
                          note.isPinned ? 'text-amber-600' : 'text-slate-400'
                        }`}
                        title={note.isPinned ? 'আনপিন করুন' : 'পিন করুন'}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        className="p-1 rounded-md hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
