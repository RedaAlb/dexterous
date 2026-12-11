import React, { useState } from 'react';
import { ApplicationSchematicId } from '../data/siteContent';

export { DexterousBrandLogo, DexterousMark } from './BrandLogo';

type TradeoffMode = 'rigid' | 'soft' | 'variable';

const TRADEOFF_MODES: {
  id: TradeoffMode;
  label: string;
  tag: string;
  reach: string;
  force: string;
  stability: string;
  note: string;
}[] = [
  {
    id: 'rigid',
    label: 'Rigid endoscope',
    tag: 'Conventional rigid',
    reach: 'Blocked by curve',
    force: 'High',
    stability: 'High',
    note: 'Straight shaft halts against curved sinus walls, forcing tool swaps or open surgical access.',
  },
  {
    id: 'soft',
    label: 'Soft endoscope',
    tag: 'Conventional flexible',
    reach: 'Reaches curve',
    force: 'Low (buckles)',
    stability: 'Low tremor resistance',
    note: 'Navigates around bends, but bends backward under load and amplifies hand tremor at the tip.',
  },
  {
    id: 'variable',
    label: 'Variable stiffness',
    tag: 'Dexterous ENTscope',
    reach: 'Full curved access',
    force: 'High (locked rigid)',
    stability: 'Locked at target',
    note: 'Navigates in soft state, then locks rigid in < 1 second so the curved shaft transfers force without buckling.',
  },
];

/**
 * Scientific-journal-style interactive technical schematic comparing
 * Rigid vs. Soft vs. Variable Stiffness endoscopic access & applied tip force.
 */
export const StiffnessTradeoffSchematic: React.FC = () => {
  const [mode, setMode] = useState<TradeoffMode>('variable');
  const active = TRADEOFF_MODES.find((m) => m.id === mode) ?? TRADEOFF_MODES[2];

  return (
    <figure className="schematic-figure">
      <div className="schematic-head">
        <div className="schematic-caption-meta">
          <span className="mono-label">FIG. 01</span>
          <span className="schematic-title">Curved anatomical access vs. applied tip force</span>
        </div>

        <div className="schematic-tabs" role="tablist" aria-label="Compare endoscope stiffness modes">
          {TRADEOFF_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={`schematic-tab ${mode === item.id ? `active mode-${item.id}` : ''}`}
              onClick={() => setMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="schematic-canvas-wrap">
        <svg
          viewBox="0 0 680 310"
          className="schematic-svg"
          role="img"
          aria-label={`Technical schematic showing ${active.label}: ${active.note}`}
        >
          <defs>
            {/* Subtle scientific drafting dot-grid */}
            <pattern id="sci-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.85" fill="#cbd5e1" opacity="0.55" />
            </pattern>
            {/* Target tissue crosshatch */}
            <pattern id="target-hatch" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="7" stroke="#dc4c3e" strokeWidth="1" opacity="0.32" />
            </pattern>
            <marker id="arrow-cobalt" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#1d4696" />
            </marker>
            <marker id="arrow-coral" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#dc4c3e" />
            </marker>
            <marker id="arrow-ink" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#475569" />
            </marker>
          </defs>

          {/* Clean drafting canvas */}
          <rect x="0" y="0" width="680" height="310" fill="#fbfbfa" />
          <rect x="20" y="18" width="640" height="274" fill="url(#sci-grid)" />

          {/* Anatomical curved sinus / airway corridor (outer + inner contour walls) */}
          <path
            d="M 48 168 L 240 168 C 315 168, 355 130, 382 86 C 402 52, 434 42, 488 42 L 566 42
               L 566 138 L 494 138 C 460 138, 444 150, 424 184 C 390 242, 326 254, 240 254 L 48 254 Z"
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          {/* Subtle tissue wall boundary hatch indication */}
          <path
            d="M 48 168 L 240 168 C 315 168, 355 130, 382 86 C 402 52, 434 42, 488 42 L 566 42"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <path
            d="M 48 254 L 240 254 C 326 254, 390 242, 424 184 C 444 150, 460 138, 494 138 L 566 138"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
          />

          {/* Reference entry axis */}
          <line x1="48" y1="211" x2="368" y2="211" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" />
          <text x="54" y="156" className="svg-mono-micro" fill="#64748b">ANATOMICAL ENTRY</text>
          <text x="458" y="32" className="svg-mono-micro" fill="#64748b">CURVED CAVITY</text>

          {/* Target tissue zone at upper right */}
          <ellipse
            cx="540"
            cy="90"
            rx="24"
            ry="34"
            fill="url(#target-hatch)"
            stroke="#dc4c3e"
            strokeWidth="1.4"
            strokeDasharray={mode === 'rigid' ? '4 3' : undefined}
          />
          <circle cx="534" cy="90" r="5" fill="#dc4c3e" opacity={mode === 'rigid' ? 0.35 : 0.85} />
          <line x1="568" y1="90" x2="594" y2="90" stroke="#94a3b8" strokeWidth="1" />
          <text x="598" y="87" className="svg-mono-micro" fill="#0f1a2e">TARGET</text>
          <text x="598" y="100" className="svg-mono-micro" fill="#64748b">TISSUE</text>

          {/* === MODE 1: RIGID ENDOSCOPE === */}
          {mode === 'rigid' && (
            <g>
              {/* Straight metallic shaft stopping at anatomical curve */}
              <line x1="42" y1="211" x2="378" y2="211" stroke="#0f1a2e" strokeWidth="11" strokeLinecap="round" />
              <line x1="42" y1="211" x2="378" y2="211" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity="0.55" />

              {/* Collision / wall-block marker */}
              <circle cx="386" cy="211" r="14" fill="none" stroke="#dc4c3e" strokeWidth="1.6" strokeDasharray="3 3" />
              <path d="M 381 206 L 391 216 M 391 206 L 381 216" stroke="#dc4c3e" strokeWidth="1.8" strokeLinecap="round" />

              {/* Unreachable line callout */}
              <path d="M 398 198 L 434 150 L 502 104" fill="none" stroke="#dc4c3e" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.55" />

              <line x1="386" y1="229" x2="386" y2="268" stroke="#dc4c3e" strokeWidth="1" />
              <text x="394" y="264" className="svg-mono-label" fill="#b7382c">BLOCKED AT CURVE</text>
              <text x="394" y="278" className="svg-mono-micro" fill="#64748b">Cannot navigate confined bend</text>
            </g>
          )}

          {/* === MODE 2: SOFT ENDOSCOPE (BUCKLING UNDER LOAD) === */}
          {mode === 'soft' && (
            <g>
              {/* Intended unloaded path (faint dashed reference) */}
              <path
                d="M 42 211 L 245 211 C 325 211, 376 178, 404 128 C 422 96, 448 90, 502 90"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* Buckled flexible shaft bowing backward into outer wall under reaction force */}
              <path
                d="M 42 211 L 195 211 C 258 211, 294 246, 352 241 C 402 236, 424 176, 434 134 C 444 96, 462 94, 494 96"
                fill="none"
                stroke="#dc4c3e"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Buckling displacement vector */}
              <line x1="336" y1="205" x2="336" y2="233" stroke="#dc4c3e" strokeWidth="1.4" markerEnd="url(#arrow-coral)" />
              <line x1="336" y1="252" x2="336" y2="274" stroke="#dc4c3e" strokeWidth="1" />
              <text x="206" y="274" className="svg-mono-label" fill="#b7382c">SHAFT BUCKLING</text>
              <text x="206" y="287" className="svg-mono-micro" fill="#64748b">Energy lost to wall deflection</text>

              {/* Tip tremor / instability oscillation arcs */}
              <path d="M 498 81 Q 508 90 498 104" fill="none" stroke="#dc4c3e" strokeWidth="1.3" strokeDasharray="2.5 2.5" />
              <path d="M 505 78 Q 515 90 505 108" fill="none" stroke="#dc4c3e" strokeWidth="1.1" strokeDasharray="2.5 2.5" opacity="0.6" />

              {/* Weak tip force arrow */}
              <line x1="504" y1="95" x2="521" y2="95" stroke="#dc4c3e" strokeWidth="1.5" markerEnd="url(#arrow-coral)" />
              <line x1="506" y1="112" x2="506" y2="164" stroke="#dc4c3e" strokeWidth="1" />
              <text x="450" y="178" className="svg-mono-label" fill="#b7382c">LOW FORCE · TIP TREMOR</text>
              <text x="450" y="191" className="svg-mono-micro" fill="#64748b">Unstable under load</text>
            </g>
          )}

          {/* === MODE 3: VARIABLE STIFFNESS (DEXTEROUS) === */}
          {mode === 'variable' && (
            <g>
              {/* Subtle soft-entry memory trace */}
              <path
                d="M 42 211 L 244 211 C 324 211, 376 176, 402 126 C 420 92, 448 90, 498 90"
                fill="none"
                stroke="#dc4c3e"
                strokeWidth="15"
                strokeLinecap="round"
                opacity="0.12"
              />
              {/* Locked rigid variable-stiffness shaft */}
              <path
                d="M 42 211 L 244 211 C 324 211, 376 176, 402 126 C 420 92, 448 90, 498 90"
                fill="none"
                stroke="#142952"
                strokeWidth="10.5"
                strokeLinecap="round"
              />
              <path
                d="M 42 211 L 244 211 C 324 211, 376 176, 402 126 C 420 92, 448 90, 498 90"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="6 14"
                opacity="0.7"
              />

              {/* Joint collar separating body & steerable tip */}
              <circle cx="430" cy="100" r="6.5" fill="#ffffff" stroke="#1d4696" strokeWidth="1.8" />

              {/* Strong applied force vector into target tissue */}
              <line x1="504" y1="90" x2="538" y2="90" stroke="#1d4696" strokeWidth="2.4" markerEnd="url(#arrow-cobalt)" />
              <circle cx="500" cy="90" r="11" fill="none" stroke="#1d4696" strokeWidth="1.2" opacity="0.55" />

              {/* Crisp technical annotations */}
              <line x1="255" y1="218" x2="255" y2="266" stroke="#1d4696" strokeWidth="1" />
              <text x="263" y="264" className="svg-mono-label" fill="#1d4696">LOCKED RIGID CURVE (&lt; 1s)</text>
              <text x="263" y="278" className="svg-mono-micro" fill="#64748b">Zero buckling · holds exact path</text>

              <line x1="500" y1="104" x2="500" y2="164" stroke="#1d4696" strokeWidth="1" />
              <text x="448" y="178" className="svg-mono-label" fill="#1d4696">HIGH FORCE · STEADY TIP</text>
              <text x="448" y="191" className="svg-mono-micro" fill="#64748b">Direct force transfer at target</text>
            </g>
          )}
        </svg>
      </div>

      <figcaption className="schematic-footer">
        <div className="schematic-metrics">
          <div className="schematic-metric">
            <span className="mono-label">Access</span>
            <strong>{active.reach}</strong>
          </div>
          <div className="schematic-metric">
            <span className="mono-label">Applied force</span>
            <strong>{active.force}</strong>
          </div>
          <div className="schematic-metric">
            <span className="mono-label">Tip stability</span>
            <strong>{active.stability}</strong>
          </div>
        </div>
        <p className="schematic-note">{active.note}</p>
      </figcaption>
    </figure>
  );
};

/**
 * Clean Nature/EPFL-style drafting schematics for the 4 platform applications
 * on the Technology page (replacing synthetic AI glass renders).
 */
export const ApplicationSchematic: React.FC<{ id: ApplicationSchematicId }> = ({ id }) => {
  return (
    <div className="app-schematic-frame" aria-hidden="true">
      <svg viewBox="0 0 280 128" className="app-schematic-svg">
        <rect width="280" height="128" fill="#faf9f7" />
        {/* Corner registration ticks */}
        <path d="M 10 18 L 10 10 L 18 10 M 262 10 L 270 10 L 270 18 M 10 110 L 10 118 L 18 118 M 262 118 L 270 118 L 270 110" fill="none" stroke="#cbd5e1" strokeWidth="1" />

        {id === 'sinus-larynx' && (
          <g>
            {/* Curved sinus/larynx corridor */}
            <path d="M 28 84 L 116 84 C 154 84, 170 64, 182 42 C 190 28, 204 26, 232 26" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            <path d="M 28 108 L 122 108 C 170 108, 192 84, 206 58 C 212 48, 220 48, 232 48" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            {/* Locked variable-stiffness scope */}
            <path d="M 24 96 L 118 96 C 162 96, 182 74, 194 48 C 200 37, 210 37, 224 37" fill="none" stroke="#142952" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="201" cy="40" r="3.5" fill="#ffffff" stroke="#1d4696" strokeWidth="1.4" />
            <circle cx="238" cy="37" r="7" fill="rgba(220,76,62,0.16)" stroke="#dc4c3e" strokeWidth="1.2" />
            <text x="26" y="30" className="svg-mono-micro" fill="#64748b">ENT · SINUS &amp; LARYNX</text>
          </g>
        )}

        {id === 'guidewires' && (
          <g>
            {/* Bifurcated vessel */}
            <path d="M 24 76 L 128 76 C 160 76, 184 52, 248 44" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            <path d="M 24 96 L 128 96 C 164 96, 188 106, 248 110" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            <path d="M 152 84 C 178 78, 202 68, 248 64" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
            {/* Stiffened guidewire + advancing stent */}
            <path d="M 24 86 L 126 86 C 160 86, 184 62, 244 54" fill="none" stroke="#142952" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="132" y="75" width="38" height="14" rx="4" transform="rotate(-18 151 82)" fill="rgba(29,70,150,0.12)" stroke="#1d4696" strokeWidth="1.3" strokeDasharray="3 2" />
            <text x="26" y="30" className="svg-mono-micro" fill="#64748b">VASCULAR · STENT DELIVERY</text>
          </g>
        )}

        {id === 'urology' && (
          <g>
            {/* Ureter into kidney calyx */}
            <path d="M 26 98 L 124 98 C 160 98, 178 88, 192 64 C 204 42, 224 38, 246 52 C 260 62, 258 88, 238 96 C 216 104, 194 92, 188 78" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
            {/* Curved single-scope path into lower pole */}
            <path d="M 24 98 L 128 98 C 164 98, 182 84, 198 64 C 212 48, 232 58, 226 78" fill="none" stroke="#142952" strokeWidth="4" strokeLinecap="round" />
            <polygon points="228,84 236,80 240,88 232,93 224,90" fill="rgba(220,76,62,0.22)" stroke="#dc4c3e" strokeWidth="1.2" />
            <text x="26" y="30" className="svg-mono-micro" fill="#64748b">UROLOGY · RENAL CALYX</text>
          </g>
        )}

        {id === 'cardiac' && (
          <g>
            {/* Endocardial wall arc */}
            <path d="M 190 22 C 234 34, 246 86, 206 112" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M 196 22 C 242 36, 254 88, 214 114" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
            {/* Locked catheter applying orthogonal contact force */}
            <path d="M 24 98 C 86 98, 134 90, 168 72 C 188 62, 204 62, 222 66" fill="none" stroke="#142952" strokeWidth="4" strokeLinecap="round" />
            <circle cx="229" cy="68" r="8" fill="rgba(220,76,62,0.18)" stroke="#dc4c3e" strokeWidth="1.2" />
            <circle cx="229" cy="68" r="3" fill="#dc4c3e" />
            <text x="26" y="30" className="svg-mono-micro" fill="#64748b">CARDIAC · CONTACT FORCE</text>
          </g>
        )}
      </svg>
    </div>
  );
};
