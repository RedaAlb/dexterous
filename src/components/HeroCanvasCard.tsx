import React, { useEffect, useRef } from 'react';
import { Hand } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { HudSnapshot, InteractiveState, TOTAL_DURATION } from '../scene/types';

interface HeroCanvasCardProps {
  aspect: '1:1' | '16:9';
  interactiveState: InteractiveState;
  hud: HudSnapshot;
  macroDarken: number;
  exportProgress: number | null;
  engineRef: React.MutableRefObject<DexterousEngine | null>;
  onHudUpdate: (hud: HudSnapshot, macroDarken: number) => void;
}

export const HeroCanvasCard: React.FC<HeroCanvasCardProps> = ({
  aspect,
  interactiveState,
  hud,
  macroDarken,
  exportProgress,
  engineRef,
  onHudUpdate,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;

  // Initialize Three.js engine once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new DexterousEngine(el, {
      onHudUpdate: (nextHud, nextDarken) => {
        onHudRef.current(nextHud, nextDarken);
      },
    });
    engineRef.current = engine;

    // Expose tiny helper for quick beat preview / debugging
    (window as unknown as Record<string, unknown>).__DEXTEROUS_ENGINE__ = engine;

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 20 && height > 20) {
          engine.resize(width, height);
        }
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [engineRef]);

  // Sync interactive state into engine
  useEffect(() => {
    engineRef.current?.setInteractiveState(interactiveState);
  }, [interactiveState, engineRef]);

  const isDarkBg = macroDarken > 0.42;
  const isRigid = hud.badgeState === 'rigid';
  const progressPct = Math.min(100, Math.max(0, (hud.time / TOTAL_DURATION) * 100));

  return (
    <div className="hero-card-outer">
      <div className={`hero-card-inner ${aspect === '16:9' ? 'ratio-16-9' : 'ratio-1-1'}`}>
        <div ref={mountRef} className="webgl-mount" />

        {/* Swiss-Medtech Kinetic HUD Layer */}
        <div className="hud-layer">
          <div className="hud-top-row">
            {interactiveState.mode === 'sandbox' ? (
              <div
                className="hud-sandbox-hint"
                style={{
                  background: isDarkBg ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.78)',
                  color: isDarkBg ? '#e6f0ff' : '#16243e',
                  border: isDarkBg
                    ? '1px solid rgba(255,255,255,0.2)'
                    : '1px solid rgba(22,36,62,0.1)',
                }}
              >
                <Hand size={13} />
                {interactiveState.sandboxRigid
                  ? 'Locked rigid · Orbit in 3D'
                  : 'Drag shaft to bend · Space to lock'}
              </div>
            ) : (
              <div />
            )}

            <div
              className="hud-caption"
              style={{
                opacity: interactiveState.mode === 'sandbox' ? 1 : hud.captionOpacity,
                color: isDarkBg ? '#f4f8ff' : '#16243e',
              }}
            >
              <div className="hud-caption-title">
                {interactiveState.mode === 'sandbox'
                  ? interactiveState.sandboxRigid
                    ? 'Shape locked in rigid state'
                    : 'Interactive soft state'
                  : hud.beat.headline}
              </div>
              <div className="hud-caption-sub">
                {interactiveState.mode === 'sandbox'
                  ? interactiveState.sandboxRigid
                    ? 'Toggle X-Ray, LEDs, forceps or laser below'
                    : 'Bend the flexible shaft, then squeeze the trigger'
                  : hud.beat.subline}
              </div>
              {hud.toolLabel && (
                <div className="hud-tool-pill">
                  <span>●</span>
                  {hud.toolLabel}
                </div>
              )}
            </div>
          </div>

          <div className="hud-bottom-row">
            {interactiveState.mode === 'cinema' ? (
              <div
                className="hud-progress-track"
                style={{
                  background: isDarkBg ? 'rgba(255,255,255,0.18)' : 'rgba(22,36,62,0.12)',
                }}
              >
                <div
                  className="hud-progress-fill"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: isRigid
                      ? isDarkBg
                        ? '#74b2ff'
                        : '#1b2c4e'
                      : '#ef5446',
                  }}
                />
              </div>
            ) : (
              <div />
            )}

            <div
              className={`state-badge ${isRigid ? 'rigid' : 'soft'} ${isDarkBg ? 'on-dark' : ''}`}
            >
              <span className="state-badge-dot" />
              {isRigid ? 'Rigid state' : 'Soft state'}
            </div>
          </div>
        </div>

        {/* Deterministic Video Export Progress Overlay */}
        {exportProgress !== null && (
          <div className="export-overlay">
            <div style={{ fontSize: 15, fontWeight: 600 }}>
              Rendering 3D Video ({aspect === '1:1' ? '1080×1080' : '1920×1080'})…
            </div>
            <div className="export-bar-wrap">
              <div className="export-bar-fill" style={{ width: `${exportProgress}%` }} />
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.8 }}>
              {exportProgress}% · Capturing full 26s seamless loop with HUD
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
