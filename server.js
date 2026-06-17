const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function cleanTopic(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

function pick(list, seed) {
  return list[Math.abs(seed) % list.length];
}

function getSeed(text) {
  return text.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function generateTitles(topic, seed) {
  const templates = [
    `普通人做${topic}，最容易忽略的3个赚钱点`,
    `别再盲目做${topic}了，先看懂这套起号逻辑`,
    `我用一个方法，把${topic}内容做得更容易爆`,
    `${topic}新手入门：照着这5步做就够了`,
    `为什么你的${topic}没人看？问题可能出在这里`,
    `想靠${topic}变现？这条视频建议反复看`
  ];

  return [
    pick(templates, seed),
    pick(templates, seed + 2),
    pick(templates, seed + 5)
  ];
}

function generateScript(topic, seed) {
  const angle = pick(
    ["避坑", "增长", "变现", "定位", "成交", "内容策划"],
    seed
  );

  return {
    hook: `如果你正在做${topic}，但播放量和转化一直起不来，先别急着换赛道。真正拉开差距的，往往不是努力，而是你有没有抓住“${angle}”这个关键点。`,
    content: [
      `第一步，先把目标人群说清楚。不要只说“适合所有人”，你要明确告诉观众：这条内容到底帮谁解决什么问题。`,
      `第二步，把痛点讲具体。比如他们现在卡在哪里、损失了什么、为什么一直没有结果。痛点越具体，观众越容易停下来。`,
      `第三步，给出一个马上能执行的方法。短视频不是论文，不需要面面俱到。你只需要给一个清晰动作，让用户看完立刻觉得“我能照着做”。`,
      `第四步，加入你的观点或案例。用一句有态度的话，或者一个真实场景，证明你不是在复述常识，而是真的懂${topic}。`,
      `最后，把内容收回到结果上。告诉观众：只要按这个思路优化，他的内容会更清晰，用户更愿意看完，也更容易产生关注、咨询或购买。`
    ],
    ending: `所以，做${topic}不要只追热点，先把人群、痛点、方法和结果讲透。视频有价值，流量和变现才有机会跟上。`
  };
}

function generateClosings(topic) {
  return [
    `如果你也在做${topic}，评论区打“脚本”，我把这套结构分享给你。`,
    `想看更多${topic}的选题和脚本拆解，记得先关注，下一条继续讲。`,
    `你现在最卡的是选题、拍摄还是变现？留言告诉我，我帮你拆。`
  ];
}

function handleGenerate(req, res) {
  const topic = cleanTopic(req.body.topic);

  if (!topic) {
    return res.status(400).json({
      message: "请输入短视频主题"
    });
  }

  const seed = getSeed(topic);

  res.json({
    topic,
    titles: generateTitles(topic, seed),
    script: generateScript(topic, seed),
    closings: generateClosings(topic)
  });
}

app.post("/generate", handleGenerate);
app.post("/api/generate", handleGenerate);

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

module.exports = app;
