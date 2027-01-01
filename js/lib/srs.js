// 间隔复习：把 ts-fsrs 的卡片压缩成小对象存起来
import { fsrs, createEmptyCard, Rating, State } from '../vendor/ts-fsrs.js';

const engine = fsrs({ request_retention: 0.9, maximum_interval: 365, enable_fuzz: true });
export { Rating };

const pack = (c) => ({ d: c.due.getTime(), s: +c.stability.toFixed(4), f: +c.difficulty.toFixed(4), r: c.reps, l: c.lapses, t: c.state, p: c.learning_steps ?? 0, v: c.last_review?.getTime() ?? 0, i: c.scheduled_days });
const unpack = (o, now) => o
  ? { due: new Date(o.d), stability: o.s, difficulty: o.f, reps: o.r, lapses: o.l, state: o.t, learning_steps: o.p, elapsed_days: 0, scheduled_days: o.i ?? 0, last_review: o.v ? new Date(o.v) : undefined }
  : createEmptyCard(new Date(now));

export const newCard = (now = Date.now()) => pack(createEmptyCard(new Date(now)));
export const grade = (card, rating, now = Date.now()) => pack(engine.next(unpack(card, now), new Date(now), rating).card);

/** 到期的词：先复习已经学过的，越久没见的越靠前；没学过的（r=0）不算复习 */
export const dueIds = (cards, now = Date.now()) => Object.keys(cards).filter((id) => cards[id].r > 0 && cards[id].d <= now).sort((a, b) => cards[a].d - cards[b].d);
/** 已加入但还没学过的词，按加入顺序 */
export const freshIds = (cards) => Object.keys(cards).filter((id) => cards[id].r === 0);
/** 稳定度超过 21 天，算「记牢了」 */
export const isSolid = (c) => c.t === State.Review && c.s >= 21;

/** 这次用哪种方式考：越熟越难 */
export const quizMode = (c) => (!c || c.r === 0 ? 'intro' : c.t !== State.Review ? 'choose' : c.s < 7 ? (c.r % 2 ? 'listen' : 'choose') : c.r % 2 ? 'spell' : 'recall');
