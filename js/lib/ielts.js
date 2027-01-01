// 雅思算分。原始分对照表每次考试略有浮动，这里用的是公开的常见参考值。
const L = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]];
const R = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]];
export const band = (raw, skill) => (skill === 'listening' ? L : R).find(([n]) => raw >= n)?.[1] ?? (raw > 0 ? 2 : 0);
/** 总分：四项平均，逢 .25 进到 .5，逢 .75 进到整分 */
export const overall = (scores) => Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 2 + 1e-9) / 2;

/** 剑桥英语公布的累计引导学习小时数（取区间），A1 为通行估计 */
export const HOURS = { s0: [0, 15], s1: [90, 100], s2: [180, 200], s3: [350, 400], s4: [500, 600], s5: [700, 800] };
/** 目标分大致需要的累计小时 */
export const hoursFor = (target) => (target >= 7 ? [700, 800] : target >= 6.5 ? [600, 700] : target >= 5.5 ? [500, 600] : target >= 4 ? [350, 400] : [180, 200]);
export const START_HOURS = { s0: 0, s1: 10, s2: 95, s3: 190, s4: 375, s5: 550 };
export function estimate({ target, stage, minutes }) {
  const have = START_HOURS[stage] ?? 0;
  const [lo, hi] = hoursFor(target).map((h) => Math.max(0, h - have));
  const perMonth = (minutes / 60) * 30;
  return { hours: [lo, hi], months: [Math.ceil(lo / perMonth), Math.ceil(hi / perMonth)] };
}
