import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'default' | 'light' | 'obsidian';
  className?: string;
}

/**
 * Luxury botanical crest emblem for Farm2Market.
 * Features a deep emerald lacquer squircle, chamfered antique-gold hairline bezel,
 * rising harvest sun, and symmetrical sculptural grain leaves.
 */
export function BrandLogo({ size = 44, variant = 'default', className = '' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `f2m-bg-${uid}`;
  const goldId = `f2m-gold-${uid}`;
  const sheenId = `f2m-sheen-${uid}`;

  const isLight = variant === 'light';
  const isObsidian = variant === 'obsidian';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          {isLight ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F3EC" />
            </>
          ) : isObsidian ? (
            <>
              <stop offset="0%" stopColor="#163826" />
              <stop offset="55%" stopColor="#0C2217" />
              <stop offset="100%" stopColor="#07150E" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#1F623E" />
              <stop offset="55%" stopColor="#0F3722" />
              <stop offset="100%" stopColor="#092115" />
            </>
          )}
        </linearGradient>

        <linearGradient id={goldId} x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
          {isLight ? (
            <>
              <stop offset="0%" stopColor="#1D5F3C" />
              <stop offset="55%" stopColor="#0F3D25" />
              <stop offset="100%" stopColor="#0A2B1A" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FBE7AE" />
              <stop offset="42%" stopColor="#DFB153" />
              <stop offset="100%" stopColor="#AD771F" />
            </>
          )}
        </linearGradient>

        <linearGradient id={sheenId} x1="0" y1="0" x2="64" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLight ? '0.6' : '0.18'} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer lacquer squircle */}
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      {/* Subtle diagonal top sheen */}
      <path d="M0 16C0 7.163 7.163 0 16 0H48C56.837 0 64 7.163 64 16V24L0 40V16Z" fill={`url(#${sheenId})`} />

      {/* Double fine luxury bezel */}
      <rect
        x="3.75"
        y="3.75"
        width="56.5"
        height="56.5"
        rx="12.75"
        stroke={isLight ? '#C99B3E' : `url(#${goldId})`}
        strokeOpacity={isLight ? '0.55' : '0.62'}
        strokeWidth="1.2"
      />
      <rect
        x="6.5"
        y="6.5"
        width="51"
        height="51"
        rx="10.25"
        stroke={isLight ? '#1B5E3A' : '#F6DE9D'}
        strokeOpacity="0.16"
        strokeWidth="0.75"
      />

      {/* Rising harvest sun gem */}
      <circle cx="32" cy="19.5" r="4.6" fill={isLight ? '#C8922D' : `url(#${goldId})`} />
      {/* Fine sun halo */}
      <path
        d="M23.5 19.5C23.5 14.8056 27.3056 11 32 11C36.6944 11 40.5 14.8056 40.5 19.5"
        stroke={isLight ? '#C8922D' : `url(#${goldId})`}
        strokeOpacity="0.5"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Sculptural lower leaf wings */}
      <path
        d="M31.6 39.2C23.8 39.1 17.6 33.4 17.2 25.1C24.8 25.6 30.6 31.1 31.6 39.2Z"
        fill={`url(#${goldId})`}
      />
      <path
        d="M32.4 39.2C40.2 39.1 46.4 33.4 46.8 25.1C39.2 25.6 33.4 31.1 32.4 39.2Z"
        fill={`url(#${goldId})`}
        fillOpacity="0.88"
      />

      {/* Delicate upper crown shoots */}
      <path
        d="M31.4 31.6C27.5 30.8 24.4 27.6 24.2 23.2C28.1 23.8 30.9 27.2 31.4 31.6Z"
        fill={isLight ? '#C8922D' : `url(#${goldId})`}
        fillOpacity="0.9"
      />
      <path
        d="M32.6 31.6C36.5 30.8 39.6 27.6 39.8 23.2C35.9 23.8 33.1 27.2 32.6 31.6Z"
        fill={isLight ? '#C8922D' : `url(#${goldId})`}
        fillOpacity="0.78"
      />

      {/* Precision central stem */}
      <path
        d="M32 25.8V45.6"
        stroke={isLight ? '#C8922D' : `url(#${goldId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Grounded horizon curve */}
      <path
        d="M18.5 48.2C22.8 45.6 27.3 44.5 32 44.5C36.7 44.5 41.2 45.6 45.5 48.2"
        stroke={`url(#${goldId})`}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="32" cy="51.2" r="1.4" fill={isLight ? '#C8922D' : `url(#${goldId})`} />
    </svg>
  );
}
