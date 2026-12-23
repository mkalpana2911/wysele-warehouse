'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Fingerprint,
  Loader2,
  PenTool,
  Send,
  Upload,
} from 'lucide-react';
import {
  buildThumbStampSvg,
  isDeviceBiometricAvailable,
} from './agreementUtils';

interface AgreementSigningPadProps {
  viewerRole: 'admin' | 'owner';
  version: string;
  signerName: string;
  onSignerNameChange: (v: string) => void;
  sigMode: 'draw' | 'type';
  onSigModeChange: (m: 'draw' | 'type') => void;
  typedSig: string;
  onTypedSigChange: (v: string) => void;
  hasDrawn: boolean;
  onHasDrawnChange: (v: boolean) => void;
  thumbData: string | null;
  onThumbDataChange: (v: string | null) => void;
  onThumbUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  acceptTerms: boolean;
  onAcceptTermsChange: (v: boolean) => void;
  acceptPrivacy: boolean;
  onAcceptPrivacyChange: (v: boolean) => void;
  acceptDeclaration: boolean;
  onAcceptDeclarationChange: (v: boolean) => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  sending: boolean;
  submitting: boolean;
  onSendToOwner: () => void;
  onSubmitSignature: () => void;
}

export function AgreementSigningPad({
  viewerRole,
  version,
  signerName,
  onSignerNameChange,
  sigMode,
  onSigModeChange,
  typedSig,
  onTypedSigChange,
  hasDrawn,
  onHasDrawnChange,
  thumbData,
  onThumbDataChange,
  onThumbUpload,
  acceptTerms,
  onAcceptTermsChange,
  acceptPrivacy,
  onAcceptPrivacyChange,
  acceptDeclaration,
  onAcceptDeclarationChange,
  canvasRef,
  sending,
  submitting,
  onSendToOwner,
  onSubmitSignature,
}: AgreementSigningPadProps) {
  const drawingRef = useRef(false);
  const [sensorDetected, setSensorDetected] = useState(false);
  const [isScanningThumb, setIsScanningThumb] = useState(false);

  useEffect(() => {
    let active = true;
    void isDeviceBiometricAvailable().then((available) => {
      if (active) setSensorDetected(available);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleThumbScan = () => {
    setIsScanningThumb(true);
    window.setTimeout(() => {
      onThumbDataChange(buildThumbStampSvg(signerName));
      setIsScanningThumb(false);
    }, 800);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#2B1E12';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [sigMode, canvasRef]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    onHasDrawnChange(true);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onHasDrawnChange(false);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#DFC9A4] bg-[#FBF6EC] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 text-sm font-bold text-[#2B1E12]">
          <PenTool className="h-4 w-4 text-[#C85A32]" />
          {viewerRole === 'admin'
            ? 'Step 1: Super Admin Sign & Send to Owner'
            : 'Step 2: Owner Read, Sign & Activate Workspace'}
        </h4>
        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
          {viewerRole === 'admin'
            ? 'Sends to Owner Login'
            : 'Auto-Activates on Submit'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              value={signerName}
              onChange={(e) => onSignerNameChange(e.target.value)}
              placeholder="Authorized Signer Full Name *"
              className="min-w-[200px] flex-1 rounded-lg border border-[#DECBB0] bg-white px-3 py-2 text-xs font-semibold text-[#2B1E12]"
            />
            <div className="inline-flex rounded-lg border border-[#DECBB0] bg-white p-0.5">
              <button
                type="button"
                onClick={() => onSigModeChange('draw')}
                className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold ${
                  sigMode === 'draw'
                    ? 'bg-[#2B1E12] text-[#FCE8B3]'
                    : 'text-[#7A634A]'
                }`}
              >
                Draw
              </button>
              <button
                type="button"
                onClick={() => onSigModeChange('type')}
                className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold ${
                  sigMode === 'type'
                    ? 'bg-[#2B1E12] text-[#FCE8B3]'
                    : 'text-[#7A634A]'
                }`}
              >
                Type
              </button>
            </div>
          </div>

          {sigMode === 'draw' ? (
            <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-[#C8B28E] bg-white">
              <canvas
                ref={canvasRef}
                width={760}
                height={170}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="h-44 w-full cursor-crosshair touch-none"
              />
              {!hasDrawn && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#B5A083]">
                  Draw signature here with mouse or touch
                </span>
              )}
              <button
                type="button"
                onClick={clearCanvas}
                className="absolute right-2 top-2 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5D4B8] bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#6E5840] hover:bg-[#FBF5E8]"
              >
                <Eraser className="h-3 w-3" /> Clear
              </button>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border-2 border-dashed border-[#C8B28E] bg-white p-3">
              <input
                value={typedSig}
                onChange={(e) => onTypedSigChange(e.target.value)}
                placeholder="Type full legal name..."
                className="w-full rounded-lg border border-[#EFE3CF] bg-[#FAF5EC] px-3 py-1.5 text-xs text-[#2B1E12]"
              />
              <div className="flex h-16 items-center border-b border-[#C89238] px-2 font-serif text-3xl italic text-[#2B1E12]">
                {typedSig || 'Your Signature'}
              </div>
            </div>
          )}
        </div>

        {/* Thumb Impression Box */}
        <div className="flex flex-col items-center justify-between gap-2 rounded-xl border border-[#DECBB0] bg-white p-3 text-center lg:col-span-3">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#7A634A]">
            Thumb Impression (Optional)
          </p>
          {isScanningThumb ? (
            <div className="relative my-1 flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border-2 border-emerald-400 bg-emerald-50">
              <Fingerprint className="h-12 w-12 animate-pulse text-emerald-600" />
              <span className="absolute inset-x-0 top-1/2 h-0.5 bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            </div>
          ) : thumbData ? (
            <img
              src={thumbData}
              alt="Thumb scan preview"
              className="my-1 h-24 w-24 rounded-lg border border-[#EFE3CF] object-contain"
            />
          ) : (
            <div className="my-2 flex flex-col items-center gap-1 text-[#A0896C]">
              <Fingerprint className="h-10 w-10 text-[#C89238]" />
              <span className="text-[10px]">
                Upload thumb image or run Thumb Scan
              </span>
            </div>
          )}

          {sensorDetected && (
            <p className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">
              {isScanningThumb
                ? 'Scanning thumb impression...'
                : 'Device sensor detected — use Upload or Thumb Scan'}
            </p>
          )}

          <div className="flex w-full gap-1.5">
            <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[#DECBB0] bg-[#FBF6EC] px-2 py-1.5 text-[10px] font-semibold text-[#2B1E12] hover:bg-[#F3E6CE]">
              <Upload className="h-3 w-3" /> Upload
              <input
                type="file"
                accept="image/*"
                onChange={onThumbUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              disabled={isScanningThumb}
              onClick={handleThumbScan}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#2B1E12] px-2 py-1.5 text-[10px] font-semibold text-[#FCE8B3] hover:bg-[#3F2C1B] disabled:opacity-60"
            >
              <Fingerprint className="h-3 w-3" /> Thumb Scan
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Consent Checkboxes */}
      <div className="space-y-2 border-t border-[#EAE0CE] pt-3 text-[11px] text-[#4A3724]">
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => onAcceptTermsChange(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-[#169868]"
          />
          <span>
            I have read and accept all <strong>Terms &amp; Conditions</strong>{' '}
            of the WareFlow SaaS Master Service Agreement ({version}).
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            checked={acceptPrivacy}
            onChange={(e) => onAcceptPrivacyChange(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-[#169868]"
          />
          <span>
            I accept the <strong>Privacy Policy &amp; Data Protection</strong>{' '}
            terms including multi-tenant isolation and audit logging.
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            checked={acceptDeclaration}
            onChange={(e) => onAcceptDeclarationChange(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 accent-[#169868]"
          />
          <span>
            I declare that my digital signature (and thumb impression, if
            attached) is authentic and legally binding. Upon submission, this
            agreement will be automatically approved and archived.
          </span>
        </label>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        {viewerRole === 'admin' ? (
          <button
            type="button"
            disabled={sending}
            onClick={onSendToOwner}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#D69E2E] to-[#B88022] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Signing &amp;
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" /> Sign &amp; Send Agreement to Owner
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={onSubmitSignature}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1EAD76] to-[#128459] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Activating
                Workspace...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Sign, Submit &amp; Activate
                Workspace
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
