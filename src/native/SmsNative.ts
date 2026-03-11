import {NativeModules} from 'react-native';

export type DashboardStats = {
  totals: {
    debit: number;
    credit: number;
    fees: number;
    vat: number;
    net: number;
  };
  counts: {
    transactions: number;
    debit: number;
    credit: number;
    unknown: number;
  };
  largest: {
    amount: number;
    provider: string;
    direction: string;
    dateMs: number;
  } | null;
  dateRange: {
    startMs: number;
    endMs: number;
  } | null;
  lastSyncMs: number;
};

export type TransactionRow = {
  id: number;
  smsId: number;
  provider: string;
  direction: string;
  amount: number | null;
  fee: number | null;
  vat: number | null;
  balance: number | null;
  currency: string;
  dateMs: number;
  body: string;
  confidence: number;
};

export type ProviderSummary = {
  provider: string;
  debit: number;
  credit: number;
  fees: number;
  vat: number;
  count: number;
};

export type DailySeriesPoint = {
  period: string;
  debit: number;
  credit: number;
  fees: number;
  vat: number;
};

export type SyncResult = {
  newMessages: number;
  newTransactions: number;
  lastSyncMs: number;
};

export type SmsNativeModule = {
  initialize(): Promise<void>;
  syncSms(): Promise<SyncResult>;
  getDashboard(days: number): Promise<{
    stats: DashboardStats;
    daily: DailySeriesPoint[];
    topProviders: ProviderSummary[];
  }>;
  getTransactions(limit: number, offset: number): Promise<TransactionRow[]>;
  getProviders(): Promise<ProviderSummary[]>;
  getMonthlySeries(months: number): Promise<DailySeriesPoint[]>;
};

export const SmsNative: SmsNativeModule = NativeModules.SmsSyncModule;
