import React, { useState } from 'react';
import { 
  X, 
  Save, 
  User, 
  DollarSign, 
  FileText, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer, TransactionType, Currency } from '../types';

interface TransactionFormProps {
  customers: Customer[];
  onClose: () => void;
  onSave: (data: any) => void;
  initialCustomer?: Customer;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ customers, onClose, onSave, initialCustomer }) => {
  const [customerId, setCustomerId] = useState(initialCustomer?.id || '');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('debit');
  const [currency, setCurrency] = useState<Currency>(initialCustomer?.currency || 'YER');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !amount || parseFloat(amount) <= 0) return;

    onSave({
      customerId,
      amount: parseFloat(amount),
      type,
      currency,
      note,
      date: new Date(date).toISOString(),
    });
  };

  const selectedCustomer = customers.find(c => c.id === customerId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
              <DollarSign size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">إضافة عملية جديدة</h3>
              <p className="text-blue-100 text-sm">أدخل تفاصيل العملية المالية</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Customer Selection */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <User size={16} className="text-blue-600" />
              اختيار العميل / المورد
            </label>
            <select
              value={customerId}
              onChange={(e) => {
                const c = customers.find(cust => cust.id === e.target.value);
                setCustomerId(e.target.value);
                if (c) setCurrency(c.currency);
              }}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            >
              <option value="">اختر من القائمة...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.type === 'customer' ? 'عميل' : 'مورد'})</option>
              ))}
            </select>
          </div>

          {/* Type Toggle */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType('debit')}
              className={cn(
                "flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all font-bold",
                type === 'debit' 
                  ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm" 
                  : "bg-white border-slate-100 text-slate-400 hover:bg-slate-50"
              )}
            >
              <ArrowUpRight size={20} />
              له (دين)
            </button>
            <button
              type="button"
              onClick={() => setType('credit')}
              className={cn(
                "flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all font-bold",
                type === 'credit' 
                  ? "bg-rose-50 border-rose-500 text-rose-700 shadow-sm" 
                  : "bg-white border-slate-100 text-slate-400 hover:bg-slate-50"
              )}
            >
              <ArrowDownLeft size={20} />
              عليه (سداد)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Amount */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">المبلغ</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-bold text-lg"
                  required
                />
              </div>
            </div>

            {/* Currency */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">العملة</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all font-bold"
                required
              >
                <option value="YER">ريال يمني 🇾🇪</option>
                <option value="SAR">ريال سعودي 🇸🇦</option>
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Calendar size={16} className="text-blue-600" />
              التاريخ
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          {/* Note */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <FileText size={16} className="text-blue-600" />
              ملاحظات
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="أدخل أي ملاحظات إضافية هنا..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all min-h-[100px] resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3"
          >
            <Save size={24} />
            حفظ العملية
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export default TransactionForm;
