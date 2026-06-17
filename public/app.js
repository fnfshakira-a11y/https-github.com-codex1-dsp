const topicInput = document.querySelector("#topic");
const generateBtn = document.querySelector("#generateBtn");
const errorText = document.querySelector("#errorText");
const result = document.querySelector("#result");
const titlesBox = document.querySelector("#titles");
const hookBox = document.querySelector("#hook");
const contentBox = document.querySelector("#content");
const endingBox = document.querySelector("#ending");
const closingsBox = document.querySelector("#closings");
const loading = document.querySelector("#loading");
const copyBtn = document.querySelector("#copyBtn");
const topWechatBtn = document.querySelector("#topWechatBtn");
const copyWechatBtn = document.querySelector("#copyWechatBtn");
const copyAndWechatBtn = document.querySelector("#copyAndWechatBtn");
const wechatIdBox = document.querySelector("#wechatId");
const toast = document.querySelector("#toast");

const WECHAT_ID = "Dangeroussssss0";

let latestData = null;
let toastTimer = null;

wechatIdBox.textContent = WECHAT_ID;

function getApiEndpoint() {
  if (window.location.protocol === "file:") {
    return "http://localhost:3000/generate";
  }

  return "/generate";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2600);
}

function createList(items) {
  const fragment = document.createDocumentFragment();

  items.forEach((item, index) => {
    const row = document.createElement("div");
    const number = document.createElement("strong");
    const text = document.createElement("span");

    row.className = "list-item";
    number.textContent = index + 1;
    text.textContent = item;

    row.append(number, text);
    fragment.append(row);
  });

  return fragment;
}

function render(data) {
  latestData = data;
  titlesBox.replaceChildren(createList(data.titles));
  hookBox.textContent = data.script.hook;
  contentBox.replaceChildren();

  data.script.content.forEach((line) => {
    const paragraph = document.createElement("p");
    paragraph.className = "content-line";
    paragraph.textContent = line;
    contentBox.append(paragraph);
  });

  endingBox.textContent = data.script.ending;
  closingsBox.replaceChildren(createList(data.closings));
  result.classList.remove("hidden");
}

function formatAllContent(data, includeWechat) {
  const lines = [
    `短视频主题：${data.topic}`,
    "",
    "🔥爆款标题",
    ...data.titles.map((title, index) => `${index + 1}. ${title}`),
    "",
    "⚡钩子",
    data.script.hook,
    "",
    "🎬完整脚本",
    ...data.script.content.map((line, index) => `${index + 1}. ${line}`),
    "",
    "结尾转化：",
    data.script.ending,
    "",
    "🎯结尾话术",
    ...data.closings.map((closing, index) => `${index + 1}. ${closing}`)
  ];

  if (includeWechat) {
    lines.push(
      "",
      "想要高转化带货脚本 / 爆款脚本优化 / 定制脚本？",
      `添加微信获取进阶服务：${WECHAT_ID}`
    );
  }

  return lines.join("\n");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
}

async function copyAllContent() {
  if (!latestData) {
    showToast("请先生成脚本，再复制结果");
    return;
  }

  await copyText(formatAllContent(latestData, false));
  copyBtn.textContent = "已复制";
  showToast("脚本已复制。高级脚本优化服务仅在微信提供");

  setTimeout(() => {
    copyBtn.textContent = "一键复制全部内容";
  }, 1400);
}

async function copyWechat() {
  await copyText(WECHAT_ID);
  showToast(`微信号已复制：${WECHAT_ID}`);
}

async function copyResultAndWechat() {
  if (!latestData) {
    await copyWechat();
    return;
  }

  await copyText(formatAllContent(latestData, true));
  showToast("结果和微信号已复制，可直接发送给我做进阶优化");
}

async function generate() {
  const topic = topicInput.value.trim();
  errorText.textContent = "";

  if (!topic) {
    errorText.textContent = "先输入一个短视频主题。";
    topicInput.focus();
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "生成中...";
  loading.classList.remove("hidden");

  try {
    const response = await fetch(getApiEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ topic })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "生成失败，请稍后重试。");
    }

    render(data);
    showToast("脚本已生成。想要更高转化版本，可以复制微信号获取进阶服务");
  } catch (error) {
    errorText.textContent = "生成失败，请确认已运行 node server.js。";
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "立即生成脚本";
    loading.classList.add("hidden");
  }
}

generateBtn.addEventListener("click", generate);
copyBtn.addEventListener("click", copyAllContent);
topWechatBtn.addEventListener("click", copyWechat);
copyWechatBtn.addEventListener("click", copyWechat);
copyAndWechatBtn.addEventListener("click", copyResultAndWechat);

topicInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    generate();
  }
});
