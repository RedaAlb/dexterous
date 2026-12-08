import React, { useState } from 'react';
import { Activity, Camera, Lock, Sliders, Sun, Tablet, Unlock } from 'lucide-react';

/**
 * Showcases Dexterous Endoscopes' "standardized tablet platform" integration
 * (highlighted on their Careers page) — demonstrating compact OR plug-and-play
 * without bulky surgical robotics towers.
 */
export const TabletPlatformCard: React.FC = () => {
  const [locked, setLocked] = useState(true);
  const [ledLevel, setLedLevel] = useState(85);

  return (
    <div className="tablet-showcase">
      <div className="tablet-copy">
        <span className="eyebrow-pill">OR WORKFLOW ARCHITECTURE</span>
        <h3>Connected to a Standardized Tablet Platform</h3>
        <p>
          Rather than requiring a multi-million-franc robotic tower or dedicated operating room
          footprint, the Variable Stiffness ENTscope connects directly to a compact medical-grade
          tablet console—integrating live HD endoscopic video, dual-LED illumination control, and
          real-time stiffness telemetry into existing ENT setups.
        </p>
        <ul className="tablet-feature-list">
          <li>
            <Tablet size={16} />
            <span>Zero-footprint portable setup fits standard hospital ENT carts</span>
          </li>
          <li>
            <Activity size={16} />
            <span>Live stiffness state telemetry & sub-second lock confirmation</span>
          </li>
          <li>
            <Camera size={16} />
            <span>Integrated HD optical feed with adjustable dual high-CRI LEDs</span>
          </li>
        </ul>
      </div>

      {/* Stylized Medical Tablet Console UI */}
      <div className="tablet-bezel">
        <div className="tablet-screen">
          <div className="tablet-top-bar">
            <span className="tablet-brand-tag">DEXTEROUS · ENT CONSOLE</span>
            <span className={`tablet-state-pill ${locked ? 'rigid' : 'soft'}`}>
              {locked ? <Lock size={11} /> : <Unlock size={11} />}
              {locked ? 'RIGID LOCKED · 0.42s' : 'SOFT COMPLIANT'}
            </span>
          </div>

          <div className="tablet-main-grid">
            {/* Simulated Endoscopic Circular Optical Feed */}
            <div className="tablet-optics-feed">
              <div
                className="optics-circle"
                style={{
                  filter: `brightness(${0.65 + (ledLevel / 100) * 0.55})`,
                }}
              >
                <div className="optics-crosshair" />
                <div className={`optics-target-ring ${locked ? 'locked' : 'soft'}`} />
                <span className="optics-label">
                  {locked ? 'TIP STABILIZED · ±0.1mm' : 'NAVIGATING · COMPLIANT'}
                </span>
              </div>
            </div>

            {/* Right Telemetry & Controls */}
            <div className="tablet-side-panel">
              <div className="tablet-metric-box">
                <span>STIFFNESS MODE</span>
                <button
                  type="button"
                  className={`tablet-toggle-btn ${locked ? 'rigid' : 'soft'}`}
                  onClick={() => setLocked((v) => !v)}
                >
                  {locked ? 'Switch to Soft' : 'Lock Rigid (<1s)'}
                </button>
              </div>

              <div className="tablet-metric-box">
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <Sun size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                    DUAL LED
                  </span>
                  <strong>{ledLevel}%</strong>
                </span>
                <input
                  type="range"
                  min={25}
                  max={100}
                  value={ledLevel}
                  onChange={(e) => setLedLevel(Number(e.target.value))}
                  className="tablet-slider"
                  aria-label="LED Illumination level"
                />
              </div>

              <div className="tablet-metric-box">
                <span>
                  <Sliders size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  WORKING CHANNEL
                </span>
                <strong style={{ color: '#3EC6B0', fontSize: 12.5 }}>
                  Ready · Standard Tools
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
