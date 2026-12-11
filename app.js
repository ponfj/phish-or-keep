"use strict";

const DIFFICULTY_ORDER = ["easy", "medium", "hard"];

const CATEGORIES = [
  "suspicious-url",
  "spoofed-sender",
  "urgent-language",
  "unexpected-attachment",
  "credential-request",
  "login-page",
];

const CATEGORY_LABELS = {
  "suspicious-url": "Suspicious URL",
  "spoofed-sender": "Spoofed Sender",
  "urgent-language": "Urgent Language",
  "unexpected-attachment": "Unexpected Attachment",
  "credential-request": "Credential Request",
  "login-page": "Login Page",
};

const FORMAT_LABELS = {
  email: "Email",
  text: "Text Message",
  login: "Login Page",
  social: "Social Message",
  delivery: "Delivery Notice",
};

const screens = {
  start: document.getElementById("screen-start"),
  game: document.getElementById("screen-game"),
  feedback: document.getElementById("screen-feedback"),
  results: document.getElementById("screen-results"),
};

const elements = {
  btnStart: document.getElementById("btn-start"),
  btnPhish: document.getElementById("btn-phish"),
  btnKeep: document.getElementById("btn-keep"),
  btnNext: document.getElementById("btn-next"),
  btnReplay: document.getElementById("btn-replay"),
  progress: document.getElementById("progress"),
  scenarioCard: document.getElementById("scenario-card"),
  feedbackBanner: document.getElementById("feedback-banner"),
  redFlagList: document.getElementById("red-flag-list"),
  feedbackExplanation: document.getElementById("feedback-explanation"),
  finalScore: document.getElementById("final-score"),
  finalAccuracy: document.getElementById("final-accuracy"),
  categoryBreakdown: document.getElementById("category-breakdown"),
  weakestTip: document.getElementById("weakest-tip"),
};

let allScenarios = [];
let sessionScenarios = [];
let currentIndex = 0;
let totalAnswered = 0;
let correctCount = 0;
let categoryStats = {};

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(name) {
  for (const key of Object.keys(screens)) {
    screens[key].classList.toggle("active", key === name);
  }
}

function resetStats() {
  totalAnswered = 0;
  correctCount = 0;
  currentIndex = 0;
  categoryStats = {};
  for (const cat of CATEGORIES) {
    categoryStats[cat] = { correct: 0, total: 0 };
  }
}

function prepareRound() {
  const grouped = {};
  for (const scenario of allScenarios) {
    const key = DIFFICULTY_ORDER.indexOf(scenario.difficulty) >= 0 ? scenario.difficulty : "easy";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(scenario);
  }

  sessionScenarios = [];
  for (const difficulty of DIFFICULTY_ORDER) {
    if (grouped[difficulty]) {
      sessionScenarios = sessionScenarios.concat(shuffle(grouped[difficulty]));
    }
  }
}

function appendDiv(parent, className, text) {
  const div = document.createElement("div");
  div.className = className;
  div.textContent = text;
  parent.appendChild(div);
}

function renderScenario() {
  const scenario = sessionScenarios[currentIndex];
  const format = scenario.format || "email";
  const card = elements.scenarioCard;

  card.className = "scenario-card format-" + format;
  card.innerHTML = "";

  appendDiv(card, "scenario-format", FORMAT_LABELS[format] || "Email");

  if (format !== "login") {
    const sender = document.createElement("div");
    sender.className = "scenario-sender";

    const nameSpan = document.createElement("span");
    nameSpan.className = "sender-name";
    nameSpan.textContent = scenario.senderName || "";
    sender.appendChild(nameSpan);

    if (scenario.senderAddress) {
      const addressSpan = document.createElement("span");
      addressSpan.className = "sender-address";
      addressSpan.textContent = scenario.senderAddress;
      sender.appendChild(addressSpan);
    }

    card.appendChild(sender);
  }

  if ((format === "email" || format === "delivery") && scenario.subject) {
    appendDiv(card, "scenario-subject", scenario.subject);
  }

  if (format === "login" && scenario.displayUrl) {
    appendDiv(card, "scenario-url", scenario.displayUrl);
  }

  if (scenario.body) {
    appendDiv(card, "scenario-body", scenario.body);
  }

  elements.progress.textContent = "Question " + (currentIndex + 1) + " of " + sessionScenarios.length;
  elements.btnPhish.disabled = false;
  elements.btnKeep.disabled = false;
}

function buildFeedback(scenario, correct) {
  elements.feedbackBanner.textContent = correct ? "Correct!" : "Not quite.";
  elements.feedbackBanner.className = "banner " + (correct ? "correct" : "incorrect");

  elements.redFlagList.innerHTML = "";
  if (scenario.redFlags && scenario.redFlags.length > 0) {
    for (const flag of scenario.redFlags) {
      const li = document.createElement("li");
      li.className = "red-flag";
      li.textContent = flag;
      elements.redFlagList.appendChild(li);
    }
  }

  elements.feedbackExplanation.textContent = scenario.explanation || "";
}

function handleAnswer(guessedPhishing) {
  if (elements.btnPhish.disabled) {
    return;
  }

  const scenario = sessionScenarios[currentIndex];
  const correct = scenario.isPhishing === guessedPhishing;

  elements.btnPhish.disabled = true;
  elements.btnKeep.disabled = true;

  totalAnswered += 1;
  if (correct) {
    correctCount += 1;
  }

  const category = scenario.category || "suspicious-url";
  if (!categoryStats[category]) {
    categoryStats[category] = { correct: 0, total: 0 };
  }
  categoryStats[category].total += 1;
  if (correct) {
    categoryStats[category].correct += 1;
  }

  buildFeedback(scenario, correct);
  showScreen("feedback");
}

function handleNext() {
  currentIndex += 1;
  if (currentIndex >= sessionScenarios.length) {
    showResults();
  } else {
    renderScenario();
    showScreen("game");
  }
}

function findTipForCategory(category) {
  const match = allScenarios.find((s) => s.category === category && s.tip);
  return match ? match.tip : "";
}

function showResults() {
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
  elements.finalScore.textContent = "Score: " + correctCount + " / " + totalAnswered;
  elements.finalAccuracy.textContent = "Accuracy: " + accuracy + "%";

  const rows = Object.entries(categoryStats).map(([cat, stats]) => ({
    cat,
    correct: stats.correct,
    total: stats.total,
    acc: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null,
  }));

  rows.sort((a, b) => {
    if (a.acc === null && b.acc === null) return 0;
    if (a.acc === null) return 1;
    if (b.acc === null) return -1;
    return a.acc - b.acc;
  });

  elements.categoryBreakdown.innerHTML = "";
  for (const row of rows) {
    const rowDiv = document.createElement("div");
    rowDiv.className = "category-row";

    const labelSpan = document.createElement("span");
    labelSpan.className = "category-label";
    labelSpan.textContent = CATEGORY_LABELS[row.cat] || row.cat;

    const scoreSpan = document.createElement("span");
    scoreSpan.className = "category-score";
    const accText = row.acc === null ? "—" : row.acc + "%";
    scoreSpan.textContent = accText + " (" + row.correct + "/" + row.total + ")";

    rowDiv.appendChild(labelSpan);
    rowDiv.appendChild(scoreSpan);
    elements.categoryBreakdown.appendChild(rowDiv);
  }

  const weakest = rows.find((r) => r.acc !== null) || rows[0];
  if (weakest) {
    const label = CATEGORY_LABELS[weakest.cat] || weakest.cat;
    const tip = findTipForCategory(weakest.cat);
    elements.weakestTip.textContent = tip
      ? "Weakest area: " + label + ". " + tip
      : "Weakest area: " + label + ".";
  } else {
    elements.weakestTip.textContent = "";
  }

  showScreen("results");
}

function startGame() {
  resetStats();
  prepareRound();
  renderScenario();
  showScreen("game");
}

function replay() {
  startGame();
}

function showLoadError() {
  const error = document.createElement("p");
  error.className = "error";
  error.textContent =
    "Could not load scenarios.json. Please serve this folder through a local web server (for example: python -m http.server) and open it there instead of using file://.";
  screens.start.appendChild(error);
  elements.btnStart.disabled = true;
}

async function loadScenarios() {
  try {
    const response = await fetch("scenarios.json");
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    allScenarios = await response.json();
    if (!Array.isArray(allScenarios) || allScenarios.length === 0) {
      throw new Error("No scenarios found");
    }
  } catch (err) {
    showLoadError();
  }
}

function init() {
  elements.btnStart.addEventListener("click", startGame);
  elements.btnPhish.addEventListener("click", () => handleAnswer(true));
  elements.btnKeep.addEventListener("click", () => handleAnswer(false));
  elements.btnNext.addEventListener("click", handleNext);
  elements.btnReplay.addEventListener("click", replay);
  loadScenarios();
}

init();
