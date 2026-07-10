import React, { useState, useRef, useEffect } from 'react';
import { AppSettings, ZonePricing } from '../types';
import { Settings, Save, RotateCcw, Download, Upload, AlertTriangle, CheckCircle, Database, LayoutGrid, Info, Plus, Trash2, Edit, MapPin, Palette } from 'lucide-react';
import { db } from '../lib/db';

interface SettingsViewProps {
  settings: AppSettings;
  userRole: 'admin' | 'supervisor' | 'employee';
  onSaveSettings: (settings: AppSettings) => void;
  onResetDatabase: () => void;
  onImportBackupComplete: () => void;
}

export interface ZonePricingFormState {
  id: string;
  name: string;
  governorates: string;
  firstKgPrice: number;
  additionalKgPrice: number;
  codFee: number;
  additionalFee: number;
}

export default function SettingsView({ 
  settings, 
  userRole,
  onSaveSettings, 
  onResetDatabase,
  onImportBackupComplete
}: SettingsViewProps) {
  
  // Settings state
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [brandName, setBrandName] = useState(settings.brandName || 'GlobalExpress');
  const [slogan, setSlogan] = useState(settings.slogan);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [email, setEmail] = useState(settings.email || '');
  const [website, setWebsite] = useState(settings.website || '');
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [facebook, setFacebook] = useState(settings.facebook || '');
  const [instagram, setInstagram] = useState(settings.instagram || '');
  const [telegram, setTelegram] = useState(settings.telegram || '');
  const [commercialRegistry, setCommercialRegistry] = useState(settings.commercialRegistry || '');
  const [taxNumber, setTaxNumber] = useState(settings.taxNumber || '');
  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor || '#1a2b4e');
  const [secondaryColor, setSecondaryColor] = useState(settings.secondaryColor || '#2e7d32');
  const [logoEmoji, setLogoEmoji] = useState(settings.logoEmoji || '📦');
  const [logoCustom, setLogoCustom] = useState<string | undefined>(settings.logoCustom);
  const [loginBgUrl, setLoginBgUrl] = useState(settings.loginBgUrl || '');
  const [defaultPaperSize, setDefaultPaperSize] = useState<'A4' | 'A5' | 'A6' | 'Label'>(settings.defaultPaperSize || 'A6');
  const [defaultSavePath, setDefaultSavePath] = useState(settings.defaultSavePath);
  const [nextTrackingSequence, setNextTrackingSequence] = useState(settings.nextTrackingSequence);
  const [trackingPrefix, setTrackingPrefix] = useState(settings.trackingPrefix || 'GLB');

  const [saveSuccess, setSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pricing Zones list state
  const [zones, setZones] = useState<ZonePricing[]>([]);
  const [editingZone, setEditingZone] = useState<ZonePricingFormState | null>(null);

  useEffect(() => {
    setZones(db.getZones());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole === 'employee') {
      alert('خطأ: لا تمتلك صلاحيات تعديل الإعدادات. يرجى تسجيل الدخول كمدير نظام.');
      return;
    }

    const updated: AppSettings = {
      isOnboarded: true,
      companyName,
      brandName,
      slogan,
      phone,
      address,
      email,
      website,
      whatsapp,
      facebook,
      instagram,
      telegram,
      commercialRegistry,
      taxNumber,
      primaryColor,
      secondaryColor,
      logoEmoji,
      logoCustom,
      loginBgUrl,
      defaultPaperSize,
      defaultSavePath,
      nextTrackingSequence: Number(nextTrackingSequence),
      trackingPrefix
    };
    onSaveSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleLogoUploadInSettings = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoCustom(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Export JSON backup
  const handleExportBackup = () => {
    db.exportBackup();
  };

  // Generate and download a standalone, customized offline single-file HTML app
  const handleDownloadSingleFileHTML = () => {
    const customLogoHTML = logoCustom 
      ? `<img src="${logoCustom}" class="w-12 h-12 object-contain bg-white rounded-lg p-1 border" />` 
      : `<div class="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-2xl shadow border font-bold text-slate-800">${logoEmoji || '📦'}</div>`;

    const htmlContent = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>\${companyName} - تطبيق بوالص الشحن المكتبي</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '\${primaryColor}',
                        secondary: '\${secondaryColor}'
                    }
                }
            }
        }
    </script>
    <!-- Cairo Font -->
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Cairo', sans-serif;
            background-color: #f8fafc;
        }
        @media print {
            .no-print { display: none !important; }
            .print-page-break { page-break-after: always; }
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">

    <!-- Header Section -->
    <header class="text-white py-4 px-6 shadow-md flex items-center justify-between no-print" style="background-color: \${primaryColor}">
        <div class="flex items-center gap-3">
            \${customLogoHTML}
            <div class="text-right">
                <h1 class="text-lg font-black">\${companyName}</h1>
                <p class="text-xs text-slate-200">\${slogan}</p>
            </div>
        </div>
        <div class="bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow">
            ● نسخة سطح المكتب المستقلة (تعمل بالكامل دون إنترنت)
        </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 space-y-6 no-print">
        
        <!-- Welcome Banner -->
        <div class="bg-white rounded-2xl p-6 border shadow-sm text-right space-y-2">
            <h2 class="text-xl font-black text-slate-900">مرحباً بك في النسخة المحلية لتطبيق \${brandName}</h2>
            <p class="text-sm text-slate-500 leading-relaxed">
                هذه نسخة مخصصة تعمل بالكامل على متصفحك محلياً دون الحاجة لاتصال بالإنترنت. يتم تخزين بوالص الشحن والإدخالات مباشرة على جهازك بموثوقية تامة وبخصوصية كاملة.
            </p>
        </div>

        <!-- Add Shipment Form -->
        <div class="bg-white rounded-2xl p-5 border shadow-sm text-right space-y-4">
            <h3 class="text-sm font-bold text-slate-800 border-b pb-2">إضافة شحنة جديدة يدوياً</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">اسم المستلم *</label>
                    <input type="text" id="receiverName" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right font-bold" placeholder="محمد أحمد">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">رقم الهاتف *</label>
                    <input type="text" id="receiverPhone" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right font-mono" placeholder="010xxxxxxx">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">المحافظة *</label>
                    <input type="text" id="governorate" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right" placeholder="القاهرة">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">المدينة / المنطقة</label>
                    <input type="text" id="city" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right" placeholder="مصر الجديدة">
                </div>
                <div class="space-y-1 font-bold">
                    <label class="block font-semibold text-slate-600">العنوان التفصيلي *</label>
                    <input type="text" id="address" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right" placeholder="شارع الميرغني، عمارة 15">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">المبلغ المطلوب تحصيله (COD) *</label>
                    <input type="number" id="cod" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right font-mono text-emerald-600 font-bold" placeholder="350">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">الوزن كجم</label>
                    <input type="number" id="weight" step="0.1" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right font-mono" placeholder="1" value="1">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">سعر الشحن المناسب (التمن) *</label>
                    <input type="number" id="shippingFee" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right font-mono font-bold text-blue-600" placeholder="50" value="50">
                </div>
                <div class="space-y-1">
                    <label class="block font-semibold text-slate-600">النوع</label>
                    <input type="text" id="type" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right" placeholder="طرد عادي" value="طرد عادي">
                </div>
                <div class="space-y-1 md:col-span-3">
                    <label class="block font-semibold text-slate-600">ملاحظات الشحنة</label>
                    <input type="text" id="notes" class="w-full border rounded-lg px-3 py-2 outline-none focus:border-emerald-500 text-right" placeholder="يرجى الاتصال قبل التسليم">
                </div>
            </div>
            <div class="pt-2 flex justify-end">
                <button onclick="addShipment()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow transition-colors">
                    إضافة الشحنة للجدول
                </button>
            </div>
        </div>

        <!-- Shipments Table -->
        <div class="bg-white rounded-2xl border shadow-sm overflow-hidden text-right">
            <div class="p-4 border-b flex justify-between items-center bg-slate-50">
                <div class="flex gap-2">
                    <button onclick="printWaybills()" class="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition-colors">
                        طباعة بوالص الشحن المحددة
                    </button>
                    <button onclick="clearShipments()" class="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs px-4 py-2 rounded-lg transition-colors">
                        تصفير الجدول
                    </button>
                </div>
                <h3 class="text-sm font-bold text-slate-800">الشحنات المسجلة محلياً</h3>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-xs text-right">
                    <thead>
                        <tr class="bg-slate-100 border-b text-slate-600">
                            <th class="p-3 text-center w-12">م</th>
                            <th class="p-3">رقم التتبع</th>
                            <th class="p-3">المستلم</th>
                            <th class="p-3">رقم الهاتف</th>
                            <th class="p-3">المحافظة / المدينة</th>
                            <th class="p-3 text-center">مبلغ COD</th>
                            <th class="p-3 text-center">سعر الشحن (التمن)</th>
                            <th class="p-3">العنوان</th>
                        </tr>
                    </thead>
                    <tbody id="shipmentsBody" class="divide-y text-slate-700">
                        <!-- Shipments will render here -->
                    </tbody>
                </table>
            </div>
        </div>
    </main>

    <!-- PRINT VIEW SECTION (hidden on screen, visible on print) -->
    <div id="printArea" class="hidden print:block space-y-6">
        <!-- Waybills will render here during print -->
    </div>

    <!-- JavaScript logic -->
    <script>
        let shipments = JSON.parse(localStorage.getItem('primeship_local_shipments') || '[]');
        let sequence = parseInt(localStorage.getItem('primeship_local_sequence') || '\${nextTrackingSequence || 10001}');

        function saveToStorage() {
            localStorage.setItem('primeship_local_shipments', JSON.stringify(shipments));
            localStorage.setItem('primeship_local_sequence', sequence.toString());
        }

        function renderTable() {
            const body = document.getElementById('shipmentsBody');
            body.innerHTML = '';
            
            if (shipments.length === 0) {
                body.innerHTML = '<tr><td colspan="8" class="p-8 text-center text-slate-400">لا توجد شحنات مسجلة حالياً. قم بإضافة شحنة من الأعلى.</td></tr>';
                return;
            }

            shipments.forEach((s, idx) => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50';
                tr.innerHTML = \`
                    <td class="p-3 text-center font-bold text-slate-400 font-mono">\${idx + 1}</td>
                    <td class="p-3 font-mono font-bold text-slate-900">\${s.trackingNumber}</td>
                    <td class="p-3 font-bold text-slate-800">\${s.receiverName}</td>
                    <td class="p-3 font-mono text-blue-800 font-semibold">\&\#43;2\${s.receiverPhone}</td>
                    <td class="p-3"><span class="bg-slate-200 px-1.5 py-0.5 rounded text-[10px] font-bold">\${s.governorate}</span> \${s.city}</td>
                    <td class="p-3 text-center font-mono font-bold text-emerald-600">\${s.cod} ج.م</td>
                    <td class="p-3 text-center font-mono font-bold text-slate-800">\${s.shippingFee} ج.م</td>
                    <td class="p-3 text-slate-500 max-w-xs truncate">\${s.address}</td>
                \`;
                body.appendChild(tr);
            });
        }

        function addShipment() {
            const receiverName = document.getElementById('receiverName').value.trim();
            const receiverPhone = document.getElementById('receiverPhone').value.trim();
            const governorate = document.getElementById('governorate').value.trim();
            const city = document.getElementById('city').value.trim();
            const address = document.getElementById('address').value.trim();
            const cod = parseFloat(document.getElementById('cod').value) || 0;
            const weight = parseFloat(document.getElementById('weight').value) || 1;
            const shippingFee = parseFloat(document.getElementById('shippingFee').value) || 50;
            const type = document.getElementById('type').value.trim();
            const notes = document.getElementById('notes').value.trim();

            if (!receiverName || !receiverPhone || !governorate || !address) {
                alert('الرجاء تعبئة كافة الحقول الإلزامية المميزة بنجمة (*)');
                return;
            }

            const trackingNumber = "\${trackingPrefix || 'GLB'}" + "2607" + String(sequence).padStart(5, '0');
            sequence++;

            const newShipment = {
                id: 's-' + Math.random().toString(36).substring(2, 9),
                trackingNumber,
                receiverName,
                receiverPhone,
                governorate,
                city,
                address,
                cod,
                weight,
                shippingFee,
                type,
                notes,
                createdAt: new Date().toISOString().substring(0, 10)
            };

            shipments.unshift(newShipment);
            saveToStorage();
            renderTable();

            // Clear input fields
            document.getElementById('receiverName').value = '';
            document.getElementById('receiverPhone').value = '';
            document.getElementById('governorate').value = '';
            document.getElementById('city').value = '';
            document.getElementById('address').value = '';
            document.getElementById('cod').value = '';
            document.getElementById('notes').value = '';
        }

        function clearShipments() {
            if (confirm('هل تريد فعلاً إفراغ كافة الشحنات من الجدول؟')) {
                shipments = [];
                saveToStorage();
                renderTable();
            }
        }

        function printWaybills() {
            if (shipments.length === 0) {
                alert('لا توجد شحنات لطباعتها!');
                return;
            }

            const printArea = document.getElementById('printArea');
            printArea.innerHTML = '';

            shipments.forEach((s) => {
                const card = document.createElement('div');
                card.className = 'bg-white border-4 border-black text-black w-[375px] h-[550px] p-4 flex flex-col justify-between mx-auto my-6 print-page-break';
                card.style.direction = 'rtl';
                card.innerHTML = \`
                    <!-- Top banner -->
                    <div class="border-b-2 border-black pb-2 flex items-center justify-between">
                        <div class="text-right max-w-[240px]">
                            <h4 class="font-extrabold text-sm">\${"${companyName}"}</h4>
                            <p class="text-[9px] font-bold text-slate-700">\${"${slogan}"}</p>
                            <p class="text-[8px] font-mono text-slate-500">هاتف: \${"${phone}"}</p>
                        </div>
                        <div class="w-14 h-10 flex items-center justify-center text-3xl">
                            \${logoCustom ? \`<img src="\${logoCustom}" class="max-w-full max-h-full object-contain" />\` : "${logoEmoji || '📦'}"}
                        </div>
                    </div>

                    <!-- Barcode display -->
                    <div class="py-2 border-b-2 border-black border-dashed flex flex-col items-center justify-center bg-slate-50">
                        <span class="font-mono font-bold text-md tracking-wider">\${s.trackingNumber}</span>
                        <span class="text-[8px] text-slate-400 font-mono">PrimeShip Barcode tracking</span>
                    </div>

                    <!-- Details -->
                    <div class="grid grid-cols-3 gap-2 py-2 border-b-2 border-black text-xs">
                        <div class="border-l border-black pl-2 space-y-0.5">
                            <span class="bg-black text-white text-[8px] font-bold px-1 rounded block w-fit">الراسل</span>
                            <h5 class="font-extrabold truncate text-[10px]">\${"${companyName}"}</h5>
                            <p class="text-[8px] font-mono text-slate-500">\${"${phone}"}</p>
                        </div>
                        <div class="col-span-2 pr-1 space-y-1">
                            <span class="bg-black text-white text-[8px] font-bold px-1 rounded block w-fit">المستلم</span>
                            <h5 class="font-extrabold text-xs">\${s.receiverName}</h5>
                            <p class="text-xs font-mono font-bold text-blue-900">\${s.receiverPhone}</p>
                            <div class="bg-slate-100 p-1 rounded border border-slate-200 mt-1">
                                <span class="bg-black text-white text-[9px] font-bold px-1 rounded inline-block">\${s.governorate}</span>
                                <span class="bg-slate-300 text-slate-800 text-[9px] font-bold px-1 rounded inline-block">\${s.city}</span>
                                <p class="text-[10px] text-slate-700 mt-0.5 font-medium leading-tight">\${s.address}</p>
                            </div>
                        </div>
                    </div>

                    <!-- Collection box -->
                    <div class="grid grid-cols-2 gap-2 py-1.5 border-b-2 border-black items-center">
                        <div class="bg-white border-2 border-black rounded p-1 text-center">
                            <span class="text-[8px] font-bold text-slate-500 block">المبلغ المطلوب تحصيله</span>
                            <span class="text-md font-black font-mono">\${s.cod} ج.م</span>
                        </div>
                        <div class="text-right text-[9px] pl-2">
                            <p class="font-bold text-slate-500">رسوم الشحن: <span class="text-black font-bold">\${s.shippingFee} ج.م</span></p>
                            <p class="font-bold text-slate-500">الوزن: <span class="text-black font-bold font-mono">\${s.weight} كجم</span></p>
                            <p class="font-bold text-slate-500">النوع: <span class="text-black font-bold">\${s.type}</span></p>
                        </div>
                    </div>

                    <!-- Notes -->
                    <div class="py-1.5 border-b border-black border-dashed text-[9px] text-slate-600">
                        <strong>ملاحظات:</strong> \${s.notes || 'لا توجد ملاحظات.'}
                    </div>

                    <!-- Signatures -->
                    <div class="grid grid-cols-2 gap-2 pt-2 text-[8px] text-slate-400">
                        <div class="border border-black p-1 rounded h-8 flex flex-col justify-between">
                            <span>توقيع الكابتن</span>
                        </div>
                        <div class="border border-black p-1 rounded h-8 flex flex-col justify-between">
                            <span>توقيع المستلم</span>
                        </div>
                    </div>
                \`;
                printArea.appendChild(card);
            });

            window.print();
        }

        // Initial render
        renderTable();
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PrimeShip_Desktop_Offline_${brandName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const success = db.importBackup(text);
        if (success) {
          alert("تمت استعادة قاعدة بيانات النظام بالكامل بنجاح!");
          onImportBackupComplete();
        } else {
          alert("فشل في استيراد ملف النسخ الاحتياطي. يرجى التأكد من صحة الملف.");
        }
      };
      reader.readAsText(files[0]);
    }
  };

  // --- ZONE PRICING ACTIONS ---
  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole === 'employee') {
      alert('لا تمتلك الصلاحية الكافية لإضافة أو تعديل أسعار الزونات.');
      return;
    }
    if (!editingZone) return;

    const govList = editingZone.governorates
      .split(',')
      .map(g => g.trim())
      .filter(Boolean);

    const saved: ZonePricing = {
      id: editingZone.id || Math.random().toString(36).substring(2, 9),
      name: editingZone.name,
      governorates: govList,
      firstKgPrice: Number(editingZone.firstKgPrice),
      additionalKgPrice: Number(editingZone.additionalKgPrice),
      codFee: Number(editingZone.codFee),
      additionalFee: Number(editingZone.additionalFee)
    };

    const updatedZones = db.saveZone(saved);
    setZones(updatedZones);
    setEditingZone(null);
  };

  const handleStartAddZone = () => {
    setEditingZone({
      id: '',
      name: '',
      governorates: '',
      firstKgPrice: 40,
      additionalKgPrice: 5,
      codFee: 0,
      additionalFee: 0
    });
  };

  const handleStartEditZone = (z: ZonePricing) => {
    setEditingZone({
      id: z.id,
      name: z.name,
      governorates: z.governorates.join(', '),
      firstKgPrice: z.firstKgPrice,
      additionalKgPrice: z.additionalKgPrice,
      codFee: z.codFee,
      additionalFee: z.additionalFee || 0
    });
  };

  const handleDeleteZone = (id: string) => {
    if (userRole === 'employee') {
      alert('صلاحياتك الحالية لا تسمح بحذف مناطق التسعير.');
      return;
    }
    if (confirm('هل تريد فعلاً حذف زون التسعير المحددة؟')) {
      const updated = db.deleteZone(id);
      setZones(updated);
    }
  };

  return (
    <div className="space-y-6 text-right font-sans">
      
      {/* View Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {userRole === 'admin' && (
            <span className="bg-red-500/10 text-red-600 border border-red-500/20 text-[10px] px-2.5 py-1 rounded font-bold">
              مدير نظام (صلاحيات مطلقة)
            </span>
          )}
          {userRole === 'supervisor' && (
            <span className="bg-blue-500/10 text-blue-600 border border-blue-500/20 text-[10px] px-2.5 py-1 rounded font-bold">
              مشرف عمليات (متوسطة)
            </span>
          )}
          {userRole === 'employee' && (
            <span className="bg-amber-500/10 text-amber-600 border border-amber-500/20 text-[10px] px-2.5 py-1 rounded font-bold">
              موظف إدخال (عرض فقط)
            </span>
          )}
          <div className="text-slate-400 text-xs hidden sm:block">نسخة سطح المكتب البيضاء White Label</div>
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-brand-navy-900 flex items-center gap-2 justify-end">
            <span>لوحة تحكم إعدادات الهوية والتسعير</span>
            <Settings size={20} className="text-brand-green-500" />
          </h2>
          <p className="text-xs text-slate-400">تخصيص كامل للهوية والألوان، أرقام البوالص، وعمليات السجلات وإدارة أسعار الزونات للشركات.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Settings Form (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">بيانات الهوية الرسمية والعناوين</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Company & Brand names */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">اسم الشركة الترويجي في البوالص</label>
                <input 
                  type="text" 
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">الاسم المختصر (البراند / العلامة)</label>
                <input 
                  type="text" 
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              {/* Slogan & Phone */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">الشعار النصي (Slogan)</label>
                <input 
                  type="text" 
                  value={slogan}
                  onChange={(e) => setSlogan(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">أرقام هواتف الشركة</label>
                <input 
                  type="text" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              {/* Email & Website */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">البريد الإلكتروني للشركة</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">الموقع الإلكتروني</label>
                <input 
                  type="text" 
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              {/* Address */}
              <div className="space-y-1 col-span-2">
                <label className="block font-bold text-slate-700">عنوان المقر الرئيسي والمستودعات</label>
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              {/* Social links */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">رابط واتساب للتواصل السريع</label>
                <input 
                  type="text" 
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">رابط صفحة فيسبوك</label>
                <input 
                  type="text" 
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                />
              </div>

              {/* Registry Details */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">بيانات السجل التجاري (اختياري)</label>
                <input 
                  type="text" 
                  value={commercialRegistry}
                  onChange={(e) => setCommercialRegistry(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">بيانات الرقم الضريبي (اختياري)</label>
                <input 
                  type="text" 
                  value={taxNumber}
                  onChange={(e) => setTaxNumber(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                />
              </div>

              {/* Sequence, Prefix and Paper Size */}
              <div className="space-y-1">
                <label className="block font-bold text-slate-700">بادئة التتبع (Barcode Prefix)</label>
                <input 
                  type="text" 
                  value={trackingPrefix}
                  onChange={(e) => setTrackingPrefix(e.target.value.toUpperCase().slice(0, 5))}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono font-bold focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">رقم البداية التتابعي (التتبع)</label>
                <input 
                  type="number" 
                  value={nextTrackingSequence}
                  onChange={(e) => setNextTrackingSequence(Number(e.target.value))}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">مقاس الطباعة الافتراضي</label>
                <select
                  value={defaultPaperSize}
                  onChange={(e: any) => setDefaultPaperSize(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-2 outline-none focus:border-brand-green-500 disabled:bg-slate-50"
                >
                  <option value="A4">A4 ورق قياسي</option>
                  <option value="A5">A5 نصف ورقة</option>
                  <option value="A6">A6 لاصق حراري</option>
                  <option value="Label">Label ملصقات صغيرة</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-slate-700">مسار حفظ البوالص التلقائي</label>
                <input 
                  type="text" 
                  value={defaultSavePath}
                  onChange={(e) => setDefaultSavePath(e.target.value)}
                  disabled={userRole === 'employee'}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-right font-mono focus:border-brand-green-500 outline-none disabled:bg-slate-50"
                  required
                />
              </div>

              {/* Logo Emoji Selector and Custom upload */}
              <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="space-y-2">
                  <label className="block font-bold text-slate-700">ألوان الهوية المخصصة</label>
                  <div className="flex items-center gap-3 justify-end text-[11px]">
                    <div className="flex items-center gap-1">
                      <span>اللون الثانوي</span>
                      <input 
                        type="color" 
                        value={secondaryColor} 
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        disabled={userRole === 'employee'}
                        className="w-8 h-8 rounded border-none cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <span>اللون الأساسي</span>
                      <input 
                        type="color" 
                        value={primaryColor} 
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        disabled={userRole === 'employee'}
                        className="w-8 h-8 rounded border-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block font-bold text-slate-700">شعار ولوجو الهوية</label>
                  <div className="flex items-center gap-2.5 justify-end">
                    <div className="w-10 h-10 bg-white rounded border border-slate-200 flex items-center justify-center text-xl overflow-hidden font-bold">
                      {logoCustom ? <img src={logoCustom} alt="Logo" className="w-full h-full object-contain" /> : logoEmoji}
                    </div>
                    <input 
                      type="text" 
                      value={logoEmoji} 
                      onChange={(e) => setLogoEmoji(e.target.value)}
                      disabled={userRole === 'employee'}
                      className="w-12 border border-slate-200 rounded text-center py-1 outline-none"
                    />
                    <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded text-[10px] font-bold text-slate-700 border border-slate-200">
                      رفع لوجو مخصص
                      <input type="file" accept="image/*" onChange={handleLogoUploadInSettings} disabled={userRole === 'employee'} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              {saveSuccess && (
                <span className="text-xs bg-brand-green-400/10 text-brand-green-600 px-3 py-1 rounded-lg border border-brand-green-400/20 flex items-center gap-1">
                  <CheckCircle size={12} /> تم حفظ الإعدادات بنجاح وتحديث SQLite3
                </span>
              )}
              {userRole !== 'employee' ? (
                <button
                  type="submit"
                  className="mr-auto flex items-center gap-1.5 bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all"
                >
                  <Save size={14} /> حفظ التعديلات النشطة
                </button>
              ) : (
                <span className="text-xs text-amber-600">تسجيل دخولك كـ "موظف" لا يسمح بحفظ التعديلات</span>
              )}
            </div>
          </form>

          {/* PRICING ZONES CRUD SECTION */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              {userRole !== 'employee' && (
                <button
                  onClick={handleStartAddZone}
                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg transition-all"
                >
                  <Plus size={12} /> إضافة زون تسعير جديد
                </button>
              )}
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 justify-end">
                <span>إدارة زونات تسعير الشحن والمحافظات</span>
                <MapPin size={15} className="text-brand-green-500" />
              </h3>
            </div>

            {/* Editing Zone Form overlay inline */}
            {editingZone && (
              <form onSubmit={handleSaveZone} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                <h4 className="font-bold text-slate-800 text-right">
                  {editingZone.id ? 'تعديل زون التسعير' : 'إضافة زون تسعير جديد'}
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-right">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">اسم زون الشحن (مثال: وجه قبلي)</label>
                    <input 
                      type="text" 
                      value={editingZone.name}
                      onChange={e => setEditingZone({ ...editingZone, name: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right outline-none"
                      required
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">المحافظات التابعة (مفصولة بفاصلة)</label>
                    <input 
                      type="text" 
                      value={editingZone.governorates}
                      onChange={e => setEditingZone({ ...editingZone, governorates: e.target.value })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right outline-none"
                      placeholder="القاهرة, الجيزة, القليوبية"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">سعر الكيلو الأول (ج.م)</label>
                    <input 
                      type="number" 
                      value={editingZone.firstKgPrice}
                      onChange={e => setEditingZone({ ...editingZone, firstKgPrice: Number(e.target.value) })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right font-mono outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">سعر كل كيلو إضافي (ج.م)</label>
                    <input 
                      type="number" 
                      value={editingZone.additionalKgPrice}
                      onChange={e => setEditingZone({ ...editingZone, additionalKgPrice: Number(e.target.value) })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right font-mono outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">رسوم التحصيل COD (ج.م)</label>
                    <input 
                      type="number" 
                      value={editingZone.codFee}
                      onChange={e => setEditingZone({ ...editingZone, codFee: Number(e.target.value) })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right font-mono outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-600">رسوم إضافية اختيارية (ج.م)</label>
                    <input 
                      type="number" 
                      value={editingZone.additionalFee}
                      onChange={e => setEditingZone({ ...editingZone, additionalFee: Number(e.target.value) })}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-right font-mono outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-slate-200">
                  <button 
                    type="button" 
                    onClick={() => setEditingZone(null)}
                    className="bg-slate-300 hover:bg-slate-400 text-slate-800 font-bold px-4 py-1.5 rounded"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-1.5 rounded"
                  >
                    حفظ منطقة التسعير
                  </button>
                </div>
              </form>
            )}

            {/* Active Zones Grid */}
            <div className="space-y-3">
              {zones.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">لا توجد مناطق تسعير حالية. انقر لإضافة زون جديد.</p>
              ) : (
                zones.map(z => (
                  <div key={z.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
                    {userRole !== 'employee' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStartEditZone(z)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="تعديل زون التسعير"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteZone(z.id)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                          title="حذف زون التسعير"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                    
                    <div className="space-y-1 text-right flex-1">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="font-mono text-[10px] text-slate-400">({z.governorates.length} محافظة)</span>
                        <h4 className="font-bold text-slate-800">{z.name}</h4>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-1">{z.governorates.join('، ')}</p>
                      
                      <div className="flex flex-wrap gap-2 justify-end text-[10px] pt-1">
                        <span className="bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          الكيلو الأول: <strong className="text-slate-900">{z.firstKgPrice} ج.م</strong>
                        </span>
                        <span className="bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          إضافي: <strong className="text-slate-900">{z.additionalKgPrice} ج.م</strong>
                        </span>
                        <span className="bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                          رسوم COD: <strong className="text-slate-900">{z.codFee} ج.م</strong>
                        </span>
                        {z.additionalFee ? (
                          <span className="bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                            إضافي: <strong className="text-slate-900">{z.additionalFee} ج.م</strong>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Database & Backup Administration Panels (1/3 width) */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Backup Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4 text-right">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 justify-end">
              <span>النسخ الاحتياطي واستعادة البيانات</span>
              <Database size={15} className="text-brand-green-500" />
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              قم بتأمين بيانات شركتك وحفظ سجل بوالص الشحن وقائمة العملاء (الشركات المرسلة) في ملف خارجي، يمكنك استعادته في أي وقت بنقرة واحدة.
            </p>

            <div className="space-y-2 pt-1.5">
              {/* Backup Button */}
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs py-2.5 rounded-xl border border-blue-200 transition-colors"
              >
                <Download size={14} /> تصدير نسخة احتياطية كاملة (.json)
              </button>

              {/* Restore Button */}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleImportBackup}
                accept=".json"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => {
                  if (userRole === 'employee') {
                    alert('لا تمتلك صلاحيات استعادة قواعد البيانات.');
                    return;
                  }
                  fileInputRef.current?.click();
                }}
                disabled={userRole === 'employee'}
                className="w-full flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs py-2.5 rounded-xl border border-slate-200 transition-colors disabled:opacity-50"
              >
                <Upload size={14} /> استعادة النسخة الاحتياطية
              </button>
            </div>
          </div>

          {/* Desktop Offline Setup Panel */}
          <div className="bg-gradient-to-br from-slate-900 to-brand-navy-900 rounded-2xl border border-slate-700/80 p-5 shadow-xl space-y-4 text-right text-white">
            <h3 className="text-sm font-bold text-brand-green-400 border-b border-slate-700 pb-2 flex items-center gap-1.5 justify-end">
              <span>تحميل نسخة سطح المكتب الفورية</span>
              <LayoutGrid size={15} />
            </h3>

            <p className="text-[11px] text-slate-300 leading-relaxed">
              قم بتنزيل وتشغيل البرنامج بالكامل على جهاز الكمبيوتر الخاص بك والعمل عليه محلياً بالكامل (دون الحاجة لإنترنت) وبسرعة فائقة مخصصة باسم لوجو شركتك!
            </p>

            {/* Step List */}
            <div className="space-y-2 text-[10px] text-slate-300 border-y border-slate-800 py-3">
              <div className="flex gap-2 justify-end items-start">
                <span className="leading-snug">يمكنك تحميل كود المشروع بالكامل كملف <strong>ZIP</strong> من خيارات المنصة بالأعلى (Settings ثم Export to ZIP) لتشغيله كبرنامج كامل.</span>
                <span className="bg-brand-green-500/20 text-brand-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">1</span>
              </div>
              <div className="flex gap-2 justify-end items-start">
                <span className="leading-snug">أو للحصول على نسخة فورية مباشرة تعمل بـ "نقرة مزدوجة" فقط، انقر على الزر بالأسفل لتحميل ملف فردي مدمج <strong>(.HTML)</strong>.</span>
                <span className="bg-brand-green-500/20 text-brand-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">2</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSingleFileHTML}
              className="w-full flex items-center justify-center gap-1.5 bg-brand-green-500 hover:bg-brand-green-600 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition-colors border border-brand-green-400/30"
            >
              <Download size={14} /> تحميل تطبيق سطح المكتب المستقل (.html)
            </button>
          </div>

          {/* Destructive Maintenance Panel */}
          <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm space-y-4 text-right">
            <h3 className="text-sm font-bold text-rose-700 border-b border-rose-50 pb-2 flex items-center gap-1.5 justify-end">
              <span>خيارات الصيانة المتقدمة</span>
              <AlertTriangle size={15} className="text-rose-500 animate-pulse" />
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              إجراءات إدارية مدمرة تؤثر على قاعدة بيانات البرنامج. الرجاء الحذر قبل تصفير السجلات لتجنب مسح شحناتك الحالية.
            </p>

            <button
              type="button"
              onClick={() => {
                if (userRole !== 'admin') {
                  alert('فقط مدير النظام يمتلك صلاحية تفريغ وتصفير قاعدة البيانات بالكامل.');
                  return;
                }
                if (confirm("تحذير: هل أنت متأكد من رغبتك في تفريغ قاعدة بيانات بوالص الشحن؟ سيتم إفراغ كافة السجلات تماماً.")) {
                  onResetDatabase();
                  alert("تم تصفير شحنات قاعدة البيانات SQLite المحلیة بالكامل!");
                }
              }}
              disabled={userRole !== 'admin'}
              className="w-full flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs py-2.5 rounded-xl border border-rose-200 transition-colors disabled:opacity-50"
            >
              <RotateCcw size={14} /> تفريغ قاعدة بيانات الشحنات بالكامل
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
