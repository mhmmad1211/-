import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Users, 
  Truck, 
  LayoutDashboard, 
  Receipt, 
  Package, 
  BarChart3, 
  Settings, 
  LogOut, 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Menu, 
  X,
  User as UserIcon,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  AlertCircle,
  ChevronDown,
  Mail,
  Info,
  Globe, 
  Languages, 
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import ErrorBoundary from './components/ErrorBoundary';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  Timestamp,
  addDoc,
  updateDoc,
  setDoc,
  doc,
  serverTimestamp,
  runTransaction
} from 'firebase/firestore';
import { db } from './firebase';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import * as XLSX from 'xlsx';

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Localization
const translations = {
  ar: {
    dashboard: 'لوحة التحكم',
    customers: 'إدارة العملاء',
    suppliers: 'إدارة الموردين',
    transactions: 'العمليات المالية',
    inventory: 'المخزن والمنتجات',
    reports: 'التقارير الذكية',
    settings: 'الإعدادات',
    totalSales: 'إجمالي المبيعات',
    totalPurchases: 'إجمالي المشتريات',
    netProfit: 'صافي الربح',
    totalPayments: 'إجمالي التحصيلات',
    recentTransactions: 'آخر العمليات',
    topCustomers: 'أكبر المديونيات',
    viewAll: 'عرض الكل',
    addCustomer: 'إضافة عميل',
    addSupplier: 'إضافة مورد',
    addProduct: 'إضافة منتج',
    addTransaction: 'تسجيل عملية',
    search: 'بحث...',
    name: 'الاسم',
    phone: 'رقم الهاتف',
    balance: 'الرصيد',
    type: 'النوع',
    address: 'العنوان',
    category: 'الفئة',
    stock: 'المخزون',
    price: 'سعر البيع',
    cost: 'التكلفة',
    amount: 'المبلغ',
    notes: 'ملاحظات',
    date: 'التاريخ',
    save: 'حفظ',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    language: 'اللغة',
    currency: 'العملة',
    arabic: 'العربية',
    english: 'الإنجليزية',
    yer: 'ريال يمني',
    sar: 'ريال سعودي',
    numericWarning: 'يرجى استخدام الأرقام الإنجليزية فقط (0-9)',
    placeholderAmount: 'أدخل المبلغ (بالأرقام الإنجليزية)',
    placeholderStock: 'أدخل الكمية',
    placeholderPrice: 'أدخل السعر',
    placeholderCost: 'أدخل التكلفة',
    unknown: 'غير معروف',
    noData: 'لا توجد بيانات تطابق الفلاتر المختارة',
    confirmDeleteTitle: 'تأكيد الحذف',
    confirmDeleteMsg: 'هل أنت متأكد من حذف',
    irreversible: 'هذا الإجراء لا يمكن التراجع عنه.',
    yesDelete: 'نعم، حذف',
    close: 'إغلاق النافذة',
    emailReports: 'تقارير البريد الإلكتروني الآلية',
    emailReportsDesc: 'قم بجدولة التقارير لتصلك تلقائياً على بريدك الإلكتروني',
    enableReports: 'تفعيل التقارير الآلية',
    frequency: 'تكرار الإرسال',
    daily: 'يومياً',
    weekly: 'أسبوعياً',
    recipientEmail: 'البريد الإلكتروني للمستلم',
    includeSections: 'الأقسام المضمنة في التقرير',
    sales: 'المبيعات',
    purchases: 'المشتريات',
    payments: 'التحصيلات والمدفوعات',
    inventorySection: 'المخزون والمنتجات',
    saveSettings: 'حفظ الإعدادات',
    saving: 'جاري الحفظ...',
    settingsSaved: 'تم حفظ الإعدادات بنجاح',
    settingsError: 'حدث خطأ أثناء حفظ الإعدادات',
    technicalNote: 'ملاحظة تقنية',
    technicalNoteDesc: 'تفعيل هذه التقارير يتطلب وجود خدمة خلفية (Backend) مفعلة لإرسال رسائل البريد الإلكتروني. الإعدادات المحفوظة هنا سيتم استخدامها من قبل النظام لإرسال التقارير المجدولة تلقائياً.',
    logout: 'تسجيل الخروج',
    login: 'تسجيل الدخول',
    admin: 'مسؤول',
    user: 'مستخدم',
    yemeni: 'يمني',
    saudi: 'سعودي',
    sale: 'مبيعات',
    payment_in: 'دفعة مستلمة',
    purchase: 'مشتريات',
    payment_out: 'دفعة صادرة',
    transactionId: 'رقم العملية',
    totalAmount: 'المبلغ الإجمالي',
    relatedEntity: 'الطرف المرتبط',
    additionalNotes: 'ملاحظات إضافية',
    noNotes: 'لا توجد ملاحظات مسجلة لهذه العملية',
    inventoryValue: 'إجمالي القيمة (بسعر البيع)',
    expectedProfit: 'هامش الربح المتوقع',
    piece: 'قطعة',
    yer_sym: 'ر.ي',
    sar_sym: 'ر.س',
    appTitle: 'معمل 7 أكتوبر للملابس الجملة',
    customerName: 'اسم العميل',
    customerType: 'نوع العميل',
    openingBalance: 'الرصيد الافتتاحي',
    supplierName: 'اسم المورد',
    update: 'تحديث البيانات',
    addTransaction: 'تسجيل عملية',
    updateTransaction: 'تحديث العملية',
    updateProduct: 'تحديث المنتج',
    select: 'اختر',
    fromCustomer: 'من عميل',
    fromSupplier: 'من مورد',
    toSupplier: 'لمورد',
    yemeni: 'يمني',
    saudi: 'سعودي',
    customizeLocalization: 'تخصيص لغة الواجهة والعملة الافتراضية',
    productId: 'معرف المنتج',
    appDesc: 'نظام إدارة حسابات الملابس الجملة',
    termsAgreement: 'بالمتابعة، أنت توافق على شروط الاستخدام وسياسة الخصوصية',
    exportExcel: 'تصدير إلى Excel',
    noPhone: 'لا يوجد رقم هاتف',
    totalValue: 'إجمالي القيمة (بالسعر)',
    expectedProfit: 'هامش الربح المتوقع',
    advancedReports: 'تقارير متقدمة وتحليل البيانات',
    fromDate: 'من تاريخ',
    toDate: 'إلى تاريخ',
    allTypes: 'جميع الأنواع',
    all: 'الكل',
    customer: 'عميل',
    supplier: 'مورد',
    resetFilters: 'إعادة تعيين الفلاتر',
    filteredAnalysis: 'تحليل البيانات المفلترة',
    transactionDistribution: 'توزيع العمليات حسب النوع',
    filteredTransactions: 'العمليات المفلترة',
    runningBalance: 'الرصيد الجاري',
    noTransactions: 'لا توجد عمليات تطابق الفلاتر المختارة',
    reportsScheduleDesc: 'سيتم إرسال التقارير بناءً على الجدول الزمني المختار',
    productName: 'اسم المنتج',
    saveError: 'حدث خطأ أثناء الحفظ'
  },
  en: {
    dashboard: 'Dashboard',
    customers: 'Customers',
    suppliers: 'Suppliers',
    transactions: 'Transactions',
    inventory: 'Inventory',
    reports: 'Reports',
    settings: 'Settings',
    totalSales: 'Total Sales',
    totalPurchases: 'Total Purchases',
    netProfit: 'Net Profit',
    totalPayments: 'Total Collections',
    recentTransactions: 'Recent Transactions',
    topCustomers: 'Top Debts',
    viewAll: 'View All',
    addCustomer: 'Add Customer',
    addSupplier: 'Add Supplier',
    addProduct: 'Add Product',
    addTransaction: 'Add Transaction',
    search: 'Search...',
    name: 'Name',
    phone: 'Phone',
    balance: 'Balance',
    type: 'Type',
    address: 'Address',
    category: 'Category',
    stock: 'Stock',
    price: 'Price',
    cost: 'Cost',
    amount: 'Amount',
    notes: 'Notes',
    date: 'Date',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    language: 'Language',
    currency: 'Currency',
    arabic: 'Arabic',
    english: 'English',
    yer: 'Yemeni Rial',
    sar: 'Saudi Rial',
    numericWarning: 'Please use English numbers only (0-9)',
    placeholderAmount: 'Enter amount (English numbers)',
    placeholderStock: 'Enter quantity',
    placeholderPrice: 'Enter price',
    placeholderCost: 'Enter cost',
    unknown: 'Unknown',
    noData: 'No data matching selected filters',
    confirmDeleteTitle: 'Confirm Delete',
    confirmDeleteMsg: 'Are you sure you want to delete',
    irreversible: 'This action cannot be undone.',
    yesDelete: 'Yes, Delete',
    close: 'Close Window',
    emailReports: 'Automated Email Reports',
    emailReportsDesc: 'Schedule reports to be sent automatically to your email',
    enableReports: 'Enable Automated Reports',
    frequency: 'Frequency',
    daily: 'Daily',
    weekly: 'Weekly',
    recipientEmail: 'Recipient Email',
    includeSections: 'Included Sections',
    sales: 'Sales',
    purchases: 'Purchases',
    payments: 'Payments',
    inventorySection: 'Inventory',
    saveSettings: 'Save Settings',
    saving: 'Saving...',
    settingsSaved: 'Settings saved successfully',
    settingsError: 'Error saving settings',
    technicalNote: 'Technical Note',
    technicalNoteDesc: 'Enabling these reports requires a backend service to send emails. The settings saved here will be used by the system to send scheduled reports automatically.',
    logout: 'Logout',
    login: 'Login',
    admin: 'Admin',
    user: 'User',
    yemeni: 'Yemeni',
    saudi: 'Saudi',
    sale: 'Sale',
    payment_in: 'Payment In',
    purchase: 'Purchase',
    payment_out: 'Payment Out',
    transactionId: 'Transaction ID',
    totalAmount: 'Total Amount',
    relatedEntity: 'Related Party',
    additionalNotes: 'Additional Notes',
    noNotes: 'No notes recorded for this transaction',
    inventoryValue: 'Total Value (at Price)',
    expectedProfit: 'Expected Profit Margin',
    piece: 'pcs',
    yer_sym: 'YER',
    sar_sym: 'SAR',
    appTitle: '7th October Wholesale Clothing Factory',
    customerName: 'Customer Name',
    customerType: 'Customer Type',
    openingBalance: 'Opening Balance',
    supplierName: 'Supplier Name',
    update: 'Update Data',
    addTransaction: 'Add Transaction',
    updateTransaction: 'Update Transaction',
    updateProduct: 'Update Product',
    select: 'Select',
    fromCustomer: 'from customer',
    fromSupplier: 'from supplier',
    toSupplier: 'to supplier',
    yemeni: 'Yemeni',
    saudi: 'Saudi',
    customizeLocalization: 'Customize interface language and default currency',
    productId: 'Product ID',
    appDesc: 'Wholesale Clothing Accounting Management System',
    termsAgreement: 'By continuing, you agree to the Terms of Use and Privacy Policy',
    exportExcel: 'Export to Excel',
    noPhone: 'No phone number',
    totalValue: 'Total Value (at Price)',
    expectedProfit: 'Expected Profit Margin',
    advancedReports: 'Advanced Reports & Data Analysis',
    fromDate: 'From Date',
    toDate: 'To Date',
    allTypes: 'All Types',
    all: 'All',
    customer: 'Customer',
    supplier: 'Supplier',
    resetFilters: 'Reset Filters',
    filteredAnalysis: 'Filtered Data Analysis',
    transactionDistribution: 'Transaction Distribution by Type',
    filteredTransactions: 'Filtered Transactions',
    runningBalance: 'Running Balance',
    noTransactions: 'No transactions match the selected filters',
    reportsScheduleDesc: 'Reports will be sent based on the selected schedule',
    productName: 'Product Name',
    saveError: 'An error occurred while saving'
  }
};

// Numeric Utilities
const convertArabicToEnglishNumbers = (input: string): string => {
  const arabicNumbers = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
  let output = input;
  for (let i = 0; i < 10; i++) {
    output = output.replace(arabicNumbers[i], i.toString());
  }
  return output;
};

const cleanNumericInput = (input: string): string => {
  const converted = convertArabicToEnglishNumbers(input);
  // Allow only digits and one decimal point
  const cleaned = converted.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) {
    return parts[0] + '.' + parts.slice(1).join('');
  }
  return cleaned;
};

const formatNumber = (num: number, currency: 'YER' | 'SAR', lang: 'ar' | 'en'): string => {
  const formatter = new Intl.NumberFormat(lang === 'ar' ? 'ar-YE' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const sym = translations[lang][currency === 'YER' ? 'yer_sym' : 'sar_sym'];
  return `${formatter.format(num)} ${sym}`;
};

// Types
type View = 'dashboard' | 'customers' | 'suppliers' | 'transactions' | 'inventory' | 'reports' | 'settings';

interface Customer {
  id: string;
  name: string;
  phone: string;
  type: 'yemeni' | 'saudi';
  balance: number;
  address: string;
  createdAt: any;
  isDeleted?: boolean;
}

interface Supplier {
  id: string;
  name: string;
  phone: string;
  balance: number;
  createdAt: any;
  isDeleted?: boolean;
}

interface Transaction {
  id: string;
  date: any;
  type: 'sale' | 'payment_in' | 'purchase' | 'payment_out';
  amount: number;
  relatedId: string;
  relatedType: 'customer' | 'supplier';
  notes: string;
  createdBy: string;
  isDeleted?: boolean;
}

interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  cost: number;
  isDeleted?: boolean;
}

// Components
const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: any, 
  label: string, 
  active: boolean, 
  onClick: () => void 
}) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon size={20} className={cn(active ? "text-white" : "text-slate-400 group-hover:text-slate-900")} />
    <span className="font-bold text-sm">{label}</span>
  </button>
);

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color 
}: { 
  title: string, 
  value: string, 
  icon: any, 
  trend?: { value: string, positive: boolean },
  color: string 
}) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
    <div className="flex items-center justify-between">
      <div className={cn("p-3 rounded-2xl", color)}>
        <Icon size={24} className="text-white" />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          trend.positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
        )}>
          {trend.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend.value}
        </div>
      )}
    </div>
    <div className="space-y-1">
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
    </div>
  </div>
);

// Components
const NumericInput = ({ 
  value, 
  onChange, 
  placeholder, 
  className,
  currencySymbol,
  lang
}: { 
  value: string | number, 
  onChange: (val: string) => void, 
  placeholder?: string, 
  className?: string,
  currencySymbol?: string,
  lang: 'ar' | 'en'
}) => {
  const [showWarning, setShowWarning] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const hasArabic = /[٠-٩]/.test(rawValue);
    
    if (hasArabic) {
      setShowWarning(true);
      setTimeout(() => setShowWarning(false), 3000);
    }

    const cleaned = cleanNumericInput(rawValue);
    onChange(cleaned);
  };

  return (
    <div className="relative w-full group">
      <div className="relative">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          placeholder={placeholder || translations[lang].placeholderAmount}
          className={cn(
            "w-full py-5 bg-slate-50 border-2 border-slate-100 rounded-[24px] focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-2xl font-black text-slate-900 placeholder:text-slate-300 placeholder:font-medium",
            lang === 'ar' ? "pr-14 pl-6 text-right" : "pl-14 pr-6 text-left",
            className
          )}
        />
        {currencySymbol && (
          <span className={cn(
            "absolute top-1/2 -translate-y-1/2 text-slate-400 font-black text-lg bg-white px-3 py-1 rounded-xl shadow-sm border border-slate-100",
            lang === 'ar' ? "right-3" : "left-3"
          )}>
            {currencySymbol}
          </span>
        )}
      </div>
      <AnimatePresence>
        {showWarning && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              "absolute -bottom-7 right-0 left-0 text-[11px] text-rose-600 font-bold flex items-center gap-1.5 px-3 py-1 bg-rose-50 rounded-lg border border-rose-100 shadow-sm z-10",
              lang === 'ar' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <AlertCircle size={12} />
            {translations[lang].numericWarning}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AppContent = () => {
  const { user, login, logout, isAdmin, loading } = useFirebase();
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Localization & Settings
  const [lang, setLang] = useState<'ar' | 'en'>((localStorage.getItem('lang') as any) || 'ar');
  const [currency, setCurrency] = useState<'YER' | 'SAR'>((localStorage.getItem('currency') as any) || 'YER');
  const t = translations[lang];

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('currency', currency);
  }, [currency]);

  // Data State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // UI State
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form States
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', type: 'yemeni' as 'yemeni' | 'saudi', balance: 0, address: '' });
  const [supplierForm, setSupplierForm] = useState({ name: '', phone: '', balance: 0 });
  const [productForm, setProductForm] = useState({ name: '', category: '', stock: 0, price: 0, cost: 0 });
  const [transactionForm, setTransactionForm] = useState({ type: 'sale' as Transaction['type'], amount: 0, relatedId: '', relatedType: 'customer' as 'customer' | 'supplier', notes: '', date: new Date().toISOString().split('T')[0] });

  // Reports State
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [reportFilterType, setReportFilterType] = useState<'all' | 'customer' | 'supplier'>('all');
  const [reportFilterId, setReportFilterId] = useState('');
  const [reportTransactionType, setReportTransactionType] = useState<Transaction['type'] | 'all'>('all');

  // Report Settings State
  const [reportSettings, setReportSettings] = useState({
    enabled: false,
    frequency: 'daily' as 'daily' | 'weekly',
    email: '',
    includeSales: true,
    includePurchases: true,
    includePayments: true,
    includeInventory: true
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [deleteConfirm, setDeleteConfirm] = useState<{
    show: boolean;
    collection: string;
    id: string;
    name: string;
  }>({ show: false, collection: '', id: '', name: '' });

  // Fetch Data
  useEffect(() => {
    if (!user) return;

    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snapshot) => {
      setCustomers(snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Customer))
        .filter(c => !c.isDeleted)
      );
    });

    const unsubSuppliers = onSnapshot(collection(db, 'suppliers'), (snapshot) => {
      setSuppliers(snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Supplier))
        .filter(s => !s.isDeleted)
      );
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Product))
        .filter(p => !p.isDeleted)
      );
    });

    const unsubTransactions = onSnapshot(query(collection(db, 'transactions'), orderBy('date', 'desc')), (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'reports'), (snapshot) => {
      if (snapshot.exists()) {
        setReportSettings(snapshot.data() as any);
      }
    });

    return () => {
      unsubCustomers();
      unsubSuppliers();
      unsubTransactions();
      unsubProducts();
      unsubSettings();
    };
  }, [user]);

  // Handlers
  const handleDeleteEntity = (collectionName: string, id: string, name: string) => {
    setDeleteConfirm({ show: true, collection: collectionName, id, name });
  };

  const confirmDelete = async () => {
    const { collection: collectionName, id } = deleteConfirm;
    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, collectionName, id), {
        isDeleted: true,
        updatedAt: serverTimestamp()
      });
      setDeleteConfirm({ show: false, collection: '', id: '', name: '' });
    } catch (error) {
      console.error('Delete failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForms = () => {
    setCustomerForm({ name: '', phone: '', type: 'yemeni', balance: 0, address: '' });
    setSupplierForm({ name: '', phone: '', balance: 0 });
    setProductForm({ name: '', category: '', stock: 0, price: 0, cost: 0 });
    setTransactionForm({ type: 'sale', amount: 0, relatedId: '', relatedType: 'customer', notes: '', date: new Date().toISOString().split('T')[0] });
    setIsAddingCustomer(false);
    setIsAddingSupplier(false);
    setIsAddingTransaction(false);
    setIsAddingProduct(false);
    setEditingId(null);
    setIsSubmitting(false);
    setSelectedTransaction(null);
    setSelectedProduct(null);
  };

  const handleExportToExcel = (data: Transaction[], filename: string) => {
    const worksheetData = data.map(t => {
      const related = t.relatedType === 'customer' 
        ? customers.find(c => c.id === t.relatedId) 
        : suppliers.find(s => s.id === t.relatedId);
      
      let dateStr = '---';
      if (t.date instanceof Timestamp) {
        dateStr = t.date.toDate().toLocaleDateString(lang === 'ar' ? 'ar-YE' : 'en-US');
      } else if (typeof t.date === 'string') {
        dateStr = t.date;
      }

      return {
        [t.date]: dateStr,
        [t.relatedEntity]: related?.name || t.unknown,
        [t.type]: translations[lang][t.type],
        [t.amount]: t.amount,
        [t.notes]: t.notes || ''
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, t.transactions);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const handleExportSuppliersToExcel = (data: Supplier[], filename: string) => {
    const worksheetData = data.map(s => ({
      [t.supplierName]: s.name,
      [t.phone]: s.phone || '',
      [t.balance]: s.balance
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, t.suppliers);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const handleExportCustomersToExcel = (data: Customer[], filename: string) => {
    const worksheetData = data.map(c => ({
      [t.customerName]: c.name,
      [t.phone]: c.phone || '',
      [t.customerType]: c.type === 'yemeni' ? t.yemeni : t.saudi,
      [t.balance]: c.balance,
      [t.address]: c.address || ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, t.customers);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const handleExportInventoryToExcel = (data: Product[], filename: string) => {
    const worksheetData = data.map(p => ({
      [t.productName]: p.name,
      [t.category]: p.category || '',
      [t.stock]: p.stock,
      [t.price]: p.price,
      [t.cost]: p.cost
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, t.inventory);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'customers', editingId), { ...customerForm, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, 'customers'), { ...customerForm, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      resetForms();
    } catch (error) {
      console.error("Error saving customer:", error);
      // Using localized error message
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'suppliers', editingId), { ...supplierForm, updatedAt: serverTimestamp() });
      } else {
        await addDoc(collection(db, 'suppliers'), { ...supplierForm, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      resetForms();
    } catch (error) {
      console.error("Error saving supplier:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), { ...productForm });
      } else {
        await addDoc(collection(db, 'products'), { ...productForm });
      }
      resetForms();
    } catch (error) {
      console.error("Error saving product:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !transactionForm.relatedId) return;
    setIsSubmitting(true);
    try {
      await runTransaction(db, async (transaction) => {
        const relatedRef = doc(db, transactionForm.relatedType === 'customer' ? 'customers' : 'suppliers', transactionForm.relatedId);
        const relatedDoc = await transaction.get(relatedRef);
        
        if (!relatedDoc.exists()) throw new Error("Related entity not found");
        
        const currentBalance = relatedDoc.data().balance || 0;
        let newBalance = currentBalance;
        
        // sale: customer debt increases (+)
        // payment_in: customer debt decreases (-)
        // purchase: supplier debt increases (+)
        // payment_out: supplier debt decreases (-)
        if (transactionForm.type === 'sale' || transactionForm.type === 'purchase') {
          newBalance += transactionForm.amount;
        } else {
          newBalance -= transactionForm.amount;
        }
        
        // Add transaction doc
        const transRef = collection(db, 'transactions');
        transaction.set(doc(transRef), {
          ...transactionForm,
          date: Timestamp.fromDate(new Date(transactionForm.date)),
          createdBy: user.uid,
          createdAt: serverTimestamp()
        });
        
        // Update balance
        transaction.update(relatedRef, { balance: newBalance, updatedAt: serverTimestamp() });
      });
      resetForms();
    } catch (error) {
      console.error("Error saving transaction:", error);
      alert("حدث خطأ أثناء حفظ العملية");
    } finally {
      setIsSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={cn("min-h-screen bg-slate-50 flex items-center justify-center p-6", lang === 'ar' ? "text-right" : "text-left")} dir={lang === 'ar' ? "rtl" : "ltr"}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 max-w-md w-full text-center space-y-8"
        >
          <div className="w-24 h-24 bg-blue-600 text-white rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-blue-200 rotate-3">
            <Receipt size={48} />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-slate-900">{t.appTitle}</h1>
            <p className="text-slate-500 font-medium">{t.appDesc}</p>
          </div>
          <button
            onClick={login}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 group"
          >
            <UserIcon size={20} className="group-hover:scale-110 transition-transform" />
            {t.login}
          </button>
          <p className="text-xs text-slate-400">{t.termsAgreement}</p>
        </motion.div>
      </div>
    );
  }

  const renderDashboard = () => {
    const totalCustomerBalance = customers.reduce((acc, c) => acc + c.balance, 0);
    const totalSupplierBalance = suppliers.reduce((acc, s) => acc + s.balance, 0);
    const totalSales = transactions.filter(t => t.type === 'sale').reduce((acc, t) => acc + t.amount, 0);
    const totalPayments = transactions.filter(t => t.type === 'payment_in').reduce((acc, t) => acc + t.amount, 0);

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title={t.topCustomers} 
            value={formatNumber(totalCustomerBalance, currency, lang)} 
            icon={Users} 
            color="bg-blue-600"
            trend={{ value: "12%", positive: true }}
          />
          <StatCard 
            title={t.suppliers} 
            value={formatNumber(totalSupplierBalance, currency, lang)} 
            icon={Truck} 
            color="bg-amber-500"
            trend={{ value: "5%", positive: false }}
          />
          <StatCard 
            title={t.totalSales} 
            value={formatNumber(totalSales, currency, lang)} 
            icon={TrendingUp} 
            color="bg-emerald-500"
          />
          <StatCard 
            title={t.totalPayments} 
            value={formatNumber(totalPayments, currency, lang)} 
            icon={Wallet} 
            color="bg-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Transactions */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">{t.recentTransactions}</h3>
              <button onClick={() => setActiveView('transactions')} className="text-blue-600 text-sm font-bold hover:underline">{t.viewAll}</button>
            </div>
            <div className="divide-y divide-slate-50">
              {transactions.slice(0, 5).map((t_item) => {
                const related = t_item.relatedType === 'customer' 
                  ? customers.find(c => c.id === t_item.relatedId) 
                  : suppliers.find(s => s.id === t_item.relatedId);
                
                return (
                  <div 
                    key={t_item.id} 
                    onClick={() => setSelectedTransaction(t_item)}
                    className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2 rounded-xl",
                        t_item.type === 'sale' ? "bg-emerald-50 text-emerald-600" :
                        t_item.type === 'payment_in' ? "bg-blue-50 text-blue-600" :
                        t_item.type === 'purchase' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                      )}>
                        {t_item.type === 'sale' ? <TrendingUp size={18} /> : <Wallet size={18} />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{related?.name || t.unknown}</p>
                        <p className="text-xs text-slate-500">
                          {t_item.type === 'sale' ? t.sale : 
                           t_item.type === 'payment_in' ? t.payment_in : 
                           t_item.type === 'purchase' ? t.purchase : t.payment_out}
                        </p>
                      </div>
                    </div>
                    <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
                      <p className={cn(
                        "font-bold text-sm",
                        (t_item.type === 'sale' || t_item.type === 'payment_out') ? "text-rose-600" : "text-emerald-600"
                      )}>
                        {(t_item.type === 'sale' || t_item.type === 'payment_out') ? '-' : '+'}{formatNumber(t_item.amount, currency, lang)}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {t_item.date instanceof Timestamp ? t_item.date.toDate().toLocaleDateString(lang === 'ar' ? 'ar-YE' : 'en-US') : t.unknown}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Customers */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">{t.topCustomers}</h3>
              <button onClick={() => setActiveView('customers')} className="text-blue-600 text-sm font-bold hover:underline">{t.viewAll}</button>
            </div>
            <div className="divide-y divide-slate-50">
              {customers.sort((a, b) => b.balance - a.balance).slice(0, 5).map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.type === 'yemeni' ? t.yemeni : t.saudi}</p>
                    </div>
                  </div>
                  <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
                    <p className="font-bold text-sm text-slate-900">{formatNumber(c.balance, currency, lang)}</p>
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomers = () => {
    const filteredCustomers = customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.phone.includes(searchTerm)
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={20} />
              <input 
                type="text" 
                placeholder={t.search} 
                className={cn(
                  "w-full py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium",
                  lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => handleExportCustomersToExcel(filteredCustomers, 'قائمة_العملاء')}
              className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              title={t.exportExcel}
            >
              <Download size={20} />
            </button>
          </div>
          <button 
            onClick={() => setIsAddingCustomer(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            {t.addCustomer}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((c) => (
            <motion.div 
              layout
              key={c.id} 
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold text-xl">
                  {c.name.charAt(0)}
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setEditingId(c.id);
                      setCustomerForm({
                        name: c.name,
                        phone: c.phone || '',
                        type: c.type,
                        address: c.address || '',
                        balance: c.balance
                      });
                      setIsAddingCustomer(true);
                    }}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => handleDeleteEntity('customers', c.id, c.name)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="space-y-1 mb-6">
                <h4 className="font-bold text-slate-900 text-lg">{c.name}</h4>
                <p className="text-slate-500 text-sm flex items-center gap-2">
                  <span className={cn(
                    "w-2 h-2 rounded-full",
                    c.type === 'yemeni' ? "bg-emerald-500" : "bg-amber-500"
                  )}></span>
                  {c.type === 'yemeni' ? t.yemeni : t.saudi}
                </p>
                <p className="text-slate-400 text-xs">{c.phone}</p>
              </div>
              <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{t.balance}</p>
                  <p className="font-black text-slate-900">{formatNumber(c.balance, currency, lang)}</p>
                </div>
                <button className="p-2 bg-slate-50 text-slate-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all">
                  <ChevronRight size={20} className="rotate-180" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderSuppliers = () => {
    const filteredSuppliers = suppliers.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.phone.includes(searchTerm)
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={20} />
              <input 
                type="text" 
                placeholder={t.search} 
                className={cn(
                  "w-full py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium",
                  lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              onClick={() => handleExportSuppliersToExcel(filteredSuppliers, 'قائمة_الموردين')}
              className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              title={t.exportExcel}
            >
              <Download size={20} />
            </button>
          </div>
          <button 
            onClick={() => setIsAddingSupplier(true)}
            className="bg-amber-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-amber-200 hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            {t.addSupplier}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((s) => (
            <motion.div 
              layout
              key={s.id} 
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center font-bold text-xl">
                  {s.name.charAt(0)}
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setEditingId(s.id);
                      setSupplierForm({
                        name: s.name,
                        phone: s.phone || '',
                        balance: s.balance
                      });
                      setIsAddingSupplier(true);
                    }}
                    className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => handleDeleteEntity('suppliers', s.id, s.name)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="space-y-1 mb-6">
                <h4 className="font-bold text-slate-900 text-lg">{s.name}</h4>
                <p className="text-slate-400 text-xs">{s.phone}</p>
              </div>
              <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">{t.balance}</p>
                  <p className="font-black text-slate-900">{formatNumber(s.balance, currency, lang)}</p>
                </div>
                <button className="p-2 bg-slate-50 text-slate-600 rounded-xl hover:bg-amber-500 hover:text-white transition-all">
                  <ChevronRight size={20} className="rotate-180" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderTransactions = () => {
    const filteredTransactions = transactions.filter(t => {
      const related = t.relatedType === 'customer' 
        ? customers.find(c => c.id === t.relatedId) 
        : suppliers.find(s => s.id === t.relatedId);
      
      const searchStr = `${related?.name || ''} ${t.notes || ''} ${t.amount}`.toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={20} />
              <input 
                type="text" 
                placeholder={t.search} 
                className={cn(
                  "w-full py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium",
                  lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all">
              <Filter size={20} />
            </button>
            <button className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all">
              <Calendar size={20} />
            </button>
            <button 
              onClick={() => handleExportToExcel(filteredTransactions, 'العمليات_المفلترة')}
              className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              title={t.exportExcel}
            >
              <Download size={20} />
            </button>
          </div>
          <button 
            onClick={() => setIsAddingTransaction(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={20} />
            {t.addTransaction}
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className={cn("w-full", lang === 'ar' ? "text-right" : "text-left")}>
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-6 py-4">{t.date}</th>
                  <th className="px-6 py-4">{t.name}</th>
                  <th className="px-6 py-4">{t.type}</th>
                  <th className="px-6 py-4">{t.amount}</th>
                  <th className="px-6 py-4">{t.notes}</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredTransactions.map((t_item) => {
                  const related = t_item.relatedType === 'customer' 
                    ? customers.find(c => c.id === t_item.relatedId) 
                    : suppliers.find(s => s.id === t_item.relatedId);
                  
                  return (
                    <tr 
                      key={t_item.id} 
                      onClick={() => setSelectedTransaction(t_item)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {t_item.date instanceof Timestamp ? t_item.date.toDate().toLocaleDateString(lang === 'ar' ? 'ar-YE' : 'en-US') : '---'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 text-xs font-bold">
                            {related?.name.charAt(0) || '?'}
                          </div>
                          <span className="font-bold text-slate-900 text-sm">{related?.name || t.unknown}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold",
                          t_item.type === 'sale' ? "bg-emerald-50 text-emerald-600" :
                          t_item.type === 'payment_in' ? "bg-blue-50 text-blue-600" :
                          t_item.type === 'purchase' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                        )}>
                          {translations[lang][t_item.type]}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-black text-slate-900 text-sm">
                        {formatNumber(t_item.amount, currency, lang)}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 max-w-xs truncate">
                        {t_item.notes || '---'}
                      </td>
                      <td className="px-6 py-4">
                        <button className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderInventory = () => {
    const filteredProducts = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={20} />
            <input 
              type="text" 
              placeholder={t.search} 
              className={cn(
                "w-full py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium",
                lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
              )}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => handleExportInventoryToExcel(filteredProducts, 'قائمة_المخزن')}
              className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              title={t.exportExcel}
            >
              <Download size={20} />
            </button>
            <button 
              onClick={() => setIsAddingProduct(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              {t.addProduct}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <div 
              key={p.id} 
              onClick={() => setSelectedProduct(p)}
              className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden group cursor-pointer hover:shadow-md transition-all"
            >
              <div className="h-40 bg-slate-100 flex items-center justify-center text-slate-300">
                <Package size={48} />
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h4 className="font-bold text-slate-900">{p.name}</h4>
                  <p className="text-xs text-slate-500">{p.category || t.unknown}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{t.price}</p>
                    <p className="font-black text-blue-600">{formatNumber(p.price, currency, lang)}</p>
                  </div>
                  <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{t.stock}</p>
                    <p className={cn(
                      "font-black",
                      p.stock < 10 ? "text-rose-600" : "text-slate-900"
                    )}>{p.stock} {t.piece}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(p.id);
                      setProductForm({
                        name: p.name,
                        category: p.category || '',
                        stock: p.stock,
                        price: p.price,
                        cost: p.cost
                      });
                      setIsAddingProduct(true);
                    }}
                    className="flex-1 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold text-sm hover:bg-blue-600 hover:text-white transition-all"
                  >
                    {t.edit}
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEntity('products', p.id, p.name);
                    }}
                    className="p-2 bg-slate-50 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderReports = () => {
    const filteredTransactions = transactions.filter(t => {
      const transactionDate = t.date instanceof Timestamp ? t.date.toDate() : null;
      if (!transactionDate) return false;

      // Date Range Filter
      if (reportStartDate) {
        const start = new Date(reportStartDate);
        if (transactionDate < start) return false;
      }
      if (reportEndDate) {
        const end = new Date(reportEndDate);
        end.setHours(23, 59, 59, 999); // Include the whole end day
        if (transactionDate > end) return false;
      }

      // Entity Filter
      if (reportFilterType !== 'all') {
        if (t.relatedType !== reportFilterType) return false;
        if (reportFilterId && t.relatedId !== reportFilterId) return false;
      }

      // Transaction Type Filter
      if (reportTransactionType !== 'all') {
        if (t.type !== reportTransactionType) return false;
      }

      // Search Filter
      if (searchTerm) {
        const related = t.relatedType === 'customer' 
          ? customers.find(c => c.id === t.relatedId) 
          : suppliers.find(s => s.id === t.relatedId);
        const searchStr = `${related?.name || ''} ${t.notes || ''} ${t.amount}`.toLowerCase();
        if (!searchStr.includes(searchTerm.toLowerCase())) return false;
      }

      return true;
    });

    const totalIn = filteredTransactions
      .filter(t => t.type === 'payment_in')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalOut = filteredTransactions
      .filter(t => t.type === 'payment_out')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalSales = filteredTransactions
      .filter(t => t.type === 'sale')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalPurchases = filteredTransactions
      .filter(t => t.type === 'purchase')
      .reduce((acc, t) => acc + t.amount, 0);

    const netCashFlow = totalIn - totalOut;
    const grossProfit = totalSales - totalPurchases;

    const chartData = [
      { name: translations[lang].sale, value: totalSales, color: '#10b981' },
      { name: translations[lang].purchase, value: totalPurchases, color: '#f43f5e' },
      { name: translations[lang].payment_in, value: totalIn, color: '#2563eb' },
      { name: translations[lang].payment_out, value: totalOut, color: '#4f46e5' },
    ].filter(d => d.value > 0);

    return (
      <div className="space-y-8">
        {/* Filters Panel */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Filter size={20} className="text-blue-600" />
              <h3 className="font-bold text-slate-900">{t.advancedReports}</h3>
            </div>
            <div className="relative w-full max-w-xs">
              <Search className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={18} />
              <input 
                type="text" 
                placeholder={t.search} 
                className={cn(
                  "w-full py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-xs font-medium",
                  lang === 'ar' ? "pr-10 pl-4" : "pl-10 pr-4"
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.fromDate}</label>
              <div className="relative">
                <Calendar className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={18} />
                <input 
                  type="date" 
                  className={cn(
                    "w-full py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                    lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                  )}
                  value={reportStartDate}
                  onChange={(e) => setReportStartDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.toDate}</label>
              <div className="relative">
                <Calendar className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={18} />
                <input 
                  type="date" 
                  className={cn(
                    "w-full py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                    lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                  )}
                  value={reportEndDate}
                  onChange={(e) => setReportEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.type}</label>
              <div className="relative">
                <select 
                  className={cn(
                    "w-full appearance-none py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                    lang === 'ar' ? "pr-4 pl-10" : "pl-4 pr-10"
                  )}
                  value={reportTransactionType}
                  onChange={(e) => setReportTransactionType(e.target.value as any)}
                >
                  <option value="all">{t.allTypes}</option>
                  <option value="sale">{t.sale}</option>
                  <option value="payment_in">{t.payment_in}</option>
                  <option value="purchase">{t.purchase}</option>
                  <option value="payment_out">{t.payment_out}</option>
                </select>
                <ChevronDown className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none", lang === 'ar' ? "left-4" : "right-4")} size={18} />
              </div>
            </div>

            <div className="space-y-2">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.relatedType}</label>
              <div className="relative">
                <select 
                  className={cn(
                    "w-full appearance-none py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                    lang === 'ar' ? "pr-4 pl-10" : "pl-4 pr-10"
                  )}
                  value={reportFilterType}
                  onChange={(e) => {
                    setReportFilterType(e.target.value as any);
                    setReportFilterId('');
                  }}
                >
                  <option value="all">{t.all}</option>
                  <option value="customer">{t.customer}</option>
                  <option value="supplier">{t.supplier}</option>
                </select>
                <ChevronDown className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none", lang === 'ar' ? "left-4" : "right-4")} size={18} />
              </div>
            </div>

            {reportFilterType !== 'all' && (
              <div className="space-y-2">
                <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>
                  {reportFilterType === 'customer' ? t.customerName : t.supplierName}
                </label>
                <div className="relative">
                  <select 
                    className={cn(
                      "w-full appearance-none py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                      lang === 'ar' ? "pr-4 pl-10" : "pl-4 pr-10"
                    )}
                    value={reportFilterId}
                    onChange={(e) => setReportFilterId(e.target.value)}
                  >
                    <option value="">{t.select}...</option>
                    {reportFilterType === 'customer' 
                      ? [...customers].sort((a, b) => a.name.localeCompare(b.name)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                      : [...suppliers].sort((a, b) => a.name.localeCompare(b.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                    }
                  </select>
                  <ChevronDown className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none", lang === 'ar' ? "left-4" : "right-4")} size={18} />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button 
              onClick={() => {
                setReportStartDate('');
                setReportEndDate('');
                setReportFilterType('all');
                setReportFilterId('');
                setReportTransactionType('all');
                setSearchTerm('');
              }}
              className="text-slate-400 hover:text-rose-600 text-xs font-bold transition-colors"
            >
              {t.resetFilters}
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title={t.totalSales} 
            value={formatNumber(totalSales, currency, lang)} 
            icon={TrendingUp} 
            color="bg-emerald-500"
          />
          <StatCard 
            title={t.totalPurchases} 
            value={formatNumber(totalPurchases, currency, lang)} 
            icon={TrendingDown} 
            color="bg-rose-500"
          />
          <StatCard 
            title={t.estimatedProfit} 
            value={formatNumber(grossProfit, currency, lang)} 
            icon={BarChart3} 
            color={grossProfit >= 0 ? "bg-blue-600" : "bg-rose-600"}
          />
          <StatCard 
            title={t.netCashFlow} 
            value={formatNumber(netCashFlow, currency, lang)} 
            icon={Wallet} 
            color={netCashFlow >= 0 ? "bg-indigo-600" : "bg-amber-600"}
          />
        </div>

        {/* Visual Insights */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-6">{t.filteredAnalysis}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      cursor={{ fill: '#f8fafc' }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center">
              <h3 className={cn("font-bold text-slate-900 mb-6 w-full", lang === 'ar' ? "text-right" : "text-left")}>{t.transactionDistribution}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {chartData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs font-bold text-slate-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Filtered Transactions Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">{t.filteredTransactions} ({filteredTransactions.length})</h3>
            <button 
              onClick={() => handleExportToExcel(filteredTransactions, 'تقرير_العمليات')}
              className="flex items-center gap-2 text-blue-600 text-sm font-bold hover:bg-blue-50 px-4 py-2 rounded-xl transition-all"
            >
              <Download size={18} />
              {t.exportExcel}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className={cn("w-full", lang === 'ar' ? "text-right" : "text-left")}>
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <th className="px-6 py-4">{t.date}</th>
                  <th className="px-6 py-4">{t.relatedType}</th>
                  <th className="px-6 py-4">{t.type}</th>
                  <th className="px-6 py-4">{t.amount}</th>
                  <th className="px-6 py-4">{t.notes}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((t_item) => {
                    const related = t_item.relatedType === 'customer' 
                      ? customers.find(c => c.id === t_item.relatedId) 
                      : suppliers.find(s => s.id === t_item.relatedId);
                    
                    return (
                      <tr 
                        key={t_item.id} 
                        onClick={() => setSelectedTransaction(t_item)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {t_item.date instanceof Timestamp ? t_item.date.toDate().toLocaleDateString(lang === 'ar' ? 'ar-YE' : 'en-US') : '---'}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900 text-sm">
                          {related?.name || t.unknown}
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold",
                            t_item.type === 'sale' ? "bg-emerald-50 text-emerald-600" :
                            t_item.type === 'payment_in' ? "bg-blue-50 text-blue-600" :
                            t_item.type === 'purchase' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
                          )}>
                            {translations[lang][t_item.type]}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-black text-slate-900 text-sm">
                          {formatNumber(t_item.amount, currency, lang)}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {t_item.notes || '---'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">
                      {t.noTransactions}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderModalContent = () => {
    if (isAddingCustomer) {
      return (
        <form onSubmit={handleAddCustomer} className="p-8 space-y-4">
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.customerName}</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={customerForm.name}
              onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.phone}</label>
              <input 
                type="text" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                value={customerForm.phone}
                onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.customerType}</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                value={customerForm.type}
                onChange={(e) => setCustomerForm({ ...customerForm, type: e.target.value as any })}
              >
                <option value="yemeni">{t.yemeni}</option>
                <option value="saudi">{t.saudi}</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.address}</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={customerForm.address}
              onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
            />
          </div>
          {!editingId && (
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.openingBalance}</label>
              <NumericInput 
                value={customerForm.balance}
                onChange={(val) => setCustomerForm({ ...customerForm, balance: val })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          )}
          <button 
            disabled={isSubmitting}
            type="submit"
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
          >
            {isSubmitting ? t.saving : (editingId ? t.update : t.addCustomer)}
          </button>
        </form>
      );
    }

    if (isAddingSupplier) {
      return (
        <form onSubmit={handleAddSupplier} className="p-8 space-y-4">
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.supplierName}</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={supplierForm.name}
              onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.phone}</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={supplierForm.phone}
              onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
            />
          </div>
          {!editingId && (
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.openingBalance}</label>
              <NumericInput 
                value={supplierForm.balance}
                onChange={(val) => setSupplierForm({ ...supplierForm, balance: val })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          )}
          <button 
            disabled={isSubmitting}
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50"
          >
            {isSubmitting ? t.saving : (editingId ? t.update : t.addSupplier)}
          </button>
        </form>
      );
    }

    if (isAddingProduct) {
      return (
        <form onSubmit={handleAddProduct} className="p-8 space-y-4">
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.productName}</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.category}</label>
            <input 
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.stock}</label>
              <NumericInput 
                value={productForm.stock}
                onChange={(val) => setProductForm({ ...productForm, stock: Number(val) })}
                className="py-3 text-lg"
                placeholder={t.placeholderStock}
                lang={lang}
              />
            </div>
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.price}</label>
              <NumericInput 
                value={productForm.price}
                onChange={(val) => setProductForm({ ...productForm, price: Number(val) })}
                className="py-3 text-lg"
                placeholder={t.placeholderPrice}
                currencySymbol={translations[lang][currency === 'YER' ? 'yer_sym' : 'sar_sym']}
                lang={lang}
              />
            </div>
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.cost}</label>
              <NumericInput 
                value={productForm.cost}
                onChange={(val) => setProductForm({ ...productForm, cost: Number(val) })}
                className="py-3 text-lg"
                placeholder={t.placeholderCost}
                currencySymbol={translations[lang][currency === 'YER' ? 'yer_sym' : 'sar_sym']}
                lang={lang}
              />
            </div>
          </div>
          <button 
            disabled={isSubmitting}
            type="submit"
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {isSubmitting ? t.saving : (editingId ? t.updateProduct : t.addProduct)}
          </button>
        </form>
      );
    }

    if (isAddingTransaction) {
      return (
        <form onSubmit={handleAddTransaction} className="p-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.type}</label>
              <select 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                value={transactionForm.type}
                onChange={(e) => {
                  const type = e.target.value as any;
                  setTransactionForm({ 
                    ...transactionForm, 
                    type, 
                    relatedType: (type === 'sale' || type === 'payment_in') ? 'customer' : 'supplier',
                    relatedId: ''
                  });
                }}
              >
                <option value="sale">{t.sale} ({t.customer})</option>
                <option value="payment_in">{t.payment_in} ({t.fromCustomer})</option>
                <option value="purchase">{t.purchase} ({t.fromSupplier})</option>
                <option value="payment_out">{t.payment_out} ({t.toSupplier})</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.date}</label>
              <input 
                type="date" 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                value={transactionForm.date}
                onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>
              {transactionForm.relatedType === 'customer' ? t.customer : t.supplier}
            </label>
            <select 
              required
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              value={transactionForm.relatedId}
              onChange={(e) => setTransactionForm({ ...transactionForm, relatedId: e.target.value })}
            >
              <option value="">{t.select}...</option>
              {transactionForm.relatedType === 'customer' 
                ? customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                : suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
              }
            </select>
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.amount}</label>
            <NumericInput 
              required
              value={transactionForm.amount}
              onChange={(val) => setTransactionForm({ ...transactionForm, amount: Number(val) })}
              currencySymbol={translations[lang][currency === 'YER' ? 'yer_sym' : 'sar_sym']}
              lang={lang}
            />
          </div>
          <div className="space-y-1">
            <label className={cn("text-xs font-bold text-slate-500", lang === 'ar' ? "pr-1" : "pl-1")}>{t.notes}</label>
            <textarea 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm min-h-[80px]"
              value={transactionForm.notes}
              onChange={(e) => setTransactionForm({ ...transactionForm, notes: e.target.value })}
            />
          </div>
          <button 
            disabled={isSubmitting}
            type="submit"
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50"
          >
            {isSubmitting ? t.saving : (editingId ? t.updateTransaction : t.addTransaction)}
          </button>
        </form>
      );
    }

    if (selectedTransaction) {
      const related = selectedTransaction.relatedType === 'customer' 
        ? customers.find(c => c.id === selectedTransaction.relatedId) 
        : suppliers.find(s => s.id === selectedTransaction.relatedId);

      return (
        <div className="p-8 space-y-6">
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.transactionId}</p>
              <p className="text-xs font-mono text-slate-500">{selectedTransaction.id}</p>
            </div>
            <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.date}</p>
              <p className="text-sm font-bold text-slate-900">
                {selectedTransaction.date instanceof Timestamp ? selectedTransaction.date.toDate().toLocaleDateString(lang === 'ar' ? 'ar-YE' : 'en-US') : '---'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase">{t.type}</p>
              <span className={cn(
                "inline-block px-3 py-1 rounded-full text-[10px] font-bold",
                selectedTransaction.type === 'sale' ? "bg-emerald-50 text-emerald-600" :
                selectedTransaction.type === 'payment_in' ? "bg-blue-50 text-blue-600" :
                selectedTransaction.type === 'purchase' ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"
              )}>
                {translations[lang][selectedTransaction.type]}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase">{t.totalAmount}</p>
              <p className="font-black text-blue-600 text-xl">{formatNumber(selectedTransaction.amount, currency, lang)}</p>
            </div>
          </div>

          <div className="space-y-1 pt-4 border-t border-slate-50">
            <p className="text-xs font-bold text-slate-400 uppercase">
              {selectedTransaction.relatedType === 'customer' ? t.customer : t.supplier}
            </p>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                {selectedTransaction.relatedType === 'customer' ? <Users size={20} /> : <Truck size={20} />}
              </div>
              <div>
                <p className="font-bold text-slate-900">{related?.name || t.unknown}</p>
                <p className="text-xs text-slate-500">{related?.phone || t.noPhone}</p>
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-4 border-t border-slate-50">
            <p className="text-xs font-bold text-slate-400 uppercase">{t.notes}</p>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap italic">
                {selectedTransaction.notes || t.noNotes}
              </p>
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={resetForms}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              {t.close}
            </button>
          </div>
        </div>
      );
    }

    if (selectedProduct) {
      return (
        <div className={cn("p-8 space-y-6", lang === 'ar' ? "text-right" : "text-left")} dir={lang === 'ar' ? "rtl" : "ltr"}>
          <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm">
              <Package size={32} />
            </div>
            <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.productId}</p>
              <p className="text-xs font-mono text-slate-500">{selectedProduct.id}</p>
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl font-black text-slate-900">{selectedProduct.name}</h3>
            <p className="text-slate-500 font-medium">{selectedProduct.category || t.unknown}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.stock}</p>
              <p className={cn(
                "text-lg font-black",
                selectedProduct.stock < 10 ? "text-rose-600" : "text-slate-900"
              )}>{selectedProduct.stock}</p>
              <p className="text-[10px] text-slate-400">{t.piece}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.price}</p>
              <p className="text-lg font-black text-blue-600">{formatNumber(selectedProduct.price, currency, lang)}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{t.cost}</p>
              <p className="text-lg font-black text-amber-600">{formatNumber(selectedProduct.cost, currency, lang)}</p>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between">
            <div className={cn(lang === 'ar' ? "text-right" : "text-left")}>
              <p className="text-[10px] font-bold text-blue-400 uppercase">{t.totalValue}</p>
              <p className="text-xl font-black text-blue-700">{formatNumber(selectedProduct.stock * selectedProduct.price, currency, lang)}</p>
            </div>
            <div className={cn(lang === 'ar' ? "text-left" : "text-right")}>
              <p className="text-[10px] font-bold text-blue-400 uppercase">{t.expectedProfit}</p>
              <p className="text-sm font-bold text-blue-600">
                {formatNumber((selectedProduct.price - selectedProduct.cost) * selectedProduct.stock, currency, lang)}
              </p>
            </div>
          </div>

          <div className="pt-4">
            <button 
              onClick={resetForms}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
            >
              {t.close}
            </button>
          </div>
        </div>
      );
    }
    return null;
  };

  const handleSaveSettings = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setSaveStatus('idle');
    try {
      await setDoc(doc(db, 'settings', 'reports'), {
        ...reportSettings,
        updatedAt: serverTimestamp()
      });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderSettings = () => {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Localization & Currency Settings */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <Globe size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">{t.language} & {t.currency}</h3>
              <p className="text-slate-500 text-sm">{t.customizeLocalization}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className={cn("text-xs font-bold text-slate-500 flex items-center gap-2", lang === 'ar' ? "pr-1" : "pl-1")}>
                <Languages size={14} />
                {t.language}
              </label>
              <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100">
                <button
                  onClick={() => setLang('ar')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                    lang === 'ar' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {t.arabic}
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                    lang === 'en' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {t.english}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label className={cn("text-xs font-bold text-slate-500 flex items-center gap-2", lang === 'ar' ? "pr-1" : "pl-1")}>
                <Coins size={14} />
                {t.currency}
              </label>
              <div className="flex bg-slate-50 p-1 rounded-2xl border border-slate-100">
                <button
                  onClick={() => setCurrency('YER')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                    currency === 'YER' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {t.yemeni}
                </button>
                <button
                  onClick={() => setCurrency('SAR')}
                  className={cn(
                    "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                    currency === 'SAR' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {t.saudi}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <Mail size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">{t.emailReports}</h3>
              <p className="text-slate-500 text-sm">{t.emailReportsDesc}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="space-y-1">
                <p className="font-bold text-slate-900">{t.enableReports}</p>
                <p className="text-xs text-slate-500">{t.reportsScheduleDesc}</p>
              </div>
              <button 
                onClick={() => setReportSettings({ ...reportSettings, enabled: !reportSettings.enabled })}
                className={cn(
                  "w-14 h-8 rounded-full transition-all relative",
                  reportSettings.enabled ? "bg-blue-600" : "bg-slate-300"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-sm",
                  reportSettings.enabled ? (lang === 'ar' ? "right-7" : "left-7") : (lang === 'ar' ? "right-1" : "left-1")
                )} />
              </button>
            </div>

            <div className={cn("space-y-8 transition-all", !reportSettings.enabled && "opacity-50 pointer-events-none")}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 pr-1">{t.frequency}</label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none pr-4 pl-10 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium"
                      value={reportSettings.frequency}
                      onChange={(e) => setReportSettings({ ...reportSettings, frequency: e.target.value as any })}
                    >
                      <option value="daily">{t.daily}</option>
                      <option value="weekly">{t.weekly}</option>
                    </select>
                    <ChevronDown className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none", lang === 'ar' ? "left-4" : "right-4")} size={18} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 pr-1">{t.recipientEmail}</label>
                  <div className="relative">
                    <Mail className={cn("absolute top-1/2 -translate-y-1/2 text-slate-400", lang === 'ar' ? "right-4" : "left-4")} size={18} />
                    <input 
                      type="email" 
                      placeholder="example@mail.com"
                      className={cn(
                        "w-full py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm font-medium",
                        lang === 'ar' ? "pr-12 pl-4" : "pl-12 pr-4"
                      )}
                      value={reportSettings.email}
                      onChange={(e) => setReportSettings({ ...reportSettings, email: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-500 pr-1">{t.includeSections}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { id: 'includeSales', label: t.sales, icon: TrendingUp },
                    { id: 'includePurchases', label: t.purchases, icon: TrendingDown },
                    { id: 'includePayments', label: t.payments, icon: Wallet },
                    { id: 'includeInventory', label: t.inventorySection, icon: Package }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setReportSettings({ ...reportSettings, [item.id]: !(reportSettings as any)[item.id] })}
                      className={cn(
                        "flex flex-col items-center gap-3 p-4 rounded-3xl border transition-all",
                        (reportSettings as any)[item.id] 
                          ? "bg-blue-50 border-blue-200 text-blue-600" 
                          : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                      )}
                    >
                      <item.icon size={24} />
                      <span className="text-xs font-bold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {saveStatus === 'success' && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-emerald-600 font-bold text-sm flex items-center gap-2"
                >
                  <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse" />
                  {t.settingsSaved}
                </motion.div>
              )}
              {saveStatus === 'error' && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-rose-600 font-bold text-sm flex items-center gap-2"
                >
                  <AlertCircle size={16} />
                  {t.settingsError}
                </motion.div>
              )}
            </div>
            <button 
              onClick={handleSaveSettings}
              disabled={isSubmitting}
              className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? t.saving : t.saveSettings}
            </button>
          </div>
        </div>

        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-start gap-4">
          <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
            <Info size={20} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-900">{t.technicalNote}</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              {t.technicalNoteDesc}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return renderDashboard();
      case 'customers': return renderCustomers();
      case 'suppliers': return renderSuppliers();
      case 'transactions': return renderTransactions();
      case 'inventory': return renderInventory();
      case 'reports': return renderReports();
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  };

  const viewTitles: Record<View, string> = {
    dashboard: t.dashboard,
    customers: t.customers,
    suppliers: t.suppliers,
    transactions: t.transactions,
    inventory: t.inventory,
    reports: t.reports,
    settings: t.settings
  };

  return (
    <div className={cn("min-h-screen bg-slate-50 flex", lang === 'ar' ? "text-right" : "text-left")} dir={lang === 'ar' ? "rtl" : "ltr"}>
      {/* Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:sticky top-0 h-screen w-72 bg-white z-50 transition-transform duration-300 lg:translate-x-0",
        lang === 'ar' ? "border-l border-slate-100" : "border-r border-slate-100",
        sidebarOpen ? "translate-x-0" : (lang === 'ar' ? "translate-x-full" : "-translate-x-full")
      )}>
        <div className="p-8 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <Receipt size={24} />
            </div>
            <h1 className="text-xl font-black text-slate-900">{t.appTitle}</h1>
          </div>

          <nav className="flex-1 space-y-2">
            <SidebarItem 
              icon={LayoutDashboard} 
              label={t.dashboard} 
              active={activeView === 'dashboard'} 
              onClick={() => { setActiveView('dashboard'); setSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Users} 
              label={t.customers} 
              active={activeView === 'customers'} 
              onClick={() => { setActiveView('customers'); setSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Truck} 
              label={t.suppliers} 
              active={activeView === 'suppliers'} 
              onClick={() => { setActiveView('suppliers'); setSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Receipt} 
              label={t.transactions} 
              active={activeView === 'transactions'} 
              onClick={() => { setActiveView('transactions'); setSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={Package} 
              label={t.inventory} 
              active={activeView === 'inventory'} 
              onClick={() => { setActiveView('inventory'); setSidebarOpen(false); }} 
            />
            <SidebarItem 
              icon={BarChart3} 
              label={t.reports} 
              active={activeView === 'reports'} 
              onClick={() => { setActiveView('reports'); setSidebarOpen(false); }} 
            />
          </nav>

          <div className="pt-8 border-t border-slate-50 space-y-2">
            <SidebarItem 
              icon={Settings} 
              label={t.settings} 
              active={activeView === 'settings'} 
              onClick={() => { setActiveView('settings'); setSidebarOpen(false); }} 
            />
            <button
              onClick={logout}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-all duration-200 group",
                lang === 'ar' ? "text-right" : "text-left"
              )}
            >
              <LogOut size={20} className={cn("transition-transform", lang === 'ar' ? "group-hover:translate-x-1" : "group-hover:-translate-x-1")} />
              <span className="font-bold text-sm">{t.logout}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-xl font-black text-slate-900">{viewTitles[activeView]}</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={cn("hidden md:flex flex-col", lang === 'ar' ? "text-left" : "text-right")}>
              <span className="text-sm font-bold text-slate-900">{user.displayName}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {isAdmin ? t.admin : t.user}
              </span>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-full border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon size={20} className="text-slate-400" />
              )}
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="p-8 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Modals (Simplified for now) */}
      <AnimatePresence>
        {(isAddingCustomer || isAddingSupplier || isAddingTransaction || isAddingProduct || selectedTransaction) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={resetForms}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900">
                  {selectedTransaction ? t.transactions : (
                    editingId ? t.edit : (
                      isAddingCustomer ? t.addCustomer : 
                      isAddingSupplier ? t.addSupplier : 
                      isAddingTransaction ? t.addTransaction : t.addProduct
                    )
                  )}
                </h3>
                <button 
                  onClick={resetForms}
                  className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl"
                >
                  <X size={24} />
                </button>
              </div>
              {renderModalContent()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.show && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm({ ...deleteConfirm, show: false })}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden p-8 text-center"
            >
              <div className="w-20 h-20 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">{t.confirmDeleteTitle}</h3>
              <p className="text-slate-500 text-sm mb-8">
                {t.confirmDeleteMsg} <span className="font-bold text-slate-900">"{deleteConfirm.name}"</span>؟ {t.irreversible}
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDelete}
                  disabled={isSubmitting}
                  className="w-full bg-rose-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? t.saving : t.yesDelete}
                </button>
                <button 
                  onClick={() => setDeleteConfirm({ ...deleteConfirm, show: false })}
                  className="w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  {t.cancel}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
};

export default App;
