import React, { useEffect, useRef } from 'react';
import { Pause, Play } from 'lucide-react';
import type { TechStep } from '../data/siteContent';

interface SinusProcedureVisualProps {
  /** All 5 clinical workflow steps */
  steps: TechStep[];
  /** Active workflow step index (0..4 corresponding to Steps 1..5) */
  stepIndex: number;
  isAutoPlaying: boolean;
  isInView: boolean;
  onSelectStep: (idx: number) => void;
  onStepDelta: (delta: number) => void;
  onAutoAdvance: () => void;
  onToggleAutoPlay: () => void;
}

interface SamplePoint {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
}

// Smooth anatomical centerline from right nasal entry through frontal recess to target frontal sinus
function evalCenterline(u: number): { x: number; y: number } {
  // Piecewise C1 cubic Bezier: lower/middle nasal passage -> ostium curve -> frontal sinus dome
  if (u <= 0.58) {
    const t = u / 0.58;
    const mt = 1 - t;
    const p0x = 294, p0y = 542;
    const p1x = 296, p1y = 446;
    const p2x = 300, p2y = 338;
    const p3x = 306, p3y = 250;
    return {
      x: mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x,
      y: mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y,
    };
  }
  const t = (u - 0.58) / 0.42;
  const mt = 1 - t;
  const p0x = 306, p0y = 250;
  const p1x = 310, p1y = 204;
  const p2x = 334, p2y = 188;
  const p3x = 374, p3y = 181;
  return {
    x: mt * mt * mt * p0x + 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t * p3x,
    y: mt * mt * mt * p0y + 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t * p3y,
  };
}

const SAMPLE_COUNT = 72;
const CENTERLINE: SamplePoint[] = (() => {
  const raw: { x: number; y: number }[] = [];
  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    raw.push(evalCenterline(i / SAMPLE_COUNT));
  }
  return raw.map((pt, i) => {
    const prev = raw[Math.max(0, i - 1)];
    const next = raw[Math.min(SAMPLE_COUNT, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const tx = dx / len;
    const ty = dy / len;
    return { x: pt.x, y: pt.y, tx, ty, nx: -ty, ny: tx };
  });
})();

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function mixHex(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number, t: number): string {
  const c = clamp01(t);
  const r = Math.round(lerp(r1, r2, c));
  const g = Math.round(lerp(g1, g2, c));
  const b = Math.round(lerp(b1, b2, c));
  return `rgb(${r}, ${g}, ${b})`;
}

// Build SVG polyline path up to fraction `insertT`, adding subtle organic soft-navigation sway
function buildScopePath(
  insertT: number,
  swayAmp: number,
  swayPhase: number,
  fromFrac = 0
): { d: string; tip: SamplePoint; collar: SamplePoint; segBand: SamplePoint } {
  const startIdx = Math.max(0, Math.floor(fromFrac * SAMPLE_COUNT));
  const exactEnd = clamp01(insertT) * SAMPLE_COUNT;
  const endIdx = Math.max(startIdx + 1, Math.min(SAMPLE_COUNT, Math.floor(exactEnd)));
  const frac = exactEnd - Math.floor(exactEnd);

  let d = '';
  let lastPt: SamplePoint = CENTERLINE[startIdx];

  for (let i = startIdx; i <= endIdx; i++) {
    const p = CENTERLINE[i];
    const progress = i / SAMPLE_COUNT;
    const sway =
      swayAmp > 0.001
        ? Math.sin(swayPhase + progress * 5.2) * swayAmp * Math.pow(progress, 1.8)
        : 0;
    const x = p.x + p.nx * sway;
    const y = p.y + p.ny * sway;
    d += i === startIdx ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    lastPt = { ...p, x, y };
  }

  if (endIdx < SAMPLE_COUNT && frac > 0.01) {
    const a = CENTERLINE[endIdx];
    const b = CENTERLINE[endIdx + 1];
    const progress = (endIdx + frac) / SAMPLE_COUNT;
    const sway =
      swayAmp > 0.001
        ? Math.sin(swayPhase + progress * 5.2) * swayAmp * Math.pow(progress, 1.8)
        : 0;
    const x = lerp(a.x, b.x, frac) + a.nx * sway;
    const y = lerp(a.y, b.y, frac) + a.ny * sway;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    lastPt = { ...a, x, y };
  }

  const collarIdx = Math.max(startIdx, endIdx - 3);
  const segIdx = Math.max(startIdx, Math.floor(endIdx * 0.28));
  const collarRaw = CENTERLINE[collarIdx];
  const segRaw = CENTERLINE[segIdx];
  const cProg = collarIdx / SAMPLE_COUNT;
  const cSway =
    swayAmp > 0.001 ? Math.sin(swayPhase + cProg * 5.2) * swayAmp * Math.pow(cProg, 1.8) : 0;

  return {
    d,
    tip: lastPt,
    collar: { ...collarRaw, x: collarRaw.x + collarRaw.nx * cSway, y: collarRaw.y + collarRaw.ny * cSway },
    segBand: segRaw,
  };
}

const AUTO_STEP_SEC = 4.2;
const STEP_SHORT_LABELS = ['Navigate', 'Lock', 'Treat', 'Release', 'Retract'];
const STEP_MICRO_LABELS = [
  'Tendon-driven soft tip',
  'Button press → rigid lock',
  'Forceps via working channel',
  'Lever release → soft (< 1s)',
  'Minimally invasive retraction',
];

export const SinusProcedureVisual: React.FC<SinusProcedureVisualProps> = ({
  steps,
  stepIndex,
  isAutoPlaying,
  isInView,
  onSelectStep,
  onStepDelta,
  onAutoAdvance,
  onToggleAutoPlay,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const stepRef = useRef(stepIndex);
  const prevStepRef = useRef(stepIndex);
  const stepEnteredAtRef = useRef(0);
  const isAutoPlayingRef = useRef(isAutoPlaying);
  const isInViewRef = useRef(isInView);
  const onAutoAdvanceRef = useRef(onAutoAdvance);
  const storyProgressRef = useRef(0);
  const storyFillRefs = useRef<(HTMLSpanElement | null)[]>([]);

  isAutoPlayingRef.current = isAutoPlaying;
  isInViewRef.current = isInView;
  onAutoAdvanceRef.current = onAutoAdvance;

  // Direct 60fps DOM refs — zero React state churn inside rAF
  const rigidBackdropRef = useRef<HTMLDivElement | null>(null);
  const shadowPathRef = useRef<SVGPathElement | null>(null);
  const shaftPathRef = useRef<SVGPathElement | null>(null);
  const specularPathRef = useRef<SVGPathElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);
  const tipCollarRef = useRef<SVGLineElement | null>(null);
  const segRingRef = useRef<SVGLineElement | null>(null);
  const tipCapRef = useRef<SVGCircleElement | null>(null);
  const rigidGuidesRef = useRef<SVGGElement | null>(null);
  const lesionGroupRef = useRef<SVGGElement | null>(null);
  const lesionGlowRef = useRef<SVGEllipseElement | null>(null);
  const forcepsGroupRef = useRef<SVGGElement | null>(null);
  const forcepsUpperRef = useRef<SVGPathElement | null>(null);
  const forcepsLowerRef = useRef<SVGPathElement | null>(null);
  const retractArrowsRef = useRef<SVGGElement | null>(null);
  const stateBadgeRef = useRef<HTMLDivElement | null>(null);
  const stateLabelRef = useRef<HTMLSpanElement | null>(null);

  // Live animated pose state
  const animStateRef = useRef({
    insertT: 1.0,
    rigidMix: 0.0,
    toolExtend: 0.0,
    jawOpen: 0.0,
    lesionOpacity: 1.0,
    lesionPinch: 0.0,
    retractOpacity: 0.0,
    waveProgress: -0.2,
    waveKind: 'lock' as 'lock' | 'unlock',
  });

  useEffect(() => {
    prevStepRef.current = stepRef.current;
    stepRef.current = stepIndex;
    stepEnteredAtRef.current = performance.now() * 0.001;
    // Always reset current-step progress to 0 whenever moving to another step
    storyProgressRef.current = 0;
    for (let i = 0; i < storyFillRefs.current.length; i++) {
      const fill = storyFillRefs.current[i];
      if (fill) fill.style.transform = 'scaleX(0)';
    }
    // Trigger visual glide-in on Step 1 when arriving from Step 5 or fresh click
    if (stepIndex === 0 && prevStepRef.current === 4) {
      animStateRef.current.insertT = 0.28;
      animStateRef.current.lesionOpacity = 0.0;
    }
    if (stepIndex === 1) {
      animStateRef.current.waveProgress = 0.0;
      animStateRef.current.waveKind = 'lock';
    }
    if (stepIndex === 3) {
      animStateRef.current.waveProgress = 0.0;
      animStateRef.current.waveKind = 'unlock';
    }
  }, [stepIndex]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let visible = true;
    let docVisible = !document.hidden;
    let rafId = 0;
    let lastTs = performance.now() * 0.001;
    stepEnteredAtRef.current = lastTs;

    const tick = (nowMs: number) => {
      rafId = 0;
      if (!visible || !docVisible) return;

      const now = nowMs * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, now - lastTs));
      lastTs = now;

      const step = stepRef.current;
      const elapsed = Math.max(0, now - stepEnteredAtRef.current);
      const st = animStateRef.current;

      // Target physical kinematics for each clinical step
      let targetInsert = 1.0;
      let targetRigid = 0.0;
      let targetTool = 0.0;
      let targetJaw = 0.0;
      let targetLesionOpacity = 1.0;
      let targetLesionPinch = 0.0;
      let targetRetract = 0.0;

      if (step === 0) {
        // Step 1: Soft compliant navigation up into the frontal sinus
        const navPhase = easeOutCubic(elapsed / 1.15);
        targetInsert = lerp(0.32, 1.0, navPhase);
        targetRigid = 0.0;
        targetLesionOpacity = 1.0;
      } else if (step === 1) {
        // Step 2: Press button -> lock rigid along the exact curve
        targetInsert = 1.0;
        targetRigid = easeInOutCubic(elapsed / 0.62);
        targetLesionOpacity = 1.0;
        st.waveKind = 'lock';
        st.waveProgress = clamp01(elapsed / 0.72);
      } else if (step === 2) {
        // Step 3: Rigid stability -> micro-forceps extend, open jaws, grasp lesion
        targetInsert = 1.0;
        targetRigid = 1.0;
        targetLesionOpacity = 1.0;
        // Looping subtle grasp motion so the forceps visibly open and clamp cleanly
        const cycle = elapsed < 0.7 ? elapsed : 0.7 + ((elapsed - 0.7) % 2.6);
        targetTool = easeOutCubic(clamp01(cycle / 0.55));
        if (cycle < 0.85) {
          targetJaw = easeInOutCubic(clamp01((cycle - 0.15) / 0.55)); // spread open
          targetLesionPinch = 0.0;
        } else if (cycle < 2.2) {
          targetJaw = lerp(1.0, 0.14, easeInOutCubic(clamp01((cycle - 0.85) / 0.42))); // firm clamp
          targetLesionPinch = easeInOutCubic(clamp01((cycle - 0.98) / 0.35));
        } else {
          targetJaw = lerp(0.14, 0.72, easeInOutCubic(clamp01((cycle - 2.2) / 0.75)));
          targetLesionPinch = lerp(1.0, 0.25, clamp01((cycle - 2.2) / 0.5));
        }
      } else if (step === 3) {
        // Step 4: Forceps withdraw, tissue removed, lever reverts shaft to soft in < 1s
        targetInsert = 0.97;
        targetRigid = 1.0 - easeInOutCubic(elapsed / 0.58);
        targetTool = 0.0;
        targetJaw = 0.0;
        targetLesionOpacity = 0.0;
        st.waveKind = 'unlock';
        st.waveProgress = clamp01(elapsed / 0.64);
      } else {
        // Step 5: Smooth retraction in soft state down the nasal passage
        const retractPhase = easeInOutCubic(elapsed / 1.15);
        targetInsert = lerp(0.95, 0.34, retractPhase);
        targetRigid = 0.0;
        targetTool = 0.0;
        targetLesionOpacity = 0.0;
        targetRetract = 1.0;
      }

      // Snappy frame-rate-independent damping
      const kFast = 1 - Math.exp(-dt * 11);
      const kMed = 1 - Math.exp(-dt * 8.5);
      st.insertT = lerp(st.insertT, targetInsert, kMed);
      st.rigidMix = lerp(st.rigidMix, targetRigid, kFast);
      st.toolExtend = lerp(st.toolExtend, targetTool, kFast);
      st.jawOpen = lerp(st.jawOpen, targetJaw, kFast);
      st.lesionOpacity = lerp(st.lesionOpacity, targetLesionOpacity, kMed);
      st.lesionPinch = lerp(st.lesionPinch, targetLesionPinch, kFast);
      st.retractOpacity = lerp(st.retractOpacity, targetRetract, kMed);

      // Subtle soft-state compliance sway (completely freezes to 0 when rigid!)
      const softSwayAmp = step === 0 ? (1 - st.rigidMix) * 2.6 : 0;
      const { d, tip, collar, segBand } = buildScopePath(st.insertT, softSwayAmp, now * 2.5);

      // Main shaft color: Coral (#DC4C3E) <-> Deep Surgical Navy (#182A4F)
      const shaftColor = mixHex(220, 76, 62, 24, 42, 79, st.rigidMix);

      if (rigidBackdropRef.current) {
        rigidBackdropRef.current.style.opacity = st.rigidMix.toFixed(3);
      }
      if (shadowPathRef.current) shadowPathRef.current.setAttribute('d', d);
      if (shaftPathRef.current) {
        shaftPathRef.current.setAttribute('d', d);
        shaftPathRef.current.setAttribute('stroke', shaftColor);
      }
      if (specularPathRef.current) specularPathRef.current.setAttribute('d', d);

      // Luminous stiffening / release wave racing along the shaft during Steps 2 & 4
      if (wavePathRef.current) {
        const showWave = (step === 1 || step === 3) && st.waveProgress > 0.02 && st.waveProgress < 0.98;
        if (showWave) {
          const wStart = Math.max(0, st.waveProgress - 0.24);
          const wEnd = Math.min(st.insertT, st.waveProgress + 0.04);
          const waveGeom = buildScopePath(Math.max(wStart + 0.04, wEnd), 0, 0, wStart);
          wavePathRef.current.setAttribute('d', waveGeom.d);
          wavePathRef.current.setAttribute(
            'stroke',
            st.waveKind === 'lock' ? '#58A2FF' : '#FF8A7A'
          );
          const waveAlpha = Math.sin(st.waveProgress * Math.PI) * 0.92;
          wavePathRef.current.style.opacity = waveAlpha.toFixed(3);
        } else {
          wavePathRef.current.style.opacity = '0';
        }
      }

      // Articulation collar & distal tip cap
      if (tipCollarRef.current) {
        const half = 5.4;
        tipCollarRef.current.setAttribute('x1', (collar.x - collar.nx * half).toFixed(1));
        tipCollarRef.current.setAttribute('y1', (collar.y - collar.ny * half).toFixed(1));
        tipCollarRef.current.setAttribute('x2', (collar.x + collar.nx * half).toFixed(1));
        tipCollarRef.current.setAttribute('y2', (collar.y + collar.ny * half).toFixed(1));
      }
      if (segRingRef.current) {
        const half = 5.4;
        segRingRef.current.setAttribute('x1', (segBand.x - segBand.nx * half).toFixed(1));
        segRingRef.current.setAttribute('y1', (segBand.y - segBand.ny * half).toFixed(1));
        segRingRef.current.setAttribute('x2', (segBand.x + segBand.nx * half).toFixed(1));
        segRingRef.current.setAttribute('y2', (segBand.y + segBand.ny * half).toFixed(1));
      }
      if (tipCapRef.current) {
        tipCapRef.current.setAttribute('cx', tip.x.toFixed(1));
        tipCapRef.current.setAttribute('cy', tip.y.toFixed(1));
      }

      // Subtle rigid stability guide brackets around the locked curve
      if (rigidGuidesRef.current) {
        rigidGuidesRef.current.style.opacity = (st.rigidMix * 0.85).toFixed(3);
      }

      // Target frontal sinus lesion (pulses subtly when present, compresses when grasped!)
      if (lesionGroupRef.current) {
        const pinchTx = -st.lesionPinch * 5.2;
        const pinchScaleX = 1 - st.lesionPinch * 0.1;
        const pinchScaleY = 1 + st.lesionPinch * 0.06;
        lesionGroupRef.current.style.opacity = st.lesionOpacity.toFixed(3);
        lesionGroupRef.current.setAttribute(
          'transform',
          `translate(${(418 + pinchTx).toFixed(1)} 174) scale(${pinchScaleX.toFixed(3)} ${pinchScaleY.toFixed(3)}) translate(-418 -174)`
        );
      }
      if (lesionGlowRef.current) {
        const pulse = 0.36 + 0.14 * Math.sin(now * 2.8);
        lesionGlowRef.current.style.opacity = (st.lesionOpacity * pulse).toFixed(3);
      }

      // Articulated stainless micro-forceps extending from the distal working channel
      if (forcepsGroupRef.current && forcepsUpperRef.current && forcepsLowerRef.current) {
        if (st.toolExtend > 0.02) {
          const angleDeg = (Math.atan2(tip.ty, tip.tx) * 180) / Math.PI;
          const reach = st.toolExtend * 14;
          const fx = tip.x + tip.tx * (3 + reach * 0.35);
          const fy = tip.y + tip.ty * (3 + reach * 0.35);
          const jawDeg = lerp(5, 30, st.jawOpen);
          forcepsGroupRef.current.style.opacity = Math.min(1, st.toolExtend * 1.4).toFixed(3);
          forcepsGroupRef.current.setAttribute(
            'transform',
            `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`
          );
          forcepsUpperRef.current.setAttribute(
            'transform',
            `translate(${(reach * 0.65).toFixed(1)} 0) rotate(${(-jawDeg).toFixed(1)})`
          );
          forcepsLowerRef.current.setAttribute(
            'transform',
            `translate(${(reach * 0.65).toFixed(1)} 0) rotate(${jawDeg.toFixed(1)})`
          );
        } else {
          forcepsGroupRef.current.style.opacity = '0';
        }
      }

      // Smooth downward retraction motion chevrons on Step 5
      if (retractArrowsRef.current) {
        const drift = (now * 22) % 16;
        retractArrowsRef.current.style.opacity = st.retractOpacity.toFixed(3);
        retractArrowsRef.current.setAttribute('transform', `translate(0 ${drift.toFixed(1)})`);
      }

      // Live state indicator sync
      const rigidNow = st.rigidMix >= 0.5;
      if (stateBadgeRef.current && stateLabelRef.current) {
        stateBadgeRef.current.classList.toggle('rigid', rigidNow);
        stateBadgeRef.current.classList.toggle('soft', !rigidNow);
        stateLabelRef.current.textContent = rigidNow ? 'Rigid state' : 'Soft state';
      }

      // Single 60fps story clock: freezes exactly where paused, resumes from that spot, resets to 0 on step change
      if (isAutoPlayingRef.current && isInViewRef.current && !reducedMotion) {
        storyProgressRef.current += dt / AUTO_STEP_SEC;
        if (storyProgressRef.current >= 1) {
          storyProgressRef.current = 0;
          onAutoAdvanceRef.current();
        }
      }
      const activeFill = storyFillRefs.current[step];
      if (activeFill) {
        const displayProgress = reducedMotion ? 1 : clamp01(storyProgressRef.current);
        activeFill.style.transform = `scaleX(${displayProgress.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const start = () => {
      if (!rafId && visible && docVisible) {
        lastTs = performance.now() * 0.001;
        rafId = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    const onVis = () => {
      docVisible = !document.hidden;
      if (docVisible) start();
    };
    document.addEventListener('visibilitychange', onVis);

    start();

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const activeStep = steps[stepIndex] ?? steps[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
    const dx = endX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) >= 40) {
      onStepDelta(dx < 0 ? 1 : -1);
    }
  };

  return (
    <div
      ref={containerRef}
      className="sinus-unified-stage"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top 5-segment Soft/Rigid story progress bar (true pause/resume via rAF clock) */}
      <div className="sinus-story-bar" aria-hidden="true">
        {steps.map((s, idx) => {
          const isDone = idx < stepIndex;
          const isActive = idx === stepIndex;
          const tone = s.state === 'rigid' ? 'is-rigid' : 'is-soft';
          return (
            <div
              key={s.step}
              className={`sinus-story-seg ${tone} ${isDone ? 'is-done' : ''} ${isActive ? 'is-active' : ''}`}
            >
              <span
                ref={(el) => {
                  storyFillRefs.current[idx] = el;
                }}
                className="sinus-story-fill"
              />
            </div>
          );
        })}
      </div>

      <div className="sinus-unified-body">
        {/* Left (Desktop) / Top (Mobile): Unobstructed 60fps Coronal Sinus Animation */}
        <div className="sinus-canvas-pane">
          <div className="sinus-stage-bg is-soft" aria-hidden="true" />
          <div
            ref={rigidBackdropRef}
            className="sinus-stage-bg is-rigid"
            style={{ opacity: 0 }}
            aria-hidden="true"
          />

          {/* Top-left live Soft / Rigid badge + Top-right quiet Play/Pause control */}
          <div className="sinus-canvas-hud">
            <div ref={stateBadgeRef} className="state-badge soft">
              <span className="state-badge-dot" />
              <span ref={stateLabelRef}>Soft state</span>
            </div>

            <button
              type="button"
              className="sinus-play-btn"
              onClick={onToggleAutoPlay}
              aria-label={isAutoPlaying ? 'Pause procedure animation' : 'Play procedure animation'}
            >
              {isAutoPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>{isAutoPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>

          {/* High-Precision Vector Coronal Sinus Cross-Section & Animated ENTscope */}
          <svg
            viewBox="0 16 560 526"
            className="sinus-svg"
            role="img"
            aria-label={`Variable stiffness ENTscope step ${activeStep.step}: ${activeStep.title}`}
          >
            <defs>
              {/* Cranial soft tissue subtle medical shading */}
          <linearGradient id="skullTissue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ECEFF4" />
            <stop offset="100%" stopColor="#E1E7F0" />
          </linearGradient>

          {/* Recessed hollow nasal / frontal sinus airway shading */}
          <linearGradient id="airwayFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9D3DF" />
            <stop offset="48%" stopColor="#D7E0EA" />
            <stop offset="100%" stopColor="#CFD9E4" />
          </linearGradient>

          {/* Orbital cavity anatomical radial shading */}
          <radialGradient id="orbitGrad" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#F5F7FA" />
            <stop offset="56%" stopColor="#DFE6F0" />
            <stop offset="86%" stopColor="#CBD5E2" />
            <stop offset="100%" stopColor="#DCE3EC" />
          </radialGradient>

          {/* Frontal lobe subtle porcelain dome */}
          <linearGradient id="lobeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F7F9FC" />
            <stop offset="100%" stopColor="#E9EEF5" />
          </linearGradient>

          {/* Target sinus lesion clinical teal gradient */}
          <radialGradient id="lesionGrad" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#6AF2E6" />
            <stop offset="55%" stopColor="#1FD1C3" />
            <stop offset="100%" stopColor="#0EA399" />
          </radialGradient>

          {/* Soft recessed depth for sinus cavity */}
          <filter id="cavityDepth" x="-8%" y="-8%" width="116%" height="116%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#141F35" floodOpacity="0.08" />
          </filter>

          {/* Soft glow for stiffening pulse wave */}
          <filter id="waveGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Outer Coronal Head & Cranium Silhouette */}
        <path
          d="M 118 28 C 82 54, 62 124, 58 192 C 50 202, 46 226, 56 248 C 68 272, 76 312, 82 358 C 88 416, 102 478, 122 528 L 438 528 C 458 478, 472 416, 478 358 C 484 312, 492 272, 504 248 C 514 226, 510 202, 502 192 C 498 124, 478 54, 442 28 Z"
          fill="url(#skullTissue)"
          stroke="#D2DBE6"
          strokeWidth="1.5"
        />

        {/* Inner cranial vault & maxillary bone contour */}
        <path
          d="M 134 38 C 102 64, 86 124, 84 190 C 82 222, 96 244, 108 264 C 122 292, 134 328, 148 368 C 166 418, 178 474, 184 522 L 376 522 C 382 474, 394 418, 412 368 C 426 328, 438 292, 452 264 C 464 244, 478 222, 476 190 C 474 124, 458 64, 426 38 Z"
          fill="#F5F7FA"
          stroke="#DCE4EE"
          strokeWidth="1.2"
        />

        {/* 2. Left & Right Frontal Cerebral Lobes */}
        <path
          d="M 152 44 C 122 60, 106 104, 114 146 C 124 152, 152 146, 194 166 C 232 184, 256 196, 272 192 C 276 144, 276 88, 272 44 Z"
          fill="url(#lobeGrad)"
          stroke="#D6DFEA"
          strokeWidth="1.3"
        />
        <path
          d="M 408 44 C 438 60, 454 104, 446 146 C 436 152, 408 146, 366 166 C 328 184, 304 196, 288 192 C 284 144, 284 88, 288 44 Z"
          fill="url(#lobeGrad)"
          stroke="#D6DFEA"
          strokeWidth="1.3"
        />

        {/* 3. Paired Orbital Cavities (Eyes in Coronal Plane) */}
        <g>
          <circle cx="152" cy="284" r="46" fill="url(#orbitGrad)" stroke="#CBD5E2" strokeWidth="1.2" />
          <circle cx="152" cy="284" r="14" fill="#E3EAF2" opacity="0.8" />
          <circle cx="408" cy="284" r="46" fill="url(#orbitGrad)" stroke="#CBD5E2" strokeWidth="1.2" />
          <circle cx="408" cy="284" r="14" fill="#E3EAF2" opacity="0.8" />
        </g>

        {/* 4. Hollow Nasal Cavity + Paired Frontal Sinuses */}
        <g filter="url(#cavityDepth)">
          {/* Left Frontal Sinus + Left Nasal Passage */}
          <path
            d="M 272 204
               C 256 202, 232 184, 190 168
               C 150 152, 118 144, 104 168
               C 94 186, 108 214, 134 218
               C 164 222, 198 206, 224 226
               C 238 238, 240 258, 234 278
               C 226 302, 214 328, 222 362
               C 228 386, 216 408, 222 442
               C 226 468, 242 496, 260 510
               C 268 516, 273 508, 273 494
               L 273 218 Z"
            fill="url(#airwayFill)"
            stroke="#BAC6D4"
            strokeWidth="1.3"
          />

          {/* Right Frontal Sinus (Target Cavity) + Right Nasal Passage */}
          <path
            d="M 288 204
               C 304 202, 328 184, 370 164
               C 406 146, 444 134, 460 164
               C 472 188, 456 220, 424 222
               C 394 224, 362 206, 336 226
               C 322 238, 320 258, 326 278
               C 334 302, 346 328, 338 362
               C 332 386, 344 408, 338 442
               C 334 468, 318 496, 300 510
               C 292 516, 287 508, 287 494
               L 287 218 Z"
            fill="url(#airwayFill)"
            stroke="#BAC6D4"
            strokeWidth="1.3"
          />

          {/* Nasal Vestibule Entrance Floor */}
          <path
            d="M 252 528 C 258 514, 270 508, 280 508 C 290 508, 302 514, 308 528 Z"
            fill="#DCE3EC"
          />
        </g>

        {/* Central Nasal Septum Highlight */}
        <path
          d="M 276 212 L 284 212 L 284 504 C 284 510, 276 510, 276 504 Z"
          fill="#F4F7FA"
          stroke="#CBD5E2"
          strokeWidth="1.1"
        />

        {/* Subtle Anatomical Labels (quiet clinical reference) */}
        <text x="150" y="138" className="sinus-anat-label" textAnchor="middle">
          Frontal sinus
        </text>
        <text x="418" y="128" className="sinus-anat-label is-target" textAnchor="middle">
          Target area
        </text>

        {/* 5. Target Lesion inside Right Frontal Sinus Dome */}
        <g ref={lesionGroupRef}>
          <ellipse
            ref={lesionGlowRef}
            cx="422"
            cy="176"
            rx="42"
            ry="32"
            fill="#22D3C5"
            opacity="0.34"
            style={{ filter: 'blur(12px)' }}
          />
          <path
            d="M 384 182
               C 386 164, 404 152, 424 148
               C 444 144, 458 158, 456 178
               C 454 198, 436 212, 414 210
               C 394 208, 382 198, 384 182 Z"
            fill="url(#lesionGrad)"
            stroke="#0D968C"
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />
          {/* Subtle specular highlight on tissue mass */}
          <ellipse
            cx="416"
            cy="166"
            rx="14"
            ry="7"
            fill="#FFFFFF"
            opacity="0.32"
            transform="rotate(-14 416 166)"
          />
        </g>

        {/* 6. Rigid-State Stability Brackets (visible only when locked rigid) */}
        <g ref={rigidGuidesRef} style={{ opacity: 0 }} stroke="#2850A7" strokeLinecap="round" fill="none">
          <path d="M 300 228 C 304 202, 322 186, 348 179" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" />
          <path d="M 318 242 C 321 218, 336 204, 358 197" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" />
        </g>

        {/* 7. Retraction Motion Arrows (Step 5) */}
        <g
          ref={retractArrowsRef}
          style={{ opacity: 0 }}
          stroke="#141F35"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.72"
        >
          <path d="M 268 418 L 268 478 M 261 470 L 268 479 L 275 470" />
          <path d="M 322 418 L 322 478 M 315 470 L 322 479 L 329 470" />
        </g>

        {/* 8. Articulated Micro-Forceps (Step 3) */}
        <g ref={forcepsGroupRef} style={{ opacity: 0 }}>
          {/* Micro-instrument shaft exiting working channel */}
          <line x1="-2" y1="0" x2="11" y2="0" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="-2" y1="-0.6" x2="10" y2="-0.6" stroke="#E2E8F0" strokeWidth="1" strokeLinecap="round" />
          {/* Upper serrated jaw */}
          <path
            ref={forcepsUpperRef}
            d="M 0 -1 L 14 -4.5 C 17 -5, 19 -3.2, 18.5 -1.4 L 11 0.2 Z"
            fill="#CBD5E1"
            stroke="#334155"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Lower serrated jaw */}
          <path
            ref={forcepsLowerRef}
            d="M 0 1 L 14 4.5 C 17 5, 19 3.2, 18.5 1.4 L 11 -0.2 Z"
            fill="#94A3B8"
            stroke="#334155"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="0" r="1.8" fill="#1E293B" />
        </g>

        {/* 9. Animated Variable Stiffness ENTscope Shaft */}
        <g>
          {/* Grounded shadow inside airway */}
          <path
            ref={shadowPathRef}
            d=""
            fill="none"
            stroke="rgba(20, 31, 53, 0.16)"
            strokeWidth="14"
            strokeLinecap="round"
            transform="translate(2 3)"
          />
          {/* Main variable-stiffness body */}
          <path
            ref={shaftPathRef}
            d=""
            fill="none"
            stroke="#DC4C3E"
            strokeWidth="11.5"
            strokeLinecap="round"
          />
          {/* Cylindrical specular highlight */}
          <path
            ref={specularPathRef}
            d=""
            fill="none"
            stroke="rgba(255, 255, 255, 0.36)"
            strokeWidth="2.6"
            strokeLinecap="round"
            transform="translate(-1.5 -1.2)"
          />
          {/* Stiffening / Release transition wave */}
          <path
            ref={wavePathRef}
            d=""
            fill="none"
            stroke="#58A2FF"
            strokeWidth="13.5"
            strokeLinecap="round"
            filter="url(#waveGlow)"
            style={{ opacity: 0 }}
          />
          {/* Proximal & distal articulation markers */}
          <line ref={segRingRef} x1="0" y1="0" x2="0" y2="0" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="butt" />
          <line ref={tipCollarRef} x1="0" y1="0" x2="0" y2="0" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="butt" />
          {/* Stainless distal camera / working-channel ring */}
          <circle ref={tipCapRef} cx="0" cy="0" r="5.6" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
        </g>
          </svg>

          {/* Desktop-only quiet bottom-left micro-schematic cue */}
          <div className="sinus-desktop-cue">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              {stepIndex === 0 && (
                <>
                  <path d="M 10 29 C 10 18, 14 12, 24 10" stroke="#DC4C3E" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M 20 6 L 26 9.5 L 21.5 15" stroke="#141F35" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
              {stepIndex === 1 && (
                <>
                  <rect x="11" y="7" width="9" height="22" rx="4.5" stroke="#141F35" strokeWidth="1.8" fill="#FFFFFF" />
                  <path d="M 20 14 L 26 17 L 20 20" fill="#2850A7" />
                  <circle cx="26" cy="17" r="4" stroke="#2850A7" strokeWidth="1.4" opacity="0.55" />
                </>
              )}
              {stepIndex === 2 && (
                <>
                  <path d="M 8 24 L 20 15" stroke="#141F35" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M 20 15 L 28 10 M 20 15 L 28 18" stroke="#0EA399" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="29" cy="14" r="2.2" fill="#1FD1C3" />
                </>
              )}
              {stepIndex === 3 && (
                <>
                  <rect x="11" y="7" width="9" height="22" rx="4.5" stroke="#141F35" strokeWidth="1.8" fill="#FFFFFF" />
                  <path d="M 20 15 L 27 11" stroke="#DC4C3E" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M 24 8 L 28.5 10.5 L 26.5 15" stroke="#DC4C3E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
              {stepIndex === 4 && (
                <>
                  <path d="M 18 7 L 18 26" stroke="#DC4C3E" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M 12 22 L 18 28.5 L 24 22" stroke="#141F35" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
            </svg>
            <span className="sinus-cue-text">{STEP_MICRO_LABELS[stepIndex]}</span>
          </div>
        </div>

        {/* Mobile & Tablet Unified Bottom Deck: Named 5-Step Timeline + Full Active Readout */}
        <div className="sinus-deck-pane">
          <div className="sinus-timeline" role="tablist" aria-label="ENTscope procedure steps">
            {steps.map((s, idx) => {
              const isActive = idx === stepIndex;
              const isDone = idx < stepIndex;
              const tone = s.state === 'rigid' ? 'is-rigid' : 'is-soft';
              return (
                <button
                  key={s.step}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`sinus-timeline-node ${tone} ${isActive ? 'active' : ''} ${isDone ? 'is-done' : ''}`}
                  onClick={() => onSelectStep(idx)}
                >
                  <span className="sinus-timeline-circle">{s.step}</span>
                  <span className="sinus-timeline-label">{STEP_SHORT_LABELS[idx]}</span>
                </button>
              );
            })}
          </div>

          <div
            className="sinus-step-readout"
            role="tabpanel"
            aria-live="polite"
            aria-label={`Step ${activeStep.step}: ${activeStep.title}`}
          >
            <div className={`sinus-step-icon-box ${activeStep.state === 'rigid' ? 'is-rigid' : 'is-soft'}`}>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                {stepIndex === 0 && (
                  <>
                    <path d="M 10 29 C 10 18, 14 12, 24 10" stroke="#DC4C3E" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M 20 6 L 26 9.5 L 21.5 15" stroke="#141F35" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
                {stepIndex === 1 && (
                  <>
                    <rect x="11" y="7" width="9" height="22" rx="4.5" stroke="#141F35" strokeWidth="1.8" fill="#FFFFFF" />
                    <path d="M 20 14 L 26 17 L 20 20" fill="#2850A7" />
                    <circle cx="26" cy="17" r="4" stroke="#2850A7" strokeWidth="1.4" opacity="0.55" />
                  </>
                )}
                {stepIndex === 2 && (
                  <>
                    <path d="M 8 24 L 20 15" stroke="#141F35" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M 20 15 L 28 10 M 20 15 L 28 18" stroke="#0EA399" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="29" cy="14" r="2.2" fill="#1FD1C3" />
                  </>
                )}
                {stepIndex === 3 && (
                  <>
                    <rect x="11" y="7" width="9" height="22" rx="4.5" stroke="#141F35" strokeWidth="1.8" fill="#FFFFFF" />
                    <path d="M 20 15 L 27 11" stroke="#DC4C3E" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M 24 8 L 28.5 10.5 L 26.5 15" stroke="#DC4C3E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
                {stepIndex === 4 && (
                  <>
                    <path d="M 18 7 L 18 26" stroke="#DC4C3E" strokeWidth="2.6" strokeLinecap="round" />
                    <path d="M 12 22 L 18 28.5 L 24 22" stroke="#141F35" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </>
                )}
              </svg>
            </div>

            <div className="sinus-step-copy">
              <h3>{activeStep.title}</h3>
              <p>{activeStep.description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
