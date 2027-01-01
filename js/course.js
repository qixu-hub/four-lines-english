// 课程目录。课文内容按阶段懒加载
export const STAGES = [
  { id: 's0', t: '开口第一步', lv: '零基础', can: '认识字母和读音，能打招呼、点咖啡、报电话号码', ids: 8 },
  { id: 's1', t: '生存英语', lv: 'A1', can: '能介绍自己、点餐、购物、问路，讲简单的日常', ids: 12 },
  { id: 's2', t: '日常英语', lv: 'A2', can: '能旅行、看医生、约时间，讲一件过去发生的事', ids: 12 },
  { id: 's3', t: '独立表达', lv: 'B1，雅思约 4–5 分', can: '能说清看法和理由，应付工作面试和会议', ids: 12 },
  { id: 's4', t: '雅思地基', lv: 'B2，雅思约 5.5–6.5 分', can: '能读长句、换说法、写出有论证的段落，连续讲两分钟', ids: 10 },
  { id: 's5', t: '雅思冲刺', lv: 'B2 到 C1，目标 6.5–7 分以上', can: '熟悉每种题型的做法，能在限时内稳定发挥', ids: 10 },
];
export const stageNo = (id) => Number(id[1]);
const load = [() => import('../content/stage0.js'), () => import('../content/stage1.js'), () => import('../content/stage2.js'), () => import('../content/stage3.js'), () => import('../content/stage4.js'), () => import('../content/stage5.js')];
const cache = {};
export const stageLessons = (n) => (!load[n] ? Promise.resolve([]) : cache[n] ??= load[n]().then((m) => m.default.map((l) => ({ ...l, stage: `s${n}` }))).catch((e) => { delete cache[n]; throw e; }));
export const allLessons = async () => (await Promise.all(STAGES.map((_, n) => stageLessons(n)))).flat();
export const lessonById = async (id) => (await stageLessons(stageNo(id)))?.find((l) => l.id === id);
