import React from 'react';
import {
  Camera,
  Download,
  Eye,
  Film,
  Flame,
  Gamepad2,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Sun,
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
  onUpdateState: (partial: Partial<InteractiveState>) => void;
  onSeek: (timeSec: number) => void;
  onResetShape: () => void;
  onExportVideo: (aspect: '1:1' | '16:9') => void;
}

export const DirectorDock: React.FC<DirectorDockProps> = ({
  interactiveState,
  hud,
  isExporting,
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
      sandboxLed: nextTool !== 'none' ? true : interactiveState.sandboxLed,
      cameraPreset: nextTool !== 'none' ? 'tip' : interactiveState.cameraPreset,
    });
  };

  const setPreset = (preset: CameraPreset) => {
    onUpdateState({ cameraPreset: preset });
  };

  return (
    <div className="director-dock">
      {/* Row 1: Cinema vs Sandbox Mode + Export Buttons */}
      <div className="dock-header">
        <div className="segmented-control">
          <button
            className={`segmented-btn ${isCinema ? 'active' : ''}`}
            onClick={() => onUpdateState({ mode: 'cinema', isPlaying: true })}
          >
            <Film size={14} />
            Cinema Loop (26s)
          </button>
          <button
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
              className="icon-btn"
              onClick={() => onUpdateState({ isPlaying: !interactiveState.isPlaying })}
            >
              {interactiveState.isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {interactiveState.isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
          <button
            className="icon-btn primary"
            disabled={isExporting}
            onClick={() => onExportVideo('1:1')}
            title="Record full 26s seamless loop at 1080×1080 square for homepage hero"
          >
            <Download size={14} />
            Export 1:1 Hero Video
          </button>
          <button
            className="icon-btn"
            disabled={isExporting}
            onClick={() => onExportVideo('16:9')}
            title="Record full 26s seamless loop at 1920×1080 widescreen for pitch deck"
          >
            <Download size={14} />
            16:9 Pitch Cut
          </button>
        </div>
      </div>

      {/* Row 2: Mode-specific controls */}
      {isCinema ? (
        <>
          <div className="scrubber-row">
            <span className="time-readout">
              {hud.time.toFixed(1)}s / {TOTAL_DURATION.toFixed(0)}s
            </span>
            <input
              type="range"
              className="range-slider"
              min={0}
              max={TOTAL_DURATION - 0.05}
              step={0.05}
              value={hud.time}
              onChange={(e) => {
                onUpdateState({ isPlaying: false });
                onSeek(parseFloat(e.target.value));
              }}
            />
          </div>

          <div className="beats-grid">
            {STORY_BEATS.map((b) => {
              const active = hud.beat.id === b.id;
              return (
                <button
                  key={b.id}
                  className={`beat-pill ${active ? 'active' : ''}`}
                  onClick={() => {
                    onSeek(b.start + 0.15);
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
          {/* Primary Hardware Actuators */}
          <div className="sandbox-group">
            <button
              className={`icon-btn ${
                interactiveState.sandboxRigid ? 'active-blue' : 'active-coral'
              }`}
              onClick={() =>
                onUpdateState({ sandboxRigid: !interactiveState.sandboxRigid })
              }
            >
              {interactiveState.sandboxRigid ? <Lock size={14} /> : <Unlock size={14} />}
              {interactiveState.sandboxRigid
                ? 'Locked (Release Trigger)'
                : 'Pull Trigger (Lock Shape)'}
            </button>

            <label className="steer-control">
              <span>Tip Steer</span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={interactiveState.sandboxTipSteer}
                onChange={(e) =>
                  onUpdateState({ sandboxTipSteer: parseFloat(e.target.value) })
                }
              />
            </label>

            <button className="icon-btn" onClick={onResetShape} title="Relax shaft to default pose">
              <RotateCcw size={13} />
              Reset
            </button>
          </div>

          {/* Internal Systems & Surgical Tools */}
          <div className="sandbox-group">
            <span className="sandbox-label">Tools</span>
            <button
              className={`icon-btn ${interactiveState.sandboxXray ? 'active-emerald' : ''}`}
              onClick={() =>
                onUpdateState({ sandboxXray: !interactiveState.sandboxXray })
              }
            >
              <Eye size={14} />
              X-Ray Lumen
            </button>
            <button
              className={`icon-btn ${interactiveState.sandboxLed ? 'active-blue' : ''}`}
              onClick={() =>
                onUpdateState({
                  sandboxLed: !interactiveState.sandboxLed,
                  cameraPreset: !interactiveState.sandboxLed ? 'tip' : interactiveState.cameraPreset,
                })
              }
            >
              <Sun size={14} />
              LEDs
            </button>
            <button
              className={`icon-btn ${interactiveState.sandboxTool === 'grasper' ? 'active-emerald' : ''}`}
              onClick={() => toggleTool('grasper')}
            >
              <Scissors size={14} />
              Grasper
            </button>
            <button
              className={`icon-btn ${interactiveState.sandboxTool === 'laser' ? 'active-coral' : ''}`}
              onClick={() => toggleTool('laser')}
            >
              <Flame size={14} />
              Laser
            </button>
          </div>

          {/* Camera Angles */}
          <div className="sandbox-group">
            <span className="sandbox-label">
              <Camera size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
              View
            </span>
            {(['hero', 'trigger', 'tip', 'side'] as CameraPreset[]).map((p) => (
              <button
                key={p}
                className={`icon-btn ${interactiveState.cameraPreset === p ? 'primary' : ''}`}
                onClick={() => setPreset(p)}
                style={{ padding: '6px 10px', textTransform: 'capitalize' }}
              >
                {p === 'tip' ? 'Macro Tip' : p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
