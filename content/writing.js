// 写作：从造句到雅思作文（题目与范文均为原创）
export const starters = [
  { lv: 'A1', t: '用三句话介绍自己', hint: "I'm … I'm from … I like …", min: 15, model: "I'm Wang Fang. I'm from Xi'an, and I'm a nurse. I like cooking, but I don't like washing the dishes." },
  { lv: 'A1', t: '写你的一天', hint: 'get up, have breakfast, go to work, go to bed', min: 30, model: "I get up at seven. I have eggs and tea for breakfast. Then I take the bus to work. I have lunch with my friends at twelve. In the evening, I cook dinner and watch TV. I go to bed at eleven." },
  { lv: 'A2', t: '给朋友发消息，约周末见面', hint: '提议时间地点，问对方方不方便', min: 40, model: "Hi Lily! How are you? I haven't seen you for ages. Are you free on Saturday? There's a new café near the river, and I've heard the cakes are really good. Shall we meet there at three? If Saturday isn't good for you, Sunday is fine too. Let me know!" },
  { lv: 'A2', t: '写一件上周发生的事', hint: '先说背景，再说发生了什么，最后说感受', min: 50, model: "Last Wednesday I was waiting for the lift when I saw a wallet on the floor. There was a lot of money in it, but there was also a photo of a little girl. I gave it to the man at the front desk. In the evening, my neighbour knocked on my door with a big bag of oranges. It was her wallet! I was so happy that I had found it." },
  { lv: 'B1', t: '写一封投诉邮件：网购的东西坏了', hint: '说明订单、问题、你的要求，语气礼貌', min: 80, model: "Dear Sir or Madam,\n\nI am writing about a desk lamp I ordered from your website on 3 May. It arrived yesterday, but unfortunately the glass was broken and the lamp does not switch on.\n\nI have attached two photos of the damage. The box was also in poor condition, so I believe it happened during delivery.\n\nI would prefer a replacement, but if the lamp is no longer available, please send me a full refund. Could you also tell me whether I need to return the broken one?\n\nI look forward to hearing from you.\n\nKind regards,\nLin Yue" },
  { lv: 'B1', t: '住在大城市的好处和坏处', hint: '一段好处，一段坏处，最后说你的选择', min: 100, model: "Living in a big city has clear advantages. There are more jobs, and you can find almost anything you need within a few streets. If you are ill, a good hospital is never far away. There is also always something to do at the weekend, from concerts to free museums.\n\nOn the other hand, cities are expensive and noisy. Many people spend more than an hour travelling to work, and they often do not know their neighbours, although they live next door.\n\nPersonally, I prefer the city, because my work is here. However, I can imagine moving somewhere quieter when I am older." },
];

// 图表数据由页面直接画成 SVG
export const task1 = [
  {
    id: 't1-bar', kind: 'bar', t: '柱状图：通勤方式',
    q: 'The chart below shows how people in one city travelled to work in 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    unit: '%', labels: ['Car', 'Bus', 'Train', 'Bicycle', 'On foot'], series: [{ name: '2005', v: [52, 24, 11, 4, 9] }, { name: '2025', v: [38, 17, 24, 13, 8] }],
    model: "The bar chart compares the methods of transport used by workers in one city to reach their workplace in 2005 and 2025.\n\nOverall, driving was the most common choice in both years, although it became less dominant. The most noticeable change was the growing popularity of trains and bicycles, while fewer people relied on buses.\n\nIn 2005, just over half of workers (52%) travelled by car, which was more than double the figure for buses, at 24%. By 2025 both had fallen considerably, to 38% and 17% respectively. As a result, buses dropped from second to third place.\n\nBy contrast, the proportion of people taking the train more than doubled, rising from 11% to 24%. Cycling started from a much lower point but grew even faster in relative terms, from only 4% to 13%. Walking was the one category that remained almost unchanged, falling by a single percentage point to 8%, which made it the least popular option in 2025.",
    notes: ['第一段改写题目，shows → compares，how people travelled → methods of transport used。', '第二段 Overall 只写特征，不写数字。', '第三段把下降的两类放一起，第四段把上升的放一起，最后交代几乎不变的。', 'respectively、by contrast、more than doubled 都是高频好用的比较表达。'],
  },
  {
    id: 't1-line', kind: 'line', t: '折线图：三国用水量',
    q: 'The graph below shows average daily household water use per person in three countries between 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    unit: 'litres', labels: ['1990', '1995', '2000', '2005', '2010', '2015', '2020'], series: [{ name: 'Country A', v: [210, 222, 235, 230, 205, 180, 160] }, { name: 'Country B', v: [120, 128, 139, 150, 158, 162, 165] }, { name: 'Country C', v: [90, 92, 91, 95, 94, 96, 97] }],
    model: "The line graph illustrates how much water the average person used at home each day in three countries over a thirty-year period from 1990.\n\nOverall, usage in Country A fell significantly after reaching a peak in 2000, whereas it climbed steadily in Country B. Consequently, the two countries finished the period at almost the same level. Country C used the least water throughout.\n\nIn 1990, people in Country A used 210 litres a day, far more than those in the other two countries. The figure rose to a high of 235 litres in 2000 but then declined at an increasing rate, and by 2020 it stood at just 160 litres.\n\nCountry B followed the opposite pattern. Starting at 120 litres, its consumption grew in every five-year period, although the increase slowed after 2010. At 165 litres in 2020, it had narrowly overtaken Country A. In Country C, meanwhile, there was little change, with daily use remaining between 90 and 97 litres.",
    notes: ['Overall 段抓住「A 降、B 升、最后相遇，C 始终最低」，这就是全图的故事。', '起点、峰值、终点三个数就能讲清一条线。', '注意时态：过去的数据全部用过去式；had overtaken 表示「到 2020 年时已经」。'],
  },
  {
    id: 't1-table', kind: 'table', t: '表格：博物馆参观人数',
    q: 'The table below gives information about visitors to four museums in one year. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    head: ['Museum', 'Visitors (thousands)', 'From abroad (%)', 'Under 18 (%)', 'Ticket (£)'], rows: [['Science', '840', '22', '46', 'Free'], ['Art', '615', '51', '12', '14'], ['Transport', '290', '18', '39', '9'], ['History', '455', '37', '24', 'Free']],
    model: "The table compares four museums in terms of their annual visitor numbers, the share of visitors who came from abroad or were under eighteen, and the price of admission.\n\nOverall, the Science Museum was by far the most visited, while the Transport Museum attracted the fewest people. It is also noticeable that museums with many young visitors tended to receive fewer foreign ones.\n\nThe Science Museum welcomed 840,000 people, almost three times as many as the Transport Museum, with 290,000. Both were popular with younger visitors, who made up 46% and 39% of the total respectively. However, only around a fifth of their visitors came from other countries.\n\nThe Art Museum presented a very different picture. Although it was the most expensive, at £14, it was the second most popular, with 615,000 visitors, just over half of whom were from abroad. Only 12% were under eighteen. The History Museum, which like the Science Museum was free, fell between these extremes, with 455,000 visitors, 37% of them foreign.",
    notes: ['表格题最容易写成流水账。先找规律：年轻人多的馆，外国人就少。', '按「相似的放一起」分组：科学馆 + 交通馆，艺术馆单独，历史馆居中。', 'just over half of whom 是很加分的定语从句。'],
  },
  {
    id: 't1-process', kind: 'process', t: '流程图：再生纸',
    q: 'The diagram below shows how waste paper is recycled. Summarise the information by selecting and reporting the main features. Write at least 150 words.',
    steps: ['Waste paper collected', 'Sorted by hand', 'Mixed with water', 'Ink removed', 'Pressed into sheets', 'Dried with hot rollers', 'Wound onto rolls'],
    model: "The diagram illustrates the process by which used paper is turned into new paper.\n\nOverall, there are seven stages, beginning with the collection of waste paper and ending with finished rolls that are ready for use. The process can be divided into two main phases: preparing the material and forming the new sheets.\n\nTo begin with, waste paper is collected and taken to a recycling plant, where it is sorted by hand so that unsuitable items can be taken out. It is then mixed with water until it breaks down into a soft, wet material. Once this has been done, the ink is removed, leaving clean pulp.\n\nIn the second phase, the pulp is pressed into thin sheets, which forces out most of the water. These sheets then pass over hot rollers, where they are dried completely. Finally, the dry paper is wound onto large rolls. At this point it can be used to make new products, and when these are eventually thrown away, the whole cycle can begin again.",
    notes: ['流程图用一般现在时被动：is collected, is sorted, is removed。', 'Overall 写「几步、从哪到哪、分几阶段」。', '连接词按顺序换着用：To begin with, then, once, finally。'],
  },
];

export const task2 = [
  {
    id: 't2-remote', kind: '同意与否', q: 'Some people believe that working from home is better for both employees and companies than working in an office. To what extent do you agree or disagree?', plan: ['立场：对部分工作更好，但不适合所有人', '段一：对员工和公司的好处（通勤、专注、租金）', '段二：新人学习和团队信任受损', '结论：混合模式最合理'],
    model: "Since computers and fast internet connections became common, many people have been able to do their jobs without leaving home. While I accept that this arrangement has real advantages, I believe that it suits experienced workers far better than new ones, and that a mixture of the two is best for most companies.\n\nThe strongest argument for working from home is the time it saves. An employee who no longer spends two hours a day on a crowded train can use that time to sleep, exercise or look after children, and is likely to begin work with more energy. Companies benefit as well. With fewer people in the building each day, they can rent smaller offices, and they are able to hire talented staff who live in other cities.\n\nHowever, this view overlooks how people learn. Much of what a new employee needs to know is never written down; it is picked up by watching how a colleague handles a difficult customer or by asking a quick question across the desk. At home, every question requires a message or a call, so many go unasked. Trust is also harder to build through a screen. Teams that rarely meet may complete their tasks, but they are less likely to help each other when something goes wrong.\n\nIn conclusion, I partly agree with the statement. Working from home offers clear gains in time and money, but for people at the start of their careers the office remains the better classroom. Spending two or three days a week in each place would allow both sides to enjoy most of the benefits.",
    notes: ['开头两句：改写题目 + 明确立场，一句废话没有。', '第一主体段一个论点（省时间）先展开到具体的人，再写公司。', '第二主体段用 However, this view overlooks… 转向，并解释「为什么」。', '结论没有新观点，只是把立场说得更具体。'],
  },
  {
    id: 't2-zoo', kind: '双方讨论', q: 'Some people think that zoos are cruel and should be closed. Others believe they play an important role in protecting animals. Discuss both these views and give your own opinion.', plan: ['段一：反对动物园（空间、行为）', '段二：支持动物园（繁殖、教育、科研）', '我的看法：关掉差的，严格管理好的'],
    model: "Few public attractions divide opinion as sharply as zoos. Some people regard them as prisons for innocent animals, whereas others see them as a last defence against extinction. In my view, both sides are partly right, and the answer lies in closing bad zoos rather than all of them.\n\nThose who oppose zoos point out that no cage can replace a natural home. Animals such as elephants walk long distances in the wild, and when they are kept in small spaces they often repeat the same movement for hours, which is widely considered a sign of stress. Critics also question what visitors actually learn, since many spend less than a minute looking at each animal before moving on to the gift shop.\n\nSupporters, on the other hand, argue that modern zoos do far more than entertain. Several species that had disappeared in the wild, including the Arabian oryx, survive today because they were bred in captivity and later released. Zoos also give scientists the chance to study diseases and behaviour closely, and this knowledge helps to protect animals that are still free. For a child in a large city, moreover, meeting a real animal may be the beginning of a lifelong concern for nature.\n\nI find the second argument more convincing, but only when certain conditions are met. A zoo that provides enough space, takes part in breeding programmes and limits itself to species that can live well there deserves support. One that exists purely for profit does not, and governments should have the power to close it.\n\nIn conclusion, although the criticism of zoos is often justified, abolishing them completely would remove an important tool for conservation. Strict standards would serve animals better than a ban.",
    notes: ['双方观点题最容易漏「自己的看法」，这里开头、第四段、结尾都出现了。', 'Those who oppose… / Supporters, on the other hand… 清楚标出是谁的观点。', '用一个真实、确定的例子（阿拉伯大羚羊），好过编造的研究。'],
  },
  { id: 't2-ads', kind: '同意与否', q: 'Advertising aimed at children should be banned. To what extent do you agree or disagree?', plan: ['想想：多大的孩子？所有广告还是某些？', '孩子能不能分辨广告和节目', '家长的责任', '禁止是否现实'] },
  { id: 't2-tourism', kind: '利弊', q: 'In many places, the number of tourists is growing rapidly. Do the advantages of this development outweigh the disadvantages?', plan: ['先决定哪边更大', '收入和就业', '房租上涨、环境、拥挤', '怎样管理能改变结论'] },
  { id: 't2-screen', kind: '问题与对策', q: 'Many children today spend several hours a day looking at screens. What problems does this cause, and what can be done to solve them?', plan: ['段一：两个问题，各自展开（睡眠、社交）', '段二：对应的两个办法（家庭规则、学校和社区）', '问题和办法要一一对应'] },
  { id: 't2-history', kind: '双方讨论', q: 'Some people think that schools should focus on subjects that are useful for finding a job. Others believe that subjects such as history and art are equally important. Discuss both views and give your own opinion.', plan: ['有用的科目：就业、家庭压力', '历史和艺术：判断力、理解他人', '未来的工作会变，哪种能力更耐用'] },
  { id: 't2-old', kind: '双问题', q: 'In some countries, more and more people are choosing to live alone. Why is this happening? Is it a positive or negative development?', plan: ['第一问：原因（收入、晚婚、老龄化）', '第二问：明确选一边', '别只答原因忘了判断'] },
  { id: 't2-tax', kind: '同意与否', q: 'The best way to reduce traffic in cities is to make public transport free. To what extent do you agree or disagree?', plan: ['注意 the best way：有没有更好的', '免费能否让开车的人改乘', '质量和班次也许更重要', '钱从哪里来'] },
];

// 写完后可一键复制，粘贴到任意 AI 助手里批改
export const aiPrompt = (task, q, text) => `你是一位经验丰富的雅思写作老师。请按雅思官方四项评分标准（${task === 1 ? 'Task Achievement' : 'Task Response'}、Coherence and Cohesion、Lexical Resource、Grammatical Range and Accuracy）批改下面这篇 Writing Task ${task}。

请用中文回答，并按这个顺序：
1. 四项各自的估分（到 0.5）和总分，每项用一句话说明理由，并引用原文为证。不要虚高。
2. 最影响分数的 3 个问题，按重要程度排序。
3. 逐句列出语法和用词错误：原句 → 改正 → 为什么。
4. 挑一段改写到高 1 分的水平，保留我的观点。
5. 下一篇作文只需要练好的一件事。

题目：
${q}

我的作文：
${text}`;
