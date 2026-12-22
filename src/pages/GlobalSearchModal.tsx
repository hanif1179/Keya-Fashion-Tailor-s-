import React, { useMemo, useState } from 'react';
import { Phone, Search, ShoppingBag, Users } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../components/AppContext';
import { StatusLabel } from '../components/StatusBadge';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, customers, orders, setPage, openCashMemo, openSMSModal, settings, lang } = useApp();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const matchedCustomers = useMemo(() => {
    if (!q) return customers.slice(0, 5);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.mobile.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [customers, q]);

  const matchedOrders = useMemo(() => {
    if (!q) return orders.slice(0, 6);
    return orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerMobile.toLowerCase().includes(q) ||
          o.deliveryDate.includes(q) ||
          o.status.toLowerCase().includes(q) ||
          o.items.some(
            (i) =>
              i.garmentNameEn.toLowerCase().includes(q) ||
              i.garmentNameBn.toLowerCase().includes(q)
          )
      )
      .slice(0, 10);
  }, [orders, q]);

  return (
    <Modal
      open={searchOpen}
      onClose={() => setSearchOpen(false)}
      title={lang === 'bn' ? 'গ্লোবাল সার্চ' : 'Global Search'}
      subtitle={lang === 'bn' ? 'কাস্টমার, মোবাইল, অর্ডার আইডি, পোশাক, তারিখ বা স্ট্যাটাস লিখুন' : 'Search customer, mobile, order ID, garment, delivery date, or status'}
      size="lg"
    >
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'bn' ? 'KEYA-000001, 017..., কামিজ, Ready...' : 'KEYA-000001, 017..., Kameez, Ready...'}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
        />
      </div>

      <div className="space-y-5">
        <div>
          <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'কাস্টমার' : 'Customers'} ({matchedCustomers.length})</span>
          </h4>
          {matchedCustomers.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">{lang === 'bn' ? 'কোনো কাস্টমার পাওয়া যায়নি' : 'No matching customers'}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
              {matchedCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white dark:bg-[#09192F] hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setPage('customers');
                    }}
                    className="text-left min-w-0 cursor-pointer flex-1"
                  >
                    <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums flex items-center gap-1.5">
                      <span>{c.id}</span> · <Phone className="w-3 h-3" /> {c.mobile}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      openSMSModal({ customerId: c.id, customerName: c.name, mobile: c.mobile });
                    }}
                    className="text-xs font-medium px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 hover:bg-[#D4A017]/15 cursor-pointer shrink-0"
                  >
                    SMS
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'অর্ডার' : 'Orders'} ({matchedOrders.length})</span>
          </h4>
          {matchedOrders.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">{lang === 'bn' ? 'কোনো অর্ডার পাওয়া যায়নি' : 'No matching orders'}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
              {matchedOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-white dark:bg-[#09192F] hover:bg-slate-50 dark:hover:bg-slate-800/70"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setPage('orders');
                    }}
                    className="text-left min-w-0 cursor-pointer flex-1"
                  >
                    <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white truncate">
                      <span className="font-mono text-[#B8870B] dark:text-[#E5B732] mr-2">{o.id}</span>
                      {o.customerName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {o.items.map((i) => (lang === 'bn' ? i.garmentNameBn : i.garmentNameEn)).join(', ')} · {formatDateDisplay(o.deliveryDate)} · {formatCurrency(o.totalAmount, settings.currencySymbol)}
                    </p>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusLabel status={o.status} lang={lang} />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        openCashMemo(o);
                      }}
                      className="text-xs font-medium px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 hover:bg-[#D4A017]/15 cursor-pointer"
                    >
                      {lang === 'bn' ? 'মেমো' : 'Memo'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
