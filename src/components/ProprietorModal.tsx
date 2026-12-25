import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  UserCheck, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  X, 
  Check, 
  Edit3, 
  ShieldCheck, 
  LogOut, 
  MessageCircle,
  Briefcase,
  Key,
  User
} from 'lucide-react';

interface ProprietorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProprietorModal: React.FC<ProprietorModalProps> = ({ isOpen, onClose }) => {
  const { state, currentUser, logout, updateBusinessDetails, updateUserProfile } = useApp();
  const [isEditing, setIsEditing] = useState(false);

  // Business Form fields
  const [accountName, setAccountName] = useState(state.business.accountName);
  const [mobile, setMobile] = useState(state.business.mobile);
  const [email, setEmail] = useState(state.business.email);
  const [website, setWebsite] = useState(state.business.website);
  const [address, setAddress] = useState(state.business.address);

  // Proprietor Form fields
  const [proprietorName, setProprietorName] = useState(state.business.proprietorName);
  const [proprietorDesignation, setProprietorDesignation] = useState(state.business.proprietorDesignation);
  const [proprietorPhone, setProprietorPhone] = useState(state.business.proprietorPhone);
  const [proprietorEmail, setProprietorEmail] = useState(state.business.proprietorEmail);
  const [proprietorAddress, setProprietorAddress] = useState(state.business.proprietorAddress);

  // User Profile fields
  const [userName, setUserName] = useState(currentUser?.name || '');
  const [newPassword, setNewPassword] = useState('');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessDetails({
      accountName: accountName.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      website: website.trim(),
      address: address.trim(),
      proprietorName: proprietorName.trim(),
      proprietorDesignation: proprietorDesignation.trim(),
      proprietorPhone: proprietorPhone.trim(),
      proprietorEmail: proprietorEmail.trim(),
      proprietorAddress: proprietorAddress.trim(),
    });

    if (currentUser && (userName !== currentUser.name || newPassword.trim())) {
      updateUserProfile({
        name: userName.trim(),
        ...(newPassword.trim() ? { password: newPassword.trim() } : {}),
      });
    }

    setIsEditing(false);
  };

  const handleWhatsAppContact = (phoneStr: string) => {
    const clean = phoneStr.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent('আসসালামু আলাইকুম, BT FT ACCOUNTING সম্পর্কে যোগাযোগ করতে চাই।')}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-zinc-800 space-y-4 my-8 max-h-[92vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-base">
                প্রোফাইল ও সত্তাধিকারীর পরিচয়
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                অ্যাকাউন্ট, প্রতিষ্ঠান এবং সত্তাধিকারীর পূর্ণ বিবরণী
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-bold border border-slate-200 dark:border-zinc-700 transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>সম্পাদনা</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xl font-bold p-1"
            >
              &times;
            </button>
          </div>
        </div>

        {isEditing ? (
          /* Edit Form */
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            {/* Section 1: Business Details */}
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>১. একাউন্ট ও প্রতিষ্ঠানের তথ্য</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    একাউন্টের নাম / প্রতিষ্ঠানের নাম *
                  </label>
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    মোবাইল নং *
                  </label>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    ইমেইল *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    ওয়েবসাইট *
                  </label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    ঠিকানা *
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Proprietor Details */}
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>২. অ্যাপসের সত্তাধিকারীর পরিচয় ও যোগাযোগ</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    সত্তাধিকারীর নাম *
                  </label>
                  <input
                    type="text"
                    value={proprietorName}
                    onChange={(e) => setProprietorName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    পদবি (Designation)
                  </label>
                  <input
                    type="text"
                    value={proprietorDesignation}
                    onChange={(e) => setProprietorDesignation(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    সত্তাধিকারীর মোবাইল নম্বর *
                  </label>
                  <input
                    type="text"
                    value={proprietorPhone}
                    onChange={(e) => setProprietorPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    সত্তাধিকারীর ইমেইল
                  </label>
                  <input
                    type="email"
                    value={proprietorEmail}
                    onChange={(e) => setProprietorEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    সত্তাধিকারীর যোগাযোগ ঠিকানা
                  </label>
                  <input
                    type="text"
                    value={proprietorAddress}
                    onChange={(e) => setProprietorAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Current User Login Info */}
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              <h4 className="font-bold text-slate-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>৩. লগইন ইউজার প্রোফাইল</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    ব্যবহারকারীর নাম
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                    নতুন পাসওয়ার্ড পরিবর্তন (ঐচ্ছিক)
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="পাসওয়ার্ড অপরিবর্তিত রাখতে ফাঁকা রাখুন"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl font-medium text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 font-bold"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>সংরক্ষণ করুন</span>
              </button>
            </div>
          </form>
        ) : (
          /* View Details Display */
          <div className="space-y-4 text-xs">
            {/* Account & Business Card */}
            <div className="bg-slate-50 dark:bg-zinc-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                  প্রতিষ্ঠান ও অ্যাকাউন্ট তথ্য
                </span>
                <span className="text-[11px] font-semibold text-slate-400">অফিশিয়াল ডেটা</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center overflow-hidden p-1 shadow-sm shrink-0">
                  {state.business.logo ? (
                    <img
                      src={state.business.logo}
                      alt="Logo"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Building2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <div>
                  <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {state.business.accountName}
                  </h4>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    {state.business.logo ? 'কাস্টম লোগো সংযুক্ত' : 'ডিফল্ট ব্র্যান্ডিং'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-zinc-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>মোবাইল: <strong className="text-slate-900 dark:text-white">{state.business.mobile}</strong></span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>ইমেইল: <strong className="text-slate-900 dark:text-white">{state.business.email}</strong></span>
                </div>

                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>ওয়েব: <a href={`https://${state.business.website}`} target="_blank" rel="noreferrer" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">{state.business.website}</a></span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>ঠিকানা: <strong className="text-slate-900 dark:text-white">{state.business.address}</strong></span>
                </div>
              </div>
            </div>

            {/* Proprietor / Owner Card */}
            <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-200/60 dark:bg-emerald-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  <span>অ্যাপসের সত্তাধিকারীর পরিচয় ও যোগাযোগ</span>
                </span>
                <span className="text-[11px] font-bold text-emerald-600">ভেরিফাইড ওনার</span>
              </div>

              <div>
                <h4 className="text-base font-extrabold text-emerald-950 dark:text-emerald-100 flex items-center gap-1.5">
                  <span>{state.business.proprietorName}</span>
                </h4>
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {state.business.proprietorDesignation}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700 dark:text-zinc-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>যোগাযোগ ফোন: <strong>{state.business.proprietorPhone}</strong></span>
                </div>

                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>ইমেইল: <strong>{state.business.proprietorEmail}</strong></span>
                </div>

                <div className="sm:col-span-2 flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>ঠিকানা: <strong>{state.business.proprietorAddress}</strong></span>
                </div>
              </div>

              <div className="pt-2 border-t border-emerald-200/80 dark:border-emerald-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleWhatsAppContact(state.business.proprietorPhone)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>সরাসরি WhatsApp এ যোগাযোগ</span>
                </button>
              </div>
            </div>

            {/* Current Logged-in User Profile */}
            {currentUser && (
              <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-2xl border border-slate-200/80 dark:border-zinc-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-zinc-700 flex items-center justify-center font-bold text-slate-700 dark:text-zinc-200">
                    {currentUser.name ? currentUser.name[0] : 'U'}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{currentUser.name}</span>
                      <span className="text-[10px] bg-slate-200 dark:bg-zinc-700 px-1.5 py-0.2 rounded font-mono font-semibold">
                        {currentUser.mobile}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                      লগইন সেশন সক্রিয়
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-300 font-bold text-xs transition-all border border-rose-200 dark:border-rose-900"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>লগআউট</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
