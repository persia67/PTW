import React from 'react';

interface DanialSteelLogoProps {
  className?: string;
  style?: React.CSSProperties;
  isColor?: boolean;
  height?: number | string;
}

export default function DanialSteelLogo({
  className = '',
  style = {},
  isColor = true,
  height = 48
}: DanialSteelLogoProps) {
  const primaryColor = isColor ? '#241473' : '#000000';
  const gradId = isColor ? 'danialSteelGoldGrad' : 'danialSteelBwGrad';

  return (
    <svg
      viewBox="0 0 160 100"
      style={{
        height,
        width: 'auto',
        maxHeight: '100%',
        display: 'inline-block',
        verticalAlign: 'middle',
        ...style
      }}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isColor ? '#f59e0b' : '#666666'} />
          <stop offset="60%" stopColor={isColor ? '#ea580c' : '#333333'} />
          <stop offset="100%" stopColor={isColor ? '#c2410c' : '#111111'} />
        </linearGradient>
      </defs>

      {/* Top Center Mark */}
      <rect x="76" y="0" width="8" height="6" rx="1.5" fill={primaryColor} />

      {/* Emblem: 'D' outer & cutout */}
      <g fill={primaryColor}>
        <path
          d="M 52 10 
             L 98 10 
             C 114 10, 120 18, 120 34 
             C 120 50, 114 58, 98 58 
             L 52 58 
             Z 
             M 66 22 
             L 92 22 
             C 100 22, 104 26, 104 34 
             C 104 42, 100 46, 92 46 
             L 66 46 
             Z"
          fillRule="evenodd"
        />
      </g>

      {/* Molten Liquid Wave in Cutout */}
      <path
        d="M 66 34 
           Q 78 28, 86 36 
           T 104 32 
           L 104 46 
           L 66 46 
           Z"
        fill={`url(#${gradId})`}
      />

      {/* Typography: دانیال استیل */}
      <g fill={primaryColor}>
        {/* دانیال (Right side in RTL) */}
        {/* د */}
        <path d="M 148 76 L 148 68 C 148 64, 143 64, 138 64 L 133 64 L 133 70 L 139 70 C 141 70, 142 71, 142 73 L 142 76 Z" />
        {/* ا */}
        <rect x="125" y="62" width="5.5" height="14" rx="1" />
        {/* ن */}
        <path d="M 117 66 L 117 76 L 109 76 L 109 66 L 114.5 66 L 114.5 71.5 L 111.5 71.5 L 111.5 71.5 Z" />
        {/* ن dot */}
        <polygon points="113,57 116,60 113,63 110,60" />
        {/* ی */}
        <path d="M 106 70 L 106 76 L 99 76 L 99 70 Z" />
        {/* ی dots */}
        <polygon points="100,80 102.5,82.5 100,85 97.5,82.5" />
        <polygon points="105,80 107.5,82.5 105,85 102.5,82.5" />
        {/* ا */}
        <rect x="91" y="62" width="5.5" height="14" rx="1" />
        {/* ل */}
        <path d="M 83 62 L 88.5 62 L 88.5 76 L 68 76 L 68 70 L 83 70 Z" />

        {/* استیل (Left side) */}
        {/* ا */}
        <rect x="60" y="62" width="5.5" height="14" rx="1" />
        {/* س */}
        <path d="M 52 69 L 52 76 L 36 76 L 36 69 L 40.5 69 L 40.5 72.5 L 44 72.5 L 44 69 L 48 69 L 48 72.5 L 52 72.5 Z" />
        {/* ت */}
        <path d="M 33 69 L 33 76 L 26 76 L 26 69 Z" />
        {/* ت dots */}
        <polygon points="27,62 29.5,64.5 27,67 24.5,64.5" />
        <polygon points="32,62 34.5,64.5 32,67 29.5,64.5" />
        {/* ی */}
        <path d="M 23 70 L 23 76 L 16 76 L 16 70 Z" />
        {/* ی dots */}
        <polygon points="17,80 19.5,82.5 17,85 14.5,82.5" />
        <polygon points="22,80 24.5,82.5 22,85 19.5,82.5" />
        {/* ل */}
        <path d="M 13 62 L 13 76 C 13 81, 4 81, 0 81 L 0 75 C 6 75, 7.5 74, 7.5 70 L 7.5 62 Z" />
      </g>
    </svg>
  );
}
