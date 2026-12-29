export const FPS = 30,
  TOTAL_DURATION = 32,
  TOTAL_FRAMES = TOTAL_DURATION * FPS;
const stops = [0, 4, 10, 15, 20, 27, TOTAL_DURATION];
export const SCENES = ["两盏灯", "雪路", "港口", "暗处", "救援", "回看冬港"].map((title, id) => ({
  id,
  title,
  start: stops[id],
  end: stops[id + 1],
}));
export const CHAPTERS = SCENES.map(({ start, end, title }) => ({ start, end, title }));
export const buildAudioTimeline = () => ({
  duration: TOTAL_DURATION,
  acts: [10 / 32, 23 / 32],
  transitions: [],
  whooshes: [],
  folds: [],
  chimes: [],
});
