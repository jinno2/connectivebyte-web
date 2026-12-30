import {
  buildDiagnosticCompletedEvent,
  buildEventBatch,
  DETAILED_QUESTIONS,
  DIAGNOSTIC_QUESTIONS,
  formatInterestStats,
  getEligibleSegments,
  getInterestRoute,
  promoteBySelfSelection,
  run_diagnosis,
  shouldUseStrongCMessage
} from "./logic.js";
import * as share from "./share.js";

const STORAGE_KEYS = Object.freeze([
  "anonymous_id",
  "declared_interest",
  "eligible_segments",
  "consent",
  "events",
  "progress",
  "diagnosis_result",
  "feedback_notes",
  "newsletter_registered"
]);

const EVENT_NAMES = new Set([
  "landing_viewed",
  "article_viewed",
  "interest_selected",
  "diagnostic_started",
  "diagnostic_completed",
  "comparison_template_viewed",
  "comparison_template_downloaded",
  "comparison_template_started",
  "comparison_template_completed",
  "level_table_read_100",
  "frontier_article_read_75",
  "org_pdf_downloaded",
  "newsletter_subscribed",
  "outbound_cta_clicked",
  "manual_collaboration_candidate",
  "shared_result_viewed",
  "shared_result_trial_started",
  "share_template_selected",
  "share_draft_generated",
  "x_intent_opened",
  "result_card_created",
  "feedback_submitted",
  "apply_submitted"
]);

const PROGRESS_BY_EVENT = Object.freeze({
  diagnostic_started: "diagnostic_started",
  diagnostic_completed: "diagnostic_completed",
  comparison_template_viewed: "comparison_viewed",
  comparison_template_started: "comparison_started",
  comparison_template_completed: "comparison_completed",
  comparison_template_downloaded: "comparison_downloaded",
  frontier_article_read_75: "frontier_article_read",
  org_pdf_downloaded: "org_pdf_downloaded"
});

const memoryStorage = new Map();
const storageTombstones = new Set();
const memoryOnlyKeys = new Set();
let eventIdCounter = 0;
let eventRecords = [];
const eventIds = new WeakMap();

const campaign = (() => {
  const params = new URLSearchParams(window.location.search);
  // 記事ページ (content/18-blog/) からの計測では asset_id に記事slugを使う。
  // LP単体のときは従来どおり landing_page (URL不問の既存挙動を変えない)。
  const articlePath = location.pathname.replace(/\/index\.html$/, "/");
  const articleSlug = articlePath.match(/content\/18-blog\/([^/]+)\/$/)?.[1];
  const articlePage = Boolean(articleSlug);
  return Object.freeze({
    source_id: params.get("source_id") ?? (articleSlug ? "lab_article" : "direct"),
    campaign_id: params.get("campaign_id") ?? "organic",
    asset_id: params.get("asset_id") ?? articleSlug ?? "landing_page",
    channel: params.get("channel") ?? "web",
    utm_source: params.get("utm_source") ?? "",
    utm_medium: params.get("utm_medium") ?? "",
    utm_campaign: params.get("utm_campaign") ?? "",
    utm_term: params.get("utm_term") ?? "",
    utm_content: params.get("utm_content") ?? "",
    articlePage
  });
})();

function readJson(key, fallback) {
  if (storageTombstones.has(key)) return memoryStorage.has(key) ? memoryStorage.get(key) : fallback;
  if (memoryOnlyKeys.has(key) && memoryStorage.has(key)) return memoryStorage.get(key);
  let value;
  try {
    value = localStorage.getItem(key);
  } catch {
    // Consent fails closed when storage cannot be read. Other state may use
    // the in-page fallback so the current interaction remains usable.
    return memoryOnlyKeys.has(key) && memoryStorage.has(key)
      ? memoryStorage.get(key)
      : key === "consent" ? fallback : memoryStorage.get(key) ?? fallback;
  }
  if (value === null) {
    if (key === "events" && !memoryOnlyKeys.has(key)) eventRecords = [];
    return memoryOnlyKeys.has(key) && memoryStorage.has(key) ? memoryStorage.get(key) : fallback;
  }
  try {
    const parsed = JSON.parse(value);
    memoryStorage.set(key, parsed);
    memoryOnlyKeys.delete(key);
    if (key === "events" && Array.isArray(parsed)) hydrateEventIds(parsed);
    return parsed;
  } catch {
    removeJson(key);
    return fallback;
  }
}

function writeJson(key, value) {
  if (!STORAGE_KEYS.includes(key)) throw new Error("Unsupported storage key");
  let serialized;
  try {
    serialized = JSON.stringify(value);
  } catch {
    return false;
  }
  storageTombstones.delete(key);
  memoryStorage.set(key, value);
  if (key === "events" && Array.isArray(value)) hydrateEventIds(value);
  let persisted = true;
  try {
    localStorage.setItem(key, serialized);
    memoryOnlyKeys.delete(key);
  } catch {
    persisted = false;
    memoryOnlyKeys.add(key);
    if (key === "consent" && value?.analytics === false) {
      try {
        localStorage.removeItem(key);
      } catch {
        // The in-page value remains authoritative until this page is closed.
      }
    }
  }
  return persisted;
}

function removeJson(key) {
  if (!STORAGE_KEYS.includes(key)) return false;
  memoryStorage.delete(key);
  if (key === "events") eventRecords = [];
  memoryOnlyKeys.delete(key);
  storageTombstones.add(key);
  let removed = true;
  try {
    localStorage.removeItem(key);
  } catch {
    removed = false;
    // The tombstone prevents stale persistent data from returning in this page.
  }
  return removed;
}

function eventKey(event) {
  try {
    return JSON.stringify(event);
  } catch {
    return "";
  }
}

function hydrateEventIds(events) {
  const keys = events.map(eventKey);
  const maxOverlap = Math.min(keys.length, eventRecords.length);
  let overlap = 0;
  for (let size = maxOverlap; size >= 0; size -= 1) {
    let matches = true;
    for (let i = 0; i < size; i += 1) {
      if (keys[i] !== eventRecords[eventRecords.length - size + i].key) {
        matches = false;
        break;
      }
    }
    if (matches) {
      overlap = size;
      break;
    }
  }
  const records = [];
  for (let i = 0; i < events.length; i += 1) {
    const id = i < overlap ? eventRecords[eventRecords.length - overlap + i].id : ++eventIdCounter;
    eventIds.set(events[i], id);
    records.push({ id, key: keys[i] });
  }
  eventRecords = records;
}

function recordProgress(name) {
  const field = PROGRESS_BY_EVENT[name];
  if (!field) return;
  const current = readJson("progress", {});
  const progress = current && typeof current === "object" && !Array.isArray(current) ? current : {};
  if (progress[field] === true) return;
  writeJson("progress", { ...progress, [field]: true });
}

function getConsent() {
  const value = readJson("consent", null);
  return value && typeof value.analytics === "boolean" && typeof value.email === "boolean"
    ? value
    : { analytics: false, email: false, decided: false };
}

function anonymousId() {
  const existing = readJson("anonymous_id", "");
  if (typeof existing === "string" && existing) return existing;
  const generated = crypto.randomUUID();
  writeJson("anonymous_id", generated);
  return generated;
}

function currentSegment() {
  return getInterestRoute(readJson("declared_interest", null))?.segment ?? "unselected";
}

function track(name, details = {}) {
  if (!EVENT_NAMES.has(name)) return;
  recordProgress(name);
  if (!getConsent().analytics) return;
  const event = {
    name,
    anonymous_id: anonymousId(),
    source_id: campaign.source_id,
    campaign_id: campaign.campaign_id,
    asset_id: details.asset_id ?? campaign.asset_id,
    segment: currentSegment(),
    channel: campaign.channel,
    cta_id: details.cta_id ?? "none",
    utm_source: campaign.utm_source,
    utm_medium: campaign.utm_medium,
    utm_campaign: campaign.utm_campaign,
    utm_term: campaign.utm_term,
    utm_content: campaign.utm_content,
    occurred_at: new Date().toISOString()
  };
  const events = readJson("events", []);
  writeJson("events", [...(Array.isArray(events) ? events : []), event].slice(-100));
  scheduleFlush();
}

// article_viewedのみ同意ゲート外 (jinno決定2026-09-05・最小data原則):
// 記事への流入数を数えるだけで、client識別子 (cookie/localStorage/anonymous_id) を
// 持たず・referrerも送らない。Worker契約の必須field最小分のみで構成し、端末にも
// 保存せず即送信 (events配列に入れるとlocalStorageに残るため)。LPの既存イベント
// (landing_viewed等) は従来どおり同意ゲート内。
function trackArticleViewed() {
  if (!EVENT_NAMES.has("article_viewed")) return;
  send_events([{
    name: "article_viewed",
    source_id: campaign.source_id,
    campaign_id: campaign.campaign_id,
    asset_id: campaign.asset_id,
    segment: "unselected",
    channel: campaign.channel,
    cta_id: "none",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    utm_term: "",
    utm_content: "",
    occurred_at: new Date().toISOString()
  }]).catch(() => {
    // 送信失敗の再送はしない。端末への保存 (再送の材料) 自体が最小data原則に反する
  });
}

// 本番 (lab.connectivebyte.com, GH Pages) は静的のため /api/events が無い →
// 計測backend Worker (api.connectivebyte.com/events・saas-infra terraform管理) へ。
// それ以外 (localhost・server.js) は従来どおり同一originの相対PATH。
const EVENTS_ENDPOINT = typeof location !== "undefined" && location.hostname === "lab.connectivebyte.com"
  ? "https://api.connectivebyte.com/events"
  : "/api/events";

// ニュースレター登録 (メールアドレス=PII) の送信先。/events と同じbackend Worker
// の別endpoint (saas-infra管理。subscribers表へ保存・匿名eventsとは分離)。
const SUBSCRIBE_ENDPOINT = typeof location !== "undefined" && location.hostname === "lab.connectivebyte.com"
  ? "https://api.connectivebyte.com/subscribe"
  : "/api/subscribe";

// GET /stats (匿名aggregate: 5択回答のE/D/C/B/A別件数) の読み出し先 — 計測を
// コンテンツにする面 (2026-09-09導線設計)。自分の5択が全体のどこに位置するかを
// result viewに実数で示す。読み出しのみで識別子を送らないため同意ゲート外。
const STATS_ENDPOINT = typeof location !== "undefined" && location.hostname === "lab.connectivebyte.com"
  ? "https://api.connectivebyte.com/stats"
  : "/api/stats";

// 実施支援の申込 (導線×計測設計 残課題#1・F5根本)。/subscribe と同じbackend Worker
// の別endpoint (applications表へ保存。匿名events・購読subscribersとは分離)。
const APPLY_ENDPOINT = typeof location !== "undefined" && location.hostname === "lab.connectivebyte.com"
  ? "https://api.connectivebyte.com/apply"
  : "/api/apply";
let interestStatsPromise = null;
function loadInterestStats() {
  interestStatsPromise ??= fetch(STATS_ENDPOINT).then((response) => response.json());
  return interestStatsPromise;
}

// fetch失敗・total < MIN_STATS_TOTAL (少数で%が出ない) は要素ごと隠す — 捏造しない。
async function renderInterestStats(interest) {
  const box = document.querySelector("#result-stats");
  if (!box) return;
  let formatted = null;
  try {
    formatted = formatInterestStats(await loadInterestStats());
  } catch {
    formatted = null;
  }
  if (!formatted) {
    box.hidden = true;
    return;
  }
  const heading = document.createElement("p");
  heading.textContent = `これまでの回答 ${formatted.total}件（匿名集計）`;
  const distribution = document.createElement("p");
  for (const part of formatted.parts) {
    if (distribution.childNodes.length > 0) distribution.append("・");
    const span = document.createElement("span");
    span.textContent = `${part.interest} ${part.percent}%`;
    if (part.interest === interest) span.className = "result-stats-own";
    distribution.append(span);
  }
  const own = formatted.parts.find((part) => part.interest === interest);
  distribution.append(` —「${interest}」は${own ? own.percent : 0}%`);
  box.replaceChildren(heading, distribution);
  box.hidden = false;
}
let flushInFlight = false;
let flushScheduled = false;
let flushRequested = false;

export function send_events(events) {
  const batch = buildEventBatch(events);
  if (batch.length === 0) return Promise.resolve({ accepted: 0, skipped: true });
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return Promise.resolve({ accepted: 0, offline: true });
  }
  return fetch(EVENTS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(batch),
    keepalive: true
  }).then(async (response) => {
    if (response.status >= 200 && response.status < 300) {
      return {
        accepted: batch.length,
        sentEvents: events.filter((event) => buildEventBatch([event]).length > 0),
        status: response.status
      };
    }
    const error = new Error(`events_rejected_${response.status}`);
    error.status = response.status;
    throw error;
  });
}

function scheduleFlush() {
  if (flushInFlight) {
    flushRequested = true;
    return;
  }
  if (flushScheduled) return;
  flushScheduled = true;
  queueMicrotask(() => {
    flushScheduled = false;
    flushEvents().catch(() => {});
  });
}

async function flushEvents() {
  if (flushInFlight) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  if (!getConsent().analytics) return;
  const events = readJson("events", []);
  if (!Array.isArray(events) || events.length === 0) return;
  const snapshot = events.slice();
  flushInFlight = true;
  let drain = false;
  try {
    const result = await send_events(snapshot);
    if (result && typeof result.accepted === "number" && result.accepted > 0) {
      const remaining = readJson("events", []);
      const sentIds = new Set((result.sentEvents ?? []).map((event) => eventIds.get(event)));
      const next = Array.isArray(remaining)
        ? remaining.filter((event) => !sentIds.has(eventIds.get(event)))
        : [];
      writeJson("events", next);
      drain = next.length > 0;
    }
  } catch {
  } finally {
    flushInFlight = false;
    const shouldContinue = drain && flushRequested;
    flushRequested = false;
    // Success drains events appended during the request. Failure waits for a
    // later trigger/online event instead of retrying in a tight loop.
    if (shouldContinue && getConsent().analytics &&
        (typeof navigator === "undefined" || navigator.onLine !== false)) scheduleFlush();
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => { flushEvents().catch(() => {}); });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) flushEvents().catch(() => {});
  });
}

function renderRoute(interest, focus = true) {
  const route = getInterestRoute(interest);
  if (!route) return;
  document.querySelectorAll("[data-interest]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.interest === interest));
  });
  const result = document.querySelector("#route-result");
  result.hidden = false;
  result.classList.toggle("is-strong", shouldUseStrongCMessage(interest));
  document.querySelector("#result-eyebrow").textContent = route.eyebrow;
  document.querySelector("#result-title").textContent = route.title;
  document.querySelector("#result-body").textContent = route.body;
  const link = document.querySelector("#result-link");
  link.textContent = route.cta;
  link.href = `#${route.target}`;
  link.dataset.ctaId = `route_${interest.toLowerCase()}`;
  link.dataset.track = "outbound_cta_clicked";
  if (focus) result.focus({ preventScroll: true });
  showDiagnosticStep(interest);
  renderInterestStats(interest);
}

// 詳細版 (12問) はメルアド登録者のみ。登録成否で切り替わるため、renders毎に
// 現在のmodeとlistのmodeが一致するか見て、変わっていたら全組み替え (checkedも
// クリア — Q*とD*でid体系が異なるため持ち越しは起きない)。
function isDetailedUnlocked() {
  const registered = readJson("newsletter_registered", null);
  return Boolean(registered && typeof registered === "object" && registered.email_registered === true);
}

function activeQuestions() {
  return isDetailedUnlocked() ? DETAILED_QUESTIONS : DIAGNOSTIC_QUESTIONS;
}

function questionSetHeading() {
  return isDetailedUnlocked()
    ? "診断ステップ：詳細版（12問）— 最近の行動について、それぞれ一番近い答えを選んでください"
    : "診断ステップ：最近の行動について、それぞれ一番近い答えを選んでください";
}

function renderDiagnosticQuestions() {
  const list = document.querySelector("#diagnostic-questions");
  if (!list) return;
  const variant = isDetailedUnlocked() ? "detailed" : "basic";
  if (list.childElementCount > 0 && list.dataset.variant === variant) return;
  list.dataset.variant = variant;
  list.innerHTML = "";
  const options = [
    { value: "はい", text: "はい" },
    { value: "トライ中（取り組み中）", text: "トライ中" },
    { value: "いいえ", text: "いいえ／わからない" }
  ];
  activeQuestions().forEach((question) => {
    const item = document.createElement("li");
    item.className = "diagnostic-question";
    const text = document.createElement("p");
    text.className = "question-text";
    text.textContent = question.label;
    item.append(text);
    const group = document.createElement("div");
    group.className = "question-options";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", question.label);
    options.forEach((option) => {
      const label = document.createElement("label");
      label.className = "check";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = question.id;
      radio.value = option.value;
      radio.dataset.questionId = question.id;
      label.append(radio, document.createTextNode(` ${option.text}`));
      group.append(label);
    });
    item.append(group);
    list.append(item);
  });
}

// 登録完了直後の切り替え — 診断stepが表示済みのときだけ効かせる (未表示なら
// 次に表示されるタイミングで詳細版になる)。
function refreshDiagnosticQuestions() {
  const step = document.querySelector("#diagnostic-step");
  if (!step || step.hidden) return;
  const heading = document.querySelector("#diagnostic-step-title");
  if (heading) heading.textContent = questionSetHeading();
  renderDiagnosticQuestions();
}

function showDiagnosticStep(interest) {
  const step = document.querySelector("#diagnostic-step");
  if (!step) return;
  step.hidden = false;
  renderDiagnosticQuestions();
  const heading = document.querySelector("#diagnostic-step-title");
  if (heading && interest) heading.textContent = questionSetHeading();
}

function submitDiagnosis() {
  const declared = readJson("declared_interest", null);
  const questions = activeQuestions();
  const checked = document.querySelectorAll("#diagnostic-questions input[type=radio]:checked");
  const status = document.querySelector("#diagnostic-status");
  // 未回答は run_diagnosis で「いいえ」扱いになる — 沈黙の完了表示をせず、
  // 全問回答を促してから判定する (不明な結果を成功表示しない)。
  if (checked.length < questions.length) {
    if (status) status.textContent = "未回答の質問があります。すべての質問に答えを選んでください。";
    return;
  }
  if (status) status.textContent = "";
  const behaviors = Array.from(checked).map((radio) => ({
    id: radio.dataset.questionId,
    answer: radio.value
  }));
  const result = run_diagnosis(declared, behaviors, questions);
  const completed = buildDiagnosticCompletedEvent(declared, behaviors, questions);
  track("diagnostic_completed", { asset_id: completed.asset_id, cta_id: completed.cta_id });
  const output = document.querySelector("#diagnostic-output");
  if (output) {
    output.hidden = false;
    const levelEl = document.querySelector("#diagnostic-level");
    if (levelEl) levelEl.textContent = result.current_phase_label;
    // 未回答は「いいえ／わからない」と同じ非該当扱いで判定される (logic.js)。
    // 判定意味論は変えず、未回答時だけその扱いを出力に明示する。
    const noteEl = document.querySelector("#diagnostic-answer-note");
    if (noteEl) {
      const questionIds = new Set(questions.map((question) => question.id));
      const answeredCount = new Set(behaviors.map((entry) => entry.id).filter((id) => questionIds.has(id))).size;
      const complete = answeredCount >= questions.length;
      noteEl.textContent = complete ? "" : `回答していない質問は「いいえ／わからない」と同じ扱いで判定しました（回答 ${answeredCount}/${questions.length}）。`;
      noteEl.hidden = complete;
    }
    const actionsEl = document.querySelector("#diagnostic-actions");
    if (actionsEl) actionsEl.innerHTML = "";
    if (actionsEl) result.next_hints.forEach((action) => {
      const li = document.createElement("li");
      li.textContent = action;
      actionsEl.append(li);
    });
  }
  const link = document.querySelector("#diagnostic-comparison-link");
  if (link) link.hidden = false;
  writeJson("diagnosis_result", { current_phase: result.current_phase, phase_label: result.current_phase_label, next_hints: [...result.next_hints] });
  renderDashboard();
  renderFeedbackBlock();
  renderShareBlock({
    phase: result.current_phase,
    phaseLabel: result.current_phase_label,
    nextHint: result.next_hints[0] ?? "",
    nextHints: [...result.next_hints],
    yesCount: result.yes_count,
    total: questions.length
  });
}

// --- share loop (X運用基本計画 v1) -------------------------------------------------

let shareState = null;

// §7 フィードバック: 成果表示直後に1問。branchは追加UIの出し分けのみ (共有・カードは常時利用可)
function renderFeedbackBlock() {
  const block = document.querySelector("#feedback-block");
  if (!block) return;
  document.querySelector("#feedback-branch").hidden = true;
  document.querySelector("#feedback-branch").innerHTML = "";
  block.hidden = false;
}

function submitFeedback() {
  const checked = document.querySelector("input[name=feedback-answer]:checked");
  const branch = document.querySelector("#feedback-branch");
  if (!checked || !branch) return;
  track("feedback_submitted", { asset_id: "feedback_block", cta_id: `answer_${checked.value}` });
  branch.innerHTML = "";
  if (checked.value === "achieved") {
    const save = document.createElement("button");
    save.className = "button button-secondary";
    save.type = "button";
    save.dataset.action = "save-result";
    save.textContent = "結果をテキストで保存する";
    const note = document.createElement("p");
    note.className = "privacy-note";
    note.textContent = "保存したファイルに個人情報は含まれません。";
    branch.append(save, note);
  } else {
    const label = document.createElement("label");
    label.htmlFor = "feedback-note";
    label.textContent = checked.value === "partial" ? "修正が必要だった箇所・改善要望(任意)" : "改善要望・エラー報告(任意)";
    const area = document.createElement("textarea");
    area.id = "feedback-note";
    area.rows = 3;
    area.placeholder = "個人情報は書かないでください";
    const save = document.createElement("button");
    save.className = "plain-button";
    save.type = "button";
    save.dataset.action = "save-feedback-note";
    save.textContent = "端末に保存する";
    const status = document.createElement("p");
    status.className = "privacy-note";
    status.dataset.role = "feedback-status";
    status.textContent = "回答はこの端末にのみ保存されます。";
    branch.append(label, area, save, status);
  }
  branch.hidden = false;
}

function saveFeedbackNote() {
  const area = document.querySelector("#feedback-note");
  const answer = document.querySelector("input[name=feedback-answer]:checked")?.value ?? "";
  const status = document.querySelector("[data-role=feedback-status]");
  const text = (area?.value ?? "").trim();
  if (!text) {
    if (status) status.textContent = "未入力のため保存しませんでした。";
    return;
  }
  const notes = readJson("feedback_notes", []);
  notes.push({ answer, text, ts: new Date().toISOString() });
  writeJson("feedback_notes", notes.slice(-50));
  area.value = "";
  if (status) status.textContent = "この端末に保存しました。個人情報は送信していません。";
}

function saveResultText() {
  if (!shareState) return;
  const text = share.resultText(shareState, new Date().toISOString());
  download("connectivebyte-result.txt", "text/plain;charset=utf-8", text);
}

function shareBaseUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

function currentShareTemplate() {
  const checked = document.querySelector("input[name=share-template]:checked");
  return checked ? checked.value : "result";
}

function regenerateShareDraft(options = {}) {
  if (!shareState) return;
  shareState.template = currentShareTemplate();
  const draft = share.buildShareText(shareState.template, {
    phase: shareState.phase,
    phaseLabel: shareState.phaseLabel,
    nextHint: shareState.nextHint,
    freeText: document.querySelector("#share-free-text").value,
    url: shareState.url
  });
  document.querySelector("#share-preview").value = draft ? draft.text : "";
  if (options.announce) track("share_draft_generated", { asset_id: "share_block", cta_id: `template_${shareState.template}` });
}

function renderShareBlock(result) {
  const block = document.querySelector("#share-block");
  if (!block) return;
  shareState = {
    ...result,
    url: share.shareUrlFor(shareBaseUrl(), result.phase),
    template: "result"
  };
  document.querySelector("#share-url-input").value = shareState.url;
  regenerateShareDraft({ announce: true });
  renderResultCard();
  block.hidden = false;
}

function renderResultCard() {
  if (!shareState) return;
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#f4f1e9";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#c8ff52";
  ctx.fillRect(0, 0, canvas.width, 12);
  ctx.textBaseline = "top";
  const styles = {
    title: { font: "600 44px sans-serif", color: "#566273", y: 90 },
    level: { font: "700 96px sans-serif", color: "#101c2c", y: 170 },
    next: { font: "500 44px sans-serif", color: "#101c2c", y: 340 },
    meta: { font: "400 34px sans-serif", color: "#566273", y: 470 }
  };
  for (const line of share.cardLines(shareState)) {
    const spec = styles[line.kind];
    if (!spec) continue;
    ctx.font = spec.font;
    ctx.fillStyle = spec.color;
    ctx.fillText(line.text, 80, spec.y);
  }
  ctx.fillStyle = "#43d9d0";
  ctx.fillRect(80, 560, 120, 8);
  const img = document.querySelector("#share-card-img");
  img.src = canvas.toDataURL("image/png");
  img.hidden = false;
  shareState.cardCanvas = canvas;
}

// 今回のpageviewで共有結果 (?r=P{n}) を表示したか。初回visitorは同意前に
// initializeSharedResult が走るため track() が同意前dropする — 同意時に
// shared_result_viewed を補発するための状態 (成長loopの核心指標)。
let sharedResultPhaseThisView = null;

function initializeSharedResult() {
  const { phase } = share.parseShareParams(window.location.search);
  if (phase === null) return;
  const section = document.querySelector("#shared-result");
  if (!section) return;
  document.querySelector("#shared-level").textContent = share.phaseLabel(phase);
  const next = share.nextHintFor(phase);
  const nextEl = document.querySelector("#shared-next");
  if (next) nextEl.textContent = `次の一手:${share.truncateJa(next, 60)}`;
  else nextEl.hidden = true;
  section.hidden = false;
  sharedResultPhaseThisView = phase;
  track("shared_result_viewed", { asset_id: "shared_result", cta_id: `r_P${phase}` });
}

function trialSameCondition() {
  const section = document.querySelector("#shared-result");
  if (section) section.hidden = true;
  window.history.replaceState(null, "", window.location.pathname);
  document.querySelector("#diagnostic").scrollIntoView({ behavior: "smooth" });
  track("shared_result_trial_started", { asset_id: "shared_result", cta_id: "trial_same_condition" });
}

function renderDashboard() {
  const panel = document.querySelector("#dashboard");
  if (!panel) return;
  const declared = readJson("declared_interest", null);
  const route = getInterestRoute(declared);
  const segments = readJson("eligible_segments", []);
  const events = readJson("events", []);
  const eventList = Array.isArray(events) ? events : [];
  const segmentEl = document.querySelector("#dash-segment");
  if (segmentEl) segmentEl.textContent = route ? route.segment : "未選択";
  const interestEl = document.querySelector("#dash-interest");
  if (interestEl) interestEl.textContent = declared ?? "未選択";
  const eligibleEl = document.querySelector("#dash-eligible");
  if (eligibleEl) eligibleEl.textContent = Array.isArray(segments) && segments.length > 0 ? segments.join("、") : "なし";
  const names = new Set(eventList.map((event) => event?.name).filter(Boolean));
  const storedProgress = readJson("progress", {});
  const progress = storedProgress && typeof storedProgress === "object" && !Array.isArray(storedProgress)
    ? { ...storedProgress }
    : {};
  for (const name of names) {
    const field = PROGRESS_BY_EVENT[name];
    if (field) progress[field] = true;
  }
  if (JSON.stringify(progress) !== JSON.stringify(storedProgress)) writeJson("progress", progress);
  const diagEl = document.querySelector("#dash-diagnostic");
  const diagnosisResult = readJson("diagnosis_result", null);
  if (diagEl) diagEl.textContent = progress.diagnostic_completed || typeof diagnosisResult?.current_phase === "number"
    ? "完了"
    : progress.diagnostic_started ? "開始済み" : "未実施";
  const compEl = document.querySelector("#dash-comparison");
  if (compEl) {
    const state = progress.comparison_completed
      ? "完了"
      : progress.comparison_started
        ? "作成中"
        : progress.comparison_viewed
          ? "閲覧済み"
          : "未利用";
    compEl.textContent = state;
  }
  const materialsEl = document.querySelector("#dash-materials");
  if (materialsEl) {
    const materials = [];
    if (progress.frontier_article_read) materials.push("フロンティア記事");
    if (progress.org_pdf_downloaded) materials.push("組織向けガイド");
    if (progress.comparison_downloaded) materials.push("比較テンプレート");
    materialsEl.textContent = materials.length > 0 ? materials.join("、") : "なし";
  }
  const eventCountEl = document.querySelector("#dash-event-count");
  if (eventCountEl) eventCountEl.textContent = String(eventList.length);
  const levelResultEl = document.querySelector("#dash-level-result");
  if (levelResultEl) {
    const stored = readJson("diagnosis_result", null);
    if (stored && typeof stored.current_phase === "number") {
      levelResultEl.hidden = false;
      const levelEl = document.querySelector("#dash-level");
      if (levelEl) levelEl.textContent = stored.phase_label ?? "";
      const actionsEl = document.querySelector("#dash-level-actions");
      if (actionsEl) {
        actionsEl.innerHTML = "";
        (Array.isArray(stored.next_hints) ? stored.next_hints : []).forEach((action) => {
          const li = document.createElement("li");
          li.textContent = action;
          actionsEl.append(li);
        });
      }
    } else {
      levelResultEl.hidden = true;
    }
  }
}

let diagnosticStarted = false;

function selectInterest(interest) {
  if (!diagnosticStarted) {
    diagnosticStarted = true;
    track("diagnostic_started", { asset_id: "interest_selector", cta_id: "interest_direct" });
  }
  const previous = readJson("declared_interest", null);
  const promoted = promoteBySelfSelection(previous, interest);
  writeJson("declared_interest", promoted);
  updateApplyContext();
  const segments = readJson("eligible_segments", []);
  const selectedSegment = getEligibleSegments([interest])[0];
  const eligibleSegments = Array.isArray(segments) ? segments.filter((value) => typeof value === "string") : [];
  writeJson("eligible_segments", [...new Set([...eligibleSegments, selectedSegment])]);
  renderRoute(interest);
  track("interest_selected", { asset_id: "interest_selector", cta_id: `interest_${interest.toLowerCase()}` });
}

function download(name, type, content) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function saveConsent(analytics) {
  const current = getConsent();
  const persisted = writeJson("consent", { analytics, email: current.email, decided: true });
  document.querySelector("#consent-panel").hidden = true;
  if (analytics) {
    track("landing_viewed", { cta_id: "consent_accepted" });
    // 同意前に表示済みの共有結果 (?r=) のviewをここで補発。
    // trial_same_condition で共有sectionが閉じた後は補発しない (viewでなかったため)。
    if (sharedResultPhaseThisView !== null && !document.querySelector("#shared-result")?.hidden) {
      track("shared_result_viewed", { asset_id: "shared_result", cta_id: `r_P${sharedResultPhaseThisView}` });
    }
  } else {
    const removed = removeJson("events");
    return persisted && removed;
  }
  return persisted;
}

function initializeConsent() {
  const consent = getConsent();
  // 記事ページには consent-panel が無い (同意UIはLPのみ)。記事の article_viewed は
  // 同意ゲート外の最小計測 (trackArticleViewed)。LPの landing_viewed は同意ゲート内のまま。
  const consentCheckbox = document.querySelector("#analytics-consent");
  const consentPanel = document.querySelector("#consent-panel");
  if (consentCheckbox) consentCheckbox.checked = consent.analytics;
  if (consentPanel) consentPanel.hidden = consent.decided;
  if (campaign.articlePage) trackArticleViewed();
  else if (consent.analytics) track("landing_viewed");
}

function initializeReadingEvents() {
  const observed = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.75 && !observed.has(entry.target.id)) {
        observed.add(entry.target.id);
        if (entry.target.id === "frontier") {
          track("frontier_article_read_75", { asset_id: "frontier_article", cta_id: "article_scroll" });
        }
      }
    });
  }, { threshold: [0.75] });
  const frontier = document.querySelector("#frontier");
  if (frontier) observer.observe(frontier);

  // 仕様に宣言済みだったlevel_table_read_100の配線。frontierと同じ読了計測だが
  // 全表示が条件なので閾値のみ1にする。
  const levelTable = document.querySelector("#level-table");
  if (levelTable) {
    const fullObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 1 && !observed.has(entry.target.id)) {
          observed.add(entry.target.id);
          track("level_table_read_100", { asset_id: "level_table", cta_id: "level_table_scroll" });
        }
      });
    }, { threshold: [1] });
    fullObserver.observe(levelTable);
  }
}

// CTA「比較テンプレートを開く」(#comparisonアンカー経由) も着地時にworkflowを開く —
// 「開く」と約束した導線を2クリックにしない。カード内ボタン (open-comparison) と
// 同じ挙動・同じ計測イベントにする。
function openComparisonWorkflow() {
  const workflow = document.querySelector("#comparison-workflow");
  if (!workflow) return;
  workflow.hidden = false;
  document.querySelector("#comparison-theme")?.focus();
  track("comparison_template_viewed", { asset_id: "comparison_template", cta_id: "comparison_open" });
}

document.addEventListener("click", (event) => {
  const interestButton = event.target.closest("[data-interest]");
  if (interestButton) selectInterest(interestButton.dataset.interest);

  const diagnosticCta = event.target.closest('[data-cta-id="header_diagnostic"], [data-cta-id="hero_start"]');
  if (diagnosticCta) {
    setTimeout(() => document.querySelector("[data-interest]")?.focus(), 0);
  }

  // 結果CTAは既定のアンカー移動でフォーカスがBODYへ落ちるため、遷移後に着地先へ
  // 移す — 関心選択から次の行動までのTabを1回減らす (WP-CBW-004/005と同じ理由づけ)。
  // #newsletter は購読フォームのメール欄 (#email)、#comparison は直下のworkflow処理
  // (#comparison-theme)、それ以外 (#frontier/#organization/#purpose/#resources) は
  // 着地セクション自身 (tabindex="-1"]) へ。
  const routeLink = event.target.closest("#result-link");
  if (routeLink) {
    const routeHref = routeLink.getAttribute("href") || "";
    if (routeHref === "#newsletter") {
      setTimeout(() => document.querySelector("#email")?.focus(), 0);
    } else if (routeHref.startsWith("#") && routeHref !== "#comparison") {
      setTimeout(() => document.querySelector(routeHref)?.focus(), 0);
    }
  }

  // ヘッダーナビのアンカー (#purpose/#vision) も結果CTAと同様、既定のアンカー移動では
  // 着地要素が非フォーカス可能な場合 (#vision) にフォーカスがBODYへ落ちるため、遷移後に
  // 着地セクション (tabindex="-1"]) へ移す。ナビCTA (#diagnostic) は最初の関心選択肢へ
  // のフォーカス (上記diagnosticCta) を優先するため対象外。
  const navAnchor = event.target.closest('.site-header nav a[href^="#"]');
  if (navAnchor && !diagnosticCta) {
    const navHref = navAnchor.getAttribute("href") || "";
    if (navHref.startsWith("#")) {
      setTimeout(() => document.querySelector(navHref)?.focus(), 0);
    }
  }

  // モバイルの開閉ナビからリンクを選んだら閉じ、移動先の画面を見やすくする。
  const mobileNav = event.target.closest(".mobile-nav");
  if (navAnchor && mobileNav) mobileNav.open = false;

  // ブランドリンク (#top) も結果CTA・ヘッダーナビと同様、既定のアンカー移動では
  // 着地heroセクションが非フォーカス可能なためフォーカスがBODYへ落ちる。遷移後に
  // 着地セクション (tabindex="-1"]) へ移す (WP-CBW-006/007と同じ理由づけ)。
  // ヘッダーとフッターの両ブランドリンクを対象とする。
  const brandLink = event.target.closest('a.brand[href="#top"]');
  if (brandLink) {
    setTimeout(() => document.querySelector("#top")?.focus(), 0);
  }

  const tracked = event.target.closest("[data-track]");
  if (tracked) {
    if (tracked.dataset.track === "diagnostic_started") diagnosticStarted = true;
    track(tracked.dataset.track, {
      asset_id: tracked.closest("[data-asset-id]")?.dataset.assetId ?? "landing_page",
      cta_id: tracked.dataset.ctaId ?? "unspecified"
    });
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "open-comparison") openComparisonWorkflow();
  if (!action && event.target.closest('a[href="#comparison"]')) {
    openComparisonWorkflow();
    // アンカー移動は既定の断片ナビゲーションでフォーカスをBODYへ戻すため、
    // 移動後にテーマ入力欄へフォーカスを置き直す (WP-CBW-005 Result の観測対応)。
    setTimeout(() => document.querySelector("#comparison-theme")?.focus(), 0);
  }
  if (action === "complete-comparison") {
    const theme = document.querySelector("#comparison-theme").value.trim();
    const next = document.querySelector("#comparison-next").value.trim();
    if (!theme || !next) {
      document.querySelector("#comparison-status").textContent = "2つの項目を入力してください。入力内容は保存されません。";
      return;
    }
    track("comparison_template_completed", { asset_id: "comparison_template", cta_id: "comparison_complete" });
    download("connectivebyte-comparison.csv", "text/csv;charset=utf-8", `theme,next_step\n"${theme.replaceAll('"', '""')}","${next.replaceAll('"', '""')}"\n`);
    track("comparison_template_downloaded", { asset_id: "comparison_template", cta_id: "comparison_download" });
    document.querySelector("#comparison-status").textContent = "ダウンロードしました。入力内容は端末に保存していません。";
  }
  if (action === "download-org") {
    // 完成PDF (17-org-pdf生成・content/配信) を素のfileとして落とす。生成源は
    // scripts/build-org-pdf.mjs — app.js内での組み立てPDFは廃止 (2026-09-10 #4)。
    const link = document.createElement("a");
    link.href = "content/17-org-pdf/organization-guide.pdf";
    link.download = "connectivebyte-organization-guide.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    track("org_pdf_downloaded", { asset_id: "organization_brief", cta_id: "org_pdf_download" });
  }
  if (action === "save-consent") saveConsent(document.querySelector("#analytics-consent").checked);
  if (action === "reject-analytics") saveConsent(false);
  if (action === "show-consent") document.querySelector("#consent-panel").hidden = false;
  if (action === "submit-diagnosis") submitDiagnosis();
  if (action === "copy-share-url") {
    const input = document.querySelector("#share-url-input");
    input.select();
    const button = event.target.closest("[data-action]");
    // execCommand("copy")は成否をbooleanで返す。結果を見ずに成功表示しない
    // (憲法: 不明な結果を成功表示しない)。失敗時は選択済みURLの手動コピーを促す。
    const showCopyResult = (copied) => {
      const label = button.textContent;
      button.textContent = copied
        ? "コピーしました"
        : "コピーできませんでした。選択したURLを手動でコピーしてください。";
      setTimeout(() => { button.textContent = label; }, 1600);
    };
    const copyViaExecCommand = () => {
      try {
        return document.execCommand("copy") === true;
      } catch {
        return false;
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(input.value)
        .then(() => showCopyResult(true))
        .catch(() => showCopyResult(copyViaExecCommand()));
    } else {
      showCopyResult(copyViaExecCommand());
    }
  }
  if (action === "open-share-intent") {
    if (!shareState) return;
    track("x_intent_opened", { asset_id: "share_block", cta_id: `template_${shareState.template}` });
    window.open(share.buildIntentUrl(document.querySelector("#share-preview").value), "_blank", "noopener");
  }
  if (action === "download-share-card") {
    if (!shareState?.cardCanvas) return;
    // §19 result_card_created: カードは自動生成されるため、ユーザーが取得した時に発火
    track("result_card_created", { asset_id: "share_block", cta_id: "result_card" });
    shareState.cardCanvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "connectivebyte-result.png";
      link.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }
  if (action === "trial-same-condition") trialSameCondition();
  if (action === "submit-feedback") submitFeedback();
  if (action === "save-feedback-note") saveFeedbackNote();
  if (action === "save-result") saveResultText();
  if (action === "refresh-dashboard") renderDashboard();
  if (action === "open-comparison" || action === "complete-comparison" || action === "download-org") {
    setTimeout(renderDashboard, 0);
  }
});

const comparisonWorkflow = document.querySelector("#comparison-workflow");
// 比較テンプレworkflowもLP専用。記事ページでは import 時の例外を避ける。
if (comparisonWorkflow) {
comparisonWorkflow.querySelectorAll("input").forEach((input) => {
  input.addEventListener("input", () => {
    if (!comparisonWorkflow.dataset.started) {
      comparisonWorkflow.dataset.started = "true";
      track("comparison_template_started", { asset_id: "comparison_template", cta_id: "comparison_input" });
    }
  });
});
}

// 以下の登録form・共有draft系はLPにのみ存在する要素。記事ページでは省略されるため
// 要素が無いときはここで早期returnし、import時の例外を防ぐ (計測だけが目的の読込)。
if (document.querySelector("#newsletter-form")) {
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const emailInput = document.querySelector("#email");
  const explicitConsent = document.querySelector("#email-consent").checked;
  const status = document.querySelector("#newsletter-status");
  if (!emailInput.checkValidity() || !explicitConsent) {
    status.textContent = "有効なメールアドレスと明示同意が必要です。";
    return;
  }
  const payload = { email: emailInput.value.trim(), consent: true };
  // anonymous_idは匿名計測に同意済みのvisitorのみ関連付ける
  // (未同意なら新規生成しない — subscribe自体は明示同意があるため送れる)。
  if (getConsent().analytics) payload.anonymous_id = anonymousId();
  status.textContent = "登録を送信しています…";
  fetch(SUBSCRIBE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).then((response) => {
    if (response.status !== 202) throw new Error(`subscribe_rejected_${response.status}`);
    const current = getConsent();
    writeJson("consent", { analytics: current.analytics, email: true, decided: true });
    track("newsletter_subscribed", { asset_id: "newsletter", cta_id: "newsletter_submit" });
    writeJson("newsletter_registered", { email_registered: true, at: new Date().toISOString() });
    emailInput.value = "";
    document.querySelector("#email-consent").checked = false;
    status.textContent = "登録を受け付けました。アドレスへ確認メールを送りました — 本文内のリンクをクリックすると購読が確定します（迷惑メールフォルダもご確認ください）。診断は詳細版（12問）に切り替わります。";
    refreshDiagnosticQuestions();
  }).catch(() => {
    status.textContent = "登録できませんでした。通信状況を確認して、もう一度お試しください。";
  });
});
}

// 実施支援 申込form。email (PII) は /apply (applications表) へ。declared_interestは
// 端末に既にある値だけを付ける — 申込form自体は5択を要求しない。記事ページなど
// formが無い面では何もしない (selectInterestからの呼び出しはnull safe)。
function updateApplyContext() {
  const applyContext = document.querySelector("#apply-context");
  if (!applyContext) return;
  const declared = readJson("declared_interest", null);
  const route = getInterestRoute(declared);
  if (!route) return;
  document.querySelector("#apply-interest").textContent = `${declared}（${route.eyebrow}）`;
  applyContext.hidden = false;
}

if (document.querySelector("#apply-form")) {
  updateApplyContext();
  document.querySelector("#apply-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const emailInput = document.querySelector("#apply-email");
    const noteInput = document.querySelector("#apply-note");
    const status = document.querySelector("#apply-status");
    if (!emailInput.checkValidity() || !document.querySelector("#apply-consent").checked) {
      status.textContent = "有効なメールアドレスと同意の確認が必要です。";
      return;
    }
    const payload = { email: emailInput.value.trim(), consent: true };
    const note = noteInput.value.trim();
    if (note) payload.note = note;
    const declared = readJson("declared_interest", null);
    if (getInterestRoute(declared)) payload.interest = declared;
    if (getConsent().analytics) payload.anonymous_id = anonymousId();
    status.textContent = "申込を送信しています…";
    fetch(APPLY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then((response) => {
      if (response.status !== 202) throw new Error(`apply_rejected_${response.status}`);
      track("apply_submitted", { asset_id: "apply_form", cta_id: "apply_submit" });
      emailInput.value = "";
      noteInput.value = "";
      document.querySelector("#apply-consent").checked = false;
      status.textContent = "申込を受け付けました。このアドレス宛に返信します — 数日お待ちください。";
    }).catch(() => {
      status.textContent = "申込を送れませんでした。通信状況を確認して、もう一度お試しください。";
    });
  });
}

const restoredInterest = readJson("declared_interest", null);
if (!campaign.articlePage && document.querySelector("#route-result") && getInterestRoute(restoredInterest)) {
  renderRoute(restoredInterest, false);
}
if (document.querySelector("#share-free-text")) {
  document.querySelectorAll("input[name=share-template]").forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelector("#share-free-text").hidden = currentShareTemplate() !== "free";
      if (radio.checked) {
        track("share_template_selected", { asset_id: "share_block", cta_id: `template_${radio.value}` });
        regenerateShareDraft({ announce: true });
      }
    });
  });
  document.querySelector("#share-free-text").addEventListener("input", () => regenerateShareDraft());
}
initializeSharedResult();
initializeConsent();
initializeReadingEvents();
renderDashboard();

export { readJson, writeJson, removeJson, flushEvents, renderDashboard, saveConsent, track };
