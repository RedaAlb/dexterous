import React from 'react';
import {
  Camera,
  Download,
  Film,
  Gamepad2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Unlock,
} from 'lucide-react';
import {
  ActiveTool,
  CameraPreset,
  HudSnapshot,
  InteractiveState,
  STORY_BEATS,
  TOTAL_DURATION,
} from '../scene/types';

interface DirectorDockProps {
  interactiveState: InteractiveState;
  hud: HudSnapshot;
  isExporting: boolean;
  timeReadoutRef?: React.MutableRefObject<HTMLSpanElement | null>;
  rangeInputRef?: React.MutableRefObject<HTMLInputElement | null>;
  onUpdateState: (partial: Partial<InteractiveState>) => void;
  onSeek: (timeSec: number) => void;
  onResetShape: () => void;
  onExportVideo: (aspect: '1:1' | '16:9') => void;
}

const PRESET_LABELS: Record<Exclude<CameraPreset, 'auto'>, string> = {
  full: 'Full View',
  controls: 'Knob & Trigger',
  tip: 'Tip & Treatment',
};

export const DirectorDock: React.FC<DirectorDockProps> = ({
  interactiveState,
  hud,
  isExporting,
  timeReadoutRef,
  rangeInputRef,
  onUpdateState,
  onSeek,
  onResetShape,
  onExportVideo,
}) => {
  const isCinema = interactiveState.mode === 'cinema';

  const toggleTool = (tool: ActiveTool) => {
    const nextTool = interactiveState.sandboxTool === tool ? 'none' : tool;
    onUpdateState({
      sandboxTool: nextTool,
      cameraPreset: nextTool !== 'none' ? 'tip' : interactiveState.cameraPreset,
    });
  };

  const setPreset = (preset: CameraPreset) => {
    onUpdateState({ cameraPreset: preset });
  };

  return (
    <div className="director-dock">
      <div className="dock-header">
        <div className="segmented-control">
          <button
            type="button"
            className={`segmented-btn ${isCinema ? 'active' : ''}`}
            onClick={() => onUpdateState({ mode: 'cinema', isPlaying: true })}
          >
            <Film size={14} />
            4-Step Loop ({TOTAL_DURATION}s)
          </button>
          <button
            type="button"
            className={`segmented-btn ${!isCinema ? 'active' : ''}`}
            onClick={() => onUpdateState({ mode: 'sandbox' })}
          >
            <Gamepad2 size={14} />
            Interactive 3D Sandbox
          </button>
        </div>

        <div className="dock-actions">
          {isCinema && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onUpdateState({ isPlaying: !interactiveState.isPlaying })}
            >
              {interactiveState.isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {interactiveState.isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
          <button
            type="button"
            className="icon-btn primary"
            disabled={isExporting}
            onClick={() => onExportVideo('1:1')}
            title={`Record full ${TOTAL_DURATION}s seamless loop at 1080×1080 square`}
          >
            <Download size={14} />
            Export 1:1 Hero Video
          </button>
          <button
            type="button"
            className="icon-btn"
            disabled={isExporting}
            onClick={() => onExportVideo('16:9')}
            title={`Record full ${TOTAL_DURATION}s seamless loop at 1920×1080 widescreen`}
          >
            <Download size={14} />
            16:9 Pitch Cut
          </button>
        </div>
      </div>

      {isCinema ? (
        <>
          <div className="scrubber-row">
            <span ref={timeReadoutRef} className="time-readout">
              {hud.time.toFixed(1)}s / {TOTAL_DURATION.toFixed(1)}s
            </span>
            <input
              ref={rangeInputRef}
              type="range"
              className="range-slider"
              min={0}
              max={TOTAL_DURATION - 0.05}
              step={0.05}
              defaultValue={hud.time}
              onChange={(e) => {
                onUpdateState({ isPlaying: false });
                onSeek(parseFloat(e.target.value));
              }}
            />
          </div>

          <div className="beats-grid beats-grid-4">
            {STORY_BEATS.map((b) => {
              const active = hud.beat.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`beat-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                    onSeek(b.start + 0.14);
                    onUpdateState({ isPlaying: true });
                  }}
                >
                  <span className="beat-num">0{b.index + 1}</span>
                  <span>{b.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="sandbox-row">
          <div className="sandbox-group">
            <button
              type="button"
              className={`icon-btn ${
                interactiveState.sandboxRigid ? 'active-blue' : 'active-coral'
              }`}
              onClick={() =>
                onUpdateState({ sandboxRigid: !interactiveState.sandboxRigid })
              }
            >
              {interactiveState.sandboxRigid ? <Lock size={14} /> : <Unlock size={14} />}
              {interactiveState.sandboxRigid
                ? 'Frozen Rigid (Release Trigger)'
                : 'Pull Trigger (Freeze Rigid)'}
            </button>

            <label
              className="steer-control"
              style={{ opacity: interactiveState.sandboxRigid ? 0.5 : 1 }}
            >
              <span>Tip Knob</span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                disabled={interactiveState.sandboxRigid}
                value={interactiveState.sandboxTipSteer}
                onChange={(e) =>
                  onUpdateState({ sandboxTipSteer: parseFloat(e.target.value) })
                }
              />
            </label>

            <button
              type="button"
              className={`icon-btn ${interactiveState.sandboxTool === 'grasper' ? 'active-emerald' : ''}`}
              onClick={() => toggleTool('grasper')}
            >
              <Scissors size={14} />
              Treatment Tool
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onResetShape}
              title="Relax shaft to default pose"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>

          <div className="sandbox-group">
            <span className="sandbox-label">
              <Camera size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
              View
            </span>
            {(['full', 'controls', 'tip'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`icon-btn ${interactiveState.cameraPreset === p ? 'primary' : ''}`}
                onClick={() => setPreset(p)}
                style={{ padding: '6px 10px' }}
              >
                {PRESET_LABELS[p]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
