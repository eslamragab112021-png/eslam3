import React from 'react';
import { Shipment, AppSettings } from '../types';
import { Package, Scale, Coins, Upload, Printer, FileText, CheckCircle, TrendingUp, Sparkles, ArrowLeftRight } from 'lucide-react';
import { PRIMESHIP_LOGO_SVG } from '../data';

interface DashboardViewProps {
  shipments: Shipment[];
  settings: AppSettings;
  onNavigate: (view: string) => void;
  onDownloadTemplate: () => void;
  onPrintAll: () => void;
  onExportPDF: () => void;
}

export default function DashboardView({ 
  shipments, 
  settings,
  onNavigate, 
  onDownloadTemplate,
  onPrintAll,
  onExportPDF
}: DashboardViewProps) {
  
  // Calculate stats
  const totalShipments = shipments.length;
  const totalWeight = shipments.reduce((sum, s) => sum + (Number(s.weight) || 0), 0);
  const totalCOD = shipments.reduce((sum, s) => sum + (Number(s.cod) || 0), 0);

  // Governorate stats
  const governorateCounts = shipments.reduce((acc, s) => {
    acc[s.governorate] = (acc[s.governorate] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedGovernorates = Object.entries(governorateCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* PrimeShip Banner Section */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200/80 shadow-sm relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green-400/10 rounded-full blur-2xl -z-10 opacity-70"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-navy-600/10 rounded-full blur-3xl -z-10 opacity-60"></div>
        
        {/* Right Content - Title & Slogan */}
        <div className="text-right space-y-3 max-w-xl md:order-2">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <span className="bg-brand-green-400/20 text-brand-green-600 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
              <Sparkles size={12} /> نسخة سطح المكتب v1.4
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-navy-900 tracking-tight leading-normal">
            برنامج <span className="text-brand-green-500">{settings.brandName || settings.companyName}</span> لإدارة الشحن
          </h1>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            النظام المكتبي المتكامل لشركات الشحن الناشئة والتجارة الإلكترونية. استيراد بنقرة واحدة، وتوليد فوري لبوالص الشحن بمقاسات مختلفة مع الحفاظ على سرعة فائقة وجودة طباعة متكاملة.
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 justify-end text-brand-navy-800 font-bold text-lg">
            <span>"{settings.slogan}"</span>
            <span className="text-brand-green-400 font-serif">●</span>
          </div>
        </div>

        {/* Left Content - Beautiful Graphic representation */}
        <div className="w-56 h-32 md:order-1 flex items-center justify-center shrink-0 overflow-hidden">
          {settings.logoCustom ? (
            <img src={settings.logoCustom} alt="Custom Logo" className="max-w-full max-h-full object-contain" />
          ) : settings.logoEmoji ? (
            <span className="text-7xl select-none filter drop-shadow-md">{settings.logoEmoji}</span>
          ) : (
            <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: PRIMESHIP_LOGO_SVG }} />
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Shipments Count */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-brand-green-400 transition-all duration-300">
          <div className="space-y-1.5 text-right">
            <span className="text-slate-400 text-xs font-semibold block">إجمالي الشحنات المجهزة</span>
            <div className="flex items-baseline gap-2 justify-end">
              <span className="text-3xl font-extrabold text-brand-navy-900 tracking-tight">
                {totalShipments.toLocaleString('ar-EG')}
              </span>
              <span className="text-slate-500 text-xs">بوليصة</span>
            </div>
            <span className="text-[11px] text-brand-green-500 font-medium block">جاهزة للطباعة والفرز</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-brand-navy-800 group-hover:bg-brand-green-400/10 group-hover:text-brand-green-500 transition-colors">
            <Package size={24} />
          </div>
        </div>

        {/* Card 2: Total Weight */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-brand-green-400 transition-all duration-300">
          <div className="space-y-1.5 text-right">
            <span className="text-slate-400 text-xs font-semibold block">إجمالي وزن الشحنات</span>
            <div className="flex items-baseline gap-2 justify-end">
              <span className="text-3xl font-extrabold text-brand-navy-900 tracking-tight">
                {totalWeight.toLocaleString('ar-EG', { maximumFractionDigits: 1 })}
              </span>
              <span className="text-slate-500 text-xs">كجم</span>
            </div>
            <span className="text-[11px] text-brand-green-500 font-medium block">الوزن الكلي لتقدير أسطول الشحن</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-brand-navy-800 group-hover:bg-brand-green-400/10 group-hover:text-brand-green-500 transition-colors">
            <Scale size={24} />
          </div>
        </div>

        {/* Card 3: Total COD Collection */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between relative overflow-hidden group hover:border-brand-green-400 transition-all duration-300">
          <div className="space-y-1.5 text-right">
            <span className="text-slate-400 text-xs font-semibold block">إجمالي مبالغ التحصيل COD</span>
            <div className="flex items-baseline gap-2 justify-end">
              <span className="text-2xl font-extrabold text-brand-green-500 tracking-tight">
                {totalCOD.toLocaleString('ar-EG')}
              </span>
              <span className="text-slate-500 text-xs">ج.م</span>
            </div>
            <span className="text-[11px] text-brand-green-500 font-medium block">مستحقة للتحصيل والدفع للشركات</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-brand-navy-800 group-hover:bg-brand-green-400/10 group-hover:text-brand-green-500 transition-colors">
            <Coins size={24} />
          </div>
        </div>
      </div>

      {/* Main Command Actions Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions Panel */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4 lg:col-span-2 text-right">
          <h3 className="text-base font-bold text-brand-navy-900 border-b border-slate-100 pb-2">عمليات التحكم السريع</h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* 1. Import */}
            <button 
              onClick={() => onNavigate('import')}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-brand-navy-100 text-brand-navy-900 flex items-center justify-center mb-2 group-hover:bg-brand-green-400/20 group-hover:text-brand-green-600 transition-all">
                <Upload size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">استيراد ملف Excel</span>
              <span className="text-[10px] text-slate-400 mt-0.5">xlsx, xls, csv</span>
            </button>

            {/* 2. Generate Waybills */}
            <button 
              onClick={() => onNavigate('print')}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-brand-green-400/20 text-brand-green-600 flex items-center justify-center mb-2 group-hover:bg-brand-green-400/30 transition-all">
                <CheckCircle size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">إنشاء البوالص</span>
              <span className="text-[10px] text-slate-400 mt-0.5">توليد أرقام التتبع</span>
            </button>

            {/* 3. Preview */}
            <button 
              onClick={() => onNavigate('print')}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center mb-2 transition-all">
                <FileText size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">معاينة بصرية</span>
              <span className="text-[10px] text-slate-400 mt-0.5">ترتيب وتفقد البوالص</span>
            </button>

            {/* 4. Save PDF */}
            <button 
              disabled={totalShipments === 0}
              onClick={onExportPDF}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mb-2 transition-all">
                <Printer size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">حفظ ملف PDF</span>
              <span className="text-[10px] text-slate-400 mt-0.5">تصدير ملف واحد مدمج</span>
            </button>

            {/* 5. Print */}
            <button 
              disabled={totalShipments === 0}
              onClick={onPrintAll}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-2 transition-all">
                <Printer size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">طباعة فورية</span>
              <span className="text-[10px] text-slate-400 mt-0.5">إرسال للطابعة مباشرة</span>
            </button>

            {/* 6. Download Template */}
            <button 
              onClick={onDownloadTemplate}
              className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-xl hover:border-brand-green-500 hover:bg-brand-green-400/5 group transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center mb-2 transition-all">
                <FileText size={18} />
              </div>
              <span className="text-xs font-bold text-slate-800">قالب Excel التجريبي</span>
              <span className="text-[10px] text-slate-400 mt-0.5">تحميل نموذج البيانات</span>
            </button>
          </div>
        </div>

        {/* Cargo Geography Distribution */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3 text-right flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-brand-navy-900 border-b border-slate-100 pb-2 flex items-center gap-1.5 justify-end">
              <span>توزيع الشحنات بالمحافظات</span>
              <TrendingUp size={16} className="text-brand-green-500" />
            </h3>
            
            {totalShipments === 0 ? (
              <div className="text-slate-400 text-xs py-8 text-center">
                لا توجد بيانات شحن كافية لعرض التوزيع. ابدأ باستيراد ملف Excel.
              </div>
            ) : (
              <div className="space-y-2.5 mt-3">
                {sortedGovernorates.map(([gov, count], idx) => {
                  const percentage = (count / totalShipments) * 100;
                  return (
                    <div key={gov} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-400">{count} شحنة ({Math.round(percentage)}%)</span>
                        <span className="text-slate-700">{gov}</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-500 h-full rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-2 justify-between border border-slate-100 mt-2">
            <span className="text-brand-green-600 font-bold text-xs">نشط وجاهز</span>
            <span className="text-slate-400 text-[10px]">حالة قاعدة بيانات SQLite المحلیة</span>
          </div>
        </div>
      </div>

      {/* Shipment Grid Overview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden text-right">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <button 
            onClick={() => onNavigate('print')}
            className="text-xs text-brand-green-500 hover:text-brand-green-600 font-bold flex items-center gap-1"
          >
            عرض الكل <ArrowLeftRight size={12} />
          </button>
          <h3 className="text-base font-bold text-brand-navy-900">سجل الشحنات الحالية ({totalShipments})</h3>
        </div>

        {totalShipments === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-3">
            <Package size={42} className="mx-auto text-slate-300 stroke-[1.5]" />
            <p className="text-sm">قاعدة البيانات فارغة حالياً.</p>
            <p className="text-xs text-slate-400">انقر على زر "قالب Excel التجريبي" لتحميل ملف تجريبي جاهز للاستيراد فوراً.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500">
                  <th className="px-4 py-3 font-semibold">رقم التتبع</th>
                  <th className="px-4 py-3 font-semibold">المرسل (الشركة)</th>
                  <th className="px-4 py-3 font-semibold">المستلم</th>
                  <th className="px-4 py-3 font-semibold">المحافظة / المدينة</th>
                  <th className="px-4 py-3 font-semibold">العنوان</th>
                  <th className="px-4 py-3 font-semibold text-center">الوزن (كجم)</th>
                  <th className="px-4 py-3 font-semibold text-left">مبلغ COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {shipments.slice(0, 5).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{s.trackingNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{s.senderCompany}</div>
                      <div className="text-[10px] text-slate-400">{s.senderName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{s.receiverName}</div>
                      <div className="text-[10px] text-slate-400">{s.receiverPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                        {s.governorate}
                      </span>
                      <span className="text-slate-500 mr-1">{s.city}</span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-slate-500" title={s.address}>
                      {s.address}
                    </td>
                    <td className="px-4 py-3 text-center font-mono font-semibold">{s.weight}</td>
                    <td className="px-4 py-3 text-left font-mono font-bold text-brand-green-500">{s.cod.toLocaleString()} ج.م</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shipments.length > 5 && (
              <div className="bg-slate-50/50 px-4 py-2.5 text-center border-t border-slate-100 text-[11px] text-slate-500">
                لقد تم عرض أول 5 شحنات فقط من أصل {shipments.length} شحنة مسجلة. تفضل بالانتقال لمعاينة كافة البوالص لطباعتها.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
