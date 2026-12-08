import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';

type CompareMode = 'rigid' | 'soft' | 'dexterous';

interface ModeSpec {
  id: CompareMode;
  label: string;
  tag: string;
  statusColor: string;
  headline: string;
  description: string;
  metrics: {
    reach: number;
    stability: number;
    appliedForce: number;
    tissueSafety: number;
  };
  calloutTitle: string;
  calloutDetail: string;
}

const MODE_SPECS: Record<CompareMode, ModeSpec> = {
  rigid: {
    id: 'rigid',
    label: 'Rigid Endoscope',
    tag: 'Conventional · Straight',
    statusColor: '#EF5446',
    headline: 'High force, but blocked by curved anatomy',
    description:
      'Straight metallic shafts deliver strong stability and crisp optics, but physically cannot bend around anterior frontal sinus corners or curved laryngeal pathways—limiting minimally invasive access.',
    metrics: { reach: 28, stability: 96, appliedForce: 95, tissueSafety: 42 },
    calloutTitle: 'Bony Corner Collision',
    calloutDetail: 'Straight shaft cannot access recessed sinus or deep vocal-fold lesions.',
  },
  soft: {
    id: 'soft',
    label: 'Soft Flexible Scope',
    tag: 'Conventional · Compliant',
    statusColor: '#E59A2E',
    headline: 'Reaches tight curves, but buckles under surgical force',
    description:
      'Flexible endoscopes navigate curved passages safely, yet the moment forceps or laser fibers apply force against tissue, the floppy body deflects—causing tip drift and prolonged procedures.',
    metrics: { reach: 90, stability: 26, appliedForce: 22, tissueSafety: 84 },
    calloutTitle: 'Tip Recoil & Buckling',
    calloutDetail: 'Distal tip drifts off lesion during grasping, reducing dissection precision.',
  },
  dexterous: {
    id: 'dexterous',
    label: 'Variable Stiffness ENTscope',
    tag: 'Dexterous · Soft ↔ Rigid < 1s',
    statusColor: '#3EC6B0',
    headline: 'Flexible navigation + instant rigid surgical stability',
    description:
      'Navigates around tight anatomical curves safely in the soft state, then locks rigidly in under 1 second at the pull of a trigger—delivering rock-solid tip stability and force through the working channel.',
    metrics: { reach: 96, stability: 95, appliedForce: 92, tissueSafety: 96 },
    calloutTitle: 'Shape Locked · Zero Drift',
    calloutDetail: 'Direct forceps & laser control around corners with single-hand stiffness lock.',
  },
};

/**
 * Interactive Clinical Comparison Simulator replacing the broken placeholder.svg cards
 * on /clinical-need with a dynamic anatomical pathway & mechanical benchmark explorer.
 */
export const ClinicalComparisonSim: React.FC = () => {
  const [mode, setMode] = useState<CompareMode>('dexterous');
  const spec = MODE_SPECS[mode];

  return (
    <div className="clinical-sim-card">
      <div className="sim-tabs" role="tablist" aria-label="Endoscope comparison modes">
        {(['rigid', 'soft', 'dexterous'] as CompareMode[]).map((key) => {
          const item = MODE_SPECS[key];
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`sim-tab ${active ? 'active' : ''} mode-${key}`}
              onClick={() => setMode(key)}
            >
              <span className="sim-tab-title">{item.label}</span>
              <span className="sim-tab-tag">{item.tag}</span>
            </button>
          );
        })}
      </div>

      <div className="sim-body">
        {/* Left: Interactive Anatomical Pathway Diagram */}
        <div className="sim-stage">
          <svg
            viewBox="0 0 520 330"
            fill="none"
            className="sim-svg"
            aria-label={`${spec.label} anatomical simulation`}
          >
            <defs>
              <radialGradient id="lesionGlow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#EF5446" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#EF5446" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="520" height="330" rx="18" fill="#131D32" />
            {/* Precision subtle surgical grid */}
            {Array.from({ length: 10 }).map((_, i) => (
              <line
                key={`gv-${i}`}
                x1={40 + i * 48}
                y1="16"
                x2={40 + i * 48}
                y2="314"
                stroke="#FFFFFF"
                strokeOpacity="0.05"
              />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
              <line
                key={`gh-${i}`}
                x1="16"
                y1={36 + i * 52}
                x2="504"
                y2={36 + i * 52}
                stroke="#FFFFFF"
                strokeOpacity="0.05"
              />
            ))}

            {/* Anatomical curved sinus / upper-airway lumen */}
            <path
              d="M36 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C422 92 446 112 452 142"
              stroke="#273A5E"
              strokeWidth="62"
              strokeLinecap="round"
            />
            <path
              d="M36 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C422 92 446 112 452 142"
              stroke="#5994D8"
              strokeOpacity="0.22"
              strokeWidth="62"
              strokeLinecap="round"
              strokeDasharray="2 8"
            />

            {/* Target Lesion / Tumor in hard-to-reach recess */}
            <circle cx="446" cy="154" r="32" fill="url(#lesionGlow)" />
            <ellipse
              cx="448"
              cy="155"
              rx="15"
              ry="12"
              fill="#EF5446"
              fillOpacity="0.88"
              stroke="#FFB4AC"
              strokeWidth="1.5"
            />
            <text
              x="448"
              y="196"
              textAnchor="middle"
              fill="#FFB4AC"
              fontSize="10.5"
              fontWeight="600"
            >
              Target Lesion
            </text>

            {/* Mode-Specific Endoscope Trajectory */}
            {mode === 'rigid' && (
              <g>
                {/* Straight metallic shaft hits wall around x=268 */}
                <line
                  x1="30"
                  y1="224"
                  x2="256"
                  y2="196"
                  stroke="#C9D6E6"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <line
                  x1="30"
                  y1="224"
                  x2="256"
                  y2="196"
                  stroke="#FFFFFF"
                  strokeOpacity="0.55"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Blocked impact X marker */}
                <circle cx="268" cy="194" r="18" fill="#EF5446" fillOpacity="0.22" stroke="#EF5446" strokeWidth="2" />
                <path d="M262 188L274 200M274 188L262 200" stroke="#EF5446" strokeWidth="2.5" strokeLinecap="round" />
                {/* Unreachable sightline dashed */}
                <line
                  x1="274"
                  y1="192"
                  x2="430"
                  y2="158"
                  stroke="#EF5446"
                  strokeOpacity="0.55"
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                />
              </g>
            )}

            {mode === 'soft' && (
              <g>
                {/* Ghost intended path vs deflected buckled path */}
                <path
                  d="M34 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C416 92 436 108 442 132"
                  stroke="#FFFFFF"
                  strokeOpacity="0.2"
                  strokeWidth="3"
                  strokeDasharray="4 4"
                />
                {/* Buckled floppy scope deflecting downward/away during force */}
                <path
                  d="M34 225 C118 232 192 240 248 196 C294 160 326 112 372 118 C400 122 406 148 394 166"
                  stroke="#F5A623"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                {/* Recoil drift indicator */}
                <path
                  d="M428 138 C416 146 406 154 398 164"
                  stroke="#F5A623"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                <circle cx="394" cy="166" r="16" stroke="#F5A623" strokeWidth="1.8" strokeDasharray="3 3" />
                <circle cx="394" cy="166" r="5" fill="#F5A623" />
              </g>
            )}

            {mode === 'dexterous' && (
              <g>
                {/* Locked Variable Stiffness ENTscope tracing exact curve */}
                <path
                  d="M34 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C414 92 432 104 438 124"
                  stroke="#457BCB"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M34 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C414 92 432 104 438 124"
                  stroke="#90C7FF"
                  strokeWidth="2.4"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />
                {/* Internal emerald working channel + active micro-forceps / laser */}
                <path
                  d="M34 225 C115 225 182 224 236 184 C284 148 310 92 384 92 C414 92 432 104 438 124"
                  stroke="#3EC6B0"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                {/* Precision locked tip + active tool reaching lesion directly */}
                <line x1="438" y1="124" x2="446" y2="148" stroke="#3EC6B0" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="438" cy="124" r="16" stroke="#3EC6B0" strokeWidth="1.8" />
                <circle cx="446" cy="150" r="6" fill="#3EC6B0" />
              </g>
            )}

            {/* Status HUD badge bottom-left of SVG */}
            <rect x="20" y="274" width="248" height="38" rx="10" fill="#0C1424" stroke="#FFFFFF" strokeOpacity="0.14" />
            <circle cx="38" cy="293" r="5" fill={spec.statusColor} />
            <text x="52" y="290" fill="#FFFFFF" fontSize="11" fontWeight="700">
              {spec.calloutTitle}
            </text>
            <text x="52" y="303" fill="#9BB5D6" fontSize="9.2">
              {spec.calloutDetail.slice(0, 44)}
            </text>
          </svg>
        </div>

        {/* Right: Performance Telemetry Bars */}
        <div className="sim-details">
          <div className={`sim-status-chip mode-${mode}`}>
            {mode === 'dexterous' ? (
              <ShieldCheck size={15} />
            ) : mode === 'soft' ? (
              <AlertTriangle size={15} />
            ) : (
              <AlertTriangle size={15} />
            )}
            <span>{spec.calloutTitle}</span>
          </div>

          <h3>{spec.headline}</h3>
          <p>{spec.description}</p>

          <div className="sim-metrics">
            {[
              { label: 'Curved Anatomical Reach', val: spec.metrics.reach },
              { label: 'Distal Tip Stability', val: spec.metrics.stability },
              { label: 'Applied Dissection Force', val: spec.metrics.appliedForce },
              { label: 'Atraumatic Navigation', val: spec.metrics.tissueSafety },
            ].map((m) => (
              <div key={m.label} className="sim-bar-row">
                <div className="sim-bar-head">
                  <span>{m.label}</span>
                  <strong>{m.val}%</strong>
                </div>
                <div className="sim-bar-track">
                  <div
                    className="sim-bar-fill"
                    style={{
                      width: `${m.val}%`,
                      backgroundColor: spec.statusColor,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {mode === 'dexterous' && (
            <div className="sim-highlight-note">
              <CheckCircle2 size={16} />
              <span>Single-hand stiffness lock enables precise tissue biopsy & laser dissection without assistant hand-off.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
