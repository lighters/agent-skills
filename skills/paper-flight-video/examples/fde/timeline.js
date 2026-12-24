export const FPS = 30,
  TOTAL_DURATION = 180,
  TOTAL_FRAMES = FPS * TOTAL_DURATION;
const cuts = [0, 16, 34, 48, 65, 83, 98, 116, 130, 145, 158, 170, 180];
const titles = [
  "删掉九成代码，留下了什么？",
  "跨过部署鸿沟",
  "芯片验证现场",
  "客户出的考题",
  "十叠代码，留下多少？",
  "第二支团队只用一天",
  "当客服接起电话",
  "听懂以后，能做对吗？",
  "六个月的关键评测",
  "一份工作，两种收获",
  "原来是一架纸飞机",
  "去找更难的问题",
];
export const SCENES = titles.map((title, i) => ({ id: i, title, start: cuts[i], end: cuts[i + 1] }));
export const CHAPTERS = SCENES.map(({ title, start, end }) => ({ title, start, end }));
export const buildAudioTimeline = () => ({
  duration: TOTAL_DURATION,
  acts: [34 / 180, 116 / 180],
  transitions: [16, 34, 65, 83, 98, 116, 145, 158, 166.2, 170.3],
  whooshes: [16, 34, 98, 158, 170.3],
  folds: [12.8, 23.7, 72, 75.5, 88.3, 166.4],
  chimes: [
    [4.4, 440],
    [18.7, 369.99],
    [31.2, 369.99],
    [47.9, 329.63],
    [62, 440],
    [80.4, 440],
    [94, 369.99],
    [118.8, 493.88],
    [140, 440],
    [153.4, 369.99],
    [170.8, 369.99],
  ],
});
