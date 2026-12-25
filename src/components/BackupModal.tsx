import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Database, 
  Download, 
  Upload, 
  X, 
  Check, 
  AlertCircle, 
  FileJson,
  RotateCcw
} from 'lucide-react';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ isOpen, onClose }) => {
  const { exportAllData, importAllData, resetAllRatesToBenchmark } = useApp();
  const [importText, setImportText] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleDownload = () => {
    const jsonStr = exportAllData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `currency_app_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus({ type: 'success', message: 'ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে!' });
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) {
      setStatus({ type: 'error', message: 'দয়া করে ব্যাকআপ JSON ডাটা পেস্ট করুন' });
      return;
    }

    const success = importAllData(importText.trim());
    if (success) {
      setStatus({ type: 'success', message: 'ডাটা সফলভাবে রিস্টোর হয়েছে!' });
      setImportText('');
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setStatus({ type: 'error', message: 'ভুল JSON ফরম্যাট! সঠিক ব্যাকআপ ডাটা দিন' });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importAllData(content);
        if (success) {
          setStatus({ type: 'success', message: 'ফাইল থেকে ডাটা সফলভাবে রিস্টোর হয়েছে!' });
          setTimeout(() => {
            onClose();
          }, 1500);
        } else {
          setStatus({ type: 'error', message: 'ফাইলের ডাটা সঠিক নয়' });
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4 my-8">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
          <h3 className="font-bold text-slate-800 dark:text-zinc-100 text-sm flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>ডাটা ব্যাকআপ ও রিস্টোর (Backup & Restore)</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold"
          >
            &times;
          </button>
        </div>

        {status && (
          <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            status.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300'
          }`}>
            {status.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{status.message}</span>
          </div>
        )}

        <div className="space-y-4 text-xs">
          {/* Download backup */}
          <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-xl border border-slate-200/80 dark:border-zinc-700/80 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-zinc-200">
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>ব্যাকআপ ফাইল ডাউনলোড করুন</span>
            </div>
            <p className="text-slate-500 dark:text-zinc-400">
              আপনার সংরক্ষিত সকল রেট, ট্রান্সফার রেকর্ড ও প্রতিষ্ঠানের সেটিংস JSON ফাইলে সেভ করুন।
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <FileJson className="w-4 h-4" />
              <span>ব্যাকআপ ফাইল নামান (.JSON)</span>
            </button>
          </div>

          {/* Import backup */}
          <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-xl border border-slate-200/80 dark:border-zinc-700/80 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-zinc-200">
              <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>ব্যাকআপ থেকে রিস্টোর করুন</span>
            </div>

            <label className="block w-full text-center py-2 px-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-emerald-500 bg-white dark:bg-zinc-800 cursor-pointer font-bold text-emerald-700 dark:text-emerald-400">
              <span>JSON ফাইল আপলোড করুন</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="text-center text-slate-400 font-medium">অথবা টেক্সট পেস্ট করুন</div>

            <form onSubmit={handleImport} className="space-y-2">
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="এখানে ব্যাকআপ JSON কোড পেস্ট করুন..."
                rows={3}
                className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-mono text-[11px] text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all"
              >
                ডাটা রিস্টোর করুন
              </button>
            </form>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 font-semibold text-xs"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
