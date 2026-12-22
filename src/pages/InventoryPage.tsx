import React, { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../components/AppContext';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { InventoryCategory, InventoryItem } from '../types';
import { INVENTORY_CATEGORIES, INVENTORY_CATEGORY_BN } from '../data/translations';
import { formatCurrency, formatDateDisplay, todayISO } from '../utils/formatters';

export const InventoryPage: React.FC = () => {
  const {
    inventory,
    stockHistory,
    settings,
    lang,
    saveInventoryItem,
    adjustStock,
    removeInventoryItem,
    toast,
  } = useApp();

  const sym = settings.currencySymbol;
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<{ item: InventoryItem; type: 'add' | 'remove' } | null>(null);
  const [adjQty, setAdjQty] = useState('1');
  const [adjNote, setAdjNote] = useState('');

  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('Fabric');
  const [quantity, setQuantity] = useState('10');
  const [unit, setUnit] = useState('meter');
  const [purchasePrice, setPurchasePrice] = useState('0');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [supplier, setSupplier] = useState('');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');

  const totalValue = inventory.reduce((s, i) => s + i.quantity * i.purchasePrice, 0);
  const lowCount = inventory.filter((i) => i.quantity <= i.lowStockThreshold).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return inventory;
    return inventory.filter(
      (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q) || i.supplier.toLowerCase().includes(q)
    );
  }, [inventory, query]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await saveInventoryItem({
      name: name.trim(),
      category,
      quantity: Math.max(0, Number(quantity) || 0),
      unit: unit.trim() || 'pcs',
      purchasePrice: Math.max(0, Number(purchasePrice) || 0),
      sellingPrice: Math.max(0, Number(sellingPrice) || 0),
      supplier: supplier.trim(),
      purchaseDate: todayISO(),
      lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 0),
    });
    setFormOpen(false);
    setName('');
    toast(lang === 'bn' ? 'স্টক আইটেম যোগ হয়েছে' : 'Inventory item added');
  };

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    await adjustStock(adjustTarget.item.id, adjustTarget.type, Number(adjQty) || 0, adjNote);
    setAdjustTarget(null);
    setAdjQty('1');
    setAdjNote('');
    toast(lang === 'bn' ? 'স্টক আপডেট হয়েছে' : 'Stock adjusted');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'bn' ? 'ইনভেন্টরি ও স্টক ব্যবস্থাপনা' : 'Inventory Management'}
          </h1>
          <p className="text-xs text-slate-500 font-mono">
            {lang === 'bn' ? 'মোট স্টক মূল্য:' : 'Total Stock Value:'} {formatCurrency(totalValue, sym)} · {lowCount} {lang === 'bn' ? 'টি কম স্টক' : 'low stock'}
          </p>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold cursor-pointer">
          <Plus className="w-4 h-4 text-[#E5B732]" />
          {lang === 'bn' ? 'নতুন আইটেম' : 'Add Stock Item'}
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === 'bn' ? 'কাপড়, সুতা, বোতাম বা সাপ্লায়ার খুঁজুন...' : 'Search item, category, or supplier...'}
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D213D]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const isLow = item.quantity <= item.lowStockThreshold;
          return (
            <div key={item.id} className={`rounded-xl bg-white dark:bg-[#0D213D] border p-4 space-y-3 ${isLow ? 'border-amber-400 dark:border-amber-600' : 'border-slate-200 dark:border-slate-700/80'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#B8870B] dark:text-[#E5B732]">
                    {lang === 'bn' ? INVENTORY_CATEGORY_BN[item.category] || item.category : item.category}
                  </p>
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white truncate">{item.name}</h3>
                  {item.supplier && <p className="text-xs text-slate-500">{item.supplier}</p>}
                </div>
                <div className="text-right font-mono shrink-0">
                  <p className={`text-lg font-bold ${isLow ? 'text-amber-600' : 'text-[#0B1F3A] dark:text-white'}`}>
                    {item.quantity} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
                  </p>
                  {isLow && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                      <AlertTriangle className="w-3 h-3" /> Low Stock
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs font-mono text-slate-500">
                {lang === 'bn' ? 'ক্রয়:' : 'Buy:'} {formatCurrency(item.purchasePrice, sym)} · {lang === 'bn' ? 'বিক্রয়:' : 'Sell:'} {formatCurrency(item.sellingPrice, sym)}
              </p>
              <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setAdjustTarget({ item, type: 'add' })} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <button type="button" onClick={() => setAdjustTarget({ item, type: 'remove' })} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 cursor-pointer">
                  <Minus className="w-3.5 h-3.5" /> Use
                </button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="ml-auto p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {stockHistory.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#0D213D] border border-slate-200 dark:border-slate-700/80 p-4">
          <h3 className="text-xs font-bold text-[#0B1F3A] dark:text-white mb-2">
            {lang === 'bn' ? 'সাম্প্রতিক স্টক ইতিহাস' : 'Recent Stock History'}
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-52 overflow-y-auto text-xs">
            {stockHistory.slice(0, 15).map((h) => (
              <div key={h.id} className="py-2 flex justify-between gap-2">
                <span>
                  <strong className={h.type === 'add' ? 'text-emerald-600' : 'text-amber-600'}>
                    {h.type === 'add' ? '+' : '-'}{h.quantity}
                  </strong>{' '}
                  {h.itemName} {h.note ? `· ${h.note}` : ''}
                </span>
                <span className="font-mono text-slate-400">{formatDateDisplay(h.date)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add item modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={lang === 'bn' ? 'নতুন স্টক আইটেম' : 'Add Inventory Item'}
        size="md"
        footer={<button type="submit" form="inv-form" className="px-5 py-2 text-sm font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">{lang === 'bn' ? 'সংরক্ষণ' : 'Save'}</button>}
      >
        <form id="inv-form" onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder={lang === 'bn' ? 'আইটেমের নাম *' : 'Item Name *'} value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <select value={category} onChange={(e) => setCategory(e.target.value as InventoryCategory)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]">
              {INVENTORY_CATEGORIES.map((c) => <option key={c} value={c}>{lang === 'bn' ? INVENTORY_CATEGORY_BN[c] : c}</option>)}
            </select>
            <input type="number" min="0" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input placeholder="Unit (meter/yard/pcs)" value={unit} onChange={(e) => setUnit(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input type="number" min="0" placeholder="Purchase Price" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input type="number" min="0" placeholder="Selling Price" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input placeholder="Supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input type="number" min="0" placeholder="Low Stock Alert" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </div>
        </form>
      </Modal>

      {adjustTarget && (
        <Modal
          open={!!adjustTarget}
          onClose={() => setAdjustTarget(null)}
          title={`${adjustTarget.type === 'add' ? 'Add Stock' : 'Remove Stock'} — ${adjustTarget.item.name}`}
          size="sm"
          footer={<button type="submit" form="adj-form" className="px-4 py-2 text-xs font-bold rounded-lg bg-[#0B1F3A] text-white cursor-pointer">{lang === 'bn' ? 'আপডেট' : 'Update'}</button>}
        >
          <form id="adj-form" onSubmit={handleAdjust} className="space-y-3">
            <input type="number" min="1" required value={adjQty} onChange={(e) => setAdjQty(e.target.value)} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
            <input placeholder={lang === 'bn' ? 'কারণ / নোট' : 'Reason / Note'} value={adjNote} onChange={(e) => setAdjNote(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#09192F]" />
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={lang === 'bn' ? 'স্টক আইটেম মুছে ফেলবেন?' : 'Delete Inventory Item?'}
        message={deleteTarget?.name || ''}
        lang={lang}
        onConfirm={async () => {
          if (deleteTarget) {
            await removeInventoryItem(deleteTarget.id);
            toast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Deleted', 'info');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
