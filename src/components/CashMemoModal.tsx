import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Modal } from './Modal';
import { useApp } from './AppContext';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';

export const CashMemoModal: React.FC = () => {
  const { memoOrder, closeCashMemo, settings, lang } = useApp();
  const rs = settings.receiptSettings;

  const [copyType, setCopyType] = useState<'customer' | 'shop'>('customer');
  const [paperSize, setPaperSize] = useState<'A4' | 'A5' | 'thermal'>(rs.defaultPaperSize || 'A4');
  const [includeMeasurements, setIncludeMeasurements] = useState(rs.includeMeasurementsByDefault);

  if (!memoOrder) return null;

  const sym = settings.currencySymbol;
  const memoNo = `MEMO-${memoOrder.id.replace('KEYA-', '')}`;

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    const isThermal = paperSize === 'thermal';
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: isThermal ? [80, 190] : paperSize === 'A5' ? 'a5' : 'a4',
    });

    const w = doc.internal.pageSize.getWidth();
    const margin = isThermal ? 5 : 14;
    let y = isThermal ? 10 : 18;

    doc.setFontSize(isThermal ? 11 : 16);
    doc.setTextColor(11, 31, 58);
    doc.text(settings.shopName, w / 2, y, { align: 'center' });
    y += 5;

    if (rs.showAddress) {
      doc.setFontSize(isThermal ? 7 : 9);
      doc.setTextColor(70, 80, 95);
      doc.text(settings.shopAddress, w / 2, y, { align: 'center', maxWidth: w - margin * 2 });
      y += isThermal ? 6 : 6;
    }
    if (rs.showMobile) {
      doc.text(`Mobile: ${settings.shopMobile}`, w / 2, y, { align: 'center' });
      y += 6;
    }

    doc.setDrawColor(212, 160, 23);
    doc.line(margin, y, w - margin, y);
    y += 6;

    doc.setFontSize(isThermal ? 8 : 10);
    doc.setTextColor(11, 31, 58);
    doc.text(`${copyType === 'customer' ? 'CUSTOMER COPY' : 'SHOP COPY'}  |  ${memoNo}`, margin, y);
    y += 5;
    doc.setFontSize(isThermal ? 7.5 : 9);
    doc.text(`Order ID: ${memoOrder.id}`, margin, y);
    doc.text(`Date: ${formatDateDisplay(memoOrder.orderDate)}`, w - margin, y, { align: 'right' });
    y += 5;
    doc.text(`Customer: ${memoOrder.customerName}`, margin, y);
    y += 5;
    doc.text(`Mobile: ${memoOrder.customerMobile}`, margin, y);
    doc.text(`Delivery: ${formatDateDisplay(memoOrder.deliveryDate)}`, w - margin, y, { align: 'right' });
    y += 7;

    doc.setDrawColor(180, 190, 200);
    doc.line(margin, y, w - margin, y);
    y += 5;
    doc.text('Item', margin, y);
    doc.text('Qty', w - (isThermal ? 32 : 48), y);
    doc.text('Amount', w - margin, y, { align: 'right' });
    y += 4;
    doc.line(margin, y, w - margin, y);
    y += 5;

    for (const it of memoOrder.items) {
      doc.text(`${it.garmentNameEn}`, margin, y);
      doc.text(`${it.quantity}`, w - (isThermal ? 32 : 48), y);
      doc.text(`${it.lineTotal.toFixed(0)} BDT`, w - margin, y, { align: 'right' });
      y += 5;
    }

    y += 2;
    doc.line(margin, y, w - margin, y);
    y += 6;
    doc.text(`Discount: ${memoOrder.discount.toFixed(0)} BDT`, w - margin, y, { align: 'right' });
    y += 5;
    doc.setFontSize(isThermal ? 9 : 11);
    doc.text(`Total: ${memoOrder.totalAmount.toFixed(0)} BDT`, w - margin, y, { align: 'right' });
    y += 5;
    doc.setFontSize(isThermal ? 8 : 10);
    doc.text(`Paid (${memoOrder.paymentMethod}): ${memoOrder.paidAmount.toFixed(0)} BDT`, w - margin, y, { align: 'right' });
    y += 5;
    doc.setTextColor(180, 40, 40);
    doc.text(`Due: ${memoOrder.dueAmount.toFixed(0)} BDT`, w - margin, y, { align: 'right' });
    y += 10;

    doc.setTextColor(70, 80, 95);
    doc.setFontSize(isThermal ? 7 : 8.5);
    if (memoOrder.specialInstructions) {
      doc.text(`Note: ${memoOrder.specialInstructions}`, margin, y, { maxWidth: w - margin * 2 });
      y += 8;
    }
    doc.text(rs.footerNoteEn, w / 2, y, { align: 'center', maxWidth: w - margin * 2 });
    if (rs.showSignature) {
      y += 16;
      doc.line(w - margin - 40, y, w - margin, y);
      doc.text('Authorized Signature', w - margin - 20, y + 4, { align: 'center' });
    }

    doc.save(`${memoNo}_${copyType}.pdf`);
  };

  return (
    <Modal
      open={!!memoOrder}
      onClose={closeCashMemo}
      title={lang === 'bn' ? 'ক্যাশ মেমো ও রশিদ' : 'Cash Memo & Receipt'}
      subtitle={`${memoNo} · ${memoOrder.id}`}
      size="xl"
      footer={
        <>
          <button
            type="button"
            onClick={closeCashMemo}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-[#0B1F3A] dark:border-[#E5B732] text-[#0B1F3A] dark:text-[#E5B732] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'bn' ? 'PDF ডাউনলোড' : 'Download PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B1F3A] text-white hover:bg-[#193B68] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#E5B732]" />
            <span>{lang === 'bn' ? 'প্রিন্ট করুন' : 'Print Memo'}</span>
          </button>
        </>
      }
    >
      {/* Controls */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setCopyType('customer')}
            className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
              copyType === 'customer' ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-[#E5B732] shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'bn' ? 'কাস্টমার কপি' : 'Customer Copy'}
          </button>
          <button
            type="button"
            onClick={() => setCopyType('shop')}
            className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
              copyType === 'shop' ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-[#E5B732] shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {lang === 'bn' ? 'শপ কপি' : 'Shop Copy'}
          </button>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value as 'A4' | 'A5' | 'thermal')}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
          >
            <option value="A4">A4 Print</option>
            <option value="A5">A5 Print</option>
            <option value="thermal">Thermal 80mm</option>
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeMeasurements}
              onChange={(e) => setIncludeMeasurements(e.target.checked)}
              className="accent-[#D4A017]"
            />
            <span>{lang === 'bn' ? 'মাপসহ দেখান' : 'Include measurements'}</span>
          </label>
        </div>
      </div>

      {/* Printable Receipt Paper */}
      <div
        className={`print-surface mx-auto bg-white text-slate-900 border border-slate-200 rounded-xl p-6 shadow-sm ${
          paperSize === 'thermal' ? 'max-w-[320px] print-thermal text-xs p-4' : paperSize === 'A5' ? 'max-w-[520px] print-a5' : 'max-w-2xl'
        }`}
      >
        {/* Header */}
        <div className="flex flex-col items-center text-center border-b-2 border-[#D4A017] pb-4 mb-4">
          {rs.showLogo && settings.shopLogo && (
            <img
              src={settings.shopLogo}
              alt={settings.shopName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover mb-2 border-2 border-[#D4A017]"
            />
          )}
          <h2 className="text-xl font-bold text-[#0B1F3A] tracking-tight">{settings.shopName}</h2>
          <p className="text-sm text-[#0B1F3A]/80 font-medium">{settings.shopNameBn}</p>
          {rs.showAddress && <p className="text-xs text-slate-600 mt-0.5">{settings.shopAddress}</p>}
          {rs.showMobile && <p className="text-xs font-mono text-slate-700 mt-0.5">{settings.shopMobile}</p>}
          <span className="mt-2 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide bg-[#0B1F3A] text-[#E5B732] rounded">
            {copyType === 'customer' ? (lang === 'bn' ? 'কাস্টমার কপি' : 'Customer Copy') : (lang === 'bn' ? 'শপ কপি' : 'Shop Copy')}
          </span>
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs mb-4">
          <div>
            <span className="text-slate-500">{lang === 'bn' ? 'মেমো নং:' : 'Memo No:'}</span>{' '}
            <strong className="font-mono">{memoNo}</strong>
          </div>
          <div className="text-right">
            <span className="text-slate-500">{lang === 'bn' ? 'অর্ডার আইডি:' : 'Order ID:'}</span>{' '}
            <strong className="font-mono">{memoOrder.id}</strong>
          </div>
          <div>
            <span className="text-slate-500">{lang === 'bn' ? 'নাম:' : 'Customer:'}</span>{' '}
            <strong>{memoOrder.customerName}</strong>
          </div>
          <div className="text-right">
            <span className="text-slate-500">{lang === 'bn' ? 'অর্ডারের তারিখ:' : 'Order Date:'}</span>{' '}
            <span className="font-mono">{formatDateDisplay(memoOrder.orderDate)}</span>
          </div>
          <div>
            <span className="text-slate-500">{lang === 'bn' ? 'মোবাইল:' : 'Mobile:'}</span>{' '}
            <span className="font-mono">{memoOrder.customerMobile}</span>
          </div>
          <div className="text-right">
            <span className="text-slate-500">{lang === 'bn' ? 'ডেলিভারি:' : 'Delivery:'}</span>{' '}
            <strong className="font-mono text-[#0B1F3A]">{formatDateDisplay(memoOrder.deliveryDate)}</strong>
          </div>
          {memoOrder.customerAddress && (
            <div className="col-span-2">
              <span className="text-slate-500">{lang === 'bn' ? 'ঠিকানা:' : 'Address:'}</span>{' '}
              <span>{memoOrder.customerAddress}</span>
            </div>
          )}
        </div>

        {/* Items Table */}
        <table className="w-full text-xs border-collapse mb-4">
          <thead>
            <tr className="border-y border-slate-300 bg-slate-50">
              <th className="py-2 px-1 text-left font-semibold">{lang === 'bn' ? 'পোশাকের বিবরণ' : 'Garment'}</th>
              <th className="py-2 px-1 text-center font-semibold">{lang === 'bn' ? 'সংখ্যা' : 'Qty'}</th>
              <th className="py-2 px-1 text-right font-semibold">{lang === 'bn' ? 'মজুরি' : 'Rate'}</th>
              <th className="py-2 px-1 text-right font-semibold">{lang === 'bn' ? 'মোট' : 'Total'}</th>
            </tr>
          </thead>
          <tbody>
            {memoOrder.items.map((it) => (
              <React.Fragment key={it.id}>
                <tr className="border-b border-slate-100">
                  <td className="py-2 px-1">
                    <div className="font-medium text-slate-900">
                      {lang === 'bn' ? it.garmentNameBn : it.garmentNameEn}
                    </div>
                    {it.additionalCharge > 0 && (
                      <div className="text-[10px] text-slate-500">
                        {lang === 'bn' ? 'অতিরিক্ত:' : 'Extra:'} {formatCurrency(it.additionalCharge, sym)}
                      </div>
                    )}
                    {it.instructions && (
                      <div className="text-[10px] text-slate-500">{it.instructions}</div>
                    )}
                  </td>
                  <td className="py-2 px-1 text-center font-mono tabular-nums">{it.quantity}</td>
                  <td className="py-2 px-1 text-right font-mono tabular-nums">{formatCurrency(it.sewingCharge, sym)}</td>
                  <td className="py-2 px-1 text-right font-mono tabular-nums font-medium">{formatCurrency(it.lineTotal, sym)}</td>
                </tr>
                {includeMeasurements && it.measurementSnapshot && Object.keys(it.measurementSnapshot).length > 0 && (
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <td colSpan={4} className="py-1.5 px-2 text-[10px] text-slate-600 font-mono">
                      {Object.entries(it.measurementSnapshot)
                        .filter(([, v]) => v > 0)
                        .map(([k, v]) => `${k}: ${v}${it.measurementUnit === 'cm' ? 'cm' : '"'}`)
                        .join(' · ')}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-4">
          <div className="w-56 space-y-1 text-xs">
            {memoOrder.discount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>{lang === 'bn' ? 'ছাড় (Discount):' : 'Discount:'}</span>
                <span className="font-mono tabular-nums">- {formatCurrency(memoOrder.discount, sym)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm text-[#0B1F3A] border-t border-slate-300 pt-1">
              <span>{lang === 'bn' ? 'সর্বমোট:' : 'Total Amount:'}</span>
              <span className="font-mono tabular-nums">{formatCurrency(memoOrder.totalAmount, sym)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>{lang === 'bn' ? `জমা (${memoOrder.paymentMethod}):` : `Paid (${memoOrder.paymentMethod}):`}</span>
              <span className="font-mono tabular-nums">{formatCurrency(memoOrder.paidAmount, sym)}</span>
            </div>
            <div className="flex justify-between font-bold text-rose-600 border-t border-dashed border-slate-300 pt-1">
              <span>{lang === 'bn' ? 'বাকি (Due):' : 'Due Amount:'}</span>
              <span className="font-mono tabular-nums">{formatCurrency(memoOrder.dueAmount, sym)}</span>
            </div>
          </div>
        </div>

        {memoOrder.specialInstructions && (
          <p className="text-[11px] text-slate-600 border-t border-slate-200 pt-2 mb-3">
            <strong>{lang === 'bn' ? 'বিশেষ নির্দেশনা:' : 'Special Note:'}</strong> {memoOrder.specialInstructions}
          </p>
        )}

        {/* Footer & Signature */}
        <div className="border-t border-slate-200 pt-4 mt-4 flex items-end justify-between gap-4">
          <p className="text-[10px] text-slate-500 max-w-[65%] leading-relaxed">
            {lang === 'bn' ? rs.footerNoteBn : rs.footerNoteEn}
          </p>
          {rs.showSignature && (
            <div className="text-center shrink-0">
              <div className="w-28 border-b border-slate-500 mb-1 h-7" />
              <span className="text-[10px] font-medium text-slate-600">
                {lang === 'bn' ? 'কর্তৃপক্ষের স্বাক্ষর' : 'Authorized Signature'}
              </span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
