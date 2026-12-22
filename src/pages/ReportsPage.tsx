import React, { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet, Printer } from 'lucide-react';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../components/AppContext';
import { formatCurrency, todayISO } from '../utils/formatters';

type ReportType = 'orders' | 'income' | 'expense' | 'profit' | 'due' | 'customers' | 'garments' | 'employees' | 'inventory';

export const ReportsPage: React.FC = () => {
  const { orders, customers, payments, expenses, employees, inventory, settings, lang, toast } = useApp();
  const sym = settings.currencySymbol;

  const [reportType, setReportType] = useState<ReportType>('orders');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  });
  const [toDate, setToDate] = useState(todayISO());

  const inRange = (d: string) => (!fromDate || d >= fromDate) && (!toDate || d <= toDate);

  const fOrders = useMemo(() => orders.filter((o) => inRange(o.orderDate)), [orders, fromDate, toDate]);
  const fPayments = useMemo(() => payments.filter((p) => inRange(p.date)), [payments, fromDate, toDate]);
  const fExpenses = useMemo(() => expenses.filter((e) => inRange(e.date)), [expenses, fromDate, toDate]);

  const totalIncome = fPayments.reduce((s, p) => s + p.amount, 0);
  const totalExpense = fExpenses.reduce((s, e) => s + e.amount, 0);
  const profit = totalIncome - totalExpense;
  const totalDue = fOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.dueAmount, 0);

  const garmentBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    for (const o of fOrders) {
      for (const it of o.items) {
        const key = lang === 'bn' ? it.garmentNameBn : it.garmentNameEn;
        map[key] = (map[key] || 0) + it.quantity;
      }
    }
    return Object.entries(map)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  }, [fOrders, lang]);

  const financeChart = [
    { name: lang === 'bn' ? 'আয়' : 'Income', value: totalIncome, color: '#16a34a' },
    { name: lang === 'bn' ? 'খরচ' : 'Expense', value: totalExpense, color: '#dc2626' },
    { name: lang === 'bn' ? 'বকেয়া' : 'Due', value: totalDue, color: '#d97706' },
  ];

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fOrders.map((o) => ({ ID: o.id, Customer: o.customerName, Mobile: o.customerMobile, OrderDate: o.orderDate, DeliveryDate: o.deliveryDate, Status: o.status, Total: o.totalAmount, Paid: o.paidAmount, Due: o.dueAmount }))), 'Orders');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fPayments.map((p) => ({ Date: p.date, Category: p.category, OrderID: p.orderId || '', Customer: p.customerName || '', Method: p.method, Amount: p.amount }))), 'Income');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(fExpenses.map((e) => ({ Date: e.date, Category: e.category, Method: e.method, Notes: e.notes, Amount: e.amount }))), 'Expenses');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(customers.map((c) => ({ ID: c.id, Name: c.name, Mobile: c.mobile, Address: c.address, Registered: c.registrationDate }))), 'Customers');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(inventory.map((i) => ({ Name: i.name, Category: i.category, Qty: i.quantity, Unit: i.unit, Purchase: i.purchasePrice, Selling: i.sellingPrice }))), 'Inventory');
    XLSX.writeFile(wb, `Keya_Tailors_Report_${fromDate}_to_${toDate}.xlsx`);
    toast(lang === 'bn' ? 'Excel রিপোর্ট ডাউনলোড হয়েছে' : 'Excel report exported');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(15);
    doc.setTextColor(11, 31, 58);
    doc.text(`${settings.shopName} — Business Report`, 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(90, 100, 115);
    doc.text(`Range: ${fromDate} to ${toDate}`, 14, 25);
    doc.setFontSize(11);
    doc.setTextColor(11, 31, 58);
    doc.text(`Total Orders: ${fOrders.length}`, 14, 38);
    doc.text(`Total Income: ${totalIncome} BDT`, 14, 46);
    doc.text(`Total Expenses: ${totalExpense} BDT`, 14, 54);
    doc.text(`Net Profit: ${profit} BDT`, 14, 62);
    doc.text(`Outstanding Due: ${totalDue} BDT`, 14, 70);
    doc.text(`Customers: ${customers.length}  |  Employees: ${employees.length}`, 14, 78);
    doc.save(`Keya_Tailors_Report_${toDate}.pdf`);
    toast(lang === 'bn' ? 'PDF রিপোর্ট ডাউনলোড হয়েছে' : 'PDF report exported');
  };

  const reportTabs: Array<{ key: ReportType; en: string; bn: string }> = [
    { key: 'orders', en: 'Orders', bn: 'অর্ডার' },
    { key: 'income', en: 'Income', bn: 'আয়' },
    { key: 'expense', en: 'Expenses', bn: 'খরচ' },
    { key: 'profit', en: 'Profit & Loss', bn: 'লাভ-ক্ষতি' },
    { key: 'due', en: 'Due Payments', bn: 'বকেয়া' },
    { key: 'garments', en: 'Garment Types', bn: 'পোশাকের ধরন' },
    { key: 'customers', en: 'Customers', bn: 'কাস্টমার' },
    { key: 'employees', en: 'Employees', bn: 'কর্মচারী' },
    { key: 'inventory', en: 'Inventory', bn: 'স্টক' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'ব্যবসায়িক রিপোর্ট ও বিশ্লেষণ' : 'Business Reports & Analytics'}
          </h1>
          <p className="text-xs text-slate-500">
            {lang === 'bn' ? 'তারিখ অনুযায়ী ফিল্টার, চার্ট, PDF ও Excel এক্সপোর্ট' : 'Filter by date range, view charts, and export PDF / Excel'}
          </p>
        </div>
        <div className="no-print flex items-center gap-2 flex-wrap">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button type="button" onClick={handleExportExcel} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white cursor-pointer">
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button type="button" onClick={handleExportPDF} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-[#E5B732] cursor-pointer">
            <FileDown className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      </div>

      {/* Date Range */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80">
        <label className="text-xs font-medium text-slate-500">{lang === 'bn' ? 'শুরু:' : 'From:'}</label>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
        <label className="text-xs font-medium text-slate-500">{lang === 'bn' ? 'শেষ:' : 'To:'}</label>
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700"><p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট অর্ডার' : 'Orders'}</p><p className="text-2xl font-mono font-bold mt-1">{fOrders.length}</p></div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700"><p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট আয়' : 'Income'}</p><p className="text-2xl font-mono font-bold text-emerald-600 mt-1">{formatCurrency(totalIncome, sym)}</p></div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700"><p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট খরচ' : 'Expenses'}</p><p className="text-2xl font-mono font-bold text-rose-600 mt-1">{formatCurrency(totalExpense, sym)}</p></div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700"><p className="text-xs text-slate-500">{lang === 'bn' ? 'নিট লাভ' : 'Net Profit'}</p><p className="text-2xl font-mono font-bold text-[#B8870B] dark:text-[#E5B732] mt-1">{formatCurrency(profit, sym)}</p></div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5">
          <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'পোশাক অনুযায়ী অর্ডার সংখ্যা' : 'Orders by Garment Type'}</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={garmentBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="qty" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5">
          <h3 className="text-sm font-bold mb-3">{lang === 'bn' ? 'আয়, খরচ ও বকেয়া তুলনা' : 'Income vs Expense vs Due'}</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={financeChart} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {financeChart.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {reportTabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setReportType(t.key)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${reportType === t.key ? 'bg-[#0B1F3A] text-[#E5B732]' : 'bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700'}`}
          >
            {lang === 'bn' ? t.bn : t.en}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 overflow-x-auto text-xs">
        {reportType === 'orders' || reportType === 'due' ? (
          <table className="w-full">
            <thead><tr className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-500"><th className="py-2 pr-3">ID</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3 text-right">Total</th><th className="py-2 text-right">Due</th></tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(reportType === 'due' ? fOrders.filter((o) => o.dueAmount > 0) : fOrders).map((o) => (
                <tr key={o.id}><td className="py-2 pr-3 font-mono">{o.id}</td><td className="py-2 pr-3">{o.customerName}</td><td className="py-2 pr-3">{o.status}</td><td className="py-2 pr-3 text-right font-mono">{formatCurrency(o.totalAmount, sym)}</td><td className="py-2 text-right font-mono text-rose-600">{formatCurrency(o.dueAmount, sym)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-slate-600 dark:text-slate-300 space-y-2">
            <p><strong>{lang === 'bn' ? 'সারাংশ:' : 'Summary:'}</strong> {reportTabs.find((x) => x.key === reportType)?.[lang]} · {fromDate} → {toDate}</p>
            <p className="font-mono">
              Income: {formatCurrency(totalIncome, sym)} · Expense: {formatCurrency(totalExpense, sym)} · Profit: {formatCurrency(profit, sym)} · Customers: {customers.length} · Employees: {employees.length} · Stock Items: {inventory.length}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
