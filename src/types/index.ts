export type Language = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';
export type MeasurementUnit = 'inch' | 'cm';
export type MeasurementBasis = 'body' | 'finished';
export type Gender = 'female' | 'male' | 'child' | 'other';
export type PaymentMethod = 'Cash' | 'bKash' | 'Nagad' | 'Bank' | 'Other';

export type OrderStatus =
  | 'New Order'
  | 'Measurement Completed'
  | 'Cutting'
  | 'Sewing'
  | 'Finishing'
  | 'Ready for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type GarmentCategoryGroup = 'women' | 'men' | 'children' | 'other';

export interface MeasurementFieldDef {
  key: string;
  labelEn: string;
  labelBn: string;
  defaultInch: number;
  minInch: number;
  maxInch: number;
  hintEn?: string;
  hintBn?: string;
}

export interface GarmentCategory {
  id: string;
  nameEn: string;
  nameBn: string;
  group: GarmentCategoryGroup;
  defaultRate: number;
  illustrationKey: string;
  hasPatternBlock: boolean;
  patternType?: PatternGarmentType;
  measurementFields: MeasurementFieldDef[];
  isCustom?: boolean;
}

export interface Customer {
  id: string; // e.g., CUST-0001
  name: string;
  mobile: string; // normalized 01XXXXXXXXX
  address: string;
  gender: Gender;
  registrationDate: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
}

export interface CustomFieldEntry {
  label: string;
  value: number;
}

export interface MeasurementProfile {
  id: string;
  customerId: string;
  customerName?: string;
  garmentId: string;
  garmentNameEn: string;
  garmentNameBn: string;
  profileName: string;
  unit: MeasurementUnit;
  basis: MeasurementBasis;
  values: Record<string, number>; // always stored in the unit specified at save time, helper converts on read
  customFields: CustomFieldEntry[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  garmentId: string;
  garmentNameEn: string;
  garmentNameBn: string;
  quantity: number;
  sewingCharge: number;
  additionalCharge: number;
  discount: number;
  lineTotal: number;
  measurementProfileId?: string;
  measurementSnapshot?: Record<string, number>;
  measurementUnit?: MeasurementUnit;
  measurementBasis?: MeasurementBasis;
  designPhoto?: string; // base64 data URL (compressed)
  instructions?: string;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  workDone?: boolean;
}

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  date: string;
  note?: string;
}

export interface Order {
  id: string; // e.g., KEYA-000001
  customerId: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  orderDate: string; // YYYY-MM-DD
  deliveryDate: string; // YYYY-MM-DD
  deliveredAt?: string; // YYYY-MM-DD
  items: OrderItem[];
  totalAmount: number;
  discount: number; // order-level extra discount
  paidAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  specialInstructions: string;
  statusHistory: OrderStatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export type IncomeCategory = 'Advance Payment' | 'Delivery Payment' | 'Due Collection' | 'Other Income';

export interface PaymentRecord {
  id: string;
  orderId?: string;
  customerId?: string;
  customerName?: string;
  amount: number;
  date: string; // YYYY-MM-DD
  method: PaymentMethod;
  category: IncomeCategory;
  notes: string;
  createdAt: string;
}

export type ExpenseCategory =
  | 'Fabric'
  | 'Thread'
  | 'Buttons'
  | 'Zippers'
  | 'Lace'
  | 'Electricity'
  | 'Shop Rent'
  | 'Employee Salary'
  | 'Machine Repair'
  | 'Transportation'
  | 'Other Expenses';

export interface ExpenseRecord {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  method: PaymentMethod;
  notes: string;
  employeeId?: string;
  createdAt: string;
}

export type InventoryCategory =
  | 'Fabric'
  | 'Sewing Thread'
  | 'Buttons'
  | 'Zippers'
  | 'Lace'
  | 'Elastic'
  | 'Interlining'
  | 'Needles'
  | 'Tailoring Accessories';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
  purchaseDate: string;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockHistoryEntry {
  id: string;
  itemId: string;
  itemName: string;
  type: 'add' | 'remove';
  quantity: number;
  date: string;
  note: string;
  createdAt: string;
}

export interface EmployeePayment {
  id: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  note: string;
}

export interface Employee {
  id: string;
  name: string;
  mobile: string;
  address: string;
  workType: string;
  payType: 'salary' | 'piece';
  rate: number; // monthly salary OR rate per piece
  completedCount: number;
  paidAmount: number;
  paymentHistory: EmployeePayment[];
  createdAt: string;
}

export type SMSTemplateId =
  | 'order_confirmation'
  | 'dress_ready'
  | 'delivery_reminder'
  | 'due_reminder'
  | 'delivery_completed'
  | 'custom';

export interface SMSTemplate {
  id: SMSTemplateId;
  titleEn: string;
  titleBn: string;
  bodyBn: string;
  bodyEn: string;
}

export interface MessageLog {
  id: string;
  channel: 'sms' | 'whatsapp';
  templateId: SMSTemplateId;
  customerId?: string;
  customerName: string;
  mobile: string;
  orderId?: string;
  message: string;
  encoding: 'GSM-7' | 'Unicode';
  segments: number;
  status: 'composer_opened' | 'marked_sent' | 'copied';
  createdAt: string;
}

export type PatternGarmentType = 'kameez' | 'blouse' | 'tshirt' | 'shirt' | 'trouser' | 'skirt';
export type FitType = 'loose' | 'regular' | 'slim';
export type FabricType = 'woven' | 'knit';

export interface PatternSettings {
  seamAllowanceInch: number;
  hemAllowanceInch: number;
  wearingEaseInch: number;
  designEaseInch: number;
  fit: FitType;
  fabricType: FabricType;
  stretchPercent: number;
  formulaOverrides: Record<string, number>;
}

export interface SavedPattern {
  id: string;
  name: string;
  customerId?: string;
  customerName?: string;
  garmentType: PatternGarmentType;
  unit: MeasurementUnit;
  basis: MeasurementBasis;
  measurements: Record<string, number>;
  settings: PatternSettings;
  tailorVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  notes: string;
  createdAt: string;
}

export interface ReceiptSettings {
  showLogo: boolean;
  showAddress: boolean;
  showMobile: boolean;
  showSignature: boolean;
  includeMeasurementsByDefault: boolean;
  footerNoteBn: string;
  footerNoteEn: string;
  defaultPaperSize: 'A4' | 'A5' | 'thermal';
}

export interface ShopSettings {
  shopName: string;
  shopNameBn: string;
  shopAddress: string;
  shopMobile: string;
  shopLogo: string; // URL or dataURL
  currencySymbol: string;
  currencyCode: string;
  language: Language;
  measurementUnit: MeasurementUnit;
  theme: ThemeMode;
  adminPin: string; // empty = disabled
  receiptSettings: ReceiptSettings;
  defaultPatternSettings: PatternSettings;
  smsDefaultLang: Language;
}

export type PageRoute =
  | 'dashboard'
  | 'customers'
  | 'orders'
  | 'garments'
  | 'measurements'
  | 'patterns'
  | 'delivery'
  | 'accounting'
  | 'inventory'
  | 'employees'
  | 'reports'
  | 'sms'
  | 'settings';
