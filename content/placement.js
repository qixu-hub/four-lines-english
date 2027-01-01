// 水平测试：从易到难，连续答错会提前结束。[级别, 题干, 选项, 答案, 是否听力]
export const placement = [
  ['A1', 'She ___ a teacher.', ['am', 'is', 'are'], 1],
  ['A1', '「我有两只猫」', ['I have two cats.', 'I has two cat.', 'I am two cats.'], 0],
  ['A1', 'What time do you ___ up?', ['get', 'gets', 'getting'], 0],
  ['A1', "I'd like a cup of tea, please.", ['我想要一杯茶。', '我喜欢喝茶。', '我有一杯茶。'], 0, true],
  ['A2', 'I ___ to Beijing last summer.', ['go', 'went', 'have gone'], 1],
  ['A2', 'This bag is ___ than that one.', ['cheap', 'more cheap', 'cheaper'], 2],
  ['A2', 'You ___ see a doctor if it still hurts.', ['should', 'should to', 'are should'], 0],
  ['A2', "I'd love to, but I'm working late.", ['对方接受了邀请', '对方婉拒了邀请', '对方在找工作'], 1, true],
  ['B1', "I've lived here ___ 2018.", ['for', 'since', 'from'], 1],
  ['B1', 'If it rains, we ___ at home.', ['will stay', 'would stay', 'stayed'], 0],
  ['B1', 'The bridge ___ in 1890.', ['built', 'was built', 'has built'], 1],
  ['B1', 'It was so noisy that I could hardly hear you.', ['我听得很清楚', '我几乎听不见', '我不想听'], 1, true],
  ['B2', 'If I had known, I ___ you.', ['would call', 'would have called', 'had called'], 1],
  ['B2', 'Hardly ___ arrived when the meeting began.', ['I had', 'had I', 'I have'], 1],
  ['B2', 'The policy, ___ was introduced in 2010, has been widely criticised.', ['that', 'which', 'what'], 1],
  ['B2', "I was going to take the earlier flight, but it was fully booked, so I ended up flying at noon.", ['说话人坐了早班机', '说话人中午才飞', '说话人没有去'], 1, true],
  ['C1', 'The findings should be treated with caution, ___ the small size of the sample.', ['given', 'despite', 'whereas'], 0],
  ['C1', 'The proposal was rejected on the ___ that it was too costly.', ['grounds', 'reason', 'basis of'], 0],
];

// 最后一个达到 75% 正确率的级别 → 建议起点
export const startStage = { none: 's0', A1: 's2', A2: 's3', B1: 's4', B2: 's5', C1: 's5' };
