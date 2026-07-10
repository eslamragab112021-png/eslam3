export interface Company {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  logoUrl?: string; // data URL or preset logo index or emoji
  notes?: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderCompany: string;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  governorate: string;
  city: string;
  address: string;
  cod: number;
  weight: number;
  notes: string;
  type: string; // e.g., "طرد عادي", "مستند", "قابل للكسر"
  createdAt: string;
  status?: 'pending' | 'delivered' | 'returned'; // status of delivery
  shippingFee?: number; // automatically calculated shipping fee
  pickupAddress?: string;
  deliveryAddress?: string;
  driverName?: string;
  vehiclePlate?: string;
  itemsDescription?: string;
  packagesCount?: number;
  paymentStatus?: 'cod' | 'paid' | 'prepaid';
  signature?: string; // base64 or confirmation
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNumber: string;
  notes?: string;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  type: string; // e.g. "جامبو", "دبابة", "موتوسيكل"
  model: string;
  driverId?: string; // Optional driver assigned
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  fileName: string;
  waybillsCount: number;
  companyName: string;
  user: string;
  paperSize: 'A4' | 'A5' | 'A6' | 'Label';
  status: 'success' | 'failed';
}

export interface ZonePricing {
  id: string;
  name: string; // Zone Name (e.g., القاهرة الكبرى، وجه بحري، الصعيد)
  governorates: string[]; // List of governorates covered
  firstKgPrice: number;
  additionalKgPrice: number;
  codFee: number;
  additionalFee?: number;
}

export interface SavedMapping {
  id: string;
  name: string;
  mappings: Record<string, string>;
}

export interface AppSettings {
  isOnboarded: boolean;
  companyName: string;
  brandName: string;
  slogan: string;
  logoCustom?: string; // custom base64 image or icon representation
  logoEmoji?: string; // emoji fallback e.g. 📦 or 🚀
  primaryColor: string; // primary identity color hex code (e.g. #0f1c30)
  secondaryColor: string; // secondary identity color hex code (e.g. #22c55e)
  phone: string;
  email: string;
  address: string;
  website: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  telegram: string;
  commercialRegistry?: string;
  taxNumber?: string;
  loginBgUrl?: string; // customization for login page background
  defaultPaperSize: 'A4' | 'A5' | 'A6' | 'Label';
  defaultSavePath: string;
  nextTrackingSequence: number; // sequence starting number, e.g. 10000
  trackingPrefix: string; // tracking number prefix
  darkMode?: boolean; // Dark mode user state preference
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  manager: string;
  employeeCount: number;
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'supervisor' | 'employee';
  branchId?: string;
  status: 'active' | 'pending';
}

