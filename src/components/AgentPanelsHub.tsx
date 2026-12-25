import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { AdminPanel } from './panels/AdminPanel';
import { BdMfsAgentPanel } from './panels/BdMfsAgentPanel';
import { IndianAgentPanel } from './panels/IndianAgentPanel';
import {
  ShieldCheck,
  Smartphone,
  Globe2,
  ArrowLeftRight,
  Lock,
  UserCheck,
} from 'lucide-react';
import { formatCurrency } from '../utils/numberUtils';

export type PanelSection = 'admin' | 'bd_mfs' | 'in_agent';

interface AgentPanelsHubProps {
  initialPanel?: PanelSection;
}

export const AgentPanelsHub: React.FC<AgentPanelsHubProps> = ({ initialPanel }) => {
  const { state, currentUser, agentOrders, switchUserAccount } = useApp();

  const defaultForRole = (): PanelSection => {
    if (initialPanel) return initialPanel;
    if (currentUser?.role === 'bd_mfs_agent') return 'bd_mfs';
    if (currentUser?.role === 'in_agent') return 'in_agent';
    return 'admin';
  };

  const [activePanel, setActivePanel] = useState<PanelSection>(defaultForRole);

  useEffect(() => {
    if (initialPanel) {
      setActivePanel(initialPanel);
    }
  }, [initialPanel]);

  const pendingBdCount = useMemo(
    () => agentOrders.filter((o) => o.panelType === 'bd_mfs' && o.status === 'pending').length,
    [agentOrders]
  );

  const pendingInCount = useMemo(
    () => agentOrders.filter((o) => o.panelType === 'in_agent' && o.status === 'pending').length,
    [agentOrders]
  );

  const isAdmin = currentUser?.role === 'admin' || !currentUser?.role;
  const isBdAgent = currentUser?.role === 'bd_mfs_agent';
  const isInAgent = currentUser?.role === 'in_agent';

  const roleLabel = isAdmin
    ? 'এডমিন'
    : isBdAgent
    ? 'BD মোবাইল ব্যাংকিং এজেন্ট'
    : isInAgent
    ? 'ইন্ডিয়ান এজেন্ট'
    : 'ইউজার';

  const isRestricted =
    (activePanel === 'admin' && !isAdmin) ||
    (activePanel === 'bd_mfs' && isInAgent) ||
    (activePanel === 'in_agent' && isBdAgent);

  const adminAccount = state.users.find((u) => u.role === 'admin');
  const bdAgentAccount = state.users.find((u) => u.role === 'bd_mfs_agent');
  const inAgentAccount = state.users.find((u) => u.role === 'in_agent');

  const handleQuickSwitch = (mobile: string, targetPanel: PanelSection) => {
    switchUserAccount(mobile);
    setActivePanel(targetPanel);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Panel Hub Header & Switcher */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-3.5 sm:p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-zinc-800 text-white flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100 leading-tight">
                অ্যাডমিন ও এজেন্ট প্যানেল কন্ট্রোল
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                বর্তমান লগইন: <span className="font-bold text-slate-700 dark:text-zinc-200">{currentUser?.name}</span> · {roleLabel} · <span className="font-mono">{currentUser?.mobile}</span>
              </p>
            </div>
          </div>

          {/* Account Role Switcher */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 flex items-center gap-1">
              <ArrowLeftRight className="w-3 h-3" />
              অ্যাকাউন্ট সুইচ:
            </span>
            <select
              value={currentUser?.mobile || ''}
              onChange={(e) => {
                const chosen = state.users.find((u) => u.mobile === e.target.value);
                if (chosen) {
                  switchUserAccount(chosen.mobile);
                  if (chosen.role === 'bd_mfs_agent') setActivePanel('bd_mfs');
                  else if (chosen.role === 'in_agent') setActivePanel('in_agent');
                  else setActivePanel('admin');
                }
              }}
              className="text-xs font-bold bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {state.users.map((u) => {
                const rLabel =
                  u.role === 'admin'
                    ? 'এডমিন'
                    : u.role === 'bd_mfs_agent'
                    ? 'BD MFS এজেন্ট'
                    : u.role === 'in_agent'
                    ? 'ইন্ডিয়ান এজেন্ট'
                    : 'ইউজার';
                return (
                  <option key={u.mobile} value={u.mobile}>
                    {u.name} ({rLabel})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* 3-Panel Segmented Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setActivePanel('admin')}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
              activePanel === 'admin'
                ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-slate-900 dark:border-zinc-100 shadow-sm'
                : 'bg-slate-50 dark:bg-zinc-800/60 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  activePanel === 'admin'
                    ? 'text-emerald-400 dark:text-emerald-700'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">এডমিন প্যানেল</div>
                <div
                  className={`text-[10px] truncate ${
                    activePanel === 'admin'
                      ? 'text-slate-300 dark:text-zinc-600'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  এজেন্ট, ওয়ালেট ও অর্ডার কন্ট্রোল
                </div>
              </div>
            </div>
            {(pendingBdCount + pendingInCount) > 0 && (
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md tabular-nums ${
                  activePanel === 'admin'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                }`}
              >
                {formatCurrency(pendingBdCount + pendingInCount, state.numeralLang, 0)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActivePanel('bd_mfs')}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
              activePanel === 'bd_mfs'
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-slate-50 dark:bg-zinc-800/60 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-emerald-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Smartphone
                className={`w-4 h-4 shrink-0 ${
                  activePanel === 'bd_mfs' ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">বাংলাদেশী MFS এজেন্ট</div>
                <div
                  className={`text-[10px] truncate ${
                    activePanel === 'bd_mfs' ? 'text-emerald-100' : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  বিকাশ · নগদ · রকেট · উপায় · সেলফিন
                </div>
              </div>
            </div>
            {pendingBdCount > 0 && (
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md tabular-nums ${
                  activePanel === 'bd_mfs'
                    ? 'bg-emerald-900 text-emerald-100'
                    : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {formatCurrency(pendingBdCount, state.numeralLang, 0)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActivePanel('in_agent')}
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
              activePanel === 'in_agent'
                ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                : 'bg-slate-50 dark:bg-zinc-800/60 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-indigo-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Globe2
                className={`w-4 h-4 shrink-0 ${
                  activePanel === 'in_agent' ? 'text-indigo-200' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-extrabold truncate">ইন্ডিয়ান এজেন্ট প্যানেল</div>
                <div
                  className={`text-[10px] truncate ${
                    activePanel === 'in_agent' ? 'text-indigo-100' : 'text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  ভারতীয় ব্যাংক · UPI · IMPS · INR
                </div>
              </div>
            </div>
            {pendingInCount > 0 && (
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md tabular-nums ${
                  activePanel === 'in_agent'
                    ? 'bg-indigo-900 text-indigo-100'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                }`}
              >
                {formatCurrency(pendingInCount, state.numeralLang, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Role Access Guard or Active Panel */}
      {isRestricted ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-8 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-zinc-100">
            এই প্যানেলে প্রবেশের অনুমতি সীমিত
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            আপনি বর্তমানে <strong className="text-slate-700 dark:text-zinc-200">{roleLabel}</strong> হিসেবে লগইন আছেন। এই প্যানেলটি দেখতে উপরের অ্যাকাউন্ট সুইচার থেকে সংশ্লিষ্ট অ্যাকাউন্ট নির্বাচন করুন।
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {activePanel === 'admin' && adminAccount && (
              <button
                type="button"
                onClick={() => handleQuickSwitch(adminAccount.mobile, 'admin')}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:opacity-90 transition-opacity"
              >
                এডমিন অ্যাকাউন্টে সুইচ করুন
              </button>
            )}
            {activePanel === 'bd_mfs' && bdAgentAccount && (
              <button
                type="button"
                onClick={() => handleQuickSwitch(bdAgentAccount.mobile, 'bd_mfs')}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors"
              >
                BD MFS এজেন্টে সুইচ করুন
              </button>
            )}
            {activePanel === 'in_agent' && inAgentAccount && (
              <button
                type="button"
                onClick={() => handleQuickSwitch(inAgentAccount.mobile, 'in_agent')}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 transition-colors"
              >
                ইন্ডিয়ান এজেন্টে সুইচ করুন
              </button>
            )}
            <button
              type="button"
              onClick={() => setActivePanel(isBdAgent ? 'bd_mfs' : isInAgent ? 'in_agent' : 'admin')}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors"
            >
              নিজের প্যানেলে ফিরে যান
            </button>
          </div>
        </div>
      ) : (
        <>
          {activePanel === 'admin' && <AdminPanel />}
          {activePanel === 'bd_mfs' && <BdMfsAgentPanel />}
          {activePanel === 'in_agent' && <IndianAgentPanel />}
        </>
      )}
    </div>
  );
};
