import React, { useEffect, useRef } from 'react';
import { Hand, Lock, Unlock, X } from 'lucide-react';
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
  /** Enables a subtle inline Interact / Lock / Done glass pill inside the card corner */
  inlineControls?: {
    onToggleMode: () => void;
    onToggleRigid: () => void;
  };
  /** Shows progress hairline (used on Studio page; hidden on calm marketing pages) */
  showProgressBar?: boolean;
}

export const HeroCanvasCard: React.FC<HeroCanvasCardProps> = ({
  aspect,
  interactiveState,
  hud,
  macroDarken,
  exportProgress,
  engineRef,
  onHudUpdate,
  inlineControls,
  showProgressBar = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new DexterousEngine(el, {
      onHudUpdate: (nextHud, nextDarken) => {
        onHudRef.current(nextHud, nextDarken);
      },
    });
    engineRef.current = engine;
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

  useEffect(() => {
    engineRef.current?.setInteractiveState(interactiveState);
  }, [interactiveState, engineRef]);

  const isDarkBg = macroDarken > 0.42;
  const isRigid = hud.badgeState === 'rigid';
  const isSandbox = interactiveState.mode === 'sandbox';
  const progressPct = Math.min(100, Math.max(0, (hud.time / TOTAL_DURATION) * 100));

  return (
    <div className="canvas-frame">
      <div className={`canvas-stage ${aspect === '16:9' ? 'ratio-16-9' : 'ratio-1-1'}`}>
        {/* Mobile-safe pointer behavior: vertical page scroll passes freely until Interact is enabled */}
        <div
          ref={mountRef}
          className="webgl-mount"
          style={{
            pointerEvents: isSandbox ? 'auto' : 'none',
            touchAction: isSandbox ? 'none' : 'pan-y',
          }}
        />

        {/* Quiet Swiss Editorial HUD */}
        <div className="hud-layer">
          <div className="hud-top-row">
            {isSandbox ? (
              <div className={`hud-sandbox-hint ${isDarkBg ? 'on-dark' : ''}`}>
                <Hand size={12.5} />
                <span>{interactiveState.sandboxRigid ? 'Drag to orbit' : 'Drag shaft to bend'}</span>
              </div>
            ) : (
              <div />
            )}

            <div
              className="hud-caption"
              style={{
                opacity: isSandbox ? 1 : hud.captionOpacity,
                color: isDarkBg ? '#F4F8FF' : '#141F35',
              }}
            >
              <div className="hud-caption-title">
                {isSandbox
                  ? interactiveState.sandboxRigid
                    ? 'The shape is locked'
                    : 'Flexible body in soft state'
                  : hud.beat.headline}
              </div>
              {hud.toolLabel && (
                <div className="hud-tool-label">{hud.toolLabel}</div>
              )}
            </div>
          </div>

          <div className="hud-bottom-row">
            <div className="hud-bottom-left">
              {inlineControls ? (
                <div className="hud-inline-controls">
                  {isSandbox ? (
                    <>
                      <button
                        type="button"
                        className={`hud-glass-btn ${
                          interactiveState.sandboxRigid ? 'is-rigid' : 'is-soft'
                        }`}
                        onClick={inlineControls.onToggleRigid}
                      >
                        {interactiveState.sandboxRigid ? <Unlock size={12.5} /> : <Lock size={12.5} />}
                        {interactiveState.sandboxRigid ? 'Soft' : 'Lock Rigid'}
                      </button>
                      <button
                        type="button"
                        className={`hud-glass-btn ${isDarkBg ? 'on-dark' : ''}`}
                        onClick={inlineControls.onToggleMode}
                        aria-label="Exit interactive 3D mode"
                      >
                        <X size={12.5} />
                        Done
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className={`hud-glass-btn ${isDarkBg ? 'on-dark' : ''}`}
                      onClick={inlineControls.onToggleMode}
                    >
                      <Hand size={12.5} />
                      Interact 3D
                    </button>
                  )}
                </div>
              ) : showProgressBar && !isSandbox ? (
                <div
                  className="hud-progress-track"
                  style={{
                    background: isDarkBg ? 'rgba(255,255,255,0.18)' : 'rgba(20,31,53,0.12)',
                  }}
                >
                  <div
                    className="hud-progress-fill"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: isRigid
                        ? isDarkBg
                          ? '#74b2ff'
                          : '#141f35'
                        : '#dc4c3e',
                    }}
                  />
                </div>
              ) : (
                <div />
              )}
            </div>

            <div
              className={`state-badge ${isRigid ? 'rigid' : 'soft'} ${isDarkBg ? 'on-dark' : ''}`}
            >
              <span className="state-badge-dot" />
              {isRigid ? 'Rigid state' : 'Soft state'}
            </div>
          </div>
        </div>

        {exportProgress !== null && (
          <div className="export-overlay">
            <div style={{ fontSize: 15, fontWeight: 600 }}>
              Rendering 3D Video ({aspect === '1:1' ? '1080×1080' : '1920×1080'})…
            </div>
            <div className="export-bar-wrap">
              <div className="export-bar-fill" style={{ width: `${exportProgress}%` }} />
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.8 }}>
              {exportProgress}% · Capturing 26s seamless loop
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
