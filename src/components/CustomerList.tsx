import React, { useState } from 'react';
import { 
  Users, 
  Truck, 
  Search, 
  Plus, 
  MoreVertical, 
  Phone, 
  MapPin, 
  TrendingUp, 
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer, CustomerType, Currency } from '../types';

interface CustomerListProps {
  customers: Customer[];
  type: CustomerType;
  onAdd: () => void;
  onSelect: (customer: Customer) => void;
}

interface CustomerCardProps {
  customer: Customer;
  onClick: () => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onClick }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    whileHover={{ y: -5 }}
    onClick={onClick}
    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4 cursor-pointer hover:shadow-md transition-all"
  >
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-lg">
          {customer.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-bold text-slate-900 text-lg">{customer.name}</h3>
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{customer.currency}</span>
        </div>
      </div>
      <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
        <MoreVertical size={20} />
      </button>
    </div>

    <div className="flex flex-col gap-2 text-sm text-slate-500">
      {customer.phone && (
        <div className="flex items-center gap-2">
          <Phone size={14} className="text-slate-400" />
          <span>{customer.phone}</span>
        </div>
      )}
      {customer.address && (
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-slate-400" />
          <span>{customer.address}</span>
        </div>
      )}
    </div>

    <div className="mt-2 pt-4 border-t border-slate-50 flex items-center justify-between">
      <div>
        <p className="text-xs text-slate-400 mb-1">الرصيد الحالي</p>
        <p className={cn(
          "text-xl font-bold",
          customer.balance >= 0 ? "text-emerald-600" : "text-rose-600"
        )}>
          {Math.abs(customer.balance).toLocaleString()}
          <span className="text-xs font-normal mr-1">{customer.currency}</span>
        </p>
      </div>
      <div className={cn(
        "p-2 rounded-lg",
        customer.balance >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {customer.balance >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
      </div>
    </div>
  </motion.div>
);

const CustomerList: React.FC<CustomerListProps> = ({ customers, type, onAdd, onSelect }) => {
  const [search, setSearch] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<Currency | 'ALL'>('ALL');

  const filtered = customers.filter(c => 
    c.type === type && 
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    (currencyFilter === 'ALL' || c.currency === currencyFilter)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {type === 'customer' ? 'قائمة العملاء' : 'قائمة الموردين'}
          </h2>
          <p className="text-slate-500">إدارة {type === 'customer' ? 'العملاء' : 'الموردين'} وحساباتهم</p>
        </div>
        <button 
          onClick={onAdd}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all"
        >
          <Plus size={20} />
          <span className="font-medium">إضافة {type === 'customer' ? 'عميل' : 'مورد'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="البحث بالاسم..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-12 pl-4 py-3 bg-white border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all shadow-sm"
          />
        </div>
        <div className="flex gap-2 p-1 bg-white border border-slate-100 rounded-xl shadow-sm">
          {['ALL', 'YER', 'SAR'].map((curr) => (
            <button
              key={curr}
              onClick={() => setCurrencyFilter(curr as any)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-bold transition-all",
                currencyFilter === curr 
                  ? "bg-blue-600 text-white shadow-md" 
                  : "text-slate-500 hover:bg-slate-50"
              )}
            >
              {curr === 'ALL' ? 'الكل' : curr}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((customer) => (
            <CustomerCard key={customer.id} customer={customer} onClick={() => onSelect(customer)} />
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
              {type === 'customer' ? <Users size={32} /> : <Truck size={32} />}
            </div>
            <h3 className="text-slate-900 font-bold text-lg">لا يوجد نتائج</h3>
            <p className="text-slate-400">لم يتم العثور على أي {type === 'customer' ? 'عملاء' : 'موردين'} يطابقون بحثك</p>
          </div>
        )}
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export default CustomerList;
