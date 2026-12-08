import React, { useState } from 'react';
import { Calculator, Clock, TrendingUp } from 'lucide-react';

/**
 * Interactive Hospital Operating Room (OR) ROI Calculator built around
 * Dexterous Endoscopes' published ~CHF 100/minute OR cost benchmark.
 */
export const OrRoiCalculator: React.FC = () => {
  const [annualCases, setAnnualCases] = useState(350);
  const [minsSaved, setMinsSaved] = useState(12);
  const [costPerMin, setCostPerMin] = useState(100);

  const annualMinutesSaved = annualCases * minsSaved;
  const annualHoursSaved = Math.round(annualMinutesSaved / 60);
  const annualSavingsChf = annualMinutesSaved * costPerMin;
  // Assume ~90 min average complex ENT procedure slot to estimate unlocked OR capacity
  const extraCases = Math.round(annualMinutesSaved / 90);

  const formattedSavings = new Intl.NumberFormat('en-CH', {
    maximumFractionDigits: 0,
  }).format(annualSavingsChf);

  return (
    <div className="roi-card">
      <div className="roi-header">
        <div>
          <span className="eyebrow-pill is-dark">
            <Calculator size={13} />
            INTERACTIVE OR VALUE ESTIMATOR
          </span>
          <h3>Quantify Operating Room Time Impact</h3>
          <p>
            Operating room time averages roughly <strong>CHF 100 per minute</strong>. Model how
            faster access and reduced tip instability translate into annual hospital capacity.
          </p>
        </div>
      </div>

      <div className="roi-grid">
        <div className="roi-sliders">
          <div className="roi-slider-group">
            <div className="roi-slider-top">
              <label htmlFor="roi-cases">Complex ENT procedures / year</label>
              <span className="roi-slider-val">{annualCases} cases</span>
            </div>
            <input
              id="roi-cases"
              type="range"
              min={50}
              max={1500}
              step={25}
              value={annualCases}
              onChange={(e) => setAnnualCases(Number(e.target.value))}
            />
          </div>

          <div className="roi-slider-group">
            <div className="roi-slider-top">
              <label htmlFor="roi-mins">Target OR time saved / procedure</label>
              <span className="roi-slider-val">{minsSaved} min</span>
            </div>
            <input
              id="roi-mins"
              type="range"
              min={5}
              max={30}
              step={1}
              value={minsSaved}
              onChange={(e) => setMinsSaved(Number(e.target.value))}
            />
          </div>

          <div className="roi-slider-group">
            <div className="roi-slider-top">
              <label htmlFor="roi-cost">Hospital OR cost / minute</label>
              <span className="roi-slider-val">CHF {costPerMin}</span>
            </div>
            <input
              id="roi-cost"
              type="range"
              min={60}
              max={180}
              step={5}
              value={costPerMin}
              onChange={(e) => setCostPerMin(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="roi-outputs">
          <div className="roi-primary-metric">
            <span className="roi-metric-label">Estimated Annual OR Cost Impact</span>
            <div className="roi-big-number">CHF {formattedSavings}</div>
            <span className="roi-metric-sub">per surgical department / year</span>
          </div>

          <div className="roi-sub-metrics">
            <div className="roi-mini-box">
              <Clock size={16} />
              <div>
                <strong>{annualHoursSaved} hrs</strong>
                <span>OR time reclaimed</span>
              </div>
            </div>
            <div className="roi-mini-box">
              <TrendingUp size={16} />
              <div>
                <strong>+{extraCases} cases</strong>
                <span>Potential added capacity</span>
              </div>
            </div>
          </div>

          <p className="roi-footnote">
            Illustrative economic model based on published European/US OR minute benchmarks. Device
            is investigational (preclinical stage).
          </p>
        </div>
      </div>
    </div>
  );
};
