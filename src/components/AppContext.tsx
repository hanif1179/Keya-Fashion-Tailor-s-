import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Customer,
  Employee,
  ExpenseRecord,
  GarmentCategory,
  InventoryItem,
  Language,
  MeasurementProfile,
  MessageLog,
  Order,
  OrderStatus,
  PageRoute,
  PaymentMethod,
  PaymentRecord,
  SavedPattern,
  ShopSettings,
  SMSTemplate,
  SMSTemplateId,
  StockHistoryEntry,
} from '../types';
import {
  DEFAULT_SETTINGS,
  deleteRecord,
  getNextCounter,
  loadAllData,
  putRecord,
  saveSettingsToDB,
} from '../db/database';
import { currentMonthPrefix, formatCustomerId, formatOrderId, generateUid, todayISO, tomorrowISO } from '../utils/formatters';

export interface SMSModalTarget {
  customerId?: string;
  customerName: string;
  mobile: string;
  order?: Order;
  templateId?: SMSTemplateId;
  initialChannel?: 'sms' | 'whatsapp';
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  newOrders: number;
  cuttingPending: number;
  sewingPending: number;
  readyForDelivery: number;
  deliveredOrders: number;
  todaysDelivery: number;
  tomorrowsDelivery: number;
  overdueOrders: number;
  todaysIncome: number;
  monthlyIncome: number;
  totalIncome: number;
  totalExpenses: number;
  totalOutstanding: number;
  totalProfit: number;
  lowStockCount: number;
}

interface AppContextValue {
  loading: boolean;
  page: PageRoute;
  setPage: (p: PageRoute) => void;
  lang: Language;
  settings: ShopSettings;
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
  stats: DashboardStats;

  // Cross-page handoffs
  preselectedOrderCustomerId: string | null;
  setPreselectedOrderCustomerId: (id: string | null) => void;
  preselectedPatternData: { garmentId?: string; measurement?: MeasurementProfile } | null;
  setPreselectedPatternData: (d: { garmentId?: string; measurement?: MeasurementProfile } | null) => void;
  openNewOrderModal: boolean;
  setOpenNewOrderModal: (v: boolean) => void;
  openNewCustomerModal: boolean;
  setOpenNewCustomerModal: (v: boolean) => void;

  // Global modals
  smsTarget: SMSModalTarget | null;
  openSMSModal: (target: SMSModalTarget) => void;
  closeSMSModal: () => void;
  memoOrder: Order | null;
  openCashMemo: (order: Order) => void;
  closeCashMemo: () => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  notifOpen: boolean;
  setNotifOpen: (v: boolean) => void;

  // Toast
  toasts: ToastItem[];
  toast: (message: string, type?: 'success' | 'error' | 'info') => void;

  // Data operations
  refreshAll: () => Promise<void>;
  updateSettings: (next: Partial<ShopSettings>) => Promise<void>;
  saveCustomer: (data: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => Promise<Customer>;
  removeCustomer: (id: string) => Promise<void>;
  saveOrder: (
    orderInput: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'> & {
      id?: string;
      initialAdvance?: number;
    }
  ) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string, deliveredAt?: string) => Promise<void>;
  removeOrder: (orderId: string) => Promise<void>;
  recordOrderPayment: (
    orderId: string,
    amount: number,
    method: PaymentMethod,
    category: 'Advance Payment' | 'Delivery Payment' | 'Due Collection',
    date: string,
    notes: string
  ) => Promise<void>;
  savePayment: (p: Omit<PaymentRecord, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
  removePayment: (id: string) => Promise<void>;
  saveExpense: (e: Omit<ExpenseRecord, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
  removeExpense: (id: string) => Promise<void>;
  saveMeasurement: (m: Omit<MeasurementProfile, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<MeasurementProfile>;
  removeMeasurement: (id: string) => Promise<void>;
  savePattern: (p: Omit<SavedPattern, 'id' | 'createdAt'> & { id?: string }) => Promise<SavedPattern>;
  removePattern: (id: string) => Promise<void>;
  saveInventoryItem: (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<void>;
  adjustStock: (itemId: string, type: 'add' | 'remove', qty: number, note: string) => Promise<void>;
  removeInventoryItem: (id: string) => Promise<void>;
  saveEmployee: (emp: Omit<Employee, 'id' | 'createdAt'> & { id?: string }) => Promise<void>;
  payEmployee: (empId: string, amount: number, method: PaymentMethod, date: string, note: string, logExpense: boolean) => Promise<void>;
  removeEmployee: (id: string) => Promise<void>;
  saveGarmentCategory: (g: GarmentCategory) => Promise<void>;
  removeGarmentCategory: (id: string) => Promise<void>;
  saveSMSTemplate: (t: SMSTemplate) => Promise<void>;
  logMessage: (entry: Omit<MessageLog, 'id' | 'createdAt'>) => Promise<MessageLog>;
  updateMessageStatus: (id: string, status: MessageLog['status']) => Promise<void>;
  removeMessageLog: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState<PageRoute>('dashboard');
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SETTINGS);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementProfile[]>([]);
  const [patterns, setPatterns] = useState<SavedPattern[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stockHistory, setStockHistory] = useState<StockHistoryEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [garmentCategories, setGarmentCategories] = useState<GarmentCategory[]>([]);
  const [smsTemplates, setSMSTemplates] = useState<SMSTemplate[]>([]);
  const [messageHistory, setMessageHistory] = useState<MessageLog[]>([]);

  const [preselectedOrderCustomerId, setPreselectedOrderCustomerId] = useState<string | null>(null);
  const [preselectedPatternData, setPreselectedPatternData] = useState<{ garmentId?: string; measurement?: MeasurementProfile } | null>(null);
  const [openNewOrderModal, setOpenNewOrderModal] = useState(false);
  const [openNewCustomerModal, setOpenNewCustomerModal] = useState(false);

  const [smsTarget, setSmsTarget] = useState<SMSModalTarget | null>(null);
  const [memoOrder, setMemoOrder] = useState<Order | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = generateUid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshAll = useCallback(async () => {
    const data = await loadAllData();
    setCustomers(data.customers);
    setOrders(data.orders);
    setMeasurements(data.measurements);
    setPatterns(data.patterns);
    setPayments(data.payments);
    setExpenses(data.expenses);
    setInventory(data.inventory);
    setStockHistory(data.stockHistory);
    setEmployees(data.employees);
    setGarmentCategories(data.garmentCategories);
    setSMSTemplates(data.smsTemplates);
    setMessageHistory(data.messageHistory);
    setSettings(data.settings);
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshAll().catch((err) => {
      console.error('Failed to load database:', err);
      setLoading(false);
    });
  }, [refreshAll]);

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
  }, [settings.theme, settings.language]);

  const updateSettings = useCallback(async (next: Partial<ShopSettings>) => {
    setSettings((prev) => {
      const merged: ShopSettings = {
        ...prev,
        ...next,
        receiptSettings: { ...prev.receiptSettings, ...(next.receiptSettings || {}) },
        defaultPatternSettings: { ...prev.defaultPatternSettings, ...(next.defaultPatternSettings || {}) },
      };
      saveSettingsToDB(merged).catch(console.error);
      return merged;
    });
  }, []);

  // Customers
  const saveCustomer = useCallback(async (data: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => {
    let record: Customer;
    if (data.id) {
      const existing = customers.find((c) => c.id === data.id);
      record = {
        ...data,
        id: data.id,
        createdAt: existing?.createdAt || new Date().toISOString(),
      };
    } else {
      const seq = await getNextCounter('customer');
      record = {
        ...data,
        id: formatCustomerId(seq),
        createdAt: new Date().toISOString(),
      };
    }
    await putRecord('customers', record);
    await refreshAll();
    return record;
  }, [customers, refreshAll]);

  const removeCustomer = useCallback(async (id: string) => {
    await deleteRecord('customers', id);
    await refreshAll();
  }, [refreshAll]);

  // Orders (prevents double counting: advance payment is logged ONCE in payments store!)
  const saveOrder = useCallback(
    async (
      orderInput: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'> & {
        id?: string;
        initialAdvance?: number;
      }
    ) => {
      const now = new Date().toISOString();
      const isNew = !orderInput.id;
      let order: Order;

      if (isNew) {
        const seq = await getNextCounter('order');
        const id = formatOrderId(seq);
        const advance = Math.max(0, Number(orderInput.initialAdvance ?? orderInput.paidAmount ?? 0));
        const due = Math.max(0, orderInput.totalAmount - advance);
        const { initialAdvance: _unused, ...rest } = orderInput;
        void _unused;
        order = {
          ...rest,
          id,
          paidAmount: advance,
          dueAmount: due,
          statusHistory: [{ status: orderInput.status, date: todayISO() }],
          createdAt: now,
          updatedAt: now,
        };
        await putRecord('orders', order);

        if (advance > 0) {
          const pay: PaymentRecord = {
            id: generateUid('pay'),
            orderId: id,
            customerId: order.customerId,
            customerName: order.customerName,
            amount: advance,
            date: order.orderDate || todayISO(),
            method: order.paymentMethod,
            category: 'Advance Payment',
            notes: `অর্ডার ${id} অগ্রিম পেমেন্ট`,
            createdAt: now,
          };
          await putRecord('payments', pay);
        }
      } else {
        const existing = orders.find((o) => o.id === orderInput.id);
        const { initialAdvance: _unused, ...rest } = orderInput;
        void _unused;
        const paid = existing ? existing.paidAmount : orderInput.paidAmount;
        const due = Math.max(0, orderInput.totalAmount - paid);
        const history = existing?.statusHistory || [{ status: orderInput.status, date: todayISO() }];
        if (existing && existing.status !== orderInput.status) {
          history.push({ status: orderInput.status, date: todayISO() });
        }
        order = {
          ...rest,
          id: orderInput.id!,
          paidAmount: paid,
          dueAmount: due,
          statusHistory: history,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        await putRecord('orders', order);
      }

      await refreshAll();
      return order;
    },
    [orders, refreshAll]
  );

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, note?: string, deliveredAt?: string) => {
    const existing = orders.find((o) => o.id === orderId);
    if (!existing) return;
    const updated: Order = {
      ...existing,
      status,
      deliveredAt: status === 'Delivered' ? deliveredAt || todayISO() : existing.deliveredAt,
      statusHistory: [...existing.statusHistory, { status, date: todayISO(), note }],
      updatedAt: new Date().toISOString(),
    };
    await putRecord('orders', updated);
    await refreshAll();
  }, [orders, refreshAll]);

  const removeOrder = useCallback(async (orderId: string) => {
    await deleteRecord('orders', orderId);
    // Keep payment records linked cleanly by removing only payments created strictly for this order
    const linked = payments.filter((p) => p.orderId === orderId);
    for (const p of linked) {
      await deleteRecord('payments', p.id);
    }
    await refreshAll();
  }, [payments, refreshAll]);

  const recordOrderPayment = useCallback(
    async (
      orderId: string,
      amount: number,
      method: PaymentMethod,
      category: 'Advance Payment' | 'Delivery Payment' | 'Due Collection',
      date: string,
      notes: string
    ) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order || amount <= 0) return;

      const pay: PaymentRecord = {
        id: generateUid('pay'),
        orderId,
        customerId: order.customerId,
        customerName: order.customerName,
        amount,
        date,
        method,
        category,
        notes: notes || `${orderId} - ${category}`,
        createdAt: new Date().toISOString(),
      };
      await putRecord('payments', pay);

      const newPaid = order.paidAmount + amount;
      const updatedOrder: Order = {
        ...order,
        paidAmount: newPaid,
        dueAmount: Math.max(0, order.totalAmount - newPaid),
        paymentMethod: method,
        updatedAt: new Date().toISOString(),
      };
      await putRecord('orders', updatedOrder);
      await refreshAll();
    },
    [orders, refreshAll]
  );

  // Accounting
  const savePayment = useCallback(async (p: Omit<PaymentRecord, 'id' | 'createdAt'> & { id?: string }) => {
    const existing = p.id ? payments.find((x) => x.id === p.id) : undefined;
    const rec: PaymentRecord = {
      ...p,
      id: p.id || generateUid('pay'),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await putRecord('payments', rec);

    // Sync linked order paid/due accurately without double counting
    if (rec.orderId) {
      const order = orders.find((o) => o.id === rec.orderId);
      if (order) {
        const diff = existing ? rec.amount - existing.amount : rec.amount;
        const newPaid = Math.max(0, order.paidAmount + diff);
        await putRecord('orders', {
          ...order,
          paidAmount: newPaid,
          dueAmount: Math.max(0, order.totalAmount - newPaid),
          updatedAt: new Date().toISOString(),
        });
      }
    }
    await refreshAll();
  }, [payments, orders, refreshAll]);

  const removePayment = useCallback(async (id: string) => {
    const existing = payments.find((x) => x.id === id);
    await deleteRecord('payments', id);
    if (existing?.orderId) {
      const order = orders.find((o) => o.id === existing.orderId);
      if (order) {
        const newPaid = Math.max(0, order.paidAmount - existing.amount);
        await putRecord('orders', {
          ...order,
          paidAmount: newPaid,
          dueAmount: Math.max(0, order.totalAmount - newPaid),
          updatedAt: new Date().toISOString(),
        });
      }
    }
    await refreshAll();
  }, [payments, orders, refreshAll]);

  const saveExpense = useCallback(async (e: Omit<ExpenseRecord, 'id' | 'createdAt'> & { id?: string }) => {
    const existing = e.id ? expenses.find((x) => x.id === e.id) : undefined;
    const rec: ExpenseRecord = {
      ...e,
      id: e.id || generateUid('exp'),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await putRecord('expenses', rec);
    await refreshAll();
  }, [expenses, refreshAll]);

  const removeExpense = useCallback(async (id: string) => {
    await deleteRecord('expenses', id);
    await refreshAll();
  }, [refreshAll]);

  // Measurements
  const saveMeasurement = useCallback(async (m: Omit<MeasurementProfile, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    const existing = m.id ? measurements.find((x) => x.id === m.id) : undefined;
    const rec: MeasurementProfile = {
      ...m,
      id: m.id || generateUid('meas'),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await putRecord('measurements', rec);
    await refreshAll();
    return rec;
  }, [measurements, refreshAll]);

  const removeMeasurement = useCallback(async (id: string) => {
    await deleteRecord('measurements', id);
    await refreshAll();
  }, [refreshAll]);

  // Patterns
  const savePattern = useCallback(async (p: Omit<SavedPattern, 'id' | 'createdAt'> & { id?: string }) => {
    const existing = p.id ? patterns.find((x) => x.id === p.id) : undefined;
    const rec: SavedPattern = {
      ...p,
      id: p.id || generateUid('pat'),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await putRecord('patterns', rec);
    await refreshAll();
    return rec;
  }, [patterns, refreshAll]);

  const removePattern = useCallback(async (id: string) => {
    await deleteRecord('patterns', id);
    await refreshAll();
  }, [refreshAll]);

  // Inventory
  const saveInventoryItem = useCallback(async (item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
    const now = new Date().toISOString();
    const existing = item.id ? inventory.find((x) => x.id === item.id) : undefined;
    const rec: InventoryItem = {
      ...item,
      id: item.id || generateUid('inv'),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await putRecord('inventory', rec);
    await refreshAll();
  }, [inventory, refreshAll]);

  const adjustStock = useCallback(async (itemId: string, type: 'add' | 'remove', qty: number, note: string) => {
    const item = inventory.find((x) => x.id === itemId);
    if (!item || qty <= 0) return;
    const nextQty = type === 'add' ? item.quantity + qty : Math.max(0, item.quantity - qty);
    const now = new Date().toISOString();
    await putRecord('inventory', { ...item, quantity: nextQty, updatedAt: now });
    await putRecord<StockHistoryEntry>('stockHistory', {
      id: generateUid('stk'),
      itemId,
      itemName: item.name,
      type,
      quantity: qty,
      date: todayISO(),
      note,
      createdAt: now,
    });
    await refreshAll();
  }, [inventory, refreshAll]);

  const removeInventoryItem = useCallback(async (id: string) => {
    await deleteRecord('inventory', id);
    await refreshAll();
  }, [refreshAll]);

  // Employees
  const saveEmployee = useCallback(async (emp: Omit<Employee, 'id' | 'createdAt'> & { id?: string }) => {
    const existing = emp.id ? employees.find((x) => x.id === emp.id) : undefined;
    const rec: Employee = {
      ...emp,
      id: emp.id || `EMP-${String(employees.length + 1).padStart(3, '0')}`,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await putRecord('employees', rec);
    await refreshAll();
  }, [employees, refreshAll]);

  const payEmployee = useCallback(
    async (empId: string, amount: number, method: PaymentMethod, date: string, note: string, logExpense: boolean) => {
      const emp = employees.find((x) => x.id === empId);
      if (!emp || amount <= 0) return;
      const entry = { id: generateUid('epay'), amount, date, method, note };
      await putRecord('employees', {
        ...emp,
        paidAmount: emp.paidAmount + amount,
        paymentHistory: [entry, ...(emp.paymentHistory || [])],
      });
      if (logExpense) {
        await putRecord<ExpenseRecord>('expenses', {
          id: generateUid('exp'),
          category: 'Employee Salary',
          amount,
          date,
          method,
          notes: `${emp.name} — ${note || 'Wage payment'}`,
          employeeId: empId,
          createdAt: new Date().toISOString(),
        });
      }
      await refreshAll();
    },
    [employees, refreshAll]
  );

  const removeEmployee = useCallback(async (id: string) => {
    await deleteRecord('employees', id);
    await refreshAll();
  }, [refreshAll]);

  // Garments
  const saveGarmentCategory = useCallback(async (g: GarmentCategory) => {
    await putRecord('garmentCategories', g);
    await refreshAll();
  }, [refreshAll]);

  const removeGarmentCategory = useCallback(async (id: string) => {
    await deleteRecord('garmentCategories', id);
    await refreshAll();
  }, [refreshAll]);

  // SMS
  const saveSMSTemplate = useCallback(async (t: SMSTemplate) => {
    await putRecord('smsTemplates', t);
    await refreshAll();
  }, [refreshAll]);

  const logMessage = useCallback(async (entry: Omit<MessageLog, 'id' | 'createdAt'>) => {
    const rec: MessageLog = {
      ...entry,
      id: generateUid('msg'),
      createdAt: new Date().toISOString(),
    };
    await putRecord('messageHistory', rec);
    await refreshAll();
    return rec;
  }, [refreshAll]);

  const updateMessageStatus = useCallback(async (id: string, status: MessageLog['status']) => {
    const found = messageHistory.find((m) => m.id === id);
    if (!found) return;
    await putRecord('messageHistory', { ...found, status });
    await refreshAll();
  }, [messageHistory, refreshAll]);

  const removeMessageLog = useCallback(async (id: string) => {
    await deleteRecord('messageHistory', id);
    await refreshAll();
  }, [refreshAll]);

  // Live computed dashboard stats (single source of truth, zero double-counting)
  const stats = useMemo<DashboardStats>(() => {
    const today = todayISO();
    const tomorrow = tomorrowISO();
    const month = currentMonthPrefix();

    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const newOrders = orders.filter((o) => o.status === 'New Order').length;
    const cuttingPending = orders.filter((o) => o.status === 'Measurement Completed' || o.status === 'Cutting').length;
    const sewingPending = orders.filter((o) => o.status === 'Sewing' || o.status === 'Finishing').length;
    const readyForDelivery = orders.filter((o) => o.status === 'Ready for Delivery').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const todaysDelivery = activeOrders.filter((o) => o.status !== 'Delivered' && o.deliveryDate === today).length;
    const tomorrowsDelivery = activeOrders.filter((o) => o.status !== 'Delivered' && o.deliveryDate === tomorrow).length;
    const overdueOrders = activeOrders.filter((o) => o.status !== 'Delivered' && o.deliveryDate < today).length;

    const todaysIncome = payments.filter((p) => p.date === today).reduce((sum, p) => sum + p.amount, 0);
    const monthlyIncome = payments.filter((p) => p.date.startsWith(month)).reduce((sum, p) => sum + p.amount, 0);
    const totalIncome = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const totalOutstanding = activeOrders.reduce((sum, o) => sum + Math.max(0, o.dueAmount), 0);
    const totalProfit = totalIncome - totalExpenses;
    const lowStockCount = inventory.filter((i) => i.quantity <= i.lowStockThreshold).length;

    return {
      totalCustomers: customers.length,
      totalOrders: orders.length,
      newOrders,
      cuttingPending,
      sewingPending,
      readyForDelivery,
      deliveredOrders,
      todaysDelivery,
      tomorrowsDelivery,
      overdueOrders,
      todaysIncome,
      monthlyIncome,
      totalIncome,
      totalExpenses,
      totalOutstanding,
      totalProfit,
      lowStockCount,
    };
  }, [customers, orders, payments, expenses, inventory]);

  return (
    <AppContext.Provider
      value={{
        loading,
        page,
        setPage,
        lang: settings.language,
        settings,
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
        stats,
        preselectedOrderCustomerId,
        setPreselectedOrderCustomerId,
        preselectedPatternData,
        setPreselectedPatternData,
        openNewOrderModal,
        setOpenNewOrderModal,
        openNewCustomerModal,
        setOpenNewCustomerModal,
        smsTarget,
        openSMSModal: setSmsTarget,
        closeSMSModal: () => setSmsTarget(null),
        memoOrder,
        openCashMemo: setMemoOrder,
        closeCashMemo: () => setMemoOrder(null),
        searchOpen,
        setSearchOpen,
        notifOpen,
        setNotifOpen,
        toasts,
        toast,
        refreshAll,
        updateSettings,
        saveCustomer,
        removeCustomer,
        saveOrder,
        updateOrderStatus,
        removeOrder,
        recordOrderPayment,
        savePayment,
        removePayment,
        saveExpense,
        removeExpense,
        saveMeasurement,
        removeMeasurement,
        savePattern,
        removePattern,
        saveInventoryItem,
        adjustStock,
        removeInventoryItem,
        saveEmployee,
        payEmployee,
        removeEmployee,
        saveGarmentCategory,
        removeGarmentCategory,
        saveSMSTemplate,
        logMessage,
        updateMessageStatus,
        removeMessageLog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
