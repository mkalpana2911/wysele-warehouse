'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  FolderCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AuditEvidenceItem,
  AuditObservation,
  AuditSession,
} from '../../types/auditor';

export function AuditorEvidenceView({
  evidence,
  sessions,
  observations,
  warehouses,
  tenantId,
  canDelete,
  globalSearch,
  onUploaded,
  onDeleted,
}: {
  evidence: AuditEvidenceItem[];
  sessions: AuditSession[];
  observations: AuditObservation[];
  warehouses: Array<{ id: string; name: string }>;
  tenantId: string;
  canDelete: boolean;
  globalSearch: string;
  onUploaded: () => Promise<void>;
  onDeleted: () => Promise<void>;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? '');
  const [category, setCategory] =
    useState<AuditEvidenceItem['category']>('Inventory Count');
  const [linkedAuditId, setLinkedAuditId] = useState(sessions[0]?.id ?? '');
  const [linkedFindingId, setLinkedFindingId] = useState(observations[0]?.id ?? '');
  const [transactionRef, setTransactionRef] = useState('');
  const [description, setDescription] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [findingFilter, setFindingFilter] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    item: AuditEvidenceItem;
    blobUrl?: string;
    textContent?: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return evidence.filter((ev) => {
      if (categoryFilter !== 'All' && ev.category !== categoryFilter) return false;
      if (findingFilter !== 'All' && ev.linkedFindingId !== findingFilter) return false;
      if (
        q &&
        !`${ev.id} ${ev.fileName} ${ev.description} ${ev.transactionRef} ${ev.uploadedBy}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [evidence, categoryFilter, findingFilter, globalSearch]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file (PDF, JPG, PNG, XLSX, or DOCX) to upload.');
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append('tenantId', tenantId);
      form.append('warehouseId', warehouseId || warehouses[0]?.id || '');
      form.append('category', category);
      form.append('linkedAuditId', linkedAuditId || sessions[0]?.id || 'ASES-01');
      if (linkedFindingId) form.append('linkedFindingId', linkedFindingId);
      form.append('transactionRef', transactionRef.trim() || 'GENERAL');
      form.append('description', description.trim() || 'Supporting audit verification document');
      form.append('file', selectedFile);

      const res = await fetch('/api/saas/auditor/evidence', {
        method: 'POST',
        credentials: 'include',
        body: form,
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error ?? 'Failed to upload evidence.');
      }
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setDescription('');
      setTransactionRef('');
      await onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (item: AuditEvidenceItem) => {
    try {
      const res = await fetch(
        `/api/saas/auditor/evidence/${encodeURIComponent(item.id)}?tenantId=${encodeURIComponent(tenantId)}&inline=1`,
        { credentials: 'include' }
      );
      if (!res.ok) throw new Error('Unable to load evidence preview.');
      const ct = res.headers.get('content-type') ?? '';
      if (ct.startsWith('text/')) {
        const textContent = await res.text();
        setPreview({ item, textContent });
      } else {
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        setPreview({ item, blobUrl });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed.');
    }
  };

  const handleDownload = async (item: AuditEvidenceItem) => {
    const res = await fetch(
      `/api/saas/auditor/evidence/${encodeURIComponent(item.id)}?tenantId=${encodeURIComponent(tenantId)}`,
      { credentials: 'include' }
    );
    if (!res.ok) {
      setError('Failed to download evidence file.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (item: AuditEvidenceItem) => {
    if (!canDelete) return;
    const res = await fetch(
      `/api/saas/auditor/evidence/${encodeURIComponent(item.id)}?tenantId=${encodeURIComponent(tenantId)}`,
      { method: 'DELETE', credentials: 'include' }
    );
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setError(json.error ?? 'Failed to delete evidence.');
      return;
    }
    await onDeleted();
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#493722] flex items-center gap-2">
          <FolderCheck className="h-5 w-5 text-[#C99A45]" /> Evidence Management ({filtered.length})
        </h1>
        <p className="text-xs text-[#6B5D4D]">
          Upload, preview, download, and manage supporting PDF, JPG, PNG, and Excel audit evidence.
        </p>
      </div>

      <form onSubmit={handleUpload} className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EDE3D4] bg-white p-4 shadow-2xs md:grid-cols-4 text-xs">
        <div className="md:col-span-2">
          <label className="block font-semibold text-[#493722] mb-1">Select File (PDF, JPG, PNG, XLSX, DOCX) *</label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.doc,.docx"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block font-semibold text-[#493722] mb-1">Evidence Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as AuditEvidenceItem['category'])} className="h-9 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
            <option value="Inventory Count">Inventory Count</option>
            <option value="Damaged Stock">Damaged Stock</option>
            <option value="PO / GRN Document">PO / GRN Document</option>
            <option value="Compliance Photo">Compliance Photo</option>
            <option value="Corrective Proof">Corrective Proof</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold text-[#493722] mb-1">Warehouse</label>
          <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="h-9 w-full rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <select value={linkedAuditId} onChange={(e) => setLinkedAuditId(e.target.value)} className="h-9 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          {sessions.map((s) => <option key={s.id} value={s.id}>{s.id} — {s.title}</option>)}
        </select>
        <select value={linkedFindingId} onChange={(e) => setLinkedFindingId(e.target.value)} className="h-9 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-2.5">
          <option value="">No specific finding</option>
          {observations.map((o) => <option key={o.id} value={o.id}>{o.id} — {o.title}</option>)}
        </select>
        <input value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} placeholder="Tx / Ref ID (e.g. DISC-01)" className="h-9 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3" />
        <button type="submit" disabled={uploading} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#C99A45] px-4 font-semibold text-white hover:bg-[#B48534] disabled:opacity-60 cursor-pointer">
          <Upload className="h-3.5 w-3.5" /> {uploading ? 'Uploading...' : 'Upload Evidence'}
        </button>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Evidence description & audit notes..." className="md:col-span-4 h-9 rounded-xl border border-[#EDE3D4] bg-[#FBF6ED] px-3" />
        {error && <p className="md:col-span-4 text-rose-600 font-semibold">{error}</p>}
      </form>

      {/* Filter strip */}
      <div className="flex flex-wrap gap-2 text-xs">
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-8 rounded-lg border border-[#EDE3D4] bg-white px-2.5">
          <option value="All">All Categories</option>
          <option value="Inventory Count">Inventory Count</option>
          <option value="Damaged Stock">Damaged Stock</option>
          <option value="PO / GRN Document">PO / GRN Document</option>
          <option value="Compliance Photo">Compliance Photo</option>
          <option value="Corrective Proof">Corrective Proof</option>
          <option value="Other">Other</option>
        </select>
        <select value={findingFilter} onChange={(e) => setFindingFilter(e.target.value)} className="h-8 rounded-lg border border-[#EDE3D4] bg-white px-2.5">
          <option value="All">All Findings</option>
          {observations.map((o) => <option key={o.id} value={o.id}>{o.id} — {o.title}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EDE3D4] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EDE3D4] bg-[#FBF6ED] text-[11px] uppercase text-[#6B5D4D]">
            <tr>
              <th className="px-4 py-3">File &amp; Description</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Audit / Finding</th>
              <th className="px-4 py-3">Tx Ref</th>
              <th className="px-4 py-3">Uploaded By &amp; Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE3D4]">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#887A68]">No evidence records found.</td></tr>
            ) : (
              filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#FAF5EC]/60">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#493722]">
                      <FileText className="mr-1.5 inline h-3.5 w-3.5 text-[#C99A45]" />
                      {ev.fileName}
                      <span className="ml-1.5 rounded bg-[#EFE2CC] px-1.5 py-0.5 text-[10px]">{ev.fileType} · {ev.fileSizeKb} KB</span>
                    </p>
                    <p className="text-[11px] text-[#6B5D4D] mt-0.5">{ev.description}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#493722]">{ev.category}</td>
                  <td className="px-4 py-3 text-[#6B5D4D]">
                    {ev.linkedAuditId} {ev.linkedFindingId ? `· ${ev.linkedFindingId}` : ''}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px]">{ev.transactionRef}</td>
                  <td className="px-4 py-3 text-[#6B5D4D]">
                    <p className="font-medium text-[#493722]">{ev.uploadedBy}</p>
                    <p className="text-[11px]">{ev.uploadedAt}</p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => void handlePreview(ev)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#FAF3E6] cursor-pointer" title="Preview">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => void handleDownload(ev)} className="rounded-lg border border-[#EDE3D4] p-1.5 text-[#493722] hover:bg-[#FAF3E6] cursor-pointer" title="Download">
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      {canDelete && (
                        <button type="button" onClick={() => void handleDelete(ev)} className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50 cursor-pointer" title="Delete Evidence">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {preview && (
        <div
          onClick={() => {
            if (preview.blobUrl) URL.revokeObjectURL(preview.blobUrl);
            setPreview(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#EDE3D4] pb-2">
              <div>
                <p className="font-bold text-[#493722]">{preview.item.fileName}</p>
                <p className="text-[11px] text-[#6B5D4D]">{preview.item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (preview.blobUrl) URL.revokeObjectURL(preview.blobUrl);
                  setPreview(null);
                }}
              >
                <X className="h-4 w-4 text-[#887A68]" />
              </button>
            </div>
            {preview.textContent ? (
              <pre className="max-h-96 overflow-auto rounded-xl bg-[#FAF5EC] p-4 font-mono text-[11px] text-[#493722]">
                {preview.textContent}
              </pre>
            ) : preview.item.fileType === 'JPG' || preview.item.fileType === 'PNG' ? (
              <img src={preview.blobUrl} alt={preview.item.fileName} className="max-h-96 w-full object-contain rounded-xl bg-[#FAF5EC]" />
            ) : preview.item.fileType === 'PDF' ? (
              <iframe src={preview.blobUrl} title={preview.item.fileName} className="h-96 w-full rounded-xl border border-[#EDE3D4]" />
            ) : (
              <div className="rounded-xl bg-[#FAF5EC] p-6 text-center text-[#6B5D4D]">
                Preview not inline-supported for {preview.item.fileType}. Use Download to open locally.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
