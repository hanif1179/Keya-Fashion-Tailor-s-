import React, { useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  Eye,
  MessageCircle,
  MessageSquare,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../components/AppContext';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusLabel } from '../components/StatusBadge';
import { Customer, Gender } from '../types';
import { normalizeBDPhone } from '../data/smsTemplates';
import { formatCurrency, formatDateDisplay, todayISO } from '../utils/formatters';

export const CustomersPage: React.FC = () => {
  const {
    customers,
    orders,
    measurements,
    payments,
    settings,
    lang,
    saveCustomer,
    removeCustomer,
    openSMSModal,
    openCashMemo,
    setPreselectedOrderCustomerId,
    setOpenNewOrderModal,
    openNewCustomerModal,
    setOpenNewCustomerModal,
    setPage,
    toast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [profileCustomer, setProfileCustomer] = useState<Customer | null>(null);
  const [profileTab, setProfileTab] = useState<'orders' | 'measurements' | 'payments'>('orders');
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState<Gender>('female');
  const [registrationDate, setRegistrationDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const sym = settings.currencySymbol;

  const openAdd = () => {
    setEditing(null);
    setName('');
    setMobile('');
    setAddress('');
    setGender('female');
    setRegistrationDate(todayISO());
    setNotes('');
    setError('');
    setFormOpen(true);
  };

  useEffect(() => {
    if (openNewCustomerModal) {
      openAdd();
      setOpenNewCustomerModal(false);
    }
  }, [openNewCustomerModal, setOpenNewCustomerModal]);

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setMobile(c.mobile);
    setAddress(c.address);
    setGender(c.gender);
    setRegistrationDate(c.registrationDate);
    setNotes(c.notes);
    setError('');
    setFormOpen(true);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const getCustomerStats = (customerId: string) => {
    const cOrders = orders.filter((o) => o.customerId === customerId && o.status !== 'Cancelled');
    const due = cOrders.reduce((s, o) => s + Math.max(0, o.dueAmount), 0);
    const totalSpent = cOrders.reduce((s, o) => s + o.totalAmount, 0);
    return { orderCount: cOrders.length, due, totalSpent };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(lang === 'bn' ? 'কাস্টমারের নাম লিখুন' : 'Customer name is required.');
      return;
    }
    const phone = normalizeBDPhone(mobile);
    if (!phone.valid) {
      setError(
        lang === 'bn'
          ? 'সঠিক বাংলাদেশী মোবাইল নম্বর দিন (যেমন 017XXXXXXXX বা +88017XXXXXXXX)'
          : 'Please enter a valid Bangladesh mobile number (01XXXXXXXXX or +8801XXXXXXXXX).'
      );
      return;
    }
    // Duplicate mobile prevention
    const duplicate = customers.find(
      (c) => normalizeBDPhone(c.mobile).local === phone.local && c.id !== editing?.id
    );
    if (duplicate) {
      setError(
        lang === 'bn'
          ? `এই মোবাইল নম্বরটি ইতিমধ্যে "${duplicate.name}" (${duplicate.id}) নামে নিবন্ধিত!`
          : `This mobile number is already registered to "${duplicate.name}" (${duplicate.id}).`
      );
      return;
    }

    await saveCustomer({
      id: editing?.id,
      name: name.trim(),
      mobile: phone.local,
      address: address.trim(),
      gender,
      registrationDate,
      notes: notes.trim(),
    });
    setFormOpen(false);
    toast(
      editing
        ? lang === 'bn' ? 'কাস্টমার তথ্য আপডেট হয়েছে' : 'Customer updated'
        : lang === 'bn' ? 'নতুন কাস্টমার নিবন্ধন সম্পন্ন হয়েছে' : 'Customer added'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'কাস্টমার ব্যবস্থাপনা' : 'Customer Management'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? `মোট ${customers.length} জন কাস্টমার` : `${customers.length} registered customers`}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] whitespace-nowrap cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#E5B732]" />
          <span>{lang === 'bn' ? 'নতুন কাস্টমার' : 'Add Customer'}</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'bn' ? 'নাম, মোবাইল বা আইডি দিয়ে খুঁজুন...' : 'Search by name, mobile, or ID...'}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D213D] focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
        />
      </div>

      {/* Table / Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 py-14 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
            {lang === 'bn' ? 'কোনো কাস্টমার পাওয়া যায়নি।' : 'No customers found.'}
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4A017] text-[#0B1F3A] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'প্রথম কাস্টমার যোগ করুন' : 'Add First Customer'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filtered.map((c) => {
            const st = getCustomerStats(c.id);
            return (
              <div
                key={c.id}
                className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-[#B8870B] dark:text-[#E5B732]">
                        {c.id}
                      </span>
                      <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white truncate">
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {c.mobile}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-slate-500">{lang === 'bn' ? 'বকেয়া' : 'Due'}</p>
                      <p className={`text-sm font-mono font-bold tabular-nums ${st.due > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {formatCurrency(st.due, sym)}
                      </p>
                    </div>
                  </div>
                  {c.address && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-1">{c.address}</p>
                  )}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 font-mono">
                    {st.orderCount} {lang === 'bn' ? 'টি অর্ডার' : 'orders'} · {lang === 'bn' ? 'মোট:' : 'Total:'} {formatCurrency(st.totalSpent, sym)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileCustomer(c);
                      setProfileTab('orders');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'প্রোফাইল' : 'Profile'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreselectedOrderCustomerId(c.id);
                      setOpenNewOrderModal(true);
                      setPage('orders');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#E5B732]" />
                    <span>{lang === 'bn' ? 'অর্ডার' : 'Order'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openSMSModal({ customerId: c.id, customerName: c.name, mobile: c.mobile })}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-[#D4A017]/15 cursor-pointer"
                    title="Send SMS"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#0B1F3A] dark:text-[#E5B732]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openSMSModal({ customerId: c.id, customerName: c.name, mobile: c.mobile, initialChannel: 'whatsapp' })}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                    title="Send WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ml-auto"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editing
            ? lang === 'bn' ? 'কাস্টমার সম্পাদনা' : 'Edit Customer'
            : lang === 'bn' ? 'নতুন কাস্টমার নিবন্ধন' : 'Register New Customer'
        }
        subtitle={editing ? editing.id : lang === 'bn' ? 'কাস্টমার আইডি স্বয়ংক্রিয়ভাবে তৈরি হবে' : 'Customer ID is auto-generated'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="customer-form"
              className="px-5 py-2 text-sm font-semibold rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer"
            >
              {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Customer'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'কাস্টমারের নাম *' : 'Customer Name *'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:ring-2 focus:ring-[#D4A017] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:ring-2 focus:ring-[#D4A017] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'লিঙ্গ' : 'Gender'}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="female">{lang === 'bn' ? 'মহিলা' : 'Female'}</option>
                <option value="male">{lang === 'bn' ? 'পুরুষ' : 'Male'}</option>
                <option value="child">{lang === 'bn' ? 'শিশু' : 'Child'}</option>
                <option value="other">{lang === 'bn' ? 'অন্যান্য' : 'Other'}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'পূর্ণ ঠিকানা' : 'Full Address'}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'নিবন্ধনের তারিখ' : 'Registration Date'}
            </label>
            <input
              type="date"
              value={registrationDate}
              onChange={(e) => setRegistrationDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'অতিরিক্ত নোট' : 'Additional Notes'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
            />
          </div>
        </form>
      </Modal>

      {/* Customer Profile Modal */}
      {profileCustomer && (
        <Modal
          open={!!profileCustomer}
          onClose={() => setProfileCustomer(null)}
          title={profileCustomer.name}
          subtitle={`${profileCustomer.id} · ${profileCustomer.mobile}${profileCustomer.address ? ` · ${profileCustomer.address}` : ''}`}
          size="xl"
          footer={
            <>
              <button
                type="button"
                onClick={() => openSMSModal({ customerId: profileCustomer.id, customerName: profileCustomer.name, mobile: profileCustomer.mobile })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#0B1F3A] dark:border-[#E5B732] text-[#0B1F3A] dark:text-[#E5B732] cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'SMS পাঠান' : 'Send SMS'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const cid = profileCustomer.id;
                  setProfileCustomer(null);
                  setPreselectedOrderCustomerId(cid);
                  setOpenNewOrderModal(true);
                  setPage('orders');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#E5B732]" />
                {lang === 'bn' ? 'নতুন অর্ডার দিন' : 'New Order'}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            {/* Summary strip */}
            {(() => {
              const st = getCustomerStats(profileCustomer.id);
              return (
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] text-slate-500">{lang === 'bn' ? 'মোট অর্ডার' : 'Orders'}</p>
                    <p className="text-lg font-bold font-mono">{st.orderCount}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] text-slate-500">{lang === 'bn' ? 'মোট বিল' : 'Total Spent'}</p>
                    <p className="text-lg font-bold font-mono">{formatCurrency(st.totalSpent, sym)}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] text-slate-500">{lang === 'bn' ? 'মোট বকেয়া' : 'Outstanding'}</p>
                    <p className="text-lg font-bold font-mono text-rose-600 dark:text-rose-400">{formatCurrency(st.due, sym)}</p>
                  </div>
                </div>
              );
            })()}

            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
              {(['orders', 'measurements', 'payments'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setProfileTab(t)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    profileTab === t ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-[#E5B732] shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t === 'orders'
                    ? lang === 'bn' ? 'অর্ডার ইতিহাস' : 'Order History'
                    : t === 'measurements'
                      ? lang === 'bn' ? 'মাপ ইতিহাস' : 'Measurements'
                      : lang === 'bn' ? 'পেমেন্ট ইতিহাস' : 'Payments'}
                </button>
              ))}
            </div>

            {profileTab === 'orders' && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                {orders.filter((o) => o.customerId === profileCustomer.id).length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">{lang === 'bn' ? 'কোনো অর্ডার নেই' : 'No orders yet'}</p>
                ) : (
                  orders
                    .filter((o) => o.customerId === profileCustomer.id)
                    .map((o) => (
                      <div key={o.id} className="p-3 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#09192F]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#B8870B] dark:text-[#E5B732]">{o.id}</span>
                            <StatusLabel status={o.status} lang={lang} />
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {o.items.map((i) => `${lang === 'bn' ? i.garmentNameBn : i.garmentNameEn} (${i.quantity})`).join(', ')} · {formatDateDisplay(o.deliveryDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold">{formatCurrency(o.totalAmount, sym)}</span>
                          <button
                            type="button"
                            onClick={() => openCashMemo(o)}
                            className="text-xs px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                          >
                            {lang === 'bn' ? 'মেমো' : 'Memo'}
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}

            {profileTab === 'measurements' && (
              <div className="space-y-2.5">
                {measurements.filter((m) => m.customerId === profileCustomer.id).length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl">
                    {lang === 'bn' ? 'কোনো মাপ সংরক্ষিত নেই' : 'No saved measurement profiles'}
                  </p>
                ) : (
                  measurements
                    .filter((m) => m.customerId === profileCustomer.id)
                    .map((m) => (
                      <div key={m.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#09192F]">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                            {m.profileName} · {lang === 'bn' ? m.garmentNameBn : m.garmentNameEn}
                          </p>
                          <span className="text-[11px] font-mono text-slate-500">
                            {m.unit} · {m.basis}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                          {Object.entries(m.values)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' · ')}
                        </p>
                      </div>
                    ))
                )}
              </div>
            )}

            {profileTab === 'payments' && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                {payments.filter((p) => p.customerId === profileCustomer.id).length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">{lang === 'bn' ? 'কোনো পেমেন্ট নেই' : 'No payments recorded'}</p>
                ) : (
                  payments
                    .filter((p) => p.customerId === profileCustomer.id)
                    .map((p) => (
                      <div key={p.id} className="p-3 flex items-center justify-between text-xs bg-white dark:bg-[#09192F]">
                        <div>
                          <p className="font-semibold">{p.category} {p.orderId ? `· ${p.orderId}` : ''}</p>
                          <p className="text-slate-500 font-mono">{formatDateDisplay(p.date)} · {p.method}</p>
                        </div>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(p.amount, sym)}
                        </span>
                      </div>
                    ))
                )}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'কাস্টমার মুছে ফেলবেন?' : 'Delete Customer?'}
        message={
          lang === 'bn'
            ? `"${deleteTarget?.name}" (${deleteTarget?.id}) কাস্টমারকে স্থায়ীভাবে মুছে ফেলতে চান?`
            : `Permanently delete "${deleteTarget?.name}" (${deleteTarget?.id})?`
        }
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeCustomer(deleteTarget.id);
            toast(lang === 'bn' ? 'কাস্টমার মুছে ফেলা হয়েছে' : 'Customer deleted', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
