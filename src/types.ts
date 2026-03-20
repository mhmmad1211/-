export type UserRole = 'admin' | 'employee';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export type CustomerType = 'customer' | 'supplier';
export type Currency = 'YER' | 'SAR';

export interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  currency: Currency;
  phone?: string;
  address?: string;
  creditLimit?: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'debit' | 'credit';

export interface Transaction {
  id: string;
  customerId: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  note?: string;
  date: string;
  createdBy: string;
}

export interface DashboardStats {
  totalDebitYER: number;
  totalCreditYER: number;
  totalDebitSAR: number;
  totalCreditSAR: number;
  netProfitYER: number;
  netProfitSAR: number;
}
