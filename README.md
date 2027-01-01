# 四线格英语

从零基础到雅思、到流利开口的英语学习网站，写给中文母语的成年人。没有账号，没有广告，学习记录只存在你自己的浏览器里。

**在线使用：https://qixu-hub.github.io/four-lines-english/**

## 在自己电脑上打开

需要 [Node.js](https://nodejs.org/) 20 或更新版本，不用安装其他东西。

```
npm start
```

然后用浏览器打开 http://localhost:5173 。手机和电脑都能用，浏览器菜单里选「安装」或「添加到主屏幕」，就能像应用一样打开。

## 里面有什么

| 部分 | 内容 |
| --- | --- |
| 课程 | 6 个阶段 64 课，从字母到雅思冲刺。每课：对话、关键句、语法、练习、开口 |
| 字母和音标 | 26 个字母（名字怎么拆开念、在单词里发哪些音、听音认字母）、全部音标（每个音都能单独听）、拼读规则、易混音辨别、连读和语调。音标可选英式、美式国际音标或 KK，全站一起换 |
| 单词 | 7344 个词，带录音和例句，绝大多数有图。按遗忘规律安排复习（FSRS 算法） |
| 口语 | 影子跟读、句子块、情景对话、同一话题讲三遍、雅思口语模拟 |
| 听和读 | 16 篇分级短文、听写、粘贴自己的文章来读。任何词点一下就有解释 |
| 雅思 | 听力和阅读各一套 40 题模拟、写作 Task 1 和 Task 2、备考时间估算、总分计算 |

## 放到网上

这是纯静态网站，没有构建步骤。把整个文件夹传到任何静态空间即可（`server.mjs`、`tools`、`tests` 可以不传）。录音功能要求 HTTPS。

声音和图片约 500 MB，文件约 3.1 万个。部分免费空间限制文件数量，比如 Cloudflare Pages 免费版上限是 2 万个，选之前先查一下。

## 修改内容

课文、阅读、模拟题都在 `content/`，格式见 [content/README.md](content/README.md)。改完运行：

```
npm run check   检查答案、题号、字数，以及有没有缺录音
npm test        检查复习算法、判分、计划等逻辑
```

加了新句子就要补录音，缺录音时网站会用浏览器自带的朗读代替。

```
node tools/collect-audio.mjs jobs.json
python tools/synth.py jobs.json <Kokoro 模型文件夹> .
```

单词和字母这样的短录音，合成后开头或结尾可能多出一点杂音，放进网站前要听一遍或剪掉。

单音（`media/p`）用另一个脚本做，比如只重做英式的 ʒ：

```
python tools/phonemes.py <Kokoro 模型文件夹> <临时文件夹> media/p uk ʒ
```

合成需要 Python、ffmpeg 和 [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)，模型文件也在那里下载。有 NVIDIA 显卡会快很多。

## 已知的限制

- 课文、模拟题和范文由 AI 协助编写；词库的释义和例句由原项目用 AI 生成，没有逐条人工校对。发现不对的，以词典为准。
- 所有声音都是合成的，不是真人录音。单音里的 z、ʒ、ð 和英式 v 是把嗓音和气流分开取再叠加的，最需要用耳朵核对。
- 模拟题不是真题，和雅思主办方没有关系。分数换算是参考值。考前请做官方样题。
- 「让浏览器检查我说对了几个词」依赖浏览器厂商的在线识别，中国大陆的 Chrome 通常连不上。不影响录音和对比。
- 学习记录跟着浏览器走。换设备前在「我的」里导出。

## 来源和许可

| 内容 | 来源 | 许可 |
| --- | --- | --- |
| 词库、插图、单词和例句录音 | [Word Atlas contributors](https://github.com/designfuchen/word-atlas)，有改动：重新排序和拆分、补充基础词、隐藏冒犯和罕见词条 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 点词翻译补充释义 | [ECDICT](https://github.com/skywind3000/ECDICT) | MIT |
| 句子和单音录音 | 用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 合成 | Apache 2.0 |
| 复习算法 | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | MIT |
| 界面 | [Preact](https://github.com/preactjs/preact)、[htm](https://github.com/developit/htm) | MIT、Apache 2.0 |
| 字体 | [Andika](https://software.sil.org/andika/)、[霞鹜文楷](https://github.com/lxgw/LxgwWenKai)，均有裁剪 | OFL 1.1 |

许可原文在 `licenses/`。
