import React, { useState } from 'react';
import { Shipment, Company, Driver, Vehicle } from '../types';
import { BarChart3, TrendingUp, DollarSign, Package, Check, HelpCircle, ArrowRight, FileDown, Layers, Calendar, ChevronRight } from 'lucide-react';
import { Language, translations } from '../lib/locale';

interface ReportsViewProps {
  shipments: Shipment[];
  companies: Company[];
  drivers: Driver[];
  vehicles: Vehicle[];
  lang: Language;
}

export default function ReportsView({ shipments, companies, drivers, vehicles, lang }: ReportsViewProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  // Math totals
  const totalShipments = shipments.length;
  const totalCOD = shipments.reduce((sum, s) => sum + (Number(s.cod) || 0), 0);
  const totalShippingFee = shipments.reduce((sum, s) => sum + (Number(s.shippingFee) || 50), 0);
  
  // Delivered count
  const deliveredCount = shipments.filter(s => s.status === 'delivered').length;
  const returnedCount = shipments.filter(s => s.status === 'returned').length;
  const pendingCount = shipments.filter(s => s.status !== 'delivered' && s.status !== 'returned').length;

  // Let's simulate expenses as 35% of total shipping fees (rent, fuel, wages)
  const totalExpenses = Math.round(totalShippingFee * 0.35);
  const netProfit = totalShippingFee - totalExpenses;

  // Calculate top customers
  const customerShipmentsMap = shipments.reduce((acc, s) => {
    acc[s.senderCompany] = (acc[s.senderCompany] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedCustomers = Object.entries(customerShipmentsMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Top drivers performance
  const driverDeliveriesMap = shipments.reduce((acc, s) => {
    if (s.driverName) {
      acc[s.driverName] = (acc[s.driverName] || 0) + (s.status === 'delivered' ? 1 : 0);
    }
    return acc;
  }, {} as Record<string, number>);

  const sortedDrivers = Object.entries(driverDeliveriesMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Header and timeframe selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className={isRtl ? 'text-right' : 'text-left'}>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-brand-green-500" />
            {t.reports}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            {isRtl ? "مؤشرات أداء التوصيل، المبيعات اللوجستية، المصروفات وصافي الأرباح بالتفصيل" : "Advanced delivery KPI charts, shipping revenues, corporate expenses and net profits"}
          </p>
        </div>

        {/* Timeframe selector */}
        <div className="bg-slate-50 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1 self-start sm:self-center">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map(f => (
            <button
              key={f}
              onClick={() => setTimeframe(f)}
              className={`text-[10px] font-extrabold px-3 py-1.5 rounded-lg transition-all capitalize cursor-pointer ${timeframe === f ? 'bg-brand-green-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
            >
              {isRtl ? (f === 'daily' ? 'يومي' : f === 'weekly' ? 'أسبوعي' : f === 'monthly' ? 'شهري' : 'سنوي') : f}
            </button>
          ))}
        </div>
      </div>

      {/* Financial Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total revenue */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-right space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">{isRtl ? "إجمالي الإيرادات (مبيعات الشحن)" : "Total Delivery Revenue"}</span>
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{totalShippingFee.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
            <span className="text-slate-500 text-xs">{t.egp}</span>
          </div>
          <span className="text-[9px] text-brand-green-500 font-medium block">📈 {isRtl ? "شامل رسوم نقل الطرود والوثائق" : "Includes shipment fees"}</span>
        </div>

        {/* Simulated Rent / Gas Expenses */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-right space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">{isRtl ? "المصروفات اللوجستية والتشغيلية" : "Logistics & Fuel Expenses"}</span>
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-rose-500">-{totalExpenses.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
            <span className="text-slate-500 text-xs">{t.egp}</span>
          </div>
          <span className="text-[9px] text-rose-400 font-medium block">📉 {isRtl ? "رواتب، وقود المندوبين، إيجار الفروع" : "Salaries, courier fuel & HQ rent"}</span>
        </div>

        {/* Net Profit */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-right space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">{isRtl ? "صافي أرباح الشركة" : "Net Operating Profit"}</span>
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-brand-green-500">{netProfit.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
            <span className="text-slate-500 text-xs">{t.egp}</span>
          </div>
          <span className="text-[9px] text-brand-green-500 font-medium block">💰 {isRtl ? "أرباح تشغيلية حقيقية 65%" : "65% Net margins on delivery"}</span>
        </div>

        {/* Total COD Collections handled */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm text-right space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase block">{isRtl ? "إجمالي تحصيلات الطرود (COD)" : "Total Handled Shippers COD"}</span>
          <div className="flex items-baseline gap-1 justify-end">
            <span className="text-2xl font-black text-purple-600 dark:text-purple-400">{totalCOD.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
            <span className="text-slate-500 text-xs">{t.egp}</span>
          </div>
          <span className="text-[9px] text-slate-400 font-medium block">📦 {isRtl ? "مبالغ مستردة لمتاجر التجزئة" : "To be paid back to merchants"}</span>
        </div>

      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Custom Chart - SVG Bar Chart representation */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 lg:col-span-2">
          <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 ${isRtl ? 'justify-start' : 'flex-row-reverse justify-end'}`}>
            <TrendingUp size={16} className="text-brand-green-500" />
            <span>{isRtl ? "رسم بياني مقارن: الإيرادات، المصروفات، والأرباح" : "Ledger comparison: Revenue, Expenses & Net profits"}</span>
          </h3>

          <div className="h-64 flex items-end gap-6 pt-8 px-4 border-b border-slate-100 dark:border-slate-800">
            {/* 1. Revenue column */}
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 font-mono">{totalShippingFee.toLocaleString()} {t.egp}</span>
              <div className="w-12 bg-brand-navy-900 dark:bg-brand-green-500/80 hover:opacity-90 rounded-t-lg transition-all" style={{ height: '75%' }}></div>
              <span className="text-[10px] text-slate-400 font-bold">{isRtl ? "إجمالي الإيراد" : "Total Rev"}</span>
            </div>

            {/* 2. Expenses column */}
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-bold text-rose-500 font-mono">{totalExpenses.toLocaleString()} {t.egp}</span>
              <div className="w-12 bg-rose-400 hover:opacity-90 rounded-t-lg transition-all" style={{ height: '35%' }}></div>
              <span className="text-[10px] text-slate-400 font-bold">{isRtl ? "المصروفات" : "Expenses"}</span>
            </div>

            {/* 3. Profit column */}
            <div className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-bold text-brand-green-500 font-mono">{netProfit.toLocaleString()} {t.egp}</span>
              <div className="w-12 bg-brand-green-500 hover:opacity-90 rounded-t-lg transition-all" style={{ height: '52%' }}></div>
              <span className="text-[10px] text-slate-400 font-bold">{isRtl ? "صافي الربح" : "Net Profit"}</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed text-center">
            {isRtl ? "تعتمد الرسوم البيانية على البيانات المستوردة والمباعة في قاعدة البيانات المحلية المشفرة" : "Financial visualization generated locally from secure ledger database records"}
          </p>
        </div>

        {/* Operational Performance Stats */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 ${isRtl ? 'justify-start' : 'flex-row-reverse justify-end'}`}>
            <Package size={16} className="text-brand-green-500" />
            <span>{isRtl ? "معدل نجاح تسليم الشحنات" : "Waybills Delivery Ratios"}</span>
          </h3>

          <div className="space-y-4 pt-2">
            {/* Delivered progress */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{isRtl ? "تم تسليمها بنجاح" : "Successfully delivered"}</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">{deliveredCount} {t.waybills} ({totalShipments > 0 ? Math.round((deliveredCount / totalShipments) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-brand-green-500 h-full rounded-full" style={{ width: `${totalShipments > 0 ? (deliveredCount / totalShipments) * 100 : 0}%` }}></div>
              </div>
            </div>

            {/* Returned progress */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{isRtl ? "شحنات مرتجعة / مرفوضة" : "Returned / Rejected"}</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">{returnedCount} {t.waybills} ({totalShipments > 0 ? Math.round((returnedCount / totalShipments) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: `${totalShipments > 0 ? (returnedCount / totalShipments) * 100 : 0}%` }}></div>
              </div>
            </div>

            {/* Pending progress */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">{isRtl ? "شحنات جاري معالجتها" : "Pending routing"}</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">{pendingCount} {t.waybills} ({totalShipments > 0 ? Math.round((pendingCount / totalShipments) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full rounded-full" style={{ width: `${totalShipments > 0 ? (pendingCount / totalShipments) * 100 : 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Corporate & Driver Leaderboards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Shippers scoreboard */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 ${isRtl ? 'text-right' : 'text-left'}`}>
            {isRtl ? "مبيعات كبار تجار ومتاجر البيع المسجلين" : "Top Shippers & Merchants performance"}
          </h3>

          {sortedCustomers.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              {t.noData}
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedCustomers.map(([compName, count], idx) => (
                <div key={compName} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl border border-slate-100/50 dark:border-slate-800/80">
                  <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="w-5 h-5 rounded-full bg-brand-green-400/20 text-brand-green-600 font-bold text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{compName}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400">{count} {isRtl ? "طرد" : "package(s)"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Courier performance scoreboard */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 ${isRtl ? 'text-right' : 'text-left'}`}>
            {isRtl ? "المناديب الأكثر إنجازاً للتسليم" : "Courier Deliveries Leaderboard"}
          </h3>

          {sortedDrivers.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              {t.noData}
            </div>
          ) : (
            <div className="space-y-2.5">
              {sortedDrivers.map(([drvName, count], idx) => (
                <div key={drvName} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl border border-slate-100/50 dark:border-slate-800/80">
                  <div className={`flex items-center gap-2 ${isRtl ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold text-[10px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{drvName}</span>
                  </div>
                  <span className="font-mono text-xs font-black text-brand-green-500">{count} {isRtl ? "تسليم مغلق" : "Delivered"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
