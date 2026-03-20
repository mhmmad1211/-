import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft,
  Search,
  Plus,
  Bell
} from 'lucide-react';
import { motion } from 'motion/react';
import { Transaction, Customer, DashboardStats } from '../types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface DashboardProps {
  stats: DashboardStats;
  recentTransactions: Transaction[];
  customers: Customer[];
  onAddTransaction: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, recentTransactions, customers, onAddTransaction }) => {
  const StatCard = ({ title, amount, currency, icon: Icon, color }: { title: string, amount: number, currency: string, icon: any, color: string }) => (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between">
        <div className={cn("p-3 rounded-xl", color)}>
          <Icon size={24} className="text-white" />
        </div>
        <span className="text-sm font-medium text-slate-400">{currency}</span>
      </div>
      <div>
        <h3 className="text-slate-500 text-sm mb-1">{title}</h3>
        <p className="text-2xl font-bold text-slate-900">
          {amount.toLocaleString()}
        </p>
      </div>
    </motion.div>
  );

  const getCustomerName = (id: string) => {
    return customers.find(c => c.id === id)?.name || 'عميل غير معروف';
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">نظرة عامة</h2>
          <p className="text-slate-500">مرحباً بك في لوحة التحكم</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-600">
            <Search size={20} />
          </button>
          <button className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-600">
            <Bell size={20} />
          </button>
          <button 
            onClick={onAddTransaction}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
          >
            <Plus size={20} />
            <span className="font-medium">إضافة عملية</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="إجمالي لك (ريال يمني)" 
          amount={stats.totalDebitYER} 
          currency="YER" 
          icon={TrendingUp} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="إجمالي عليك (ريال يمني)" 
          amount={stats.totalCreditYER} 
          currency="YER" 
          icon={TrendingDown} 
          color="bg-rose-500" 
        />
        <StatCard 
          title="صافي الربح (ريال يمني)" 
          amount={stats.netProfitYER} 
          currency="YER" 
          icon={Wallet} 
          color="bg-blue-600" 
        />
        <StatCard 
          title="إجمالي لك (ريال سعودي)" 
          amount={stats.totalDebitSAR} 
          currency="SAR" 
          icon={TrendingUp} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="إجمالي عليك (ريال سعودي)" 
          amount={stats.totalCreditSAR} 
          currency="SAR" 
          icon={TrendingDown} 
          color="bg-rose-500" 
        />
        <StatCard 
          title="صافي الربح (ريال سعودي)" 
          amount={stats.netProfitSAR} 
          currency="SAR" 
          icon={Wallet} 
          color="bg-blue-600" 
        />
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-lg">آخر العمليات</h3>
          <button className="text-blue-600 font-medium text-sm hover:underline">عرض الكل</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm">
                <th className="px-6 py-4 font-medium">العميل</th>
                <th className="px-6 py-4 font-medium">المبلغ</th>
                <th className="px-6 py-4 font-medium">العملة</th>
                <th className="px-6 py-4 font-medium">النوع</th>
                <th className="px-6 py-4 font-medium">التاريخ</th>
                <th className="px-6 py-4 font-medium">ملاحظات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{getCustomerName(tx.customerId)}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{tx.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-slate-500">{tx.currency}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold",
                      tx.type === 'debit' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                      {tx.type === 'debit' ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                      {tx.type === 'debit' ? 'له' : 'عليه'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    {format(new Date(tx.date), 'dd MMM yyyy', { locale: ar })}
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm truncate max-w-[200px]">{tx.note || '-'}</td>
                </tr>
              ))}
              {recentTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400">لا توجد عمليات مسجلة حالياً</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Helper function for cn
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export default Dashboard;
