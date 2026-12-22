import React, { useMemo, useState } from 'react';
import { Plus, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ExpenseCategory, IncomeCategory, PaymentMethod } from '../types';
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_BN,
  INCOME_CATEGORIES,
  INCOME_CATEGORY_BN,
  PAYMENT_METHODS,
} from '../data/translations';
import { currentMonthPrefix, currentYearPrefix, formatCurrency, formatDateDisplay, todayISO } from '../utils/formatters';

export const AccountingPage: React.FC = () => {
  const {
    payments,
    expenses,
    stats,
    settings,
    lang,
    savePayment,
    removePayment,
    saveExpense,
    removeExpense,
    toast,
  } = useApp();

  const [tab, setTab] = useState<'income' | 'expense'>('income');
  const [period, setPeriod] = useState<'daily' | 'monthly' | 'yearly' | 'all'>('monthly');
  const [modalType, setModalType] = useState<'income' | 'expense' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'income' | 'expense'; id: string; label: string } | null>(null);

  const [category, setCategory] = useState<string>('Other Income');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [notes, setNotes] = useState('');

  const sym = settings.currencySymbol;
  const today = todayISO();
  const month = currentMonthPrefix();
  const year = currentYearPrefix();

  const matchPeriod = (d: string) => {
    if (period === 'all') return true;
    if (period === 'daily') return d === today;
    if (period === 'monthly') return d.startsWith(month);
    return d.startsWith(year);
  };

  const filteredPayments = useMemo(() => payments.filter((p) => matchPeriod(p.date)), [payments, period, today, month, year]);
  const filteredExpenses = useMemo(() => expenses.filter((e) => matchPeriod(e.date)), [expenses, period, today, month, year]);

  const periodIncome = filteredPayments.reduce((s, p) => s + p.amount, 0);
  const periodExpense = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const periodProfit = periodIncome - periodExpense;

  const openModal = (type: 'income' | 'expense') => {
    setModalType(type);
    setCategory(type === 'income' ? 'Other Income' : 'Fabric');
    setAmount('');
    setDate(todayISO());
    setMethod('Cash');
    setNotes('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    if (modalType === 'income') {
      await savePayment({
        category: category as IncomeCategory,
        amount: amt,
        date,
        method,
        notes: notes.trim(),
      });
      toast(lang === 'bn' ? 'আয় সংরক্ষিত হয়েছে' : 'Income recorded');
    } else {
      await saveExpense({
        category: category as ExpenseCategory,
        amount: amt,
        date,
        method,
        notes: notes.trim(),
      });
      toast(lang === 'bn' ? 'খরচ সংরক্ষিত হয়েছে' : 'Expense recorded');
    }
    setModalType(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'আয় ও ব্যয় হিসাব (Accounting)' : 'Income & Expense Accounting'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'অর্ডার অগ্রিম ও ডেলিভারি পেমেন্ট স্বয়ংক্রিয়ভাবে একক বার যুক্ত হয় (ডাবল কাউন্টিং হয় না)'
              : 'Order payments sync once automatically — preventing double-counting'}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => openModal('income')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer">
            <Plus className="w-4 h-4" /> {lang === 'bn' ? 'আয় যোগ' : 'Add Income'}
          </button>
          <button type="button" onClick={() => openModal('expense')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer">
            <Plus className="w-4 h-4" /> {lang === 'bn' ? 'খরচ যোগ' : 'Add Expense'}
          </button>
        </div>
      </div>

      {/* Period selector */}
      <div className="flex gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
        {(['daily', 'monthly', 'yearly', 'all'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${period === p ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}
          >
            {p === 'daily' ? (lang === 'bn' ? 'দৈনিক' : 'Daily') : p === 'monthly' ? (lang === 'bn' ? 'মাসিক' : 'Monthly') : p === 'yearly' ? (lang === 'bn' ? 'বার্ষিক' : 'Yearly') : (lang === 'bn' ? 'সব' : 'All')}
          </button>
        ))}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট আয়' : 'Period Income'}</p>
          <p className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(periodIncome, sym)}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500">{lang === 'bn' ? 'মোট খরচ' : 'Period Expense'}</p>
          <p className="text-xl font-mono font-bold text-rose-600 dark:text-rose-400 mt-1">{formatCurrency(periodExpense, sym)}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500">{lang === 'bn' ? 'লাভ / ক্ষতি' : 'Net Profit / Loss'}</p>
          <p className={`text-xl font-mono font-bold mt-1 ${periodProfit >= 0 ? 'text-[#0B1F3A] dark:text-[#E5B732]' : 'text-rose-600'}`}>{formatCurrency(periodProfit, sym)}</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500">{lang === 'bn' ? 'সর্বমোট বকেয়া' : 'Outstanding Dues'}</p>
          <p className="text-xl font-mono font-bold text-amber-600 dark:text-amber-400 mt-1">{formatCurrency(stats.totalOutstanding, sym)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
        <button type="button" onClick={() => setTab('income')} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${tab === 'income' ? 'bg-white dark:bg-[#0B1F3A] text-emerald-700 dark:text-emerald-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>
          <TrendingUp className="w-3.5 h-3.5" /> {lang === 'bn' ? 'আয়ের তালিকা' : 'Income'} ({filteredPayments.length})
        </button>
        <button type="button" onClick={() => setTab('expense')} className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${tab === 'expense' ? 'bg-white dark:bg-[#0B1F3A] text-rose-700 dark:text-rose-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>
          <TrendingDown className="w-3.5 h-3.5" /> {lang === 'bn' ? 'খরচের তালিকা' : 'Expenses'} ({filteredExpenses.length})
        </button>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-500">
              <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'বিভাগ' : 'Category'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'বিবরণ' : 'Details / Notes'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'bn' ? 'মাধ্যম' : 'Method'}</th>
              <th className="py-3 px-4 text-right font-semibold">{lang === 'bn' ? 'পরিমাণ' : 'Amount'}</th>
              <th className="py-3 px-4 text-right font-semibold"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {tab === 'income' ? (
              filteredPayments.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-400">{lang === 'bn' ? 'কোনো আয়ের তথ্য নেই' : 'No income entries'}</td></tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-mono whitespace-nowrap">{formatDateDisplay(p.date)}</td>
                    <td className="py-3 px-4 font-medium">{lang === 'bn' ? INCOME_CATEGORY_BN[p.category] || p.category : p.category}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {p.orderId ? <span className="font-mono text-[#B8870B] dark:text-[#E5B732] mr-1.5">{p.orderId}</span> : null}
                      {p.customerName ? `${p.customerName} · ` : ''}
                      {p.notes}
                    </td>
                    <td className="py-3 px-4 font-mono">{p.method}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{formatCurrency(p.amount, sym)}</td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => setDeleteTarget({ type: 'income', id: p.id, label: formatCurrency(p.amount, sym) })} className="text-rose-500 p-1 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )
            ) : filteredExpenses.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-slate-400">{lang === 'bn' ? 'কোনো খরচের তথ্য নেই' : 'No expense entries'}</td></tr>
            ) : (
              filteredExpenses.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono whitespace-nowrap">{formatDateDisplay(e.date)}</td>
                  <td className="py-3 px-4 font-medium">{lang === 'bn' ? EXPENSE_CATEGORY_BN[e.category] || e.category : e.category}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{e.notes || '—'}</td>
                  <td className="py-3 px-4 font-mono">{e.method}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">{formatCurrency(e.amount, sym)}</td>
                  <td className="py-3 px-4 text-right">
                    <button type="button" onClick={() => setDeleteTarget({ type: 'expense', id: e.id, label: formatCurrency(e.amount, sym) })} className="text-rose-500 p-1 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      <Modal
        open={!!modalType}
        onClose={() => setModalType(null)}
        title={modalType === 'income' ? (lang === 'bn' ? 'নতুন আয় যোগ করুন' : 'Add Income') : (lang === 'bn' ? 'নতুন খরচ যোগ করুন' : 'Add Expense')}
        size="sm"
        footer={
          <button type="submit" form="acct-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">
            {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
          </button>
        }
      >
        <form id="acct-form" onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'বিভাগ' : 'Category'}</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              {(modalType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                <option key={c} value={c}>
                  {lang === 'bn' ? (modalType === 'income' ? INCOME_CATEGORY_BN[c] : EXPENSE_CATEGORY_BN[c]) : c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'পরিমাণ *' : 'Amount *'}</label>
              <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'তারিখ' : 'Date'}</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Payment Method'}</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'নোট' : 'Notes'}</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'লেনদেন মুছে ফেলবেন?' : 'Delete Transaction?'}
        message={deleteTarget?.label || ''}
        lang={lang}
        onConfirm={async () => {
          if (!deleteTarget) return;
          if (deleteTarget.type === 'income') await removePayment(deleteTarget.id);
          else await removeExpense(deleteTarget.id);
          toast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Deleted', 'info');
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
