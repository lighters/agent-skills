export const FPS = 30,
  TOTAL_DURATION = 28,
  TOTAL_FRAMES = FPS * TOTAL_DURATION;
export const SCENES = [
  "一群智能体怎样一起探路",
  "划定范围",
  "并行试路",
  "研究者接力",
  "扩大视野",
  "平台上的智能体",
].map((title, id) => ({
  id,
  title,
  start: [0, 4, 8, 13.5, 18, 21][id],
  end: [4, 8, 13.5, 18, 21, 28][id],
}));
export const CHAPTERS = [
  { title: "山脊上的探索", start: 0, end: 21 },
  { title: "平台上的智能体", start: 21, end: 28 },
];
export const buildAudioTimeline = () => ({
  duration: 28,
  acts: [8 / 28, 21 / 28],
  transitions: [21],
  whooshes: [],
  folds: [7.9, 21.6],
  chimes: [],
});
