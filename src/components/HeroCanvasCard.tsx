import React, { useEffect, useRef } from 'react';
import { Hand, Lock, Scissors, Unlock, X } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import {
  ActiveTool,
  CalloutId,
  FrameOverlayPayload,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from '../scene/types';

interface CalloutDef {
  id: CalloutId;
  label: string;
  tone: 'soft' | 'rigid' | 'knob' | 'treat';
}

const CALLOUT_DEFS: CalloutDef[] = [
  { id: 'flexBody', label: 'Flexible body', tone: 'soft' },
  { id: 'knob', label: 'Knob', tone: 'knob' },
  { id: 'bendTip', label: 'Bendable tip', tone: 'soft' },
  { id: 'trigger', label: 'Trigger', tone: 'rigid' },
  { id: 'frozen', label: 'Locked rigid', tone: 'rigid' },
  { id: 'treat', label: 'Treatment', tone: 'treat' },
];

interface HeroCanvasCardProps {
  aspect: '1:1' | '16:9';
  interactiveState: InteractiveState;
  hud: HudSnapshot;
  exportProgress: number | null;
  engineRef: React.MutableRefObject<DexterousEngine | null>;
  onHudUpdate: (hud: HudSnapshot) => void;
  /** Optional 60fps overlay subscriber (used by Studio scrubber without React churn) */
  onFrameOverlay?: (overlay: FrameOverlayPayload) => void;
  /** Syncs direct 3D clicks/drags (trigger click, knob drag) back into React state */
  onInteractiveSync?: (partial: Partial<InteractiveState>) => void;
  /** Enables inline Try 3D controls & 4-step jump pills */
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
  onFrameOverlay,
  onInteractiveSync,
  inlineControls,
  showProgressBar = false,
  hideStepCounter = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageSizeRef = useRef({ w: 500, h: 500 });

  // Direct 60fps DOM refs (mutated inside rAF — zero React re-renders during playback!)
  const rigidBgRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const calloutRefs = useRef<Record<CalloutId, HTMLDivElement | null>>({
    flexBody: null,
    knob: null,
    bendTip: null,
    trigger: null,
    frozen: null,
    treat: null,
  });

  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;
  const onOverlayRef = useRef(onFrameOverlay);
  onOverlayRef.current = onFrameOverlay;
  const onSyncRef = useRef(onInteractiveSync);
  onSyncRef.current = onInteractiveSync;
  const modeRef = useRef(interactiveState.mode);
  modeRef.current = interactiveState.mode;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const applyFrameOverlay = (overlay: FrameOverlayPayload) => {
      const { w, h } = stageSizeRef.current;
      const inSandbox = modeRef.current === 'sandbox';

      // Smooth CSS studio gradient shift (warm porcelain <-> cool surgical mist) at 60-120fps
      if (rigidBgRef.current) {
        rigidBgRef.current.style.opacity = overlay.badgeProgress.toFixed(3);
      }

      if (captionRef.current) {
        captionRef.current.style.opacity = inSandbox ? '1' : overlay.captionOpacity.toFixed(3);
      }

      if (progressFillRef.current) {
        const ratio = Math.min(1, Math.max(0, overlay.time / TOTAL_DURATION));
        progressFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      // GPU-composited 3D-tracked callout positioning (zero layout thrash, zero React renders)
      for (let i = 0; i < overlay.callouts.length; i++) {
        const c = overlay.callouts[i];
        const node = calloutRefs.current[c.id];
        if (!node) continue;
        if (inSandbox || c.opacity <= 0.025) {
          if (node.style.visibility !== 'hidden') {
            node.style.opacity = '0';
            node.style.visibility = 'hidden';
          }
        } else {
          const px = (c.x * w).toFixed(1);
          const py = (c.y * h).toFixed(1);
          node.style.visibility = 'visible';
          node.style.opacity = c.opacity.toFixed(3);
          node.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
        }
      }

      onOverlayRef.current?.(overlay);
    };

    const rect = el.getBoundingClientRect();
    if (rect.width > 20 && rect.height > 20) {
      stageSizeRef.current = { w: rect.width, h: rect.height };
    }

    const engine = new DexterousEngine(el, {
      onHudUpdate: (nextHud) => {
        onHudRef.current(nextHud);
      },
      onFrameOverlay: applyFrameOverlay,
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
          stageSizeRef.current = { w: width, h: height };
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

  const selectBeat = (b: (typeof STORY_BEATS)[number]) => {
    const offset = b.id === 'freeze' ? 0.38 : 0.14;
    inlineControls?.onSelectBeat?.(b.start + offset);
  };

  return (
    <div className="canvas-widget">
      <div className="canvas-frame">
        <div className={`canvas-stage ${aspect === '16:9' ? 'ratio-16-9' : 'ratio-1-1'}`}>
          {/* Soft <-> Rigid Studio Backdrop behind transparent hardware-MSAA WebGL */}
          <div className="studio-backdrop studio-backdrop-soft" aria-hidden="true" />
          <div
            ref={rigidBgRef}
            className="studio-backdrop studio-backdrop-rigid"
            style={{ opacity: 0 }}
            aria-hidden="true"
          />

          {/* Mobile-safe pointer behavior: vertical page scroll passes freely until Try 3D is active */}
          <div
            ref={mountRef}
            className="webgl-mount"
            style={{
              pointerEvents: isSandbox ? 'auto' : 'none',
              touchAction: isSandbox ? 'none' : 'pan-y',
            }}
          />

          {/* Pre-mounted Zero-GC 3D-Projected Callout Tags */}
          <div className="hud-callouts-layer" aria-hidden="true">
            {CALLOUT_DEFS.map((c) => (
              <div
                key={c.id}
                ref={(node) => {
                  calloutRefs.current[c.id] = node;
                }}
                className={`hud-callout tone-${c.tone}`}
                style={{ opacity: 0, visibility: 'hidden' }}
              >
                <span className="hud-callout-dot" />
                <span>{c.label}</span>
              </div>
            ))}
          </div>

          {/* Quiet Swiss Studio HUD */}
          <div className="hud-layer">
            <div className="hud-top-row">
              {isSandbox ? (
                <div className={`hud-sandbox-hint ${hud.rigidBounceHint ? 'is-alert' : ''}`}>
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

              <div ref={captionRef} className="hud-caption" style={{ color: '#141F35' }}>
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
                  <div className="hud-inline-controls hud-desktop-controls">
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
                                  onClick={() => selectBeat(b)}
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
                      ref={progressFillRef}
                      className="hud-progress-fill"
                      style={{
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
                {exportProgress}% · Capturing {TOTAL_DURATION}s seamless loop
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile-Only Spacious Touch Controls below card (never hides steps on small screens!) */}
      {inlineControls && (
        <div className="canvas-mobile-controls">
          {isSandbox ? (
            <div className="mobile-sandbox-grid">
              <button
                type="button"
                className={`mobile-ctrl-btn is-full ${
                  interactiveState.sandboxRigid ? 'is-rigid' : 'is-soft'
                }`}
                onClick={inlineControls.onToggleRigid}
              >
                {interactiveState.sandboxRigid ? <Unlock size={14} /> : <Lock size={14} />}
                <span>{interactiveState.sandboxRigid ? 'Release' : 'Freeze'}</span>
              </button>

              <label
                className={`mobile-ctrl-slider is-full ${
                  interactiveState.sandboxRigid ? 'is-locked' : ''
                }`}
              >
                <span>Tip</span>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.02}
                  disabled={interactiveState.sandboxRigid}
                  value={interactiveState.sandboxTipSteer}
                  onChange={(e) => inlineControls.onTipSteerChange(parseFloat(e.target.value))}
                />
              </label>

              <button
                type="button"
                className={`mobile-ctrl-btn ${isTreating ? 'is-treat' : ''}`}
                onClick={() => inlineControls.onToggleTool(isTreating ? 'none' : 'grasper')}
              >
                <Scissors size={14} />
                <span>Treat</span>
              </button>

              <button
                type="button"
                className="mobile-ctrl-btn"
                onClick={inlineControls.onToggleMode}
                aria-label="Exit interactive 3D mode"
              >
                <X size={14} />
                <span>Done</span>
              </button>
            </div>
          ) : (
            <div className="mobile-cinema-bar">
              {inlineControls.onSelectBeat && (
                <div className="mobile-step-rail" role="tablist" aria-label="Animation steps">
                  {STORY_BEATS.map((b) => {
                    const active = hud.beat.id === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`mobile-step-chip ${active ? 'active' : ''}`}
                        onClick={() => selectBeat(b)}
                      >
                        {b.shortLabel}
                      </button>
                    );
                  })}
                </div>
              )}
              <button
                type="button"
                className="mobile-ctrl-btn is-full"
                onClick={inlineControls.onToggleMode}
              >
                <Hand size={14} />
                <span>Try 3D</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
