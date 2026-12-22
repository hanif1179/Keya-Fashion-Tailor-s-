import React, { useState } from 'react';
import {
  Camera,
  Database,
  Download,
  Lock,
  Moon,
  Save,
  ShieldAlert,
  Smartphone,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../components/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  BackupPayload,
  clearBusinessData,
  exportBackupJSON,
  importBackupJSON,
} from '../db/database';
import { loadOptionalDemoData } from '../data/demoData';
import { compressImageFile, downloadTextFile } from '../utils/formatters';

export const SettingsPage: React.FC = () => {
  const { settings, lang, updateSettings, refreshAll, toast } = useApp();
  const [form, setForm] = useState(settings);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(form);
    toast(lang === 'bn' ? 'সেটিংস সংরক্ষিত হয়েছে' : 'Settings saved');
  };

  const handleLogoUpload = async (file?: File) => {
    if (!file) return;
    const dataUrl = await compressImageFile(file, 320, 0.8);
    setForm((p) => ({ ...p, shopLogo: dataUrl }));
  };

  const handleExportBackup = async () => {
    const payload = await exportBackupJSON();
    downloadTextFile(
      JSON.stringify(payload, null, 2),
      `keya_tailors_backup_${new Date().toISOString().slice(0, 10)}.json`
    );
    toast(lang === 'bn' ? 'সম্পূর্ণ ব্যাকআপ ডাউনলোড হয়েছে' : 'Full JSON backup downloaded');
  };

  const handleImportBackup = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      await importBackupJSON(parsed);
      await refreshAll();
      toast(lang === 'bn' ? 'ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!' : 'Backup restored successfully!');
    } catch {
      toast(lang === 'bn' ? 'অবৈধ ব্যাকআপ ফাইল' : 'Invalid backup JSON file', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'bn' ? 'সেটিংস ও ব্যাকআপ' : 'Settings & Backup'}
        </h1>
        <p className="text-xs text-slate-500">
          {lang === 'bn' ? 'দোকানের তথ্য, ভাষা, থিম, রশিদ, ব্যাকআপ ও অ্যান্ড্রয়েড APK গাইড' : 'Shop profile, language, theme, receipts, backup, PIN, and Android APK setup'}
        </p>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 space-y-5">
        <div className="flex items-center gap-4">
          <img
            src={form.shopLogo}
            alt="Logo"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#D4A017]"
          />
          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
            <Camera className="w-3.5 h-3.5" />
            {lang === 'bn' ? 'লোগো পরিবর্তন করুন' : 'Change Shop Logo'}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogoUpload(e.target.files?.[0])} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Shop Name (English)</label>
            <input value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">দোকানের নাম (বাংলা)</label>
            <input value={form.shopNameBn} onChange={(e) => setForm({ ...form, shopNameBn: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Address / ঠিকানা</label>
            <input value={form.shopAddress} onChange={(e) => setForm({ ...form, shopAddress: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Shop Mobile</label>
            <input value={form.shopMobile} onChange={(e) => setForm({ ...form, shopMobile: e.target.value })} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Currency Symbol</label>
            <input value={form.currencySymbol} onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Language / ভাষা</label>
            <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as 'bn' | 'en' })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              <option value="bn">বাংলা (Bengali)</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Default Measurement Unit</label>
            <select value={form.measurementUnit} onChange={(e) => setForm({ ...form, measurementUnit: e.target.value as 'inch' | 'cm' })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              <option value="inch">Inch (&quot;)</option>
              <option value="cm">Centimeter (cm)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Theme</label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm({ ...form, theme: 'light' })} className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${form.theme === 'light' ? 'bg-[#0B1F3A] text-[#E5B732] border-[#0B1F3A]' : 'border-slate-300 dark:border-slate-600'}`}>
                <Sun className="w-3.5 h-3.5" /> Light
              </button>
              <button type="button" onClick={() => setForm({ ...form, theme: 'dark' })} className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${form.theme === 'dark' ? 'bg-[#0B1F3A] text-[#E5B732] border-[#0B1F3A]' : 'border-slate-300 dark:border-slate-600'}`}>
                <Moon className="w-3.5 h-3.5" /> Dark
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1 flex items-center gap-1"><Lock className="w-3 h-3" /> Local Admin PIN (empty = off)</label>
            <input type="password" maxLength={8} inputMode="numeric" value={form.adminPin} onChange={(e) => setForm({ ...form, adminPin: e.target.value })} placeholder="e.g. 1234" className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
        </div>

        {/* Receipt options */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
          <h3 className="text-xs font-bold text-[#0B1F3A] dark:text-[#E5B732]">
            {lang === 'bn' ? 'ক্যাশ মেমো সেটিংস' : 'Receipt / Cash Memo Settings'}
          </h3>
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={form.receiptSettings.showLogo} onChange={(e) => setForm({ ...form, receiptSettings: { ...form.receiptSettings, showLogo: e.target.checked } })} className="accent-[#D4A017]" /> Show Logo
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={form.receiptSettings.showAddress} onChange={(e) => setForm({ ...form, receiptSettings: { ...form.receiptSettings, showAddress: e.target.checked } })} className="accent-[#D4A017]" /> Show Address
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={form.receiptSettings.showSignature} onChange={(e) => setForm({ ...form, receiptSettings: { ...form.receiptSettings, showSignature: e.target.checked } })} className="accent-[#D4A017]" /> Show Signature
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={form.receiptSettings.includeMeasurementsByDefault} onChange={(e) => setForm({ ...form, receiptSettings: { ...form.receiptSettings, includeMeasurementsByDefault: e.target.checked } })} className="accent-[#D4A017]" /> Show Measurements on Receipt
            </label>
          </div>
        </div>

        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] cursor-pointer">
          <Save className="w-4 h-4 text-[#E5B732]" />
          {lang === 'bn' ? 'সেটিংস সংরক্ষণ করুন' : 'Save Settings'}
        </button>
      </form>

      {/* Backup & Restore */}
      <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-[#D4A017]" />
          {lang === 'bn' ? 'ডাটাবেজ ব্যাকআপ, রিস্টোর ও ডেমো ডাটা' : 'Backup, Restore & Demo Data'}
        </h2>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleExportBackup} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-[#E5B732] cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export Full Backup (.json)
          </button>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
            <Upload className="w-3.5 h-3.5" /> Restore Backup (.json)
            <input type="file" accept=".json" className="hidden" onChange={(e) => handleImportBackup(e.target.files?.[0])} />
          </label>
          <button
            type="button"
            onClick={async () => {
              await loadOptionalDemoData();
              await refreshAll();
              toast(lang === 'bn' ? 'ডেমো ডাটা যুক্ত হয়েছে' : 'Optional demo data loaded');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#D4A017] text-[#B8870B] dark:text-[#E5B732] cursor-pointer"
          >
            Load Demo Data
          </button>
          <button type="button" onClick={() => setConfirmClear(true)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> Clear All Business Data
          </button>
        </div>
      </div>

      {/* Security & Android APK Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 space-y-2">
          <h3 className="text-sm font-bold flex items-center gap-2 text-[#0B1F3A] dark:text-white">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            {lang === 'bn' ? 'নিরাপত্তা ও লোকাল স্টোরেজ সীমাবদ্ধতা' : 'Local Security Notice'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {lang === 'bn'
              ? 'সব কাস্টমার তথ্য আপনার ডিভাইসের IndexedDB ডাটাবেজে সংরক্ষিত থাকে — অনুমতি ছাড়া কোনো সার্ভারে পাঠানো হয় না। তবে ব্রাউজার ক্যাশ মুছে ফেললে ডাটা হারাতে পারে; তাই নিয়মিত ব্যাকআপ (.json) ডাউনলোড করে নিরাপদে রাখুন। লোকাল অ্যাডমিন PIN প্রাথমিক সুরক্ষা দেয়, তবে এটি হার্ডওয়্যার এনক্রিপশন নয়।'
              : 'All customer records stay locally in your browser IndexedDB and are never uploaded externally. Clearing browser site data will remove local records, so export JSON backups regularly. Local Admin PIN provides casual screen lock only, not full device encryption.'}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 space-y-2">
          <h3 className="text-sm font-bold flex items-center gap-2 text-[#0B1F3A] dark:text-white">
            <Smartphone className="w-4 h-4 text-[#D4A017]" />
            Android APK (Capacitor) &amp; PWA
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono">
            npm run build → npx cap add android → npx cap sync android → npx cap open android.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            For native Android SMS, expose a lightweight Capacitor plugin or WebView bridge (<span className="font-mono">window.AndroidSMS.openComposer(number, body)</span>) launching <span className="font-mono">ACTION_SENDTO</span> with <span className="font-mono">smsto:</span> and <span className="font-mono">sms_body</span>. No <span className="font-mono">SEND_SMS</span> permission needed!
          </p>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title={lang === 'bn' ? 'সব ব্যবসায়িক ডাটা মুছে ফেলবেন?' : 'Clear All Business Data?'}
        message={
          lang === 'bn'
            ? 'কাস্টমার, অর্ডার, মাপ, পেমেন্ট, খরচ, স্টক ও কর্মচারী তালিকা স্থায়ীভাবে মুছে যাবে। আগে ব্যাকআপ নিয়েছেন তো?'
            : 'This permanently deletes all customers, orders, measurements, payments, expenses, inventory, and employees. Please export a backup first.'
        }
        lang={lang}
        onConfirm={async () => {
          await clearBusinessData();
          await refreshAll();
          toast(lang === 'bn' ? 'সব ডাটা মুছে ফেলা হয়েছে' : 'All business data cleared', 'info');
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
