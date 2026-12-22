import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Edit2,
  Eye,
  MessageCircle,
  MessageSquare,
  Plus,
  Printer,
  Search,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../components/AppContext';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusLabel } from '../components/StatusBadge';
import { Order, OrderItem, OrderStatus, PaymentMethod } from '../types';
import { ORDER_STATUS_LIST, PAYMENT_METHODS, STATUS_LABELS } from '../data/translations';
import {
  compressImageFile,
  formatCurrency,
  formatDateDisplay,
  generateUid,
  todayISO,
} from '../utils/formatters';

function createEmptyItem(garmentId: string, nameEn: string, nameBn: string, rate: number): OrderItem {
  return {
    id: generateUid('item'),
    garmentId,
    garmentNameEn: nameEn,
    garmentNameBn: nameBn,
    quantity: 1,
    sewingCharge: rate,
    additionalCharge: 0,
    discount: 0,
    lineTotal: rate,
    instructions: '',
  };
}

export const OrdersPage: React.FC = () => {
  const {
    orders,
    customers,
    garmentCategories,
    measurements,
    employees,
    settings,
    lang,
    saveOrder,
    updateOrderStatus,
    removeOrder,
    recordOrderPayment,
    openCashMemo,
    openSMSModal,
    preselectedOrderCustomerId,
    setPreselectedOrderCustomerId,
    openNewOrderModal,
    setOpenNewOrderModal,
    toast,
  } = useApp();

  const sym = settings.currencySymbol;
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
  const [deliverOrder, setDeliverOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  // Order form state
  const [customerId, setCustomerId] = useState('');
  const [orderDate, setOrderDate] = useState(todayISO());
  const [deliveryDate, setDeliveryDate] = useState(todayISO());
  const [items, setItems] = useState<OrderItem[]>([]);
  const [orderDiscount, setOrderDiscount] = useState('0');
  const [advancePayment, setAdvancePayment] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [status, setStatus] = useState<OrderStatus>('New Order');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Payment modal state
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Cash');
  const [payDate, setPayDate] = useState(todayISO());
  const [payNote, setPayNote] = useState('');

  const openCreateModal = (prefillCustomerId?: string) => {
    setEditingOrder(null);
    const cid = prefillCustomerId || customers[0]?.id || '';
    setCustomerId(cid);
    const today = todayISO();
    const d = new Date();
    d.setDate(d.getDate() + 4);
    setOrderDate(today);
    setDeliveryDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    const g = garmentCategories[0];
    setItems(g ? [createEmptyItem(g.id, g.nameEn, g.nameBn, g.defaultRate)] : []);
    setOrderDiscount('0');
    setAdvancePayment('0');
    setPaymentMethod('Cash');
    setStatus('New Order');
    setSpecialInstructions('');
    setFormOpen(true);
  };

  useEffect(() => {
    if (openNewOrderModal) {
      openCreateModal(preselectedOrderCustomerId || undefined);
      setOpenNewOrderModal(false);
      setPreselectedOrderCustomerId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNewOrderModal]);

  const openEditModal = (o: Order) => {
    setEditingOrder(o);
    setCustomerId(o.customerId);
    setOrderDate(o.orderDate);
    setDeliveryDate(o.deliveryDate);
    setItems(o.items.map((it) => ({ ...it })));
    setOrderDiscount(String(o.discount || 0));
    setAdvancePayment(String(o.paidAmount));
    setPaymentMethod(o.paymentMethod);
    setStatus(o.status);
    setSpecialInstructions(o.specialInstructions || '');
    setFormOpen(true);
  };

  const updateItem = (idx: number, patch: Partial<OrderItem>) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it;
        const next = { ...it, ...patch };
        next.lineTotal = Math.max(0, next.quantity * next.sewingCharge + next.additionalCharge - next.discount);
        return next;
      })
    );
  };

  const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
  const discNum = Math.max(0, Number(orderDiscount) || 0);
  const computedTotal = Math.max(0, subtotal - discNum);
  const advNum = editingOrder ? editingOrder.paidAmount : Math.max(0, Number(advancePayment) || 0);
  const computedDue = Math.max(0, computedTotal - advNum);

  const handlePhotoUpload = async (idx: number, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateItem(idx, { designPhoto: dataUrl });
    } catch {
      toast(lang === 'bn' ? 'ছবি আপলোড করা যায়নি' : 'Failed to load photo', 'error');
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) {
      toast(lang === 'bn' ? 'একজন কাস্টমার নির্বাচন করুন' : 'Please select a customer first', 'error');
      return;
    }
    if (items.length === 0) {
      toast(lang === 'bn' ? 'অন্তত একটি পোশাক যোগ করুন' : 'Add at least one garment item', 'error');
      return;
    }

    const saved = await saveOrder({
      id: editingOrder?.id,
      customerId: cust.id,
      customerName: cust.name,
      customerMobile: cust.mobile,
      customerAddress: cust.address,
      orderDate,
      deliveryDate,
      items,
      totalAmount: computedTotal,
      discount: discNum,
      paidAmount: advNum,
      dueAmount: computedDue,
      initialAdvance: editingOrder ? undefined : advNum,
      paymentMethod,
      status,
      specialInstructions: specialInstructions.trim(),
    });
    setFormOpen(false);
    toast(
      editingOrder
        ? lang === 'bn' ? `অর্ডার ${saved.id} আপডেট হয়েছে` : `Order ${saved.id} updated`
        : lang === 'bn' ? `নতুন অর্ডার ${saved.id} তৈরি হয়েছে` : `Order ${saved.id} created`
    );
  };

  const handleReceivePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentOrder) return;
    const amt = Number(payAmount) || 0;
    if (amt <= 0) return;
    await recordOrderPayment(paymentOrder.id, amt, payMethod, 'Due Collection', payDate, payNote);
    setPaymentOrder(null);
    toast(lang === 'bn' ? 'পেমেন্ট গ্রহণ সম্পন্ন হয়েছে' : 'Payment recorded');
  };

  const handleConfirmDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverOrder) return;
    const amt = Number(payAmount) || 0;
    if (amt > 0) {
      await recordOrderPayment(deliverOrder.id, amt, payMethod, 'Delivery Payment', payDate, payNote || 'ডেলিভারি পেমেন্ট');
    }
    await updateOrderStatus(deliverOrder.id, 'Delivered', 'ডেলিভারি সম্পন্ন', payDate);
    setDeliverOrder(null);
    toast(lang === 'bn' ? 'অর্ডার ডেলিভারি সম্পন্ন হয়েছে!' : 'Order marked as Delivered!');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerMobile.toLowerCase().includes(q) ||
        o.items.some((i) => i.garmentNameEn.toLowerCase().includes(q) || i.garmentNameBn.toLowerCase().includes(q))
      );
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'অর্ডার ব্যবস্থাপনা' : 'Order Management'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? `মোট ${orders.length}টি অর্ডার · অটো অর্ডার আইডি KEYA-000001` : `${orders.length} orders · Auto IDs KEYA-000001`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openCreateModal()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#E5B732]" />
          <span>{lang === 'bn' ? 'নতুন অর্ডার' : 'New Order'}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'অর্ডার আইডি, কাস্টমার, মোবাইল বা পোশাক...' : 'Order ID, customer, mobile, or garment...'}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D213D] focus:ring-2 focus:ring-[#D4A017] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D213D]"
        >
          <option value="all">{lang === 'bn' ? 'সব স্ট্যাটাস' : 'All Statuses'}</option>
          {ORDER_STATUS_LIST.map((s) => (
            <option key={s} value={s}>
              {lang === 'bn' ? STATUS_LABELS[s].bn : STATUS_LABELS[s].en}
            </option>
          ))}
        </select>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 py-14 text-center">
          <p className="text-sm text-slate-500 mb-3">{lang === 'bn' ? 'কোনো অর্ডার পাওয়া যায়নি।' : 'No orders found.'}</p>
          <button type="button" onClick={() => openCreateModal()} className="px-4 py-2 rounded-lg bg-[#D4A017] text-[#0B1F3A] text-xs font-bold cursor-pointer">
            {lang === 'bn' ? 'প্রথম অর্ডার তৈরি করুন' : 'Create First Order'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-[#B8870B] dark:text-[#E5B732]">{o.id}</span>
                    <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">{o.customerName}</h3>
                    <span className="text-xs font-mono text-slate-500">{o.customerMobile}</span>
                    <StatusLabel status={o.status} lang={lang} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {o.items.map((i) => `${lang === 'bn' ? i.garmentNameBn : i.garmentNameEn} × ${i.quantity}`).join(' · ')}
                    {' · '}
                    <span className="font-mono">{lang === 'bn' ? 'ডেলিভারি:' : 'Delivery:'} {formatDateDisplay(o.deliveryDate)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-right font-mono tabular-nums">
                  <div>
                    <p className="text-[10px] text-slate-400">{lang === 'bn' ? 'মোট' : 'Total'}</p>
                    <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">{formatCurrency(o.totalAmount, sym)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">{lang === 'bn' ? 'জমা' : 'Paid'}</p>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(o.paidAmount, sym)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">{lang === 'bn' ? 'বাকি' : 'Due'}</p>
                    <p className={`text-sm font-bold ${o.dueAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
                      {formatCurrency(o.dueAmount, sym)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-slate-100 dark:border-slate-800">
                <select
                  value={o.status}
                  onChange={async (e) => {
                    const nextStatus = e.target.value as OrderStatus;
                    await updateOrderStatus(o.id, nextStatus);
                    toast(lang === 'bn' ? `স্ট্যাটাস আপডেট: ${STATUS_LABELS[nextStatus].bn}` : `Status updated: ${nextStatus}`);
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#09192F]"
                >
                  {ORDER_STATUS_LIST.map((s) => (
                    <option key={s} value={s}>{lang === 'bn' ? STATUS_LABELS[s].bn : STATUS_LABELS[s].en}</option>
                  ))}
                </select>
                <button type="button" onClick={() => setViewOrder(o)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <Eye className="w-3.5 h-3.5" /> {lang === 'bn' ? 'বিস্তারিত' : 'View'}
                </button>
                <button type="button" onClick={() => openEditModal(o)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <Edit2 className="w-3.5 h-3.5" /> {lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                </button>
                <button type="button" onClick={() => openCashMemo(o)} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <Printer className="w-3.5 h-3.5" /> {lang === 'bn' ? 'মেমো' : 'Memo'}
                </button>
                <button
                  type="button"
                  onClick={() => openSMSModal({ customerId: o.customerId, customerName: o.customerName, mobile: o.customerMobile, order: o, templateId: o.status === 'Ready for Delivery' ? 'dress_ready' : 'order_confirmation' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-[#D4A017]/15 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#0B1F3A] dark:text-[#E5B732]" /> SMS
                </button>
                <button
                  type="button"
                  onClick={() => openSMSModal({ customerId: o.customerId, customerName: o.customerName, mobile: o.customerMobile, order: o, templateId: o.status === 'Ready for Delivery' ? 'dress_ready' : 'order_confirmation', initialChannel: 'whatsapp' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> WA
                </button>
                {o.dueAmount > 0 && o.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentOrder(o);
                      setPayAmount(String(o.dueAmount));
                      setPayMethod(o.paymentMethod);
                      setPayDate(todayISO());
                      setPayNote('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#D4A017]/20 text-[#0B1F3A] dark:text-[#E5B732] hover:bg-[#D4A017]/30 cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5" /> {lang === 'bn' ? 'পেমেন্ট' : 'Pay'}
                  </button>
                )}
                {o.status !== 'Delivered' && o.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      setDeliverOrder(o);
                      setPayAmount(String(o.dueAmount));
                      setPayMethod(o.paymentMethod);
                      setPayDate(todayISO());
                      setPayNote('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" /> {lang === 'bn' ? 'ডেলিভারি' : 'Deliver'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(o)}
                  className="ml-auto p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New / Edit Order Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingOrder ? `${lang === 'bn' ? 'অর্ডার সম্পাদনা' : 'Edit Order'} (${editingOrder.id})` : (lang === 'bn' ? 'নতুন অর্ডার এন্ট্রি' : 'New Order Entry')}
        subtitle={lang === 'bn' ? 'একাধিক পোশাক, মাপ প্রোফাইল ও ডিজাইন ছবি যুক্ত করুন' : 'Supports multiple garments, measurements, and design photos'}
        size="2xl"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer">
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" form="order-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer">
              {lang === 'bn' ? 'অর্ডার সংরক্ষণ করুন' : 'Save Order'}
            </button>
          </>
        }
      >
        <form id="order-form" onSubmit={handleSaveOrder} className="space-y-4">
          {customers.length === 0 && (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-xs text-amber-800 dark:text-amber-300">
              {lang === 'bn'
                ? 'প্রথমে "কাস্টমার" পেজ থেকে একজন কাস্টমার নিবন্ধন করুন।'
                : 'Please add a customer in the Customers page first.'}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'কাস্টমার *' : 'Customer *'}</label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="">{lang === 'bn' ? '-- কাস্টমার নির্বাচন --' : '-- Select Customer --'}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} — {c.mobile}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'অর্ডারের তারিখ' : 'Order Date'}</label>
              <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'ডেলিভারির তারিখ *' : 'Delivery Date *'}</label>
              <input type="date" required value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </div>

          {/* Multi-garment items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                {lang === 'bn' ? 'পোশাকের তালিকা' : 'Garment Items'} ({items.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  const g = garmentCategories[0];
                  if (g) setItems((prev) => [...prev, createEmptyItem(g.id, g.nameEn, g.nameBn, g.defaultRate)]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#D4A017]/20 text-[#0B1F3A] dark:text-[#E5B732] hover:bg-[#D4A017]/30 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> {lang === 'bn' ? 'আরও পোশাক যোগ করুন' : 'Add Garment'}
              </button>
            </div>

            {items.map((item, idx) => {
              const custMeas = measurements.filter((m) => m.customerId === customerId);
              return (
                <div key={item.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-medium mb-1">{lang === 'bn' ? 'পোশাক' : 'Garment'}</label>
                      <select
                        value={item.garmentId}
                        onChange={(e) => {
                          const g = garmentCategories.find((x) => x.id === e.target.value);
                          if (g) updateItem(idx, { garmentId: g.id, garmentNameEn: g.nameEn, garmentNameBn: g.nameBn, sewingCharge: g.defaultRate });
                        }}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]"
                      >
                        {garmentCategories.map((g) => (
                          <option key={g.id} value={g.id}>{lang === 'bn' ? `${g.nameBn} (${g.nameEn})` : g.nameEn}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">{lang === 'bn' ? 'সংখ্যা' : 'Qty'}</label>
                      <input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })} className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">{lang === 'bn' ? 'মজুরি' : 'Sewing'}</label>
                      <input type="number" min="0" value={item.sewingCharge} onChange={(e) => updateItem(idx, { sewingCharge: Math.max(0, Number(e.target.value) || 0) })} className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">{lang === 'bn' ? 'অতিরিক্ত' : 'Extra'}</label>
                      <input type="number" min="0" value={item.additionalCharge} onChange={(e) => updateItem(idx, { additionalCharge: Math.max(0, Number(e.target.value) || 0) })} className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium mb-1">{lang === 'bn' ? 'ছাড়' : 'Discount'}</label>
                      <input type="number" min="0" value={item.discount} onChange={(e) => updateItem(idx, { discount: Math.max(0, Number(e.target.value) || 0) })} className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                    <select
                      value={item.measurementProfileId || ''}
                      onChange={(e) => {
                        const mp = measurements.find((m) => m.id === e.target.value);
                        updateItem(idx, {
                          measurementProfileId: mp?.id,
                          measurementSnapshot: mp?.values,
                          measurementUnit: mp?.unit,
                          measurementBasis: mp?.basis,
                        });
                      }}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]"
                    >
                      <option value="">{lang === 'bn' ? '-- মাপ প্রোফাইল লিংক করুন --' : '-- Link Measurement --'}</option>
                      {custMeas.map((m) => (
                        <option key={m.id} value={m.id}>{m.profileName} ({m.garmentNameBn})</option>
                      ))}
                    </select>
                    <select
                      value={item.assignedEmployeeId || ''}
                      onChange={(e) => {
                        const emp = employees.find((x) => x.id === e.target.value);
                        updateItem(idx, { assignedEmployeeId: emp?.id, assignedEmployeeName: emp?.name });
                      }}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]"
                    >
                      <option value="">{lang === 'bn' ? '-- কারিগর নির্ধারণ --' : '-- Assign Tailor --'}</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-dashed border-slate-400 cursor-pointer hover:bg-white dark:hover:bg-slate-800">
                        <Camera className="w-3.5 h-3.5" />
                        <span>{item.designPhoto ? (lang === 'bn' ? 'ছবি যুক্ত' : 'Photo OK') : (lang === 'bn' ? 'ডিজাইন ছবি' : 'Photo')}</span>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])} />
                      </label>
                      <span className="text-xs font-mono font-bold text-[#0B1F3A] dark:text-[#E5B732]">
                        {formatCurrency(item.lineTotal, sym)}
                      </span>
                      {items.length > 1 && (
                        <button type="button" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="text-rose-500 p-1 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Calculation Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 rounded-xl bg-[#0B1F3A] text-white">
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">{lang === 'bn' ? 'অতিরিক্ত ছাড়' : 'Order Discount'}</label>
              <input type="number" min="0" value={orderDiscount} onChange={(e) => setOrderDiscount(e.target.value)} className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg bg-[#071426] border border-slate-600 text-white" />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">{lang === 'bn' ? 'অগ্রিম পেমেন্ট' : 'Advance Paid'}</label>
              <input
                type="number"
                min="0"
                disabled={!!editingOrder}
                value={editingOrder ? editingOrder.paidAmount : advancePayment}
                onChange={(e) => setAdvancePayment(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm font-mono rounded-lg bg-[#071426] border border-slate-600 text-white disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">{lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full px-2.5 py-1.5 text-sm rounded-lg bg-[#071426] border border-slate-600 text-white">
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">{lang === 'bn' ? 'সর্বমোট বিল' : 'Total Amount'}</label>
              <p className="text-lg font-mono font-bold text-[#E5B732] pt-0.5">{formatCurrency(computedTotal, sym)}</p>
            </div>
            <div>
              <label className="block text-[11px] text-slate-300 mb-1">{lang === 'bn' ? 'বাকি (Due)' : 'Due Amount'}</label>
              <p className="text-lg font-mono font-bold text-rose-300 pt-0.5">{formatCurrency(computedDue, sym)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'অর্ডার স্ট্যাটাস' : 'Order Status'}</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                {ORDER_STATUS_LIST.map((s) => <option key={s} value={s}>{lang === 'bn' ? STATUS_LABELS[s].bn : STATUS_LABELS[s].en}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'বিশেষ নির্দেশনা' : 'Special Instructions'}</label>
              <input value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </div>
        </form>
      </Modal>

      {/* View Order Modal */}
      {viewOrder && (
        <Modal
          open={!!viewOrder}
          onClose={() => setViewOrder(null)}
          title={`${viewOrder.id} — ${viewOrder.customerName}`}
          subtitle={`${viewOrder.customerMobile} · ${formatDateDisplay(viewOrder.orderDate)} → ${formatDateDisplay(viewOrder.deliveryDate)}`}
          size="lg"
          footer={
            <>
              <button onClick={() => openCashMemo(viewOrder)} className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer">
                {lang === 'bn' ? 'ক্যাশ মেমো' : 'Cash Memo'}
              </button>
              <button onClick={() => openSMSModal({ customerId: viewOrder.customerId, customerName: viewOrder.customerName, mobile: viewOrder.customerMobile, order: viewOrder })} className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">
                {lang === 'bn' ? 'SMS পাঠান' : 'Send SMS'}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusLabel status={viewOrder.status} lang={lang} />
              <span className="text-xs font-mono text-slate-500">{viewOrder.paymentMethod}</span>
            </div>
            <div className="space-y-2">
              {viewOrder.items.map((it) => (
                <div key={it.id} className="p-3 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {it.designPhoto && (
                      <img src={it.designPhoto} alt={it.garmentNameEn} className="w-12 h-12 rounded-lg object-cover border border-slate-300" />
                    )}
                    <div>
                      <p className="text-sm font-bold">{lang === 'bn' ? it.garmentNameBn : it.garmentNameEn} × {it.quantity}</p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(it.sewingCharge, sym)} + {formatCurrency(it.additionalCharge, sym)}
                        {it.assignedEmployeeName ? ` · ${it.assignedEmployeeName}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-bold">{formatCurrency(it.lineTotal, sym)}</span>
                </div>
              ))}
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-600 dark:text-slate-300">{lang === 'bn' ? 'স্ট্যাটাস ইতিহাস' : 'Status History'}</p>
              {viewOrder.statusHistory.map((h, i) => (
                <p key={i} className="text-slate-500 font-mono">• {formatDateDisplay(h.date)} — {h.status}</p>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Receive Payment Modal */}
      {paymentOrder && (
        <Modal
          open={!!paymentOrder}
          onClose={() => setPaymentOrder(null)}
          title={lang === 'bn' ? 'বকেয়া পেমেন্ট গ্রহণ' : 'Receive Payment'}
          subtitle={`${paymentOrder.id} · ${paymentOrder.customerName} · Due: ${formatCurrency(paymentOrder.dueAmount, sym)}`}
          size="sm"
          footer={
            <button type="submit" form="pay-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">
              {lang === 'bn' ? 'পেমেন্ট সেভ করুন' : 'Record Payment'}
            </button>
          }
        >
          <form id="pay-form" onSubmit={handleReceivePayment} className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'পরিমাণ' : 'Amount'}</label>
              <input type="number" min="1" max={paymentOrder.dueAmount} required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'মাধ্যম' : 'Method'}</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'তারিখ' : 'Date'}</label>
                <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'নোট' : 'Note'}</label>
              <input value={payNote} onChange={(e) => setPayNote(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </form>
        </Modal>
      )}

      {/* Deliver Order Modal */}
      {deliverOrder && (
        <Modal
          open={!!deliverOrder}
          onClose={() => setDeliverOrder(null)}
          title={lang === 'bn' ? 'ডেলিভারি নিশ্চিত করুন' : 'Confirm Order Delivery'}
          subtitle={`${deliverOrder.id} · ${deliverOrder.customerName}`}
          size="sm"
          footer={
            <button type="submit" form="deliver-form" className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer">
              <CheckCircle2 className="w-4 h-4" /> {lang === 'bn' ? 'ডেলিভারি সম্পন্ন' : 'Confirm Delivery'}
            </button>
          }
        >
          <form id="deliver-form" onSubmit={handleConfirmDelivery} className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700 text-xs space-y-1 font-mono">
              <div className="flex justify-between"><span>{lang === 'bn' ? 'মোট বিল:' : 'Total:'}</span><strong>{formatCurrency(deliverOrder.totalAmount, sym)}</strong></div>
              <div className="flex justify-between text-emerald-600"><span>{lang === 'bn' ? 'পূর্বে জমা:' : 'Previously Paid:'}</span><strong>{formatCurrency(deliverOrder.paidAmount, sym)}</strong></div>
              <div className="flex justify-between text-rose-600 border-t border-slate-200 dark:border-slate-700 pt-1"><span>{lang === 'bn' ? 'বাকি:' : 'Remaining Due:'}</span><strong>{formatCurrency(deliverOrder.dueAmount, sym)}</strong></div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'এখন গ্রহণকৃত টাকা' : 'Payment Received Now'}</label>
              <input type="number" min="0" max={deliverOrder.dueAmount} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'অর্ডার মুছে ফেলবেন?' : 'Delete Order?'}
        message={`${deleteTarget?.id} (${deleteTarget?.customerName})`}
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeOrder(deleteTarget.id);
            toast(lang === 'bn' ? 'অর্ডার মুছে ফেলা হয়েছে' : 'Order deleted', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
