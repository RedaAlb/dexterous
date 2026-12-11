import React, { useEffect, useRef } from 'react';
import { Hand, Lock, Scissors, Unlock, X } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import {
  ActiveTool,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from '../scene/types';

interface HeroCanvasCardProps {
  aspect: '1:1' | '16:9';
  interactiveState: InteractiveState;
  hud: HudSnapshot;
  exportProgress: number | null;
  engineRef: React.MutableRefObject<DexterousEngine | null>;
  onHudUpdate: (hud: HudSnapshot) => void;
  /** Syncs direct 3D clicks/drags (trigger click, knob drag) back into React state */
  onInteractiveSync?: (partial: Partial<InteractiveState>) => void;
  /** Enables inline Try 3D controls & 4-step jump pills inside the card */
  inlineControls?: {
    onToggleMode: () => void;
    onToggleRigid: () => void;
    onTipSteerChange: (val: number) => void;
    onToggleTool: (tool: ActiveTool) => void;
    onSelectBeat?: (timeSec: number) => void;
  };
  /** Shows progress hairline (used on Studio page) */
  showProgressBar?: boolean;
  /** Hides the 01/04 step pill when an external workflow stepper owns numbering */
  hideStepCounter?: boolean;
}

export const HeroCanvasCard: React.FC<HeroCanvasCardProps> = ({
  aspect,
  interactiveState,
  hud,
  exportProgress,
  engineRef,
  onHudUpdate,
  onInteractiveSync,
  inlineControls,
  showProgressBar = false,
  hideStepCounter = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;
  const onSyncRef = useRef(onInteractiveSync);
  onSyncRef.current = onInteractiveSync;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new DexterousEngine(el, {
      onHudUpdate: (nextHud) => {
        onHudRef.current(nextHud);
      },
      onInteractiveSync: (partial) => {
        onSyncRef.current?.(partial);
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

  const isRigid = hud.badgeState === 'rigid';
  const isSandbox = interactiveState.mode === 'sandbox';
  const isTreating = interactiveState.sandboxTool === 'grasper';
  const progressPct = Math.min(100, Math.max(0, (hud.time / TOTAL_DURATION) * 100));

  return (
    <div className="canvas-frame">
      <div className={`canvas-stage ${aspect === '16:9' ? 'ratio-16-9' : 'ratio-1-1'}`}>
        {/* Mobile-safe pointer behavior: vertical page scroll passes freely until Try 3D is active */}
        <div
          ref={mountRef}
          className="webgl-mount"
          style={{
            pointerEvents: isSandbox ? 'auto' : 'none',
            touchAction: isSandbox ? 'none' : 'pan-y',
          }}
        />

        {/* Minimal 3D-Projected On-Device Callout Tags (Cinema Mode) */}
        {!isSandbox && hud.callouts.length > 0 && (
          <div className="hud-callouts-layer" aria-hidden="true">
            {hud.callouts.map((c) => (
              <div
                key={c.id}
                className={`hud-callout tone-${c.tone}`}
                style={{
                  left: `${c.x * 100}%`,
                  top: `${c.y * 100}%`,
                  opacity: c.opacity,
                }}
              >
                <span className="hud-callout-dot" />
                <span>{c.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Quiet Swiss Editorial HUD */}
        <div className="hud-layer">
          <div className="hud-top-row">
            {isSandbox ? (
              <div
                className={`hud-sandbox-hint ${hud.rigidBounceHint ? 'is-alert' : ''}`}
              >
                <Hand size={12.5} />
                <span>
                  {hud.rigidBounceHint
                    ? 'Frozen rigid — release trigger to bend'
                    : interactiveState.sandboxRigid
                      ? 'Shape frozen · Try Treat or release'
                      : 'Drag shaft or knob · Click trigger'}
                </span>
              </div>
            ) : hideStepCounter ? (
              <div />
            ) : (
              <div className="hud-step-counter">
                <span>0{hud.beat.index + 1}</span>
                <span className="hud-step-sep">/</span>
                <span>04</span>
              </div>
            )}

            <div
              className="hud-caption"
              style={{
                opacity: isSandbox ? 1 : hud.captionOpacity,
                color: '#141F35',
              }}
            >
              <div className="hud-caption-title">
                {isSandbox
                  ? interactiveState.sandboxRigid
                    ? isTreating
                      ? 'Steady rigid treatment'
                      : 'Shape frozen rigid'
                    : 'Flexible & shapeable'
                  : hud.beat.headline}
              </div>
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
                        {interactiveState.sandboxRigid ? (
                          <Unlock size={12.5} />
                        ) : (
                          <Lock size={12.5} />
                        )}
                        {interactiveState.sandboxRigid ? 'Release' : 'Freeze'}
                      </button>

                      <label
                        className={`hud-tip-slider ${
                          interactiveState.sandboxRigid ? 'is-locked' : ''
                        }`}
                        title={
                          interactiveState.sandboxRigid
                            ? 'Tip locked while rigid'
                            : 'Turn knob to bend tip'
                        }
                      >
                        <span>Tip</span>
                        <input
                          type="range"
                          min={-1}
                          max={1}
                          step={0.02}
                          disabled={interactiveState.sandboxRigid}
                          value={interactiveState.sandboxTipSteer}
                          onChange={(e) =>
                            inlineControls.onTipSteerChange(parseFloat(e.target.value))
                          }
                        />
                      </label>

                      <button
                        type="button"
                        className={`hud-glass-btn ${isTreating ? 'is-treat' : ''}`}
                        onClick={() =>
                          inlineControls.onToggleTool(isTreating ? 'none' : 'grasper')
                        }
                      >
                        <Scissors size={12.5} />
                        Treat
                      </button>

                      <button
                        type="button"
                        className="hud-glass-btn hud-icon-only"
                        onClick={inlineControls.onToggleMode}
                        aria-label="Exit interactive 3D mode"
                        title="Back to animation"
                      >
                        <X size={13} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="hud-glass-btn"
                        onClick={inlineControls.onToggleMode}
                      >
                        <Hand size={12.5} />
                        Try 3D
                      </button>

                      {inlineControls.onSelectBeat && (
                        <div className="hud-step-strip" role="tablist" aria-label="Animation steps">
                          {STORY_BEATS.map((b) => {
                            const active = hud.beat.id === b.id;
                            return (
                              <button
                                key={b.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                className={`hud-step-chip ${active ? 'active' : ''}`}
                                onClick={() => inlineControls.onSelectBeat?.(b.start + 0.12)}
                              >
                                {b.shortLabel}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ) : showProgressBar && !isSandbox ? (
                <div
                  className="hud-progress-track"
                  style={{ background: 'rgba(20,31,53,0.12)' }}
                >
                  <div
                    className="hud-progress-fill"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: isRigid ? '#2850a7' : '#dc4c3e',
                    }}
                  />
                </div>
              ) : (
                <div />
              )}
            </div>

            <div className={`state-badge ${isRigid ? 'rigid' : 'soft'}`}>
              <span className="state-badge-dot" />
              {isRigid ? 'Rigid' : 'Flexible'}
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
              {exportProgress}% · Capturing 16s seamless loop
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
