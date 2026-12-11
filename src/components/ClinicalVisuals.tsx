import React, { useState } from 'react';
import { ApplicationSchematicId } from '../data/siteContent';

export { DexterousBrandLogo, DexterousMark } from './BrandLogo';

type TradeoffMode = 'rigid' | 'soft' | 'variable';

const TRADEOFF_MODES: {
  id: TradeoffMode;
  label: string;
  shortLabel: string;
  reach: string;
  force: string;
  stability: string;
  note: string;
}[] = [
  {
    id: 'rigid',
    label: 'Rigid endoscope',
    shortLabel: 'Rigid',
    reach: 'Blocked at curve',
    force: 'High',
    stability: 'High',
    note: 'A straight rigid shaft stops against curved anatomical walls, forcing instrument swaps or open surgical access.',
  },
  {
    id: 'soft',
    label: 'Soft endoscope',
    shortLabel: 'Soft',
    reach: 'Navigates curve',
    force: 'Low (buckles)',
    stability: 'Amplifies tremor',
    note: 'A conventional flexible scope reaches around bends, but bows backward under load and loses tip precision.',
  },
  {
    id: 'variable',
    label: 'Variable stiffness',
    shortLabel: 'Variable',
    reach: 'Full curved access',
    force: 'High (locked rigid)',
    stability: 'Steady at target',
    note: 'Glides smoothly in the soft state, then locks rigid in under a second to transfer force cleanly without buckling.',
  },
];

/**
 * Luminous silk-mist interactive schematic — direct visual sibling to the 3D hero.
 * Zero CAD dot-grid or dev-docs mono styling; smooth dual-state coral/cobalt visuals.
 */
export const StiffnessTradeoffSchematic: React.FC = () => {
  const [mode, setMode] = useState<TradeoffMode>('variable');
  const active = TRADEOFF_MODES.find((m) => m.id === mode) ?? TRADEOFF_MODES[2];

  return (
    <figure className="tradeoff-card">
      <div className="tradeoff-head">
        <div className="tradeoff-title-wrap">
          <span className="eyebrow">
            <span className={`eyebrow-dot ${mode === 'variable' ? 'is-cobalt' : ''}`} />
            Interactive comparison
          </span>
          <span className="tradeoff-title">Curved anatomical access vs. applied tip force</span>
        </div>

        <div className="tradeoff-tabs" role="tablist" aria-label="Compare endoscope stiffness modes">
          {TRADEOFF_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={`tradeoff-tab ${mode === item.id ? `is-active mode-${item.id}` : ''}`}
              onClick={() => setMode(item.id)}
            >
              {item.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className={`tradeoff-stage mode-${mode}`}>
        <svg
          viewBox="0 0 720 320"
          className="tradeoff-svg"
          role="img"
          aria-label={`Visual comparison showing ${active.label}: ${active.note}`}
        >
          <defs>
            <linearGradient id="corridorFill" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F5F8FD" />
            </linearGradient>
            <linearGradient id="rigidShaftGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0E2144" />
              <stop offset="68%" stopColor="#1A3B7A" />
              <stop offset="100%" stopColor="#1E54C8" />
            </linearGradient>
            <linearGradient id="softShaftGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C93B2C" />
              <stop offset="65%" stopColor="#E04E3E" />
              <stop offset="100%" stopColor="#F47162" />
            </linearGradient>
            <radialGradient id="targetTissueGrad" cx="42%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FFABA2" />
              <stop offset="55%" stopColor="#E96153" />
              <stop offset="100%" stopColor="#C83C2E" />
            </radialGradient>
            <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <marker
              id="tipArrowCobalt"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#1E54C8" />
            </marker>
            <marker
              id="tipArrowCoral"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#E04E3E" />
            </marker>
          </defs>

          {/* Sculpted anatomical curved sinus / airway corridor */}
          <path
            d="M 48 168 L 246 168 C 324 168, 366 128, 394 84 C 416 48, 452 38, 510 38 L 606 38
               C 626 38, 636 52, 636 72 L 636 108 C 636 128, 622 140, 602 140 L 516 140
               C 478 140, 460 152, 438 188 C 402 248, 336 260, 246 260 L 48 260 Z"
            fill="url(#corridorFill)"
            stroke="rgba(10, 19, 36, 0.13)"
            strokeWidth="1.6"
          />

          {/* Subtle anatomical entry centerline */}
          <line
            x1="56"
            y1="214"
            x2="372"
            y2="214"
            stroke="rgba(10, 19, 36, 0.09)"
            strokeWidth="1.2"
            strokeDasharray="5 5"
          />

          <text x="58" y="152" className="svg-label" fill="#6C7A92">
            Anatomical entry
          </text>
          <text x="454" y="24" className="svg-label" fill="#6C7A92">
            Confined curved cavity
          </text>

          {/* Translucent Coral Target Tissue Node (visual sibling to 3D hero!) */}
          <g transform="translate(572, 89)">
            <circle
              r="30"
              fill="rgba(224, 78, 62, 0.09)"
              stroke="rgba(224, 78, 62, 0.3)"
              strokeWidth="1.2"
              strokeDasharray={mode === 'rigid' ? '4 4' : undefined}
              className={mode === 'variable' ? 'anim-pulse-ring' : undefined}
            />
            <circle
              r="18"
              fill="url(#targetTissueGrad)"
              opacity={mode === 'rigid' ? 0.42 : 0.94}
            />
            <circle cx="-5" cy="-5" r="5" fill="#FFFFFF" opacity={mode === 'rigid' ? 0.25 : 0.42} />
          </g>
          <text x="646" y="86" className="svg-label" fill="#0A1324">
            Target
          </text>
          <text x="646" y="101" className="svg-sublabel" fill="#6C7A92">
            tissue
          </text>

          {/* === MODE 1: RIGID ENDOSCOPE === */}
          <g
            style={{
              opacity: mode === 'rigid' ? 1 : 0,
              transition: 'opacity 260ms ease',
              pointerEvents: 'none',
            }}
          >
            {/* Straight metallic shaft blocked by wall */}
            <line
              x1="44"
              y1="214"
              x2="388"
              y2="214"
              stroke="#0A1324"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <line
              x1="48"
              y1="211"
              x2="384"
              y2="211"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Blocked contact ring */}
            <g transform="translate(398, 214)">
              <circle
                r="17"
                fill="rgba(224, 78, 62, 0.1)"
                stroke="#E04E3E"
                strokeWidth="1.6"
                className="anim-pulse-ring"
              />
              <path
                d="M -5 -5 L 5 5 M 5 -5 L -5 5"
                stroke="#E04E3E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>

            {/* Unreachable dashed trace */}
            <path
              d="M 416 198 C 446 164, 480 124, 536 96"
              fill="none"
              stroke="#E04E3E"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              opacity="0.52"
            />

            {/* Clean status pill */}
            <g transform="translate(396, 272)">
              <rect
                x="0"
                y="0"
                width="206"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="rgba(224, 78, 62, 0.28)"
                strokeWidth="1.2"
              />
              <circle cx="15" cy="15" r="4" fill="#E04E3E" />
              <text x="27" y="19" className="svg-pill-text" fill="#B93628">
                Blocked at anatomical bend
              </text>
            </g>
          </g>

          {/* === MODE 2: SOFT ENDOSCOPE (BUCKLING UNDER LOAD) === */}
          <g
            style={{
              opacity: mode === 'soft' ? 1 : 0,
              transition: 'opacity 260ms ease',
              pointerEvents: 'none',
            }}
          >
            {/* Intended unloaded path */}
            <path
              d="M 44 214 L 250 214 C 332 214, 386 178, 414 128 C 434 94, 464 89, 524 89"
              fill="none"
              stroke="rgba(10, 19, 36, 0.14)"
              strokeWidth="2"
              strokeDasharray="5 5"
            />

            {/* Buckled flexible coral shaft bowing under reaction load */}
            <path
              d="M 44 214 L 196 214 C 262 214, 302 252, 362 246 C 414 240, 438 178, 448 134 C 458 96, 480 94, 514 96"
              fill="none"
              stroke="url(#softShaftGrad)"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Buckling deflection cue */}
            <line
              x1="346"
              y1="204"
              x2="346"
              y2="236"
              stroke="#E04E3E"
              strokeWidth="1.8"
              markerEnd="url(#tipArrowCoral)"
            />

            {/* Animated tip instability tremor */}
            <g className="anim-tremor">
              <circle cx="516" cy="96" r="6" fill="#FFFFFF" stroke="#E04E3E" strokeWidth="2.2" />
              <path
                d="M 526 84 Q 535 96 526 108"
                fill="none"
                stroke="#E04E3E"
                strokeWidth="1.5"
                strokeDasharray="2.5 2.5"
              />
              <line
                x1="524"
                y1="96"
                x2="544"
                y2="96"
                stroke="#E04E3E"
                strokeWidth="1.8"
                markerEnd="url(#tipArrowCoral)"
              />
            </g>

            {/* Clean status pills */}
            <g transform="translate(186, 272)">
              <rect
                x="0"
                y="0"
                width="192"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="rgba(224, 78, 62, 0.28)"
                strokeWidth="1.2"
              />
              <circle cx="15" cy="15" r="4" fill="#E04E3E" />
              <text x="27" y="19" className="svg-pill-text" fill="#B93628">
                Shaft buckles under load
              </text>
            </g>

            <g transform="translate(466, 174)">
              <rect
                x="0"
                y="0"
                width="178"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="rgba(224, 78, 62, 0.26)"
                strokeWidth="1.2"
              />
              <circle cx="15" cy="15" r="4" fill="#E04E3E" />
              <text x="27" y="19" className="svg-pill-text" fill="#B93628">
                Low force · Tip tremor
              </text>
            </g>
          </g>

          {/* === MODE 3: VARIABLE STIFFNESS (DEXTEROUS) === */}
          <g
            style={{
              opacity: mode === 'variable' ? 1 : 0,
              transition: 'opacity 260ms ease',
              pointerEvents: 'none',
            }}
          >
            {/* Whisper-soft coral aura recalling soft entry path */}
            <path
              d="M 44 214 L 250 214 C 332 214, 386 178, 414 128 C 434 94, 464 89, 520 89"
              fill="none"
              stroke="#E04E3E"
              strokeWidth="20"
              strokeLinecap="round"
              opacity="0.11"
            />

            {/* Locked Precision Cobalt curved shaft */}
            <path
              d="M 44 214 L 250 214 C 332 214, 386 178, 414 128 C 434 94, 464 89, 520 89"
              fill="none"
              stroke="url(#rigidShaftGrad)"
              strokeWidth="13"
              strokeLinecap="round"
            />

            {/* Animated laminar force transfer line inside locked shaft */}
            <path
              d="M 48 214 L 250 214 C 332 214, 386 178, 414 128 C 434 94, 464 89, 516 89"
              fill="none"
              stroke="#8CC4FF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="10 26"
              opacity="0.82"
              className="anim-flow"
            />

            {/* Metallic silver joint collar matching the 3D hero */}
            <circle cx="445" cy="96" r="7.5" fill="#E6EEF8" stroke="#1E54C8" strokeWidth="2.2" />

            {/* Steady locked tip + direct force arrow into target */}
            <circle
              cx="522"
              cy="89"
              r="11.5"
              fill="rgba(30, 84, 200, 0.12)"
              stroke="#1E54C8"
              strokeWidth="1.5"
              className="anim-pulse-ring"
            />
            <line
              x1="528"
              y1="89"
              x2="554"
              y2="89"
              stroke="#1E54C8"
              strokeWidth="2.8"
              strokeLinecap="round"
              markerEnd="url(#tipArrowCobalt)"
            />

            {/* Clean status pills */}
            <g transform="translate(226, 272)">
              <rect
                x="0"
                y="0"
                width="216"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="rgba(30, 84, 200, 0.28)"
                strokeWidth="1.2"
              />
              <circle cx="15" cy="15" r="4" fill="#1E54C8" />
              <text x="27" y="19" className="svg-pill-text" fill="#1E54C8">
                Locked rigid curve (&lt; 1 sec)
              </text>
            </g>

            <g transform="translate(466, 174)">
              <rect
                x="0"
                y="0"
                width="186"
                height="30"
                rx="15"
                fill="#FFFFFF"
                stroke="rgba(30, 84, 200, 0.28)"
                strokeWidth="1.2"
              />
              <circle cx="15" cy="15" r="4" fill="#1E54C8" />
              <text x="27" y="19" className="svg-pill-text" fill="#1E54C8">
                High force · Steady tip
              </text>
            </g>
          </g>
        </svg>
      </div>

      <figcaption className="tradeoff-footer">
        <div className="tradeoff-metrics">
          <div className="tradeoff-metric">
            <span className="tradeoff-metric-label">Access</span>
            <strong>{active.reach}</strong>
          </div>
          <div className="tradeoff-metric">
            <span className="tradeoff-metric-label">Applied force</span>
            <strong>{active.force}</strong>
          </div>
          <div className="tradeoff-metric">
            <span className="tradeoff-metric-label">Tip stability</span>
            <strong>{active.stability}</strong>
          </div>
        </div>
        <p className="tradeoff-note">{active.note}</p>
      </figcaption>
    </figure>
  );
};

/**
 * Minimalist sculptural continuous-line graphics for platform applications,
 * sharing the exact soft-coral / rigid-cobalt material world of the 3D hero.
 */
export const ApplicationSchematic: React.FC<{ id: ApplicationSchematicId }> = ({ id }) => {
  return (
    <div className="app-graphic-frame" aria-hidden="true">
      <svg viewBox="0 0 320 150" className="app-graphic-svg">
        <defs>
          <linearGradient id={`appStroke-${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0E2144" />
            <stop offset="100%" stopColor="#1E54C8" />
          </linearGradient>
        </defs>

        {id === 'sinus-larynx' && (
          <g>
            {/* Sculpted sinus / larynx corridor */}
            <path
              d="M 26 96 L 130 96 C 172 96, 192 72, 208 46 C 218 30, 236 28, 272 28
                 L 272 60 L 238 60 C 224 60, 218 68, 208 86 C 190 116, 160 122, 130 122 L 26 122 Z"
              fill="#FFFFFF"
              stroke="rgba(10, 19, 36, 0.12)"
              strokeWidth="1.4"
            />
            <path
              d="M 22 109 L 130 109 C 174 109, 196 82, 212 54 C 220 42, 234 44, 248 44"
              fill="none"
              stroke={`url(#appStroke-${id})`}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="218" cy="48" r="4.5" fill="#FFFFFF" stroke="#1E54C8" strokeWidth="1.8" />
            <circle cx="264" cy="44" r="11" fill="rgba(224,78,62,0.14)" stroke="#E04E3E" strokeWidth="1.4" />
            <circle cx="264" cy="44" r="4.5" fill="#E04E3E" />
          </g>
        )}

        {id === 'guidewires' && (
          <g>
            {/* Bifurcated vascular path */}
            <path
              d="M 24 84 L 146 84 C 184 84, 212 56, 290 46"
              fill="none"
              stroke="rgba(10, 19, 36, 0.18)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M 24 84 L 146 84 C 184 84, 212 56, 290 46"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <path
              d="M 146 84 C 184 84, 212 106, 286 114"
              fill="none"
              stroke="rgba(10, 19, 36, 0.14)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 146 84 C 184 84, 212 106, 286 114"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="13"
              strokeLinecap="round"
            />
            {/* Stiffened guidewire + stent scaffold */}
            <path
              d="M 22 84 L 146 84 C 184 84, 212 56, 284 47"
              fill="none"
              stroke={`url(#appStroke-${id})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <rect
              x="166"
              y="64"
              width="48"
              height="16"
              rx="8"
              transform="rotate(-22 190 72)"
              fill="rgba(30, 84, 200, 0.14)"
              stroke="#1E54C8"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </g>
        )}

        {id === 'urology' && (
          <g>
            {/* Renal pelvis & calyx outline */}
            <path
              d="M 26 108 L 138 108 C 178 108, 198 96, 214 68 C 228 42, 254 36, 278 52 C 296 64, 294 96, 270 106 C 244 116, 218 102, 210 86"
              fill="rgba(255, 255, 255, 0.85)"
              stroke="rgba(10, 19, 36, 0.16)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M 22 108 L 142 108 C 182 108, 204 92, 222 68 C 238 48, 260 60, 254 84"
              fill="none"
              stroke={`url(#appStroke-${id})`}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle cx="262" cy="94" r="10" fill="rgba(224,78,62,0.16)" stroke="#E04E3E" strokeWidth="1.4" />
            <circle cx="262" cy="94" r="4" fill="#E04E3E" />
          </g>
        )}

        {id === 'cardiac' && (
          <g>
            {/* Endocardial wall */}
            <path
              d="M 218 22 C 268 38, 280 98, 236 130"
              fill="none"
              stroke="rgba(10, 19, 36, 0.16)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 218 22 C 268 38, 280 98, 236 130"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Locked catheter applying orthogonal contact force */}
            <path
              d="M 26 112 C 98 112, 152 102, 192 80 C 214 68, 232 68, 250 74"
              fill="none"
              stroke={`url(#appStroke-${id})`}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <circle cx="258" cy="76" r="12" fill="rgba(224,78,62,0.16)" stroke="#E04E3E" strokeWidth="1.4" />
            <circle cx="258" cy="76" r="4.5" fill="#E04E3E" />
          </g>
        )}
      </svg>
    </div>
  );
};
