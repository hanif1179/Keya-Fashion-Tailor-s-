import { openDB, IDBPDatabase } from 'idb';
import {
  Customer,
  Employee,
  ExpenseRecord,
  GarmentCategory,
  InventoryItem,
  MeasurementProfile,
  MessageLog,
  Order,
  PaymentRecord,
  SavedPattern,
  ShopSettings,
  SMSTemplate,
  StockHistoryEntry,
} from '../types';
import { DEFAULT_GARMENT_CATEGORIES } from '../data/garments';
import { DEFAULT_SMS_TEMPLATES } from '../data/smsTemplates';

export const DB_NAME = 'KeyaTailorsDB';
export const DB_VERSION = 1;

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: "Keya Fashion & Tailor’s",
  shopNameBn: 'কেয়া ফ্যাশন অ্যান্ড টেইলার্স',
  shopAddress: 'Koloyala para, Barenda, Kashimpur, Gazipur, Bangladesh.',
  shopMobile: '01700000000',
  shopLogo: '/src/assets/images/keya_shop_logo_1797962323903.jpg',
  currencySymbol: '৳',
  currencyCode: 'BDT',
  language: 'bn',
  measurementUnit: 'inch',
  theme: 'light',
  adminPin: '',
  smsDefaultLang: 'bn',
  receiptSettings: {
    showLogo: true,
    showAddress: true,
    showMobile: true,
    showSignature: true,
    includeMeasurementsByDefault: false,
    footerNoteBn: 'ডেলিভারির সময় মেমো সাথে আনুন। আমাদের উপর আস্থা রাখার জন্য ধন্যবাদ।',
    footerNoteEn: 'Please bring this cash memo at delivery. Thank you for choosing us.',
    defaultPaperSize: 'A4',
  },
  defaultPatternSettings: {
    seamAllowanceInch: 0.5,
    hemAllowanceInch: 1.5,
    wearingEaseInch: 2,
    designEaseInch: 0,
    fit: 'regular',
    fabricType: 'woven',
    stretchPercent: 0,
    formulaOverrides: {},
  },
};

export interface BackupPayload {
  version: number;
  exportedAt: string;
  app: string;
  data: {
    customers: Customer[];
    orders: Order[];
    measurements: MeasurementProfile[];
    patterns: SavedPattern[];
    payments: PaymentRecord[];
    expenses: ExpenseRecord[];
    inventory: InventoryItem[];
    stockHistory: StockHistoryEntry[];
    employees: Employee[];
    garmentCategories: GarmentCategory[];
    smsTemplates: SMSTemplate[];
    messageHistory: MessageLog[];
    settings: ShopSettings;
    counters: Array<{ key: string; value: number }>;
  };
}

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('customers')) {
          const s = db.createObjectStore('customers', { keyPath: 'id' });
          s.createIndex('mobile', 'mobile', { unique: false });
        }
        if (!db.objectStoreNames.contains('orders')) {
          const s = db.createObjectStore('orders', { keyPath: 'id' });
          s.createIndex('customerId', 'customerId', { unique: false });
          s.createIndex('deliveryDate', 'deliveryDate', { unique: false });
        }
        if (!db.objectStoreNames.contains('measurements')) {
          const s = db.createObjectStore('measurements', { keyPath: 'id' });
          s.createIndex('customerId', 'customerId', { unique: false });
        }
        if (!db.objectStoreNames.contains('patterns')) {
          db.createObjectStore('patterns', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('payments')) {
          const s = db.createObjectStore('payments', { keyPath: 'id' });
          s.createIndex('orderId', 'orderId', { unique: false });
        }
        if (!db.objectStoreNames.contains('expenses')) {
          db.createObjectStore('expenses', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('inventory')) {
          db.createObjectStore('inventory', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('stockHistory')) {
          db.createObjectStore('stockHistory', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('employees')) {
          db.createObjectStore('employees', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('garmentCategories')) {
          db.createObjectStore('garmentCategories', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('smsTemplates')) {
          db.createObjectStore('smsTemplates', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('messageHistory')) {
          db.createObjectStore('messageHistory', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('counters')) {
          db.createObjectStore('counters', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function initializeDefaults(): Promise<void> {
  const db = await getDB();
  const garmentCount = await db.count('garmentCategories');
  if (garmentCount === 0) {
    const tx = db.transaction('garmentCategories', 'readwrite');
    for (const g of DEFAULT_GARMENT_CATEGORIES) {
      await tx.store.put(g);
    }
    await tx.done;
  }

  const tplCount = await db.count('smsTemplates');
  if (tplCount === 0) {
    const tx = db.transaction('smsTemplates', 'readwrite');
    for (const t of DEFAULT_SMS_TEMPLATES) {
      await tx.store.put(t);
    }
    await tx.done;
  }

  const existingSettings = await db.get('settings', 'shop');
  if (!existingSettings) {
    await db.put('settings', { key: 'shop', value: DEFAULT_SETTINGS });
  }
}

export async function getNextCounter(key: 'customer' | 'order'): Promise<number> {
  const db = await getDB();
  const tx = db.transaction('counters', 'readwrite');
  const current = await tx.store.get(key);
  const next = (current?.value ?? 0) + 1;
  await tx.store.put({ key, value: next });
  await tx.done;
  return next;
}

export async function loadAllData() {
  await initializeDefaults();
  const db = await getDB();
  const [
    customers,
    orders,
    measurements,
    patterns,
    payments,
    expenses,
    inventory,
    stockHistory,
    employees,
    garmentCategories,
    smsTemplates,
    messageHistory,
    settingsEntry,
  ] = await Promise.all([
    db.getAll('customers') as Promise<Customer[]>,
    db.getAll('orders') as Promise<Order[]>,
    db.getAll('measurements') as Promise<MeasurementProfile[]>,
    db.getAll('patterns') as Promise<SavedPattern[]>,
    db.getAll('payments') as Promise<PaymentRecord[]>,
    db.getAll('expenses') as Promise<ExpenseRecord[]>,
    db.getAll('inventory') as Promise<InventoryItem[]>,
    db.getAll('stockHistory') as Promise<StockHistoryEntry[]>,
    db.getAll('employees') as Promise<Employee[]>,
    db.getAll('garmentCategories') as Promise<GarmentCategory[]>,
    db.getAll('smsTemplates') as Promise<SMSTemplate[]>,
    db.getAll('messageHistory') as Promise<MessageLog[]>,
    db.get('settings', 'shop'),
  ]);

  const mergedSettings: ShopSettings = {
    ...DEFAULT_SETTINGS,
    ...(settingsEntry?.value || {}),
    receiptSettings: {
      ...DEFAULT_SETTINGS.receiptSettings,
      ...(settingsEntry?.value?.receiptSettings || {}),
    },
    defaultPatternSettings: {
      ...DEFAULT_SETTINGS.defaultPatternSettings,
      ...(settingsEntry?.value?.defaultPatternSettings || {}),
    },
  };

  return {
    customers: customers.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    orders: orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    measurements: measurements.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    patterns: patterns.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    payments: payments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    expenses: expenses.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    inventory: inventory.sort((a, b) => a.name.localeCompare(b.name)),
    stockHistory: stockHistory.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    employees: employees.sort((a, b) => a.name.localeCompare(b.name)),
    garmentCategories,
    smsTemplates,
    messageHistory: messageHistory.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    settings: mergedSettings,
  };
}

export async function putRecord<T>(store: string, value: T): Promise<void> {
  const db = await getDB();
  await db.put(store, value);
}

export async function deleteRecord(store: string, key: string): Promise<void> {
  const db = await getDB();
  await db.delete(store, key);
}

export async function saveSettingsToDB(settings: ShopSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { key: 'shop', value: settings });
}

export async function exportBackupJSON(): Promise<BackupPayload> {
  const db = await getDB();
  const [
    customers,
    orders,
    measurements,
    patterns,
    payments,
    expenses,
    inventory,
    stockHistory,
    employees,
    garmentCategories,
    smsTemplates,
    messageHistory,
    settingsEntry,
    counters,
  ] = await Promise.all([
    db.getAll('customers'),
    db.getAll('orders'),
    db.getAll('measurements'),
    db.getAll('patterns'),
    db.getAll('payments'),
    db.getAll('expenses'),
    db.getAll('inventory'),
    db.getAll('stockHistory'),
    db.getAll('employees'),
    db.getAll('garmentCategories'),
    db.getAll('smsTemplates'),
    db.getAll('messageHistory'),
    db.get('settings', 'shop'),
    db.getAll('counters'),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: "Keya Tailor's Management",
    data: {
      customers,
      orders,
      measurements,
      patterns,
      payments,
      expenses,
      inventory,
      stockHistory,
      employees,
      garmentCategories,
      smsTemplates,
      messageHistory,
      settings: settingsEntry?.value ?? DEFAULT_SETTINGS,
      counters,
    },
  };
}

export async function importBackupJSON(payload: BackupPayload): Promise<void> {
  if (!payload || !payload.data || !Array.isArray(payload.data.customers)) {
    throw new Error('Invalid backup file format.');
  }
  const db = await getDB();
  const stores = [
    'customers',
    'orders',
    'measurements',
    'patterns',
    'payments',
    'expenses',
    'inventory',
    'stockHistory',
    'employees',
    'garmentCategories',
    'smsTemplates',
    'messageHistory',
    'counters',
  ] as const;

  for (const name of stores) {
    const list = payload.data[name] as unknown[];
    if (Array.isArray(list)) {
      const tx = db.transaction(name, 'readwrite');
      await tx.store.clear();
      for (const item of list) {
        await tx.store.put(item);
      }
      await tx.done;
    }
  }
  if (payload.data.settings) {
    await db.put('settings', { key: 'shop', value: payload.data.settings });
  }
  await initializeDefaults();
}

export async function clearBusinessData(): Promise<void> {
  const db = await getDB();
  const stores = [
    'customers',
    'orders',
    'measurements',
    'patterns',
    'payments',
    'expenses',
    'inventory',
    'stockHistory',
    'employees',
    'messageHistory',
    'counters',
  ];
  for (const name of stores) {
    const tx = db.transaction(name, 'readwrite');
    await tx.store.clear();
    await tx.done;
  }
}
