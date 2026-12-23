'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  Printer,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { TenantAccount } from '../../types/saas';
import { getApiToken } from '../../api/stockflowApi';
import { buildTypedSignatureDataUrl } from './agreement/agreementUtils';
import { AgreementDocumentBody } from './agreement/AgreementDocumentBody';
import { AgreementExecutedCertificate } from './agreement/AgreementExecutedCertificate';
import { AgreementSigningPad } from './agreement/AgreementSigningPad';

export function AgreementContractModal({
  owner,
  viewerRole = 'admin',
  adminName = 'Super Admin',
  authToken,
  onClose,
  onAgreementUpdated,
}: {
  owner: TenantAccount;
  viewerRole?: 'admin' | 'owner';
  adminName?: string;
  authToken?: string;
  onClose: () => void;
  onAgreementUpdated: (updated: TenantAccount) => void;
}) {
  const version = owner.agreementVersion ?? 'MSA-v2.1';
  const docId = owner.agreementDocumentId ?? `AGR-${owner.id}-${version}`;
  const contractYears = owner.contractYears ?? 1;
  const totalContractValue = owner.monthlyPrice * 12 * contractYears;
  const stampCertNo = `IN-TG${owner.id.replace(/[^A-Z0-9]/g, '')}${new Date().getFullYear()}MSA100`;
  const isSigned =
    owner.agreementStatus === 'Auto-Approved' ||
    Boolean(owner.agreementSignatureData);
  const adminAlreadySigned = Boolean(owner.adminSignatureData);

  const [signerName, setSignerName] = useState(
    viewerRole === 'admin'
      ? owner.adminSignerName ?? adminName
      : owner.agreementSignerName ?? owner.ownerName
  );
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [typedSig, setTypedSig] = useState(
    viewerRole === 'admin' ? adminName : owner.ownerName
  );
  const [hasDrawn, setHasDrawn] = useState(false);
  const [thumbData, setThumbData] = useState<string | null>(
    owner.agreementThumbData ?? null
  );
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptDeclaration, setAcceptDeclaration] = useState(false);

  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleThumbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG/JPG) for the thumb impression.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbData(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const getSignatureData = () =>
    sigMode === 'draw'
      ? canvasRef.current?.toDataURL('image/png') ?? ''
      : buildTypedSignatureDataUrl(typedSig.trim());

  const validateSignature = (emptyDrawMsg: string, emptyTypeMsg: string, emptyNameMsg: string) => {
    if (!signerName.trim() || signerName.trim().length < 2) {
      setError(emptyNameMsg);
      return false;
    }
    if (sigMode === 'draw' && !hasDrawn) {
      setError(emptyDrawMsg);
      return false;
    }
    if (sigMode === 'type' && typedSig.trim().length < 2) {
      setError(emptyTypeMsg);
      return false;
    }
    return true;
  };

  const patchAgreement = async (payload: Record<string, unknown>, fallbackError: string) => {
    const token = authToken ?? getApiToken();
    const headers: Record<string, string> = {
      'content-type': 'application/json',
    };
    if (token) {
      headers.authorization = `Bearer ${token}`;
    }
    const res = await fetch(`/api/saas/tenants/${owner.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      tenants?: TenantAccount[];
    };
    if (!res.ok || !data.ok) {
      throw new Error(data.error || fallbackError);
    }
    const updated = data.tenants?.find((t) => t.id === owner.id);
    if (updated) onAgreementUpdated(updated);
  };

  const handleSendToOwner = async () => {
    setError(null);
    setNotice(null);
    if (
      !validateSignature(
        'Please draw Super Admin signature before sending to the owner.',
        'Please type Super Admin signature before sending.',
        'Please enter Super Admin authorized signer name.'
      )
    ) {
      return;
    }

    setSending(true);
    try {
      await patchAgreement(
        {
          action: 'sendAgreement',
          agreementVersion: version,
          adminSignerName: signerName.trim(),
          adminSignatureData: getSignatureData(),
        },
        'Could not dispatch agreement.'
      );
      setNotice(
        `Signed by ${signerName.trim()} and sent to ${owner.ownerEmail}. Login will activate as soon as the owner completes their digital signature.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send agreement.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmitSignature = async () => {
    setError(null);
    setNotice(null);
    if (
      !validateSignature(
        'Please draw your digital signature on the signature pad.',
        'Please type your legal signature.',
        'Please enter the authorized signer full name.'
      )
    ) {
      return;
    }
    if (!acceptTerms || !acceptPrivacy || !acceptDeclaration) {
      setError(
        'Please accept Terms & Conditions, Privacy Policy, and the digital signature declaration.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await patchAgreement(
        {
          action: 'signAgreement',
          agreementVersion: version,
          signerName: signerName.trim(),
          signatureType: sigMode === 'draw' ? 'drawn' : 'typed',
          signatureData: getSignatureData(),
          thumbData: thumbData ?? undefined,
        },
        'Could not submit signed agreement.'
      );
      setNotice(
        'Agreement digitally signed, submitted to Super Admin, and automatically approved!'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit signed agreement.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C140C]/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#E5D4B8] bg-white shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE3CF] bg-[#1C140D] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4D58B] to-[#C89238] text-[#1C140D]">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold tracking-tight">
                  WareFlow SaaS Master Service Agreement &amp; Privacy Policy
                </h2>
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#F4D58B]">
                  {docId}
                </span>
              </div>
              <p className="text-[11px] text-[#D8C4A8]">
                {owner.businessName} ({owner.id}) · Version {version}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-[#D8C4A8] hover:bg-white/10 hover:text-white"
              aria-label="Close agreement"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Contract Body */}
        <div className="wf-scroll flex-1 space-y-5 overflow-y-auto bg-[#FAF5EC] p-6 text-xs text-[#2B1E12]">
          {notice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Status & Dispatch Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8BC] bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                  Agreement Status
                </p>
                {isSigned ? (
                  <p className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-emerald-700">
                    <ShieldCheck className="h-4 w-4" /> Digitally Signed &amp;
                    Auto-Approved
                  </p>
                ) : owner.agreementStatus === 'Sent to Owner' ? (
                  <p className="mt-0.5 font-bold text-[#C85A32]">
                    Sent to Owner · Awaiting Digital Signature
                  </p>
                ) : (
                  <p className="mt-0.5 font-bold text-amber-800">
                    Pending Digital Signature &amp; Approval
                  </p>
                )}
              </div>
              {owner.agreementVerificationHash && (
                <div className="border-l border-[#EFE3CF] pl-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8A7055]">
                    Verification Hash
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-bold text-[#2B1E12]">
                    SHA256:{owner.agreementVerificationHash}
                  </p>
                </div>
              )}
            </div>

            {!isSigned && viewerRole === 'admin' && adminAlreadySigned && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                <Send className="h-3 w-3" /> Sent · Waiting for Owner Signature
              </span>
            )}
            {!isSigned && viewerRole === 'owner' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-[#C85A32] ring-1 ring-orange-200">
                Action Required: Read, Sign &amp; Activate
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border-2 border-[#C8B28E] bg-[#FFFEFA] shadow-md">
            <AgreementDocumentBody
              owner={owner}
              adminName={adminName}
              version={version}
              docId={docId}
              contractYears={contractYears}
              totalContractValue={totalContractValue}
              stampCertNo={stampCertNo}
            />

            <div className="space-y-5 px-6 pb-6">
              {adminAlreadySigned && !isSigned && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800">
                      Party A · Super Admin Signature (Already Executed)
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#2B1E12]">
                      {owner.adminSignerName ?? adminName}
                    </p>
                    <p className="text-[10px] text-[#7A634A]">
                      Signed &amp; sent at{' '}
                      {owner.adminSignedAt ?? owner.agreementSentAt}
                    </p>
                  </div>
                  {owner.adminSignatureData && (
                    <img
                      src={owner.adminSignatureData}
                      alt="Super Admin signature"
                      className="h-14 w-44 rounded-lg border border-emerald-200 bg-white object-contain p-1"
                    />
                  )}
                </div>
              )}

              {isSigned ? (
                <AgreementExecutedCertificate owner={owner} />
              ) : (
                <AgreementSigningPad
                  viewerRole={viewerRole}
                  version={version}
                  signerName={signerName}
                  onSignerNameChange={setSignerName}
                  sigMode={sigMode}
                  onSigModeChange={setSigMode}
                  typedSig={typedSig}
                  onTypedSigChange={setTypedSig}
                  hasDrawn={hasDrawn}
                  onHasDrawnChange={setHasDrawn}
                  thumbData={thumbData}
                  onThumbDataChange={setThumbData}
                  onThumbUpload={handleThumbUpload}
                  acceptTerms={acceptTerms}
                  onAcceptTermsChange={setAcceptTerms}
                  acceptPrivacy={acceptPrivacy}
                  onAcceptPrivacyChange={setAcceptPrivacy}
                  acceptDeclaration={acceptDeclaration}
                  onAcceptDeclarationChange={setAcceptDeclaration}
                  canvasRef={canvasRef}
                  sending={sending}
                  submitting={submitting}
                  onSendToOwner={handleSendToOwner}
                  onSubmitSignature={handleSubmitSignature}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#EFE3CF] bg-white px-6 py-3 text-[11px] text-[#7A634A]">
          <span>
            Document Ref: <strong className="font-mono">{docId}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-[#2B1E12] px-4 py-1.5 text-xs font-semibold text-[#FCE8B3]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
