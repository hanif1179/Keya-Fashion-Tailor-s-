import React, { useMemo, useState } from 'react';
import { Compass, Edit2, Plus, Ruler, Trash2 } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { GarmentIllustration } from '../components/GarmentIllustration';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GarmentCategory, GarmentCategoryGroup } from '../types';
import { CUSTOM_FIELDS } from '../data/garments';
import { formatCurrency, generateUid } from '../utils/formatters';

export const GarmentsPage: React.FC = () => {
  const {
    garmentCategories,
    saveGarmentCategory,
    removeGarmentCategory,
    settings,
    lang,
    setPage,
    setPreselectedPatternData,
    toast,
  } = useApp();

  const [group, setGroup] = useState<'all' | GarmentCategoryGroup>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GarmentCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GarmentCategory | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [catGroup, setCatGroup] = useState<GarmentCategoryGroup>('women');
  const [defaultRate, setDefaultRate] = useState('450');

  const sym = settings.currencySymbol;

  const filtered = useMemo(
    () => (group === 'all' ? garmentCategories : garmentCategories.filter((g) => g.group === group)),
    [garmentCategories, group]
  );

  const openAdd = () => {
    setEditing(null);
    setNameEn('');
    setNameBn('');
    setCatGroup('women');
    setDefaultRate('500');
    setFormOpen(true);
  };

  const openEdit = (g: GarmentCategory) => {
    setEditing(g);
    setNameEn(g.nameEn);
    setNameBn(g.nameBn);
    setCatGroup(g.group);
    setDefaultRate(String(g.defaultRate));
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;
    const rec: GarmentCategory = editing
      ? {
          ...editing,
          nameEn: nameEn.trim(),
          nameBn: nameBn.trim() || nameEn.trim(),
          group: catGroup,
          defaultRate: Math.max(0, Number(defaultRate) || 0),
        }
      : {
          id: generateUid('garment'),
          nameEn: nameEn.trim(),
          nameBn: nameBn.trim() || nameEn.trim(),
          group: catGroup,
          defaultRate: Math.max(0, Number(defaultRate) || 0),
          illustrationKey: 'custom',
          hasPatternBlock: false,
          measurementFields: CUSTOM_FIELDS,
          isCustom: true,
        };
    await saveGarmentCategory(rec);
    setFormOpen(false);
    toast(lang === 'bn' ? 'পোশাকের ধরন সংরক্ষিত হয়েছে' : 'Garment category saved');
  };

  const groupLabels: Array<{ key: 'all' | GarmentCategoryGroup; bn: string; en: string }> = [
    { key: 'all', bn: 'সব পোশাক', en: 'All' },
    { key: 'women', bn: 'মহিলাদের পোশাক', en: 'Women' },
    { key: 'men', bn: 'পুরুষদের পোশাক', en: 'Men' },
    { key: 'children', bn: 'শিশুদের পোশাক', en: 'Children' },
    { key: 'other', bn: 'অন্যান্য', en: 'Other' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'পোশাকের ধরন ও ক্যাটালগ' : 'Garment Categories'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? `মোট ${garmentCategories.length} ধরনের পোশাক (অ্যাডমিন নতুন ধরন যোগ, সম্পাদনা ও মুছতে পারবেন)`
              : `${garmentCategories.length} garment types with dynamic measurement templates`}
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#193B68] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#E5B732]" />
          <span>{lang === 'bn' ? 'নতুন পোশাক যোগ করুন' : 'Add Category'}</span>
        </button>
      </div>

      {/* Segmented filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {groupLabels.map((g) => (
          <button
            key={g.key}
            type="button"
            onClick={() => setGroup(g.key)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              group === g.key
                ? 'bg-[#0B1F3A] text-[#E5B732]'
                : 'bg-white dark:bg-[#0D213D] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#D4A017]'
            }`}
          >
            {lang === 'bn' ? g.bn : g.en}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {filtered.map((g) => (
          <div
            key={g.id}
            className="rounded-xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 flex flex-col justify-between gap-3 hover:border-[#D4A017] transition-colors"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-[#09192F] text-[#0B1F3A] dark:text-[#E5B732] flex items-center justify-center">
                  <GarmentIllustration type={g.illustrationKey} className="w-10 h-10" />
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(g)}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(g)}
                    className="p-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  </button>
                </div>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white truncate">
                {lang === 'bn' ? g.nameBn : g.nameEn}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {lang === 'bn' ? g.nameEn : g.nameBn}
              </p>
              <p className="text-xs font-mono font-semibold text-[#B8870B] dark:text-[#E5B732] mt-1">
                {formatCurrency(g.defaultRate, sym)} · {g.measurementFields.length} {lang === 'bn' ? 'মাপ' : 'fields'}
              </p>
            </div>

            <div className="flex gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPage('measurements')}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Ruler className="w-3 h-3" />
                {lang === 'bn' ? 'মাপ' : 'Measure'}
              </button>
              {g.patternType && (
                <button
                  type="button"
                  onClick={() => {
                    setPreselectedPatternData({ garmentId: g.patternType });
                    setPage('patterns');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 text-[11px] font-semibold rounded-md bg-[#0B1F3A] text-[#E5B732] hover:bg-[#193B68] cursor-pointer"
                >
                  <Compass className="w-3 h-3" />
                  {lang === 'bn' ? 'প্যাটার্ন' : 'Pattern'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? (lang === 'bn' ? 'পোশাকের ধরন সম্পাদনা' : 'Edit Garment') : (lang === 'bn' ? 'নতুন পোশাকের ধরন যোগ করুন' : 'Add Garment Category')}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer">
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" form="garment-form" className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">
              {lang === 'bn' ? 'সংরক্ষণ' : 'Save'}
            </button>
          </>
        }
      >
        <form id="garment-form" onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'ইংরেজি নাম *' : 'English Name *'}</label>
            <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'বাংলা নাম' : 'Bengali Name'}</label>
            <input value={nameBn} onChange={(e) => setNameBn(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'গ্রুপ' : 'Group'}</label>
            <select value={catGroup} onChange={(e) => setCatGroup(e.target.value as GarmentCategoryGroup)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              <option value="women">{lang === 'bn' ? 'মহিলা' : 'Women'}</option>
              <option value="men">{lang === 'bn' ? 'পুরুষ' : 'Men'}</option>
              <option value="children">{lang === 'bn' ? 'শিশু' : 'Children'}</option>
              <option value="other">{lang === 'bn' ? 'অন্যান্য' : 'Other'}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{lang === 'bn' ? 'ডিফল্ট সেলাই মজুরি' : 'Default Sewing Charge'}</label>
            <input type="number" min="0" value={defaultRate} onChange={(e) => setDefaultRate(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'পোশাকের ধরন মুছে ফেলবেন?' : 'Remove Garment Category?'}
        message={`"${deleteTarget?.nameEn}" (${deleteTarget?.nameBn})`}
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeGarmentCategory(deleteTarget.id);
            toast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Category removed', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
