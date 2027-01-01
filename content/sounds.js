// 发音：字母、音标、自然拼读、易混音、连读
export const letters = [
  // 字母, 名字音标, 中文提示, 例词
  ['A', '/eɪ/', '「诶」滑向「一」', 'apple'], ['B', '/biː/', '声带振动的「必」', 'book'], ['C', '/siː/', '「西」，舌尖靠近下牙', 'cat'],
  ['D', '/diː/', '声带振动的「弟」', 'dog'], ['E', '/iː/', '长长的「一」，嘴角拉开', 'egg'], ['F', '/ef/', '「诶」，然后咬下唇吹气', 'fish'],
  ['G', '/dʒiː/', '「鸡」，嘴唇噘起来', 'green'], ['H', '/eɪtʃ/', '「诶」加「吃」的气音', 'house'], ['I', '/aɪ/', '「爱」，嘴从大到小', 'ice'],
  ['J', '/dʒeɪ/', '噘嘴的 j 加「诶一」', 'juice'], ['K', '/keɪ/', 'k 送气，加「诶一」', 'key'], ['L', '/el/', '「诶」，结尾舌尖顶上牙龈', 'lemon'],
  ['M', '/em/', '「诶」，结尾闭上嘴', 'milk'], ['N', '/en/', '「诶」，结尾舌尖顶上牙龈', 'name'], ['O', '/əʊ/', '嘴从放松到收圆', 'orange'],
  ['P', '/piː/', '送气的「皮」', 'pen'], ['Q', '/kjuː/', 'k 加 you', 'question'], ['R', '/ɑː/', '长长的「啊」；美式结尾卷舌', 'red'],
  ['S', '/es/', '「诶」加「丝」的气音', 'sun'], ['T', '/tiː/', '送气的「踢」', 'tea'], ['U', '/juː/', '和 you 一样', 'umbrella'],
  ['V', '/viː/', '上牙轻碰下唇，振动', 'very'], ['W', '/ˈdʌb(ə)ljuː/', 'double + you', 'water'], ['X', '/eks/', '「诶」加 ks', 'box'],
  ['Y', '/waɪ/', '「歪」', 'yellow'], ['Z', '/zed/', '英式 zed，美式 zee', 'zero'],
];

// 字母名字由哪几个音拼成（英式符号，空格隔开）。美式不同的写成 [英, 美]
export const letterName = {
  A: 'eɪ', B: 'b iː', C: 's iː', D: 'd iː', E: 'iː', F: 'e f', G: 'dʒ iː', H: 'eɪ tʃ', I: 'aɪ', J: 'dʒ eɪ', K: 'k eɪ', L: 'e l', M: 'e m',
  N: 'e n', O: 'əʊ', P: 'p iː', Q: 'k j uː', R: ['ɑː', 'ɑː r'], S: 'e s', T: 't iː', U: 'j uː', V: 'v iː', W: 'ˈdʌ bəl juː', X: 'e k s', Y: 'w aɪ', Z: ['z e d', 'z iː'],
};
export const chunkTip = { ˈdʌ: '最重，像「哒」，但更短', bəl: '轻轻带过', juː: '和 you 一样' };
// 说中文的人最容易读错的地方
export const letterTrap = {
  A: '别停在「诶」上，结尾要滑到「一」。', B: '「必」不振动，英语的 b 要振动：手放在喉咙上能感觉到。', C: '嘴角一直往两边拉，不要读成 sei。', D: '和 T 的区别：D 喉咙振动，T 只有一口气。',
  E: '就是长长的「一」，别和 A 混。', F: '不是「艾弗」。咬住下唇吹完气就停，后面没有「乌」。', G: '和 J 的区别在后半段：G 结尾是长长的「一」，J 结尾是「诶一」。', H: '不是「爱吃」。开头和 A 一模一样，结尾只有一口气。',
  I: '嘴先张大再收，别读成平平的「爱」。', J: '和 G 的区别在后半段：J 结尾是「诶一」。', K: '不是「开」。结尾是「诶一」。', L: '不是「艾欧」或「艾勒」。结尾舌尖顶住上牙龈，停在那里。',
  M: '不是「艾姆」。结尾闭上嘴，声音从鼻子出来，后面没有「乌」。', N: '不是「恩」。先读「诶」，结尾舌尖顶住上牙龈。', O: '不是「欧」。嘴唇要有一个慢慢收圆的过程。', P: '和 B 的区别：P 送气。手掌放在嘴前，能感觉到一股风。',
  Q: '不是「扣」。是 k 后面紧跟 you。', R: ['英式不卷舌，就是长长的「啊」。', '不是「阿儿」两个字。嘴先张大，再把舌头卷起来，一口气读完。'], S: '不是「艾斯」。结尾只有气，没有「嗯」也没有「一」。', T: '和 D 的区别：T 送气，喉咙不振动。',
  U: '和单词 you 读音一样。', V: '不是「微」。上牙碰着下唇，要有振动。', W: '三个音节，重音在最前面：DOU-ble-you。', X: '不是「艾克斯」。结尾 k 和 s 都只有气，连得很紧。',
  Y: '嘴唇先收圆，再张开。', Z: ['英式读 zed，结尾是 d。听美国人说话会听到 zee。', '美式读 zee，和 C 的区别是喉咙要振动。听英国人说话会听到 zed。'],
};
// 字母在单词里发什么音：[音, 例词, 什么时候这样读, 美式的音（不同才写）]。音留空表示不发音。
// 发这个音的字母默认是词里第一个，不是第一个的用 * 标出来
export const letterSounds = {
  A: [['æ', 'apple cat bag'], ['eɪ', 'cake name baby', '结尾有不发音的 e 时，常这样读'], ['ɑː', 'car park father', '后面常有 r'], ['ɔː', 'ball wall talk', '后面常有 l'], ['ə', 'about ago banan*a*', '不重读的时候']],
  B: [['b', 'book baby job'], ['', 'clim*b*', '词尾的 mb，b 不发音']],
  C: [['k', 'cat cake coffee'], ['s', 'city face rice', '后面是 e、i、y 时']],
  D: [['d', 'day ready bed']],
  E: [['e', 'bed pen egg'], ['iː', 'he she these'], ['', 'cak*e* nam*e* lik*e*', '词尾的 e 多半不发音，它让前面的元音读成字母名字']],
  F: [['f', 'five fish coffee']],
  G: [['ɡ', 'go big green'], ['dʒ', 'giant gym orange', '后面是 e、i、y 时，多半这样读'], ['', 'night light', 'igh 里的 gh 不发音']],
  H: [['h', 'house hat hello'], ['', 'hour', '少数词里不发音']],
  I: [['ɪ', 'sit big fish'], ['aɪ', 'like ice five', '结尾有不发音的 e 时，常这样读'], ['ɜː', 'bird girl', '后面有 r 时']],
  J: [['dʒ', 'job juice jump']],
  K: [['k', 'key milk book'], ['', 'know knife knee', '词首的 kn，k 不发音']],
  L: [['l', 'light leg tall'], ['', 'talk walk', '-alk 里的 l 不发音']],
  M: [['m', 'milk man time']],
  N: [['n', 'nose nine ten'], ['ŋ', 'sing long bank', '后面是 g 或 k 时']],
  O: [['ɒ', 'hot box job'], ['əʊ', 'go home no'], ['ʌ', 'come son love', '一些常用词'], ['ɔː', 'short horse', '后面有 r 时'], ['uː', 'who move', '少数词']],
  P: [['p', 'pen soup paper'], ['f', '*ph*one *ph*oto', 'ph 合起来读 f']],
  Q: [['kw', '*qu*een *qu*ick *qu*estion', '几乎总是和 u 一起出现']],
  R: [['r', 'red river sorry'], [['', 'r'], 'car door', ['跟在元音后面时，英式不发音', '跟在元音后面时也要卷舌']]],
  S: [['s', 'see sun bus'], ['z', 'nose easy rose', '夹在两个元音中间时，多半这样读'], ['ʃ', 'sugar sure', '少数词'], ['ʒ', 'television usually', '少数词']],
  T: [['t', 'tea ten hotel'], ['θ', '*th*ink *th*ree', 'th 合起来，只吹气'], ['ð', '*th*is mo*th*er', 'th 合起来，喉咙振动'], ['ʃ', 'sta*ti*on', '词尾 -tion 里']],
  U: [['ʌ', 'cup bus sun'], ['juː', 'music use unit'], ['uː', 'blue June rule'], ['ʊ', 'put full push', '少数词']],
  V: [['v', 'very five love']],
  W: [['w', 'water window week'], ['', 'write wrong', '词首的 wr，w 不发音']],
  X: [['ks', 'box six taxi'], ['ɡz', 'exam example', '后面紧跟重读的元音时']],
  Y: [['j', 'yes yellow young'], ['aɪ', 'my sky fly', '短词的结尾'], ['i', 'city family sunny', '长词的结尾'], ['ɪ', 'gym system', '夹在辅音中间时']],
  Z: [['z', 'zero size lazy']],
};
// 听音练习里容易混的字母，放在一起当选项
export const letterMixups = ['AEIR', 'BDPTV', 'CSZX', 'GJKA', 'FSXL', 'LMN', 'IYER', 'QUWO', 'BVPE', 'HAJK'];

// 音标, 类别, 嘴型, 例词, 中国学习者常见问题
export const phonemes = [
  ['iː', '长元音', '嘴角向两边拉开，像微笑，拉长', ['see', 'tea', 'green'], '别和短音 ɪ 混：长的是紧的，短的是松的'],
  ['ɪ', '短元音', '嘴放松，介于「一」和「诶」之间', ['sit', 'big', 'fish'], '不要读成「一」，它更松、更短'],
  ['e', '短元音', '嘴半开，短促', ['bed', 'pen', 'red'], '别把嘴张太大，否则变成 æ'],
  ['æ', '短元音', '嘴张大，嘴角往两边拉', ['cat', 'bag', 'map'], '中文没有这个音，下巴要明显往下'],
  ['ɑː', '长元音', '嘴张大，舌头放平，像看牙医时的「啊」', ['car', 'father', 'park'], '英式不卷舌，美式卷舌'],
  ['ɒ', '短元音', '嘴唇收圆，短促', ['hot', 'dog', 'box'], '美式读成 ɑ，嘴不圆'],
  ['ɔː', '长元音', '嘴唇收圆往前，拉长', ['door', 'short', 'water'], '不要读成「奥」，嘴型全程不变'],
  ['ʊ', '短元音', '嘴唇微圆，放松，短', ['book', 'good', 'foot'], '不要像「乌」那样噘紧'],
  ['uː', '长元音', '嘴唇收圆噘起，拉长', ['food', 'school', 'blue'], '比中文「乌」更长'],
  ['ʌ', '短元音', '嘴自然张开，短促的「啊」', ['cup', 'bus', 'sun'], '别读成 a 的长音'],
  ['ɜː', '长元音', '嘴微张，舌头放中间，像拉长的「鹅」', ['bird', 'work', 'girl'], '英式不卷舌，美式卷舌'],
  ['ə', '短元音', '全身放松，轻轻一带，最常见的音', ['about', 'teacher', 'banana'], '只出现在不重读的位置，越懒越对'],
  ['eɪ', '双元音', '从 e 滑向 ɪ', ['day', 'name', 'late'], '要有滑动，别停在「诶」'],
  ['aɪ', '双元音', '从大嘴「啊」滑向 ɪ', ['time', 'like', 'my'], '开头嘴要张够'],
  ['ɔɪ', '双元音', '从圆唇滑向 ɪ', ['boy', 'toilet', 'enjoy'], '两个音连着，别断开'],
  ['əʊ', '双元音', '从放松的 ə 滑到圆唇 ʊ', ['home', 'go', 'phone'], '别读成「欧」，要有收圆的过程'],
  ['aʊ', '双元音', '从大嘴「啊」滑到圆唇', ['house', 'now', 'brown'], '别读成「奥」，嘴要先张开'],
  ['ɪə', '双元音', '从 ɪ 滑到 ə', ['ear', 'here', 'near'], '美式读成 ɪr'],
  ['eə', '双元音', '从 e 滑到 ə', ['chair', 'hair', 'where'], '现代英音常读成长音 ɛː'],
  ['ʊə', '双元音', '从 ʊ 滑到 ə', ['tour', 'during', 'Europe'], 'sure 和 poor 现在多半读成 ɔː，旧词典还写 ʊə'],
  ['p', '清辅音', '双唇闭住，突然送气', ['pen', 'apple', 'stop'], '词尾要轻，别加「额」：stop 不是「斯道普」'],
  ['b', '浊辅音', '双唇闭住，声带振动', ['book', 'baby', 'job'], '比拼音 b 更「振」'],
  ['t', '清辅音', '舌尖顶上牙龈，弹开送气', ['tea', 'hotel', 'cat'], '词尾常常只做口型不爆破'],
  ['d', '浊辅音', '舌尖顶住上牙龈，弹开时声带振动', ['day', 'ready', 'bed'], '词尾别读成 t'],
  ['k', '清辅音', '舌根顶住，送气', ['key', 'school', 'book'], 's 后面的 k 听起来像 g：school'],
  ['ɡ', '浊辅音', '舌根顶住，放开时声带振动', ['go', 'again', 'big'], '词尾要留住声带振动'],
  ['f', '清辅音', '上牙碰下唇吹气', ['fish', 'coffee', 'wife'], ''],
  ['v', '浊辅音', '上牙碰下唇，声带振动', ['very', 'seven', 'love'], '不是 w！嘴唇不要收圆'],
  ['θ', '清辅音', '舌尖轻放上下牙之间吹气', ['think', 'three', 'month'], '不是 s，舌尖要看得见'],
  ['ð', '浊辅音', '舌尖轻放上下牙之间，声带振动', ['this', 'mother', 'brother'], '不是 z 也不是 d'],
  ['s', '清辅音', '舌尖靠近上牙龈，吹气', ['see', 'sister', 'bus'], ''],
  ['z', '浊辅音', '舌尖靠近上牙龈，声带振动，像蜜蜂嗡嗡', ['zero', 'easy', 'nose'], '词尾的 s 常常读 z：is, dogs'],
  ['ʃ', '清辅音', '嘴唇噘起，吹气', ['she', 'shop', 'fish'], '比拼音 sh 更靠前，不卷舌'],
  ['ʒ', '浊辅音', '嘴唇噘起，声带振动，声音不断', ['television', 'usually', 'pleasure'], '不要读成「日」，舌尖不卷'],
  ['tʃ', '清辅音', '舌尖顶住再弹开，噘嘴', ['chair', 'teacher', 'lunch'], ''],
  ['dʒ', '浊辅音', '噘嘴，舌尖顶住上牙龈，弹开时声带振动', ['job', 'orange', 'large'], ''],
  ['h', '清辅音', '像哈气擦眼镜', ['home', 'hello', 'who'], '比拼音 h 更轻，喉咙不摩擦'],
  ['m', '鼻音', '双唇闭住，声音走鼻子', ['mother', 'summer', 'time'], '词尾一定要闭嘴'],
  ['n', '鼻音', '舌尖顶上牙龈，声音走鼻子', ['name', 'dinner', 'ten'], '词尾舌尖要顶到位'],
  ['ŋ', '鼻音', '舌根抬起，声音走鼻子', ['sing', 'long', 'morning'], '结尾不要多出一个 g'],
  ['l', '舌侧音', '舌尖顶住上牙龈', ['light', 'yellow', 'tall'], '词尾的 l 也要抬舌尖，不是「欧」'],
  ['r', '半元音', '舌尖向后卷，不碰任何地方，嘴唇微圆', ['red', 'river', 'sorry'], '不是拼音 r，没有摩擦声'],
  ['w', '半元音', '嘴唇收圆再打开', ['water', 'window', 'week'], '不要用牙咬嘴唇'],
  ['j', '半元音', '像很短的「一」滑向后面的元音', ['yes', 'you', 'yellow'], '音标 j 不是拼音 j'],
];

// 美音里不一样的音（美式国际音标；KK 由它换算）。其余的音两边相同，用上面的表
export const usPhonemes = [
  ['ɑː', '长元音', '嘴张大，舌头放平，嘴唇不收圆', ['hot', 'father', 'box'], '英式 hot 的嘴唇是圆的，美式不圆'],
  ['ɔː', '长元音', '嘴唇收圆往前，拉长', ['ball', 'talk', 'wall'], '很多美国人读得接近 ɑ，两种都会听到'],
  ['ɝː', '长元音', '舌头从头到尾都卷着，像拉长的「儿」', ['bird', 'girl', 'nurse'], '重读时用它；又轻又短的那个写成 ɚ'],
  ['ɚ', '短元音', '和 ɝ 一样卷舌，但是又轻又短', ['sister', 'teacher', 'dinner'], '只出现在不重读的位置，最常见的是词尾 -er'],
  ['ə', '短元音', '全身放松，轻轻一带，最常见的音', ['about', 'banana', 'again'], '只出现在不重读的位置，越懒越对'],
  ['oʊ', '双元音', '嘴唇从半圆慢慢收到全圆', ['home', 'go', 'phone'], '别读成「欧」，要有收圆的过程'],
  ['ɑːr', '元音加 r', '先张大嘴读「啊」，再把舌头卷起来', ['car', 'park', 'farm'], '英式不卷舌'],
  ['ɔːr', '元音加 r', '先收圆嘴唇，再把舌头卷起来', ['door', 'short', 'four'], '英式不卷舌'],
  ['er', '元音加 r', '先半开嘴，再把舌头卷起来', ['chair', 'hair', 'where'], '英式写成 eə'],
  ['ɪr', '元音加 r', '先读放松的 ɪ，再把舌头卷起来', ['ear', 'here', 'near'], '英式写成 ɪə'],
  ['ʊr', '元音加 r', '先读放松的 ʊ，再把舌头卷起来', ['tour', 'sure', 'poor'], '英式写成 ʊə 或 ɔː'],
];
export const usSkip = ['ɒ', 'ɑː', 'ɔː', 'ɜː', 'ə', 'əʊ', 'ɪə', 'eə', 'ʊə'];
// KK 写法和国际音标不一样的地方，按美式国际音标查
export const kkNote = {
  iː: 'KK 没有长音符号。单独一个 i 就是长的、紧的那个音。', uː: 'KK 没有长音符号。单独一个 u 就是长的、紧的那个音。',
  eɪ: 'KK 只写一个 e，但读的时候照样要从「诶」滑到「一」。', oʊ: 'KK 只写一个 o，但读的时候嘴唇照样要慢慢收圆。', e: '国际音标写成 e。在 KK 里，e 是 day 里的音，别认错。',
};
// 三种写法对照，挑的是写法不一样的词
export const compareWords = ['see', 'day', 'bed', 'go', 'food', 'hot', 'bird', 'sister', 'car', 'chair'];

// 字母组合, 音, 例词, 美式的音（只差一个 r 的才写）
export const phonics = [
  ['a_e', 'eɪ', ['cake', 'late', 'name']], ['i_e', 'aɪ', ['bike', 'time', 'nice']], ['o_e', 'əʊ', ['home', 'phone', 'nose']],
  ['ee', 'iː', ['see', 'green', 'sleep']], ['ea', 'iː', ['tea', 'eat', 'read']], ['ai', 'eɪ', ['rain', 'train', 'wait']],
  ['ay', 'eɪ', ['day', 'play', 'say']], ['oa', 'əʊ', ['boat', 'coat', 'road']], ['ow', 'əʊ', ['snow', 'slow', 'yellow']],
  ['ow', 'aʊ', ['now', 'brown', 'town']], ['ou', 'aʊ', ['house', 'mouth', 'cloud']], ['oo', 'uː', ['food', 'school', 'moon']],
  ['oo', 'ʊ', ['book', 'good', 'foot']], ['igh', 'aɪ', ['night', 'light', 'right']], ['ar', 'ɑː', ['car', 'park', 'farm'], 'ɑːr'],
  ['or', 'ɔː', ['short', 'sport', 'morning'], 'ɔːr'], ['er / ir / ur', 'ɜː', ['person', 'girl', 'nurse']], ['-er', 'ə', ['teacher', 'sister', 'dinner'], 'ɚ'],
  ['sh', 'ʃ', ['shop', 'shoe', 'fish']], ['ch', 'tʃ', ['chair', 'cheese', 'lunch']], ['th', 'θ / ð', ['think', 'this', 'mother']],
  ['ph', 'f', ['phone', 'photo', 'elephant']], ['kn-', 'n', ['know', 'knife', 'knee']], ['-tion', 'ʃ(ə)n', ['station', 'nation', 'information']],
];

export const pairs = [
  ['ɪ / iː', '短松 vs 长紧', [['ship', 'sheep'], ['sit', 'seat'], ['live', 'leave']]],
  ['e / æ', '嘴半开 vs 嘴大开', [['bed', 'bad'], ['pen', 'pan'], ['men', 'man']]],
  ['θ / s', '舌尖在牙间 vs 牙后', [['think', 'sink'], ['mouth', 'mouse'], ['thick', 'sick']]],
  ['l / r', '舌尖顶住 vs 悬空', [['light', 'right'], ['long', 'wrong'], ['glass', 'grass']]],
  ['v / w', '咬唇 vs 圆唇', [['vest', 'west'], ['vine', 'wine'], ['vet', 'wet']]],
  ['n / ŋ', '舌尖 vs 舌根', [['thin', 'thing'], ['sun', 'sung'], ['ran', 'rang']]],
  ['ʌ / æ', '自然张 vs 咧开', [['cup', 'cap'], ['hut', 'hat'], ['bug', 'bag']]],
  ['ɒ / əʊ', '短 vs 滑动', [['not', 'note'], ['want', "won't"], ['hop', 'hope']]],
];

export const flow = [
  { t: '连读：辅音 + 元音', p: '前一个词以辅音结尾，后一个词以元音开头，就粘在一起读。', ex: ['Turn it off.|关掉它。|tur-ni-toff', 'an apple|一个苹果|a-napple', 'Pick it up.|捡起来。|pi-ki-tup'] },
  { t: '弱读：小词一带而过', p: 'to, of, and, a, the, can, for 在句子里通常读成很轻的 ə。', ex: ['a cup of tea|一杯茶|a cuppə tea', 'fish and chips|炸鱼薯条|fish ən chips', 'I can do it.|我能行。|I kən do it'] },
  { t: '失去爆破：只做口型', p: 'p, b, t, d, k, g 后面紧跟另一个辅音时，只做口型、停一下，不爆出来。', ex: ['a good day|美好的一天|goo(d) day', 'next week|下周|nex(t) week', 'sit down|坐下|si(t) down'] },
  { t: '同化：两个音变成一个', p: 't + you 变成 chu，d + you 变成 ju。', ex: ['Nice to meet you.|很高兴认识你。|mee-chu', 'Would you help me?|你能帮我吗？|wu-ju', "Don't you like it?|你不喜欢吗？|don-chu"] },
  { t: '美式闪音：t 变得像 d', p: '美式英语里，夹在两个元音中间的 t 读得像很轻的 d。', ex: ['a better idea|更好的主意|be-der', 'a bottle of water|一瓶水|wa-der', 'Get it!|拿到它！|ge-dit'] },
  { t: '句子重音：谁重要谁重', p: '名词、动词、形容词重读；换个词重读，意思就变了。', ex: ['I want the RED one.|我要红的那个。|重读 RED：不要别的颜色', 'I WANT the red one.|我真的想要红的那个。|重读 WANT：强调愿望'] },
  { t: '语调：升还是降', p: '陈述和 wh- 问句用降调，Yes/No 问句用升调。列举时前面升，最后一个降。', ex: ['Where are you from?|你是哪里人？|降调', 'Are you ready?|准备好了吗？|升调', 'I bought eggs, milk and bread.|我买了鸡蛋、牛奶和面包。|升，升，降'] },
];
