import React from 'react';

/**
 * Crisp custom Swiss-MedTech vector logo echoing Dexterous Endoscopes'
 * exact curved-arc wordmark.
 */
export const DexterousBrandLogo: React.FC<{ dark?: boolean; compact?: boolean }> = ({
  dark = false,
  compact = false,
}) => {
  const ink = dark ? '#FFFFFF' : '#1E2A44';
  const accent = dark ? '#3EC6B0' : '#1E2A44';
  return (
    <svg
      width={compact ? 148 : 172}
      height={compact ? 32 : 36}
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
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity={dark ? '0.92' : '0.78'}
      />
      <text
        x="83"
        y="36.5"
        fill={ink}
        fontFamily="Satoshi, Inter, sans-serif"
        fontWeight="600"
        fontSize="7.4"
        letterSpacing="0.2em"
        opacity={dark ? '0.82' : '0.74'}
      >
        ENDOSCOPES
      </text>
    </svg>
  );
};

/**
 * Bespoke crisp SVG schematic icons for the 4 Clinical Application areas
 * on /technology (Sinus & Larynx, Guidewires, Ureter & Kidney, Cardiac Ablation).
 */
export const ApplicationSchematicSvg: React.FC<{
  kind: 'ent' | 'guidewires' | 'urology' | 'ablation';
}> = ({ kind }) => {
  if (kind === 'ent') {
    return (
      <svg viewBox="0 0 320 170" fill="none" className="app-schematic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="entGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF5446" />
            <stop offset="48%" stopColor="#457BCB" />
            <stop offset="100%" stopColor="#1E2A44" />
          </linearGradient>
        </defs>
        {/* Subtle technical Swiss coordinate grid */}
        <path d="M24 30H296M24 85H296M24 140H296M95 16V154M225 16V154" stroke="#1E2A44" strokeOpacity="0.06" strokeWidth="1" />
        {/* Stylized sagittal sinus & larynx anatomical corridor */}
        <path
          d="M78 28C115 24 152 38 172 64C186 82 184 114 166 138C152 152 128 156 112 146"
          stroke="#1E2A44"
          strokeOpacity="0.18"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M174 52C206 44 236 52 248 74C256 90 248 112 228 116"
          stroke="#3EC6B0"
          strokeOpacity="0.18"
          strokeWidth="16"
          strokeLinecap="round"
        />
        {/* Variable stiffness ENTscope tracing smoothly into frontal/laryngeal recess */}
        <path
          d="M36 86C74 86 112 84 142 74C164 66 184 54 214 58C234 61 244 74 238 92"
          stroke="url(#entGrad)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Locked target focal ring & laser micro-beam */}
        <circle cx="238" cy="92" r="15" stroke="#3EC6B0" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="238" cy="92" r="5" fill="#1E2A44" stroke="#FFFFFF" strokeWidth="1.5" />
        <line x1="238" y1="97" x2="233" y2="115" stroke="#EF5446" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="232" cy="117" r="7" fill="#EF5446" fillOpacity="0.28" />
        <circle cx="232" cy="117" r="3" fill="#EF5446" />
        {/* Crisp callout labels */}
        <rect x="26" y="18" width="84" height="22" rx="11" fill="#FFFFFF" stroke="#1E2A44" strokeOpacity="0.12" />
        <text x="68" y="32.5" textAnchor="middle" fill="#1E2A44" fontSize="9.5" fontWeight="600">
          Frontal Sinus
        </text>
        <rect x="192" y="128" width="102" height="22" rx="11" fill="#1E2A44" />
        <text x="243" y="142.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="600">
          Locked Tip · 0 Drift
        </text>
      </svg>
    );
  }

  if (kind === 'guidewires') {
    return (
      <svg viewBox="0 0 320 170" fill="none" className="app-schematic-svg" aria-hidden="true">
        <path d="M24 30H296M24 85H296M24 140H296M110 16V154M210 16V154" stroke="#1E2A44" strokeOpacity="0.06" strokeWidth="1" />
        {/* Bifurcating vascular lumen */}
        <path
          d="M36 128C92 124 128 96 154 74C180 52 218 40 278 46"
          stroke="#1E2A44"
          strokeOpacity="0.13"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M154 74C188 86 218 112 272 124"
          stroke="#1E2A44"
          strokeOpacity="0.1"
          strokeWidth="16"
          strokeLinecap="round"
        />
        {/* Variable stiffness guidewire */}
        <path
          d="M36 128C92 124 128 96 154 74C180 52 218 40 264 45"
          stroke="#1E2A44"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M214 43C234 41 250 43 266 45"
          stroke="#3EC6B0"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="154" cy="74" r="14" stroke="#457BCB" strokeWidth="1.4" strokeDasharray="3 3" />
        <circle cx="268" cy="45" r="5" fill="#3EC6B0" />
        <rect x="176" y="128" width="114" height="22" rx="11" fill="#FFFFFF" stroke="#1E2A44" strokeOpacity="0.14" />
        <text x="233" y="142.5" textAnchor="middle" fill="#1E2A44" fontSize="9.5" fontWeight="600">
          On-Demand Rail Support
        </text>
      </svg>
    );
  }

  if (kind === 'urology') {
    return (
      <svg viewBox="0 0 320 170" fill="none" className="app-schematic-svg" aria-hidden="true">
        <path d="M24 30H296M24 85H296M24 140H296M110 16V154M210 16V154" stroke="#1E2A44" strokeOpacity="0.06" strokeWidth="1" />
        {/* Renal pelvis & lower-pole calyx contour */}
        <path
          d="M156 32C206 24 252 46 254 88C256 130 210 148 166 134C144 126 134 106 138 86C142 64 132 40 156 32Z"
          fill="#1E2A44"
          fillOpacity="0.06"
          stroke="#1E2A44"
          strokeOpacity="0.18"
          strokeWidth="2"
        />
        {/* Ureter path entering lower calyx */}
        <path
          d="M52 146C78 134 110 112 136 92C162 72 192 78 206 102C212 114 202 124 190 122"
          stroke="#1E2A44"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Lower-pole stone + laser */}
        <polygon points="172,118 182,112 188,122 178,129" fill="#EF5446" fillOpacity="0.75" />
        <circle cx="180" cy="120" r="14" stroke="#EF5446" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="2.5 2.5" />
        <rect x="26" y="20" width="106" height="22" rx="11" fill="#FFFFFF" stroke="#1E2A44" strokeOpacity="0.14" />
        <text x="79" y="34.5" textAnchor="middle" fill="#1E2A44" fontSize="9.5" fontWeight="600">
          Lower-Pole Access
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 170" fill="none" className="app-schematic-svg" aria-hidden="true">
      <path d="M24 30H296M24 85H296M24 140H296M110 16V154M210 16V154" stroke="#1E2A44" strokeOpacity="0.06" strokeWidth="1" />
      {/* Stylized atrial chamber & pulmonary vein ostia */}
      <ellipse cx="188" cy="84" rx="74" ry="54" fill="#1E2A44" fillOpacity="0.05" stroke="#1E2A44" strokeOpacity="0.18" strokeWidth="2" />
      <path
        d="M42 138C88 122 126 104 162 88C194 74 224 62 246 66"
        stroke="#1E2A44"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Consistent contact force pulse rings at cardiac wall */}
      <circle cx="248" cy="66" r="18" stroke="#3EC6B0" strokeOpacity="0.35" strokeWidth="1.5" />
      <circle cx="248" cy="66" r="10" stroke="#3EC6B0" strokeWidth="2" />
      <circle cx="248" cy="66" r="4.5" fill="#EF5446" />
      <rect x="26" y="20" width="112" height="22" rx="11" fill="#FFFFFF" stroke="#1E2A44" strokeOpacity="0.14" />
      <text x="82" y="34.5" textAnchor="middle" fill="#1E2A44" fontSize="9.5" fontWeight="600">
        Steady Contact Force
      </text>
    </svg>
  );
};

/**
 * Architectural EPFL Robotics Lab Visual Card (self-contained editorial visual
 * replacing generic/duplicated lab photos on Home, Technology & Team pages).
 */
export const EpflResearchVisual: React.FC<{ variant?: 'light' | 'dark' }> = ({
  variant = 'light',
}) => {
  const isDark = variant === 'dark';
  return (
    <div className={`epfl-visual-card ${isDark ? 'is-dark' : ''}`}>
      <svg viewBox="0 0 560 400" fill="none" className="epfl-visual-svg" aria-label="EPFL Laboratory of Intelligent Systems variable stiffness architecture">
        <defs>
          <radialGradient id="labHalo" cx="0.72" cy="0.28" r="0.75">
            <stop offset="0%" stopColor="#3EC6B0" stopOpacity="0.26" />
            <stop offset="55%" stopColor="#457BCB" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#1E2A44" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="shaftLab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF5446" />
            <stop offset="50%" stopColor="#5994D8" />
            <stop offset="100%" stopColor="#3EC6B0" />
          </linearGradient>
        </defs>
        <rect width="560" height="400" rx="20" fill={isDark ? '#141E33' : '#1E2A44'} />
        <rect width="560" height="400" rx="20" fill="url(#labHalo)" />
        {/* Precision Swiss engineering grid */}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v-${i}`} x1={40 + i * 48} y1="24" x2={40 + i * 48} y2="376" stroke="#FFFFFF" strokeOpacity="0.06" />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h-${i}`} x1="24" y1={44 + i * 52} x2="536" y2={44 + i * 52} stroke="#FFFFFF" strokeOpacity="0.06" />
        ))}

        {/* Blueprint schematic of variable-stiffness cross-section & braided curve */}
        <circle cx="385" cy="186" r="102" stroke="#FFFFFF" strokeOpacity="0.12" strokeDasharray="4 5" />
        <circle cx="385" cy="186" r="68" stroke="#3EC6B0" strokeOpacity="0.32" strokeWidth="1.5" />

        {/* Cross-section layers (outer braid, stiffness layer, lumen, camera/LEDs) */}
        <circle cx="385" cy="186" r="46" fill="#263758" stroke="#89B9EB" strokeWidth="2.5" />
        <circle cx="385" cy="168" r="10" fill="#0B1324" stroke="#79B1E1" strokeWidth="1.6" />
        <circle cx="382" cy="165" r="3" fill="#79D2FF" />
        <rect x="357" y="162" width="10" height="12" rx="2.5" fill="#FFE082" />
        <rect x="403" y="162" width="10" height="12" rx="2.5" fill="#FFE082" />
        <circle cx="385" cy="204" r="15" fill="#0A111F" stroke="#3EC6B0" strokeWidth="2.2" />
        <circle cx="385" cy="204" r="7" fill="#3EC6B0" fillOpacity="0.45" />

        {/* Sweeping variable-stiffness spline schematic on left */}
        <path
          d="M54 316C110 314 148 258 170 202C194 142 224 106 274 114C302 118 320 140 338 164"
          stroke="url(#shaftLab)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M54 316C110 314 148 258 170 202C194 142 224 106 274 114C302 118 320 140 338 164"
          stroke="#FFFFFF"
          strokeOpacity="0.5"
          strokeWidth="1.6"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Telemetry callout badges */}
        <rect x="36" y="34" width="214" height="32" rx="16" fill="#FFFFFF" fillOpacity="0.09" stroke="#FFFFFF" strokeOpacity="0.16" />
        <circle cx="54" cy="50" r="4.5" fill="#3EC6B0" />
        <text x="68" y="54" fill="#FFFFFF" fontSize="11.5" fontWeight="600" fontFamily="Satoshi, Inter, sans-serif">
          EPFL · Lab of Intelligent Systems
        </text>

        <rect x="36" y="328" width="150" height="40" rx="10" fill="#0F182B" stroke="#FFFFFF" strokeOpacity="0.14" />
        <text x="50" y="345" fill="#9BB5D6" fontSize="9.5" fontWeight="600">STIFFNESS RATIO</text>
        <text x="50" y="361" fill="#FFFFFF" fontSize="13.5" fontWeight="700">Soft ↔ Rigid &lt; 1s</text>

        <rect x="200" y="328" width="156" height="40" rx="10" fill="#0F182B" stroke="#FFFFFF" strokeOpacity="0.14" />
        <text x="214" y="345" fill="#9BB5D6" fontSize="9.5" fontWeight="600">DISTAL OPTICS</text>
        <text x="214" y="361" fill="#3EC6B0" fontSize="13.5" fontWeight="700">HD Cam + Dual LED</text>

        <rect x="370" y="328" width="154" height="40" rx="10" fill="#0F182B" stroke="#FFFFFF" strokeOpacity="0.14" />
        <text x="384" y="345" fill="#9BB5D6" fontSize="9.5" fontWeight="600">RESEARCH HERITAGE</text>
        <text x="384" y="361" fill="#FFFFFF" fontSize="13.5" fontWeight="700">8+ Yrs · 3 Patents</text>
      </svg>
    </div>
  );
};
