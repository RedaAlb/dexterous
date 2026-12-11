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

export type StageVariant = 'frameless' | 'dark' | 'card';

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
  variant?: StageVariant;
  interactiveState: InteractiveState;
  hud: HudSnapshot;
  exportProgress: number | null;
  engineRef: React.MutableRefObject<DexterousEngine | null>;
  onHudUpdate: (hud: HudSnapshot) => void;
  /** Optional 60fps overlay subscriber (used by Studio scrubber without React churn) */
  onFrameOverlay?: (overlay: FrameOverlayPayload) => void;
  /** Syncs direct 3D clicks/drags (trigger click, knob drag) back into React state */
  onInteractiveSync?: (partial: Partial<InteractiveState>) => void;
  /** Enables external 4-step rail & Try 3D controls cleanly below the 3D stage */
  inlineControls?: {
    onToggleMode: () => void;
    onToggleRigid: () => void;
    onTipSteerChange: (val: number) => void;
    onToggleTool: (tool: ActiveTool) => void;
    onSelectBeat?: (timeSec: number) => void;
  };
  /** Shows subtle timeline hairline (used on Studio page) */
  showProgressBar?: boolean;
  /** Hides the 01/04 counter when an external stepper owns numbering */
  hideStepCounter?: boolean;
}

export const HeroCanvasCard: React.FC<HeroCanvasCardProps> = ({
  aspect,
  variant = 'frameless',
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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageSizeRef = useRef({ w: 600, h: 600 });

  // Direct 60fps DOM refs (mutated inside rAF — zero React re-renders during playback!)
  const softAuraRef = useRef<HTMLDivElement | null>(null);
  const rigidAuraRef = useRef<HTMLDivElement | null>(null);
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

      // 1. Shift soft <-> rigid atmospheric radial aura smoothly at 60–120fps
      if (softAuraRef.current) {
        softAuraRef.current.style.opacity = (1 - overlay.badgeProgress).toFixed(3);
      }
      if (rigidAuraRef.current) {
        rigidAuraRef.current.style.opacity = overlay.badgeProgress.toFixed(3);
      }

      // 2. Smooth caption fade between beats
      if (captionRef.current) {
        captionRef.current.style.opacity = inSandbox ? '1' : overlay.captionOpacity.toFixed(3);
      }

      // 3. Optional Studio timeline hairline
      if (progressFillRef.current) {
        const ratio = Math.min(1, Math.max(0, overlay.time / TOTAL_DURATION));
        progressFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      // 4. GPU-composited 3D-tracked callout positioning (zero layout thrash, zero React renders)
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

  return (
    <div className={`stage-shell variant-${variant}`}>
      <div className="stage-frame">
        {/* Dedicated Minimal Telemetry Bar cleanly above the 3D canvas (zero handle overlap!) */}
        <div className="stage-header">
          <div className="hud-top-left">
            {isSandbox ? (
              <div className={`hud-sandbox-hint ${hud.rigidBounceHint ? 'is-alert' : ''}`}>
                <Hand size={13} />
                <span>
                  {hud.rigidBounceHint
                    ? 'Frozen rigid — release trigger to bend'
                    : interactiveState.sandboxRigid
                      ? 'Shape frozen · Try Treat or release'
                      : 'Drag shaft or knob · Click trigger'}
                </span>
              </div>
            ) : (
              <div ref={captionRef} className="hud-live-caption">
                {!hideStepCounter && (
                  <span className="hud-step-num">0{hud.beat.index + 1}</span>
                )}
                <span className="hud-caption-title">{hud.beat.headline}</span>
              </div>
            )}
          </div>

          <div className={`state-badge ${isRigid ? 'rigid' : 'soft'}`}>
            <span className="state-badge-dot" />
            <span>{isRigid ? 'Rigid' : 'Flexible'}</span>
          </div>
        </div>

        <div
          ref={stageRef}
          className={`canvas-stage ${aspect === '16:9' ? 'ratio-16-9' : 'ratio-1-1'}`}
        >
          {/* Atmospheric Soft <-> Rigid Radial Aura behind transparent WebGL */}
          <div className="stage-aura-layer" aria-hidden="true">
            <div ref={softAuraRef} className="stage-aura stage-aura-soft" />
            <div
              ref={rigidAuraRef}
              className="stage-aura stage-aura-rigid"
              style={{ opacity: 0 }}
            />
          </div>

          {/* Transparent Hardware-MSAA WebGL Canvas */}
          <div
            ref={mountRef}
            className="webgl-mount"
            style={{
              pointerEvents: isSandbox ? 'auto' : 'none',
              touchAction: isSandbox ? 'none' : 'pan-y',
            }}
          />

          {/* Pre-mounted Zero-GC 3D-Projected Callouts (GPU translate3d in rAF) */}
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

          {showProgressBar && !isSandbox && (
            <div className="hud-progress-wrap">
              <div className="hud-progress-track">
                <div
                  ref={progressFillRef}
                  className="hud-progress-fill"
                  style={{
                    backgroundColor: isRigid ? 'var(--cobalt)' : 'var(--coral)',
                  }}
                />
              </div>
            </div>
          )}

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

      {/* External Control Dock cleanly below the 3D stage (Zero canvas overlap, 100% mobile tappable) */}
      {inlineControls && (
        <div className={`stage-dock ${isSandbox ? 'is-sandbox' : ''}`}>
          {isSandbox ? (
            <div className="stage-dock-sandbox">
              <button
                type="button"
                className={`dock-btn dock-btn-freeze ${
                  interactiveState.sandboxRigid ? 'is-rigid' : 'is-soft'
                }`}
                onClick={inlineControls.onToggleRigid}
              >
                {interactiveState.sandboxRigid ? <Unlock size={14} /> : <Lock size={14} />}
                <span>{interactiveState.sandboxRigid ? 'Release' : 'Freeze'}</span>
              </button>

              <label
                className={`dock-slider ${interactiveState.sandboxRigid ? 'is-locked' : ''}`}
                title={
                  interactiveState.sandboxRigid
                    ? 'Tip locked while rigid'
                    : 'Turn knob to bend tip'
                }
              >
                <span className="dock-slider-label">Tip</span>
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
                className={`dock-btn ${isTreating ? 'is-treat' : ''}`}
                onClick={() => inlineControls.onToggleTool(isTreating ? 'none' : 'grasper')}
              >
                <Scissors size={14} />
                <span>Treat</span>
              </button>

              <button
                type="button"
                className="dock-btn dock-btn-exit"
                onClick={inlineControls.onToggleMode}
                aria-label="Exit interactive 3D mode"
              >
                <X size={14} />
                <span>Done</span>
              </button>
            </div>
          ) : (
            <div className="stage-dock-cinema">
              {inlineControls.onSelectBeat && (
                <div className="dock-step-rail" role="tablist" aria-label="Endoscope workflow steps">
                  {STORY_BEATS.map((b) => {
                    const active = hud.beat.id === b.id;
                    const jumpOffset = b.id === 'freeze' ? 0.38 : 0.16;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`dock-step-btn ${active ? 'is-active' : ''} ${
                          b.badgeState === 'rigid' ? 'tone-rigid' : 'tone-soft'
                        }`}
                        onClick={() => inlineControls.onSelectBeat?.(b.start + jumpOffset)}
                      >
                        <span className="dock-step-dot" />
                        <span>{b.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                className="dock-btn dock-btn-try"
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
