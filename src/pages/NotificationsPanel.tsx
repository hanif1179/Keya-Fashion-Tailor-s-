import React from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Clock, PackageX, Wallet } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../components/AppContext';
import { formatCurrency, formatDateDisplay, todayISO, tomorrowISO } from '../utils/formatters';

export const NotificationsPanel: React.FC = () => {
  const { notifOpen, setNotifOpen, orders, inventory, setPage, openSMSModal, settings, lang } = useApp();
  const today = todayISO();
  const tomorrow = tomorrowISO();
  const sym = settings.currencySymbol;

  const active = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Delivered');
  const todayList = active.filter((o) => o.deliveryDate === today);
  const tomorrowList = active.filter((o) => o.deliveryDate === tomorrow);
  const overdueList = active.filter((o) => o.deliveryDate < today);
  const readyList = orders.filter((o) => o.status === 'Ready for Delivery');
  const dueList = orders.filter((o) => o.status !== 'Cancelled' && o.dueAmount > 0);
  const lowStock = inventory.filter((i) => i.quantity <= i.lowStockThreshold);

  const totalAlerts = overdueList.length + todayList.length + tomorrowList.length + readyList.length + lowStock.length;

  return (
    <Modal
      open={notifOpen}
      onClose={() => setNotifOpen(false)}
      title={lang === 'bn' ? 'ইন-অ্যাপ নোটিফিকেশন ও রিমাইন্ডার' : 'In-App Notifications & Alerts'}
      subtitle={
        lang === 'bn'
          ? `মোট ${totalAlerts}টি গুরুত্বপূর্ণ আপডেট (ব্রাউজার বন্ধ থাকলে ব্যাকগ্রাউন্ড নোটিফিকেশন পাঠানো হয় না)`
          : `${totalAlerts} active items (in-app alerts only; no SMS gateway required)`
      }
      size="lg"
    >
      <div className="space-y-4">
        {/* Overdue */}
        {overdueList.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 mb-2">
              <AlertTriangle className="w-4 h-4" />
              {lang === 'bn' ? 'মেয়াদোত্তীর্ণ অর্ডার' : 'Overdue Orders'} ({overdueList.length})
            </h4>
            <div className="space-y-1.5">
              {overdueList.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{o.id} · {o.customerName}</p>
                    <p className="text-[11px] text-rose-700 dark:text-rose-300 font-mono">{formatDateDisplay(o.deliveryDate)}</p>
                  </div>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      openSMSModal({ customerId: o.customerId, customerName: o.customerName, mobile: o.customerMobile, order: o, templateId: 'delivery_reminder' });
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded bg-white dark:bg-[#0B1F3A] border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 cursor-pointer shrink-0"
                  >
                    {lang === 'bn' ? 'SMS' : 'SMS'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Today's Delivery */}
        <section>
          <h4 className="text-xs font-bold text-[#0B1F3A] dark:text-[#E5B732] flex items-center gap-1.5 mb-2">
            <Calendar className="w-4 h-4" />
            {lang === 'bn' ? 'আজকের ডেলিভারি' : "Today's Delivery"} ({todayList.length})
          </h4>
          {todayList.length === 0 ? (
            <p className="text-xs text-slate-400">{lang === 'bn' ? 'আজ কোনো পেন্ডিং ডেলিভারি নেই।' : 'No pending deliveries today.'}</p>
          ) : (
            <div className="space-y-1.5">
              {todayList.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{o.id} · {o.customerName}</p>
                    <p className="text-[11px] text-slate-500">{o.status} · {lang === 'bn' ? 'বাকি' : 'Due'}: {formatCurrency(o.dueAmount, sym)}</p>
                  </div>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      setPage('delivery');
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded bg-[#0B1F3A] text-white cursor-pointer shrink-0"
                  >
                    {lang === 'bn' ? 'দেখুন' : 'View'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tomorrow */}
        {tomorrowList.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 mb-2">
              <Clock className="w-4 h-4" />
              {lang === 'bn' ? 'আগামীকালের ডেলিভারি' : "Tomorrow's Delivery"} ({tomorrowList.length})
            </h4>
            <div className="space-y-1.5">
              {tomorrowList.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                  <p className="text-xs font-semibold truncate">{o.id} · {o.customerName}</p>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      openSMSModal({ customerId: o.customerId, customerName: o.customerName, mobile: o.customerMobile, order: o, templateId: 'delivery_reminder' });
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded border border-amber-400 text-amber-800 dark:text-amber-300 cursor-pointer shrink-0"
                  >
                    {lang === 'bn' ? 'রিমাইন্ডার' : 'Remind'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Ready Orders */}
        {readyList.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="w-4 h-4" />
              {lang === 'bn' ? 'ডেলিভারির জন্য প্রস্তুত' : 'Ready for Delivery'} ({readyList.length})
            </h4>
            <div className="space-y-1.5">
              {readyList.map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900">
                  <p className="text-xs font-semibold truncate">{o.id} · {o.customerName}</p>
                  <button
                    onClick={() => {
                      setNotifOpen(false);
                      openSMSModal({ customerId: o.customerId, customerName: o.customerName, mobile: o.customerMobile, order: o, templateId: 'dress_ready' });
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer shrink-0"
                  >
                    {lang === 'bn' ? 'Ready SMS' : 'Ready SMS'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Outstanding dues summary */}
        {dueList.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
              <Wallet className="w-4 h-4" />
              {lang === 'bn' ? 'বকেয়া পেমেন্ট' : 'Outstanding Payments'} ({dueList.length})
            </h4>
            <div className="space-y-1.5">
              {dueList.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                  <p className="text-xs truncate">{o.id} · {o.customerName}</p>
                  <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 shrink-0">
                    {formatCurrency(o.dueAmount, sym)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Low Stock */}
        {lowStock.length > 0 && (
          <section>
            <h4 className="text-xs font-bold text-orange-700 dark:text-orange-400 flex items-center gap-1.5 mb-2">
              <PackageX className="w-4 h-4" />
              {lang === 'bn' ? 'কম স্টক সতর্কতা' : 'Low Stock Alerts'} ({lowStock.length})
            </h4>
            <div className="space-y-1.5">
              {lowStock.map((i) => (
                <div key={i.id} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900">
                  <p className="text-xs font-semibold truncate">{i.name}</p>
                  <span className="text-xs font-mono text-orange-700 dark:text-orange-300 shrink-0">
                    {i.quantity} {i.unit}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
};
