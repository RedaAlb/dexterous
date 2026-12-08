import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Check, Minus, ShieldAlert, X } from 'lucide-react';
import { CtaBanner, PageBreadcrumb } from '../components/SiteLayout';
import { ClinicalComparisonSim } from '../components/ClinicalComparisonSim';

interface LarynxHotspot {
  id: string;
  label: string;
  cx: number;
  cy: number;
  badge: string;
  problem: string;
  solution: string;
}

const LARYNX_HOTSPOTS: LarynxHotspot[] = [
  {
    id: 'corridor',
    label: 'Curved Pharyngeal Access',
    cx: 182,
    cy: 112,
    badge: 'Anatomical Bend',
    problem:
      'Reaching the larynx transnasally or transorally requires negotiating a sharp ~90° pharyngeal curve where rigid instruments often demand general anesthesia and suspension laryngoscopy.',
    solution:
      'In soft mode, the ENTscope conforms effortlessly along the natural airway without neck hyperextension or rigid tube trauma.',
  },
  {
    id: 'instability',
    label: 'Distal Tip Instability Zone',
    cx: 282,
    cy: 204,
    badge: 'Soft-Scope Bottleneck',
    problem:
      'Conventional flexible scopes bend backward the moment biopsy forceps press against laryngeal tissue—causing continuous tip drift and imprecise margins.',
    solution:
      'Squeezing the trigger locks the curved shaft rigid in under 1 second, eliminating recoil and anchoring the distal camera + working channel.',
  },
  {
    id: 'lesion',
    label: 'Vocal Fold Lesion Target',
    cx: 356,
    cy: 256,
    badge: 'Dissection Precision',
    problem:
      'Delicate vocal-fold tumors require sub-millimeter dissection and laser accuracy to preserve phonation while achieving clean margins.',
    solution:
      'Locked tip stability pairs dual high-CRI LED visualization with controlled micro-grasper and laser fiber articulation right at the lesion.',
  },
];

const COMPARISON_ROWS = [
  {
    criterion: 'Curved Sinus & Larynx Reach',
    rigid: 'Blocked by anatomy',
    soft: 'High',
    dexterous: 'High (Soft State)',
    status: ['bad', 'good', 'best'],
  },
  {
    criterion: 'Distal Tip Stability Under Force',
    rigid: 'High (straight only)',
    soft: 'Prone to buckling',
    dexterous: 'Locked Rigid (< 1s)',
    status: ['mid', 'bad', 'best'],
  },
  {
    criterion: 'Applied Tissue Dissection Force',
    rigid: 'High (limited angles)',
    soft: 'Very low',
    dexterous: 'High around curves',
    status: ['mid', 'bad', 'best'],
  },
  {
    criterion: 'Integrated Working Channel + Optics',
    rigid: 'Often separate tools',
    soft: 'Limited force transfer',
    dexterous: 'Unified HD + LED + Tools',
    status: ['mid', 'mid', 'best'],
  },
  {
    criterion: 'Single-Surgeon Ergonomics',
    rigid: 'Two-hand / assistant',
    soft: 'Difficult stabilization',
    dexterous: 'Single-hand trigger lock',
    status: ['mid', 'bad', 'best'],
  },
  {
    criterion: 'Atraumatic Retraction',
    rigid: 'Fixed rigid profile',
    soft: 'Compliant',
    dexterous: 'Instant return to soft',
    status: ['bad', 'good', 'best'],
  },
];

export const ClinicalNeedPage: React.FC = () => {
  const [activeHotspot, setActiveHotspot] = useState<string>('instability');
  const currentSpot =
    LARYNX_HOTSPOTS.find((h) => h.id === activeHotspot) ?? LARYNX_HOTSPOTS[1];

  return (
    <>
      {/* Page Hero */}
      <section className="subpage-hero">
        <div className="container">
          <PageBreadcrumb items={[{ label: 'Clinical Need' }]} />
          <div className="subpage-hero-grid">
            <div>
              <span className="eyebrow-pill">CLINICAL NEED</span>
              <h1>Why Variable Stiffness Matters in ENT Surgery</h1>
              <p className="hero-lead">
                Every year, <strong>over 6 million patients in the US alone</strong> undergo
                minimally invasive sinus and larynx procedures—yet surgeons are still forced to
                choose between rigid reach limitations and flexible tip instability.
              </p>
            </div>

            <div className="clinical-stat-stack">
              <div className="clinical-stat-card">
                <strong>6M+ / yr</strong>
                <span>US minimally invasive sinus & larynx interventions</span>
              </div>
              <div className="clinical-stat-card">
                <strong>~CHF 100 / min</strong>
                <span>Operating room time cost impacted by tool limitations</span>
              </div>
              <div className="clinical-stat-card">
                <strong>2 Compromises</strong>
                <span>Rigid scopes can’t turn corners; soft scopes can’t push tissue</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Sinus & Curved Pathway Comparison (Replaces broken placeholder videos!) */}
      <section className="section-pad section-tint">
        <div className="container">
          <div className="section-intro-center">
            <span className="eyebrow-pill">CHALLENGE IN SINUS SURGERIES</span>
            <h2>Limitations of Traditional Endoscopes</h2>
            <p>
              Toggle between conventional rigid scopes, conventional soft scopes, and the Dexterous
              Variable Stiffness ENTscope to compare reach, stability, and applied force inside a
              curved sinus corridor.
            </p>
          </div>

          <ClinicalComparisonSim />
        </div>
      </section>

      {/* Interactive Larynx Hotspot Anatomy Diagram (Replaces crude grey callout boxes!) */}
      <section className="section-pad">
        <div className="container">
          <div className="section-header-row">
            <div>
              <span className="eyebrow-pill">CHALLENGE IN LARYNX SURGERIES</span>
              <h2>Precision Dissection Around Delicate Vocal Folds</h2>
            </div>
          </div>

          <div className="larynx-grid">
            {/* Clean Interactive Anatomical Schematic */}
            <div className="larynx-diagram-card">
              <svg
                viewBox="0 0 460 340"
                fill="none"
                className="larynx-svg"
                aria-label="Interactive larynx endoscopy anatomy diagram"
              >
                <rect width="460" height="340" rx="18" fill="#17233B" />
                {/* Subtle precision grid */}
                {Array.from({ length: 8 }).map((_, i) => (
                  <line
                    key={`lv-${i}`}
                    x1={40 + i * 54}
                    y1="20"
                    x2={40 + i * 54}
                    y2="320"
                    stroke="#FFFFFF"
                    strokeOpacity="0.05"
                  />
                ))}
                {/* Stylized sagittal upper-airway / pharyngeal / laryngeal profile */}
                <path
                  d="M44 98 C120 94 176 92 214 122 C248 148 258 188 278 228 C294 260 330 278 378 276"
                  stroke="#2B3E63"
                  strokeWidth="56"
                  strokeLinecap="round"
                />
                {/* Vocal fold landmark contour */}
                <path
                  d="M320 242 Q358 232 388 258 Q358 282 320 270 Z"
                  fill="#EF5446"
                  fillOpacity="0.24"
                  stroke="#FF8D82"
                  strokeWidth="1.5"
                />
                <circle cx="356" cy="256" r="11" fill="#EF5446" fillOpacity="0.9" />

                {/* Variable stiffness ENTscope following the upper airway cleanly */}
                <path
                  d="M38 98 C116 94 172 94 210 124 C244 150 256 186 282 216 C302 238 322 248 340 252"
                  stroke="#5994D8"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                <path
                  d="M38 98 C116 94 172 94 210 124 C244 150 256 186 282 216 C302 238 322 248 340 252"
                  stroke="#3EC6B0"
                  strokeWidth="2.8"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                />

                {/* Clickable interactive hotspots */}
                {LARYNX_HOTSPOTS.map((spot) => {
                  const isSelected = spot.id === activeHotspot;
                  return (
                    <g
                      key={spot.id}
                      onClick={() => setActiveHotspot(spot.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle
                        cx={spot.cx}
                        cy={spot.cy}
                        r={isSelected ? 22 : 16}
                        fill={isSelected ? '#3EC6B0' : '#FFFFFF'}
                        fillOpacity={isSelected ? 0.25 : 0.12}
                        stroke={isSelected ? '#3EC6B0' : '#9BB5D6'}
                        strokeWidth={isSelected ? 2.2 : 1.4}
                      />
                      <circle
                        cx={spot.cx}
                        cy={spot.cy}
                        r={6}
                        fill={isSelected ? '#3EC6B0' : '#FFFFFF'}
                      />
                    </g>
                  );
                })}

                <text x="24" y="316" fill="#9BB5D6" fontSize="11" fontWeight="500">
                  Select any highlighted anatomical zone to inspect clinical trade-offs
                </text>
              </svg>
            </div>

            {/* Hotspot Inspector Panel */}
            <div className="larynx-inspector">
              <div className="hotspot-pill-row">
                {LARYNX_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    className={`hotspot-btn ${spot.id === activeHotspot ? 'active' : ''}`}
                    onClick={() => setActiveHotspot(spot.id)}
                  >
                    {spot.label}
                  </button>
                ))}
              </div>

              <div className="hotspot-detail-card">
                <span className="category-pill cat-news">{currentSpot.badge}</span>
                <h3>{currentSpot.label}</h3>

                <div className="hotspot-block problem">
                  <div className="hotspot-block-head">
                    <ShieldAlert size={16} />
                    <strong>Current Clinical Limitation</strong>
                  </div>
                  <p>{currentSpot.problem}</p>
                </div>

                <div className="hotspot-block solution">
                  <div className="hotspot-block-head">
                    <Activity size={16} />
                    <strong>Variable Stiffness ENTscope Advantage</strong>
                  </div>
                  <p>{currentSpot.solution}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Comparison Matrix */}
      <section className="section-pad section-tint">
        <div className="container">
          <div className="section-intro-center">
            <span className="eyebrow-pill">TECHNICAL BENCHMARK</span>
            <h2>Rigid vs. Soft vs. Variable Stiffness</h2>
          </div>

          <div className="table-wrap">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th>Surgical Capability</th>
                  <th>Rigid Endoscope</th>
                  <th>Soft Flexible Scope</th>
                  <th className="col-featured">Variable Stiffness ENTscope</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <td className="col-criterion">{row.criterion}</td>
                    <td>
                      <span className={`cell-badge status-${row.status[0]}`}>
                        {row.status[0] === 'bad' ? <X size={13} /> : <Minus size={13} />}
                        {row.rigid}
                      </span>
                    </td>
                    <td>
                      <span className={`cell-badge status-${row.status[1]}`}>
                        {row.status[1] === 'bad' ? (
                          <X size={13} />
                        ) : row.status[1] === 'good' ? (
                          <Check size={13} />
                        ) : (
                          <Minus size={13} />
                        )}
                        {row.soft}
                      </span>
                    </td>
                    <td className="col-featured">
                      <span className="cell-badge status-best">
                        <Check size={13} />
                        {row.dexterous}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 28, textAlign: 'center' }}>
            <Link to="/technology" className="btn-primary">
              Explore our Variable Stiffness Technology
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <CtaBanner
        eyebrow="OUR SOLUTION"
        headline="Discover Our Variable Stiffness ENTscope"
        subcopy="See how sub-second stiffness modulation combines atraumatic flexible navigation with rigid dissection stability in one ergonomic instrument."
        primaryLabel="Explore Technology"
        primaryTo="/technology"
        secondaryLabel="Contact Clinical Team"
        secondaryTo="/contact-us"
        secondaryExternal={false}
      />
    </>
  );
};
