import React, { useState } from 'react';
import { Shipment, AppSettings } from '../types';
import { CreditCard, Printer, FileText, Check, DollarSign, Wallet, RefreshCw, Layers, Sparkles, Filter, Search, ShieldCheck } from 'lucide-react';
import { Language, translations } from '../lib/locale';

interface PaymentsViewProps {
  shipments: Shipment[];
  settings: AppSettings;
  lang: Language;
  onUpdateShipment?: (shipment: Shipment) => void;
}

export default function PaymentsView({ shipments, settings, lang, onUpdateShipment }: PaymentsViewProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [activeTab, setActiveTab] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Invoice generation state
  const [selectedShipmentForInvoice, setSelectedShipmentForInvoice] = useState<Shipment | null>(null);
  const [isInvoicePrinted, setIsInvoicePrinted] = useState(false);

  // VAT calculations
  const taxRatePercent = 14; // Standard 14% VAT

  const filteredShipments = shipments.filter(s => {
    // Search
    const matchesSearch = s.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.senderCompany.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status tab
    if (activeTab === 'paid') return matchesSearch && s.paymentStatus === 'paid';
    if (activeTab === 'unpaid') return matchesSearch && s.paymentStatus !== 'paid';
    return matchesSearch;
  });

  // Financial calculations
  const totalCODCollected = shipments
    .filter(s => s.paymentStatus === 'paid')
    .reduce((sum, s) => sum + (Number(s.cod) || 0), 0);

  const pendingCollections = shipments
    .filter(s => s.paymentStatus !== 'paid')
    .reduce((sum, s) => sum + (Number(s.cod) || 0), 0);

  const totalFeesEarned = shipments.reduce((sum, s) => sum + (Number(s.shippingFee) || 50), 0);

  const handleMarkAsPaid = (shipment: Shipment) => {
    if (onUpdateShipment) {
      const updated: Shipment = {
        ...shipment,
        paymentStatus: 'paid'
      };
      onUpdateShipment(updated);
    }
  };

  const handlePrintReceipt = (shipment: Shipment) => {
    setSelectedShipmentForInvoice(shipment);
    setIsInvoicePrinted(false);
  };

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Page Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className={isRtl ? 'text-right' : 'text-left'}>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="text-brand-green-500" />
            {t.paymentsTitle}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            {isRtl ? "إدارة وتتبع تحصيل الفواتير، السداد النقدي، المدفوعات والـ COD للعملاء" : "Manage and track client invoice settlements, cash, card and COD collections"}
          </p>
        </div>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* COD Collected */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className={`space-y-1 ${isRtl ? 'text-right' : 'text-left'}`}>
            <span className="text-slate-400 text-xs font-semibold block">{isRtl ? "تم تحصيله وسداده للشركات" : "COD Disbursed"}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-brand-green-500">{totalCODCollected.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
              <span className="text-slate-500 text-xs">{t.egp}</span>
            </div>
            <span className="text-[10px] text-brand-green-500 font-medium block">✓ {isRtl ? "عمليات تسليم مغلقة بنجاح" : "Closed deliveries"}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-brand-green-500 flex items-center justify-center">
            <Check size={20} />
          </div>
        </div>

        {/* COD Pending */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className={`space-y-1 ${isRtl ? 'text-right' : 'text-left'}`}>
            <span className="text-slate-400 text-xs font-semibold block">{isRtl ? "تحصيل معلق ذمة المناديب" : "Pending Courier COD"}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-amber-500">{pendingCollections.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
              <span className="text-slate-500 text-xs">{t.egp}</span>
            </div>
            <span className="text-[10px] text-amber-500 font-medium block">⏱ {isRtl ? "بانتظار تأكيد التسليم والتحصيل" : "Awaiting delivery validation"}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <RefreshCw className="animate-spin-slow" size={20} />
          </div>
        </div>

        {/* Shipping fees earned */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div className={`space-y-1 ${isRtl ? 'text-right' : 'text-left'}`}>
            <span className="text-slate-400 text-xs font-semibold block">{isRtl ? "إيراد مبيعات الشحن الصافي" : "Net Delivery Revenue"}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-brand-navy-900 dark:text-slate-100">{totalFeesEarned.toLocaleString(isRtl ? 'ar-EG' : 'en')}</span>
              <span className="text-slate-500 text-xs">{t.egp}</span>
            </div>
            <span className="text-[10px] text-brand-green-500 font-medium block">📈 {isRtl ? "مبيعات خدمات التوصيل" : "Revenue from delivery operations"}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
            <DollarSign size={20} />
          </div>
        </div>

      </div>

      {/* Main Ledger Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ledger & Transactions List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Controls */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Search Input */}
            <div className="w-full sm:w-72 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-700/80 flex items-center gap-2">
              <Search size={14} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={isRtl ? "البحث برقم البوليصة أو الاسم..." : "Search tracking or name..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            {/* Language filter tabs */}
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                onClick={() => setActiveTab('all')}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all ${activeTab === 'all' ? 'bg-brand-navy-900 text-white dark:bg-brand-green-500' : 'bg-slate-50 text-slate-500 dark:bg-slate-800 hover:text-slate-800'}`}
              >
                {isRtl ? "الكل" : "All"}
              </button>
              <button
                onClick={() => setActiveTab('unpaid')}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all ${activeTab === 'unpaid' ? 'bg-brand-navy-900 text-white dark:bg-brand-green-500' : 'bg-slate-50 text-slate-500 dark:bg-slate-800 hover:text-slate-800'}`}
              >
                {t.notPaid}
              </button>
              <button
                onClick={() => setActiveTab('paid')}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all ${activeTab === 'paid' ? 'bg-brand-navy-900 text-white dark:bg-brand-green-500' : 'bg-slate-50 text-slate-500 dark:bg-slate-800 hover:text-slate-800'}`}
              >
                {t.paid}
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            {filteredShipments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Layers size={36} className="mx-auto text-slate-300 stroke-[1.5]" />
                <p className="text-xs">{t.noData}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-slate-500">
                      <th className={`px-4 py-3 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>{isRtl ? "رقم الشحنة" : "Waybill ID"}</th>
                      <th className={`px-4 py-3 font-semibold ${isRtl ? 'text-right' : 'text-left'}`}>{isRtl ? "العميل والجهة" : "Client & Destination"}</th>
                      <th className="px-4 py-3 font-semibold text-center">{isRtl ? "الماليات والرسوم" : "COD & Fees"}</th>
                      <th className="px-4 py-3 font-semibold text-center">{t.paymentStatus}</th>
                      <th className={`px-4 py-3 font-semibold ${isRtl ? 'text-left' : 'text-right'}`}>{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {filteredShipments.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className={`px-4 py-3 font-mono font-bold text-slate-900 dark:text-white ${isRtl ? 'text-right' : 'text-left'}`}>{s.trackingNumber || 'GLB-TEMP'}</td>
                        <td className={`px-4 py-3 ${isRtl ? 'text-right' : 'text-left'}`}>
                          <div className="font-extrabold text-slate-900 dark:text-slate-100">{s.senderCompany}</div>
                          <div className="text-[10px] text-slate-400">{s.receiverName} - {s.governorate}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="font-bold text-brand-green-500">{s.cod.toLocaleString()} {t.egp}</div>
                          <div className="text-[10px] text-slate-400">+{s.shippingFee || 50} {t.egp} {isRtl ? "رسوم شحن" : "shipping"}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {s.paymentStatus === 'paid' ? (
                            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-black">
                              {t.paid}
                            </span>
                          ) : (
                            <span className="bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded text-[10px] font-black">
                              {t.notPaid}
                            </span>
                          )}
                        </td>
                        <td className={`px-4 py-3 ${isRtl ? 'text-left' : 'text-right'}`}>
                          <div className="flex items-center gap-2 justify-end">
                            {s.paymentStatus !== 'paid' && (
                              <button
                                onClick={() => handleMarkAsPaid(s)}
                                className="bg-slate-100 hover:bg-brand-green-500 hover:text-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold px-2 py-1 rounded-md transition-all cursor-pointer"
                              >
                                {isRtl ? "تحصيل سداد" : "Collect"}
                              </button>
                            )}
                            <button
                              onClick={() => handlePrintReceipt(s)}
                              className="bg-brand-navy-900 dark:bg-brand-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1 hover:opacity-90 transition-all cursor-pointer"
                            >
                              <Printer size={11} /> {isRtl ? "فاتورة" : "Bill"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Invoice Generator Display Sidebar */}
        <div className="space-y-4 no-print">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className={`text-sm font-extrabold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 ${isRtl ? 'justify-start' : 'flex-row-reverse justify-end'}`}>
              <FileText className="text-brand-green-500" size={16} />
              <span>{isRtl ? "إصدار فاتورة إلكترونية ضريبية" : "Client TAX Invoice Generator"}</span>
            </h3>

            {selectedShipmentForInvoice ? (
              <div className="space-y-4">
                
                {/* Visual Invoice Paper Representation */}
                <div 
                  id="waybill-invoice-print-area" 
                  className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-4 text-xs font-sans text-slate-800 dark:text-slate-100"
                >
                  <div className="flex justify-between items-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-3">
                    <div className="text-right">
                      <h4 className="font-extrabold text-slate-950 dark:text-white text-[13px]">{settings.companyName}</h4>
                      <span className="text-[9px] text-slate-400 block">{settings.address}</span>
                      <span className="text-[9px] text-slate-400 font-mono block">{settings.phone}</span>
                    </div>
                    <div className="bg-slate-900 text-white rounded p-1.5 text-center font-bold font-mono">
                      {settings.logoEmoji || '📦'}
                    </div>
                  </div>

                  <div className="space-y-1 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{isRtl ? "رقم الفاتورة:" : "Invoice #:"}</span>
                      <span className="font-mono font-bold">INV-{selectedShipmentForInvoice.trackingNumber.slice(-6)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{isRtl ? "رقم الشحنة:" : "Waybill ID:"}</span>
                      <span className="font-mono font-bold">{selectedShipmentForInvoice.trackingNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{isRtl ? "العميل المرسل:" : "Sender Client:"}</span>
                      <span className="font-bold">{selectedShipmentForInvoice.senderCompany}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">{isRtl ? "المستلم:" : "Receiver:"}</span>
                      <span className="font-bold">{selectedShipmentForInvoice.receiverName}</span>
                    </div>
                  </div>

                  <div className="border-t border-b border-slate-200 dark:border-slate-700 py-2.5 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{isRtl ? "البند" : "Service Description"}</span>
                      <span>{isRtl ? "المجموع" : "Cost"}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>{isRtl ? "رسوم شحن الطرد" : "Express shipping fee"}</span>
                      <span>{(selectedShipmentForInvoice.shippingFee || 50).toLocaleString()} {t.egp}</span>
                    </div>
                    {selectedShipmentForInvoice.paymentStatus === 'cod' && (
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>{isRtl ? "تحصيل نقدي عند الاستلام COD" : "COD handling"}</span>
                        <span>{selectedShipmentForInvoice.cod.toLocaleString()} {t.egp}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 pt-1 font-bold">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>{isRtl ? "قيمة الضريبة المضافة (14%):" : "VAT Tax (14%):"}</span>
                      <span>{((selectedShipmentForInvoice.shippingFee || 50) * 0.14).toLocaleString()} {t.egp}</span>
                    </div>
                    <div className="flex justify-between text-[13px] text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-1.5">
                      <span>{isRtl ? "إجمالي المبلغ المستحق:" : "Total Amount Due:"}</span>
                      <span>{((selectedShipmentForInvoice.shippingFee || 50) * 1.14).toLocaleString()} {t.egp}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/10 text-[9px] p-2 rounded text-center text-slate-500 dark:text-slate-400 flex items-center gap-1 justify-center">
                    <ShieldCheck size={11} className="text-brand-green-500 shrink-0" />
                    <span>{isRtl ? "فاتورة معتمدة إلكترونياً من مصلحة الضرائب" : "Electronically validated tax invoice invoice system"}</span>
                  </div>
                </div>

                {/* Print button */}
                <button
                  onClick={() => {
                    window.print();
                    setIsInvoicePrinted(true);
                  }}
                  className="w-full bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs p-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Printer size={14} />
                  {isRtl ? "طباعة الفاتورة والإيصال" : "Print Official Invoice"}
                </button>

              </div>
            ) : (
              <div className="text-slate-400 text-xs py-12 text-center">
                {isRtl ? "اختر شحنة من القائمة لإصدار وحساب الفاتورة الضريبية فورا" : "Select any shipment from the table to view/print its tax ledger invoice"}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
