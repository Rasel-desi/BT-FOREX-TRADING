import React, { useState, useEffect } from 'react';
import { X, FileText, Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { formatBengaliPartyDateTime } from '../../utils/numberUtils';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  ts: string;
  completed?: boolean;
}

const STORAGE_KEY = 'bt_ft_notes';

export const BusinessNotesModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      { id: 'note_1', title: 'চা পাতা চালানের তাগাদা', body: 'আকবর টি-এর সাথে আগামী সপ্তাহে নতুন চালান বাবদ কথা বলতে হবে।', ts: new Date().toISOString(), completed: false },
      { id: 'note_2', title: 'ব্যাংক চেক ক্লিয়ারেন্স', body: 'ডাচ বাংলা ব্যাংকের চেক রবিবারের মধ্যে জমা দিতে হবে।', ts: new Date().toISOString(), completed: true },
    ];
  });

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {}
  }, [notes]);

  if (!isOpen) return null;

  const handleToggle = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, completed: !n.completed } : n));
  };

  const handleDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newNote: NoteItem = {
      id: `note_${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      ts: new Date().toISOString(),
      completed: false,
    };

    setNotes(prev => [newNote, ...prev]);
    setTitle('');
    setBody('');
    setShowAdd(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-xs">
      <div 
        className="bg-white dark:bg-zinc-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-amber-50/50 dark:bg-amber-950/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-base">
                ব্যবসার নোট ও টাস্ক
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                জরুরি লেনদেন নোট, তাগাদা ও মেমো ডায়রি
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

        {/* Toolbar */}
        <div className="p-3 border-b border-slate-200 dark:border-zinc-800 flex justify-between items-center bg-slate-50 dark:bg-zinc-800/40">
          <span className="text-xs font-bold text-slate-600 dark:text-zinc-300">
            মোট নোট: {notes.length} টি
          </span>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 py-1.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন নোট লিখুন</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {showAdd && (
            <form onSubmit={handleAdd} className="p-3.5 bg-amber-50/40 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-900/50 space-y-2.5">
              <input
                type="text"
                required
                placeholder="নোটের শিরোনাম *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-slate-800 dark:text-zinc-100 font-bold"
              />
              <textarea
                rows={3}
                placeholder="বিস্তারিত বিবরণ..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full text-xs bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-xl p-3 text-slate-800 dark:text-zinc-100 resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="flex-1 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                >
                  সংরক্ষণ
                </button>
              </div>
            </form>
          )}

          {notes.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              কোনো নোট নেই। উপরের বাটন চেপে নতুন নোট যোগ করুন।
            </div>
          ) : (
            notes.map(n => (
              <div
                key={n.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                  n.completed
                    ? 'bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-800 opacity-60'
                    : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(n.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600"
                  >
                    <CheckCircle2 className={`w-4 h-4 ${n.completed ? 'text-emerald-600 fill-emerald-100' : ''}`} />
                  </button>
                  <div>
                    <h4 className={`font-bold text-sm text-slate-900 dark:text-zinc-100 ${n.completed ? 'line-through text-slate-400' : ''}`}>
                      {n.title}
                    </h4>
                    {n.body && (
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 whitespace-pre-wrap">
                        {n.body}
                      </p>
                    )}
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1.5">
                      <Clock className="w-3 h-3" />
                      {formatBengaliPartyDateTime(n.ts)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(n.id)}
                  className="text-slate-300 hover:text-rose-500 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
