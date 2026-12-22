import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, MessageSquare, Save, Trash2 } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { SMSTemplate } from '../types';

export const SMSCenterPage: React.FC = () => {
  const {
    customers,
    orders,
    smsTemplates,
    messageHistory,
    lang,
    openSMSModal,
    saveSMSTemplate,
    updateMessageStatus,
    removeMessageLog,
    toast,
  } = useApp();

  const [tab, setTab] = useState<'send' | 'templates' | 'history'>('send');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [editingTpl, setEditingTpl] = useState<SMSTemplate | null>(null);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTpl) return;
    await saveSMSTemplate(editingTpl);
    setEditingTpl(null);
    toast(lang === 'bn' ? 'টেমপ্লেট সংরক্ষিত হয়েছে' : 'Template updated');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'bn' ? 'এসএমএস ও হোয়াটসঅ্যাপ সেন্টার' : 'SMS & WhatsApp Center'}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'কোনো SMS Gateway বা API চার্জ নেই — সরাসরি আপনার ফোনের সিম ও WhatsApp অ্যাপ দিয়ে পাঠান'
            : 'No paid SMS Gateway or API key required — uses your mobile SIM composer and WhatsApp click-to-chat'}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
        {(['send', 'templates', 'history'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              tab === t ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t === 'send'
              ? lang === 'bn' ? 'দ্রুত পাঠান' : 'Quick Send'
              : t === 'templates'
                ? lang === 'bn' ? 'টেমপ্লেট' : 'Templates'
                : lang === 'bn' ? `ইতিহাস (${messageHistory.length})` : `History (${messageHistory.length})`}
          </button>
        ))}
      </div>

      {tab === 'send' && (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'কাস্টমার নির্বাচন করুন' : 'Select Customer'}</label>
              <select
                value={selectedCustomerId}
                onChange={(e) => {
                  setSelectedCustomerId(e.target.value);
                  setSelectedOrderId('');
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="">{lang === 'bn' ? '-- কাস্টমার --' : '-- Customer --'}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'অর্ডার (ঐচ্ছিক)' : 'Link Order (optional)'}</label>
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="">{lang === 'bn' ? '-- কোনো অর্ডার নেই --' : '-- None --'}</option>
                {orders
                  .filter((o) => !selectedCustomerId || o.customerId === selectedCustomerId)
                  .map((o) => (
                    <option key={o.id} value={o.id}>{o.id} — {o.status}</option>
                  ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!selectedCustomer}
              onClick={() =>
                selectedCustomer &&
                openSMSModal({
                  customerId: selectedCustomer.id,
                  customerName: selectedCustomer.name,
                  mobile: selectedCustomer.mobile,
                  order: selectedOrder,
                  initialChannel: 'sms',
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] disabled:opacity-50 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#E5B732]" />
              {lang === 'bn' ? 'SIM SMS কম্পোজার খুলুন' : 'Open SIM SMS Composer'}
            </button>
            <button
              type="button"
              disabled={!selectedCustomer}
              onClick={() =>
                selectedCustomer &&
                openSMSModal({
                  customerId: selectedCustomer.id,
                  customerName: selectedCustomer.name,
                  mobile: selectedCustomer.mobile,
                  order: selectedOrder,
                  initialChannel: 'whatsapp',
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              {lang === 'bn' ? 'WhatsApp খুলুন' : 'Open WhatsApp'}
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'টিপস: বাংলা মেসেজ প্রতি ৭০ অক্ষরে ১টি SMS হিসেবে গণনা হয়। খরচ কমাতে মেসেজ সংক্ষিপ্ত রাখুন। পাঠানোর পর "Mark as Sent" চাপতে পারেন।'
              : 'Note: Opening the SMS app never silently sends messages or guarantees delivery. Use your phone’s Send button, then manually mark as sent.'}
          </p>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {smsTemplates.map((t) => (
            <div key={t.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {lang === 'bn' ? t.titleBn : t.titleEn}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingTpl({ ...t })}
                  className="text-xs font-semibold text-[#B8870B] dark:text-[#E5B732] hover:underline cursor-pointer"
                >
                  {lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#09192F] p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                {lang === 'bn' ? t.bodyBn : t.bodyEn}
              </pre>
            </div>
          ))}

          {editingTpl && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
              <form onSubmit={handleSaveTemplate} className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0D213D] p-5 space-y-3 border border-slate-200 dark:border-slate-700 shadow-2xl">
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {editingTpl.titleBn} / {editingTpl.titleEn}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  {'Variables: {customer_name} {order_id} {delivery_date} {total_amount} {advance} {due_amount}'}
                </p>
                <div>
                  <label className="block text-xs font-medium mb-1">বাংলা টেমপ্লেট</label>
                  <textarea rows={5} value={editingTpl.bodyBn} onChange={(e) => setEditingTpl({ ...editingTpl, bodyBn: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">English Template</label>
                  <textarea rows={5} value={editingTpl.bodyEn} onChange={(e) => setEditingTpl({ ...editingTpl, bodyEn: e.target.value })} className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setEditingTpl(null)} className="px-4 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer">
                    {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                  </button>
                  <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">
                    <Save className="w-3.5 h-3.5 text-[#E5B732]" />
                    {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-2.5">
          {messageHistory.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 py-12 text-center text-xs text-slate-400">
              {lang === 'bn' ? 'কোনো মেসেজ ইতিহাস নেই।' : 'No message history logged yet.'}
            </div>
          ) : (
            messageHistory.map((m) => (
              <div key={m.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-bold uppercase text-[#0B1F3A] dark:text-[#E5B732]">{m.channel}</span>
                    <span className="font-semibold">{m.customerName}</span>
                    <span className="font-mono text-slate-500">{m.mobile}</span>
                    {m.orderId && <span className="font-mono text-slate-500">· {m.orderId}</span>}
                    <span className="font-mono text-slate-400">· {m.encoding} · {m.segments} seg</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap line-clamp-3">{m.message}</p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {new Date(m.createdAt).toLocaleString()} · Status: {m.status === 'marked_sent' ? 'Manually Marked Sent' : m.status === 'composer_opened' ? 'Composer Opened' : 'Copied'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {m.status !== 'marked_sent' && (
                    <button
                      type="button"
                      onClick={() => updateMessageStatus(m.id, 'marked_sent')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-emerald-500 text-emerald-700 dark:text-emerald-300 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === 'bn' ? 'Sent চিহ্নিত' : 'Mark Sent'}
                    </button>
                  )}
                  <button type="button" onClick={() => removeMessageLog(m.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
