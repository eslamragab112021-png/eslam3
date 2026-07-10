import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Shipment, Company, SavedMapping, ZonePricing } from '../types';
import { db } from '../lib/db';
import { Upload, FileSpreadsheet, Download, RefreshCw, AlertTriangle, CheckCircle, Trash2, Edit, ChevronRight, Play, Save, Bookmark } from 'lucide-react';

interface ImportViewProps {
  companies: Company[];
  onImportComplete: (imported: Shipment[]) => void;
  onDownloadTemplate: () => void;
}

const MANDATORY_MAPPINGS = [
  { field: 'receiverName', label: 'اسم المستلم', keyWords: ['receiver name', 'اسم المستلم', 'المستلم', 'العميل', 'الأسم'] },
  { field: 'receiverPhone', label: 'رقم هاتف المستلم', keyWords: ['receiver phone', 'هاتف المستلم', 'تليفون', 'رقم الهاتف', 'مستلم', 'موبايل', 'الهاتف'] },
  { field: 'governorate', label: 'المحافظة', keyWords: ['governorate', 'المحافظة', 'محافظة', 'منطقة', 'المحافظه'] },
  { field: 'city', label: 'المدينة / المركز', keyWords: ['city', 'المدينة', 'مدينة', 'المركز', 'مركز'] },
  { field: 'address', label: 'العنوان التفصيلي', keyWords: ['address', 'العنوان', 'عنوان', 'السكن', 'العنوان بالتفصيل'] },
  { field: 'cod', label: 'قيمة التحصيل COD', keyWords: ['cod', 'التحصيل', 'مبلغ التحصيل', 'القيمة', 'سعر', 'المبلغ', 'كود'] },
];

const OPTIONAL_MAPPINGS = [
  { field: 'weight', label: 'الوزن (كجم)', keyWords: ['weight', 'الوزن', 'وزن'] },
  { field: 'notes', label: 'ملاحظات الشحنة', keyWords: ['notes', 'ملاحظات', 'ملاحظه', 'تفاصيل'] },
  { field: 'type', label: 'نوع الشحنة / محتوياتها', keyWords: ['type', 'نوع الشحنة', 'المحتوى', 'نوع', 'المحتويات'] },
  { field: 'senderCompany', label: 'اسم الشركة المرسلة', keyWords: ['sender company', 'اسم المرسل', 'الشركة المرسلة', 'الراسل', 'اسم الراسل'] },
];

export default function ImportView({ companies, onImportComplete, onDownloadTemplate }: ImportViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [previewShipments, setPreviewShipments] = useState<Partial<Shipment>[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [step, setStep] = useState(1); // 1: Upload, 2: Mapping, 3: Preview & Confirm
  const [defaultSenderId, setDefaultSenderId] = useState('');
  const [defaultShippingFeeOverride, setDefaultShippingFeeOverride] = useState<string>('');
  const [isGeneratingMock, setIsGeneratingMock] = useState(false);

  // Saved mappings state
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [selectedMappingId, setSelectedMappingId] = useState('');
  const [newMappingName, setNewMappingName] = useState('');
  const [showSaveMappingForm, setShowSaveMappingForm] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const workbookRef = useRef<XLSX.WorkBook | null>(null);

  // Load saved mappings from SQLite / localStorage
  useEffect(() => {
    setSavedMappings(db.getSavedMappings());
  }, []);

  // Normalize Arabic text for loose Governorate matching
  const normalizeArabic = (str: string) => {
    if (!str) return '';
    return str
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/\s+/g, '')
      .trim();
  };

  // Pricing calculation based on governorate and weight
  const calculateShippingFeeForGov = (govName: string, weight: number = 1): number => {
    const zones = db.getZones();
    const normalizedGov = normalizeArabic(govName);

    // Find zone covering this governorate
    const matchedZone = zones.find(z => 
      z.governorates.some(g => normalizeArabic(g) === normalizedGov || normalizedGov.includes(normalizeArabic(g)))
    );

    if (matchedZone) {
      const baseFee = matchedZone.firstKgPrice + matchedZone.codFee + (matchedZone.additionalFee || 0);
      if (weight <= 1) {
        return baseFee;
      } else {
        const extraWeight = weight - 1;
        return baseFee + Math.ceil(extraWeight * matchedZone.additionalKgPrice);
      }
    }

    // Default shipping flat fee if governorate not matched in zones
    return 45; 
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        workbookRef.current = workbook;
        
        setSheetNames(workbook.SheetNames);
        const firstSheet = workbook.SheetNames[0];
        setSelectedSheet(firstSheet);
        loadSheetHeaders(workbook, firstSheet);
        setStep(2); // Advance to mapping step
      } catch (err) {
        alert("خطأ أثناء قراءة ملف Excel. تأكد من أن الملف سليم وغير تالف.");
      }
    };
    reader.readAsArrayBuffer(selectedFile);
  };

  const loadSheetHeaders = (workbook: XLSX.WorkBook, sheetName: string) => {
    const worksheet = workbook.Sheets[sheetName];
    // Read first row for headers
    const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[];
    if (json.length > 0) {
      const headers = json[0].map((h: any) => String(h || '').trim()).filter(Boolean);
      setExcelHeaders(headers);
      setParsedRows(json.slice(1)); // Store remaining rows
      
      // Auto mapping logic based on keyword lists
      const autoMappings: Record<string, string> = {};
      const allMappingFields = [...MANDATORY_MAPPINGS, ...OPTIONAL_MAPPINGS];
      
      allMappingFields.forEach(({ field, keyWords }) => {
        const matched = headers.find((h: string) => 
          keyWords.some(keyword => normalizeArabic(h).includes(normalizeArabic(keyword)))
        );
        if (matched) {
          autoMappings[field] = matched;
        }
      });
      setMappings(autoMappings);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const handleMappingChange = (field: string, excelHeader: string) => {
    setMappings(prev => ({
      ...prev,
      [field]: excelHeader
    }));
  };

  // Load a saved column mapping
  const handleLoadSavedMapping = (mappingId: string) => {
    setSelectedMappingId(mappingId);
    if (!mappingId) return;

    const matched = savedMappings.find(m => m.id === mappingId);
    if (matched) {
      // Re-map fields where the header actually exists in current file headers
      const remapped: Record<string, string> = {};
      Object.entries(matched.mappings).forEach(([field, header]) => {
        const headerStr = header as string;
        if (excelHeaders.includes(headerStr)) {
          remapped[field] = headerStr;
        }
      });
      setMappings(prev => ({ ...prev, ...remapped }));
    }
  };

  // Save the current column mapping
  const handleSaveCurrentMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMappingName.trim()) return;

    const newMapping: SavedMapping = {
      id: Math.random().toString(36).substring(2, 9),
      name: newMappingName.trim(),
      mappings: { ...mappings } as any
    };

    const updated = db.saveMapping(newMapping);
    setSavedMappings(updated);
    setSelectedMappingId(newMapping.id);
    setNewMappingName('');
    setShowSaveMappingForm(false);
    alert('تم حفظ كود ربط الأعمدة بنجاح للرجوع إليه مستقبلاً!');
  };

  // Compile raw rows into typed shipments and calculate dynamic shipping fees
  const handleProceedToPreview = () => {
    // Check mandatory fields
    const missing = MANDATORY_MAPPINGS.filter(m => !mappings[m.field]);
    if (missing.length > 0) {
      alert(`الرجاء مطابقة الحقول الإلزامية التالية أولاً: ${missing.map(m => m.label).join(', ')}`);
      return;
    }

    // Get default sender if available
    const defaultSender = companies.find(c => c.id === defaultSenderId);

    // Map rows to shipments with automatic fee calculation
    const compiled: Partial<Shipment>[] = parsedRows.map((row, idx) => {
      // Find row data based on column headers
      const getRowValue = (field: string) => {
        const headerName = mappings[field];
        if (!headerName) return '';
        const headerIdx = excelHeaders.indexOf(headerName);
        if (headerIdx === -1) return '';
        return row[headerIdx] !== undefined ? String(row[headerIdx]).trim() : '';
      };

      const codValue = parseFloat(getRowValue('cod')) || 0;
      const weightValue = parseFloat(getRowValue('weight')) || 1.0;
      const govValue = getRowValue('governorate') || 'القاهرة';

      // Determine sender info: either from file, or fall back to default selected sender company
      let sCompany = getRowValue('senderCompany') || defaultSender?.name || 'شركة افتراضية';
      let sName = defaultSender?.contactPerson || 'مسؤول الشحن';
      let sPhone = defaultSender?.phone || '01000000000';

      // Enrich company contact details if company name matches registered
      const matchedCompany = companies.find(c => c.name.toLowerCase() === sCompany.toLowerCase());
      if (matchedCompany) {
        sCompany = matchedCompany.name;
        sName = matchedCompany.contactPerson;
        sPhone = matchedCompany.phone;
      }

      // Calculate the shipping fee based on governorate and weight
      const dynamicFee = defaultShippingFeeOverride 
        ? parseFloat(defaultShippingFeeOverride) 
        : calculateShippingFeeForGov(govValue, weightValue);

      return {
        id: Math.random().toString(36).substring(2, 9) + idx,
        senderCompany: sCompany,
        senderName: sName,
        senderPhone: sPhone,
        receiverName: getRowValue('receiverName') || 'عميل مجهول',
        receiverPhone: getRowValue('receiverPhone') || 'غير متوفر',
        governorate: govValue,
        city: getRowValue('city') || 'غير محدد',
        address: getRowValue('address') || 'العنوان غير مكتوب تفصيلياً',
        cod: codValue,
        weight: weightValue,
        notes: getRowValue('notes') || '',
        type: getRowValue('type') || 'طرد عادي',
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        shippingFee: dynamicFee
      };
    });

    setPreviewShipments(compiled.filter(s => s.receiverName && s.receiverPhone));
    setStep(3);
  };

  const handleEditRowValue = (idx: number, field: keyof Shipment, value: any) => {
    const updated = [...previewShipments];
    
    // Recalculate shipping fee if governorate or weight changes
    let newFee = updated[idx].shippingFee;
    if (field === 'governorate') {
      newFee = defaultShippingFeeOverride ? parseFloat(defaultShippingFeeOverride) : calculateShippingFeeForGov(value, updated[idx].weight || 1);
    } else if (field === 'weight') {
      newFee = defaultShippingFeeOverride ? parseFloat(defaultShippingFeeOverride) : calculateShippingFeeForGov(updated[idx].governorate || 'القاهرة', parseFloat(value) || 1);
    } else if (field === 'shippingFee') {
      newFee = parseFloat(value) || 0;
    }

    updated[idx] = {
      ...updated[idx],
      [field]: field === 'cod' || field === 'weight' || field === 'shippingFee' ? parseFloat(value) || 0 : value,
      shippingFee: newFee
    };
    setPreviewShipments(updated);
  };

  const handleDeletePreviewRow = (idx: number) => {
    setPreviewShipments(prev => prev.filter((_, i) => i !== idx));
  };

  // Mock Performance Generator
  const handleGeneratePerformanceMock = (count: number) => {
    setIsGeneratingMock(true);
    
    // Simulate background worker timeout
    setTimeout(() => {
      const generated: Shipment[] = [];
      const govs = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'القليوبية', 'المنوفية', 'الغربية', 'الشرقية'];
      const cities: Record<string, string[]> = {
        'القاهرة': ['مصر الجديدة', 'شبرا', 'حلوان', 'المعادي', 'التجمع الخامس'],
        'الجيزة': ['الدقي', 'الشيخ زايد', 'أكتوبر', 'فيصل', 'الهرم'],
        'الإسكندرية': ['سموحة', 'ميامي', 'سيدي جابر', 'المنتزه'],
        'الدقهلية': ['المنصورة', 'طلخا', 'ميت غمر'],
        'القليوبية': ['بنها', 'شبرا الخيمة', 'طوخ']
      };
      
      const defaultCompany = companies[0] || { name: 'المتجر الرسمي', contactPerson: 'أحمد محمود', phone: '01002233445' };
      
      for (let i = 0; i < count; i++) {
        const gov = govs[Math.floor(Math.random() * govs.length)];
        const govCities = cities[gov] || ['المركز الرئيسي'];
        const city = govCities[Math.floor(Math.random() * govCities.length)];
        const seq = 10000 + i;
        const weight = Math.floor(Math.random() * 50) / 10 + 0.5;
        const dynamicFee = calculateShippingFeeForGov(gov, weight);

        generated.push({
          id: 'mock-' + Math.random().toString(36).substring(2, 9) + '-' + i,
          trackingNumber: '', // will be assigned on sequence print
          senderCompany: defaultCompany.name,
          senderName: defaultCompany.contactPerson,
          senderPhone: defaultCompany.phone,
          receiverName: `عميل تجريبي رقم ${seq}`,
          receiverPhone: `010${Math.floor(10000000 + Math.random() * 90000000)}`,
          governorate: gov,
          city: city,
          address: `شارع الحرية، برج الرياض، شقة رقم ${Math.floor(Math.random() * 20 + 1)}`,
          cod: Math.floor(Math.random() * 2500 / 50) * 50 + 100,
          weight: weight,
          notes: Math.random() > 0.6 ? 'الاتصال قبل التوصيل للضرورة' : '',
          type: 'طرد محتويات منوعة',
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          shippingFee: dynamicFee
        });
      }

      onImportComplete(generated);
      setIsGeneratingMock(false);
      alert(`نجح إنشاء ${count} شحنة تجريبية ومعالجة أسعار شحنها باستخدام زونات التسعير الذكية!`);
    }, 400);
  };

  const handleFinalConfirm = () => {
    if (previewShipments.length === 0) {
      alert("لا توجد بوالص شحن صالحة للحفظ.");
      return;
    }

    const finalShipments: Shipment[] = previewShipments.map((s, idx) => {
      return {
        id: s.id || Math.random().toString(36).substring(2, 9) + idx,
        trackingNumber: s.trackingNumber || '', // initialized empty, assigned dynamically
        senderCompany: s.senderCompany || 'شركة الشحن الوطنية',
        senderName: s.senderName || 'مسؤول الشحن',
        senderPhone: s.senderPhone || '01000000000',
        receiverName: s.receiverName || 'عميل مجهول',
        receiverPhone: s.receiverPhone || 'غير مسجل',
        governorate: s.governorate || 'القاهرة',
        city: s.city || 'المدينة',
        address: s.address || 'العنوان بالتفصيل',
        cod: s.cod !== undefined ? Number(s.cod) : 0,
        weight: s.weight !== undefined ? Number(s.weight) : 1,
        notes: s.notes || '',
        type: s.type || 'طرد',
        createdAt: s.createdAt || new Date().toISOString().replace('T', ' ').substring(0, 16),
        shippingFee: s.shippingFee !== undefined ? Number(s.shippingFee) : calculateShippingFeeForGov(s.governorate || 'القاهرة', s.weight || 1)
      };
    });

    onImportComplete(finalShipments);
    alert(`تم استيراد ${finalShipments.length} شحنة بنجاح وحساب تكلفة شحنها آلياً!`);
    setStep(1);
    setFile(null);
  };

  return (
    <div className="space-y-6">
      
      {/* View Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-right">
        <div className="flex gap-2">
          <button 
            onClick={onDownloadTemplate}
            className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
          >
            <Download size={14} /> تحميل قالب النموذج
          </button>
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-brand-navy-900 flex items-center gap-2 justify-end">
            <span>استيراد ومعالجة ملفات شحنات Excel</span>
            <FileSpreadsheet size={20} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400">استورد بوالص شحنات آلاف العملاء دفعة واحدة بدعم صيغ xls, xlsx ومطابقة أعمدة ذكية.</p>
        </div>
      </div>

      {/* STEP 1: UPLOAD ZONE */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-right">
          
          {/* Main Upload Box */}
          <div className="lg:col-span-2 space-y-4">
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all duration-300 min-h-[300px] ${isDragOver ? 'border-brand-green-500 bg-brand-green-400/10 scale-[1.01]' : 'border-slate-300 bg-white hover:border-brand-green-400 hover:bg-slate-50/50'}`}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls, .csv"
                className="hidden"
              />
              <div className="w-16 h-16 rounded-full bg-brand-green-400/10 text-brand-green-600 flex items-center justify-center shadow-inner">
                <Upload size={32} />
              </div>
              <div className="space-y-1.5 text-center">
                <h4 className="text-sm font-bold text-slate-800">اسحب وأفلت ملف Excel الخاص بالشحنات هنا</h4>
                <p className="text-xs text-slate-400">أو انقر لتصفح ملفات جهاز الكمبيوتر الخاص بك</p>
                <span className="inline-block bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-full mt-2 font-semibold">
                  يدعم الصيغ: .xlsx, .xls, .csv
                </span>
              </div>
            </div>
          </div>

          {/* Quick Mock Generator for Performance Benchmarking */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-200 flex gap-2 items-start justify-end text-xs">
                <div>
                  <span className="font-bold block mb-0.5">شحنات تجريبية ذكية بالتسعير</span>
                  ميزة مخصصة لمسؤولي النظام لإنشاء بوالص وهمية وحساب تكلفة شحنها تلقائياً بالاعتماد على الزونات الجغرافية.
                </div>
                <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
              </div>
              
              <h4 className="text-xs font-bold text-slate-700">توليد شحنات عشوائية لاختبار النظام:</h4>
              <p className="text-[11px] text-slate-400 leading-normal">
                اختر عدد الشحنات التي تريد استيرادها فوراً وتجربتها. ستقوم هذه المحاكاة بفرز مدن ومحافظات مصرية وتعيين أسعار ومستلمين حقيقيين في أقل من نصف ثانية.
              </p>
            </div>

            <div className="space-y-2 pt-4">
              <button
                onClick={() => handleGeneratePerformanceMock(20)}
                disabled={isGeneratingMock}
                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold py-2.5 rounded-xl border border-slate-200 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                توليد 20 شحنة تجريبية (مستوى منخفض)
              </button>
              <button
                onClick={() => handleGeneratePerformanceMock(100)}
                disabled={isGeneratingMock}
                className="w-full bg-brand-green-400/10 hover:bg-brand-green-400/20 text-brand-green-600 text-xs font-bold py-2.5 rounded-xl border border-brand-green-400/20 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                توليد 100 شحنة (مستوى متوسط)
              </button>
              <button
                onClick={() => handleGeneratePerformanceMock(1000)}
                disabled={isGeneratingMock}
                className="w-full bg-brand-navy-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isGeneratingMock ? (
                  <>
                    <RefreshCw size={14} className="animate-spin text-brand-green-400" /> جاري توليد ومعالجة 1000 بوليصة...
                  </>
                ) : (
                  <>
                    <Play size={14} className="text-brand-green-400" /> توليد 1000 شحنة (أقصى اختبار كفاءة)
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      )}

      {/* STEP 2: COLUMN MATCHING */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 text-right space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <button 
              onClick={() => { setStep(1); setFile(null); }}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              إلغاء والعودة للرفع
            </button>
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-brand-navy-900">مطابقة وتأكيد أعمدة ملف Excel</h3>
              <p className="text-xs text-slate-400">الملف المرفوع: <span className="font-mono text-brand-green-600 font-bold">{file?.name}</span> ({sheetNames.length} ورقات عمل)</p>
            </div>
          </div>

          {/* Load Saved Mapping & Save Mapping Form */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-right">
              
              {/* Load Mapping Select */}
              <div className="space-y-1">
                <span className="block font-bold text-slate-700">تطبيق أكواد ربط أعمدة سابقة محفُوظة</span>
                <select
                  value={selectedMappingId}
                  onChange={(e) => handleLoadSavedMapping(e.target.value)}
                  className="w-full md:w-64 border border-slate-300 rounded px-2.5 py-1.5 bg-white outline-none"
                >
                  <option value="">-- ربط أعمدة يدوي جديد --</option>
                  {savedMappings.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Show Save Mapping Button */}
              {!showSaveMappingForm ? (
                <button
                  type="button"
                  onClick={() => setShowSaveMappingForm(true)}
                  className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-bold self-end"
                >
                  <Bookmark size={14} /> حفظ كود الربط الحالي للرجوع إليه لاحقاً
                </button>
              ) : (
                <form onSubmit={handleSaveCurrentMapping} className="flex items-center gap-2 self-end">
                  <input
                    type="text"
                    value={newMappingName}
                    onChange={(e) => setNewMappingName(e.target.value)}
                    placeholder="اسم قالب الربط (مثال: ربط تجار ملابس)"
                    className="border border-slate-300 rounded px-2 py-1.5 text-right outline-none w-56"
                    required
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded"
                  >
                    حفظ القالب
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSaveMappingForm(false)}
                    className="text-slate-500 hover:text-slate-700 px-1"
                  >
                    إلغاء
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Sheet Selector */}
          {sheetNames.length > 1 && (
            <div className="flex justify-end items-center gap-2 text-xs">
              <select 
                value={selectedSheet}
                onChange={(e) => {
                  setSelectedSheet(e.target.value);
                  if (workbookRef.current) loadSheetHeaders(workbookRef.current, e.target.value);
                }}
                className="border border-slate-200 rounded-lg px-2 py-1 outline-none text-slate-700 bg-slate-50"
              >
                {sheetNames.map(name => <option key={name} value={name}>{name}</option>)}
              </select>
              <label className="font-semibold text-slate-500">اختر ورقة العمل (Sheet):</label>
            </div>
          )}

          {/* Optional Default Company Fallback */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col md:flex-row items-center gap-4 justify-between text-xs">
            <select
              value={defaultSenderId}
              onChange={(e) => setDefaultSenderId(e.target.value)}
              className="w-full md:w-64 border border-slate-200 rounded-lg px-3 py-2 text-right bg-white outline-none focus:border-brand-green-500"
            >
              <option value="">-- اختر من قائمة الشركات المسجلة --</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="text-right">
              <span className="font-bold text-slate-800 block">الشركة المرسلة الافتراضية (الراسل)</span>
              <span className="text-[11px] text-slate-400 leading-normal block">في حال عدم وجود عمود "اسم الشركة المرسلة" داخل ملف الـ Excel المرفوع، سيتم استخدام هذه الشركة لملء بيانات الراسل تلقائياً.</span>
            </div>
          </div>

          {/* Optional Default Shipping Fee Override */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col md:flex-row items-center gap-4 justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-mono">ج.م</span>
              <input
                type="number"
                value={defaultShippingFeeOverride}
                onChange={(e) => setDefaultShippingFeeOverride(e.target.value)}
                placeholder="مثال: 50"
                className="w-32 border border-slate-200 rounded-lg px-3 py-2 text-center bg-white outline-none focus:border-brand-green-500 font-mono font-bold"
              />
            </div>
            <div className="text-right">
              <span className="font-bold text-slate-800 block">سعر شحن موحد لكافة الشحنات (اختياري)</span>
              <span className="text-[11px] text-slate-400 leading-normal block">
                تجاوز حساب أسعار الشحن التلقائي للزونات (المناطق) وتحديد سعر شحن ثابت لجميع الشحنات في هذا الملف المرفوع. اترك الحقل فارغاً للاعتماد على زونات الأسعار الافتراضية.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column Matcher Table: Mandatory */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg w-fit border border-rose-100">أعمدة البيانات الإلزامية *</h4>
              <div className="space-y-2.5">
                {MANDATORY_MAPPINGS.map(({ field, label }) => (
                  <div key={field} className="flex items-center gap-3 justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                    <select
                      value={mappings[field] || ''}
                      onChange={(e) => handleMappingChange(field, e.target.value)}
                      className="w-48 border border-slate-200 rounded-lg px-2 py-1.5 bg-white font-medium outline-none focus:border-emerald-500"
                    >
                      <option value="">-- اختر العمود --</option>
                      {excelHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <span className="text-rose-500 font-serif">*</span> {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column Matcher Table: Optional */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-brand-green-600 bg-brand-green-400/10 px-3 py-1.5 rounded-lg w-fit border border-brand-green-400/20">أعمدة بيانات إضافية (اختيارية)</h4>
              <div className="space-y-2.5">
                {OPTIONAL_MAPPINGS.map(({ field, label }) => (
                  <div key={field} className="flex items-center gap-3 justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                    <select
                      value={mappings[field] || ''}
                      onChange={(e) => handleMappingChange(field, e.target.value)}
                      className="w-48 border border-slate-200 rounded-lg px-2 py-1.5 bg-white font-medium outline-none focus:border-brand-green-500"
                    >
                      <option value="">-- اختر العمود --</option>
                      {excelHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                    <span className="font-semibold text-slate-600">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex gap-2 justify-end">
            <button
              onClick={handleProceedToPreview}
              className="bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-colors flex items-center gap-1"
            >
              تأكيد المطابقة ومعاينة البوالص <ChevronRight size={14} />
            </button>
            <button
              onClick={() => { setStep(1); setFile(null); }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
            >
              إلغاء والبدء من جديد
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PREVIEW & CONFIRM BATCH */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden text-right space-y-4">
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex gap-2 w-full md:w-auto">
              <button
                onClick={handleFinalConfirm}
                className="flex-1 md:flex-none bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle size={15} /> تأكيد وحفظ {previewShipments.length} شحنة بقاعدة البيانات
              </button>
              <button
                onClick={() => setStep(2)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                تعديل المطابقة
              </button>
            </div>
            
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-brand-navy-900">مراجعة ومعاينة بيانات الشحن قبل الحفظ</h3>
              <p className="text-xs text-slate-400">لقد تم قراءة <span className="font-bold text-brand-green-600">{previewShipments.length}</span> شحنة جاهزة للتخزين الفوري. يمكنك تعديل الحقول الموضحة مباشرة أدناه.</p>
            </div>
          </div>

          {/* Spreadsheet Table Preview */}
          <div className="overflow-x-auto max-h-[400px]">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 sticky top-0 z-10">
                  <th className="px-4 py-3 font-semibold text-center w-12">م</th>
                  <th className="px-4 py-3 font-semibold">المستلم *</th>
                  <th className="px-4 py-3 font-semibold">رقم الهاتف *</th>
                  <th className="px-4 py-3 font-semibold">المحافظة *</th>
                  <th className="px-4 py-3 font-semibold">المدينة / المركز</th>
                  <th className="px-4 py-3 font-semibold">العنوان التفصيلي *</th>
                  <th className="px-4 py-3 font-semibold text-center w-20">COD (ج.م) *</th>
                  <th className="px-4 py-3 font-semibold text-center w-16">الوزن (كجم)</th>
                  <th className="px-4 py-3 font-semibold text-center w-24">سعر الشحن (ج.م)</th>
                  <th className="px-4 py-3 font-semibold">ملاحظات</th>
                  <th className="px-4 py-3 font-semibold text-center w-10">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {previewShipments.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-2 text-center text-slate-400 font-mono font-bold">{idx + 1}</td>
                    {/* Receiver Name */}
                    <td className="px-2 py-1.5">
                      <input 
                        type="text" 
                        value={s.receiverName || ''}
                        onChange={(e) => handleEditRowValue(idx, 'receiverName', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none font-bold"
                      />
                    </td>
                    {/* Receiver Phone */}
                    <td className="px-2 py-1.5">
                      <input 
                        type="text" 
                        value={s.receiverPhone || ''}
                        onChange={(e) => handleEditRowValue(idx, 'receiverPhone', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none font-mono font-semibold text-blue-800"
                      />
                    </td>
                    {/* Governorate */}
                    <td className="px-2 py-1.5">
                      <input 
                        type="text" 
                        value={s.governorate || ''}
                        onChange={(e) => handleEditRowValue(idx, 'governorate', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none font-bold text-slate-800"
                      />
                    </td>
                    {/* City */}
                    <td className="px-2 py-1.5">
                      <input 
                        type="text" 
                        value={s.city || ''}
                        onChange={(e) => handleEditRowValue(idx, 'city', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none"
                      />
                    </td>
                    {/* Address */}
                    <td className="px-2 py-1.5 min-w-[200px]">
                      <input 
                        type="text" 
                        value={s.address || ''}
                        onChange={(e) => handleEditRowValue(idx, 'address', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none text-slate-500 text-[11px]"
                      />
                    </td>
                    {/* COD */}
                    <td className="px-2 py-1.5 w-24">
                      <input 
                        type="number" 
                        value={s.cod !== undefined ? s.cod : 0}
                        onChange={(e) => handleEditRowValue(idx, 'cod', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-center focus:bg-white bg-transparent outline-none font-mono font-bold text-brand-green-500"
                      />
                    </td>
                    {/* Weight */}
                    <td className="px-2 py-1.5 w-20">
                      <input 
                        type="number" 
                        step="0.1"
                        value={s.weight !== undefined ? s.weight : 1}
                        onChange={(e) => handleEditRowValue(idx, 'weight', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-center focus:bg-white bg-transparent outline-none font-mono"
                      />
                    </td>
                    {/* Shipping Fee Calculated & Editable */}
                    <td className="px-2 py-1.5 w-24">
                      <div className="flex items-center gap-1 justify-center">
                        <input 
                          type="number" 
                          value={s.shippingFee !== undefined ? s.shippingFee : ''}
                          onChange={(e) => handleEditRowValue(idx, 'shippingFee', e.target.value)}
                          placeholder="0"
                          className="w-full border-b border-transparent focus:border-brand-green-500 px-1 py-1 text-center focus:bg-white bg-transparent outline-none font-mono font-bold text-slate-800"
                        />
                        <span className="text-[10px] text-slate-400">ج.م</span>
                      </div>
                    </td>
                    {/* Notes */}
                    <td className="px-2 py-1.5 min-w-[150px]">
                      <input 
                        type="text" 
                        value={s.notes || ''}
                        onChange={(e) => handleEditRowValue(idx, 'notes', e.target.value)}
                        className="w-full border-b border-transparent focus:border-brand-green-500 px-1.5 py-1 text-right focus:bg-white bg-transparent outline-none text-slate-500"
                      />
                    </td>
                    {/* Delete Icon */}
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => handleDeletePreviewRow(idx)}
                        className="p-1 hover:bg-rose-50 rounded-lg text-rose-500 hover:text-rose-700 transition-colors"
                        title="حذف هذا السجل"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-100 flex flex-col md:flex-row gap-3 justify-between items-center text-xs">
            <span className="text-slate-500">إجمالي رسوم الشحن المستحقة: <strong className="text-blue-600 font-mono text-sm">{previewShipments.reduce((sum, s) => sum + (Number(s.shippingFee) || 0), 0).toLocaleString()} ج.م</strong></span>
            <span className="text-slate-500 font-bold text-brand-green-600 text-sm">مجموع مبالغ تحصيل الطرود COD: {previewShipments.reduce((sum, s) => sum + (Number(s.cod) || 0), 0).toLocaleString()} ج.م</span>
            <span className="text-slate-400">إجمالي شحنات الدفعة: <strong className="text-slate-700 text-sm font-mono">{previewShipments.length}</strong> شحنة</span>
          </div>
        </div>
      )}

    </div>
  );
}
