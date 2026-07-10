import React, { useState } from 'react';
import { Shipment } from '../types';
import { Search, MapPin, Truck, CheckCircle2, AlertCircle, Calendar, ShieldCheck, User, QrCode, ClipboardList, Sparkles } from 'lucide-react';
import { Language, translations } from '../lib/locale';

interface TrackingViewProps {
  shipments: Shipment[];
  lang: Language;
}

export default function TrackingView({ shipments, lang }: TrackingViewProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const [inputTracking, setInputTracking] = useState('');
  const [searchedTracking, setSearchedTracking] = useState('');
  const [trackingResult, setTrackingResult] = useState<Shipment | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const query = inputTracking.trim();
    if (!query) return;

    setSearchedTracking(query);
    setHasSearched(true);

    const found = shipments.find(s => s.trackingNumber.toLowerCase() === query.toLowerCase());
    setTrackingResult(found || null);
  };

  const selectSample = (num: string) => {
    setInputTracking(num);
    setSearchedTracking(num);
    setHasSearched(true);
    const found = shipments.find(s => s.trackingNumber.toLowerCase() === num.toLowerCase());
    setTrackingResult(found || null);
  };

  // Get status of waybill stages
  const getStatusStage = (status: Shipment['status']) => {
    if (status === 'delivered') return 4;
    if (status === 'returned') return 4; // returned is also final state
    if (status === 'pending') return 1;
    // Otherwise in progress
    return 3; 
  };

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      
      {/* Tracking Input Header */}
      <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden text-center max-w-3xl mx-auto space-y-4">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-green-400/10 rounded-full blur-2xl -z-10 opacity-70"></div>
        
        <div className="space-y-1.5">
          <span className="bg-brand-green-400/20 text-brand-green-600 dark:text-brand-green-400 text-[10px] px-2.5 py-1 rounded-full font-bold inline-flex items-center gap-1">
            <QrCode size={12} /> {isRtl ? "نظام تتبع بوالص الشحن الفوري" : "Instant Waybill Tracker"}
          </span>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
            {t.trackShipment}
          </h1>
          <p className="text-slate-500 text-xs">
            {t.trackSubtitle}
          </p>
        </div>

        <form onSubmit={handleTrack} className="flex gap-2 max-w-lg mx-auto bg-slate-50 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <input
            type="text"
            placeholder={isRtl ? "أدخل رقم البوليصة مثل: GLB260700001" : "Enter Waybill Number e.g. GLB260700001"}
            value={inputTracking}
            onChange={(e) => setInputTracking(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-xs text-slate-800 dark:text-slate-100 pr-3 pl-3 text-center font-bold placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-5 py-2.5 rounded-lg transition-all shrink-0 cursor-pointer"
          >
            {t.trackBtn}
          </button>
        </form>

        {/* Try demo tracking numbers helper */}
        {shipments.length > 0 && (
          <div className="pt-2 text-center">
            <span className="text-[10px] text-slate-400 block mb-1.5">{isRtl ? "جرب تتبع إحدى البوالص التجريبية النشطة:" : "Try tracking an active waybill:"}</span>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {shipments.slice(0, 3).map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => selectSample(s.trackingNumber)}
                  className="bg-slate-100 hover:bg-brand-green-500/10 hover:text-brand-green-500 dark:bg-slate-800 text-[10px] font-bold font-mono px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  {s.trackingNumber} ({s.status === 'delivered' ? (isRtl ? 'تم التوصيل' : 'Delivered') : s.status === 'returned' ? (isRtl ? 'مرتجع' : 'Returned') : (isRtl ? 'قيد المعالجة' : 'Pending')})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tracking Results Output */}
      {hasSearched && (
        <div className="max-w-3xl mx-auto">
          {trackingResult ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Waybill Status Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm space-y-4 md:col-span-1">
                <h3 className={`text-xs font-black text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800 uppercase tracking-wider ${isRtl ? 'text-right' : 'text-left'}`}>
                  {isRtl ? "بيانات الشحنة والجهة" : "Waybill Metadata"}
                </h3>

                <div className={`space-y-3 text-xs ${isRtl ? 'text-right' : 'text-left'}`}>
                  <div>
                    <span className="text-slate-400 text-[10px] block">{isRtl ? "رقم التتبع الموحد" : "Tracking Sequence"}</span>
                    <strong className="text-slate-900 dark:text-white font-mono font-black text-sm">{trackingResult.trackingNumber}</strong>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block">{isRtl ? "الشركة المرسلة" : "Shipper Client"}</span>
                    <strong className="text-slate-800 dark:text-slate-200">{trackingResult.senderCompany}</strong>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] block">{isRtl ? "المستلم والوجهة" : "Receiver & Destination"}</span>
                    <strong className="text-slate-800 dark:text-slate-200 block">{trackingResult.receiverName}</strong>
                    <span className="text-slate-400 text-[10px] block mt-0.5">{trackingResult.governorate} - {trackingResult.city}</span>
                    <span className="text-[10px] text-slate-500 block leading-normal mt-0.5">{trackingResult.address}</span>
                  </div>

                  {trackingResult.driverName && (
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 mt-2">
                      <span className="text-slate-400 text-[9px] block mb-0.5">{isRtl ? "المندوب المسؤول" : "Courier Assigned"}</span>
                      <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                        <User size={12} className="text-brand-green-500" />
                        <span>{trackingResult.driverName}</span>
                      </div>
                      {trackingResult.vehiclePlate && (
                        <span className="text-[9px] text-slate-400 block mt-0.5">{isRtl ? "رقم السيارة / الموتوسيكل:" : "Vehicle Plate:"} {trackingResult.vehiclePlate}</span>
                      )}
                    </div>
                  )}

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                    <span className="text-slate-400 text-[10px] block">{isRtl ? "مبلغ COD المطلوب" : "COD Collect Amount"}</span>
                    <strong className="text-lg font-black text-brand-green-500">{trackingResult.cod.toLocaleString()} {t.egp}</strong>
                  </div>
                </div>
              </div>

              {/* Waybill Vertical Timeline */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm md:col-span-2">
                <h3 className={`text-xs font-black text-slate-400 pb-3 border-b border-slate-100 dark:border-slate-800 uppercase tracking-wider mb-5 ${isRtl ? 'text-right' : 'text-left'}`}>
                  {t.timelineTitle}
                </h3>

                <div className="relative">
                  {/* Vertical Line */}
                  <div className={`absolute top-0 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-800 ${isRtl ? 'right-4' : 'left-4'}`}></div>

                  {/* Milestones */}
                  <div className="space-y-6 relative">
                    
                    {/* Stage 1: Created */}
                    <div className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full border bg-emerald-500 border-emerald-500 flex items-center justify-center shrink-0 z-10 text-white`}>
                        <ClipboardList size={14} />
                      </div>
                      <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{isRtl ? "تم تسجيل البوليصة بنجاح" : "Waybill Created"}</h4>
                        <p className="text-[10px] text-slate-500">{t.timelinePending}</p>
                        <span className="text-[9px] font-semibold text-slate-400 block mt-1">{trackingResult.createdAt} — 08:30 AM</span>
                      </div>
                    </div>

                    {/* Stage 2: Picked Up */}
                    <div className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10 text-white ${
                        getStatusStage(trackingResult.status) >= 2 
                          ? 'bg-emerald-500 border-emerald-500' 
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}>
                        <MapPin size={14} />
                      </div>
                      <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{isRtl ? "تم استلام الشحنة وتأكيدها" : "Sorting Center Inbound"}</h4>
                        <p className="text-[10px] text-slate-500">{t.timelinePickup}</p>
                        {getStatusStage(trackingResult.status) >= 2 && (
                          <span className="text-[9px] font-semibold text-slate-400 block mt-1">{trackingResult.createdAt} — 12:45 PM</span>
                        )}
                      </div>
                    </div>

                    {/* Stage 3: In Transit */}
                    <div className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10 text-white ${
                        getStatusStage(trackingResult.status) >= 3 
                          ? 'bg-emerald-500 border-emerald-500' 
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}>
                        <Truck size={14} />
                      </div>
                      <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">{isRtl ? "جاري تسليم الشحنة مع المندوب" : "Out for Delivery"}</h4>
                        <p className="text-[10px] text-slate-500">{t.timelineInTransit}</p>
                        {getStatusStage(trackingResult.status) >= 3 && (
                          <span className="text-[9px] font-semibold text-slate-400 block mt-1">{trackingResult.createdAt} — 03:15 PM</span>
                        )}
                      </div>
                    </div>

                    {/* Stage 4: Delivered or Returned */}
                    <div className="flex items-start gap-4">
                      <div className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 z-10 text-white ${
                        trackingResult.status === 'delivered' 
                          ? 'bg-emerald-500 border-emerald-500' 
                          : trackingResult.status === 'returned'
                          ? 'bg-rose-500 border-rose-500'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                      }`}>
                        <CheckCircle2 size={14} />
                      </div>
                      <div className={`space-y-0.5 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h4 className="font-extrabold text-xs text-slate-900 dark:text-white">
                          {trackingResult.status === 'delivered' 
                            ? (isRtl ? "تم التوصيل والتحصيل بنجاح" : "Successfully Delivered")
                            : trackingResult.status === 'returned'
                            ? (isRtl ? "تم رفض الاستلام من العميل (مرتجع)" : "Delivery Rejected / Returned")
                            : (isRtl ? "قيد التسليم النهائي" : "Pending final delivery milestone")}
                        </h4>
                        <p className="text-[10px] text-slate-500">
                          {trackingResult.status === 'delivered'
                            ? t.timelineDelivered
                            : trackingResult.status === 'returned'
                            ? t.timelineReturned
                            : (isRtl ? "بانتظار تأكيد العميل واستلام النقدية" : "Under delivery routing")}
                        </p>
                        {trackingResult.status === 'delivered' && (
                          <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-100 dark:border-slate-800 text-[10px] mt-1 text-brand-green-500 font-semibold flex items-center gap-1">
                            <ShieldCheck size={12} />
                            <span>{isRtl ? "تم التوقيع من العميل وتحصيل المبلغ نقداً" : "Signature received, cash verified successfully"}</span>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 shadow-sm text-center max-w-md mx-auto space-y-3">
              <AlertCircle size={36} className="mx-auto text-rose-500 stroke-[1.5]" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">{isRtl ? "بوليصة غير موجودة" : "Waybill Not Found"}</h3>
              <p className="text-slate-500 text-xs leading-normal">{t.noShipmentFound}</p>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
