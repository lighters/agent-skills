export const FPS = 30,
  TOTAL_DURATION = 16,
  TOTAL_FRAMES = FPS * TOTAL_DURATION;
export const SCENES = [
  { id: 0, start: 0, end: 5, title: "河上还没有桥" },
  { id: 1, start: 5, end: 11, title: "两岸合龙" },
  { id: 2, start: 11, end: 16, title: "飞向对岸" },
];
export const CHAPTERS = SCENES.map(({ start, end, title }) => ({ start, end, title }));
export const buildAudioTimeline = () => ({
  duration: TOTAL_DURATION,
  acts: [5 / 16, 11 / 16],
  transitions: [11],
  whooshes: [11],
  folds: [3, 7.5],
  chimes: [
    [4.9, 369.99],
    [12, 440],
  ],
});
