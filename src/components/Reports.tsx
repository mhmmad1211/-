import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart as PieChartIcon, 
  Download,
  BrainCircuit,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';
import { Transaction, Customer, DashboardStats } from '../types';
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { ar } from 'date-fns/locale';

interface ReportsProps {
  transactions: Transaction[];
  customers: Customer[];
  stats: DashboardStats;
  aiAnalysis: string;
  onRunAI: () => void;
  isAnalyzing: boolean;
}

const Reports: React.FC<ReportsProps> = ({ transactions, customers, stats, aiAnalysis, onRunAI, isAnalyzing }) => {
  const COLORS = ['#1E3A8A', '#16A34A', '#DC2626', '#F59E0B', '#8B5CF6'];

  const monthlyData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }).map((_, i) => {
      const date = subMonths(new Date(), i);
      return {
        month: format(date, 'MMM', { locale: ar }),
        debit: 0,
        credit: 0,
        fullDate: date
      };
    }).reverse();

    transactions.forEach(tx => {
      const txDate = new Date(tx.date);
      const monthData = last6Months.find(m => 
        m.fullDate.getMonth() === txDate.getMonth() && 
        m.fullDate.getFullYear() === txDate.getFullYear()
      );
      if (monthData) {
        if (tx.type === 'debit') monthData.debit += tx.amount;
        else monthData.credit += tx.amount;
      }
    });

    return last6Months;
  }, [transactions]);

  const customerDistribution = useMemo(() => {
    const data = [
      { name: 'عملاء', value: customers.filter(c => c.type === 'customer').length },
      { name: 'موردين', value: customers.filter(c => c.type === 'supplier').length },
    ];
    return data;
  }, [customers]);

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">التقارير والتحليلات</h2>
          <p className="text-slate-500">تحليل شامل لأداء المعمل المالي</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
            <Download size={18} />
            تصدير Excel
          </button>
          <button 
            onClick={onRunAI}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl transition-all disabled:opacity-50"
          >
            <BrainCircuit size={18} />
            {isAnalyzing ? 'جاري التحليل...' : 'تحليل الذكاء الاصطناعي'}
          </button>
        </div>
      </div>

      {/* AI Analysis Section */}
      {aiAnalysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-3xl border border-blue-100 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-32 h-32 bg-blue-200/20 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-600 text-white rounded-lg">
                <BrainCircuit size={20} />
              </div>
              <h3 className="font-bold text-blue-900 text-lg">توصيات الذكاء الاصطناعي</h3>
            </div>
            <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">
              {aiAnalysis}
            </div>
          </div>
        </motion.div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Performance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-600" />
              الأداء الشهري (آخر 6 أشهر)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="debit" name="له (دين)" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="credit" name="عليه (سداد)" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <PieChartIcon size={18} className="text-blue-600" />
              توزيع العملاء والموردين
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {customerDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {customerDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-sm text-slate-600 font-medium">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
