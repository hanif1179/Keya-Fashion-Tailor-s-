import React from 'react';

interface Props {
  type: string;
  className?: string;
}

/**
 * Clean, technical fashion flat-sketch SVG illustrations for all garment categories.
 * Adapts automatically to light and dark themes via currentColor.
 */
export const GarmentIllustration: React.FC<Props> = ({ type, className = 'w-12 h-12' }) => {
  const common = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  };

  switch (type) {
    case 'kameez':
    case 'kurti':
      return (
        <svg {...common}>
          <path d="M24 8 L32 14 L40 8 L50 14 L55 30 L47 32 L44 21 L44 56 L38 56 L38 42 L26 42 L26 56 L20 56 L20 21 L17 32 L9 30 L14 14 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M24 8 Q32 18 40 8" stroke="#D4A017" strokeWidth="2.2" />
          <line x1="32" y1="14" x2="32" y2="25" stroke="#D4A017" strokeWidth="1.6" />
          <line x1="20" y1="42" x2="20" y2="56" stroke="#D4A017" strokeWidth="1.8" />
          <line x1="44" y1="42" x2="44" y2="56" stroke="#D4A017" strokeWidth="1.8" />
        </svg>
      );
    case 'blouse':
      return (
        <svg {...common}>
          <path d="M22 14 Q32 24 42 14 L51 18 L55 29 L47 32 L45 25 L43 44 L21 44 L19 25 L17 32 L9 29 L13 18 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M22 14 Q32 26 42 14" stroke="#D4A017" strokeWidth="2.2" />
          <path d="M26 44 L28 33" stroke="#D4A017" strokeWidth="1.5" />
          <path d="M38 44 L36 33" stroke="#D4A017" strokeWidth="1.5" />
        </svg>
      );
    case 'maxi':
    case 'night_dress':
      return (
        <svg {...common}>
          <path d="M24 8 Q32 15 40 8 L48 13 L50 26 L44 26 L42 19 L50 56 L14 56 L22 19 L20 26 L14 26 L16 13 Z" fill="currentColor" fillOpacity="0.08" />
          <line x1="22" y1="22" x2="42" y2="22" stroke="#D4A017" strokeWidth="2" />
        </svg>
      );
    case 'gown':
    case 'frock':
    case 'baby_dress':
      return (
        <svg {...common}>
          <path d="M24 9 Q32 16 40 9 L46 13 L42 27 L55 56 L9 56 L22 27 L18 13 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M22 27 Q32 30 42 27" stroke="#D4A017" strokeWidth="2.4" />
          <path d="M22 44 L32 56 L42 44" strokeOpacity="0.4" />
        </svg>
      );
    case 'salwar':
    case 'palazzo':
      return (
        <svg {...common}>
          <path d="M18 10 L46 10 L51 54 L36 54 L32 28 L28 54 L13 54 Z" fill="currentColor" fillOpacity="0.08" />
          <rect x="18" y="10" width="28" height="6" stroke="#D4A017" strokeWidth="2" />
        </svg>
      );
    case 'skirt':
    case 'lehenga':
      return (
        <svg {...common}>
          <path d="M21 12 L43 12 L55 54 L9 54 Z" fill="currentColor" fillOpacity="0.08" />
          <rect x="21" y="10" width="22" height="5" stroke="#D4A017" strokeWidth="2" />
          <line x1="27" y1="15" x2="21" y2="54" strokeOpacity="0.35" />
          <line x1="37" y1="15" x2="43" y2="54" strokeOpacity="0.35" />
        </svg>
      );
    case 'abaya':
    case 'burqa':
      return (
        <svg {...common}>
          <path d="M24 7 Q32 12 40 7 L51 12 L57 42 L48 44 L45 24 L50 57 L14 57 L19 24 L16 44 L7 42 L13 12 Z" fill="currentColor" fillOpacity="0.12" />
          <line x1="32" y1="10" x2="32" y2="57" stroke="#D4A017" strokeWidth="1.6" />
        </svg>
      );
    case 'shirt':
      return (
        <svg {...common}>
          <path d="M24 9 L32 14 L40 9 L50 13 L56 36 L48 38 L45 22 L45 53 L19 53 L19 22 L16 38 L8 36 L14 13 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M24 9 L28 16 L32 14 L36 16 L40 9" stroke="#D4A017" strokeWidth="2" />
          <line x1="32" y1="14" x2="32" y2="53" stroke="#D4A017" strokeWidth="1.5" strokeDasharray="3 3" />
          <rect x="35" y="25" width="6" height="6" rx="1" strokeOpacity="0.6" />
        </svg>
      );
    case 'tshirt':
      return (
        <svg {...common}>
          <path d="M23 11 Q32 18 41 11 L52 15 L56 27 L47 30 L45 22 L45 53 L19 53 L19 22 L17 30 L8 27 L12 15 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M23 11 Q32 20 41 11" stroke="#D4A017" strokeWidth="2.2" />
        </svg>
      );
    case 'polo':
      return (
        <svg {...common}>
          <path d="M23 10 L32 14 L41 10 L52 14 L56 27 L47 30 L45 22 L45 53 L19 53 L19 22 L17 30 L8 27 L12 14 Z" fill="currentColor" fillOpacity="0.08" />
          <path d="M23 10 L28 17 L32 14 L36 17 L41 10" stroke="#D4A017" strokeWidth="2" />
          <line x1="32" y1="14" x2="32" y2="27" stroke="#D4A017" strokeWidth="2.2" />
        </svg>
      );
    case 'panjabi':
      return (
        <svg {...common}>
          <path d="M25 7 L39 7 L49 12 L55 38 L47 40 L44 21 L44 57 L20 57 L20 21 L17 40 L9 38 L15 12 Z" fill="currentColor" fillOpacity="0.08" />
          <rect x="25" y="6" width="14" height="4" rx="1" stroke="#D4A017" strokeWidth="2" />
          <line x1="32" y1="10" x2="32" y2="29" stroke="#D4A017" strokeWidth="2.4" />
        </svg>
      );
    case 'trouser':
      return (
        <svg {...common}>
          <path d="M19 8 L45 8 L46 56 L35 56 L32 26 L29 56 L18 56 Z" fill="currentColor" fillOpacity="0.08" />
          <line x1="19" y1="14" x2="45" y2="14" stroke="#D4A017" strokeWidth="2" />
          <line x1="32" y1="14" x2="32" y2="24" stroke="#D4A017" strokeWidth="1.6" />
        </svg>
      );
    case 'shorts':
      return (
        <svg {...common}>
          <path d="M17 14 L47 14 L50 42 L35 42 L32 30 L29 42 L14 42 Z" fill="currentColor" fillOpacity="0.08" />
          <line x1="17" y1="20" x2="47" y2="20" stroke="#D4A017" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="14" y="14" width="36" height="36" rx="6" fill="currentColor" fillOpacity="0.07" />
          <path d="M24 24 L40 40 M40 24 L24 40" stroke="#D4A017" strokeWidth="2.2" />
          <circle cx="24" cy="40" r="3.5" />
          <circle cx="40" cy="40" r="3.5" />
        </svg>
      );
  }
};
