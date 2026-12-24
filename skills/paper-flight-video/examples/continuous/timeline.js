export const FPS = 30, TOTAL_DURATION = 24, TOTAL_FRAMES = FPS * TOTAL_DURATION;
export const SCENES = ["散开的纸条", "挑一根，压一根", "下一行换位", "交织成面"].map((title, id) => ({
  id, title, start: [0, 5, 11, 17][id], end: [5, 11, 17, 24][id],
}));
export const CHAPTERS = SCENES.map(({ start, end, title }) => ({ start, end, title }));
export const buildAudioTimeline = () => ({
  duration: TOTAL_DURATION, acts: [5 / 24, 17 / 24],
  transitions: [], whooshes: [], folds: [3.9, 11.6], chimes: [],
});
