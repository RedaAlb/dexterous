import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Monitor } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import {
  FrameOverlayPayload,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from '../scene/types';
import { HeroCanvasCard } from '../components/HeroCanvasCard';
import { DirectorDock } from '../components/DirectorDock';
import { PageBreadcrumb } from '../components/SiteLayout';

const INITIAL_HUD: HudSnapshot = {
  time: 0,
  beat: STORY_BEATS[0],
  badgeState: 'soft',
  badgeProgress: 0,
  captionOpacity: 1,
  toolLabel: null,
  mode: 'cinema',
  callouts: [],
  rigidBounceHint: false,
};

export const StudioPage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const timeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const rangeInputRef = useRef<HTMLInputElement | null>(null);
  const [aspect, setAspect] = useState<'1:1' | '16:9'>('1:1');
  const [exportProgress, setExportProgress] = useState<number | null>(null);

  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: true,
    sandboxRigid: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  });

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  const updateInteractive = useCallback((partial: Partial<InteractiveState>) => {
    setInteractiveState((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleHudUpdate = useCallback((nextHud: HudSnapshot) => {
    setHud(nextHud);
  }, []);

  const handleFrameOverlay = useCallback((overlay: FrameOverlayPayload) => {
    if (timeReadoutRef.current) {
      timeReadoutRef.current.textContent = `${overlay.time.toFixed(1)}s / ${TOTAL_DURATION.toFixed(1)}s`;
    }
    if (rangeInputRef.current && document.activeElement !== rangeInputRef.current) {
      rangeInputRef.current.value = overlay.time.toFixed(2);
    }
  }, []);

  const handleSeek = useCallback((timeSec: number) => {
    engineRef.current?.seekTo(timeSec);
  }, []);

  const handleResetShape = useCallback(() => {
    engineRef.current?.resetSandboxShape();
    setInteractiveState((prev) => ({ ...prev, sandboxTipSteer: 0, sandboxTool: 'none' }));
  }, []);

  const handleExportVideo = useCallback(
    async (targetAspect: '1:1' | '16:9') => {
      const engine = engineRef.current;
      if (!engine || exportProgress !== null) return;
      setExportProgress(0);
      try {
        const result = await engine.exportVideo({
          aspect: targetAspect,
          fps: 30,
          includeCaptions: true,
          onProgress: (pct) => setExportProgress(pct),
        });
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      } catch (err) {
        console.error('Video export failed:', err);
      } finally {
        setExportProgress(null);
      }
    },
    [exportProgress]
  );

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setInteractiveState((prev) =>
          prev.mode === 'cinema'
            ? { ...prev, isPlaying: !prev.isPlaying }
            : { ...prev, sandboxRigid: !prev.sandboxRigid }
        );
      } else if (e.key >= '1' && e.key <= '4') {
        const beat = STORY_BEATS[parseInt(e.key, 10) - 1];
        if (beat) {
          setInteractiveState((prev) => ({ ...prev, mode: 'cinema', isPlaying: true }));
          engineRef.current?.animateToTime(beat.start + 0.14, 0.35);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section className="page-header-band">
      <div className="container">
        <PageBreadcrumb items={[{ label: '3D Studio' }]} />

        <div className="section-head-flex" style={{ marginBottom: 28 }}>
          <div>
            <h1>3D Animation Studio</h1>
            <p className="lead" style={{ fontSize: 15, marginTop: 8 }}>
              Press <kbd className="kbd-chip">Space</kbd> to pause or freeze rigid,{' '}
              <kbd className="kbd-chip">1–4</kbd> to jump steps, or export a 1080p video loop.
            </p>
          </div>

          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${aspect === '1:1' ? 'active' : ''}`}
              onClick={() => setAspect('1:1')}
            >
              <Maximize2 size={13.5} />
              1:1
            </button>
            <button
              type="button"
              className={`segmented-btn ${aspect === '16:9' ? 'active' : ''}`}
              onClick={() => setAspect('16:9')}
            >
              <Monitor size={13.5} />
              16:9
            </button>
          </div>
        </div>

        <div className="studio-stage-inner">
          <div className={`studio-canvas-wrap ${aspect === '16:9' ? 'size-16-9' : 'size-1-1'}`}>
            <HeroCanvasCard
              aspect={aspect}
              variant="card"
              interactiveState={interactiveState}
              hud={hud}
              exportProgress={exportProgress}
              engineRef={engineRef}
              onHudUpdate={handleHudUpdate}
              onFrameOverlay={handleFrameOverlay}
              onInteractiveSync={updateInteractive}
              showProgressBar
            />
          </div>

          <DirectorDock
            interactiveState={interactiveState}
            hud={hud}
            isExporting={exportProgress !== null}
            timeReadoutRef={timeReadoutRef}
            rangeInputRef={rangeInputRef}
            onUpdateState={updateInteractive}
            onSeek={handleSeek}
            onResetShape={handleResetShape}
            onExportVideo={handleExportVideo}
          />
        </div>
      </div>
    </section>
  );
};
