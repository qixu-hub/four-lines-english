// 今天学什么：按可用时间排出一张短清单
/**
 * @param {{minutes:number, due:number, fresh:number, next:{id:string,t:string,min:number,step:number}|null, stage:number, done:object, perDay:number}} s
 * @returns {{key:string,title:string,why:string,min:number,href:string,done:boolean}[]}
 */
export function todayPlan({ minutes, due, fresh, next, stage, done = {}, perDay = 8 }) {
  const out = [];
  const left = () => minutes - out.reduce((s, t) => s + t.min, 0);
  const add = (key, title, why, min, href) => out.push({ key, title, why, min, href, done: !!done[key] });

  if (due > 0 || done.review) {
    const n = Math.min(due, Math.max(8, Math.round(minutes * 2.5)));
    add('review', due > 0 ? `复习 ${n} 个快忘的词` : '复习单词', due > n ? `一共 ${due} 个到期，今天先看最急的` : '趁还没忘，效果最好', Math.max(1, Math.min(Math.round(n / 5) || 1, Math.ceil(minutes * 0.4))), '#/words/review');
  }
  const words = minutes >= 15 && (fresh > 0 || done.new); // 每天给新词留三分钟，否则天天有复习时新词永远排不上
  if (next && (left() >= 4 || !out.length)) {
    const rest = next.step > 0 ? Math.max(3, next.min - next.step * 2) : next.min;
    add('lesson', next.step > 0 ? `继续：${next.t}` : next.t, rest > left() ? '一次学不完没关系，进度会自动保存' : '今天的新课', Math.min(rest, Math.max(4, left() - (words ? 3 : 0))), `#/lesson/${next.id}`);
  }
  if (words) add('new', done.new ? '学新词' : `学 ${Math.min(fresh, perDay)} 个新词`, '来自你学过的课文', 3, '#/words/new');
  if (left() >= 2 || (minutes >= 10 && !out.some((t) => t.key === 'speak'))) add('speak', stage < 1 ? '跟读 3 句' : '跟读 5 句', '张嘴说，比多看十遍管用', stage < 1 ? 2 : 4, '#/speak/shadow');
  if (left() >= 5) add('read', stage >= 4 ? '读一篇短文' : '听读一篇小故事', '遇到不认识的词，点一下就有解释', 5, '#/read');
  if (left() >= 20 && stage >= 3) add('fluency', '同一个话题讲三遍', '时间一次比一次短，专练流利度', 10, '#/speak/fluency');
  if (left() >= 20 && stage >= 4) add('ielts', '做一篇雅思阅读', '限时 20 分钟', 20, '#/ielts/reading');
  return out;
}
/** 下一课：起点之后第一个没学完的；都学完就回头补前面的 */
export const nextLesson = (list, lessons, startStage) => {
  const from = Math.max(0, list.findIndex((l) => l.stage === startStage));
  return list.slice(from).find((l) => !lessons[l.id]?.done) ?? list.find((l) => !lessons[l.id]?.done) ?? null;
};
