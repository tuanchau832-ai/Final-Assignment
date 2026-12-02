/* The team logo: two green pillars (H) crossed by a blue wave (W), with the wordmark. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return <svg className="logo-mark" width={size} height={size * 0.6} viewBox="0 0 160 96" aria-hidden="true" focusable="false">
    <rect x="36" y="2" width="17" height="92" rx="8.5" fill="var(--logo-green)"/>
    <rect x="107" y="2" width="17" height="92" rx="8.5" fill="var(--logo-green)"/>
    <path d="M6 54C14 40 26 33 38 37C50 41 54 70 62 70C70 70 74 40 80 40C86 40 90 70 98 70C106 70 110 41 122 37C134 33 146 40 154 54" fill="none" stroke="var(--logo-gap, #fff)" strokeWidth="27" strokeLinecap="round"/>
    <path d="M6 54C14 40 26 33 38 37C50 41 54 70 62 70C70 70 74 40 80 40C86 40 90 70 98 70C106 70 110 41 122 37C134 33 146 40 154 54" fill="none" stroke="var(--logo-blue)" strokeWidth="16" strokeLinecap="round"/>
  </svg>;
}
export default function Brand() {
  return <span className="ww-brand"><LogoMark/><span className="ww-word"><small>Hanoi</small><b>Water<em>Watch</em></b></span></span>;
}
