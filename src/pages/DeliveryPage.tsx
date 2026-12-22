import React, { useMemo, useState } from 'react';
import { CheckCircle2, MessageCircle, MessageSquare, Printer, Truck } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { StatusLabel } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { Order, PaymentMethod } from '../types';
import { PAYMENT_METHODS } from '../data/translations';
import { formatCurrency, formatDateDisplay, todayISO, tomorrowISO } from '../utils/formatters';

type DeliveryTab = 'today' | 'tomorrow' | 'upcoming' | 'overdue' | 'ready' | 'delivered';

export const DeliveryPage: React.FC = () => {
  const {
    orders,
    settings,
    lang,
    updateOrderStatus,
    recordOrderPayment,
    openSMSModal,
    openCashMemo,
    toast,
  } = useApp();

  const [tab, setTab] = useState<DeliveryTab>('today');
  const [deliverTarget, setDeliverTarget] = useState<Order | null>(null);
  const [payAmount, setPayAmount] = useState('0');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Cash');
  const [deliverDate, setDeliverDate] = useState(todayISO());

  const today = todayISO();
  const tomorrow = tomorrowISO();
  const sym = settings.currencySymbol;

  const buckets = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Delivered');
    return {
      today: active.filter((o) => o.deliveryDate === today),
      tomorrow: active.filter((o) => o.deliveryDate === tomorrow),
      upcoming: active.filter((o) => o.deliveryDate > tomorrow),
      overdue: active.filter((o) => o.deliveryDate < today),
      ready: orders.filter((o) => o.status === 'Ready for Delivery'),
      delivered: orders.filter((o) => o.status === 'Delivered'),
    };
  }, [orders, today, tomorrow]);

  const tabs: Array<{ key: DeliveryTab; bn: string; en: string; count: number }> = [
    { key: 'today', bn: 'আজকের ডেলিভারি', en: 'Today', count: buckets.today.length },
    { key: 'tomorrow', bn: 'আগামীকাল', en: 'Tomorrow', count: buckets.tomorrow.length },
    { key: 'upcoming', bn: 'আসন্ন', en: 'Upcoming', count: buckets.upcoming.length },
    { key: 'overdue', bn: 'মেয়াদোত্তীর্ণ', en: 'Overdue', count: buckets.overdue.length },
    { key: 'ready', bn: 'প্রস্তুত', en: 'Ready', count: buckets.ready.length },
    { key: 'delivered', bn: 'সম্পন্ন', en: 'Delivered', count: buckets.delivered.length },
  ];

  const list = buckets[tab];

  const handleConfirmDeliver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverTarget) return;
    const amt = Number(payAmount) || 0;
    if (amt > 0) {
      await recordOrderPayment(deliverTarget.id, amt, payMethod, 'Delivery Payment', deliverDate, 'ডেলিভারি পেমেন্ট');
    }
    await updateOrderStatus(deliverTarget.id, 'Delivered', 'ডেলিভারি সম্পন্ন', deliverDate);
    setDeliverTarget(null);
    toast(lang === 'bn' ? 'অর্ডার ডেলিভারি সম্পন্ন হয়েছে!' : 'Order delivered successfully!');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'bn' ? 'ডেলিভারি ব্যবস্থাপনা' : 'Delivery Management'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'আজকের, আগামীকালের, আসন্ন, মেয়াদোত্তীর্ণ এবং প্রস্তুত অর্ডারগুলো পরিচালনা করুন'
            : 'Manage today, tomorrow, upcoming, overdue, ready, and delivered orders'}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === t.key
                ? t.key === 'overdue'
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#0B1F3A] text-[#E5B732]'
                : 'bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <span>{lang === 'bn' ? t.bn : t.en}</span>
            <span className="font-mono text-[11px] opacity-80">({t.count})</span>
          </button>
        ))}
      </div>

      {/* Orders List */}
      {list.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 py-14 text-center text-sm text-slate-400">
          {lang === 'bn' ? 'এই তালিকায় কোনো অর্ডার নেই।' : 'No orders in this delivery queue.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {list.map((o) => (
            <div key={o.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#B8870B] dark:text-[#E5B732]">{o.id}</span>
                    <StatusLabel status={o.status} lang={lang} />
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-1 truncate">{o.customerName}</h3>
                  <p className="text-xs font-mono text-slate-500">
                    {o.customerMobile} · {formatDateDisplay(o.deliveryDate)}
                  </p>
                </div>
                <div className="text-right font-mono shrink-0">
                  <p className="text-[10px] text-slate-400">{lang === 'bn' ? 'বাকি' : 'Due'}</p>
                  <p className={`text-sm font-bold ${o.dueAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
                    {formatCurrency(o.dueAmount, sym)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                {o.items.map((i) => `${lang === 'bn' ? i.garmentNameBn : i.garmentNameEn} (${i.quantity})`).join(', ')}
              </p>

              <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    openSMSModal({
                      customerId: o.customerId,
                      customerName: o.customerName,
                      mobile: o.customerMobile,
                      order: o,
                      templateId:
                        o.status === 'Ready for Delivery'
                          ? 'dress_ready'
                          : o.status === 'Delivered'
                            ? 'delivery_completed'
                            : 'delivery_reminder',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-[#D4A017]/15 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  {o.status === 'Ready for Delivery' ? 'Ready SMS' : 'SMS'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openSMSModal({
                      customerId: o.customerId,
                      customerName: o.customerName,
                      mobile: o.customerMobile,
                      order: o,
                      templateId: o.status === 'Ready for Delivery' ? 'dress_ready' : 'delivery_reminder',
                      initialChannel: 'whatsapp',
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => openCashMemo(o)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {lang === 'bn' ? 'মেমো' : 'Memo'}
                </button>
                {o.status !== 'Delivered' && (
                  <button
                    type="button"
                    onClick={() => {
                      setDeliverTarget(o);
                      setPayAmount(String(o.dueAmount));
                      setPayMethod(o.paymentMethod);
                      setDeliverDate(todayISO());
                    }}
                    className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'ডেলিভারি দিন' : 'Deliver'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {deliverTarget && (
        <Modal
          open={!!deliverTarget}
          onClose={() => setDeliverTarget(null)}
          title={lang === 'bn' ? 'ডেলিভারি নিশ্চিত করুন' : 'Confirm Delivery'}
          subtitle={`${deliverTarget.id} · ${deliverTarget.customerName}`}
          size="sm"
          footer={
            <button type="submit" form="deliv-confirm-form" className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold rounded-lg bg-emerald-600 text-white cursor-pointer">
              <CheckCircle2 className="w-4 h-4" />
              {lang === 'bn' ? 'নিশ্চিত করুন' : 'Confirm Delivery'}
            </button>
          }
        >
          <form id="deliv-confirm-form" onSubmit={handleConfirmDeliver} className="space-y-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700 text-xs space-y-1 font-mono">
              <div className="flex justify-between"><span>{lang === 'bn' ? 'মোট টাকা:' : 'Total Amount:'}</span><strong>{formatCurrency(deliverTarget.totalAmount, sym)}</strong></div>
              <div className="flex justify-between text-emerald-600"><span>{lang === 'bn' ? 'পূর্বে পরিশোধিত:' : 'Previously Paid:'}</span><strong>{formatCurrency(deliverTarget.paidAmount, sym)}</strong></div>
              <div className="flex justify-between text-rose-600 pt-1 border-t border-slate-200 dark:border-slate-700"><span>{lang === 'bn' ? 'অবশিষ্ট বকেয়া:' : 'Remaining Due:'}</span><strong>{formatCurrency(deliverTarget.dueAmount, sym)}</strong></div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'পেমেন্ট গ্রহণ' : 'Receive Payment'}</label>
              <input type="number" min="0" max={deliverTarget.dueAmount} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <input type="date" value={deliverDate} onChange={(e) => setDeliverDate(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
