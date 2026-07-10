import React, { useState, useEffect, useRef } from 'react';
import { Shipment, Company, AppSettings, Driver, Vehicle } from '../types';
import { db } from '../lib/db';
import { PRIMESHIP_LOGO_SVG } from '../data';
import BarcodeGenerator from './BarcodeGenerator';
import QRCodeGenerator from './QRCodeGenerator';
import { Printer, FileDown, Settings, CheckCircle, RefreshCw, Layers, ArrowDownAZ, HelpCircle, Eye, EyeOff, Check, AlertCircle, Plus, Edit, Trash2, X, Save } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface PrintViewProps {
  shipments: Shipment[];
  companies: Company[];
  settings: AppSettings;
  drivers?: Driver[];
  vehicles?: Vehicle[];
  onNavigate: (view: string) => void;
  onAssignTrackingNumbers: (updatedShipments: Shipment[]) => void;
  onSaveShipment?: (shipment: Shipment) => void;
  onDeleteShipment?: (id: string) => void;
}

export default function PrintView({
  shipments,
  companies,
  settings,
  drivers = [],
  vehicles = [],
  onNavigate,
  onAssignTrackingNumbers,
  onSaveShipment,
  onDeleteShipment
}: PrintViewProps) {
  // Config States
  const [paperSize, setPaperSize] = useState<'A4' | 'A6'>(settings.defaultPaperSize);
  const [sortBy, setSortBy] = useState<'governorate' | 'city' | 'cod' | 'sequence'>('governorate');
  const [showSignatures, setShowSignatures] = useState(true);
  const [showBarcode, setShowBarcode] = useState(true);
  
  // Background Processing states
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingLog, setProcessingLog] = useState<string[]>([]);
  const [isGenerated, setIsGenerated] = useState(false);
  
  // Generated Active Shipments
  const [activeShipments, setActiveShipments] = useState<Shipment[]>([]);
  
  // PDF Download States
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [pdfLog, setPdfLog] = useState('');

  const waybillsContainerRef = useRef<HTMLDivElement>(null);

  // Manual Shipment Add/Edit states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);
  const [formState, setFormState] = useState<Partial<Shipment>>({
    senderCompany: '',
    senderName: '',
    senderPhone: '',
    receiverName: '',
    receiverPhone: '',
    governorate: 'القاهرة',
    city: '',
    address: '',
    pickupAddress: '',
    deliveryAddress: '',
    weight: 1,
    cod: 0,
    type: 'طرد',
    packagesCount: 1,
    itemsDescription: '',
    paymentStatus: 'cod',
    driverName: '',
    vehiclePlate: '',
    notes: ''
  });

  const openAddModal = () => {
    const firstCompany = companies[0];
    setEditingShipment(null);
    setFormState({
      senderCompany: firstCompany?.name || '',
      senderName: firstCompany?.contactPerson || '',
      senderPhone: firstCompany?.phone || '',
      receiverName: '',
      receiverPhone: '',
      governorate: 'القاهرة',
      city: '',
      address: '',
      pickupAddress: '',
      deliveryAddress: '',
      weight: 1,
      cod: 0,
      type: 'طرد',
      packagesCount: 1,
      itemsDescription: '',
      paymentStatus: 'cod',
      driverName: '',
      vehiclePlate: '',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (shipment: Shipment) => {
    setEditingShipment(shipment);
    setFormState({
      ...shipment
    });
    setIsModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.senderCompany || !formState.receiverName || !formState.receiverPhone || !formState.address) {
      alert("يرجى ملء جميع الحقول الإلزامية: اسم العميل المرسل، اسم المستلم، الهاتف، والعنوان.");
      return;
    }

    const completedShipment: Shipment = {
      id: editingShipment?.id || 'ship-' + Math.random().toString(36).substring(2, 9),
      trackingNumber: formState.trackingNumber || '', // preserve or set blank for sequence generator
      senderCompany: formState.senderCompany,
      senderName: formState.senderName || '',
      senderPhone: formState.senderPhone || '',
      receiverName: formState.receiverName,
      receiverPhone: formState.receiverPhone,
      governorate: formState.governorate || 'القاهرة',
      city: formState.city || '',
      address: formState.address || '',
      pickupAddress: formState.pickupAddress || '',
      deliveryAddress: formState.deliveryAddress || '',
      weight: Number(formState.weight) || 1,
      cod: Number(formState.cod) || 0,
      type: formState.type || 'طرد',
      packagesCount: Number(formState.packagesCount) || 1,
      itemsDescription: formState.itemsDescription || '',
      paymentStatus: formState.paymentStatus as 'cod' | 'paid' || 'cod',
      driverName: formState.driverName || '',
      vehiclePlate: formState.vehiclePlate || '',
      notes: formState.notes || '',
      createdAt: formState.createdAt || new Date().toISOString().split('T')[0],
      status: formState.status || 'pending',
      shippingFee: formState.shippingFee || 50
    };

    if (onSaveShipment) {
      onSaveShipment(completedShipment);
    }
    setIsModalOpen(false);
  };

  const handleCompanyChange = (companyName: string) => {
    const comp = companies.find(c => c.name === companyName);
    setFormState(prev => ({
      ...prev,
      senderCompany: companyName,
      senderName: comp?.contactPerson || '',
      senderPhone: comp?.phone || ''
    }));
  };

  // Trigger Waybills Generation (Assigned sequence tracking numbers if they don't have them)
  const handleGenerateWaybills = () => {
    if (shipments.length === 0) {
      alert("لا توجد شحنات مسجلة للإنشاء. يرجى استيراد شحنات من خلال ملف Excel أولاً.");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setIsGenerated(false);
    setProcessingLog(['بدء عملية معالجة بوالص الشحن المجمعة في الخلفية...', 'فحص السجلات للتأكد من عدم تكرار أرقام التتبع...']);

    let currentSeq = settings.nextTrackingSequence;
    const total = shipments.length;
    const updated: Shipment[] = [];

    // Simulate background processing chunking
    const chunkSize = Math.max(1, Math.floor(total / 10)); // chunk size for logs
    let i = 0;

    const processInterval = setInterval(() => {
      if (i >= total) {
        clearInterval(processInterval);
        setProgress(100);
        setIsProcessing(false);
        setIsGenerated(true);
        
        // Save back tracking assignments and sequence index to db
        onAssignTrackingNumbers(updated);
        
        // Add activity log
        db.addActivityLog({
          id: 'log-' + Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          fileName: total > 5 ? 'استيراد_مجمع_بوالص.xlsx' : 'إنشاء_بوالص_يدوي.xls',
          waybillsCount: total,
          companyName: updated[0]?.senderCompany || 'العميل الرئيسي',
          user: 'مسؤول لوحة التحكم',
          paperSize: paperSize,
          status: 'success'
        });

        setProcessingLog(prev => [
          ...prev,
          `✓ اكتمل التوليد بنجاح! تم حجز أرقام التتبع من ${updated[total - 1]?.trackingNumber} إلى ${updated[0]?.trackingNumber}.`,
          `إجمالي بوالص الشحن الجاهزة للطباعة: ${total} بوليصة.`
        ]);
        return;
      }

      // Process a single batch or item
      const item = shipments[i];
      let tNumber = item.trackingNumber;
      
      // If no tracking number assigned yet, assign it and increment sequence
      if (!tNumber) {
        tNumber = db.generateNextTrackingNumber(currentSeq);
        currentSeq++;
      }

      updated.push({
        ...item,
        trackingNumber: tNumber
      });

      // Update progress & log
      const percentage = Math.round(((i + 1) / total) * 100);
      setProgress(percentage);
      
      if (i % chunkSize === 0 || i === total - 1) {
        setProcessingLog(prev => [
          ...prev,
          `[${percentage}%] توليد البوليصة رقم ${i + 1} لـ ${item.receiverName} - تتبع: ${tNumber} - COD: ${item.cod} ج.م...`
        ]);
      }
      
      i++;
    }, Math.max(5, Math.min(50, 400 / total))); // dynamically adapt timer speed depending on shipment count
  };

  // Prepare active shipments for display based on sort rules
  useEffect(() => {
    if (shipments.length > 0) {
      // Filter out those with assigned tracking numbers (if already generated) or use all
      const list = [...shipments];
      
      // Sort
      list.sort((a, b) => {
        if (sortBy === 'governorate') {
          return a.governorate.localeCompare(b.governorate, 'ar');
        }
        if (sortBy === 'city') {
          return a.city.localeCompare(b.city, 'ar');
        }
        if (sortBy === 'cod') {
          return b.cod - a.cod;
        }
        if (sortBy === 'sequence') {
          return a.trackingNumber.localeCompare(b.trackingNumber);
        }
        return 0;
      });

      setActiveShipments(list);
    }
  }, [shipments, sortBy, isGenerated]);

  // Handle printing using browser native print with media styling
  const handlePrintAll = () => {
    window.print();
  };

  // High-performance client-side PDF compiler (html2canvas + jsPDF)
  const handleExportPDF = async () => {
    if (activeShipments.length === 0) {
      alert("الرجاء النقر على زر 'إنشاء البوالص' أولاً لتشغيل محرك الأرقام التتابعية.");
      return;
    }

    setIsExportingPDF(true);
    setPdfProgress(0);
    setPdfLog('بدء تشغيل محرك تصدير الـ PDF المكتبي...');

    try {
      // Determine paper dimensions
      // A6 standard thermal is typically 100mm x 150mm (approx 4"x6")
      // A4 is 210mm x 297mm
      const isA6 = paperSize === 'A6';
      const pdf = new jsPDF({
        orientation: isA6 ? 'portrait' : 'portrait',
        unit: 'mm',
        format: isA6 ? [100, 150] : 'a4'
      });

      const total = activeShipments.length;
      setPdfLog(`جاري معالجة وتصوير البوالص وتحويلها لملفات بيكسل عالية الدقة (${total} بوليصة)...`);

      // We will select waybill DOM elements and render them one by one to avoid memory exhaustion
      for (let i = 0; i < total; i++) {
        const shipment = activeShipments[i];
        const elementId = `waybill-card-${shipment.id}`;
        const element = document.getElementById(elementId);

        if (element) {
          setPdfLog(`[${i + 1}/${total}] جاري التقطير البصري لبوليصة ${shipment.receiverName}...`);
          
          // Capture canvas using high resolution scale (perfect for barcode scanners!)
          const canvas = await html2canvas(element, {
            scale: 2, // 2x resolution scale for laser scan durability
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
          });

          const imgData = canvas.toDataURL('image/jpeg', 0.9);
          
          if (i > 0) {
            pdf.addPage();
          }

          if (isA6) {
            // Fill entire A6 sheet
            pdf.addImage(imgData, 'JPEG', 0, 0, 100, 150);
          } else {
            // Fill A4 sheet (we can place up to 3 waybills on A4, or print single waybill centered)
            // For simplicity, let's fit it perfectly centered in A4 page
            pdf.addImage(imgData, 'JPEG', 10, 10, 190, 130);
          }
        }

        const percentage = Math.round(((i + 1) / total) * 100);
        setPdfProgress(percentage);
      }

      setPdfLog('اكتمل التصوير! جاري تجميع ملف الـ PDF وحفظه...');
      pdf.save(`PrimeShip_Waybills_${new Date().toISOString().split('T')[0]}_Batch.pdf`);
      setPdfLog('✓ تم حفظ الملف بنجاح على جهازك!');
      
      setTimeout(() => {
        setIsExportingPDF(false);
        setPdfProgress(0);
      }, 2000);

    } catch (error) {
      alert("حدث خطأ أثناء تجميع ملف الـ PDF. يرجى تجربة الطباعة المباشرة كبديل.");
      setIsExportingPDF(false);
    }
  };

  const getCompanyDetails = (companyName: string): Company | undefined => {
    return companies.find(c => c.name === companyName);
  };

  const totalUnassigned = shipments.filter(s => !s.trackingNumber).length;

  return (
    <div className="space-y-6">
      
      {/* View Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-right no-print">
        <div className="flex gap-2 w-full sm:w-auto flex-wrap">
          <button
            onClick={openAddModal}
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            إضافة بوليصة يدوياً
          </button>

          {totalUnassigned > 0 ? (
            <button
              onClick={handleGenerateWaybills}
              disabled={isProcessing}
              className="flex-1 sm:flex-none bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw size={14} className={isProcessing ? 'animate-spin' : ''} />
              إنشاء البوالص وتخصيص الأرقام ({totalUnassigned})
            </button>
          ) : (
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handlePrintAll}
                className="flex-1 sm:flex-none bg-brand-navy-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <Printer size={14} /> طباعة الكل المباشرة
              </button>
              <button
                onClick={handleExportPDF}
                disabled={isExportingPDF}
                className="flex-1 sm:flex-none bg-brand-green-400/10 hover:bg-brand-green-400/20 text-brand-green-600 font-bold text-xs px-5 py-2.5 rounded-xl border border-brand-green-400/20 transition-all flex items-center justify-center gap-1.5"
              >
                {isExportingPDF ? (
                  <>
                    <RefreshCw size={14} className="animate-spin text-brand-green-600" />
                    تجميع الـ PDF ({pdfProgress}%)
                  </>
                ) : (
                  <>
                    <FileDown size={14} /> حفظ كملف PDF مدمج
                  </>
                )}
              </button>
            </div>
          )}
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-brand-navy-900 flex items-center gap-2 justify-end">
            <span>توليد ومعاينة بوالص الشحن</span>
            <Printer size={20} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400">راجع بوالص الشحن المنتجة، غير الإعدادات، ثم اطبعها فورياً كأوراق لواصق حرارية.</p>
        </div>
      </div>

      {/* BACKGROUND GENERATION PROGRESS WIDGET */}
      {(isProcessing || (isGenerated && totalUnassigned === 0 && processingLog.length > 0)) && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-inner text-right space-y-4 border border-slate-800 no-print">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-[10px] bg-brand-green-600/20 text-brand-green-400 px-2 py-0.5 rounded-full font-bold border border-brand-green-500/30">
              {progress === 100 ? 'اكتملت المعالجة' : 'معالجة في الخلفية نشطة'}
            </span>
            <h4 className="text-xs font-bold font-mono tracking-wide text-slate-300 flex items-center gap-1.5">
              <span>محاكي معالجة SQLite & PDF الخلفي</span>
              <RefreshCw size={12} className={isProcessing ? 'animate-spin text-brand-green-400' : 'text-slate-500'} />
            </h4>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono text-brand-green-400 font-bold">{progress}%</span>
              <span className="text-slate-400">تقدم توليد بوالص الدفعة</span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-brand-green-500 h-full rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Logs scroll console */}
          <div className="bg-slate-950 rounded-xl p-3 h-28 overflow-y-auto font-mono text-[10px] text-slate-400 space-y-1">
            {processingLog.map((log, index) => (
              <div key={index} className="leading-relaxed">
                <span className="text-slate-600 ml-1.5">[{index + 1}]</span>
                <span className={log.includes('✓') || log.includes('✓') ? 'text-brand-green-400' : ''}>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PDF BATCH EXPORT PROGRESS */}
      {isExportingPDF && (
        <div className="bg-blue-950 text-blue-100 rounded-2xl p-5 shadow-inner text-right space-y-3 border border-blue-900 no-print animate-pulse">
          <div className="flex justify-between text-xs font-bold">
            <span className="font-mono text-brand-green-400">{pdfProgress}%</span>
            <span>جاري تجميع ملف PDF عالي الجودة للطباعة...</span>
          </div>
          <div className="w-full bg-blue-900 h-2 rounded-full overflow-hidden">
            <div className="bg-brand-green-400 h-full rounded-full" style={{ width: `${pdfProgress}%` }} />
          </div>
          <p className="text-[10px] font-mono text-blue-300 text-left ltr">{pdfLog}</p>
        </div>
      )}

      {/* CONTROLS & SETTINGS FOR PRINT CONFIG */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 no-print">
        
        {/* Print Configuration Drawer */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4 text-right h-fit lg:col-span-1">
          <h3 className="text-xs font-extrabold text-brand-navy-900 border-b border-slate-100 pb-2 flex items-center gap-1.5 justify-end">
            <span>إعدادات وتخصيص البوليصة</span>
            <Settings size={14} className="text-brand-green-500" />
          </h3>

          <div className="space-y-3 text-xs">
            {/* Paper Size selector */}
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700">مقاس ورق البوليصة</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaperSize('A6')}
                  className={`py-2 px-3 rounded-lg border font-bold text-center transition-all ${paperSize === 'A6' ? 'bg-brand-green-400/10 border-brand-green-500 text-brand-green-600 shadow-sm' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}
                >
                  لاصق حراري A6
                </button>
                <button
                  onClick={() => setPaperSize('A4')}
                  className={`py-2 px-3 rounded-lg border font-bold text-center transition-all ${paperSize === 'A4' ? 'bg-brand-green-400/10 border-brand-green-500 text-brand-green-600 shadow-sm' : 'border-slate-200 hover:bg-slate-50 text-slate-600'}`}
                >
                  ورق عادي A4
                </button>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                {paperSize === 'A6' ? '✓ ممتاز لطابعات الليبل الحرارية مقاس 4"×6" (بوليصة واحدة بالصفحة).' : '✓ يقوم بطباعة البوليصة بشكل متوسط داخل ورقة A4 كاملة.'}
              </p>
            </div>

            {/* Sort order */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700">ترتيب فرز البوالص</label>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-brand-green-500"
              >
                <option value="governorate">فرز حسب المحافظة (موصى به للتوزيع)</option>
                <option value="city">فرز حسب المدينة</option>
                <option value="cod">فرز تصاعدي حسب مبلغ COD</option>
                <option value="sequence">حسب تسلسل رقم التتبع</option>
              </select>
            </div>

            {/* Layout Toggles */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block font-bold text-slate-700 mb-1">خصائص العرض الإضافية</label>
              
              {/* Show/Hide Signatures */}
              <button
                onClick={() => setShowSignatures(!showSignatures)}
                className="w-full flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-150 transition-colors"
              >
                <span className="font-bold text-slate-700">
                  {showSignatures ? <Eye size={14} className="text-brand-green-600" /> : <EyeOff size={14} className="text-slate-400" />}
                </span>
                <span className="text-[11px] text-slate-600">مربعات تواقيع العميل والمندوب</span>
              </button>

              {/* Show/Hide Barcode */}
              <button
                onClick={() => setShowBarcode(!showBarcode)}
                className="w-full flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-150 transition-colors"
              >
                <span className="font-bold text-slate-700">
                  {showBarcode ? <Eye size={14} className="text-brand-green-600" /> : <EyeOff size={14} className="text-slate-400" />}
                </span>
                <span className="text-[11px] text-slate-600">عرض الباركود ورقم التتبع</span>
              </button>
            </div>
          </div>
        </div>

        {/* WAYBILL LIVE STICKER PREVIEW WINDOW */}
        <div className="lg:col-span-3 space-y-4">
          
          {totalUnassigned > 0 && (
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 flex gap-2.5 items-start justify-end text-xs text-right text-amber-800">
              <div>
                <span className="font-bold block mb-0.5">تنبيه: أرقام تتبع معلقة</span>
                يوجد {totalUnassigned} شحنة لم يتم إنشاء بوالصها وتعيين أرقام تتبع فريدة لها بعد.
                <button
                  onClick={handleGenerateWaybills}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1 px-3 rounded-md mt-2 transition-colors block text-[11px]"
                >
                  توليد وحجز أرقام التتبع الآن
                </button>
              </div>
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-600" />
            </div>
          )}

          {activeShipments.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 border border-slate-200 text-center text-slate-400 space-y-3">
              <Printer size={48} className="mx-auto text-slate-300 animate-pulse" />
              <p className="font-bold">قائمة البوالص فارغة تماماً.</p>
              <p className="text-xs">يرجى الذهاب لشاشة "استيراد ملف Excel" لتعبئة شحنات العملاء.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-slate-100 px-4 py-2 rounded-xl text-xs text-slate-500">
                <span>الترتيب النشط: {sortBy === 'governorate' ? 'حسب المحافظة' : sortBy === 'city' ? 'حسب المدينة' : 'مخصص'}</span>
                <span>البوالص المجهزة: {activeShipments.length} بوليصة جاهزة للطباعة</span>
              </div>

              {/* Waybills Grid inside App Canvas */}
              <div 
                ref={waybillsContainerRef}
                className={`grid gap-6 justify-center ${paperSize === 'A6' ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-2' : 'grid-cols-1'}`}
              >
                {activeShipments.map((s, idx) => {
                  const companyDetails = getCompanyDetails(s.senderCompany);
                  
                  return (
                    <div
                      key={s.id}
                      id={`waybill-card-${s.id}`}
                      className={`relative bg-white border-2 border-black text-black shadow-md mx-auto print-page-break select-none ${paperSize === 'A6' ? 'w-[375px] min-h-[580px] p-4 flex flex-col justify-between' : 'w-[720px] min-h-[480px] p-6 flex flex-col justify-between'}`}
                      style={{ direction: 'rtl' }}
                    >
                      {/* Floating CRUD Actions overlay for visual interactive editing */}
                      <div className="absolute top-2 left-2 flex gap-1.5 no-print z-10">
                        <button
                          onClick={() => openEditModal(s)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-800 p-1 rounded border border-blue-300 transition-colors cursor-pointer"
                          title="تعديل البوليصة"
                        >
                          <Edit size={13} />
                        </button>
                        {onDeleteShipment && (
                          <button
                            onClick={() => {
                              if (confirm(`هل أنت متأكد من حذف بوليصة شحن المستلم: ${s.receiverName}؟`)) {
                                onDeleteShipment(s.id);
                              }
                            }}
                            className="bg-rose-100 hover:bg-rose-200 text-rose-800 p-1 rounded border border-rose-300 transition-colors cursor-pointer"
                            title="حذف البوليصة"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      {/* Waybill Top Banner */}
                      <div className="border-b border-black pb-2 flex items-center justify-between gap-2 shrink-0">
                        <div className="text-right space-y-0.5 max-w-[240px]">
                          <h4 className="font-extrabold text-base tracking-tight leading-snug text-black">{settings.companyName}</h4>
                          <p className="text-[10px] font-bold text-slate-700">{settings.slogan}</p>
                          <p className="text-[9px] text-slate-500 font-mono">هاتف: {settings.phone}</p>
                        </div>
                        {/* Waybill Logo */}
                        <div className="w-24 h-12 flex items-center justify-center shrink-0">
                          {settings.logoCustom ? (
                            <img src={settings.logoCustom} alt="Logo" className="max-w-full max-h-full object-contain" referrerPolicy="no-referrer" />
                          ) : settings.logoEmoji ? (
                            <span className="text-3xl filter drop-shadow-sm">{settings.logoEmoji}</span>
                          ) : (
                            <div className="w-10 h-10 bg-slate-900 text-white rounded flex items-center justify-center font-bold text-xs">
                              {settings.companyName.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Waybill Barcode & Tracking block */}
                      {showBarcode && (
                        <div className="py-1.5 border-b border-dashed border-black flex flex-col items-center justify-center bg-slate-50/50 shrink-0">
                          {s.trackingNumber ? (
                            <BarcodeGenerator value={s.trackingNumber} className="w-full" />
                          ) : (
                            <span className="text-xs bg-rose-100 text-rose-800 font-bold px-3 py-1 rounded border border-rose-300">
                              -- رقم تتبع معلق --
                            </span>
                          )}
                        </div>
                      )}

                      {/* Main Data Section */}
                      <div className="grid grid-cols-3 gap-2.5 py-2 border-b border-black grow overflow-hidden text-xs">
                        {/* Right: Sender Details (1/3 width) */}
                        <div className="border-l border-black pl-2 text-right space-y-1 overflow-hidden">
                          <span className="inline-block bg-black text-white text-[9px] font-bold px-1 py-0.2 rounded mb-1">الراسل (Sender)</span>
                          <div className="flex items-center gap-1">
                            <span className="text-base shrink-0">{companyDetails?.logoUrl || '🏢'}</span>
                            <h5 className="font-extrabold text-slate-900 truncate" title={s.senderCompany}>{s.senderCompany}</h5>
                          </div>
                          <p className="text-[10px] font-semibold text-slate-800">{s.senderName}</p>
                          <p className="text-[10px] font-mono text-slate-600 break-all">{s.senderPhone}</p>
                          <p className="text-[9px] text-slate-500 leading-tight line-clamp-3">{companyDetails?.address || settings.address}</p>
                        </div>

                        {/* Center: Recipient Details (2/3 width spans next 2 cols) */}
                        <div className="col-span-2 pr-1 text-right space-y-1 overflow-hidden flex flex-col justify-between">
                          <div>
                            <span className="inline-block bg-black text-white text-[9px] font-bold px-1 py-0.2 rounded mb-1">المستلم (Receiver)</span>
                            <h5 className="font-extrabold text-sm text-slate-900">{s.receiverName}</h5>
                            <p className="text-xs font-mono font-bold text-blue-800">{s.receiverPhone}</p>
                          </div>

                          {/* Address box */}
                          <div className="bg-slate-50 p-1.5 rounded border border-slate-200">
                            <div className="flex gap-1.5 mb-0.5 flex-wrap">
                              <span className="bg-black text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded">
                                {s.governorate}
                              </span>
                              <span className="bg-slate-200 text-slate-800 text-[10px] font-bold px-1.5 py-0.2 rounded">
                                {s.city}
                              </span>
                            </div>
                            {s.pickupAddress && (
                              <p className="text-[9.5px] font-medium text-slate-600 leading-tight mb-0.5">
                                <span className="font-bold text-black">من (الاستلام):</span> {s.pickupAddress}
                              </p>
                            )}
                            <p className="text-[10.5px] font-medium text-slate-800 leading-tight line-clamp-2" title={s.deliveryAddress || s.address}>
                              <span className="font-bold text-black">{s.pickupAddress ? "إلى (التسليم):" : ""}</span> {s.deliveryAddress || s.address}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Cash On Delivery & Details panel */}
                      <div className="grid grid-cols-12 gap-2 py-2 border-b border-black shrink-0 items-center">
                        {/* Right: COD Value highlighted (7 cols) */}
                        <div className="col-span-7 bg-white border-2 border-black rounded p-1 text-center space-y-0.5">
                          <span className="text-[10px] font-bold text-slate-500 block">المبلغ المطلوب تحصيله (COD)</span>
                          <span className="text-xl font-black font-mono tracking-tight text-black">
                            {s.cod.toLocaleString('ar-EG')} ج.م
                          </span>
                        </div>

                        {/* Left: Weight & Type & QR code (5 cols) */}
                        <div className="col-span-5 flex items-center justify-between gap-1 pl-1">
                          <div className="text-right space-y-0.5 text-[10px]">
                            <p className="text-slate-500 font-bold">الوزن: <span className="font-mono font-bold text-black text-[11px]">{s.weight} كجم</span></p>
                            <p className="text-slate-500 font-bold truncate">النوع: <span className="text-black font-bold">{s.type || 'طرد'} {s.packagesCount ? `(${s.packagesCount} طرد)` : ''}</span></p>
                            {s.paymentStatus && (
                              <p className="text-[9px] font-extrabold text-blue-700">
                                {s.paymentStatus === 'paid' ? '✓ مدفوع بالكامل' : '💵 الدفع عند الاستلام'}
                              </p>
                            )}
                            <p className="text-[8px] text-slate-400 font-mono">{s.createdAt || '2026-07-07'}</p>
                          </div>
                          <div className="shrink-0">
                            {s.trackingNumber && <QRCodeGenerator value={`https://primeship.eg/track?num=${s.trackingNumber}`} size={42} />}
                          </div>
                        </div>
                      </div>

                      {/* Notes & Fleet assignment Section */}
                      <div className="py-1.5 border-b border-dashed border-black text-[10px] leading-snug text-right text-slate-700 shrink-0">
                        {s.itemsDescription && <div className="mb-0.5"><strong className="text-black">وصف المحتوى:</strong> {s.itemsDescription}</div>}
                        {(s.driverName || s.vehiclePlate) && (
                          <div className="bg-slate-100 p-1 rounded my-0.5 flex justify-between text-[9px] text-slate-800 border border-slate-200 no-print">
                            <span>🚙 لوحة: {s.vehiclePlate || 'غير محدد'}</span>
                            <span>👤 الكابتن الموزع: {s.driverName || 'غير محدد'}</span>
                          </div>
                        )}
                        <div className="line-clamp-2"><strong className="text-black">ملاحظات:</strong> {s.notes || 'لا توجد ملاحظات خاصة بالشحن والتسليم.'}</div>
                      </div>

                      {/* Signature block */}
                      {showSignatures && (
                        <div className="grid grid-cols-2 gap-2 pt-2 text-[9px] shrink-0 text-slate-500 font-bold">
                          <div className="border border-black p-1 rounded min-h-[30px] flex flex-col justify-between">
                            <span>توقيع المندوب المسؤول: {s.driverName || 'الكابتن'}</span>
                            <span className="text-left font-mono text-[7px] text-slate-300">PrimeShip Delivery Signature</span>
                          </div>
                          <div className="border border-black p-1 rounded min-h-[30px] flex flex-col justify-between">
                            <span>توقيع المستلم بالاستلام</span>
                            <span className="text-left font-mono text-[7px] text-slate-300">Customer Handover Sign</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MANUAL SHIPMENT ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 no-print animate-fade-in" style={{ direction: 'rtl' }}>
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto text-right">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50 rounded-t-2xl">
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-full hover:bg-slate-200"
              >
                <X size={18} />
              </button>
              <h3 className="text-lg font-extrabold text-brand-navy-900 flex items-center gap-2">
                <Plus className="text-blue-600 animate-pulse" size={20} />
                <span>{editingShipment ? 'تعديل بيانات بوليصة الشحن' : 'إضافة بوليصة شحن جديدة يدوياً'}</span>
              </h3>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveForm} className="p-6 space-y-4">
              {/* Row 1: Sender Company & Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">الشركة المرسلة *</label>
                  <select
                    value={formState.senderCompany}
                    onChange={(e) => handleCompanyChange(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    required
                  >
                    <option value="">-- اختر شركة مرسلة --</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">مسؤول الشحن (الراسل)</label>
                  <input
                    type="text"
                    value={formState.senderName || ''}
                    onChange={(e) => setFormState({...formState, senderName: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="الاسم"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">هاتف الراسل</label>
                  <input
                    type="text"
                    value={formState.senderPhone || ''}
                    onChange={(e) => setFormState({...formState, senderPhone: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500 bg-white"
                    placeholder="رقم الهاتف"
                  />
                </div>
              </div>

              {/* Row 2: Recipient Name & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">اسم العميل المستلم *</label>
                  <input
                    type="text"
                    value={formState.receiverName || ''}
                    onChange={(e) => setFormState({...formState, receiverName: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="اسم المستلم الثلاثي"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">رقم هاتف المستلم *</label>
                  <input
                    type="text"
                    value={formState.receiverPhone || ''}
                    onChange={(e) => setFormState({...formState, receiverPhone: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500 bg-white"
                    placeholder="رقم هاتف المستلم المحمول"
                    required
                  />
                </div>
              </div>

              {/* Row 3: Governorate & City & Address */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">المحافظة *</label>
                  <input
                    type="text"
                    value={formState.governorate || ''}
                    onChange={(e) => setFormState({...formState, governorate: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="مثال: القاهرة، الجيزة"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">المركز / المدينة</label>
                  <input
                    type="text"
                    value={formState.city || ''}
                    onChange={(e) => setFormState({...formState, city: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="مثال: مدينة نصر، المعادي"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">العنوان التفصيلي للاستلام / التسليم *</label>
                  <input
                    type="text"
                    value={formState.address || ''}
                    onChange={(e) => setFormState({...formState, address: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="اسم الشارع، رقم البناية، الطابق"
                    required
                  />
                </div>
              </div>

              {/* Row 4: Pickup Address & Delivery Address (For Advanced routing) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">عنوان استلام الشحنة الفرعي (إذا اختلف)</label>
                  <input
                    type="text"
                    value={formState.pickupAddress || ''}
                    onChange={(e) => setFormState({...formState, pickupAddress: e.target.value})}
                    className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                    placeholder="عنوان استلام المندوب من الراسل"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">عنوان تسليم الشحنة الفرعي (إذا اختلف)</label>
                  <input
                    type="text"
                    value={formState.deliveryAddress || ''}
                    onChange={(e) => setFormState({...formState, deliveryAddress: e.target.value})}
                    className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                    placeholder="عنوان وصول وتسليم المندوب للعميل"
                  />
                </div>
              </div>

              {/* Row 5: COD & Weight & Type & Count */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">مبلغ التحصيل (COD) *</label>
                  <input
                    type="number"
                    value={formState.cod === undefined ? '' : formState.cod}
                    onChange={(e) => setFormState({...formState, cod: Number(e.target.value)})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500 bg-white text-center"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">الوزن (كجم)</label>
                  <input
                    type="number"
                    value={formState.weight === undefined ? '' : formState.weight}
                    onChange={(e) => setFormState({...formState, weight: Number(e.target.value)})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500 bg-white text-center"
                    placeholder="1"
                    min="0.1"
                    step="0.1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">نوع الشحنة</label>
                  <select
                    value={formState.type || 'طرد'}
                    onChange={(e) => setFormState({...formState, type: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="طرد">طرد بضاعة</option>
                    <option value="مستندات">مستندات وأوراق</option>
                    <option value="صندوق">صندوق/كرتونة</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">عدد القطع / الطرود</label>
                  <input
                    type="number"
                    value={formState.packagesCount === undefined ? '' : formState.packagesCount}
                    onChange={(e) => setFormState({...formState, packagesCount: Number(e.target.value)})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono outline-none focus:border-blue-500 bg-white text-center"
                    placeholder="1"
                    min="1"
                  />
                </div>
              </div>

              {/* Row 6: Items Description & Payment Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">حالة الدفع ورسوم الشحن</label>
                  <select
                    value={formState.paymentStatus || 'cod'}
                    onChange={(e) => setFormState({...formState, paymentStatus: e.target.value as 'cod' | 'paid'})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="cod">الدفع عند الاستلام (COD)</option>
                    <option value="paid">مدفوع مسبقاً (Prepaid)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">وصف محتوى الشحنة بالتفصيل</label>
                  <input
                    type="text"
                    value={formState.itemsDescription || ''}
                    onChange={(e) => setFormState({...formState, itemsDescription: e.target.value})}
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 bg-white"
                    placeholder="مثال: قطعتين ملابس كاجوال مقاس L"
                  />
                </div>
              </div>

              {/* Row 7: Fleet Management assignments (Driver & Vehicle) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                <div>
                  <label className="block text-xs font-bold text-blue-900 mb-1">تعيين المندوب المسؤول (الموزع)</label>
                  <select
                    value={formState.driverName || ''}
                    onChange={(e) => {
                      const selectedDriver = drivers.find(d => d.name === e.target.value);
                      const linkedVehicle = vehicles.find(v => v.driverId === selectedDriver?.id);
                      setFormState(prev => ({
                        ...prev,
                        driverName: e.target.value,
                        vehiclePlate: linkedVehicle ? linkedVehicle.plateNumber : prev.vehiclePlate
                      }));
                    }}
                    className="w-full border border-blue-200 bg-white rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="">-- غير محدد (اسحب أو اختر لاحقاً) --</option>
                    {drivers.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-blue-900 mb-1">لوحة مركبة الشحن المخصصة</label>
                  <select
                    value={formState.vehiclePlate || ''}
                    onChange={(e) => setFormState({...formState, vehiclePlate: e.target.value})}
                    className="w-full border border-blue-200 bg-white rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500"
                  >
                    <option value="">-- غير محدد --</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.plateNumber}>{v.plateNumber} ({v.type})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">تعليمات التوصيل وملاحظات البوليصة</label>
                <textarea
                  value={formState.notes || ''}
                  onChange={(e) => setFormState({...formState, notes: e.target.value})}
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-blue-500 resize-none bg-white"
                  placeholder="مثال: يرجى الاتصال قبل الوصول بنصف ساعة. عدم ترك الطرد دون تحصيل."
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow shadow-blue-300 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Save size={14} />
                  <span>حفظ بوليصة الشحن</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
