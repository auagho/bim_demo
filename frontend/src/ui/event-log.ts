import type { EventLogEntry } from "../ems/types";

let _logEl: HTMLElement | null = null;
const _entries: EventLogEntry[] = [];
const MAX_ENTRIES = 100;

export function initEventLog(container: HTMLElement) {
  _logEl = document.createElement("div");
  _logEl.id = "event-log";
  _logEl.innerHTML = `
    <div class="log-header">
      <h4>이벤트 로그</h4>
      <button class="log-clear-btn" id="log-clear">지우기</button>
    </div>
    <div class="log-body" id="log-body"></div>
  `;
  container.appendChild(_logEl);

  _logEl.querySelector("#log-clear")?.addEventListener("click", () => {
    _entries.length = 0;
    render();
  });
}

export function addLogEntry(
  message: string,
  type: EventLogEntry["type"] = "info"
) {
  const entry: EventLogEntry = { timestamp: new Date(), message, type };
  _entries.unshift(entry);
  if (_entries.length > MAX_ENTRIES) _entries.pop();
  render();
}

function render() {
  if (!_logEl) return;
  const body = _logEl.querySelector("#log-body");
  if (!body) return;

  body.innerHTML = _entries
    .map((e) => {
      const time = e.timestamp.toLocaleTimeString("ko-KR");
      return `<div class="log-entry log-${e.type}"><span class="log-time">${time}</span> ${e.message}</div>`;
    })
    .join("");
}
