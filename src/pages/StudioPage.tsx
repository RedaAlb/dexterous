import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Monitor } from 'lucide-react';
import { DexterousEngine } from '../scene/DexterousEngine';
import { HudSnapshot, InteractiveState, STORY_BEATS } from '../scene/types';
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
};

/**
 * Dedicated 3D ENTscope Video & Interactive Sandbox Studio (/studio).
 * Lets you switch 1:1 Hero vs 16:9 Pitch Deck ratios, scrub all 8 story beats,
 * manipulate the 3D shaft live, and export crisp 1080p loop videos in 1 click.
 */
export const StudioPage: React.FC = () => {
  const engineRef = useRef<DexterousEngine | null>(null);
  const [aspect, setAspect] = useState<'1:1' | '16:9'>('1:1');
  const [exportProgress, setExportProgress] = useState<number | null>(null);

  const [interactiveState, setInteractiveState] = useState<InteractiveState>({
    mode: 'cinema',
    isPlaying: true,
    sandboxRigid: false,
    sandboxXray: false,
    sandboxLed: false,
    sandboxTool: 'none',
    sandboxTipSteer: 0,
    cameraPreset: 'auto',
  });

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [macroDarken, setMacroDarken] = useState(0);

  const updateInteractive = useCallback((partial: Partial<InteractiveState>) => {
    setInteractiveState((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleHudUpdate = useCallback((nextHud: HudSnapshot, nextDarken: number) => {
    setHud(nextHud);
    setMacroDarken(nextDarken);
  }, []);

  const handleSeek = useCallback((timeSec: number) => {
    engineRef.current?.seekTo(timeSec);
  }, []);

  const handleResetShape = useCallback(() => {
    engineRef.current?.resetSandboxShape();
    setInteractiveState((prev) => ({ ...prev, sandboxTipSteer: 0 }));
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setInteractiveState((prev) =>
          prev.mode === 'cinema'
            ? { ...prev, isPlaying: !prev.isPlaying }
            : { ...prev, sandboxRigid: !prev.sandboxRigid }
        );
      } else if (e.key >= '1' && e.key <= '8') {
        const beat = STORY_BEATS[parseInt(e.key, 10) - 1];
        if (beat) {
          setInteractiveState((prev) => ({ ...prev, mode: 'cinema', isPlaying: true }));
          engineRef.current?.seekTo(beat.start + 0.15);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section className="subpage-hero" style={{ paddingBottom: 64 }}>
      <div className="container">
        <PageBreadcrumb items={[{ label: '3D Animation Studio' }]} />

        <div className="section-header-row" style={{ marginBottom: 24 }}>
          <div>
            <span className="eyebrow-pill">INTERACTIVE 3D & VIDEO EXPORTER</span>
            <h1 style={{ fontSize: 'clamp(2rem, 3.2vw, 2.8rem)', marginBottom: 6 }}>
              ENTscope 3D Demo & Video Studio
            </h1>
            <p style={{ color: 'var(--ink-muted)', fontSize: 15 }}>
              Scrub all 8 clinical beats, test the interactive stiffness lock (
              <kbd className="kbd-chip">Space</kbd> key), or render a crisp 1080p MP4/WebM cut for
              hero cards and investor decks.
            </p>
          </div>

          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${aspect === '1:1' ? 'active' : ''}`}
              onClick={() => setAspect('1:1')}
            >
              <Maximize2 size={13.5} />
              1:1 Hero Square
            </button>
            <button
              type="button"
              className={`segmented-btn ${aspect === '16:9' ? 'active' : ''}`}
              onClick={() => setAspect('16:9')}
            >
              <Monitor size={13.5} />
              16:9 Pitch Deck
            </button>
          </div>
        </div>

        <div className="studio-stage-inner">
          <div className={`studio-canvas-wrap ${aspect === '16:9' ? 'size-16-9' : 'size-1-1'}`}>
            <HeroCanvasCard
              aspect={aspect}
              interactiveState={interactiveState}
              hud={hud}
              macroDarken={macroDarken}
              exportProgress={exportProgress}
              engineRef={engineRef}
              onHudUpdate={handleHudUpdate}
            />
          </div>

          <DirectorDock
            interactiveState={interactiveState}
            hud={hud}
            isExporting={exportProgress !== null}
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
