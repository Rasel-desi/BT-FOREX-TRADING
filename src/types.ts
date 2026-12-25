export type CurrencyCode = string;

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  perHundred?: boolean; // For currencies like INR where rate is per 100 BDT
  country: string;
}

export interface RateItem {
  buy: number;
  sell: number;
}

export type RatesMap = Record<string, RateItem>;
export type StampsMap = Record<string, string>;

export type TransferType = 'bank' | 'mobile' | 'cash';
export type BankCountry = 'BD' | 'IN';
export type MfsProvider = 'বিকাশ' | 'নগদ' | 'রকেট' | 'উপায়' | 'সেলফিন';
export type MfsAccountType = 'personal' | 'agent' | 'merchant';

export interface TransferRecord {
  id: string;
  ts: string;
  type: TransferType;
  txn: string;
  amt: number; // in BDT
  foreignAmt?: number;
  foreignCurr?: string;
  rateApplied?: number;
  fee?: number;
  
  // Bank details (Split into separate Name and Number fields, with Country)
  bankCountry?: BankCountry;
  bank?: string;
  bankAcctName?: string;    // ব্যাংক একাউন্ট নাম
  bankAcctNumber?: string;  // ব্যাংক একাউন্ট নাম্বার
  acct?: string;            // legacy fallback
  branch?: string;
  routing?: string;

  // Mobile Banking details
  svc?: MfsProvider;
  mfsType?: MfsAccountType;
  mob?: string;

  // Sender & Recipient / Customer details (Separate Mobile numbers)
  senderName?: string;      // প্রেরকের নাম
  senderPhone?: string;     // প্রেরকের মোবাইল নম্বর
  recipientName?: string;   // গ্রাহক / প্রাপকের নাম
  recipientPhone?: string;  // গ্রাহক / প্রাপকের মোবাইল নম্বর
  customerName?: string;    // legacy fallback
  customerPhone?: string;   // legacy fallback

  // Receipt image attachment (Base64 data URI)
  receiptImage?: string;

  note?: string;
  status?: 'completed' | 'pending';
}

export type UserRole = 'admin' | 'bd_mfs_agent' | 'in_agent' | 'staff' | 'user';

export interface UserProfile {
  id?: string;
  mobile: string;
  name: string;
  password?: string;
  email?: string;
  role?: UserRole;
  status?: 'active' | 'suspended';
  commissionRate?: number; // percentage e.g. 1.5
  walletBdt?: number;      // Agent BDT wallet balance
  walletInr?: number;      // Indian Agent INR wallet balance
  mfsNumbers?: Partial<Record<MfsProvider, string>>;
  upiId?: string;
  indianBankInfo?: string;
  area?: string;
  createdAt?: string;
}

export type AgentPanelType = 'bd_mfs' | 'in_agent';
export type AgentOrderStatus = 'pending' | 'processing' | 'completed' | 'rejected';

export interface AgentOrder {
  id: string;
  ts: string;
  panelType: AgentPanelType;
  agentMobile: string;
  agentName: string;
  direction: 'send' | 'receive';
  // BD MFS details
  mfsProvider?: MfsProvider;
  mfsAccountType?: MfsAccountType;
  mfsNumber?: string;
  // Indian Agent details
  indianMethod?: 'BANK' | 'UPI' | 'IMPS' | 'NEFT' | 'CASH';
  indianBank?: string;
  indianAcctName?: string;
  indianAcctNumber?: string;
  ifscCode?: string;
  upiId?: string;
  // Financial figures
  amountBdt: number;
  amountInr?: number;
  rateApplied?: number;
  commissionBdt?: number;
  // Customer & confirmation
  customerName?: string;
  customerPhone?: string;
  trxOrUtrId?: string;
  receiptImage?: string;
  note?: string;
  status: AgentOrderStatus;
  createdBy: string;
  updatedAt?: string;
}

export interface BusinessDetails {
  accountName: string;      // একাউন্টের নাম / প্রতিষ্ঠানের নাম
  mobile: string;           // মোবাইল নং
  email: string;            // ইমেইল
  website: string;          // ওয়েবসাইট
  address: string;          // ঠিকানা
  logo?: string;            // প্রতিষ্ঠানের কাস্টম লোগো (Base64 data URL)
  // Proprietor / Owner details
  proprietorName: string;   // সত্তাধিকারীর নাম
  proprietorDesignation: string; // পদবি (যেমন: সত্তাধিকারী / চেয়ারম্যান)
  proprietorPhone: string;  // সত্তাধিকারীর মোবাইল
  proprietorEmail: string;  // সত্তাধিকারীর ইমেইল
  proprietorAddress: string;// সত্তাধিকারীর ঠিকানা
}

export interface PhoneContact {
  id: string;
  name: string;
  phone: string;
  svc?: MfsProvider;
  note?: string;
  lastUsed?: string;
}

export interface PartyTransaction {
  id: string;
  partyId: string;
  ts: string;                // ISO timestamp
  type: 'gave' | 'received'; // 'gave' = দিলাম/বেচা, 'received' = পেলাম
  amount: number;            // Amount in BDT
  balanceAfter: number;      // Running net balance after this transaction (+ = পাবো, - = দেবো)
  description: string;       // e.g. "nogod cash joma", "kapor dokan"
  receiptImage?: string;     // Slip or receipt photo
  sendSms?: boolean;
}

export interface Party {
  id: string;
  name: string;
  phone: string;
  address?: string;
  type: 'customer' | 'supplier'; // কাস্টমার / সাপ্লায়ার
  currentBalance: number;        // positive = পাবো (Receivable), negative = দেবো (Payable), 0 = পরিশোধিত
  lastTransactionDate: string;
  transactions: PartyTransaction[];
  notes?: string;
}

export interface AppState {
  currentUser: UserProfile | null;
  users: UserProfile[];
  business: BusinessDetails;
  
  account: string;          // legacy compatibility
  accountPhone: string;
  accountAddress: string;

  numeralLang: 'bn' | 'en';
  theme: 'light' | 'dark';
  mode: 'sell' | 'buy';
  from: string;
  to: string;
  rc: string;
  rates: RatesMap;
  stamps: StampsMap;
  customCurrencies: Currency[];
  transfers: TransferRecord[];
  phonebook: PhoneContact[];
  parties: Party[];         // পার্টির সাথে লেনদেন ও খতিয়ান তালিকা
  agentOrders: AgentOrder[]; // এডমিন, BD MFS এজেন্ট ও ইন্ডিয়ান এজেন্ট অর্ডার তালিকা
}
