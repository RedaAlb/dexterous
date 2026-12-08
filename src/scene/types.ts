export type StiffnessMode = 'soft' | 'locking' | 'rigid' | 'unlocking';

export type ActiveTool = 'none' | 'grasper' | 'laser';

export type CameraPreset = 'auto' | 'hero' | 'trigger' | 'tip' | 'side';

export interface StoryBeat {
  id: string;
  index: number;
  start: number;
  end: number;
  shortLabel: string;
  headline: string;
  subline: string;
  badgeState: 'soft' | 'rigid';
}

export const TOTAL_DURATION = 26.0;

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 'flexible',
    index: 0,
    start: 0.0,
    end: 4.4,
    shortLabel: 'Flexible Body',
    headline: 'Flexible body in soft state',
    subline: 'Compliant shaft adapts effortlessly to anatomy',
    badgeState: 'soft',
  },
  {
    id: 'steering',
    index: 1,
    start: 4.4,
    end: 7.4,
    shortLabel: 'Controllable Tip',
    headline: 'Controllable tip',
    subline: 'Active articulation navigates tight curved paths',
    badgeState: 'soft',
  },
  {
    id: 'trigger',
    index: 2,
    start: 7.4,
    end: 10.6,
    shortLabel: 'Stiffness Lock',
    headline: 'Pulling the trigger locks stiffness',
    subline: 'Instant transition from soft to rigid state',
    badgeState: 'rigid',
  },
  {
    id: 'locked',
    index: 3,
    start: 10.6,
    end: 13.4,
    shortLabel: 'Locked Shape',
    headline: 'The shape is locked',
    subline: 'High stability and applied force at the tip',
    badgeState: 'rigid',
  },
  {
    id: 'channel',
    index: 4,
    start: 13.4,
    end: 16.8,
    shortLabel: 'Working Channel',
    headline: 'Equipped with a working channel',
    subline: 'Dedicated internal lumen glides through locked curves',
    badgeState: 'rigid',
  },
  {
    id: 'optics',
    index: 5,
    start: 16.8,
    end: 19.8,
    shortLabel: 'Camera & LEDs',
    headline: 'Integrated camera & illumination',
    subline: 'Distal micro-optics with dual high-CRI LEDs',
    badgeState: 'rigid',
  },
  {
    id: 'tools',
    index: 6,
    start: 19.8,
    end: 23.8,
    shortLabel: 'Surgical Tools',
    headline: 'Compatible with standard surgical tools',
    subline: 'Precision micro-graspers and surgical laser fibers',
    badgeState: 'rigid',
  },
  {
    id: 'release',
    index: 7,
    start: 23.8,
    end: 26.0,
    shortLabel: 'Instant Release',
    headline: 'Instant return to soft state',
    subline: 'Release trigger for safe, atraumatic repositioning',
    badgeState: 'soft',
  },
];

export interface InteractiveState {
  mode: 'cinema' | 'sandbox';
  isPlaying: boolean;
  // Sandbox overrides
  sandboxRigid: boolean;
  sandboxXray: boolean;
  sandboxLed: boolean;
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
