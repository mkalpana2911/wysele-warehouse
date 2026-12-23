'use client';

import React, { useState } from 'react';
import { FolderTree, Plus } from 'lucide-react';
import type { InvCategory } from '../../types/inventoryModule';
import { ModalOverlay } from '../common/ModalOverlay';

const STORAGE_REQS: Array<NonNullable<InvCategory['storageRequirement']>> = [
  'Ambient',
  'Climate Controlled',
  'Cold Storage (2–8°C)',
  'Hazmat / Locked',
  'High-Value Cage',
];

const INPUT_CLS =
  'mt-1 w-full rounded-xl border border-[#DECBB0] bg-[#FBF6EC] px-3 py-2 text-xs font-normal text-[#2B1E12] placeholder:text-[#9A8A76] focus:border-[#C89238] focus:bg-white focus:outline-none';
const LABEL_CLS = 'block text-[11px] font-semibold text-[#4A321F]';

export function AddCategoryModal({
  open,
  existingCategories,
  onClose,
  onSave,
}: {
  open: boolean;
  existingCategories: InvCategory[];
  onClose: () => void;
  onSave: (category: InvCategory) => void;
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [parentCategory, setParentCategory] = useState('');
  const [hsnPrefix, setHsnPrefix] = useState('');
  const [taxRatePct, setTaxRatePct] = useState('');
  const [defaultReorderLevel, setDefaultReorderLevel] = useState('');
  const [storageRequirement, setStorageRequirement] = useState<'' | NonNullable<InvCategory['storageRequirement']>>('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<InvCategory['status']>('Active');
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName(''); setCode(''); setParentCategory(''); setHsnPrefix('');
    setTaxRatePct(''); setDefaultReorderLevel(''); setStorageRequirement('');
    setDescription(''); setNotes(''); setStatus('Active'); setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    if (existingCategories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) {
      setError('A category with this name already exists.');
      return;
    }
    setError(null);
    onSave({
      id: `CAT-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      code: code.trim().toUpperCase() || undefined,
      parentCategory: parentCategory || undefined,
      hsnPrefix: hsnPrefix.trim() || undefined,
      taxRatePct: taxRatePct.trim() !== '' ? Number(taxRatePct) : undefined,
      defaultReorderLevel: Number(defaultReorderLevel) > 0 ? Math.round(Number(defaultReorderLevel)) : undefined,
      storageRequirement: storageRequirement || undefined,
      description: description.trim() || 'Product category',
      notes: notes.trim() || undefined,
      status,
    });
    resetForm();
    onClose();
  };

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      subtitle="Inventory Suite · Product Taxonomy"
      title={
        <>
          <FolderTree className="h-4 w-4 text-[#C89238]" />
          Add New Category
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs">
        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className={LABEL_CLS}>
            Category Name *
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter category name" className={INPUT_CLS} />
          </label>
          <label className={LABEL_CLS}>
            Category Code
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. CAT-ELEC" className={`${INPUT_CLS} font-mono uppercase`} />
          </label>
          <label className={LABEL_CLS}>
            Parent Category (Optional)
            <select value={parentCategory} onChange={(e) => setParentCategory(e.target.value)} className={INPUT_CLS}>
              <option value="">None (Top-level category)</option>
              {existingCategories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className={LABEL_CLS}>
            HSN Code Prefix
            <input value={hsnPrefix} onChange={(e) => setHsnPrefix(e.target.value)} placeholder="e.g. 8471" className={`${INPUT_CLS} font-mono`} />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className={LABEL_CLS}>
            Default GST (%)
            <select value={taxRatePct} onChange={(e) => setTaxRatePct(e.target.value)} className={INPUT_CLS}>
              <option value="">Select GST %</option>
              {[0, 5, 12, 18, 28].map((r) => (
                <option key={r} value={r}>{r}% GST</option>
              ))}
            </select>
          </label>
          <label className={LABEL_CLS}>
            Default Reorder Level
            <input type="number" min={0} value={defaultReorderLevel} onChange={(e) => setDefaultReorderLevel(e.target.value)} placeholder="e.g. 25" className={`${INPUT_CLS} tabular-nums`} />
          </label>
          <label className={LABEL_CLS}>
            Storage Requirement
            <select value={storageRequirement} onChange={(e) => setStorageRequirement(e.target.value as '' | NonNullable<InvCategory['storageRequirement']>)} className={INPUT_CLS}>
              <option value="">Select environment</option>
              {STORAGE_REQS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <label className={LABEL_CLS}>
          Description
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe products grouped under this category..." className={`${INPUT_CLS} resize-none`} />
        </label>

        <label className={LABEL_CLS}>
          Handling / Compliance Notes (Optional)
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. ESD safe bags required, fragile handling..." className={INPUT_CLS} />
        </label>

        <div className="flex items-center justify-between rounded-xl border border-[#EFE3CF] bg-[#FBF6EC] px-3.5 py-2.5">
          <span className="font-semibold text-[#4A321F]">Category Status</span>
          <div className="inline-flex rounded-lg border border-[#DECBB0] bg-white p-0.5">
            {(['Active', 'Archived'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-bold ${
                  status === s ? 'bg-[#2B1E12] text-[#FCE8B3]' : 'text-[#7A634A]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#EFE3CF] pt-3">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-xl border border-[#DECBB0] bg-white px-4 py-2 font-semibold text-[#7A634A] hover:bg-[#FBF6EC]">
            Cancel
          </button>
          <button type="submit" className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2 font-bold text-white shadow-xs hover:brightness-105">
            <Plus className="h-3.5 w-3.5" /> Save Category
          </button>
        </div>
      </form>
    </ModalOverlay>
  );
}
