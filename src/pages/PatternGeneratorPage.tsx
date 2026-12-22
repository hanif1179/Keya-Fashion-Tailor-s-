import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileDown,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../components/AppContext';
import {
  FabricType,
  FitType,
  MeasurementBasis,
  MeasurementUnit,
  PatternGarmentType,
  PatternSettings,
} from '../types';
import {
  buildPatternSVGString,
  DEFAULT_PATTERN_MEASUREMENTS_INCH,
  exportPatternPDF,
  generateGarmentPattern,
} from '../utils/patternEngine';
import { convertUnit, downloadTextFile } from '../utils/formatters';

const BLOCK_LABELS: Array<{ key: PatternGarmentType; en: string; bn: string }> = [
  { key: 'kameez', en: 'Kameez', bn: 'কামিজ' },
  { key: 'blouse', en: 'Blouse', bn: 'ব্লাউজ' },
  { key: 'tshirt', en: 'T-shirt', bn: 'টি-শার্ট' },
  { key: 'shirt', en: 'Shirt', bn: 'শার্ট' },
  { key: 'trouser', en: 'Trouser', bn: 'ট্রাউজার' },
  { key: 'skirt', en: 'Skirt', bn: 'স্কার্ট' },
];

const FIELD_LABELS: Record<string, { en: string; bn: string }> = {
  fullLength: { en: 'Full Length', bn: 'লম্বা' },
  blouseLength: { en: 'Blouse Length', bn: 'ব্লাউজ লম্বা' },
  bodyLength: { en: 'Body Length', bn: 'বডি লম্বা' },
  chest: { en: 'Chest', bn: 'বুক' },
  bust: { en: 'Bust', bn: 'বাস্ট' },
  waist: { en: 'Waist', bn: 'কোমর' },
  hip: { en: 'Hip', bn: 'হিপ' },
  shoulder: { en: 'Shoulder', bn: 'কাঁধ' },
  armhole: { en: 'Armhole', bn: 'বগল' },
  neck: { en: 'Neck', bn: 'গলা' },
  neckWidth: { en: 'Neck Width', bn: 'গলার চওড়া' },
  frontNeckDepth: { en: 'Front Neck Depth', bn: 'সামনের গলা' },
  backNeckDepth: { en: 'Back Neck Depth', bn: 'পিছনের গলা' },
  sleeveLength: { en: 'Sleeve Length', bn: 'হাতার লম্বা' },
  sleeveOpening: { en: 'Sleeve Opening', bn: 'হাতার মুখ' },
  upperArm: { en: 'Upper Arm', bn: 'বাহু' },
  cuff: { en: 'Cuff', bn: 'কাফ' },
  bottomWidth: { en: 'Bottom Width', bn: 'ঘের / নিচের চওড়া' },
  bottomRound: { en: 'Bottom Round', bn: 'নিচের ঘের' },
  bottomOpening: { en: 'Bottom Opening', bn: 'পায়ের মুখ' },
  waistLength: { en: 'Waist Length', bn: 'কোমর লম্বা' },
  hipDepth: { en: 'Hip Depth', bn: 'হিপ গভীরতা' },
  bustPointDistance: { en: 'Bust Point Dist.', bn: 'বাস্ট দূরত্ব' },
  shoulderToBustPoint: { en: 'Shoulder-Bust Pt', bn: 'কাঁধ থেকে বাস্ট' },
  dartMeasurement: { en: 'Dart Width', bn: 'ডার্ট মাপ' },
  ribWidth: { en: 'Rib Width', bn: 'রিব চওড়া' },
  crotchDepth: { en: 'Crotch Depth', bn: 'ক্রচ গভীরতা' },
  thigh: { en: 'Thigh', bn: 'রান' },
  knee: { en: 'Knee', bn: 'হাঁটু' },
  kneeLength: { en: 'Knee Length', bn: 'হাঁটু লম্বা' },
  waistbandWidth: { en: 'Waistband Width', bn: 'বেল্ট চওড়া' },
  flare: { en: 'Flare', bn: 'ফ্লেয়ার' },
};

export const PatternGeneratorPage: React.FC = () => {
  const {
    settings,
    lang,
    customers,
    patterns,
    savePattern,
    removePattern,
    preselectedPatternData,
    setPreselectedPatternData,
    toast,
  } = useApp();

  const [garmentType, setGarmentType] = useState<PatternGarmentType>('kameez');
  const [unit, setUnit] = useState<MeasurementUnit>(settings.measurementUnit || 'inch');
  const [basis, setBasis] = useState<MeasurementBasis>('body');
  const [values, setValues] = useState<Record<string, number>>(DEFAULT_PATTERN_MEASUREMENTS_INCH.kameez);
  const [pSettings, setPSettings] = useState<PatternSettings>(settings.defaultPatternSettings);
  const [patternName, setPatternName] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [tailorVerified, setTailorVerified] = useState(false);
  const [zoom, setZoom] = useState(1);

  // Load preselected measurement / garment when navigating from Garments or Measurements
  useEffect(() => {
    if (!preselectedPatternData) return;
    const rawId = preselectedPatternData.garmentId;
    const validTypes: PatternGarmentType[] = ['kameez', 'blouse', 'tshirt', 'shirt', 'trouser', 'skirt'];
    const targetType = validTypes.includes(rawId as PatternGarmentType) ? (rawId as PatternGarmentType) : 'kameez';
    setGarmentType(targetType);
    if (preselectedPatternData.measurement) {
      const m = preselectedPatternData.measurement;
      setUnit(m.unit);
      setBasis(m.basis);
      setSelectedCustomerId(m.customerId);
      setPatternName(m.profileName);
      setValues({ ...DEFAULT_PATTERN_MEASUREMENTS_INCH[targetType], ...m.values });
    } else {
      setUnit('inch');
      setValues({ ...DEFAULT_PATTERN_MEASUREMENTS_INCH[targetType] });
    }
    setPreselectedPatternData(null);
  }, [preselectedPatternData, setPreselectedPatternData]);

  const handleSelectGarment = (type: PatternGarmentType) => {
    setGarmentType(type);
    setTailorVerified(false);
    const defaults = DEFAULT_PATTERN_MEASUREMENTS_INCH[type];
    if (unit === 'cm') {
      const conv: Record<string, number> = {};
      for (const [k, v] of Object.entries(defaults)) conv[k] = convertUnit(v, 'inch', 'cm');
      setValues(conv);
    } else {
      setValues({ ...defaults });
    }
  };

  const handleToggleUnit = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    const conv: Record<string, number> = {};
    for (const [k, v] of Object.entries(values)) {
      conv[k] = convertUnit(v, unit, nextUnit);
    }
    setValues(conv);
    setUnit(nextUnit);
  };

  const result = useMemo(
    () => generateGarmentPattern(garmentType, values, unit, basis, pSettings),
    [garmentType, values, unit, basis, pSettings]
  );

  const pxPerIn = 18;
  const vbW = Math.ceil((result.sheetWidthInch + 4) * pxPerIn);
  const vbH = Math.ceil((result.sheetHeightInch + 5) * pxPerIn);
  const cal5cm = (5 / 2.54) * pxPerIn;
  const cal2in = 2 * pxPerIn;

  const handleExportSVG = () => {
    const title = patternName || `${garmentType.toUpperCase()} Pattern`;
    const svg = buildPatternSVGString(result, title, tailorVerified);
    downloadTextFile(svg, `keya_pattern_${garmentType}.svg`, 'image/svg+xml;charset=utf-8');
    toast(lang === 'bn' ? 'SVG প্যাটার্ন ডাউনলোড হয়েছে' : 'SVG pattern exported');
  };

  const handleExportPDF = () => {
    const title = patternName || `${garmentType.toUpperCase()} Pattern`;
    exportPatternPDF(result, title, tailorVerified);
    toast(
      tailorVerified
        ? lang === 'bn' ? 'যাচাইকৃত PDF (ক্যালিব্রেশন স্কয়ারসহ) ডাউনলোড হয়েছে' : 'Verified PDF exported with calibration squares'
        : lang === 'bn' ? 'ড্রাফট প্রিভিউ PDF ডাউনলোড হয়েছে' : 'Draft preview PDF exported'
    );
  };

  const handleSavePattern = async () => {
    const cust = customers.find((c) => c.id === selectedCustomerId);
    await savePattern({
      name: patternName.trim() || `${garmentType.toUpperCase()} (${new Date().toLocaleDateString()})`,
      customerId: cust?.id,
      customerName: cust?.name,
      garmentType,
      unit,
      basis,
      measurements: values,
      settings: pSettings,
      tailorVerified,
      verifiedAt: tailorVerified ? new Date().toISOString() : undefined,
      notes: '',
    });
    toast(lang === 'bn' ? 'প্যাটার্ন ডাটাবেজে সংরক্ষিত হয়েছে' : 'Pattern saved locally');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'স্বয়ংক্রিয় ২D প্যাটার্ন জেনারেটর' : 'Automatic 2D Pattern Generator'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'প্যারামেট্রিক গাণিতিক সূত্রে রিয়েল-টাইম কাটিং প্যাটার্ন ও ৫ সেমি / ২ ইঞ্চি ক্যালিব্রেশন টেস্ট'
              : 'Live parametric SVG drafting blocks with seam allowance, grainline, darts & calibration squares'}
          </p>
        </div>

        {/* Garment block selector */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {BLOCK_LABELS.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => handleSelectGarment(b.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                garmentType === b.key
                  ? 'bg-[#0B1F3A] text-[#E5B732]'
                  : 'bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lang === 'bn' ? b.bn : b.en}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Form / Right Live SVG Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDE: Measurement Input & Drafting Controls */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#09192F]">
                <button type="button" onClick={() => handleToggleUnit('inch')} className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${unit === 'inch' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}>
                  Inch
                </button>
                <button type="button" onClick={() => handleToggleUnit('cm')} className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${unit === 'cm' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}>
                  CM
                </button>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#09192F]">
                <button type="button" onClick={() => setBasis('body')} className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${basis === 'body' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}>
                  {lang === 'bn' ? 'বডি' : 'Body'}
                </button>
                <button type="button" onClick={() => setBasis('finished')} className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${basis === 'finished' ? 'bg-[#0B1F3A] text-[#E5B732]' : 'text-slate-600 dark:text-slate-300'}`}>
                  {lang === 'bn' ? 'ফিনিশড' : 'Finished'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                value={patternName}
                onChange={(e) => setPatternName(e.target.value)}
                placeholder={lang === 'bn' ? 'প্যাটার্নের নাম...' : 'Pattern name...'}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              />
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]"
              >
                <option value="">{lang === 'bn' ? '-- কাস্টমার --' : '-- Customer --'}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Measurements Grid */}
            <div className="grid grid-cols-2 gap-2.5 max-h-[310px] overflow-y-auto pr-1">
              {Object.keys(DEFAULT_PATTERN_MEASUREMENTS_INCH[garmentType]).map((key) => {
                const lbl = FIELD_LABELS[key] || { en: key, bn: key };
                return (
                  <div key={key}>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-0.5 truncate">
                      {lang === 'bn' ? lbl.bn : lbl.en} ({unit === 'cm' ? 'cm' : '"'})
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0.5"
                      value={values[key] ?? ''}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [key]: Number(e.target.value),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F] focus:ring-2 focus:ring-[#D4A017] focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>

            {/* Drafting Settings */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <h3 className="text-xs font-bold text-[#0B1F3A] dark:text-[#E5B732]">
                {lang === 'bn' ? 'প্যাটার্ন ও ফিট সেটিংস' : 'Pattern & Fit Settings'}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Seam Allowance (in)</label>
                  <input type="number" step="0.125" min="0.25" max="2" value={pSettings.seamAllowanceInch} onChange={(e) => setPSettings((p) => ({ ...p, seamAllowanceInch: Number(e.target.value) || 0.5 }))} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Hem Allowance (in)</label>
                  <input type="number" step="0.25" min="0.5" max="4" value={pSettings.hemAllowanceInch} onChange={(e) => setPSettings((p) => ({ ...p, hemAllowanceInch: Number(e.target.value) || 1.5 }))} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Wearing Ease (in)</label>
                  <input type="number" step="0.25" min="0" max="8" value={pSettings.wearingEaseInch} onChange={(e) => setPSettings((p) => ({ ...p, wearingEaseInch: Number(e.target.value) || 0 }))} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Design Ease (in)</label>
                  <input type="number" step="0.25" min="0" max="8" value={pSettings.designEaseInch} onChange={(e) => setPSettings((p) => ({ ...p, designEaseInch: Number(e.target.value) || 0 }))} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Fit</label>
                  <select value={pSettings.fit} onChange={(e) => setPSettings((p) => ({ ...p, fit: e.target.value as FitType }))} className="w-full px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                    <option value="loose">Loose Fit</option>
                    <option value="regular">Regular Fit</option>
                    <option value="slim">Slim Fit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Fabric</label>
                  <select value={pSettings.fabricType} onChange={(e) => setPSettings((p) => ({ ...p, fabricType: e.target.value as FabricType }))} className="w-full px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
                    <option value="woven">Woven</option>
                    <option value="knit">Knit</option>
                  </select>
                </div>
              </div>
              {pSettings.fabricType === 'knit' && (
                <div>
                  <label className="block text-[10px] text-slate-500">Stretch Percentage ({pSettings.stretchPercent}%)</label>
                  <input type="range" min="0" max="35" value={pSettings.stretchPercent} onChange={(e) => setPSettings((p) => ({ ...p, stretchPercent: Number(e.target.value) }))} className="w-full accent-[#D4A017]" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Shoulder Drop Override</label>
                  <input type="number" step="0.125" placeholder="0.75" value={pSettings.formulaOverrides?.shoulderDrop ?? ''} onChange={(e) => setPSettings((p) => ({ ...p, formulaOverrides: { ...p.formulaOverrides, shoulderDrop: e.target.value ? Number(e.target.value) : 0.75 } }))} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Armhole Depth Override</label>
                  <input type="number" step="0.25" placeholder="auto" value={pSettings.formulaOverrides?.armholeDepth ?? ''} onChange={(e) => {
                    const next = { ...(pSettings.formulaOverrides || {}) };
                    if (e.target.value) next.armholeDepth = Number(e.target.value);
                    else delete next.armholeDepth;
                    setPSettings((p) => ({ ...p, formulaOverrides: next }));
                  }} className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
                </div>
              </div>

              <label className="flex items-start gap-2 pt-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tailorVerified}
                  onChange={(e) => setTailorVerified(e.target.checked)}
                  className="mt-0.5 accent-emerald-600"
                />
                <span>
                  {lang === 'bn'
                    ? 'মাস্টার টেইলার কর্তৃক সূত্র যাচাইকৃত (ফুল-স্কেল PDF অনুমোদনের জন্য)'
                    : 'Verified by Tailor (unlocks full-scale cutting verification badge)'}
                </span>
              </label>

              <button
                type="button"
                onClick={handleSavePattern}
                className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#193B68] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-[#E5B732]" />
                <span>{lang === 'bn' ? 'প্যাটার্ন সংরক্ষণ করুন' : 'Save Pattern'}</span>
              </button>
            </div>
          </div>

          {/* Saved Patterns */}
          {patterns.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4 space-y-2">
              <h3 className="text-xs font-bold text-[#0B1F3A] dark:text-white">
                {lang === 'bn' ? 'সংরক্ষিত প্যাটার্নসমূহ' : 'Saved Patterns'} ({patterns.length})
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {patterns.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-slate-50 dark:bg-[#09192F]">
                    <button
                      type="button"
                      onClick={() => {
                        setGarmentType(p.garmentType);
                        setUnit(p.unit);
                        setBasis(p.basis);
                        setValues(p.measurements);
                        setPSettings(p.settings);
                        setPatternName(p.name);
                        setTailorVerified(p.tailorVerified);
                      }}
                      className="text-left truncate cursor-pointer flex-1"
                    >
                      <p className="font-semibold truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500">{p.garmentType} · {p.tailorVerified ? 'Verified' : 'Draft'}</p>
                    </button>
                    <button type="button" onClick={() => removePattern(p.id)} className="text-rose-500 p-1 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Live SVG Pattern Preview */}
        <div className="xl:col-span-8 space-y-4">
          {/* Validation warnings */}
          {result.warnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-1">
              {result.warnings.map((w, i) => (
                <p key={i} className="text-xs text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 overflow-hidden">
            <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-700/70 bg-slate-50 dark:bg-[#09192F]">
              <div className="flex items-center gap-2">
                {tailorVerified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {lang === 'bn' ? 'টেইলার যাচাইকৃত প্যাটার্ন' : 'Tailor Verified'}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {lang === 'bn' ? 'ড্রাফট প্রিভিউ — কাটিংয়ের আগে যাচাই করুন' : 'DRAFT PREVIEW — Verify before cutting'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button type="button" onClick={() => setZoom((z) => Math.max(0.4, z - 0.15))} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Zoom out">
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
                <button type="button" onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Zoom in">
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => setZoom(1)} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer" title="Reset View">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer">
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button type="button" onClick={handleExportSVG} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-800 cursor-pointer">
                  <Download className="w-3.5 h-3.5" /> SVG
                </button>
                <button type="button" onClick={handleExportPDF} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1F3A] text-[#E5B732] hover:bg-[#193B68] cursor-pointer">
                  <FileDown className="w-3.5 h-3.5" /> PDF
                </button>
              </div>
            </div>

            {/* SVG Drafting Canvas */}
            <div className="print-surface overflow-auto bg-[#FAFBFC] p-4 min-h-[420px] max-h-[620px]">
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: `${vbW}px`,
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={vbW}
                  height={vbH}
                  viewBox={`0 0 ${vbW} ${vbH}`}
                  className="bg-white border border-slate-200 rounded-lg"
                >
                  <defs>
                    <pattern id="gridPattern" width={pxPerIn} height={pxPerIn} patternUnits="userSpaceOnUse">
                      <path d={`M ${pxPerIn} 0 L 0 0 0 ${pxPerIn}`} fill="none" stroke="#e2e8f0" strokeWidth="0.6" />
                    </pattern>
                    <marker id="arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto-start-reverse">
                      <path d="M 0 0 L 6 3 L 0 6 z" fill="#0B1F3A" />
                    </marker>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#gridPattern)" />

                  {/* Title Banner inside sheet */}
                  <text x="20" y="24" fontSize="14" fontWeight="700" fill="#0B1F3A">
                    {patternName || `${garmentType.toUpperCase()} DRAFT BLOCK`} · Keya Fashion &amp; Tailor&apos;s
                  </text>
                  <text x="20" y="40" fontSize="10" fill={tailorVerified ? '#15803d' : '#b45309'}>
                    {tailorVerified
                      ? 'TAILOR VERIFIED · Full-scale calibration squares below'
                      : 'DRAFT PREVIEW · Verify formulas before cutting fabric'} · Basis: {basis.toUpperCase()} · Ease applied: {result.easeAppliedInch}&quot;
                  </text>

                  {/* Pieces */}
                  {result.pieces.map((p) => (
                    <g key={p.id} transform={`translate(${p.x * pxPerIn}, ${p.y * pxPerIn})`}>
                      {/* Cutting Line (outer dashed navy) */}
                      <path
                        d={p.cutPath}
                        transform={`scale(${pxPerIn})`}
                        fill="rgba(212,160,23,0.06)"
                        stroke="#0B1F3A"
                        strokeWidth={1.6 / pxPerIn}
                        strokeDasharray={`${6 / pxPerIn} ${3 / pxPerIn}`}
                      />
                      {/* Stitching Line (solid blue) */}
                      <path
                        d={p.stitchPath}
                        transform={`scale(${pxPerIn})`}
                        fill="none"
                        stroke="#1D4ED8"
                        strokeWidth={1.8 / pxPerIn}
                      />
                      {/* Darts */}
                      {p.darts?.map((d, di) => (
                        <polyline
                          key={di}
                          points={d.points
                            .split(' ')
                            .map((pt) => pt.split(',').map((v) => Number(v) * pxPerIn).join(','))
                            .join(' ')}
                          fill="none"
                          stroke="#DC2626"
                          strokeWidth="1.5"
                          strokeDasharray="4 3"
                        />
                      ))}
                      {/* Fold line */}
                      {p.foldLine && (
                        <line
                          x1={p.foldLine.x1 * pxPerIn}
                          y1={p.foldLine.y1 * pxPerIn}
                          x2={p.foldLine.x2 * pxPerIn}
                          y2={p.foldLine.y2 * pxPerIn}
                          stroke="#D97706"
                          strokeWidth="2.4"
                          strokeDasharray="7 3"
                        />
                      )}
                      {/* Grainline */}
                      <line
                        x1={p.grainline.x1 * pxPerIn}
                        y1={p.grainline.y1 * pxPerIn}
                        x2={p.grainline.x2 * pxPerIn}
                        y2={p.grainline.y2 * pxPerIn}
                        stroke="#0B1F3A"
                        strokeWidth="1.1"
                        markerStart="url(#arrow)"
                        markerEnd="url(#arrow)"
                      />
                      {/* Dimension Lines */}
                      {p.dimensions.map((d, di) => (
                        <g key={di}>
                          <line
                            x1={d.x1 * pxPerIn}
                            y1={d.y1 * pxPerIn}
                            x2={d.x2 * pxPerIn}
                            y2={d.y2 * pxPerIn}
                            stroke="#64748b"
                            strokeWidth="0.9"
                            strokeDasharray="2 2"
                          />
                          <text
                            x={((d.x1 + d.x2) / 2) * pxPerIn}
                            y={((d.y1 + d.y2) / 2) * pxPerIn - 3}
                            fontSize="9"
                            fontFamily="monospace"
                            fill="#334155"
                            textAnchor="middle"
                          >
                            {d.text}
                          </text>
                        </g>
                      ))}
                      {/* Piece Label */}
                      <text
                        x={Math.max(38, (p.width * pxPerIn) / 2)}
                        y={Math.max(28, (p.height * pxPerIn) / 2)}
                        fontSize="11"
                        fontWeight="700"
                        fill="#0B1F3A"
                        textAnchor="middle"
                      >
                        {p.label}
                      </text>
                      <text
                        x={Math.max(38, (p.width * pxPerIn) / 2)}
                        y={Math.max(42, (p.height * pxPerIn) / 2 + 14)}
                        fontSize="9"
                        fill="#475569"
                        textAnchor="middle"
                      >
                        {p.cutQty}
                      </text>
                    </g>
                  ))}

                  {/* Calibration Squares (5 cm & 2 inch) */}
                  <g transform={`translate(24, ${vbH - cal2in - 26})`}>
                    <rect width={cal5cm} height={cal5cm} fill="none" stroke="#0B1F3A" strokeWidth="1.5" />
                    <text x={cal5cm / 2} y={cal5cm / 2 + 3} fontSize="8.5" textAnchor="middle" fill="#0B1F3A" fontFamily="monospace">
                      5 × 5 cm
                    </text>
                    <rect x={cal5cm + 16} width={cal2in} height={cal2in} fill="none" stroke="#D4A017" strokeWidth="1.5" />
                    <text x={cal5cm + 16 + cal2in / 2} y={cal2in / 2 + 3} fontSize="8.5" textAnchor="middle" fill="#B8870B" fontFamily="monospace">
                      2&quot; × 2&quot;
                    </text>
                    <text x={cal5cm + cal2in + 30} y="16" fontSize="9" fill="#475569">
                      Print Calibration Test Squares
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Legend */}
            <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-700/70 flex flex-wrap gap-4 text-[11px] text-slate-600 dark:text-slate-300">
              <span><strong className="text-[#0B1F3A] dark:text-white">- - -</strong> Cutting line (with SA/Hem)</span>
              <span><strong className="text-blue-600">━━</strong> Stitching line</span>
              <span><strong className="text-amber-600">━ ━</strong> Fold line</span>
              <span><strong className="text-rose-600">- - -</strong> Dart line</span>
              <span><strong>⟷</strong> Grainline</span>
            </div>
          </div>

          {/* Calculation Breakdown Table */}
          <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4">
            <h3 className="text-xs font-bold text-[#0B1F3A] dark:text-white mb-2.5">
              {lang === 'bn' ? 'গাণিতিক সূত্র ও হিসাব বিবরণী' : 'Drafting Calculation Breakdown'}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-500">
                    <th className="py-2 pr-3 font-semibold">{lang === 'bn' ? 'অংশ' : 'Parameter'}</th>
                    <th className="py-2 pr-3 font-semibold">{lang === 'bn' ? 'সূত্র' : 'Formula'}</th>
                    <th className="py-2 text-right font-semibold">{lang === 'bn' ? 'মান' : 'Calculated Value'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.breakdown.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 pr-3 font-medium text-[#0B1F3A] dark:text-slate-100">
                        {lang === 'bn' ? row.labelBn : row.label}
                      </td>
                      <td className="py-2 pr-3 font-mono text-slate-500 dark:text-slate-400">{row.formula}</td>
                      <td className="py-2 text-right font-mono font-bold tabular-nums text-[#B8870B] dark:text-[#E5B732]">
                        {row.displayValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
