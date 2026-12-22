import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, ExternalLink, MessageCircle, MessageSquare, Phone } from 'lucide-react';
import { Modal } from './Modal';
import { useApp } from './AppContext';
import { SMSTemplateId } from '../types';
import {
  buildSMSUri,
  calculateSMSSegments,
  normalizeBDPhone,
  openDeviceSMSComposer,
  openWhatsAppComposer,
  renderSMSTemplate,
} from '../data/smsTemplates';
import { copyToClipboard, formatCurrency, formatDateDisplay } from '../utils/formatters';

export const SMSWhatsAppModal: React.FC = () => {
  const { smsTarget, closeSMSModal, smsTemplates, settings, lang, logMessage, updateMessageStatus, toast } = useApp();
  const [channel, setChannel] = useState<'sms' | 'whatsapp'>('sms');
  const [templateId, setTemplateId] = useState<SMSTemplateId>('order_confirmation');
  const [tplLang, setTplLang] = useState<'bn' | 'en'>(settings.smsDefaultLang || 'bn');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [lastLogId, setLastLogId] = useState<string | null>(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (!smsTarget) return;
    setChannel(smsTarget.initialChannel || 'sms');
    const nextTpl = smsTarget.templateId || (smsTarget.order ? 'order_confirmation' : 'custom');
    setTemplateId(nextTpl);
    setMobile(smsTarget.mobile || '');
    setLastLogId(null);
    setShowFallback(false);

    const tpl = smsTemplates.find((t) => t.id === nextTpl) || smsTemplates[0];
    if (tpl) {
      const raw = tplLang === 'bn' ? tpl.bodyBn : tpl.bodyEn;
      setMessage(
        renderSMSTemplate(raw, {
          customer_name: smsTarget.customerName,
          order_id: smsTarget.order?.id || '',
          delivery_date: smsTarget.order ? formatDateDisplay(smsTarget.order.deliveryDate) : '',
          total_amount: smsTarget.order ? formatCurrency(smsTarget.order.totalAmount, settings.currencySymbol) : '',
          advance: smsTarget.order ? formatCurrency(smsTarget.order.paidAmount, settings.currencySymbol) : '',
          due_amount: smsTarget.order ? formatCurrency(smsTarget.order.dueAmount, settings.currencySymbol) : '',
        })
      );
    }
  }, [smsTarget, smsTemplates, tplLang, settings.currencySymbol]);

  const applyTemplate = (id: SMSTemplateId, nextLang: 'bn' | 'en') => {
    setTemplateId(id);
    setTplLang(nextLang);
    if (!smsTarget) return;
    const tpl = smsTemplates.find((t) => t.id === id);
    if (!tpl) return;
    const raw = nextLang === 'bn' ? tpl.bodyBn : tpl.bodyEn;
    setMessage(
      renderSMSTemplate(raw, {
        customer_name: smsTarget.customerName,
        order_id: smsTarget.order?.id || '',
        delivery_date: smsTarget.order ? formatDateDisplay(smsTarget.order.deliveryDate) : '',
        total_amount: smsTarget.order ? formatCurrency(smsTarget.order.totalAmount, settings.currencySymbol) : '',
        advance: smsTarget.order ? formatCurrency(smsTarget.order.paidAmount, settings.currencySymbol) : '',
        due_amount: smsTarget.order ? formatCurrency(smsTarget.order.dueAmount, settings.currencySymbol) : '',
      })
    );
  };

  const phoneInfo = useMemo(() => normalizeBDPhone(mobile), [mobile]);
  const seg = useMemo(() => calculateSMSSegments(message), [message]);

  if (!smsTarget) return null;

  const handleOpenSMS = async () => {
    if (!message.trim()) return toast(lang === 'bn' ? 'মেসেজ লিখুন' : 'Please enter a message', 'error');
    const opened = openDeviceSMSComposer(mobile, message);
    const entry = await logMessage({
      channel: 'sms',
      templateId,
      customerId: smsTarget.customerId,
      customerName: smsTarget.customerName,
      mobile: phoneInfo.valid ? phoneInfo.local : mobile,
      orderId: smsTarget.order?.id,
      message,
      encoding: seg.encoding,
      segments: seg.segments,
      status: opened ? 'composer_opened' : 'copied',
    });
    setLastLogId(entry.id);
    setShowFallback(true);
    toast(
      lang === 'bn'
        ? 'মোবাইলের SMS অ্যাপ খোলা হচ্ছে — অনুগ্রহ করে নিজে Send চাপুন।'
        : 'Opening default SMS app — please tap Send manually.',
      'info'
    );
  };

  const handleOpenWhatsApp = async () => {
    if (!message.trim()) return toast(lang === 'bn' ? 'মেসেজ লিখুন' : 'Please enter a message', 'error');
    openWhatsAppComposer(mobile, message);
    const entry = await logMessage({
      channel: 'whatsapp',
      templateId,
      customerId: smsTarget.customerId,
      customerName: smsTarget.customerName,
      mobile: phoneInfo.valid ? phoneInfo.local : mobile,
      orderId: smsTarget.order?.id,
      message,
      encoding: seg.encoding,
      segments: seg.segments,
      status: 'composer_opened',
    });
    setLastLogId(entry.id);
    setShowFallback(true);
  };

  const handleCopyMessage = async () => {
    const ok = await copyToClipboard(message);
    if (ok) toast(lang === 'bn' ? 'মেসেজ কপি হয়েছে' : 'Message copied');
  };

  const handleCopyNumber = async () => {
    const ok = await copyToClipboard(phoneInfo.valid ? phoneInfo.local : mobile);
    if (ok) toast(lang === 'bn' ? 'মোবাইল নম্বর কপি হয়েছে' : 'Mobile number copied');
  };

  const handleMarkSent = async () => {
    if (!lastLogId) {
      const entry = await logMessage({
        channel,
        templateId,
        customerId: smsTarget.customerId,
        customerName: smsTarget.customerName,
        mobile: phoneInfo.valid ? phoneInfo.local : mobile,
        orderId: smsTarget.order?.id,
        message,
        encoding: seg.encoding,
        segments: seg.segments,
        status: 'marked_sent',
      });
      setLastLogId(entry.id);
    } else {
      await updateMessageStatus(lastLogId, 'marked_sent');
    }
    toast(lang === 'bn' ? 'পাঠানো হয়েছে হিসেবে চিহ্নিত করা হয়েছে' : 'Manually marked as sent');
  };

  return (
    <Modal
      open={!!smsTarget}
      onClose={closeSMSModal}
      title={lang === 'bn' ? 'এসএমএস ও হোয়াটসঅ্যাপ কম্পোজার' : 'SMS & WhatsApp Composer'}
      subtitle={`${smsTarget.customerName}${smsTarget.order ? ` · ${smsTarget.order.id}` : ''}`}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={closeSMSModal}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handleMarkSent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{lang === 'bn' ? 'পাঠানো হয়েছে চিহ্নিত করুন' : 'Mark as Sent'}</span>
          </button>
          {channel === 'sms' ? (
            <button
              type="button"
              onClick={handleOpenSMS}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#E5B732]" />
              <span>{lang === 'bn' ? 'SMS অ্যাপে খুলুন' : 'Open SMS App'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'bn' ? 'WhatsApp খুলুন' : 'Open WhatsApp'}</span>
            </button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {/* Channel switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/70 w-fit">
          <button
            type="button"
            onClick={() => setChannel('sms')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              channel === 'sms' ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-[#E5B732] shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'মোবাইল সিম SMS' : 'SIM SMS'}</span>
          </button>
          <button
            type="button"
            onClick={() => setChannel('whatsapp')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              channel === 'whatsapp' ? 'bg-white dark:bg-[#0B1F3A] text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Mobile number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'কাস্টমারের মোবাইল নম্বর (BD)' : 'Customer Mobile (BD)'}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
              />
            </div>
            {mobile && (
              <p className={`text-[11px] mt-1 flex items-center gap-1 ${phoneInfo.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {phoneInfo.valid ? (
                  <>✓ {lang === 'bn' ? 'সঠিক বাংলাদেশী নম্বর:' : 'Valid BD number:'} {channel === 'whatsapp' ? phoneInfo.e164 : phoneInfo.local}</>
                ) : (
                  <><AlertCircle className="w-3 h-3" /> {lang === 'bn' ? 'সঠিক নম্বর দিন (01XXXXXXXXX)' : 'Check format (01XXXXXXXXX or +8801XXXXXXXXX)'}</>
                )}
              </p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'টেমপ্লেট' : 'Template'}
              </label>
              <select
                value={templateId}
                onChange={(e) => applyTemplate(e.target.value as SMSTemplateId, tplLang)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
              >
                {smsTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {lang === 'bn' ? t.titleBn : t.titleEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'ভাষা' : 'Lang'}
              </label>
              <select
                value={tplLang}
                onChange={(e) => applyTemplate(templateId, e.target.value as 'bn' | 'en')}
                className="w-full px-2 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
              >
                <option value="bn">বাংলা</option>
                <option value="en">EN</option>
              </select>
            </div>
          </div>
        </div>

        {/* Message Editor */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? 'মেসেজ প্রিভিউ ও সম্পাদনা' : 'Message Preview & Edit'}
            </label>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {seg.length} chars · {seg.encoding} · {seg.segments} {lang === 'bn' ? 'সেগমেন্ট' : seg.segments === 1 ? 'segment' : 'segments'}
            </div>
          </div>
          <textarea
            rows={7}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2.5 text-sm leading-relaxed rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {channel === 'sms'
              ? lang === 'bn'
                ? 'কোনো SMS Gateway লাগে না — আপনার মোবাইলের সিম থেকে SMS অ্যাপের মাধ্যমে পাঠানো হবে। স্বাভাবিক অপারেটর চার্জ প্রযোজ্য। (Unicode বাংলা: ৭০ অক্ষর / ১ম SMS, ৬৭ অক্ষর / পরবর্তী SMS; GSM-7 ইংরেজি: ১৬০ / ১৫৩ অক্ষর)।'
                : 'No SMS gateway required — opens your phone’s default SMS app using your SIM card. Actual charges depend on your mobile operator (Unicode: 70/67 chars per segment; GSM-7: 160/153 chars).'
              : lang === 'bn'
                ? 'কোনো পেইড WhatsApp API লাগে না — প্রিফিলড মেসেজসহ WhatsApp খুলবে এবং আপনি নিজে Send চাপবেন।'
                : 'No paid WhatsApp API required — opens WhatsApp with your message prefilled so you can tap Send manually.'}
          </p>
        </div>

        {/* Fallback copy / open tools */}
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {showFallback
              ? lang === 'bn'
                ? 'SMS অ্যাপ না খুললে নিচের বাটন ব্যবহার করুন (অ্যাপ খোলা মানে পাঠানো নিশ্চিত নয়):'
                : 'If your device did not open the messaging app, use these options:'
              : lang === 'bn'
                ? 'দ্রুত কপি বিকল্প:'
                : 'Quick copy options:'}
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'মেসেজ কপি' : 'Copy Message'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'নম্বর কপি' : 'Copy Number'}</span>
            </button>
            <a
              href={buildSMSUri(mobile, message)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'মেসেজিং অ্যাপ' : 'Messaging App'}</span>
            </a>
          </div>
        </div>
      </div>
    </Modal>
  );
};
