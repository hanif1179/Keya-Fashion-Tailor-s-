import React, { useMemo, useState } from 'react';
import { Compass, Plus, Save, Trash2 } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CustomFieldEntry, MeasurementBasis, MeasurementProfile, MeasurementUnit } from '../types';
import { convertUnit, parseMeasurementInput, toFractionLabel } from '../utils/formatters';

export const MeasurementsPage: React.FC = () => {
  const {
    customers,
    garmentCategories,
    measurements,
    settings,
    lang,
    saveMeasurement,
    removeMeasurement,
    setPreselectedPatternData,
    setPage,
    toast,
  } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<string>(customers[0]?.id || '');
  const [garmentId, setGarmentId] = useState<string>(garmentCategories[0]?.id || 'kameez');
  const [profileName, setProfileName] = useState('');
  const [unit, setUnit] = useState<MeasurementUnit>(settings.measurementUnit || 'inch');
  const [basis, setBasis] = useState<MeasurementBasis>('body');
  const [rawInputs, setRawInputs] = useState<Record<string, string>>({});
  const [customFields, setCustomFields] = useState<CustomFieldEntry[]>([]);
  const [newCustomLabel, setNewCustomLabel] = useState('');
  const [newCustomValue, setNewCustomValue] = useState('');
  const [notes, setNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MeasurementProfile | null>(null);
  const [filterCustomer, setFilterCustomer] = useState('');

  const selectedGarment = useMemo(
    () => garmentCategories.find((g) => g.id === garmentId) || garmentCategories[0],
    [garmentCategories, garmentId]
  );

  const handleSwitchUnit = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    const converted: Record<string, string> = {};
    for (const [k, raw] of Object.entries(rawInputs)) {
      const parsed = parseMeasurementInput(raw);
      if (parsed !== null) {
        converted[k] = String(convertUnit(parsed, unit, nextUnit));
      } else {
        converted[k] = raw;
      }
    }
    setRawInputs(converted);
    setUnit(nextUnit);
  };

  const loadProfileForEdit = (p: MeasurementProfile) => {
    setEditingId(p.id);
    setCustomerId(p.customerId);
    setGarmentId(p.garmentId);
    setProfileName(p.profileName);
    setUnit(p.unit);
    setBasis(p.basis);
    const inputs: Record<string, string> = {};
    for (const [k, v] of Object.entries(p.values)) {
      inputs[k] = String(v);
    }
    setRawInputs(inputs);
    setCustomFields(p.customFields || []);
    setNotes(p.notes || '');
  };

  const reuseProfile = (p: MeasurementProfile) => {
    loadProfileForEdit(p);
    setEditingId(null); // Save as new profile
    setProfileName(`${p.profileName} (Copy)`);
    toast(lang === 'bn' ? 'আগের মাপ লোড হয়েছে — নতুন করে সেভ করুন' : 'Previous measurements loaded for reuse', 'info');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      toast(lang === 'bn' ? 'একজন কাস্টমার নির্বাচন করুন' : 'Please select a customer', 'error');
      return;
    }
    if (!selectedGarment) return;

    const values: Record<string, number> = {};
    for (const field of selectedGarment.measurementFields) {
      const raw = rawInputs[field.key];
      if (!raw || !raw.trim()) continue;
      const parsed = parseMeasurementInput(raw);
      if (parsed === null) {
        toast(
          lang === 'bn'
            ? `${field.labelBn} এর মাপ সঠিক নয় (দশমিক বা ভগ্নাংশ যেমন 38 1/2 লিখুন)`
            : `Invalid input for ${field.labelEn} (use decimal or fraction like 38 1/2)`,
          'error'
        );
        return;
      }
      const inInch = unit === 'cm' ? parsed / 2.54 : parsed;
      if (inInch < field.minInch || inInch > field.maxInch) {
        toast(
          lang === 'bn'
            ? `${field.labelBn} এর মাপ সীমার বাইরে (${field.minInch}"–${field.maxInch}")`
            : `${field.labelEn} is out of expected range (${field.minInch}"–${field.maxInch}")`,
          'error'
        );
        return;
      }
      values[field.key] = parsed;
    }

    if (Object.keys(values).length === 0) {
      toast(lang === 'bn' ? 'অন্তত একটি মাপ লিখুন' : 'Enter at least one measurement', 'error');
      return;
    }

    const cust = customers.find((c) => c.id === customerId);
    await saveMeasurement({
      id: editingId || undefined,
      customerId,
      customerName: cust?.name || '',
      garmentId: selectedGarment.id,
      garmentNameEn: selectedGarment.nameEn,
      garmentNameBn: selectedGarment.nameBn,
      profileName: profileName.trim() || `${lang === 'bn' ? selectedGarment.nameBn : selectedGarment.nameEn} মাপ`,
      unit,
      basis,
      values,
      customFields,
      notes: notes.trim(),
    });
    setEditingId(null);
    setProfileName('');
    toast(lang === 'bn' ? 'মাপ প্রোফাইল সংরক্ষিত হয়েছে' : 'Measurement profile saved');
  };

  const handleAddCustomField = () => {
    const val = parseMeasurementInput(newCustomValue);
    if (!newCustomLabel.trim() || val === null) return;
    setCustomFields((prev) => [...prev, { label: newCustomLabel.trim(), value: val }]);
    setNewCustomLabel('');
    setNewCustomValue('');
  };

  const filteredProfiles = useMemo(
    () => (filterCustomer ? measurements.filter((m) => m.customerId === filterCustomer) : measurements),
    [measurements, filterCustomer]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'মাপ ব্যবস্থাপনা (Measurement Management)' : 'Measurement Management'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'ইঞ্চি / সেন্টিমিটার ও ভগ্নাংশ ইনপুট (যেমন 38 1/2) সমর্থন করে'
              : 'Supports inches, cm, decimal and fractional inch inputs (e.g. 38 1/2)'}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
          <button
            type="button"
            onClick={() => handleSwitchUnit('inch')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${unit === 'inch' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}
          >
            Inch (")
          </button>
          <button
            type="button"
            onClick={() => handleSwitchUnit('cm')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${unit === 'cm' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}
          >
            CM
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Measurement Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'কাস্টমার নির্বাচন *' : 'Customer *'}
              </label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="">{lang === 'bn' ? '-- কাস্টমার --' : '-- Select Customer --'}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.mobile})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'পোশাকের ধরন *' : 'Garment Type *'}
              </label>
              <select
                value={garmentId}
                onChange={(e) => {
                  setGarmentId(e.target.value);
                  setRawInputs({});
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                {garmentCategories.map((g) => (
                  <option key={g.id} value={g.id}>
                    {lang === 'bn' ? `${g.nameBn} (${g.nameEn})` : `${g.nameEn} (${g.nameBn})`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'প্রোফাইল নাম' : 'Profile Name'}
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder={lang === 'bn' ? 'যেমন: ঈদ কামিজ ২০২৬' : 'e.g. Regular Kameez'}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {lang === 'bn' ? 'মাপের ধরন' : 'Measurement Basis'}
              </label>
              <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#09192F] border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setBasis('body')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${basis === 'body' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  {lang === 'bn' ? 'শরীরের মাপ (Body)' : 'Body'}
                </button>
                <button
                  type="button"
                  onClick={() => setBasis('finished')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${basis === 'finished' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}
                >
                  {lang === 'bn' ? 'তৈরি পোশাক (Finished)' : 'Finished'}
                </button>
              </div>
            </div>
          </div>

          {/* Dynamic Garment Fields */}
          {selectedGarment && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              {selectedGarment.measurementFields.map((f) => {
                const parsed = parseMeasurementInput(rawInputs[f.key] || '');
                return (
                  <div key={f.key}>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                      {lang === 'bn' ? f.labelBn : f.labelEn}
                    </label>
                    <p className="text-[10px] text-slate-400 truncate mb-1">
                      {lang === 'bn' ? f.labelEn : f.labelBn}
                    </p>
                    <input
                      type="text"
                      value={rawInputs[f.key] || ''}
                      onChange={(e) => setRawInputs((prev) => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder={unit === 'inch' ? `${f.defaultInch} or 38 1/2` : String(Math.round(f.defaultInch * 2.54 * 10) / 10)}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:ring-2 focus:ring-[#D4A017] focus:outline-none"
                    />
                    {unit === 'inch' && parsed !== null && parsed % 1 !== 0 && (
                      <p className="text-[10px] text-[#B8870B] dark:text-[#E5B732] font-mono mt-0.5">
                        ≈ {toFractionLabel(parsed)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Custom fields */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              {lang === 'bn' ? 'কাস্টম মাপ যোগ করুন' : 'Custom Measurement Fields'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCustomLabel}
                onChange={(e) => setNewCustomLabel(e.target.value)}
                placeholder={lang === 'bn' ? 'মাপের নাম (যেমন: সাইড কাট)' : 'Field label'}
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              />
              <input
                type="text"
                value={newCustomValue}
                onChange={(e) => setNewCustomValue(e.target.value)}
                placeholder={unit}
                className="w-24 px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              />
              <button
                type="button"
                onClick={handleAddCustomField}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {customFields.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customFields.map((cf, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800">
                    {cf.label}: {cf.value} {unit}
                    <button
                      type="button"
                      onClick={() => setCustomFields((prev) => prev.filter((_, idx) => idx !== i))}
                      className="text-rose-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              {lang === 'bn' ? 'নোট' : 'Notes'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#E5B732]" />
              <span>{editingId ? (lang === 'bn' ? 'আপডেট করুন' : 'Update Profile') : (lang === 'bn' ? 'মাপ সংরক্ষণ করুন' : 'Save Measurement')}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setRawInputs({});
                  setProfileName('');
                }}
                className="px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-600 cursor-pointer"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
            )}
          </div>
        </form>

        {/* Saved Profiles History */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {lang === 'bn' ? 'সংরক্ষিত মাপ ইতিহাস' : 'Saved Measurement Profiles'} ({filteredProfiles.length})
            </h2>
            <select
              value={filterCustomer}
              onChange={(e) => setFilterCustomer(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0D213D]"
            >
              <option value="">{lang === 'bn' ? 'সব কাস্টমার' : 'All Customers'}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {filteredProfiles.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-8 text-center text-xs text-slate-400">
              {lang === 'bn' ? 'কোনো মাপ সংরক্ষিত নেই।' : 'No measurement profiles saved yet.'}
            </div>
          ) : (
            <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
              {filteredProfiles.map((p) => (
                <div key={p.id} className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white truncate">{p.profileName}</h3>
                      <p className="text-xs text-slate-500 truncate">
                        {p.customerName || p.customerId} · {lang === 'bn' ? p.garmentNameBn : p.garmentNameEn} · {p.unit} · {p.basis}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300 leading-relaxed">
                    {Object.entries(p.values)
                      .slice(0, 8)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' · ')}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => loadProfileForEdit(p)}
                      className="px-2.5 py-1 text-xs font-medium rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => reuseProfile(p)}
                      className="px-2.5 py-1 text-xs font-medium rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {lang === 'bn' ? 'পুনরায় ব্যবহার' : 'Reuse'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreselectedPatternData({ garmentId: p.garmentId, measurement: p });
                        setPage('patterns');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-[#0B1F3A] text-[#E5B732] cursor-pointer"
                    >
                      <Compass className="w-3 h-3" />
                      {lang === 'bn' ? 'প্যাটার্ন' : 'Pattern'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="ml-auto p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'মাপ প্রোফাইল মুছে ফেলবেন?' : 'Delete Measurement Profile?'}
        message={deleteTarget?.profileName || ''}
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeMeasurement(deleteTarget.id);
            toast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Deleted', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
