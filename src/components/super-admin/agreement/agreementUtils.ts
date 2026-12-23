export const DEMO_THUMB_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" fill="none">
    <rect width="120" height="140" rx="14" fill="#FBF3E2" stroke="#C85A32" stroke-width="2" stroke-dasharray="4 3"/>
    <g stroke="#2E4A8F" stroke-width="2.2" stroke-linecap="round" opacity="0.88">
      <path d="M60 22c-20 0-34 15-34 36 0 28 12 52 34 52s34-24 34-52c0-21-14-36-34-36Z"/>
      <path d="M60 30c-15 0-26 12-26 28 0 23 10 43 26 43s26-20 26-43c0-16-11-28-26-28Z"/>
      <path d="M60 38c-11 0-19 9-19 21 0 17 7 33 19 33s19-16 19-33c0-12-8-21-19-21Z"/>
      <path d="M60 46c-7 0-12 6-12 14 0 12 4 23 12 23s12-11 12-23c0-8-5-14-12-14Z"/>
      <path d="M60 54c-3 0-5 3-5 7 0 6 2 13 5 13s5-7 5-13c0-4-2-7-5-7Z"/>
    </g>
    <text x="60" y="130" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#8A611E">VERIFIED THUMB</text>
  </svg>`
)}`;

export function buildThumbStampSvg(signerName: string): string {
  const safeName = (signerName || 'SIGNER')
    .trim()
    .slice(0, 18)
    .toUpperCase()
    .replace(/[<>&'"]/g, '');
  const ts = new Date().toISOString().slice(0, 16).replace('T', ' ');
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 156" fill="none">
      <rect width="140" height="156" rx="14" fill="#FBF3E2" stroke="#C85A32" stroke-width="2"/>
      <g stroke="#2E4A8F" stroke-width="2.2" stroke-linecap="round" opacity="0.9">
        <path d="M70 20c-20 0-34 15-34 36 0 28 12 52 34 52s34-24 34-52c0-21-14-36-34-36Z"/>
        <path d="M70 28c-15 0-26 12-26 28 0 23 10 43 26 43s26-20 26-43c0-16-11-28-26-28Z"/>
        <path d="M70 36c-11 0-19 9-19 21 0 17 7 33 19 33s19-16 19-33c0-12-8-21-19-21Z"/>
        <path d="M70 44c-7 0-12 6-12 14 0 12 4 23 12 23s12-11 12-23c0-8-5-14-12-14Z"/>
        <path d="M70 52c-3 0-5 3-5 7 0 6 2 13 5 13s5-7 5-13c0-4-2-7-5-7Z"/>
      </g>
      <text x="70" y="128" text-anchor="middle" font-family="sans-serif" font-size="8.5" font-weight="800" fill="#8A611E">THUMB IMPRESSION</text>
      <text x="70" y="140" text-anchor="middle" font-family="sans-serif" font-size="7.5" font-weight="700" fill="#2B1E12">${safeName}</text>
      <text x="70" y="149" text-anchor="middle" font-family="monospace" font-size="6.5" fill="#7A634A">${ts}</text>
    </svg>`
  )}`;
}

/**
 * Passive check only — never opens a browser passkey dialog.
 */
export async function isDeviceBiometricAvailable(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !window.PublicKeyCredential ||
    typeof window.PublicKeyCredential
      .isUserVerifyingPlatformAuthenticatorAvailable !== 'function'
  ) {
    return false;
  }
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function buildTypedSignatureDataUrl(text: string): string {
  const safeText = text.replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="100" viewBox="0 0 420 100">
    <rect width="420" height="100" fill="transparent"/>
    <text x="16" y="64" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="38" fill="#2B1E12">${safeText}</text>
    <line x1="14" y1="80" x2="400" y2="80" stroke="#C89238" stroke-width="1.5"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
