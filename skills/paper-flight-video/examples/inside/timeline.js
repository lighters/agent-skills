export const FPS = 30,
  TOTAL_DURATION = 30,
  TOTAL_FRAMES = FPS * TOTAL_DURATION;
const stops = [0, 6, 11, 16, 24, TOTAL_DURATION];
export const SCENES = ["三根指针", "功能可用", "团队学会", "接入流程", "回看三根针"].map((title, id) => ({
  id,
  title,
  start: stops[id],
  end: stops[id + 1],
}));
export const CHAPTERS = SCENES.map(({ start, end, title }) => ({ start, end, title }));
export const buildAudioTimeline = () => ({
  duration: TOTAL_DURATION,
  acts: [6 / 30, 24 / 30],
  transitions: [],
  whooshes: [],
  folds: [],
  chimes: [],
});
