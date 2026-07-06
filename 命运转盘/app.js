"use strict";

const $ = (selector) => document.querySelector(selector);

const state = {
  data: null,
  rotation: 0,
  spinning: false,
  selectedCuisine: null,
  selectedEvent: null,
  verdict: "",
  caseNo: "",
  crowdPercent: 0,
  appealTask: "",
  appealing: false
};

const els = {
  panel: $(".oracle-panel"),
  wheel: $("#wheelCanvas"),
  startBtn: $("#startBtn"),
  dailyStatus: $("#dailyStatus"),
  statsStrip: $("#statsStrip"),
  mascot: $("#mascot"),
  mascotFace: $("#mascotFace"),
  mascotLine: $("#mascotLine"),
  eventCard: $("#eventCard"),
  cardFront: $(".card-front"),
  cardType: $("#cardType"),
  cardTitle: $("#cardTitle"),
  cardText: $("#cardText"),
  phaseText: $("#phaseText"),
  resultSection: $("#resultSection"),
  resultCard: $("#resultCard"),
  resultIcon: $("#resultIcon"),
  resultCuisine: $("#resultCuisine"),
  resultEvent: $("#resultEvent"),
  resultVerdict: $("#resultVerdict"),
  caseNo: $("#caseNo"),
  crowdStat: $("#crowdStat"),
  saveBtn: $("#saveBtn"),
  shareBtn: $("#shareBtn"),
  appealBtn: $("#appealBtn"),
  againBtn: $("#againBtn"),
  appealDialog: $("#appealDialog"),
  appealPrompt: $("#appealPrompt"),
  appealInput: $("#appealInput"),
  appealSubmit: $("#appealSubmit"),
  toast: $("#toast"),
  shareCanvas: $("#shareCanvas"),
  confettiCanvas: $("#confettiCanvas")
};

const storageKey = "dinner-oracle-daily-result";
const historyKey = "dinner-oracle-history";
const appealKey = "dinner-oracle-appeal";
const todayKey = () => new Date().toLocaleDateString("zh-CN", { timeZone: "Asia/Shanghai" });

function weightedPick(items) {
  const total = items.reduce((sum, item) => sum + (item.weight || 1), 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.weight || 1;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

function drawWheel() {
  const ctx = els.wheel.getContext("2d");
  const { width, height } = els.wheel;
  const cx = width / 2;
  const cy = height / 2;
  const radius = width / 2 - 16;
  const cuisines = state.data.cuisines;
  const slice = (Math.PI * 2) / cuisines.length;
  const colors = ["#8f2f35", "#2f5c56", "#b08235", "#293f5c", "#65402e", "#3d6652", "#9b4a31", "#4e385f", "#7a5a26", "#6f263d"];

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI / 2);

  cuisines.forEach((item, index) => {
    const start = index * slice;
    const end = start + slice;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 232, 184, 0.4)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(start + slice / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fff4dd";
    ctx.font = "40px Microsoft YaHei, sans-serif";
    ctx.fillText(item.icon || "🍽️", radius - 42, -16);
    ctx.font = "700 25px Microsoft YaHei, sans-serif";
    wrapWheelText(ctx, item.name, radius - 42, 24);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 216, 121, 0.8)";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();
}

function wrapWheelText(ctx, text, x, y) {
  const parts = text.length > 5 ? text.split(/[\/，]/) : [text];
  parts.forEach((part, index) => {
    ctx.fillText(part, x, parts.length === 1 ? y : y + index * 28);
  });
}

function getDailyResult() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    return saved && saved.date === todayKey() ? saved : null;
  } catch {
    return null;
  }
}

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(historyKey) || "[]");
  } catch {
    return [];
  }
}

function saveHistory(result) {
  const history = getHistory().filter((item) => item.date !== result.date);
  history.push(result);
  localStorage.setItem(historyKey, JSON.stringify(history.slice(-60)));
}

function hasAppealedToday() {
  return localStorage.getItem(appealKey) === todayKey();
}

function markAppealedToday() {
  localStorage.setItem(appealKey, todayKey());
}

function saveDailyResult(result) {
  const payload = { date: todayKey(), ...result };
  localStorage.setItem(storageKey, JSON.stringify(payload));
  saveHistory(payload);
}

function computeStreak(history) {
  const dates = new Set(history.map((item) => item.date));
  let streak = 0;
  const cursor = new Date();
  while (dates.has(cursor.toLocaleDateString("zh-CN", { timeZone: "Asia/Shanghai" }))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function updateStats() {
  const history = getHistory();
  if (!history.length) {
    els.statsStrip.textContent = "本地档案为空：今天会成为第一份饭运判决。";
    return;
  }

  const streak = computeStreak(history);
  const cuisineCounts = history.reduce((acc, item) => {
    const name = item.cuisine?.name || item.cuisine;
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const topCuisine = Object.entries(cuisineCounts).sort((a, b) => b[1] - a[1])[0];
  const spicyHits = history.filter((item) => item.event?.title === "辣度结界").length;
  els.statsStrip.textContent = `你已连续打卡${streak || 1}天；本月最常抽到：${topCuisine[0]}（${topCuisine[1]}次）；辣度结界命中${spicyHits}次。`;
}

function updateMascot(mode) {
  const config = state.data?.mascot?.[mode] || state.data?.mascot?.idle;
  if (!config) return;
  els.mascotFace.textContent = config.face;
  els.mascotLine.textContent = config.line;
  els.mascot.classList.toggle("is-nervous", mode === "nervous");
}

function updateDailyStatus() {
  const saved = getDailyResult();
  updateStats();
  if (saved) {
    els.dailyStatus.textContent = "今日饭运已盖章。可以保存或分享结果，明天再来重判。";
    els.startBtn.disabled = true;
    els.startBtn.textContent = "今日已用完";
    els.againBtn.disabled = true;
    els.againBtn.textContent = "今日已用完";
    els.appealBtn.disabled = hasAppealedToday();
    restoreResult(saved);
    updateMascot(hasAppealedToday() ? "off" : "happy");
  } else {
    els.dailyStatus.textContent = "今日尚未抽签。命运正在等你按下按钮。";
    els.startBtn.disabled = false;
    els.startBtn.textContent = "开始今日饭运";
    els.againBtn.disabled = true;
    els.appealBtn.disabled = true;
    updateMascot("idle");
  }
}

function restoreResult(saved) {
  state.selectedCuisine = saved.cuisine;
  state.selectedEvent = saved.event;
  state.verdict = saved.verdict;
  state.caseNo = saved.caseNo || createCaseNo();
  state.crowdPercent = saved.crowdPercent || createCrowdPercent();
  showCard(saved.event);
  renderResult(false);
}

function cuisineIndex(target) {
  return state.data.cuisines.findIndex((item) => item.name === target.name);
}

function spinToCuisine(cuisine) {
  const index = cuisineIndex(cuisine);
  const count = state.data.cuisines.length;
  const slice = 360 / count;
  const centerAngle = index * slice + slice / 2;
  const targetRotation = 360 - centerAngle;
  const extraSpins = 5 + Math.floor(Math.random() * 3);

  state.rotation += extraSpins * 360 + targetRotation - (state.rotation % 360);
  els.wheel.style.transform = `rotate(${state.rotation}deg)`;
}

function createVerdict(cuisine, event) {
  const template = state.data.verdictTemplates[Math.floor(Math.random() * state.data.verdictTemplates.length)];
  return template.replace("{cuisine}", cuisine.name).replace("{event}", event.title);
}

function createCaseNo() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const serial = String(Math.floor(1000 + Math.random() * 9000));
  return `饭字第${year}${month}${day}-${serial}号判决`;
}

function createCrowdPercent() {
  return Math.floor(20 + Math.random() * 26);
}

async function startRitual({ appeal = false } = {}) {
  if (state.spinning) {
    toast("命运正在转动，请稍候。");
    return;
  }

  if (getDailyResult() && !appeal) {
    toast("今日已经抽过啦，饭运不可随意撤销。");
    return;
  }

  state.spinning = true;
  state.appealing = appeal;
  state.selectedCuisine = weightedPick(state.data.cuisines);
  state.selectedEvent = weightedPick(state.data.eventCards);
  state.verdict = createVerdict(state.selectedCuisine, state.selectedEvent);
  state.caseNo = createCaseNo();
  state.crowdPercent = createCrowdPercent();

  resetCard();
  els.resultSection.hidden = true;
  els.resultCard.classList.remove("is-stamped");
  els.startBtn.disabled = true;
  els.appealBtn.disabled = true;
  updateMascot("nervous");
  els.phaseText.textContent = appeal ? "申诉已受理，饭运重新开庭..." : "轮盘开始转动，胃口正在接受审判...";
  spinToCuisine(state.selectedCuisine);

  await delay(5400);
  playHitSound(state.selectedEvent.rarity === "SSR");
  vibrate([35, 20, 35]);
  els.phaseText.textContent = "菜系已定，正在抽取命运附加条款...";
  els.eventCard.classList.add("is-shuffling");

  await delay(1000);
  els.eventCard.classList.remove("is-shuffling");
  showCard(state.selectedEvent);
  if (state.selectedEvent.rarity === "SSR") {
    triggerSsrEffect();
    updateMascot("ssr");
  } else if (state.selectedEvent.title.includes("辣")) {
    updateMascot("spicy");
  } else {
    updateMascot("thinking");
  }

  await typePhase("判决书生成中...");
  await delay(300);
  renderResult(true);
  saveDailyResult({
    cuisine: state.selectedCuisine,
    event: state.selectedEvent,
    verdict: state.verdict,
    caseNo: state.caseNo,
    crowdPercent: state.crowdPercent
  });
  state.spinning = false;
  updateDailyStatus();
  toast(appeal ? "申诉成功，新的饭运已盖章。" : "今日饭运已生成。");
}

function resetCard() {
  els.eventCard.classList.remove("is-flipped", "is-shuffling");
  els.cardFront.classList.remove("is-ssr");
  els.cardType.textContent = "待抽取";
  els.cardTitle.textContent = "请先转动轮盘";
  els.cardText.textContent = "晚饭的判决书尚未盖章。";
}

function showCard(event) {
  els.cardType.textContent = event.type;
  els.cardTitle.textContent = event.rarity ? `【${event.rarity}】${event.title}` : event.title;
  els.cardText.textContent = event.text;
  els.cardFront.classList.toggle("is-ssr", event.rarity === "SSR");
  requestAnimationFrame(() => els.eventCard.classList.add("is-flipped"));
}

function renderResult(animateStamp) {
  els.resultSection.hidden = false;
  els.resultCard.classList.toggle("is-stamped", false);
  els.resultIcon.textContent = state.selectedCuisine.icon || "🍽️";
  els.resultCuisine.textContent = state.selectedCuisine.name;
  els.resultEvent.textContent = `${state.selectedEvent.title}：${state.selectedEvent.text}`;
  els.resultVerdict.textContent = state.verdict;
  els.caseNo.textContent = state.caseNo;
  els.crowdStat.textContent = `${state.crowdPercent}%的饭运使者今晚和你一样选择了${state.selectedCuisine.name}。`;
  els.resultSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  requestAnimationFrame(() => {
    if (animateStamp) {
      els.resultCard.classList.add("is-stamped");
    } else {
      els.resultCard.classList.add("is-stamped");
    }
  });
}

async function typePhase(text) {
  els.phaseText.textContent = "";
  els.phaseText.classList.add("is-typing");
  for (const char of text) {
    els.phaseText.textContent += char;
    await delay(82);
  }
  await delay(420);
  els.phaseText.classList.remove("is-typing");
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function vibrate(pattern) {
  if ("vibrate" in navigator) navigator.vibrate(pattern);
}

function playHitSound(isSsr) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = isSsr ? "sine" : "triangle";
  osc.frequency.setValueAtTime(isSsr ? 740 : 130, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(isSsr ? 1240 : 82, ctx.currentTime + (isSsr ? 0.65 : 0.18));
  gain.gain.setValueAtTime(isSsr ? 0.001 : 0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(isSsr ? 0.18 : 0.28, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (isSsr ? 0.85 : 0.24));
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + (isSsr ? 0.9 : 0.26));
}

function triggerSsrEffect() {
  els.panel.classList.remove("is-ssr-glow");
  void els.panel.offsetWidth;
  els.panel.classList.add("is-ssr-glow");
  launchConfetti();
}

function launchConfetti() {
  const canvas = els.confettiCanvas;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pieces = Array.from({ length: 120 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 120,
    y: window.innerHeight * 0.22,
    vx: (Math.random() - 0.5) * 10,
    vy: Math.random() * -7 - 3,
    size: Math.random() * 8 + 5,
    rot: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.28,
    color: ["#ffd879", "#d9a947", "#fff2d8", "#9b2f35"][Math.floor(Math.random() * 4)]
  }));
  const start = performance.now();

  function frame(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    pieces.forEach((piece) => {
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += 0.22;
      piece.rot += piece.spin;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rot);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.62);
      ctx.restore();
    });
    if (elapsed < 2200) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  requestAnimationFrame(frame);
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const chars = [...text];
  let line = "";
  let currentY = y;

  chars.forEach((char) => {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = char;
      currentY += lineHeight;
    } else {
      line = test;
    }
  });

  if (line) ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

async function buildShareBlob() {
  const canvas = els.shareCanvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, "#101817");
  gradient.addColorStop(0.55, "#201512");
  gradient.addColorStop(1, "#2b181a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,216,121,0.45)";
  ctx.lineWidth = 6;
  roundRect(ctx, 90, 105, 900, 1230, 8);
  ctx.stroke();

  ctx.fillStyle = "#ffd879";
  ctx.font = "32px Microsoft YaHei, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("今日饭运宣判", w / 2, 190);
  ctx.font = "26px Microsoft YaHei, sans-serif";
  ctx.fillText(state.caseNo, w / 2, 245);

  ctx.font = "104px Microsoft YaHei, sans-serif";
  ctx.fillText(state.selectedCuisine.icon || "🍽️", w / 2, 380);

  ctx.fillStyle = "#fff2d8";
  ctx.font = "900 86px Microsoft YaHei, sans-serif";
  drawWrappedText(ctx, state.selectedCuisine.name, 160, 510, 760, 98);

  ctx.fillStyle = "rgba(0,0,0,0.24)";
  roundRect(ctx, 150, 690, 780, 210, 8);
  ctx.fill();
  ctx.fillStyle = "#ffd879";
  ctx.font = "700 36px Microsoft YaHei, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(state.selectedEvent.title, 190, 770);
  ctx.fillStyle = "#e8d7ba";
  ctx.font = "30px Microsoft YaHei, sans-serif";
  drawWrappedText(ctx, state.selectedEvent.text, 190, 830, 700, 44);

  ctx.fillStyle = "#fff2d8";
  ctx.font = "34px Microsoft YaHei, sans-serif";
  drawWrappedText(ctx, state.verdict, 150, 1010, 780, 54);

  ctx.fillStyle = "#bda98b";
  ctx.font = "26px Microsoft YaHei, sans-serif";
  ctx.fillText(`${state.crowdPercent}%的饭运使者今晚和你一样选择了${state.selectedCuisine.name}`, 150, 1198);
  ctx.fillText("命运负责转，晚饭负责香 - 戳链接你也来测", 150, 1252);

  ctx.save();
  ctx.translate(760, 1260);
  ctx.rotate(-0.08);
  ctx.strokeStyle = "#9b2f35";
  ctx.fillStyle = "#9b2f35";
  ctx.lineWidth = 5;
  ctx.strokeRect(0, 0, 190, 64);
  ctx.font = "800 28px Microsoft YaHei, sans-serif";
  ctx.fillText("命运盖章", 24, 42);
  ctx.restore();

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.96));
}

async function saveImage() {
  if (!state.selectedCuisine) return;
  const blob = await buildShareBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `今日饭运-${todayKey().replaceAll("/", "-")}.png`;
  link.click();
  URL.revokeObjectURL(url);
  toast("图片已生成。");
}

async function shareResult() {
  if (!state.selectedCuisine) return;
  const blob = await buildShareBlob();
  const file = new File([blob], "今日饭运.png", { type: "image/png" });
  const text = `${state.caseNo}：${state.verdict}`;

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ title: "今晚吃什么·命运轮盘", text, files: [file] });
  } else if (navigator.share) {
    await navigator.share({ title: "今晚吃什么·命运轮盘", text });
  } else {
    await navigator.clipboard.writeText(text);
    toast("分享文案已复制，图片可点保存。");
  }
}

function openAppeal() {
  if (!getDailyResult()) {
    toast("还没有判决，暂时不能申诉。");
    return;
  }
  if (hasAppealedToday()) {
    toast("今日申诉机会已经用完。");
    return;
  }
  const tasks = state.data.appealTasks || [];
  state.appealTask = tasks[Math.floor(Math.random() * tasks.length)] || "饭运使者辛苦了";
  els.appealPrompt.textContent = `请输入：“${state.appealTask}”`;
  els.appealInput.value = "";
  els.appealDialog.showModal();
  els.appealInput.focus();
}

function submitAppeal() {
  if (els.appealInput.value.trim() !== state.appealTask) {
    toast("好话不够标准，申诉处暂不盖章。");
    return;
  }
  markAppealedToday();
  localStorage.removeItem(storageKey);
  els.appealDialog.close();
  startRitual({ appeal: true });
}

async function init() {
  try {
    const response = await fetch("./data.json", { cache: "no-store" });
    state.data = await response.json();
    drawWheel();
    updateDailyStatus();
  } catch (error) {
    els.dailyStatus.textContent = "数据加载失败，请确认通过本地服务打开页面。";
    els.startBtn.disabled = true;
    console.error(error);
  }
}

els.startBtn.addEventListener("click", () => startRitual());
els.saveBtn.addEventListener("click", saveImage);
els.shareBtn.addEventListener("click", shareResult);
els.appealBtn.addEventListener("click", openAppeal);
els.appealSubmit.addEventListener("click", submitAppeal);
els.againBtn.addEventListener("click", () => toast("今日已用完。明天的饭运会重新开庭。"));

init();
