import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Image as ImageIcon, 
  Upload, 
  Trash2, 
  Check, 
  X, 
  Coins, 
  AlertCircle,
  FileText
} from 'lucide-react';

interface LogoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LogoUploadModal: React.FC<LogoUploadModalProps> = ({ isOpen, onClose }) => {
  const { state, updateLogo, removeLogo } = useApp();
  const [selectedImage, setSelectedImage] = useState<string | null>(state.business.logo || null);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (PNG, JPG, SVG, WebP) নির্বাচন করুন।');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setError('ছবির আকার সর্বোচ্চ ৩ মেগাবাইট (3MB) হতে পারে।');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedImage(result);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (selectedImage) {
      updateLogo(selectedImage);
      setSuccess('লোগো সফলভাবে সংরক্ষিত ও আপডেট হয়েছে!');
      setTimeout(() => {
        setSuccess('');
        onClose();
      }, 1000);
    }
  };

  const handleRemove = () => {
    if (confirm('আপনি কি কাস্টম লোগো মুছে ডিফল্ট লোগোতে ফিরে যেতে চান?')) {
      removeLogo();
      setSelectedImage(null);
      setSuccess('লোগো সফলভাবে মুছে ফেলা হয়েছে!');
      setTimeout(() => {
        setSuccess('');
        onClose();
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-sm">
                প্রতিষ্ঠানের লোগো আপলোড
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                হেডার, মেনু ও ক্যাশ মেমো রসিদে লোগো প্রদর্শিত হবে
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

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Live Preview */}
        <div className="p-4 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3 text-center">
          <span className="text-xs font-bold text-slate-600 dark:text-zinc-400 block">
            লোগো প্রিভিউ (লাইভ দৃশ্য)
          </span>

          <div className="flex items-center justify-center gap-4">
            {/* Square/Rounded preview */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-emerald-400 dark:border-emerald-600 bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden shadow-inner p-1">
                {selectedImage ? (
                  <img
                    src={selectedImage}
                    alt="Logo Preview"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Coins className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <span className="text-[10px] text-slate-400 font-medium">হেডারে রূপ</span>
            </div>

            {/* Circular Preview */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-emerald-400 dark:border-emerald-600 bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden shadow-inner p-1">
                {selectedImage ? (
                  <img
                    src={selectedImage}
                    alt="Logo Preview Circular"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Coins className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <span className="text-[10px] text-slate-400 font-medium">রসিদ / মেমোতে</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-zinc-400">
            {selectedImage ? 'কাস্টম লোগো নির্বাচিত আছে' : 'ডিফল্ট BT FT আইকন সক্রিয়'}
          </div>
        </div>

        {/* File input */}
        <div>
          <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-emerald-500 rounded-2xl cursor-pointer bg-white dark:bg-zinc-800 transition-colors group">
            <Upload className="w-7 h-7 text-slate-400 group-hover:text-emerald-500 mb-1" />
            <span className="font-bold text-slate-800 dark:text-zinc-200 text-xs">
              ডিভাইস থেকে নতুন লোগো নির্বাচন করুন
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5">
              PNG, JPG, SVG বা WebP (স্বচ্ছ ব্যাকগ্রাউন্ড সবচেয়ে ভালো)
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div>
            {state.business.logo && (
              <button
                type="button"
                onClick={handleRemove}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-300 text-xs font-bold transition-all border border-rose-200 dark:border-rose-900"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>লোগো মুছুন</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 text-xs font-bold"
            >
              বাতিল
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!selectedImage || selectedImage === state.business.logo}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md transition-all"
            >
              <Check className="w-4 h-4" />
              <span>লোগো সেভ করুন</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
