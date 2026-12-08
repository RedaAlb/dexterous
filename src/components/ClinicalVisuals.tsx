import React from 'react';

/**
 * Clean custom SVG wordmark faithfully echoing Dexterous Endoscopes'
 * curved-arc typography.
 */
export const DexterousBrandLogo: React.FC<{ dark?: boolean; compact?: boolean }> = ({
  dark = false,
  compact = false,
}) => {
  const ink = dark ? '#FFFFFF' : '#141F35';
  return (
    <svg
      width={compact ? 144 : 168}
      height={compact ? 31 : 36}
      viewBox="0 0 188 40"
      fill="none"
      aria-label="Dexterous Endoscopes"
    >
      <text
        x="0"
        y="24"
        fill={ink}
        fontFamily="Satoshi, Plus Jakarta Sans, Inter, sans-serif"
        fontWeight="500"
        fontSize="26.5"
        letterSpacing="-0.032em"
      >
        dexterous
      </text>
      <path
        d="M36 29C47 35 63 35 77 29"
        stroke={ink}
        strokeWidth="1.65"
        strokeLinecap="round"
        opacity={dark ? '0.88' : '0.72'}
      />
      <text
        x="83"
        y="36.5"
        fill={ink}
        fontFamily="Satoshi, Inter, sans-serif"
        fontWeight="600"
        fontSize="7.4"
        letterSpacing="0.2em"
        opacity={dark ? '0.78' : '0.68'}
      >
        ENDOSCOPES
      </text>
    </svg>
  );
};
