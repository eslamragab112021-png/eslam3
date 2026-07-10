import { Company, Shipment, AppSettings } from './types';
import * as XLSX from 'xlsx';

// Official Logo SVG Component representation
export const PRIMESHIP_LOGO_SVG = `
<svg viewBox="0 0 400 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <!-- Scooter / Motorbike in Navy -->
  <g fill="#0f1c30" id="scooter">
    <!-- Body & Frame -->
    <path d="M120 140 c-2 0 -10 -8 -15 -14 c-10 -11 -25 -11 -35 0 c-4 5 -10 10 -15 10 c-12 0 -15 -8 -15 -25 c0 -12 8 -20 22 -20 c15 0 22 8 22 20 c0 6 5 10 12 10 c10 0 16 -8 16 -22 c0 -28 -14 -40 -40 -40 c-32 0 -50 18 -50 50 c0 35 22 45 55 45 c20 0 35 -10 40 -20 z" />
    <circle cx="70" cy="145" r="22" stroke="#0f1c30" stroke-width="4" fill="#ffffff" />
    <circle cx="70" cy="145" r="10" fill="#0f1c30" />
    
    <circle cx="190" cy="145" r="22" stroke="#0f1c30" stroke-width="4" fill="#ffffff" />
    <circle cx="190" cy="145" r="10" fill="#0f1c30" />
    
    <!-- Main Scooter Seat and Panel -->
    <path d="M100 115 l10 -30 c2 -5 8 -10 15 -10 l45 0 c8 0 15 5 18 12 l15 28 l-103 0 z" />
    <!-- Front Handlebar Shield -->
    <path d="M185 115 l-10 -45 c-2 -6 -8 -10 -15 -10 l-10 0 l-5 12 l12 0 l10 43 z" />
    <!-- Handlebar -->
    <path d="M155 60 l15 -2 l2 5 l-15 2 z" />
    
    <!-- Cargo Box -->
    <rect x="75" y="55" width="55" height="42" rx="6" fill="#0f1c30" />
    <!-- Speed Lines -->
    <line x1="30" y1="75" x2="60" y2="75" stroke="#0f1c30" stroke-width="4" stroke-linecap="round" />
    <line x1="20" y1="87" x2="55" y2="87" stroke="#0f1c30" stroke-width="4" stroke-linecap="round" />
    <line x1="35" y1="99" x2="58" y2="99" stroke="#0f1c30" stroke-width="4" stroke-linecap="round" />
  </g>
  
  <!-- Trust and Growth Green Leaves Shield overlaying the Cargo -->
  <g fill="#22c55e" id="green_leaves">
    <!-- Big Leaf -->
    <path d="M125 55 c12 -12 18 -28 15 -42 c-14 3 -28 14 -35 28 c-8 15 -6 32 4 40 c2 -8 8 -20 16 -26 z" opacity="0.9" />
    <!-- Medium Leaf -->
    <path d="M140 65 c8 -8 12 -20 10 -30 c-10 2 -20 10 -25 20 c-5 11 -4 23 3 28 c2 -6 6 -14 12 -18 z" fill="#15803d" opacity="0.85" />
    <!-- Shield Outline curving around the heart of scooter -->
    <path d="M105 45 c-10 10 -12 25 -5 35 c5 8 15 12 25 10 c10 -2 15 -12 12 -22 c-2 -10 -12 -18 -22 -18 z" fill="none" stroke="#22c55e" stroke-width="3" stroke-dasharray="2,2" />
  </g>

  <!-- Typography: PrimeShip -->
  <text x="215" y="105" font-family="'Cairo', sans-serif" font-weight="800" font-size="34" fill="#0f1c30">PrimeShip</text>
  <text x="218" y="135" font-family="'Cairo', sans-serif" font-weight="600" font-size="14" fill="#22c55e" letter-spacing="1.5">ننقل الثقة قبل المنتج</text>
</svg>
`;

export const defaultSettings: AppSettings = {
  isOnboarded: false, // Default to false so onboarding runs on first launch
  companyName: 'العالمية إكسبريس لشحن الطرود',
  brandName: 'GlobalExpress',
  slogan: 'السرعة والأمان لتوصيل طلباتكم أينما كنتم',
  logoEmoji: '📦',
  primaryColor: '#1a2b4e',
  secondaryColor: '#2e7d32',
  phone: '19991 / 01025556633',
  email: 'info@globalexpress.com',
  address: 'القاهرة، مصر الجديدة، شارع الميرغني مبنى 12',
  website: 'www.globalexpress.com',
  whatsapp: 'https://wa.me/201025556633',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  telegram: 'https://t.me',
  commercialRegistry: '1058204',
  taxNumber: '425-985-214',
  defaultPaperSize: 'A6',
  defaultSavePath: 'C:\\CourierSuite\\Waybills',
  nextTrackingSequence: 10001,
  trackingPrefix: 'GLB',
};

export interface ZonePricing {
  id: string;
  name: string;
  governorates: string[];
  firstKgPrice: number;
  additionalKgPrice: number;
  codFee: number;
  additionalFee?: number;
}

export const defaultZones: ZonePricing[] = [
  {
    id: 'z1',
    name: 'القاهرة الكبرى',
    governorates: ['القاهرة', 'الجيزة', 'القليوبية'],
    firstKgPrice: 40,
    additionalKgPrice: 5,
    codFee: 0,
    additionalFee: 0
  },
  {
    id: 'z2',
    name: 'الإسكندرية والبحيرة',
    governorates: ['الإسكندرية', 'البحيرة'],
    firstKgPrice: 45,
    additionalKgPrice: 5,
    codFee: 5,
    additionalFee: 0
  },
  {
    id: 'z3',
    name: 'محافظات الدلتا والقناة',
    governorates: ['الغربية', 'المنوفية', 'الدقهلية', 'الشرقية', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس'],
    firstKgPrice: 50,
    additionalKgPrice: 6,
    codFee: 5,
    additionalFee: 0
  },
  {
    id: 'z4',
    name: 'شمال الصعيد',
    governorates: ['الفيوم', 'بني سويف', 'المنيا', 'أسيوط'],
    firstKgPrice: 60,
    additionalKgPrice: 8,
    codFee: 10,
    additionalFee: 0
  },
  {
    id: 'z5',
    name: 'جنوب الصعيد والمحافظات النائية',
    governorates: ['سوهاج', 'قنا', 'الأقصر', 'أسوان', 'الوادي الجديد', 'البحر الأحمر', 'مطروح', 'شمال سيناء', 'جنوب سيناء'],
    firstKgPrice: 75,
    additionalKgPrice: 10,
    codFee: 15,
    additionalFee: 5
  }
];


export const presetCompanies: Company[] = [
  {
    id: 'c1',
    name: 'سوق الأناقة للموضة',
    contactPerson: 'أحمد جمال المهدي',
    phone: '01012345678',
    email: 'contact@elegancestore.com',
    address: 'الإسكندرية، سموحة، شارع فوزي معاذ برج الصفوة',
    notes: 'عميل مميز - شحنات ملابس وأحذية قابلة للاسترجاع الجزئي',
    logoUrl: '👗'
  },
  {
    id: 'c2',
    name: 'تكنو باي للإلكترونيات',
    contactPerson: 'مروان ياسر الشافعي',
    phone: '01222334455',
    email: 'info@technobuy-eg.com',
    address: 'الجيزة، الدقي، شارع التحرير عمارة 95',
    notes: 'الأجهزة الحساسة يجب تعليمها بملصق قابل للكسر دائمًا',
    logoUrl: '💻'
  },
  {
    id: 'c3',
    name: 'مستحضرات ناتشورال بيوتي',
    contactPerson: 'فريدة هشام الأنصاري',
    phone: '01555667788',
    email: 'orders@naturalbeauty.store',
    address: 'القاهرة، المعادي، شارع 9 فيلا 12',
    notes: 'توصيل سريع ودعم استلام المبالغ النقدية فوراً',
    logoUrl: '🌿'
  },
  {
    id: 'c4',
    name: 'مكتبة اقرأ وتثقف',
    contactPerson: 'كريم عبد العزيز الطويل',
    phone: '01122445566',
    email: 'books@eqra.org',
    address: 'المنصورة، شارع المشاية السفلية أمام جامعة المنصورة',
    notes: 'بوالص شحنات الكتب والقرطاسية بسعر شحن مخفض',
    logoUrl: '📚'
  }
];

export const sampleShipments: Shipment[] = [
  {
    id: 's1',
    trackingNumber: 'PS260715480',
    senderCompany: 'سوق الأناقة للموضة',
    senderName: 'أحمد جمال المهدي',
    senderPhone: '01012345678',
    receiverName: 'عمر عبد الرحمن الخطيب',
    receiverPhone: '01099887766',
    governorate: 'القاهرة',
    city: 'مصر الجديدة',
    address: 'شارع صلاح الدين، عمارة 14، الدور الثالث، شقة 7 بجوار حديقة الميريلاند',
    cod: 1250,
    weight: 2.5,
    notes: 'مسموح للمستلم بفتح الطرد وقياس المقاس قبل الدفع والدفع جزئياً إذا لزم الأمر.',
    type: 'ملابس وأحذية',
    createdAt: '2026-07-07 09:30'
  },
  {
    id: 's2',
    trackingNumber: 'PS260715481',
    senderCompany: 'تكنو باي للإلكترونيات',
    senderName: 'مروان ياسر الشافعي',
    senderPhone: '01222334455',
    receiverName: 'ياسمين محمود صبري',
    receiverPhone: '01155443322',
    governorate: 'الجيزة',
    city: 'الشيخ زايد',
    address: 'كمبوند الياسمين، فيلا 42 ب، شارع البستان',
    cod: 4800,
    weight: 1.2,
    notes: 'شحنة هامة وحساسة جداً: سماعات ذكية وشاحن لاسلكي. يرجى الاتصال قبل التسليم بنصف ساعة.',
    type: 'إلكترونيات قابلة للكسر',
    createdAt: '2026-07-07 10:15'
  },
  {
    id: 's3',
    trackingNumber: 'PS260715482',
    senderCompany: 'مستحضرات ناتشورال بيوتي',
    senderName: 'فريدة هشام الأنصاري',
    senderPhone: '01555667788',
    receiverName: 'نهى سمير الهواري',
    receiverPhone: '01288776655',
    governorate: 'القليوبية',
    city: 'بنها',
    address: 'شارع فريد ندا، برج الأمل، الدور الأول شقة 2 بجوار ماكدونالدز',
    cod: 650,
    weight: 0.8,
    notes: 'منتجات تجميل طبيعية وعطور. يرجى الحفاظ عليها من الحرارة والشمس أثناء التوصيل.',
    type: 'مستحضرات تجميل',
    createdAt: '2026-07-07 11:00'
  },
  {
    id: 's4',
    trackingNumber: 'PS260715483',
    senderCompany: 'سوق الأناقة للموضة',
    senderName: 'أحمد جمال المهدي',
    senderPhone: '01012345678',
    receiverName: 'خالد وليد النجار',
    receiverPhone: '01055662211',
    governorate: 'الإسكندرية',
    city: 'العجمي',
    address: 'شارع البيطاش الرئيسي، عمارة الأهرام، أمام فرع وي',
    cod: 920,
    weight: 3.1,
    notes: 'الرجاء توصيل الشحنة بعد الساعة 4 عصراً فقط لأن العميل في العمل.',
    type: 'ملابس شتوية',
    createdAt: '2026-07-07 11:45'
  }
];

// Helper to download the standard Excel Template for testing
export function downloadExcelTemplate() {
  const headers = [
    'Sender Company',
    'Sender Name',
    'Sender Phone',
    'Receiver Name',
    'Receiver Phone',
    'Governorate',
    'City',
    'Address',
    'COD',
    'Weight',
    'Notes',
    'Type'
  ];

  const data = [
    [
      'سوق الأناقة للموضة',
      'أحمد جمال المهدي',
      '01012345678',
      'محمد على ابراهيم',
      '01011223344',
      'القاهرة',
      'شبرا مصر',
      '15 شارع شبرا الرئيسي بجوار محطة مترو مسرة دور 4 شقة 10',
      '850',
      '1.5',
      'يرجى فتح الشحنة للمعاينة قبل الاستلام',
      'ملابس'
    ],
    [
      'تكنو باي للإلكترونيات',
      'مروان ياسر الشافعي',
      '01222334455',
      'سمير سعيد النبوي',
      '01288990011',
      'الإسكندرية',
      'سيدي جابر',
      'شارع المشير أحمد إسماعيل برج الأطباء شقة 12أ',
      '3500',
      '0.7',
      'ممنوع فتح الشحنة بدون الدفع أولاً - جهاز لابتوب حساس',
      'إلكترونيات'
    ],
    [
      'مستحضرات ناتشورال بيوتي',
      'فريدة هشام الأنصاري',
      '01555667788',
      'سارة رأفت خليل',
      '01566778822',
      'الغربية',
      'طنطا',
      'شارع البحر أمام مستشفى طنطا الجامعي عمارة الشروق الدور الثاني',
      '420',
      '0.5',
      'الاتصال قبل التسليم بنصف ساعة ضروري',
      'مستحضرات تجميل'
    ]
  ];

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'PrimeShip Template');

  // Generate buffer and trigger download
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const fileData = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  const url = window.URL.createObjectURL(fileData);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'PrimeShip_Shipments_Template.xlsx');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
