import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { 
  Currency, 
  RatesMap, 
  StampsMap, 
  TransferRecord, 
  AppState, 
  UserProfile, 
  BusinessDetails,
  PhoneContact,
  Party,
  PartyTransaction,
  AgentOrder,
  AgentOrderStatus
} from '../types';
import { DEFAULT_CURRENCIES, BENCHMARK_RATES } from '../data/currencies';
import { safeNum } from '../utils/numberUtils';

interface AppContextType {
  state: AppState;
  allCurrencies: Currency[];
  currentMode: 'sell' | 'buy';
  currentUser: UserProfile | null;
  setMode: (mode: 'sell' | 'buy') => void;
  setFromCurrency: (curr: string) => void;
  setToCurrency: (curr: string) => void;
  setRcCurrency: (curr: string) => void;
  swapCurrencies: () => void;
  updateRate: (curr: string, buy: number, sell: number) => void;
  resetAllRatesToBenchmark: () => void;
  setAccountDetails: (account: string, phone?: string, address?: string) => void;
  updateBusinessDetails: (details: Partial<BusinessDetails>) => void;
  updateLogo: (logoDataUrl: string) => void;
  removeLogo: () => void;
  toggleNumeralLang: () => void;
  toggleTheme: () => void;
  setThemeManual: (theme: 'light' | 'dark') => void;
  
  // Auth & Agent Management
  login: (mobile: string, password: string) => { success: boolean; error?: string };
  register: (user: UserProfile) => { success: boolean; error?: string };
  logout: () => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  switchUserAccount: (mobile: string) => void;
  addAgentUser: (user: UserProfile) => { success: boolean; error?: string };
  updateAgentUser: (mobile: string, updates: Partial<UserProfile>) => void;
  deleteAgentUser: (mobile: string) => void;
  adjustAgentWallet: (mobile: string, currency: 'BDT' | 'INR', delta: number) => void;

  // Agent Panel Orders (BD MFS & Indian Agent)
  agentOrders: AgentOrder[];
  addAgentOrder: (order: Omit<AgentOrder, 'id' | 'ts'>) => void;
  updateAgentOrder: (id: string, updates: Partial<AgentOrder>) => void;
  deleteAgentOrder: (id: string) => void;

  // Phonebook / Contacts
  phonebook: PhoneContact[];
  addPhoneContact: (contact: Omit<PhoneContact, 'id'>) => void;
  deletePhoneContact: (id: string) => void;

  // Party Ledger (পার্টি ও খতিয়ান)
  parties: Party[];
  addParty: (
    party: { name: string; phone: string; address?: string; type: 'customer' | 'supplier'; notes?: string },
    openingBalance?: { type: 'receivable' | 'payable'; amount: number }
  ) => void;
  updateParty: (id: string, party: Partial<Party>) => void;
  deleteParty: (id: string) => void;
  addPartyTransaction: (data: {
    partyId: string;
    type: 'gave' | 'received';
    amount: number;
    description?: string;
    ts?: string;
    receiptImage?: string;
    sendSms?: boolean;
  }) => void;
  updatePartyTransaction: (
    partyId: string,
    transactionId: string,
    data: {
      type?: 'gave' | 'received';
      amount?: number;
      description?: string;
      ts?: string;
      receiptImage?: string;
      sendSms?: boolean;
    }
  ) => void;
  deletePartyTransaction: (partyId: string, transactionId: string) => void;

  // Transfers
  addTransfer: (record: Omit<TransferRecord, 'id' | 'ts'>) => void;
  updateTransfer: (id: string, record: Partial<TransferRecord>) => void;
  deleteTransfer: (id: string) => void;
  
  // Currencies & Data
  addCustomCurrency: (currency: Currency, buy: number, sell: number) => void;
  importAllData: (jsonData: string) => boolean;
  exportAllData: () => string;
  getCurrency: (code: string) => Currency;
  getEffectiveRate: (code: string, mode?: 'sell' | 'buy') => number | null;
  toBDT: (code: string, amount: number, mode?: 'sell' | 'buy') => number | null;
  fromBDT: (code: string, bdtAmount: number, mode?: 'sell' | 'buy') => number | null;
  convert: (amount: number, fromCode: string, toCode: string, mode?: 'sell' | 'buy') => number | null;
}

const STORAGE_KEY = 'bt_ft_accounting_v3';
const LEGACY_STORAGE_KEY = 'fx_app_v2';

const defaultBusiness: BusinessDetails = {
  accountName: 'BT FT ACCOUNTING',
  mobile: '01712-345678',
  email: 'contact@btftaccounting.com',
  website: 'www.btftaccounting.com',
  address: 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০',
  proprietorName: 'মো: রাসেল মিয়া',
  proprietorDesignation: 'ব্যবস্থাপনা পরিচালক ও সত্তাধিকারী',
  proprietorPhone: '01712-345678',
  proprietorEmail: '017rasel@gmail.com',
  proprietorAddress: 'ঢাকা, বাংলাদেশ',
};

const defaultAdminUser: UserProfile = {
  id: 'usr_admin_1',
  mobile: '01712345678',
  name: 'মো: রাসেল মিয়া (অ্যাডমিন)',
  password: '123',
  email: '017rasel@gmail.com',
  role: 'admin',
  status: 'active',
  area: 'ঢাকা প্রধান অফিস',
  createdAt: new Date().toISOString(),
};

const defaultBdMfsAgent: UserProfile = {
  id: 'usr_bd_mfs_1',
  mobile: '01811223344',
  name: 'রহিম টেলিকম (BD MFS এজেন্ট)',
  password: '123',
  email: 'rahim.mfs@btftaccounting.com',
  role: 'bd_mfs_agent',
  status: 'active',
  commissionRate: 1.5,
  walletBdt: 185000,
  area: 'মতিঝিল, ঢাকা',
  mfsNumbers: {
    'বিকাশ': '01811223344',
    'নগদ': '01811223345',
    'রকেট': '01811223346',
    'উপায়': '01811223347',
  },
  createdAt: new Date().toISOString(),
};

const defaultIndianAgent: UserProfile = {
  id: 'usr_in_agent_1',
  mobile: '9830011223',
  name: 'কলকাতা ফরেক্স হাব (ইন্ডিয়ান এজেন্ট)',
  password: '123',
  email: 'kolkata.agent@btftaccounting.com',
  role: 'in_agent',
  status: 'active',
  commissionRate: 1.2,
  walletBdt: 95000,
  walletInr: 245000,
  area: 'নিউ মার্কেট, কলকাতা',
  upiId: 'kolkatafx@oksbi',
  indianBankInfo: 'State Bank of India (SBI) • Park Street Branch',
  createdAt: new Date().toISOString(),
};

const defaultUsers: UserProfile[] = [
  defaultAdminUser,
  defaultBdMfsAgent,
  defaultIndianAgent,
];

const defaultAgentOrders: AgentOrder[] = [
  {
    id: 'ord_mfs_101',
    ts: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    panelType: 'bd_mfs',
    agentMobile: '01811223344',
    agentName: 'রহিম টেলিকম (BD MFS এজেন্ট)',
    direction: 'send',
    mfsProvider: 'বিকাশ',
    mfsAccountType: 'personal',
    mfsNumber: '01755443322',
    amountBdt: 25000,
    commissionBdt: 375,
    customerName: 'কামরুল হাসান',
    customerPhone: '01755443322',
    note: 'কলকাতা থেকে পাঠানো রেমিট্যান্স বিকাশ পেআউট',
    status: 'pending',
    createdBy: 'অ্যাডমিন',
  },
  {
    id: 'ord_mfs_102',
    ts: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    panelType: 'bd_mfs',
    agentMobile: '01811223344',
    agentName: 'রহিম টেলিকম (BD MFS এজেন্ট)',
    direction: 'send',
    mfsProvider: 'নগদ',
    mfsAccountType: 'agent',
    mfsNumber: '01911887766',
    amountBdt: 40000,
    commissionBdt: 600,
    customerName: 'সালমা এন্টারপ্রাইজ',
    customerPhone: '01911887766',
    trxOrUtrId: 'NGD88349210K',
    note: 'দ্রুত ক্যাশ-আউট সেটেলমেন্ট',
    status: 'completed',
    createdBy: 'অ্যাডমিন',
  },
  {
    id: 'ord_in_201',
    ts: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    panelType: 'in_agent',
    agentMobile: '9830011223',
    agentName: 'কলকাতা ফরেক্স হাব (ইন্ডিয়ান এজেন্ট)',
    direction: 'send',
    indianMethod: 'BANK',
    indianBank: 'State Bank of India (SBI)',
    indianAcctName: 'Subrata Mukherjee',
    indianAcctNumber: '309845210045',
    ifscCode: 'SBIN0001892',
    amountBdt: 50000,
    amountInr: 35000,
    rateApplied: 70,
    commissionBdt: 600,
    customerName: 'সুব্রত মুখার্জি',
    customerPhone: '+91 98301 55210',
    note: 'চিকিৎসা বাবদ হাসপাতাল ফান্ড ট্রান্সফার',
    status: 'pending',
    createdBy: 'অ্যাডমিন',
  },
  {
    id: 'ord_in_202',
    ts: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    panelType: 'in_agent',
    agentMobile: '9830011223',
    agentName: 'কলকাতা ফরেক্স হাব (ইন্ডিয়ান এজেন্ট)',
    direction: 'send',
    indianMethod: 'UPI',
    indianBank: 'HDFC Bank',
    upiId: 'arjun.das@okhdfcbank',
    amountBdt: 20000,
    amountInr: 14000,
    rateApplied: 70,
    commissionBdt: 240,
    customerName: 'অর্জুন দাস',
    customerPhone: '+91 90071 22448',
    trxOrUtrId: 'UTR432981004512',
    note: 'UPI ইনস্ট্যান্ট পেআউট',
    status: 'completed',
    createdBy: 'অ্যাডমিন',
  },
];

const defaultParties: Party[] = [
  {
    id: 'pty_akbor_tea',
    name: 'Akbor Tea',
    phone: '+8801704290800',
    address: 'চকবাজার, ঢাকা',
    type: 'customer',
    currentBalance: 2033, // পাবো ২,০৩৩.০০
    lastTransactionDate: '2026-08-21T20:24:00',
    notes: 'নিয়মিত চা ও সামগ্রী ক্রেতা',
    transactions: [
      {
        id: 'ptx_akbor_1',
        partyId: 'pty_akbor_tea',
        ts: '2026-08-21T20:24:00',
        type: 'received',
        amount: 1000,
        balanceAfter: 2033,
        description: 'nogod cash joma',
      },
      {
        id: 'ptx_akbor_2',
        partyId: 'pty_akbor_tea',
        ts: '2026-04-19T20:28:00',
        type: 'received',
        amount: 2500,
        balanceAfter: 3033,
        description: 'kapor dokan',
      },
      {
        id: 'ptx_akbor_3',
        partyId: 'pty_akbor_tea',
        ts: '2026-03-27T18:52:00',
        type: 'received',
        amount: 1000,
        balanceAfter: 5533,
        description: 'nogod cash',
      },
      {
        id: 'ptx_akbor_4',
        partyId: 'pty_akbor_tea',
        ts: '2026-01-15T11:30:00',
        type: 'gave',
        amount: 6533,
        balanceAfter: 6533,
        description: 'প্রিমিয়াম ব্লেন্ড চা ও চিনি সাপ্লাই চালান',
      },
    ],
  },
  {
    id: 'pty_mostofa_vi',
    name: 'Mostofa Vi. M Gate...',
    phone: '01819998877',
    address: 'মেইন গেট মার্কেট',
    type: 'customer',
    currentBalance: 19100, // পাবো ১৯,১০০.০০
    lastTransactionDate: '2026-09-02T14:15:00',
    notes: 'পাইকারি কাস্টমার',
    transactions: [
      {
        id: 'ptx_mostofa_1',
        partyId: 'pty_mostofa_vi',
        ts: '2026-09-02T14:15:00',
        type: 'gave',
        amount: 19100,
        balanceAfter: 19100,
        description: 'পণ্য বিক্রি ও চালান বকেয়া',
      },
    ],
  },
  {
    id: 'pty_nojurul_vi',
    name: 'Nojurul.vi',
    phone: '01911223344',
    address: 'মিরপুর-১০, ঢাকা',
    type: 'customer',
    currentBalance: 6734.5, // পাবো ৬,৭৩৪.৫০
    lastTransactionDate: '2026-10-02T16:20:00',
    notes: 'খুচরা গ্রাহক',
    transactions: [
      {
        id: 'ptx_nojurul_1',
        partyId: 'pty_nojurul_vi',
        ts: '2026-10-02T16:20:00',
        type: 'gave',
        amount: 6734.5,
        balanceAfter: 6734.5,
        description: 'দৈনিক বিক্রয় চালান',
      },
    ],
  },
  {
    id: 'pty_jamuna_traders',
    name: 'যমুনা ট্রেডার্স',
    phone: '01715556677',
    address: 'খাতুনগঞ্জ, চট্টগ্রাম',
    type: 'customer',
    currentBalance: 439045.5, // ৪,৬৬,৯১৩ পাবো
    lastTransactionDate: '2026-10-18T10:30:00',
    notes: 'প্রধান বাণিজ্যিক পরিবেশক',
    transactions: [
      {
        id: 'ptx_jamuna_1',
        partyId: 'pty_jamuna_traders',
        ts: '2026-10-18T10:30:00',
        type: 'gave',
        amount: 439045.5,
        balanceAfter: 439045.5,
        description: 'বৃহৎ পাইকারি চালান ও মালামাল সরবরাহ',
      },
    ],
  },
  {
    id: 'pty_haji_enterprise',
    name: 'Haji Enterprise',
    phone: '01614443322',
    address: 'বাবুবাজার, ঢাকা',
    type: 'supplier',
    currentBalance: -50100, // দেবো ৫০,১০০.০০
    lastTransactionDate: '2026-10-20T17:40:00',
    notes: 'কাঁচামাল সরবরাহকারী প্রতিষ্ঠান',
    transactions: [
      {
        id: 'ptx_haji_1',
        partyId: 'pty_haji_enterprise',
        ts: '2026-10-20T17:40:00',
        type: 'received',
        amount: 50100,
        balanceAfter: -50100,
        description: 'কাঁচামাল চালান ক্রয় বাবদ দেনা',
      },
    ],
  },
  {
    id: 'pty_bhai_bhai_store',
    name: 'ভাই ভাই স্টোর',
    phone: '01512223311',
    address: 'কারওয়ান বাজার, ঢাকা',
    type: 'supplier',
    currentBalance: -15000, // দেবো ১৫,০০০.০০ (মোট দেবো ৬৫,১০০.০০)
    lastTransactionDate: '2026-10-25T11:00:00',
    notes: 'প্যাকেজিং সামগ্রী সরবরাহকারী',
    transactions: [
      {
        id: 'ptx_bhai_1',
        partyId: 'pty_bhai_bhai_store',
        ts: '2026-10-25T11:00:00',
        type: 'received',
        amount: 15000,
        balanceAfter: -15000,
        description: 'প্যাকেট ও বক্স সরবরাহ বকেয়া',
      },
    ],
  },
];

const defaultState: AppState = {
  currentUser: defaultAdminUser, // logged in by default or can switch
  users: defaultUsers,
  business: defaultBusiness,

  account: 'BT FT ACCOUNTING',
  accountPhone: '01712-345678',
  accountAddress: 'মতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০',

  numeralLang: 'bn',
  theme: 'light',
  mode: 'sell',
  from: 'BDT',
  to: 'INR',
  rc: 'INR',
  rates: { ...BENCHMARK_RATES },
  stamps: {},
  customCurrencies: [],
  transfers: [],
  phonebook: [
    { id: 'cnt_1', name: 'মো: আরিফুল ইসলাম', phone: '01712345678', svc: 'বিকাশ', note: 'নিয়মিত ক্লায়েন্ট' },
    { id: 'cnt_2', name: 'এম এস ট্রেডার্স', phone: '01819876543', svc: 'নগদ', note: 'ব্যবসায়ী গ্রাহক' },
  ],
  parties: defaultParties,
  agentOrders: defaultAgentOrders,
};

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      // Check primary key first
      let raw = localStorage.getItem(STORAGE_KEY);
      // Fallback to legacy key if not yet migrated
      if (!raw) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      }
      
      if (raw) {
        const parsed = JSON.parse(raw);
        const mergedBusiness: BusinessDetails = {
          ...defaultBusiness,
          accountName: parsed.business?.accountName || parsed.account || defaultBusiness.accountName,
          mobile: parsed.business?.mobile || parsed.accountPhone || defaultBusiness.mobile,
          address: parsed.business?.address || parsed.accountAddress || defaultBusiness.address,
          email: parsed.business?.email || defaultBusiness.email,
          website: parsed.business?.website || defaultBusiness.website,
          proprietorName: parsed.business?.proprietorName || defaultBusiness.proprietorName,
          proprietorDesignation: parsed.business?.proprietorDesignation || defaultBusiness.proprietorDesignation,
          proprietorPhone: parsed.business?.proprietorPhone || defaultBusiness.proprietorPhone,
          proprietorEmail: parsed.business?.proprietorEmail || defaultBusiness.proprietorEmail,
          proprietorAddress: parsed.business?.proprietorAddress || defaultBusiness.proprietorAddress,
        };

        const loadedUsers: UserProfile[] = parsed.users && parsed.users.length > 0 
          ? [...parsed.users]
          : [...defaultUsers];
        // Ensure default BD MFS agent and Indian agent exist for seamless multi-panel experience
        if (!loadedUsers.some(u => u.role === 'bd_mfs_agent')) {
          loadedUsers.push(defaultBdMfsAgent);
        }
        if (!loadedUsers.some(u => u.role === 'in_agent')) {
          loadedUsers.push(defaultIndianAgent);
        }

        return {
          ...defaultState,
          ...parsed,
          business: mergedBusiness,
          account: mergedBusiness.accountName,
          accountPhone: mergedBusiness.mobile,
          accountAddress: mergedBusiness.address,
          users: loadedUsers,
          currentUser: parsed.currentUser !== undefined ? parsed.currentUser : defaultAdminUser,
          rates: { ...BENCHMARK_RATES, ...(parsed.rates || {}) },
          stamps: parsed.stamps || {},
          phonebook: parsed.phonebook && parsed.phonebook.length > 0 ? parsed.phonebook : defaultState.phonebook,
          parties: parsed.parties && parsed.parties.length > 0 ? parsed.parties : defaultParties,
          agentOrders: parsed.agentOrders && parsed.agentOrders.length > 0 ? parsed.agentOrders : defaultAgentOrders,
          transfers: (parsed.transfers || []).map((t: any, idx: number) => ({
            ...t,
            id: t.id || `tx_${Date.now()}_${idx}`,
            ts: t.ts || new Date().toISOString(),
            bankCountry: t.bankCountry || 'BD',
            bankAcctName: t.bankAcctName || t.acct || '',
            bankAcctNumber: t.bankAcctNumber || '',
            senderName: t.senderName || '',
            senderPhone: t.senderPhone || '',
            recipientName: t.recipientName || t.customerName || '',
            recipientPhone: t.recipientPhone || t.customerPhone || '',
          })),
        };
      }
    } catch (e) {
      console.error('Failed to parse localStorage:', e);
    }
    return defaultState;
  });

  // Save to localStorage on state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [state]);

  // Apply dark mode class to html element
  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  // Combined list of default and custom currencies
  const allCurrencies = useMemo(() => {
    const custom = state.customCurrencies || [];
    const customCodes = new Set(custom.map(c => c.code));
    const filteredDefault = DEFAULT_CURRENCIES.filter(c => !customCodes.has(c.code));
    return [...filteredDefault, ...custom];
  }, [state.customCurrencies]);

  const getCurrency = (code: string): Currency => {
    return allCurrencies.find(c => c.code === code) || DEFAULT_CURRENCIES[0];
  };

  const getEffectiveRate = (code: string, mode?: 'sell' | 'buy'): number | null => {
    if (code === 'BDT') return 1;
    const m = mode || state.mode;
    const r = state.rates[code];
    if (r && r[m] > 0) return r[m];
    return null;
  };

  const toBDT = (code: string, amount: number, mode?: 'sell' | 'buy'): number | null => {
    if (code === 'BDT') return amount;
    const r = getEffectiveRate(code, mode);
    if (!r) return null;
    const curr = getCurrency(code);
    return curr.perHundred ? (amount * 100) / r : amount * r;
  };

  const fromBDT = (code: string, bdtAmount: number, mode?: 'sell' | 'buy'): number | null => {
    if (code === 'BDT') return bdtAmount;
    const r = getEffectiveRate(code, mode);
    if (!r) return null;
    const curr = getCurrency(code);
    return curr.perHundred ? (bdtAmount * r) / 100 : bdtAmount / r;
  };

  const convert = (amount: number, fromCode: string, toCode: string, mode?: 'sell' | 'buy'): number | null => {
    if (fromCode === toCode) return amount;
    const inBDT = toBDT(fromCode, amount, mode);
    if (inBDT === null) return null;
    return fromBDT(toCode, inBDT, mode);
  };

  const setMode = (mode: 'sell' | 'buy') => {
    setState(prev => ({ ...prev, mode }));
  };

  const setFromCurrency = (curr: string) => {
    setState(prev => ({
      ...prev,
      from: curr,
      rc: curr !== 'BDT' ? curr : prev.rc,
    }));
  };

  const setToCurrency = (curr: string) => {
    setState(prev => ({
      ...prev,
      to: curr,
      rc: curr !== 'BDT' ? curr : prev.rc,
    }));
  };

  const setRcCurrency = (curr: string) => {
    setState(prev => ({ ...prev, rc: curr }));
  };

  const swapCurrencies = () => {
    setState(prev => ({
      ...prev,
      from: prev.to,
      to: prev.from,
    }));
  };

  const updateRate = (curr: string, buy: number, sell: number) => {
    setState(prev => ({
      ...prev,
      rates: {
        ...prev.rates,
        [curr]: { buy, sell },
      },
      stamps: {
        ...prev.stamps,
        [curr]: new Date().toISOString(),
      },
    }));
  };

  const resetAllRatesToBenchmark = () => {
    const newStamps: StampsMap = {};
    const now = new Date().toISOString();
    Object.keys(BENCHMARK_RATES).forEach(k => {
      newStamps[k] = now;
    });
    setState(prev => ({
      ...prev,
      rates: { ...prev.rates, ...BENCHMARK_RATES },
      stamps: { ...prev.stamps, ...newStamps },
    }));
  };

  const setAccountDetails = (account: string, phone?: string, address?: string) => {
    setState(prev => ({
      ...prev,
      account: account.trim(),
      accountPhone: phone ? phone.trim() : prev.accountPhone,
      accountAddress: address ? address.trim() : prev.accountAddress,
      business: {
        ...prev.business,
        accountName: account.trim(),
        mobile: phone ? phone.trim() : prev.business.mobile,
        address: address ? address.trim() : prev.business.address,
      },
    }));
  };

  const updateBusinessDetails = (details: Partial<BusinessDetails>) => {
    setState(prev => {
      const nextBusiness = { ...prev.business, ...details };
      return {
        ...prev,
        business: nextBusiness,
        account: nextBusiness.accountName,
        accountPhone: nextBusiness.mobile,
        accountAddress: nextBusiness.address,
      };
    });
  };

  const updateLogo = (logoDataUrl: string) => {
    setState(prev => ({
      ...prev,
      business: {
        ...prev.business,
        logo: logoDataUrl,
      },
    }));
  };

  const removeLogo = () => {
    setState(prev => ({
      ...prev,
      business: {
        ...prev.business,
        logo: undefined,
      },
    }));
  };

  const toggleNumeralLang = () => {
    setState(prev => ({
      ...prev,
      numeralLang: prev.numeralLang === 'bn' ? 'en' : 'bn',
    }));
  };

  const toggleTheme = () => {
    setState(prev => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  const setThemeManual = (theme: 'light' | 'dark') => {
    setState(prev => ({
      ...prev,
      theme,
    }));
  };

  // Auth Functions
  const login = (mobile: string, pass: string): { success: boolean; error?: string } => {
    const cleanMobile = mobile.replace(/[^0-9]/g, '');
    const user = state.users.find(u => u.mobile.replace(/[^0-9]/g, '') === cleanMobile);
    
    if (!user) {
      // Auto-create or test fallback
      if (pass === '123' || pass === 'admin') {
        const newUser: UserProfile = {
          mobile,
          name: 'ব্যবহারকারী',
          password: pass,
          role: 'user',
          createdAt: new Date().toISOString(),
        };
        setState(prev => ({
          ...prev,
          currentUser: newUser,
          users: [...prev.users, newUser],
        }));
        return { success: true };
      }
      return { success: false, error: 'এই মোবাইল নম্বরটি নিবন্ধিত নয় বা পাসওয়ার্ড ভুল।' };
    }

    if (user.password && user.password !== pass) {
      return { success: false, error: 'পাসওয়ার্ডটি সঠিক নয়। পুনরায় চেষ্টা করুন।' };
    }

    setState(prev => ({
      ...prev,
      currentUser: user,
    }));
    return { success: true };
  };

  const register = (user: UserProfile): { success: boolean; error?: string } => {
    const cleanMobile = user.mobile.replace(/[^0-9]/g, '');
    if (!cleanMobile || cleanMobile.length < 10) {
      return { success: false, error: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' };
    }
    const exists = state.users.some(u => u.mobile.replace(/[^0-9]/g, '') === cleanMobile);
    if (exists) {
      return { success: false, error: 'এই মোবাইল নম্বরটি ইতিমধ্যে নিবন্ধিত আছে।' };
    }

    const newUser: UserProfile = {
      ...user,
      id: `usr_${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      role: user.role || 'user',
      walletBdt: user.walletBdt ?? 0,
      walletInr: user.walletInr ?? 0,
      commissionRate: user.commissionRate ?? (user.role === 'bd_mfs_agent' ? 1.5 : user.role === 'in_agent' ? 1.2 : 0),
    };

    setState(prev => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUser: newUser,
    }));
    return { success: true };
  };

  const logout = () => {
    setState(prev => ({
      ...prev,
      currentUser: null,
    }));
  };

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setState(prev => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, ...profile };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map(u => u.mobile === prev.currentUser?.mobile ? updatedUser : u),
      };
    });
  };

  const switchUserAccount = (mobile: string) => {
    const clean = mobile.replace(/[^0-9]/g, '');
    const target = state.users.find(u => u.mobile.replace(/[^0-9]/g, '') === clean);
    if (!target) return;
    setState(prev => ({
      ...prev,
      currentUser: target,
    }));
  };

  const addAgentUser = (user: UserProfile): { success: boolean; error?: string } => {
    const cleanMobile = user.mobile.replace(/[^0-9]/g, '');
    if (!cleanMobile || cleanMobile.length < 8) {
      return { success: false, error: 'সঠিক মোবাইল নম্বর দিন।' };
    }
    const exists = state.users.some(u => u.mobile.replace(/[^0-9]/g, '') === cleanMobile);
    if (exists) {
      return { success: false, error: 'এই মোবাইল নম্বরে ইতিমধ্যে একজন ইউজার/এজেন্ট আছে।' };
    }
    const newAgent: UserProfile = {
      ...user,
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      status: user.status || 'active',
      createdAt: new Date().toISOString(),
    };
    setState(prev => ({
      ...prev,
      users: [...prev.users, newAgent],
    }));
    return { success: true };
  };

  const updateAgentUser = (mobile: string, updates: Partial<UserProfile>) => {
    setState(prev => {
      const nextUsers = prev.users.map(u => (u.mobile === mobile ? { ...u, ...updates } : u));
      const nextCurrent = prev.currentUser?.mobile === mobile
        ? { ...prev.currentUser, ...updates }
        : prev.currentUser;
      return {
        ...prev,
        users: nextUsers,
        currentUser: nextCurrent,
      };
    });
  };

  const deleteAgentUser = (mobile: string) => {
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.mobile !== mobile),
    }));
  };

  const adjustAgentWallet = (mobile: string, currency: 'BDT' | 'INR', delta: number) => {
    setState(prev => {
      const nextUsers = prev.users.map(u => {
        if (u.mobile !== mobile) return u;
        if (currency === 'BDT') {
          return { ...u, walletBdt: (u.walletBdt || 0) + delta };
        }
        return { ...u, walletInr: (u.walletInr || 0) + delta };
      });
      const nextCurrent = prev.currentUser?.mobile === mobile
        ? nextUsers.find(u => u.mobile === mobile) || prev.currentUser
        : prev.currentUser;
      return {
        ...prev,
        users: nextUsers,
        currentUser: nextCurrent,
      };
    });
  };

  // Agent Orders CRUD
  const addAgentOrder = (order: Omit<AgentOrder, 'id' | 'ts'>) => {
    const newOrder: AgentOrder = {
      ...order,
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      ts: new Date().toISOString(),
    };
    setState(prev => ({
      ...prev,
      agentOrders: [newOrder, ...(prev.agentOrders || [])],
    }));
  };

  const updateAgentOrder = (id: string, updates: Partial<AgentOrder>) => {
    setState(prev => {
      const existing = (prev.agentOrders || []).find(o => o.id === id);
      const nextOrders = (prev.agentOrders || []).map(o =>
        o.id === id ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
      );

      // Automatically update agent wallet when transitioning to completed
      let nextUsers = prev.users;
      if (existing && existing.status !== 'completed' && updates.status === 'completed') {
        nextUsers = prev.users.map(u => {
          if (u.mobile !== existing.agentMobile) return u;
          if (existing.panelType === 'bd_mfs') {
            const deltaBdt = existing.direction === 'send' ? -existing.amountBdt : existing.amountBdt;
            return { ...u, walletBdt: (u.walletBdt || 0) + deltaBdt };
          } else {
            const inrVal = existing.amountInr || 0;
            const deltaInr = existing.direction === 'send' ? -inrVal : inrVal;
            return { ...u, walletInr: (u.walletInr || 0) + deltaInr };
          }
        });
      }

      const nextCurrent = prev.currentUser
        ? nextUsers.find(u => u.mobile === prev.currentUser?.mobile) || prev.currentUser
        : null;

      return {
        ...prev,
        agentOrders: nextOrders,
        users: nextUsers,
        currentUser: nextCurrent,
      };
    });
  };

  const deleteAgentOrder = (id: string) => {
    setState(prev => ({
      ...prev,
      agentOrders: (prev.agentOrders || []).filter(o => o.id !== id),
    }));
  };

  // Phonebook functions
  const addPhoneContact = (contact: Omit<PhoneContact, 'id'>) => {
    const cleanPhone = contact.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone) return;

    const newContact: PhoneContact = {
      ...contact,
      id: `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      lastUsed: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      phonebook: [
        newContact,
        ...(prev.phonebook || []).filter(c => c.phone.replace(/[^0-9]/g, '') !== cleanPhone)
      ],
    }));
  };

  const deletePhoneContact = (id: string) => {
    setState(prev => ({
      ...prev,
      phonebook: (prev.phonebook || []).filter(c => c.id !== id),
    }));
  };

  // Transfers
  const addTransfer = (record: Omit<TransferRecord, 'id' | 'ts'>) => {
    const newRecord: TransferRecord = {
      ...record,
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      ts: new Date().toISOString(),
    };

    // Auto harvest contacts into phonebook
    const harvestedContacts: PhoneContact[] = [];
    if (record.mob) {
      harvestedContacts.push({
        id: `cnt_${Date.now()}_m`,
        name: record.recipientName || record.customerName || record.svc || 'মোবাইল প্রাপক',
        phone: record.mob,
        svc: record.svc,
        lastUsed: new Date().toISOString(),
      });
    }
    if (record.recipientPhone && record.recipientPhone !== record.mob) {
      harvestedContacts.push({
        id: `cnt_${Date.now()}_r`,
        name: record.recipientName || 'গ্রাহক',
        phone: record.recipientPhone,
        lastUsed: new Date().toISOString(),
      });
    }
    if (record.senderPhone) {
      harvestedContacts.push({
        id: `cnt_${Date.now()}_s`,
        name: record.senderName || 'প্রেরক',
        phone: record.senderPhone,
        lastUsed: new Date().toISOString(),
      });
    }

    setState(prev => {
      let updatedPhonebook = [...(prev.phonebook || [])];
      harvestedContacts.forEach(h => {
        const clean = h.phone.replace(/[^0-9]/g, '');
        if (clean.length >= 10 && !updatedPhonebook.some(p => p.phone.replace(/[^0-9]/g, '') === clean)) {
          updatedPhonebook.unshift(h);
        }
      });

      return {
        ...prev,
        transfers: [newRecord, ...(prev.transfers || [])].slice(0, 300),
        phonebook: updatedPhonebook.slice(0, 200),
      };
    });
  };

  const updateTransfer = (id: string, updated: Partial<TransferRecord>) => {
    setState(prev => ({
      ...prev,
      transfers: prev.transfers.map(t => (t.id === id ? { ...t, ...updated } : t)),
    }));
  };

  const deleteTransfer = (id: string) => {
    setState(prev => ({
      ...prev,
      transfers: prev.transfers.filter(t => t.id !== id),
    }));
  };

  const addCustomCurrency = (currency: Currency, buy: number, sell: number) => {
    setState(prev => ({
      ...prev,
      customCurrencies: [...(prev.customCurrencies || []).filter(c => c.code !== currency.code), currency],
      rates: {
        ...prev.rates,
        [currency.code]: { buy, sell },
      },
      stamps: {
        ...prev.stamps,
        [currency.code]: new Date().toISOString(),
      },
      rc: currency.code,
    }));
  };

  const importAllData = (jsonData: string): boolean => {
    try {
      const data = JSON.parse(jsonData);
      if (typeof data !== 'object' || !data) return false;
      setState(prev => ({
        ...prev,
        ...data,
      }));
      return true;
    } catch {
      return false;
    }
  };

  // Party Tally & Ledger Methods
  const addParty = (
    partyData: { name: string; phone: string; address?: string; type: 'customer' | 'supplier'; notes?: string },
    openingBalance?: { type: 'receivable' | 'payable'; amount: number }
  ) => {
    const partyId = `pty_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let initialBalance = 0;
    const initialTransactions: PartyTransaction[] = [];
    const nowIso = new Date().toISOString();

    if (openingBalance && openingBalance.amount > 0) {
      if (openingBalance.type === 'receivable') {
        initialBalance = openingBalance.amount;
        initialTransactions.push({
          id: `ptx_${Date.now()}_init`,
          partyId,
          ts: nowIso,
          type: 'gave',
          amount: openingBalance.amount,
          balanceAfter: initialBalance,
          description: 'পূর্বের বকেয়া (ওপেনিং ব্যালেন্স)',
        });
      } else {
        initialBalance = -openingBalance.amount;
        initialTransactions.push({
          id: `ptx_${Date.now()}_init`,
          partyId,
          ts: nowIso,
          type: 'received',
          amount: openingBalance.amount,
          balanceAfter: initialBalance,
          description: 'পূর্বের পাওনা (ওপেনিং ব্যালেন্স)',
        });
      }
    }

    const newParty: Party = {
      id: partyId,
      name: partyData.name,
      phone: partyData.phone,
      address: partyData.address,
      type: partyData.type || 'customer',
      notes: partyData.notes,
      currentBalance: initialBalance,
      lastTransactionDate: nowIso,
      transactions: initialTransactions,
    };

    const cleanPhone = partyData.phone.replace(/[^0-9]/g, '');
    const contactToAdd: PhoneContact | null = cleanPhone.length >= 10 ? {
      id: `cnt_${Date.now()}_pty`,
      name: partyData.name,
      phone: partyData.phone,
      note: partyData.type === 'supplier' ? 'সাপ্লায়ার' : 'কাস্টমার',
      lastUsed: nowIso,
    } : null;

    setState(prev => {
      let updatedPhonebook = [...(prev.phonebook || [])];
      if (contactToAdd && !updatedPhonebook.some(c => c.phone.replace(/[^0-9]/g, '') === cleanPhone)) {
        updatedPhonebook.unshift(contactToAdd);
      }
      return {
        ...prev,
        parties: [newParty, ...(prev.parties || [])],
        phonebook: updatedPhonebook,
      };
    });
  };

  const updateParty = (id: string, updated: Partial<Party>) => {
    setState(prev => ({
      ...prev,
      parties: (prev.parties || []).map(p => (p.id === id ? { ...p, ...updated } : p)),
    }));
  };

  const deleteParty = (id: string) => {
    setState(prev => ({
      ...prev,
      parties: (prev.parties || []).filter(p => p.id !== id),
    }));
  };

  const addPartyTransaction = (data: {
    partyId: string;
    type: 'gave' | 'received';
    amount: number;
    description?: string;
    ts?: string;
    receiptImage?: string;
    sendSms?: boolean;
  }) => {
    const txIso = data.ts || new Date().toISOString();
    setState(prev => {
      const parties = (prev.parties || []).map(p => {
        if (p.id !== data.partyId) return p;
        const delta = data.type === 'gave' ? data.amount : -data.amount;
        const newBalance = p.currentBalance + delta;
        const newTx: PartyTransaction = {
          id: `ptx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          partyId: p.id,
          ts: txIso,
          type: data.type,
          amount: data.amount,
          balanceAfter: newBalance,
          description: data.description || (data.type === 'gave' ? 'পণ্য বিক্রয় / প্রদান' : 'টাকা গ্রহণ / জমা'),
          receiptImage: data.receiptImage,
          sendSms: data.sendSms,
        };
        return {
          ...p,
          currentBalance: newBalance,
          lastTransactionDate: txIso,
          transactions: [newTx, ...(p.transactions || [])],
        };
      });
      return { ...prev, parties };
    });
  };

  const updatePartyTransaction = (
    partyId: string,
    transactionId: string,
    updates: {
      type?: 'gave' | 'received';
      amount?: number;
      description?: string;
      ts?: string;
      receiptImage?: string;
      sendSms?: boolean;
    }
  ) => {
    setState(prev => {
      const parties = (prev.parties || []).map(p => {
        if (p.id !== partyId) return p;
        const txs = (p.transactions || []).map(tx => {
          if (tx.id !== transactionId) return tx;
          return {
            ...tx,
            ...updates,
          };
        });
        let runBalance = 0;
        const sorted = [...txs].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
        const updatedAsc = sorted.map(tx => {
          runBalance += tx.type === 'gave' ? tx.amount : -tx.amount;
          return { ...tx, balanceAfter: runBalance };
        });
        const updatedDesc = updatedAsc.reverse();
        return {
          ...p,
          currentBalance: runBalance,
          lastTransactionDate: updatedDesc[0]?.ts || p.lastTransactionDate,
          transactions: updatedDesc,
        };
      });
      return { ...prev, parties };
    });
  };

  const deletePartyTransaction = (partyId: string, transactionId: string) => {
    setState(prev => {
      const parties = (prev.parties || []).map(p => {
        if (p.id !== partyId) return p;
        const remainingTxs = (p.transactions || []).filter(tx => tx.id !== transactionId);
        let runBalance = 0;
        const sorted = [...remainingTxs].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
        const updatedAsc = sorted.map(tx => {
          runBalance += tx.type === 'gave' ? tx.amount : -tx.amount;
          return { ...tx, balanceAfter: runBalance };
        });
        const updatedDesc = updatedAsc.reverse();
        return {
          ...p,
          currentBalance: runBalance,
          lastTransactionDate: updatedDesc[0]?.ts || p.lastTransactionDate,
          transactions: updatedDesc,
        };
      });
      return { ...prev, parties };
    });
  };

  const exportAllData = (): string => {
    return JSON.stringify(state, null, 2);
  };

  return (
    <AppContext.Provider
      value={{
        state,
        allCurrencies,
        currentMode: state.mode,
        currentUser: state.currentUser,
        setMode,
        setFromCurrency,
        setToCurrency,
        setRcCurrency,
        swapCurrencies,
        updateRate,
        resetAllRatesToBenchmark,
        setAccountDetails,
        updateBusinessDetails,
        updateLogo,
        removeLogo,
        toggleNumeralLang,
        toggleTheme,
        setThemeManual,
        login,
        register,
        logout,
        updateUserProfile,
        switchUserAccount,
        addAgentUser,
        updateAgentUser,
        deleteAgentUser,
        adjustAgentWallet,
        agentOrders: state.agentOrders || [],
        addAgentOrder,
        updateAgentOrder,
        deleteAgentOrder,
        phonebook: state.phonebook || [],
        addPhoneContact,
        deletePhoneContact,
        parties: state.parties || [],
        addParty,
        updateParty,
        deleteParty,
        addPartyTransaction,
        updatePartyTransaction,
        deletePartyTransaction,
        addTransfer,
        updateTransfer,
        deleteTransfer,
        addCustomCurrency,
        importAllData,
        exportAllData,
        getCurrency,
        getEffectiveRate,
        toBDT,
        fromBDT,
        convert,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
