import React from 'react';
import { 
  User, 
  Shield, 
  Database, 
  Moon, 
  Globe, 
  HelpCircle, 
  LogOut, 
  ChevronLeft,
  Smartphone,
  Bell,
  Lock
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';

interface SettingsProps {
  user: UserProfile | null;
  onLogout: () => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onLogout }) => {
  const SettingItem = ({ icon: Icon, title, subtitle, action, color }: { icon: any, title: string, subtitle: string, action?: any, color: string }) => (
    <motion.div 
      whileHover={{ x: -5 }}
      className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className={cn("p-3 rounded-xl", color)}>
          <Icon size={20} className="text-white" />
        </div>
        <div>
          <h4 className="font-bold text-slate-900">{title}</h4>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
      </div>
      <ChevronLeft size={20} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
    </motion.div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">الإعدادات</h2>
        <p className="text-slate-500">إدارة حسابك وتفضيلات التطبيق</p>
      </div>

      {/* Profile Card */}
      {user && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold text-3xl shadow-lg shadow-blue-200">
            {user.displayName.charAt(0)}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-900">{user.displayName}</h3>
            <p className="text-slate-500">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-wider">
              <Shield size={12} />
              {user.role === 'admin' ? 'مدير النظام' : 'موظف'}
            </div>
          </div>
          <button className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-all font-medium">
            تعديل الملف
          </button>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* App Settings */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-2">
          <h3 className="font-bold text-slate-900 px-4 mb-4">تفضيلات التطبيق</h3>
          <SettingItem 
            icon={Moon} 
            title="الوضع الليلي" 
            subtitle="تبديل بين المظهر الفاتح والداكن" 
            color="bg-slate-800"
          />
          <SettingItem 
            icon={Globe} 
            title="اللغة" 
            subtitle="العربية (المملكة العربية السعودية)" 
            color="bg-blue-500"
          />
          <SettingItem 
            icon={Bell} 
            title="الإشعارات" 
            subtitle="إدارة تنبيهات الديون والعمليات" 
            color="bg-amber-500"
          />
        </div>

        {/* Security & Data */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-2">
          <h3 className="font-bold text-slate-900 px-4 mb-4">الأمان والبيانات</h3>
          <SettingItem 
            icon={Lock} 
            title="كلمة المرور" 
            subtitle="تغيير كلمة المرور الخاصة بك" 
            color="bg-rose-500"
          />
          <SettingItem 
            icon={Database} 
            title="النسخ الاحتياطي" 
            subtitle="مزامنة البيانات مع السحابة" 
            color="bg-emerald-500"
          />
          <SettingItem 
            icon={Smartphone} 
            title="الأجهزة المرتبطة" 
            subtitle="إدارة الأجهزة التي تستخدم حسابك" 
            color="bg-indigo-500"
          />
        </div>
      </div>

      {/* Support & Logout */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-2">
        <SettingItem 
          icon={HelpCircle} 
          title="مركز المساعدة" 
          subtitle="تواصل مع الدعم الفني للمعمل" 
          color="bg-slate-400"
        />
        <button
          onClick={onLogout}
          className="flex items-center justify-between p-4 w-full hover:bg-red-50 rounded-2xl transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-600 rounded-xl">
              <LogOut size={20} className="text-white" />
            </div>
            <div className="text-right">
              <h4 className="font-bold text-red-600">تسجيل الخروج</h4>
              <p className="text-sm text-red-400">الخروج من حسابك الحالي</p>
            </div>
          </div>
          <ChevronLeft size={20} className="text-red-200 group-hover:text-red-400 transition-colors" />
        </button>
      </div>

      <div className="text-center text-slate-400 text-sm">
        <p>إصدار التطبيق 1.0.0</p>
        <p>© 2026 معمل 7 أكتوبر للملابس الجملة</p>
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export default Settings;
