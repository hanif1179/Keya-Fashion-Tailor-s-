import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Database,
  FileText,
  MapPin,
  MessageSquare,
  Plus,
  Receipt,
  Ruler,
  Scissors,
  Settings,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../components/AppContext';
import { StatusLabel } from '../components/StatusBadge';
import { formatCurrency, formatDateDisplay, todayISO } from '../utils/formatters';
import { loadOptionalDemoData } from '../data/demoData';

export const DashboardPage: React.FC = () => {
  const {
    settings,
    lang,
    stats,
    orders,
    customers,
    setPage,
    setOpenNewOrderModal,
    setOpenNewCustomerModal,
    openSMSModal,
    openCashMemo,
    refreshAll,
    toast,
  } = useApp();

  const [loadingDemo, setLoadingDemo] = useState(false);
  const sym = settings.currencySymbol;
  const today = todayISO();

  const kpiCards = [
    { label: lang === 'bn' ? 'মোট কাস্টমার' : 'Total Customers', value: stats.totalCustomers, icon: Users, onClick: () => setPage('customers'), accent: 'text-[#0B1F3A] dark:text-[#E5B732]' },
    { label: lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, onClick: () => setPage('orders'), accent: 'text-[#0B1F3A] dark:text-[#E5B732]' },
    { label: lang === 'bn' ? 'নতুন অর্ডার' : 'New Orders', value: stats.newOrders, icon: Plus, onClick: () => setPage('orders'), accent: 'text-sky-600 dark:text-sky-400' },
    { label: lang === 'bn' ? 'কাটিং বাকি' : 'Cutting Pending', value: stats.cuttingPending, icon: Scissors, onClick: () => setPage('orders'), accent: 'text-amber-600 dark:text-amber-400' },
    { label: lang === 'bn' ? 'সেলাই বাকি' : 'Sewing Pending', value: stats.sewingPending, icon: Clock, onClick: () => setPage('orders'), accent: 'text-orange-600 dark:text-orange-400' },
    { label: lang === 'bn' ? 'ডেলিভারির জন্য প্রস্তুত' : 'Ready for Delivery', value: stats.readyForDelivery, icon: CheckCircle2, onClick: () => setPage('delivery'), accent: 'text-emerald-600 dark:text-emerald-400' },
    { label: lang === 'bn' ? 'ডেলিভারি সম্পন্ন' : 'Delivered Orders', value: stats.deliveredOrders, icon: Truck, onClick: () => setPage('delivery'), accent: 'text-slate-600 dark:text-slate-300' },
    { label: lang === 'bn' ? 'আজকের ডেলিভারি' : "Today's Delivery", value: stats.todaysDelivery, icon: CalendarCheck2, onClick: () => setPage('delivery'), accent: 'text-indigo-600 dark:text-indigo-400' },
    { label: lang === 'bn' ? 'আগামীকালের ডেলিভারি' : "Tomorrow's Delivery", value: stats.tomorrowsDelivery, icon: CalendarClock, onClick: () => setPage('delivery'), accent: 'text-teal-600 dark:text-teal-400' },
    { label: lang === 'bn' ? 'মেয়াদোত্তীর্ণ অর্ডার' : 'Overdue Orders', value: stats.overdueOrders, icon: AlertTriangle, onClick: () => setPage('delivery'), accent: stats.overdueOrders > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500' },
  ];

  const financeCards = [
    { label: lang === 'bn' ? 'আজকের আয়' : "Today's Income", value: formatCurrency(stats.todaysIncome, sym), icon: TrendingUp, color: 'text-emerald-700 dark:text-emerald-400' },
    { label: lang === 'bn' ? 'মাসিক আয়' : 'Monthly Income', value: formatCurrency(stats.monthlyIncome, sym), icon: Wallet, color: 'text-[#0B1F3A] dark:text-[#E5B732]' },
    { label: lang === 'bn' ? 'মোট খরচ' : 'Total Expenses', value: formatCurrency(stats.totalExpenses, sym), icon: TrendingDown, color: 'text-rose-600 dark:text-rose-400' },
    { label: lang === 'bn' ? 'মোট বকেয়া' : 'Outstanding Balance', value: formatCurrency(stats.totalOutstanding, sym), icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400' },
    { label: lang === 'bn' ? 'মোট লাভ' : 'Total Profit', value: formatCurrency(stats.totalProfit, sym), icon: BarChart3, color: stats.totalProfit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400' },
  ];

  const quickActions = [
    { label: lang === 'bn' ? 'নতুন অর্ডার' : 'New Order', icon: Plus, primary: true, action: () => { setPage('orders'); setOpenNewOrderModal(true); } },
    { label: lang === 'bn' ? 'কাস্টমার যোগ' : 'Add Customer', icon: UserPlus, action: () => { setPage('customers'); setOpenNewCustomerModal(true); } },
    { label: lang === 'bn' ? 'মাপ' : 'Measurement', icon: Ruler, action: () => setPage('measurements') },
    { label: lang === 'bn' ? 'প্যাটার্ন' : 'Pattern Generator', icon: Compass, action: () => setPage('patterns') },
    { label: lang === 'bn' ? 'SMS পাঠান' : 'Send SMS', icon: MessageSquare, action: () => setPage('sms') },
    { label: lang === 'bn' ? 'ডেলিভারি' : 'Delivery', icon: Truck, action: () => setPage('delivery') },
    { label: lang === 'bn' ? 'ক্যাশ মেমো' : 'Cash Memo', icon: Receipt, action: () => { if (orders[0]) openCashMemo(orders[0]); else setPage('orders'); } },
    { label: lang === 'bn' ? 'আয়' : 'Income', icon: TrendingUp, action: () => setPage('accounting') },
    { label: lang === 'bn' ? 'খরচ' : 'Expense', icon: TrendingDown, action: () => setPage('accounting') },
    { label: lang === 'bn' ? 'রিপোর্ট' : 'Reports', icon: FileText, action: () => setPage('reports') },
    { label: lang === 'bn' ? 'সেটিংস' : 'Settings', icon: Settings, action: () => setPage('settings') },
  ];

  const chartData = useMemo(() => [
    { name: lang === 'bn' ? 'নতুন' : 'New', count: stats.newOrders, color: '#0284c7' },
    { name: lang === 'bn' ? 'কাটিং' : 'Cutting', count: stats.cuttingPending, color: '#d97706' },
    { name: lang === 'bn' ? 'সেলাই' : 'Sewing', count: stats.sewingPending, color: '#ea580c' },
    { name: lang === 'bn' ? 'প্রস্তুত' : 'Ready', count: stats.readyForDelivery, color: '#16a34a' },
    { name: lang === 'bn' ? 'ডেলিভারি' : 'Delivered', count: stats.deliveredOrders, color: '#475569' },
  ], [stats, lang]);

  const urgentDeliveries = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled' && o.status !== 'Delivered' && o.deliveryDate <= today)
        .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate))
        .slice(0, 6),
    [orders, today]
  );

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    try {
      await loadOptionalDemoData();
      await refreshAll();
      toast(lang === 'bn' ? 'ডেমো ডাটা যুক্ত হয়েছে (সেটিংস থেকে মুছে ফেলতে পারবেন)' : 'Demo data loaded (removable anytime in Settings)');
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Shop Identity Banner */}
      <section className="rounded-2xl bg-[#0B1F3A] text-white p-5 sm:p-6 border border-[#193B68] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={settings.shopLogo}
              alt={settings.shopName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-[#D4A017] object-cover shrink-0 bg-[#071426]"
            />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
                {settings.shopName}
              </h1>
              <p className="text-sm text-[#E5B732] font-medium truncate">
                {settings.shopNameBn}
              </p>
              <p className="text-xs text-slate-300 mt-1 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D4A017] shrink-0 mt-0.5" />
                <span>{settings.shopAddress}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => {
                setPage('orders');
                setOpenNewOrderModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4A017] text-[#0B1F3A] font-bold text-sm hover:bg-[#E5B732] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'bn' ? 'নতুন অর্ডার নিন' : 'New Order'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPage('patterns')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#163660] text-white font-medium text-sm hover:bg-[#1E477D] border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#E5B732]" />
              <span>{lang === 'bn' ? 'প্যাটার্ন' : 'Patterns'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Optional Demo Data prompt strictly when DB is completely empty */}
      {customers.length === 0 && orders.length === 0 && (
        <section className="rounded-xl bg-[#FBF3D5] dark:bg-[#1A2A1A]/30 border border-[#D4A017]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#B8870B] dark:text-[#E5B732] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                {lang === 'bn' ? 'আপনার ডাটাবেজ এখন সম্পূর্ণ খালি' : 'Your local database is currently empty'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                {lang === 'bn'
                  ? 'সরাসরি আসল কাস্টমার ও অর্ডার যোগ করতে পারেন, অথবা অ্যাপ পরীক্ষা করার জন্য ঐচ্ছিক ডেমো ডাটা লোড করতে পারেন (যেকোনো সময় মুছে ফেলা যাবে)।'
                  : 'Add your real customers and orders directly, or load optional sample data to test every feature (removable anytime in Settings).'}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={loadingDemo}
            onClick={handleLoadDemo}
            className="px-4 py-2 rounded-lg bg-[#0B1F3A] text-[#E5B732] text-xs font-semibold hover:bg-[#193B68] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loadingDemo
              ? lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'
              : lang === 'bn' ? 'ডেমো ডাটা লোড করুন' : 'Load Demo Data'}
          </button>
        </section>
      )}

      {/* Quick Actions Grid */}
      <section>
        <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white mb-3">
          {lang === 'bn' ? 'দ্রুত কাজ (Quick Actions)' : 'Quick Actions'}
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-11 gap-2.5">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={qa.action}
                className={`flex flex-col items-center justify-center gap-1.5 min-h-[72px] p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                  qa.primary
                    ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] hover:bg-[#193B68]'
                    : 'bg-white dark:bg-[#0D213D] text-[#0B1F3A] dark:text-slate-100 border-slate-200 dark:border-slate-700/80 hover:border-[#D4A017]'
                }`}
              >
                <Icon className={`w-5 h-5 ${qa.primary ? 'text-[#E5B732]' : 'text-[#B8870B] dark:text-[#E5B732]'}`} />
                <span className="text-[11px] font-semibold leading-tight line-clamp-2">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Finance Summary Strip (5 cards) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {financeCards.map((fc) => {
          const Icon = fc.icon;
          return (
            <button
              key={fc.label}
              type="button"
              onClick={() => setPage('accounting')}
              className="text-left p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 hover:border-[#D4A017] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{fc.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${fc.color}`} />
              </div>
              <p className={`text-lg sm:text-xl font-bold font-mono tabular-nums truncate ${fc.color}`}>
                {fc.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Order & Customer KPI Cards (10 cards) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={c.onClick}
              className="text-left p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 hover:border-[#D4A017] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{c.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${c.accent}`} />
              </div>
              <p className={`text-2xl font-bold font-mono tabular-nums ${c.accent}`}>{c.value}</p>
            </button>
          );
        })}
      </section>

      {/* Bottom Split: Chart + Urgent Delivery / Recent Orders */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Order Workflow Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {lang === 'bn' ? 'অর্ডার অগ্রগতি চিত্র' : 'Order Pipeline Overview'}
            </h3>
            <button
              type="button"
              onClick={() => setPage('reports')}
              className="text-xs font-medium text-[#B8870B] dark:text-[#E5B732] inline-flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              <span>{lang === 'bn' ? 'রিপোর্ট' : 'Reports'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-56 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(212,160,23,0.08)' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Urgent Deliveries / Recent Orders */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {urgentDeliveries.length > 0
                ? lang === 'bn' ? 'আজকের ও মেয়াদোত্তীর্ণ ডেলিভারি' : "Today's & Overdue Deliveries"
                : lang === 'bn' ? 'সাম্প্রতিক অর্ডার' : 'Recent Orders'}
            </h3>
            <button
              type="button"
              onClick={() => setPage('orders')}
              className="text-xs font-medium text-[#B8870B] dark:text-[#E5B732] hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সব দেখুন' : 'View All'}
            </button>
          </div>

          {(urgentDeliveries.length > 0 ? urgentDeliveries : orders.slice(0, 6)).length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              {lang === 'bn' ? 'এখনো কোনো অর্ডার নেই।' : 'No orders recorded yet.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {(urgentDeliveries.length > 0 ? urgentDeliveries : orders.slice(0, 6)).map((o) => {
                const isOverdue = o.status !== 'Delivered' && o.deliveryDate < today;
                return (
                  <div key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#0B1F3A] dark:text-[#E5B732]">{o.id}</span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">{o.customerName}</span>
                        <StatusLabel status={o.status} lang={lang} />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {o.items.map((i) => `${lang === 'bn' ? i.garmentNameBn : i.garmentNameEn} (${i.quantity})`).join(', ')}
                        {' · '}
                        <span className={isOverdue ? 'text-rose-600 font-semibold font-mono' : 'font-mono'}>
                          {formatDateDisplay(o.deliveryDate)}
                        </span>
                        {' · '}
                        <span className="font-mono tabular-nums">
                          {lang === 'bn' ? 'বাকি:' : 'Due:'} {formatCurrency(o.dueAmount, sym)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openSMSModal({
                            customerId: o.customerId,
                            customerName: o.customerName,
                            mobile: o.customerMobile,
                            order: o,
                            templateId: o.status === 'Ready for Delivery' ? 'dress_ready' : 'delivery_reminder',
                          })
                        }
                        className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-[#D4A017]/15 cursor-pointer"
                      >
                        SMS
                      </button>
                      <button
                        type="button"
                        onClick={() => openCashMemo(o)}
                        className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer"
                      >
                        {lang === 'bn' ? 'মেমো' : 'Memo'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
