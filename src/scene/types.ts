export type StiffnessMode = 'soft' | 'locking' | 'rigid' | 'unlocking';

export type ActiveTool = 'none' | 'grasper';

export type CameraPreset = 'auto' | 'full' | 'controls' | 'tip';

export interface StoryBeat {
  id: 'shape' | 'tip' | 'freeze' | 'treat';
  index: number;
  start: number;
  end: number;
  shortLabel: string;
  headline: string;
  subline: string;
  badgeState: 'soft' | 'rigid';
}

export const TOTAL_DURATION = 16.0;

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 'shape',
    index: 0,
    start: 0.0,
    end: 3.8,
    shortLabel: 'Shape',
    headline: 'Flexible body changes shape',
    subline: 'Soft shaft bends smoothly to reach any curve',
    badgeState: 'soft',
  },
  {
    id: 'tip',
    index: 1,
    start: 3.8,
    end: 7.4,
    shortLabel: 'Tip Knob',
    headline: 'Knob bends the tip',
    subline: 'Turn the control knob to aim the distal tip',
    badgeState: 'soft',
  },
  {
    id: 'freeze',
    index: 2,
    start: 7.4,
    end: 10.8,
    shortLabel: 'Freeze',
    headline: 'Trigger freezes it rigid',
    subline: 'Squeeze to lock the entire shape solid',
    badgeState: 'rigid',
  },
  {
    id: 'treat',
    index: 3,
    start: 10.8,
    end: 16.0,
    shortLabel: 'Treat',
    headline: 'Perform steady treatment',
    subline: 'Locked rigid tip delivers precise surgical control',
    badgeState: 'rigid',
  },
];

export interface CalloutTag {
  id: string;
  label: string;
  x: number; // normalized 0..1 across canvas width
  y: number; // normalized 0..1 across canvas height
  tone: 'soft' | 'rigid' | 'knob' | 'treat';
  opacity: number;
}

export interface InteractiveState {
  mode: 'cinema' | 'sandbox';
  isPlaying: boolean;
  sandboxRigid: boolean;
  sandboxTool: ActiveTool;
  sandboxTipSteer: number; // -1..1
  cameraPreset: CameraPreset;
}

export interface HudSnapshot {
  time: number;
  beat: StoryBeat;
  badgeState: 'soft' | 'rigid';
  badgeProgress: number; // 0 = soft, 1 = rigid
  captionOpacity: number;
  toolLabel: string | null;
  mode: 'cinema' | 'sandbox';
  callouts: CalloutTag[];
  rigidBounceHint: boolean;
}

export function getBeatAtTime(t: number): StoryBeat {
  const wrapped = ((t % TOTAL_DURATION) + TOTAL_DURATION) % TOTAL_DURATION;
  for (let i = STORY_BEATS.length - 1; i >= 0; i--) {
    if (wrapped >= STORY_BEATS[i].start) {
      return STORY_BEATS[i];
    }
  }
  return STORY_BEATS[0];
}
