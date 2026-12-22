import React, { useState } from 'react';
import { Phone, Plus, Trash2, Wallet } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Employee, PaymentMethod } from '../types';
import { PAYMENT_METHODS } from '../data/translations';
import { formatCurrency, formatDateDisplay, todayISO } from '../utils/formatters';

export const EmployeesPage: React.FC = () => {
  const { employees, orders, settings, lang, saveEmployee, payEmployee, removeEmployee, toast } = useApp();
  const sym = settings.currencySymbol;

  const [formOpen, setFormOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<Employee | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [workType, setWorkType] = useState('সেলাই অপারেটর (Sewing)');
  const [payType, setPayType] = useState<'salary' | 'piece'>('salary');
  const [rate, setRate] = useState('12000');

  const [payAmt, setPayAmt] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Cash');
  const [payDate, setPayDate] = useState(todayISO());
  const [payNote, setPayNote] = useState('');
  const [logExpense, setLogExpense] = useState(true);

  const getAssignedCount = (empId: string) =>
    orders.reduce((count, o) => count + o.items.filter((i) => i.assignedEmployeeId === empId).length, 0);

  const getCompletedCount = (empId: string) =>
    orders
      .filter((o) => o.status === 'Delivered' || o.status === 'Ready for Delivery')
      .reduce((count, o) => count + o.items.filter((i) => i.assignedEmployeeId === empId).length, 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await saveEmployee({
      name: name.trim(),
      mobile: mobile.trim(),
      address: address.trim(),
      workType,
      payType,
      rate: Math.max(0, Number(rate) || 0),
      completedCount: 0,
      paidAmount: 0,
      paymentHistory: [],
    });
    setFormOpen(false);
    setName('');
    setMobile('');
    setAddress('');
    toast(lang === 'bn' ? 'কর্মচারী যোগ হয়েছে' : 'Employee added');
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    await payEmployee(payTarget.id, Number(payAmt) || 0, payMethod, payDate, payNote, logExpense);
    setPayTarget(null);
    setPayAmt('');
    setPayNote('');
    toast(lang === 'bn' ? 'বেতন/মজুরি পরিশোধ রেকর্ড হয়েছে' : 'Wage payment recorded');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'কর্মচারী ও কারিগর ব্যবস্থাপনা' : 'Employee Management'}
          </h1>
          <p className="text-xs text-slate-500">
            {lang === 'bn' ? `মোট ${employees.length} জন কর্মচারী` : `${employees.length} staff members`}
          </p>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold cursor-pointer">
          <Plus className="w-4 h-4 text-[#E5B732]" />
          {lang === 'bn' ? 'নতুন কর্মচারী' : 'Add Employee'}
        </button>
      </div>

      {employees.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 py-14 text-center text-sm text-slate-400">
          {lang === 'bn' ? 'কোনো কর্মচারী নিবন্ধিত নেই।' : 'No employees added yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {employees.map((emp) => {
            const assigned = getAssignedCount(emp.id);
            const completed = Math.max(emp.completedCount, getCompletedCount(emp.id));
            const earned = emp.payType === 'salary' ? emp.rate : completed * emp.rate;
            const dueWages = Math.max(0, earned - emp.paidAmount);
            return (
              <div key={emp.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-[#B8870B] dark:text-[#E5B732]">{emp.id}</span>
                    <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">{emp.name}</h3>
                    <p className="text-xs text-slate-500">{emp.workType}</p>
                    <p className="text-xs font-mono text-slate-500 flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" /> {emp.mobile}</p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <p className="text-slate-400">{emp.payType === 'salary' ? 'Monthly' : 'Per Piece'}</p>
                    <p className="font-bold text-[#0B1F3A] dark:text-white">{formatCurrency(emp.rate, sym)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center p-2.5 rounded-lg bg-slate-50 dark:bg-[#09192F] font-mono text-xs">
                  <div><p className="text-[10px] text-slate-400">Assigned</p><strong>{assigned}</strong></div>
                  <div><p className="text-[10px] text-slate-400">Paid</p><strong className="text-emerald-600">{formatCurrency(emp.paidAmount, sym)}</strong></div>
                  <div><p className="text-[10px] text-slate-400">Due</p><strong className="text-rose-600">{formatCurrency(dueWages, sym)}</strong></div>
                </div>

                {emp.paymentHistory?.length > 0 && (
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    Last paid: {formatDateDisplay(emp.paymentHistory[0].date)} · {formatCurrency(emp.paymentHistory[0].amount, sym)}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button type="button" onClick={() => { setPayTarget(emp); setPayAmt(String(dueWages || '')); }} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-[#E5B732] cursor-pointer">
                    <Wallet className="w-3.5 h-3.5" /> {lang === 'bn' ? 'বেতন / মজুরি দিন' : 'Pay Wage'}
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(emp)} className="ml-auto p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={lang === 'bn' ? 'নতুন কর্মচারী যোগ করুন' : 'Add Employee'}
        size="sm"
        footer={<button type="submit" form="emp-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">{lang === 'bn' ? 'সংরক্ষণ' : 'Save'}</button>}
      >
        <form id="emp-form" onSubmit={handleSave} className="space-y-3">
          <input required placeholder={lang === 'bn' ? 'নাম *' : 'Name *'} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          <input required placeholder={lang === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile *'} value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          <input placeholder={lang === 'bn' ? 'ঠিকানা' : 'Address'} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          <input placeholder={lang === 'bn' ? 'কাজের ধরন' : 'Work Type'} value={workType} onChange={(e) => setWorkType(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          <div className="grid grid-cols-2 gap-2">
            <select value={payType} onChange={(e) => setPayType(e.target.value as 'salary' | 'piece')} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              <option value="salary">{lang === 'bn' ? 'মাসিক বেতন' : 'Monthly Salary'}</option>
              <option value="piece">{lang === 'bn' ? 'পিস রেট' : 'Piece Rate'}</option>
            </select>
            <input type="number" min="0" placeholder="Rate" value={rate} onChange={(e) => setRate(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
        </form>
      </Modal>

      {payTarget && (
        <Modal
          open={!!payTarget}
          onClose={() => setPayTarget(null)}
          title={lang === 'bn' ? 'বেতন / মজুরি প্রদান' : 'Pay Employee Wage'}
          subtitle={payTarget.name}
          size="sm"
          footer={<button type="submit" form="emp-pay-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">{lang === 'bn' ? 'পরিশোধ করুন' : 'Confirm Payment'}</button>}
        >
          <form id="emp-pay-form" onSubmit={handlePay} className="space-y-3">
            <input type="number" min="1" required placeholder="Amount" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <div className="grid grid-cols-2 gap-2">
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            </div>
            <input placeholder={lang === 'bn' ? 'নোট' : 'Note'} value={payNote} onChange={(e) => setPayNote(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={logExpense} onChange={(e) => setLogExpense(e.target.checked)} className="accent-[#D4A017]" />
              {lang === 'bn' ? 'খরচ হিসেবে একাউন্টিংয়ে যুক্ত করুন' : 'Also record as Employee Salary expense'}
            </label>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'কর্মচারী মুছে ফেলবেন?' : 'Delete Employee?'}
        message={deleteTarget?.name || ''}
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeEmployee(deleteTarget.id);
            toast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Deleted', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
