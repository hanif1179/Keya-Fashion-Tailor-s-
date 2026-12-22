import { Language, OrderStatus } from '../types';

export const STATUS_LABELS: Record<OrderStatus, { en: string; bn: string; color: string; dot: string }> = {
  'New Order': { en: 'New Order', bn: 'নতুন অর্ডার', color: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800', dot: 'bg-sky-500' },
  'Measurement Completed': { en: 'Measurement Completed', bn: 'মাপ সম্পন্ন', color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800', dot: 'bg-indigo-500' },
  'Cutting': { en: 'Cutting', bn: 'কাটিং চলছে', color: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800', dot: 'bg-amber-500' },
  'Sewing': { en: 'Sewing', bn: 'সেলাই চলছে', color: 'text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 border-orange-200 dark:border-orange-800', dot: 'bg-orange-500' },
  'Finishing': { en: 'Finishing', bn: 'ফিনিশিং চলছে', color: 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800', dot: 'bg-teal-500' },
  'Ready for Delivery': { en: 'Ready for Delivery', bn: 'ডেলিভারির জন্য প্রস্তুত', color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
  'Delivered': { en: 'Delivered', bn: 'ডেলিভারি সম্পন্ন', color: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700', dot: 'bg-slate-500' },
  'Cancelled': { en: 'Cancelled', bn: 'বাতিল', color: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800', dot: 'bg-rose-500' },
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  'New Order',
  'Measurement Completed',
  'Cutting',
  'Sewing',
  'Finishing',
  'Ready for Delivery',
  'Delivered',
  'Cancelled',
];

export const PAYMENT_METHODS = ['Cash', 'bKash', 'Nagad', 'Bank', 'Other'] as const;

export const INCOME_CATEGORIES = ['Advance Payment', 'Delivery Payment', 'Due Collection', 'Other Income'] as const;

export const EXPENSE_CATEGORIES = [
  'Fabric',
  'Thread',
  'Buttons',
  'Zippers',
  'Lace',
  'Electricity',
  'Shop Rent',
  'Employee Salary',
  'Machine Repair',
  'Transportation',
  'Other Expenses',
] as const;

export const EXPENSE_CATEGORY_BN: Record<string, string> = {
  Fabric: 'কাপড়',
  Thread: 'সুতা',
  Buttons: 'বোতাম',
  Zippers: 'চেইন / জিপার',
  Lace: 'লেস',
  Electricity: 'বিদ্যুৎ বিল',
  'Shop Rent': 'দোকান ভাড়া',
  'Employee Salary': 'কর্মচারীর বেতন',
  'Machine Repair': 'মেশিন মেরামত',
  Transportation: 'যাতায়াত',
  'Other Expenses': 'অন্যান্য খরচ',
};

export const INCOME_CATEGORY_BN: Record<string, string> = {
  'Advance Payment': 'অগ্রিম পেমেন্ট',
  'Delivery Payment': 'ডেলিভারি পেমেন্ট',
  'Due Collection': 'বকেয়া আদায়',
  'Other Income': 'অন্যান্য আয়',
};

export const INVENTORY_CATEGORIES = [
  'Fabric',
  'Sewing Thread',
  'Buttons',
  'Zippers',
  'Lace',
  'Elastic',
  'Interlining',
  'Needles',
  'Tailoring Accessories',
] as const;

export const INVENTORY_CATEGORY_BN: Record<string, string> = {
  Fabric: 'কাপড়',
  'Sewing Thread': 'সেলাইয়ের সুতা',
  Buttons: 'বোতাম',
  Zippers: 'চেইন / জিপার',
  Lace: 'লেস',
  Elastic: 'ইলাস্টিক',
  Interlining: 'বকরম / ইন্টারলাইনিং',
  Needles: 'সুই',
  'Tailoring Accessories': 'টেইলারিং সামগ্রী',
};

type DictEntry = { bn: string; en: string };

export const UI_TEXT = {
  navDashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  navCustomers: { bn: 'কাস্টমার', en: 'Customers' },
  navOrders: { bn: 'অর্ডার', en: 'Orders' },
  navGarments: { bn: 'পোশাকের ধরন', en: 'Garments' },
  navMeasurements: { bn: 'মাপ', en: 'Measurements' },
  navPatterns: { bn: 'প্যাটার্ন জেনারেটর', en: 'Pattern Generator' },
  navDelivery: { bn: 'ডেলিভারি', en: 'Delivery' },
  navAccounting: { bn: 'আয়-ব্যয়', en: 'Accounting' },
  navInventory: { bn: 'ইনভেন্টরি', en: 'Inventory' },
  navEmployees: { bn: 'কর্মচারী', en: 'Employees' },
  navReports: { bn: 'রিপোর্ট', en: 'Reports' },
  navSMS: { bn: 'এসএমএস', en: 'SMS Center' },
  navSettings: { bn: 'সেটিংস', en: 'Settings' },

  // Actions
  newOrder: { bn: 'নতুন অর্ডার', en: 'New Order' },
  addCustomer: { bn: 'কাস্টমার যোগ করুন', en: 'Add Customer' },
  save: { bn: 'সংরক্ষণ করুন', en: 'Save' },
  cancel: { bn: 'বাতিল', en: 'Cancel' },
  edit: { bn: 'সম্পাদনা', en: 'Edit' },
  delete: { bn: 'মুছে ফেলুন', en: 'Delete' },
  search: { bn: 'খুঁজুন...', en: 'Search...' },
  sendSMS: { bn: 'এসএমএস পাঠান', en: 'Send SMS' },
  sendWhatsApp: { bn: 'হোয়াটসঅ্যাপ', en: 'WhatsApp' },
  printMemo: { bn: 'মেমো প্রিন্ট', en: 'Print Memo' },
  receivePayment: { bn: 'পেমেন্ট নিন', en: 'Receive Payment' },
  deliverOrder: { bn: 'ডেলিভারি দিন', en: 'Deliver Order' },
  close: { bn: 'বন্ধ করুন', en: 'Close' },
  reset: { bn: 'রিসেট', en: 'Reset' },
  exportPDF: { bn: 'PDF ডাউনলোড', en: 'Export PDF' },
  exportExcel: { bn: 'Excel ডাউনলোড', en: 'Export Excel' },
  print: { bn: 'প্রিন্ট', en: 'Print' },
  viewAll: { bn: 'সব দেখুন', en: 'View All' },
  confirm: { bn: 'নিশ্চিত করুন', en: 'Confirm' },
  offlineBanner: { bn: 'অফলাইন মোড — লোকাল ডাটাবেজ ব্যবহৃত হচ্ছে', en: 'Offline Mode — Using local database' },
  installApp: { bn: 'অ্যাপ ইনস্টল', en: 'Install App' },

  // Dashboard metrics
  totalCustomers: { bn: 'মোট কাস্টমার', en: 'Total Customers' },
  totalOrders: { bn: 'মোট অর্ডার', en: 'Total Orders' },
  newOrders: { bn: 'নতুন অর্ডার', en: 'New Orders' },
  cuttingPending: { bn: 'কাটিং বাকি', en: 'Cutting Pending' },
  sewingPending: { bn: 'সেলাই বাকি', en: 'Sewing Pending' },
  readyForDelivery: { bn: 'ডেলিভারির জন্য প্রস্তুত', en: 'Ready for Delivery' },
  deliveredOrders: { bn: 'ডেলিভারি সম্পন্ন', en: 'Delivered Orders' },
  todaysDelivery: { bn: 'আজকের ডেলিভারি', en: "Today's Delivery" },
  tomorrowsDelivery: { bn: 'আগামীকালের ডেলিভারি', en: "Tomorrow's Delivery" },
  overdueOrders: { bn: 'মেয়াদোত্তীর্ণ অর্ডার', en: 'Overdue Orders' },
  todaysIncome: { bn: 'আজকের আয়', en: "Today's Income" },
  monthlyIncome: { bn: 'মাসিক আয়', en: 'Monthly Income' },
  totalExpenses: { bn: 'মোট খরচ', en: 'Total Expenses' },
  totalOutstanding: { bn: 'মোট বকেয়া', en: 'Outstanding Balance' },
  totalProfit: { bn: 'মোট লাভ', en: 'Total Profit' },
  quickActions: { bn: 'দ্রুত কাজ', en: 'Quick Actions' },
  cashMemo: { bn: 'ক্যাশ মেমো', en: 'Cash Memo' },
  income: { bn: 'আয়', en: 'Income' },
  expense: { bn: 'খরচ', en: 'Expense' },
} satisfies Record<string, DictEntry>;

export function tr(key: keyof typeof UI_TEXT, lang: Language): string {
  return UI_TEXT[key][lang];
}
