import { useId } from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

/** Realistic 3D glossy leaf logo for Social Buddy */
export function RealisticLogoIcon({ size = 24, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-leaf`} x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8F7CC" />
          <stop offset="45%" stopColor="#34D36C" />
          <stop offset="100%" stopColor="#146C3B" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="8" y1="6" x2="18" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#0E3B23" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter={`url(#${id}-shadow)`}>
        <path
          d="M26.5 5.5C15.5 5.5 7.5 11.5 6.5 21.5C6.2 24 8.5 26 11 25.5C20.5 23.8 26.5 16.5 26.5 5.5Z"
          fill={`url(#${id}-leaf)`}
        />
        <path
          d="M24 7.5C16.5 8 11 12.2 9.5 19.5C12.2 15.5 17 11.5 24 7.5Z"
          fill={`url(#${id}-shine)`}
        />
        <path
          d="M6.5 26.5C9.5 22 14.5 16.5 22 11.5"
          stroke="#E9FFF0"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/** Realistic 3D Dashboard / Overview Icon */
export function RealisticOverviewIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-g1`} x1="4" y1="4" x2="15" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE79B" />
          <stop offset="100%" stopColor="#1E8E4A" />
        </linearGradient>
        <linearGradient id={`${id}-g2`} x1="17" y1="4" x2="28" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD2AD" />
          <stop offset="100%" stopColor="#E68342" />
        </linearGradient>
        <linearGradient id={`${id}-g3`} x1="4" y1="17" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35C76A" />
          <stop offset="100%" stopColor="#165735" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="11" height="11" rx="3.5" fill={`url(#${id}-g1)`} />
      <rect x="5.5" y="5.2" width="8" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.4" />
      <rect x="17" y="4" width="11" height="11" rx="3.5" fill={`url(#${id}-g2)`} />
      <rect x="18.5" y="5.2" width="8" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="4" y="17" width="11" height="11" rx="3.5" fill={`url(#${id}-g3)`} />
      <rect x="17" y="17" width="11" height="11" rx="5.5" fill={`url(#${id}-g1)`} />
      <circle cx="22.5" cy="22.5" r="2.2" fill="#FFFFFF" fillOpacity="0.75" />
    </svg>
  );
}

/** Realistic 3D Chart / Progress Icon */
export function RealisticProgressIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-b1`} x1="0" y1="14" x2="0" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#91E6AD" />
          <stop offset="100%" stopColor="#28B85C" />
        </linearGradient>
        <linearGradient id={`${id}-b2`} x1="0" y1="8" x2="0" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4CE081" />
          <stop offset="100%" stopColor="#194B35" />
        </linearGradient>
        <linearGradient id={`${id}-line`} x1="5" y1="12" x2="27" y2="5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9C194" />
          <stop offset="100%" stopColor="#E67A35" />
        </linearGradient>
      </defs>
      <rect x="5" y="17" width="5.5" height="11" rx="2.5" fill={`url(#${id}-b1)`} />
      <rect x="13.25" y="12" width="5.5" height="16" rx="2.5" fill={`url(#${id}-b2)`} />
      <rect x="21.5" y="8" width="5.5" height="20" rx="2.5" fill={`url(#${id}-b1)`} />
      <path
        d="M5.5 13.5L13 8.5L19 10.5L26.5 4.5"
        stroke={`url(#${id}-line)`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26.5" cy="4.5" r="2.3" fill="#F2A36B" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  );
}

/** Realistic 3D AI Assistant / Bot Icon */
export function RealisticBotIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-head`} x1="6" y1="6" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE79B" />
          <stop offset="55%" stopColor="#28B85C" />
          <stop offset="100%" stopColor="#145234" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="9" y1="13" x2="23" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#143324" />
          <stop offset="100%" stopColor="#214D38" />
        </linearGradient>
      </defs>
      <rect x="14.75" y="3.5" width="2.5" height="4.5" rx="1.25" fill="#194B35" />
      <circle cx="16" cy="3.5" r="2.2" fill="#F2A36B" />
      <rect x="5" y="7.5" width="22" height="19" rx="7" fill={`url(#${id}-head)`} />
      <path d="M9 10.2C11.5 9.2 20.5 9.2 23 10.2" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="8.5" y="12.5" width="15" height="9" rx="4" fill={`url(#${id}-visor)`} />
      <circle cx="12.8" cy="17" r="1.9" fill="#91E6AD" />
      <circle cx="19.2" cy="17" r="1.9" fill="#91E6AD" />
      <circle cx="12.3" cy="16.4" r="0.6" fill="#FFFFFF" />
      <circle cx="18.7" cy="16.4" r="0.6" fill="#FFFFFF" />
    </svg>
  );
}

/** Realistic 3D SelfCheck / Clipboard Icon */
export function RealisticSelfCheckIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-board`} x1="6" y1="6" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EBFBF0" />
          <stop offset="100%" stopColor="#B8EBC9" />
        </linearGradient>
        <linearGradient id={`${id}-clip`} x1="11" y1="3" x2="21" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9C194" />
          <stop offset="100%" stopColor="#DF7C38" />
        </linearGradient>
      </defs>
      <rect x="6" y="5.5" width="20" height="23" rx="4.5" fill={`url(#${id}-board)`} stroke="#28B85C" strokeWidth="1.5" />
      <rect x="11" y="3" width="10" height="5" rx="2.5" fill={`url(#${id}-clip)`} />
      <circle cx="16" cy="16.5" r="5.5" fill="#28B85C" />
      <path d="M13.6 16.5L15.3 18.2L18.7 14.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="10.5" y="24" width="11" height="2" rx="1" fill="#194B35" fillOpacity="0.3" />
    </svg>
  );
}

/** Realistic 3D Book / Learn Icon */
export function RealisticLearnIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-cover`} x1="4" y1="7" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4CE081" />
          <stop offset="100%" stopColor="#194B35" />
        </linearGradient>
        <linearGradient id={`${id}-pages`} x1="6" y1="6" x2="26" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DFF6E7" />
        </linearGradient>
      </defs>
      <path d="M4 9.5C4 7.8 5.3 6.5 7 6.5H15.5V26H7C5.3 26 4 24.7 4 23V9.5Z" fill={`url(#${id}-cover)`} />
      <path d="M28 9.5C28 7.8 26.7 6.5 25 6.5H16.5V26H25C26.7 26 28 24.7 28 23V9.5Z" fill={`url(#${id}-cover)`} />
      <path d="M6.5 8.5C6.5 7.4 7.4 6.5 8.5 6.5H15.5V23.5H8.5C7.4 23.5 6.5 22.6 6.5 21.5V8.5Z" fill={`url(#${id}-pages)`} />
      <path d="M25.5 8.5C25.5 7.4 24.6 6.5 23.5 6.5H16.5V23.5H23.5C24.6 23.5 25.5 22.6 25.5 21.5V8.5Z" fill={`url(#${id}-pages)`} />
      <path d="M19.5 6.5H22.5V14.5L21 13.2L19.5 14.5V6.5Z" fill="#F2A36B" />
      <rect x="8.8" y="10.5" width="4.5" height="1.5" rx="0.75" fill="#91E6AD" />
      <rect x="8.8" y="13.8" width="4.5" height="1.5" rx="0.75" fill="#91E6AD" />
    </svg>
  );
}

/** Realistic 3D Heart / Help Icon */
export function RealisticHelpIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-heart`} x1="6" y1="6" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB88A" />
          <stop offset="50%" stopColor="#F28B50" />
          <stop offset="100%" stopColor="#C45621" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="35%" cy="30%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M16 26.8C16 26.8 5 20.1 5 12.2C5 8.6 7.8 5.8 11.2 5.8C13.3 5.8 15.1 6.9 16 8.5C16.9 6.9 18.7 5.8 20.8 5.8C24.2 5.8 27 8.6 27 12.2C27 20.1 16 26.8 16 26.8Z"
        fill={`url(#${id}-heart)`}
      />
      <path
        d="M16 26.8C16 26.8 5 20.1 5 12.2C5 8.6 7.8 5.8 11.2 5.8C13.3 5.8 15.1 6.9 16 8.5C16.9 6.9 18.7 5.8 20.8 5.8C24.2 5.8 27 8.6 27 12.2C27 20.1 16 26.8 16 26.8Z"
        fill={`url(#${id}-glow)`}
      />
    </svg>
  );
}

/** Realistic 3D Clock Icon */
export function RealisticClockIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-rim`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE79B" />
          <stop offset="100%" stopColor="#194B35" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E0F6E8" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="12.5" fill={`url(#${id}-rim)`} />
      <circle cx="16" cy="16" r="9.5" fill={`url(#${id}-face)`} />
      <path d="M16 10.5V16L19.8 18.2" stroke="#194B35" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="1.5" fill="#28B85C" />
    </svg>
  );
}

/** Realistic 3D Calendar Icon */
export function RealisticCalendarIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-top`} x1="4" y1="5" x2="28" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38CE6F" />
          <stop offset="100%" stopColor="#194B35" />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="4" y1="11" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBF5E4" />
        </linearGradient>
      </defs>
      <rect x="4.5" y="6.5" width="23" height="21" rx="5" fill={`url(#${id}-body)`} stroke="#28B85C" strokeWidth="1.4" />
      <path d="M4.5 11.5C4.5 8.7 6.7 6.5 9.5 6.5H22.5C25.3 6.5 27.5 8.7 27.5 11.5V13H4.5V11.5Z" fill={`url(#${id}-top)`} />
      <rect x="9.5" y="4" width="2.8" height="5" rx="1.4" fill="#F2A36B" />
      <rect x="19.7" y="4" width="2.8" height="5" rx="1.4" fill="#F2A36B" />
      <circle cx="11" cy="18" r="1.7" fill="#28B85C" />
      <circle cx="16" cy="18" r="1.7" fill="#28B85C" />
      <circle cx="21" cy="18" r="1.7" fill="#91E6AD" />
      <circle cx="11" cy="23" r="1.7" fill="#91E6AD" />
      <circle cx="16" cy="23" r="1.7" fill="#F2A36B" />
    </svg>
  );
}

/** Realistic 3D Target / Challenge Icon */
export function RealisticTargetIcon({ size = 24, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-outer`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5BE08B" />
          <stop offset="100%" stopColor="#194B35" />
        </linearGradient>
        <linearGradient id={`${id}-center`} x1="12" y1="12" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB88A" />
          <stop offset="100%" stopColor="#E26D2D" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="12.5" fill={`url(#${id}-outer)`} />
      <circle cx="16" cy="16" r="8.5" fill="#FFFFFF" />
      <circle cx="16" cy="16" r="5" fill={`url(#${id}-center)`} />
      <circle cx="14.8" cy="14.8" r="1.3" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
}

/** Realistic 3D Trophy / Award Icon */
export function RealisticTrophyIcon({ size = 24, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id={`${id}-gold`} x1="8" y1="4" x2="24" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE1A8" />
          <stop offset="50%" stopColor="#F2A36B" />
          <stop offset="100%" stopColor="#C46624" />
        </linearGradient>
      </defs>
      <path d="M9 7H23V14C23 17.9 19.9 21 16 21C12.1 21 9 17.9 9 14V7Z" fill={`url(#${id}-gold)`} />
      <path d="M9 9H6.5C5.4 9 4.5 9.9 4.5 11C4.5 13.5 6.5 15.5 9 15.5" stroke="#E08B4F" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M23 9H25.5C26.6 9 27.5 9.9 27.5 11C27.5 13.5 25.5 15.5 23 15.5" stroke="#E08B4F" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="14.5" y="20.5" width="3" height="4.5" fill="#D47A3C" />
      <rect x="10.5" y="25" width="11" height="3" rx="1.5" fill="#194B35" />
      <path d="M12.5 9.5V14" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Realistic 3D Mood Face (1 to 5) replacing flat OS emojis */
export function RealisticMoodFace({ level, size = 24, className = '' }: { level: number; size?: number; className?: string }) {
  const id = useId();
  const safeLevel = Math.min(5, Math.max(1, Math.round(level || 3)));

  const palettes: Record<number, { light: string; mid: string; dark: string; eye: string }> = {
    1: { light: '#FFD1D1', mid: '#F27C7C', dark: '#C03939', eye: '#4A1818' },
    2: { light: '#FFE2B8', mid: '#F5A65B', dark: '#C76E22', eye: '#4A2B12' },
    3: { light: '#FFF2B2', mid: '#F4CE52', dark: '#C49A1A', eye: '#47390A' },
    4: { light: '#CFF7DC', mid: '#56D381', dark: '#1F8A47', eye: '#103D21' },
    5: { light: '#B8F7CC', mid: '#28B85C', dark: '#146134', eye: '#0B361D' },
  };

  const p = palettes[safeLevel];

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <radialGradient id={`${id}-face`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="55%" stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="13" fill={`url(#${id}-face)`} />
      <ellipse cx="12.5" cy="9" rx="5" ry="2.2" transform="rotate(-15 12.5 9)" fill="#FFFFFF" fillOpacity="0.4" />

      {/* Eyes */}
      {safeLevel === 5 ? (
        <>
          <path d="M9.5 14C10.2 12.5 12 12.5 12.7 14" stroke={p.eye} strokeWidth="2" strokeLinecap="round" />
          <path d="M19.3 14C20 12.5 21.8 12.5 22.5 14" stroke={p.eye} strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="11.5" cy="13.8" r="1.7" fill={p.eye} />
          <circle cx="20.5" cy="13.8" r="1.7" fill={p.eye} />
          <circle cx="11" cy="13.2" r="0.5" fill="#FFFFFF" />
          <circle cx="20" cy="13.2" r="0.5" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth */}
      {safeLevel === 1 && (
        <path d="M11 22.5C12.5 19.5 19.5 19.5 21 22.5" stroke={p.eye} strokeWidth="2.1" strokeLinecap="round" />
      )}
      {safeLevel === 2 && (
        <path d="M11.5 21.5C13.5 20.3 18.5 20.3 20.5 21.5" stroke={p.eye} strokeWidth="2.1" strokeLinecap="round" />
      )}
      {safeLevel === 3 && (
        <path d="M11.5 20.5H20.5" stroke={p.eye} strokeWidth="2.1" strokeLinecap="round" />
      )}
      {safeLevel === 4 && (
        <path d="M11 19.5C12.5 22.5 19.5 22.5 21 19.5" stroke={p.eye} strokeWidth="2.1" strokeLinecap="round" />
      )}
      {safeLevel === 5 && (
        <path d="M10.5 18.5C12 23.5 20 23.5 21.5 18.5H10.5Z" fill={p.eye} />
      )}
    </svg>
  );
}

/** Realistic 3D Info / About App Icon */
export function RealisticAboutIcon({ size = 22, className = '' }: IconProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <radialGradient id={`${id}-orb`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#91E6AD" />
          <stop offset="55%" stopColor="#28B85C" />
          <stop offset="100%" stopColor="#145234" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="12.5" fill={`url(#${id}-orb)`} />
      <ellipse cx="12" cy="9" rx="4.5" ry="2" transform="rotate(-18 12 9)" fill="#FFFFFF" fillOpacity="0.4" />
      <circle cx="16" cy="10.8" r="1.7" fill="#FFFFFF" />
      <rect x="14.5" y="14.2" width="3" height="8" rx="1.5" fill="#FFFFFF" />
    </svg>
  );
}
