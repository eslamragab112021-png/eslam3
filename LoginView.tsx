import React, { useState, useEffect } from 'react';
import { AppSettings } from '../types';
import { Shield, User, Key, ArrowRight, Lock, Clock, Calendar, Languages } from 'lucide-react';
import { Language, translations } from '../lib/locale';

interface LoginViewProps {
  settings: AppSettings;
  onLogin: (role: 'admin' | 'supervisor' | 'employee') => void;
}

export default function LoginView({ settings, onLogin }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<'admin' | 'supervisor' | 'employee'>('admin');
  const [password, setPassword] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');
  
  // Language State
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('ps_language') as Language) || 'ar';
  });

  const isRtl = lang === 'ar';

  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    localStorage.setItem('ps_language', nextLang);
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true }));
      setDateStr(now.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lang]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(selectedRole);
  };

  const getRoleName = (role: string) => {
    if (lang === 'ar') {
      switch (role) {
        case 'admin': return 'مدير النظام (كامل الصلاحيات)';
        case 'supervisor': return 'مشرف العمليات (صلاحيات متوسطة)';
        case 'employee': return 'موظف إدخال وطباعة (عرض واستيراد)';
        default: return '';
      }
    } else {
      switch (role) {
        case 'admin': return 'System Administrator (Full privileges)';
        case 'supervisor': return 'Operations Supervisor (Medium privileges)';
        case 'employee': return 'Operation Clerk (Data entry & print)';
        default: return '';
      }
    }
  };

  return (
    <div 
      className="min-h-screen bg-cover bg-center flex flex-col text-white relative font-sans antialiased select-none"
      style={{ backgroundImage: `url(${settings.loginBgUrl || 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?q=80&w=1470&auto=format&fit=crop'})` }}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Overlay to ensure legibility */}
      <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs"></div>

      {/* TOP DEKSTOP STATUS */}
      <header className={`p-6 relative z-10 flex items-center justify-between no-print ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Company and logo */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-200 font-bold">{settings.companyName}</span>
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-sm">
            {settings.logoCustom ? (
              <img src={settings.logoCustom} alt="Logo" className="w-5 h-5 object-contain" />
            ) : (
              settings.logoEmoji || '📦'
            )}
          </div>
        </div>

        {/* SQLite status & Lang */}
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer text-brand-green-400"
          >
            <Languages size={14} />
            <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs text-slate-300 font-semibold tracking-wide">SQLite Active</span>
          </div>
        </div>

      </header>

      {/* CENTER CLOCK & DATE (When locked) */}
      {!showForm ? (
        <div 
          onClick={() => setShowForm(true)}
          className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 text-center cursor-pointer hover:bg-white/5 transition-all"
        >
          <div className="space-y-3 animate-fade-in">
            <h1 className="text-7xl md:text-8xl font-black font-mono tracking-tight drop-shadow-lg">{timeStr}</h1>
            <p className="text-lg md:text-xl text-slate-200 font-semibold drop-shadow-md">{dateStr}</p>
            <div className="pt-8 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center border border-white/20 animate-bounce">
                <Lock size={20} className="text-white" />
              </div>
              <span className="text-xs text-slate-300 font-bold block mt-1">
                {isRtl ? 'انقر في أي مكان لفتح قفل الشاشة والولوج للبرنامج' : 'Click anywhere to unlock system dashboard and log in'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* LOGIN FORM / ROLE SELECT */
        <div className="flex-1 flex items-center justify-center p-4 relative z-10 animate-fade-in">
          <div className={`w-full max-w-md bg-slate-900/80 backdrop-blur-lg border border-white/10 p-6 md:p-8 rounded-2xl shadow-2xl ${isRtl ? 'text-right' : 'text-left'}`}>
            
            <div className="text-center space-y-3 mb-6">
              {/* Company Logo representation */}
              <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-2xl mx-auto flex items-center justify-center text-3xl font-extrabold shadow-md">
                {settings.logoCustom ? (
                  <img src={settings.logoCustom} alt="Logo" className="w-10 h-10 object-contain" />
                ) : (
                  settings.logoEmoji || '📦'
                )}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">{settings.companyName}</h2>
                <p className="text-xs text-brand-green-400 font-bold tracking-widest mt-1">{settings.slogan}</p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Select User Profile / Role */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  {isRtl ? 'اختر حساب المستخدم والصلاحيات' : 'Select user account privileges'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('admin')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${selectedRole === 'admin' ? 'bg-emerald-500/20 text-brand-green-400 border-brand-green-500/50 font-black' : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                  >
                    <Shield size={16} />
                    <span className="text-[10px]">{isRtl ? 'مدير النظام' : 'Admin'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('supervisor')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${selectedRole === 'supervisor' ? 'bg-emerald-500/20 text-brand-green-400 border-brand-green-500/50 font-black' : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                  >
                    <User size={16} />
                    <span className="text-[10px]">{isRtl ? 'مشرف' : 'Supervisor'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('employee')}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${selectedRole === 'employee' ? 'bg-emerald-500/20 text-brand-green-400 border-brand-green-500/50 font-black' : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                  >
                    <User size={16} />
                    <span className="text-[10px]">{isRtl ? 'موظف' : 'Clerk'}</span>
                  </button>
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">
                    {isRtl ? 'ملاحظة: اضغط دخول مباشرة لتجاوز الأمان' : 'Tip: click login directly to bypass password'}
                  </span>
                  <label className="text-xs font-bold text-slate-300 block">
                    {isRtl ? 'كلمة المرور المشفرة' : 'Encrypted Password'}
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pr-3 pl-3 text-xs outline-none focus:border-brand-green-400 text-slate-100"
                  />
                  <Key size={14} className={`absolute ${isRtl ? 'left-3' : 'right-3'} top-3.5 text-slate-500`} />
                </div>
              </div>

              {/* Action Buttons */}
              <div className={`flex items-center justify-between gap-3 pt-3 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  {isRtl ? 'قفل الشاشة' : 'Lock Screen'}
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{isRtl ? 'ولوج آمن للبرنامج' : 'Secure Login'}</span>
                  <ArrowRight size={14} className={isRtl ? 'rotate-0' : 'rotate-180'} />
                </button>
              </div>

              <div className="text-center pt-3 border-t border-slate-800 mt-2">
                <span className="text-[10px] text-slate-500 font-semibold block">
                  {isRtl ? 'الحساب المختار:' : 'Selected Account:'} {getRoleName(selectedRole)}
                </span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER COURIER SUITE CREDIT */}
      <footer className="p-6 relative z-10 text-center text-[10px] text-slate-500">
        <p>© 2026 {settings.companyName}. {isRtl ? 'جميع الحقوق محفوظة لنسخة سطح المكتب.' : 'All rights reserved. Professional Desktop Shipping SaaS.'}</p>
      </footer>
    </div>
  );
}
