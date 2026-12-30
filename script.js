/*
 * Googleスプレッドシート連携設定
 * SHEET_CSV_URL に公開したシートのCSV URLを設定してください。
 * URLが空欄の場合は、下のサンプルデータを表示します。
 */
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ3R_Wd0Y1h9oIUlKOuQaWWl16TeA1r13q7xQJq3bGKMzI84SROjKVv1QdKowt8kgOuxmLk3qZPTdiI/pub?output=csv";

const SAMPLE_EVENTS = [
  { date: "2027-01-12", title: "キャンテスト vol.251", time: "開場 18:30 / 開演 19:00", venue: "新宿", price: "料金：主催者情報をご確認ください", url: "" },
  { date: "2027-01-20", title: "出演ライブ（サンプル）", time: "開演 19:30", venue: "中野", price: "料金：未定", url: "" }
];

let events = [];
let displayedMonth = new Date();
displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1);

function parseCSV(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (c === '"' && quoted && next === '"') { cell += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (c === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && next === "\n") i++;
      row.push(cell); cell = "";
      if (row.some(v => v.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows.shift().map(h => h.trim().toLowerCase());
  return rows.map(values => Object.fromEntries(headers.map((h, i) => [h, (values[i] || "").trim()])));
}

function normalizeEvent(item) {
  return {
    date: item.date || item.日付 || "",
    title: item.title || item.ライブ名 || "",
    openingTime: item.openingtime || item.開場時間 || "",
    startTime: item.starttime || item.開演時間 || "",
    venue: item.venue || item.会場 || "",
    price: item.price || item.料金 || "",
    url: (() => {
  let value = (item.url || item.予約url || item.予約URL || "").trim();
  if (value && !/^https?:\/\//i.test(value)) {
    value = "https://" + value;
  }
  return value;
})()
  };
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function dateKey(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function eventsByDate() {
  const map = {};
  events.forEach(e => { if (e.date && e.title) (map[e.date] ||= []).push(e); });
  return map;
}

function renderCalendar() {
  const calendar = document.getElementById("calendar");
  const year = displayedMonth.getFullYear(), month = displayedMonth.getMonth();
  document.getElementById("month-label").textContent = `${year}年${month + 1}月`;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const map = eventsByDate();
  const today = new Date();
  const cells = [];
  ["日", "月", "火", "水", "木", "金", "土"].forEach(day => {
    cells.push(`<div class="weekday">${day}</div>`);
  });
  for (let i = 0; i < 42; i++) {
    let day, cellMonth = month, cellYear = year, other = false;
    if (i < firstDay) { day = prevMonthDays - firstDay + i + 1; cellMonth--; other = true; }
    else if (i >= firstDay + daysInMonth) { day = i - firstDay - daysInMonth + 1; cellMonth++; other = true; }
    else day = i - firstDay + 1;
    if (cellMonth < 0) { cellMonth = 11; cellYear--; }
    if (cellMonth > 11) { cellMonth = 0; cellYear++; }
    const key = dateKey(cellYear, cellMonth, day);
    const dayEvents = map[key] || [];
    const isToday = cellYear === today.getFullYear() && cellMonth === today.getMonth() && day === today.getDate();
    const classes = ["calendar-day", other ? "other-month" : "", isToday ? "today" : "", dayEvents.length ? "has-event" : ""].filter(Boolean).join(" ");
    // カレンダー上には、その日の最初のライブタイトルだけを表示
      const indicator = dayEvents.length
        ? `<span class="event-indicator" title="${escapeHTML(dayEvents[0].title)}">${escapeHTML(dayEvents[0].title)}</span>`
        : "";
    cells.push(`<button type="button" class="${classes}" ${dayEvents.length ? `data-date="${key}" aria-label="${key} 出演予定${dayEvents.length}件"` : "disabled"}><span class="day-number">${day}</span>${indicator}</button>`);
  }
  calendar.innerHTML = cells.join("");
  calendar.querySelectorAll("[data-date]").forEach(button => button.addEventListener("click", () => openModal(button.dataset.date, map[button.dataset.date])));
}

function openModal(date, dayEvents) {
  const d = new Date(date + "T00:00:00");
  const weekday = ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
  document.getElementById("modal-date").textContent = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${weekday}）`;
  document.getElementById("modal-events").innerHTML = dayEvents.map(e => {
    const details = [
  e.openingTime ? `開場時間：${e.openingTime}` : "",
  e.startTime ? `開演時間：${e.startTime}` : "",
  e.venue,
  e.price
].filter(Boolean).map(v => `<p>${escapeHTML(v)}</p>`).join("");
    const link = e.url ? `<a class="detail-link" href="${escapeHTML(e.url)}" target="_blank" rel="noopener noreferrer">詳細・チケット予約</a>` : `<span class="no-link">予約リンクはありません</span>`;
    return `<article class="event-detail"><h3>${escapeHTML(e.title)}</h3>${details}${link}</article>`;
  }).join("");
  const modal = document.getElementById("event-modal");
  modal.classList.add("open"); modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}
function closeModal() {
  const modal = document.getElementById("event-modal");
  modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
document.getElementById("prev-month").addEventListener("click", () => { displayedMonth.setMonth(displayedMonth.getMonth() - 1); renderCalendar(); });
document.getElementById("next-month").addEventListener("click", () => { displayedMonth.setMonth(displayedMonth.getMonth() + 1); renderCalendar(); });

async function loadEvents() {
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("updated").textContent = `最終表示：${new Date().toLocaleDateString("ja-JP")}`;
  if (!SHEET_CSV_URL) {
    events = SAMPLE_EVENTS;
    document.getElementById("status").textContent = "※現在はサンプル情報を表示しています。公開前に差し替えてください。";
  } else {
    try {
      const response = await fetch(SHEET_CSV_URL, { cache: "no-store" });
      if (!response.ok) throw new Error("CSVの取得に失敗しました");
      events = parseCSV(await response.text()).map(normalizeEvent);
      document.getElementById("status").textContent = "";
    } catch (error) {
      events = [];
      document.getElementById("status").textContent = "出演情報を読み込めませんでした。時間をおいて再度ご確認ください。";
      console.error(error);
    }
  }
  renderCalendar();
}
loadEvents();
