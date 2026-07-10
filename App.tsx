import React, { useState, useEffect } from 'react';
import { db } from './lib/db';
import { Shipment, Company, ActivityLog, AppSettings, Driver, Vehicle } from './types';
import { downloadExcelTemplate } from './data';
import { Language, translations } from './lib/locale';

// Component Views
import DashboardView from './components/DashboardView';
import CompaniesView from './components/CompaniesView';
import ImportView from './components/ImportView';
import PrintView from './components/PrintView';
import LogsView from './components/LogsView';
import SettingsView from './components/SettingsView';
import FleetView from './components/FleetView';
import SqlConsole from './components/SqlConsole';
import OnboardingView from './components/OnboardingView';
import LoginView from './components/LoginView';
import BranchesView from './components/BranchesView';
import PaymentsView from './components/PaymentsView';
import TrackingView from './components/TrackingView';
import ReportsView from './components/ReportsView';

// Icons
import { 
  LayoutDashboard, 
  Users, 
  FileSpreadsheet, 
  Printer, 
  History, 
  Settings as SettingsIcon, 
  X, 
  Minus, 
  Square, 
  Search, 
  Database, 
  LogOut, 
  Check, 
  Terminal, 
  AlertCircle, 
  Sparkles,
  RefreshCw,
  Lock,
  Truck,
  Moon,
  Sun,
  Building2,
  CreditCard,
  BarChart3,
  QrCode,
  Languages,
  Activity
} from 'lucide-react';

export default function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<string>('dashboard');

  // Language & Internationalization
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('ps_language') as Language) || 'ar';
  });

  const toggleLanguage = () => {
    const nextLang = lang === 'ar' ? 'en' : 'ar';
    setLang(nextLang);
    localStorage.setItem('ps_language', nextLang);
  };
  
  // Core Data State
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings>(db.getSettings());
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  
  // User Authentication & Roles
  const [currentUserRole, setCurrentUserRole] = useState<'admin' | 'supervisor' | 'employee' | null>(null);

  // Dark Mode States
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('ps_dark_mode') === 'true';
  });

  const toggleDarkMode = () => {
    const nextVal = !isDarkMode;
    setIsDarkMode(nextVal);
    localStorage.setItem('ps_dark_mode', String(nextVal));
    if (nextVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // App system indicators
  const [isSystemOnline, setIsSystemOnline] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [desktopNotice, setDesktopNotice] = useState<string | null>(null);

  // Helper to adjust color hex brightness (for creating custom theme gradients)
  const adjustColorHex = (hex: string, percent: number) => {
    try {
      let num = parseInt(hex.replace("#", ""), 16);
      let amt = Math.round(2.55 * percent);
      let R = (num >> 16) + amt;
      let G = (num >> 8 & 0x00FF) + amt;
      let B = (num & 0x0000FF) + amt;
      R = R < 255 ? R < 0 ? 0 : R : 255;
      G = G < 255 ? G < 0 ? 0 : G : 255;
      B = B < 255 ? B < 0 ? 0 : B : 255;
      return "#" + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    } catch (e) {
      return hex;
    }
  };

  // Dynamically apply dynamic white-label brand colors to Tailwind CSS variables
  useEffect(() => {
    if (appSettings) {
      const primary = appSettings.primaryColor || '#1a2b4e';
      const secondary = appSettings.secondaryColor || '#2e7d32';

      document.documentElement.style.setProperty('--primary-color', primary);
      document.documentElement.style.setProperty('--primary-dark', adjustColorHex(primary, -15));
      document.documentElement.style.setProperty('--primary-light', adjustColorHex(primary, 10));
      document.documentElement.style.setProperty('--primary-lighter', adjustColorHex(primary, 20));

      document.documentElement.style.setProperty('--secondary-color', secondary);
      document.documentElement.style.setProperty('--secondary-dark', adjustColorHex(secondary, -15));
      document.documentElement.style.setProperty('--secondary-light', adjustColorHex(secondary, 15));
      
      // Update browser tab title dynamically for full White Label experience
      document.title = `${appSettings.brandName || appSettings.companyName || 'تطبيق الشحن المتكامل'} - لوحة التحكم المكتبي`;
    }
  }, [appSettings]);

  // Initialize and load data on boot
  useEffect(() => {
    loadDatabaseState();
  }, []);

  const loadDatabaseState = () => {
    setShipments(db.getShipments());
    setCompanies(db.getCompanies());
    setAppSettings(db.getSettings());
    setActivityLogs(db.getActivityLogs());
    setDrivers(db.getDrivers());
    setVehicles(db.getVehicles());
  };

  const handleOnboardingComplete = (settings: AppSettings) => {
    db.saveSettings(settings);
    setAppSettings(settings);
    setCurrentUserRole('admin');
    showNotice("تم تفعيل هوية وإعدادات الشركة بنجاح! مرحباً بك.");
  };

  // --- ACTIONS ---

  // Triggered when a new batch of shipments is successfully imported from Excel
  const handleImportComplete = (imported: Shipment[]) => {
    const updated = db.addMultipleShipments(imported);
    setShipments(updated);
    setCurrentView('print'); // Automatically navigate to print preview
  };

  // Triggered when companies CRUD operations succeed
  const handleSaveCompany = (company: Company) => {
    const updated = db.saveCompany(company);
    setCompanies(updated);
    showNotice(`تم حفظ بيانات العميل: ${company.name}`);
  };

  const handleDeleteCompany = (id: string) => {
    const updated = db.deleteCompany(id);
    setCompanies(updated);
    showNotice("تم حذف الشركة بنجاح.");
  };

  // Drivers CRUD Handlers
  const handleSaveDriver = (driver: Driver) => {
    const updated = db.saveDriver(driver);
    setDrivers(updated);
    showNotice(`تم حفظ بيانات الكابتن: ${driver.name}`);
  };

  const handleDeleteDriver = (id: string) => {
    const updated = db.deleteDriver(id);
    setDrivers(updated);
    showNotice("تم حذف الكابتن بنجاح.");
  };

  // Vehicles CRUD Handlers
  const handleSaveVehicle = (vehicle: Vehicle) => {
    const updated = db.saveVehicle(vehicle);
    setVehicles(updated);
    showNotice(`تم حفظ بيانات المركبة لوحة: ${vehicle.plateNumber}`);
  };

  const handleDeleteVehicle = (id: string) => {
    const updated = db.deleteVehicle(id);
    setVehicles(updated);
    showNotice("تم حذف المركبة بنجاح.");
  };

  // Shipment CRUD Handlers (Manual Add / Edit / Delete)
  const handleSaveShipment = (shipment: Shipment) => {
    const updated = db.saveShipment(shipment);
    setShipments(updated);
    showNotice(`تم حفظ بيانات بوليصة الشحن بنجاح للمستلم: ${shipment.receiverName}`);
  };

  const handleDeleteShipment = (id: string) => {
    const updated = db.deleteShipment(id);
    setShipments(updated);
    showNotice("تم حذف بوليصة الشحن بنجاح.");
  };

  // Save general program settings
  const handleSaveSettings = (settings: AppSettings) => {
    db.saveSettings(settings);
    setAppSettings(settings);
    showNotice("تم تحديث إعدادات البرنامج وحفظ التعديلات.");
  };

  // Truncate/Reset DB
  const handleResetDatabase = () => {
    db.clearAllShipments();
    db.clearActivityLogs();
    loadDatabaseState();
    showNotice("تم تصفير السجلات وتجهيز قاعدة بيانات خالية.");
  };

  // After restoring a JSON backup
  const handleImportBackupComplete = () => {
    loadDatabaseState();
    showNotice("تمت استعادة كافة البيانات والإعدادات بنجاح.");
  };

  const handleClearLogs = () => {
    db.clearActivityLogs();
    setActivityLogs([]);
    showNotice("تم مسح السجل التراكمي للطباعة.");
  };

  // Triggered when waybills get unique tracking numbers assigned
  const handleAssignTrackingNumbers = (updatedShipments: Shipment[]) => {
    setShipments(updatedShipments);
    // Sync sequence index in db
    const totalNewAssigned = updatedShipments.filter((s, idx) => {
      const orig = shipments.find(o => o.id === s.id);
      return !orig?.trackingNumber && s.trackingNumber;
    }).length;

    if (totalNewAssigned > 0) {
      db.incrementTrackingSequence(totalNewAssigned);
    }
    
    // reload state
    loadDatabaseState();
  };

  // Helper to trigger alert dialog as a desktop toast
  const showNotice = (msg: string) => {
    setDesktopNotice(msg);
    setTimeout(() => {
      setDesktopNotice(null);
    }, 4000);
  };

  // Download template
  const handleDownloadTemplate = () => {
    downloadExcelTemplate();
    showNotice("تم تحميل ملف قالب Excel تجريبي لجهازك.");
  };

  // Trigger PDF download directly from everywhere
  const handleExportPDF = () => {
    setCurrentView('print');
    showNotice("تم الانتقال لشاشة الطباعة. يرجى الضغط على زر 'حفظ كملف PDF مدمج' لتوليد المستند.");
  };

  const handlePrintAll = () => {
    setCurrentView('print');
    showNotice("تحضير البوالص... تم فتح شاشة الطباعة، انقر على زر طباعة الكل لتشغيل طابعتك.");
  };

  // Simulate close/exit button
  const handleSimulateExit = () => {
    const brand = appSettings.brandName || appSettings.companyName || 'Desktop';
    if (confirm(`هل تريد إغلاق تطبيق ${brand} Desktop؟ (سيتم حفظ حالة الجلسة وقاعدة البيانات بأمان)`)) {
      showNotice("✓ تم الإغلاق الآمن وحفظ ملفات SQLite3 وقواعد البيانات المحلية بنجاح.");
    }
  };

  // Render onboarding wizard first if not onboarded
  if (!appSettings.isOnboarded) {
    return (
      <OnboardingView 
        initialSettings={appSettings} 
        onComplete={handleOnboardingComplete} 
      />
    );
  }

  // Render role-based desktop lock login screen if not authenticated
  if (currentUserRole === null) {
    return (
      <LoginView 
        settings={appSettings} 
        onLogin={(role) => setCurrentUserRole(role)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-brand-navy-800 flex flex-col font-sans select-none antialiased">
      
      {/* WINDOW TITLEBAR CHROME (no-print) */}
      <header className="bg-brand-navy-800 border-b border-white/10 text-slate-200 h-10 px-4 flex items-center justify-between no-print select-none shrink-0">
        {/* Left Windows Actions */}
        <div className="flex items-center gap-1">
          <button 
            onClick={handleSimulateExit}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-rose-600 hover:text-white transition-colors"
            title="إغلاق البرنامج"
          >
            <X size={14} />
          </button>
          <button 
            onClick={() => showNotice("تم تكبير النافذة لمستوى الشاشة الكاملة.")}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/5 transition-colors"
          >
            <Square size={10} />
          </button>
          <button 
            onClick={() => showNotice("تم تصغير البرنامج لشريط المهام.")}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-white/5 transition-colors"
          >
            <Minus size={14} />
          </button>
        </div>

        {/* Center Search / Notice info */}
        <div className="hidden md:flex items-center gap-2 bg-brand-navy-900/60 border border-white/10 rounded-lg px-2.5 py-1 w-80 justify-between text-[11px] text-slate-400">
          <input 
            type="text" 
            placeholder={lang === 'ar' ? "البحث السريع في قاعدة بيانات SQLite..." : "Quick search SQLite database..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`bg-transparent border-none outline-none flex-1 text-slate-200 placeholder:text-slate-500 ${lang === 'ar' ? 'text-right' : 'text-left'}`}
          />
          <Search size={12} className="text-slate-500" />
        </div>

        {/* Right Title & Company Badge */}
        <div className="flex items-center gap-2.5">
          {/* Language Switcher */}
          <button 
            onClick={toggleLanguage}
            className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            title={lang === 'ar' ? "Switch to English" : "تغيير للغة العربية"}
          >
            <Languages size={14} />
            <span className="text-[10px] font-black">{lang === 'ar' ? 'EN' : 'عربي'}</span>
          </button>

          {/* Dark Mode */}
          <button 
            onClick={toggleDarkMode}
            className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            title={isDarkMode ? "تفعيل الوضع المضيء" : "تفعيل الوضع المظلم"}
          >
            {isDarkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          
          <span className="bg-brand-green-600/20 text-brand-green-400 border border-brand-green-500/30 text-[10px] px-2 py-0.5 rounded font-bold">
            SQLite Active
          </span>
          <span className="font-extrabold text-xs tracking-wider text-slate-200">
            {appSettings.brandName || appSettings.companyName} {lang === 'ar' ? 'المكتبي' : 'SaaS'}
          </span>
          <div className="w-4 h-4 rounded-full bg-brand-green-400 animate-pulse"></div>
        </div>
      </header>

      {/* MAIN APPLICATION SHELL */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 relative">
        
        {/* SIDEBAR NAVIGATION (no-print) */}
        <aside className={`w-full md:w-64 bg-brand-navy-900 border-b md:border-b-0 ${lang === 'ar' ? 'md:border-l' : 'md:border-r'} border-white/10 flex flex-col justify-between shrink-0 no-print text-white`}>
          
          {/* Upper Nav Area */}
          <div className="p-4 space-y-4">
            {/* Branding Logo inside Header */}
            <div className={`flex items-center gap-2.5 pb-3 border-b border-white/10 ${lang === 'ar' ? 'justify-end text-right' : 'justify-start text-left'}`}>
              <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <h2 className="font-black text-white text-sm tracking-tight">{appSettings.brandName || appSettings.companyName}</h2>
                <p className="text-[10px] text-brand-green-400 font-semibold tracking-widest">{appSettings.slogan}</p>
              </div>
              {appSettings.logoCustom ? (
                <img src={appSettings.logoCustom} className="w-10 h-10 object-contain bg-white rounded-lg p-1 border border-white/10" referrerPolicy="no-referrer" />
              ) : appSettings.logoEmoji ? (
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-xl shadow-md border border-white/10 shrink-0">
                  {appSettings.logoEmoji}
                </div>
              ) : (
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center font-bold text-brand-navy-900 shadow-md text-sm shrink-0">
                  {appSettings.companyName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Menu Links */}
            <nav className="space-y-1">
              {/* 1. Dashboard */}
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'dashboard' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].dashboard}</span>
                <LayoutDashboard size={14} />
              </button>

              {/* 2. Branches & Hubs */}
              <button
                onClick={() => setCurrentView('branches')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'branches' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].branches}</span>
                <Building2 size={14} />
              </button>

              {/* 3. Companies CRUD */}
              <button
                onClick={() => setCurrentView('companies')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'companies' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <div className={`flex items-center gap-1.5 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="bg-brand-navy-800 text-white/40 text-[10px] px-1.5 rounded font-mono border border-white/5">
                    {companies.length}
                  </span>
                  <span>{translations[lang].companies}</span>
                </div>
                <Users size={14} />
              </button>

              {/* Fleet & Drivers CRUD */}
              <button
                onClick={() => setCurrentView('fleet')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'fleet' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <div className={`flex items-center gap-1.5 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="bg-brand-navy-800 text-white/40 text-[10px] px-1.5 rounded font-mono border border-white/5">
                    {drivers.length}
                  </span>
                  <span>{translations[lang].drivers}</span>
                </div>
                <Truck size={14} />
              </button>

              {/* 5. Excel Importer */}
              <button
                onClick={() => setCurrentView('import')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'import' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].importExcel}</span>
                <FileSpreadsheet size={14} />
              </button>

              {/* 6. Payments, Billing & Invoicing */}
              <button
                onClick={() => setCurrentView('payments')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'payments' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].payments}</span>
                <CreditCard size={14} />
              </button>

              {/* 7. Print & Sequence generator */}
              <button
                onClick={() => setCurrentView('print')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'print' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <div className={`flex items-center gap-1.5 ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
                  <span className="bg-brand-navy-800 text-white/40 text-[10px] px-1.5 rounded font-mono border border-white/5">
                    {shipments.length}
                  </span>
                  <span>{translations[lang].waybillPrinting}</span>
                </div>
                <Printer size={14} />
              </button>

              {/* 8. Public Tracker Portal */}
              <button
                onClick={() => setCurrentView('tracking')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'tracking' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].trackingPortal}</span>
                <QrCode size={14} />
              </button>

              {/* 9. Visual Reports & Analytics */}
              <button
                onClick={() => setCurrentView('reports')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'reports' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].reports}</span>
                <BarChart3 size={14} />
              </button>

              {/* 10. Audit Logs */}
              <button
                onClick={() => setCurrentView('logs')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'logs' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].auditLogs}</span>
                <History size={14} />
              </button>

              {/* 11. Settings */}
              <button
                onClick={() => setCurrentView('settings')}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-bold transition-all ${lang === 'ar' ? 'justify-end flex-row' : 'justify-start flex-row-reverse'} ${currentView === 'settings' ? 'bg-white/10 text-white border-brand-green-400' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{translations[lang].settings}</span>
                <SettingsIcon size={14} />
              </button>
            </nav>
          </div>

          {/* Lower Desktop Status Info */}
          <div className={`p-4 border-t border-white/10 space-y-3.5 text-[11px] text-white/50 bg-brand-navy-800 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
            <div className={`flex items-center justify-between font-mono ${lang === 'ar' ? 'flex-row' : 'flex-row-reverse'}`}>
              <span className="text-brand-green-400">{lang === 'ar' ? 'موصول محلياً' : 'Connected'}</span>
              <span className="font-bold text-white/40">{lang === 'ar' ? 'حالة SQLite:' : 'SQLite status:'}</span>
            </div>
            
            <div className={`bg-brand-navy-900/60 p-2 rounded-lg border border-white/5 space-y-1 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <span className="text-white/40 font-bold block mb-0.5">{lang === 'ar' ? 'الحساب النشط:' : 'Active User:'}</span>
              <span className="text-slate-200 font-semibold block truncate">
                {currentUserRole === 'admin' 
                  ? (lang === 'ar' ? 'مدير النظام (Admin)' : 'System Admin') 
                  : currentUserRole === 'supervisor' 
                  ? (lang === 'ar' ? 'مشرف عام (Supervisor)' : 'Supervisor') 
                  : (lang === 'ar' ? 'موظف تشغيل (Employee)' : 'Operations Clerk')}
              </span>
            </div>

            <button
              onClick={() => {
                setCurrentUserRole(null);
                showNotice(lang === 'ar' ? "تم قفل الشاشة وتأمين النظام بنجاح." : "Screen locked and system secured successfully.");
              }}
              className="w-full flex items-center justify-center gap-1.5 text-[10px] text-amber-300 hover:text-amber-200 font-bold hover:bg-white/5 py-1.5 rounded transition-all border border-amber-500/20 cursor-pointer"
            >
              <Lock size={12} /> {lang === 'ar' ? 'تأمين وقفل الشاشة' : 'Lock Screen & Logout'}
            </button>
          </div>
        </aside>

        {/* WORKSPACE AREA & ACTIVE VIEWS */}
        <main className="flex-1 bg-brand-navy-100 dark:bg-slate-950 overflow-y-auto px-4 py-6 md:p-8 pb-20 min-w-0">
          
          {/* Notification Alerts */}
          {desktopNotice && (
            <div className="fixed top-12 right-6 z-50 bg-slate-950 text-slate-100 px-4 py-3 rounded-xl border border-slate-800 shadow-2xl flex items-center gap-3 text-xs text-right animate-fade-in no-print">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
              <div>
                <strong className="text-emerald-400 font-bold block mb-0.5">تحديث النظام المكتبي</strong>
                <span>{desktopNotice}</span>
              </div>
            </div>
          )}

          {/* Render Active View Router */}
          <div className="max-w-7xl mx-auto space-y-6">
            
            {currentView === 'dashboard' && (
              <DashboardView 
                shipments={shipments}
                settings={appSettings}
                onNavigate={setCurrentView}
                onDownloadTemplate={handleDownloadTemplate}
                onPrintAll={handlePrintAll}
                onExportPDF={handleExportPDF}
              />
            )}

            {currentView === 'branches' && (
              <BranchesView 
                lang={lang}
              />
            )}

            {currentView === 'companies' && (
              <CompaniesView 
                companies={companies}
                onSaveCompany={handleSaveCompany}
                onDeleteCompany={handleDeleteCompany}
              />
            )}

            {currentView === 'fleet' && (
              <FleetView
                drivers={drivers}
                vehicles={vehicles}
                onSaveDriver={handleSaveDriver}
                onDeleteDriver={handleDeleteDriver}
                onSaveVehicle={handleSaveVehicle}
                onDeleteVehicle={handleDeleteVehicle}
              />
            )}

            {currentView === 'import' && (
              <ImportView 
                companies={companies}
                onImportComplete={handleImportComplete}
                onDownloadTemplate={handleDownloadTemplate}
              />
            )}

            {currentView === 'payments' && (
              <PaymentsView 
                shipments={shipments}
                settings={appSettings}
                lang={lang}
                onUpdateShipment={handleSaveShipment}
              />
            )}

            {currentView === 'print' && (
              <PrintView 
                shipments={shipments}
                companies={companies}
                settings={appSettings}
                drivers={drivers}
                vehicles={vehicles}
                onNavigate={setCurrentView}
                onAssignTrackingNumbers={handleAssignTrackingNumbers}
                onSaveShipment={handleSaveShipment}
                onDeleteShipment={handleDeleteShipment}
              />
            )}

            {currentView === 'tracking' && (
              <TrackingView 
                shipments={shipments}
                lang={lang}
              />
            )}

            {currentView === 'reports' && (
              <ReportsView 
                shipments={shipments}
                companies={companies}
                drivers={drivers}
                vehicles={vehicles}
                lang={lang}
              />
            )}

            {currentView === 'logs' && (
              <LogsView 
                logs={activityLogs}
                shipments={shipments}
                onClearLogs={handleClearLogs}
              />
            )}

            {currentView === 'settings' && (
              <SettingsView 
                settings={appSettings}
                userRole={currentUserRole}
                onSaveSettings={handleSaveSettings}
                onResetDatabase={handleResetDatabase}
                onImportBackupComplete={handleImportBackupComplete}
              />
            )}

          </div>
        </main>
      </div>

      {/* COLLAPSIBLE bottom sqlite query drawer console (no-print) */}
      <SqlConsole />
    </div>
  );
}
