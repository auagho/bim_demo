import type { EquipmentStatus } from "../ems/types";
import { fetchEquipmentStatus, sendCommand } from "../ems/api";
import { addLogEntry } from "./event-log";

let _panelEl: HTMLElement | null = null;
let _currentTag: string | null = null;
let _refreshInterval: ReturnType<typeof setInterval> | null = null;

export function initPanel(container: HTMLElement) {
  _panelEl = document.createElement("div");
  _panelEl.id = "equipment-panel";
  _panelEl.innerHTML = `
    <div class="panel-header">
      <h3>설비 정보</h3>
    </div>
    <div class="panel-body">
      <p class="panel-placeholder">3D 모델에서 설비를 클릭하세요</p>
    </div>
  `;
  container.appendChild(_panelEl);
}

export function showEquipmentInfo(tag: string) {
  _currentTag = tag;
  refreshPanel();

  if (_refreshInterval) clearInterval(_refreshInterval);
  _refreshInterval = setInterval(refreshPanel, 3000);
}

export function clearPanel() {
  _currentTag = null;
  if (_refreshInterval) {
    clearInterval(_refreshInterval);
    _refreshInterval = null;
  }
  if (_panelEl) {
    const body = _panelEl.querySelector(".panel-body");
    if (body) {
      body.innerHTML = `<p class="panel-placeholder">3D 모델에서 설비를 클릭하세요</p>`;
    }
  }
}

async function refreshPanel() {
  if (!_currentTag || !_panelEl) return;

  try {
    const status = await fetchEquipmentStatus(_currentTag);
    renderStatus(status);
  } catch {
    const body = _panelEl.querySelector(".panel-body");
    if (body) {
      body.innerHTML = `<p class="panel-error">데이터 조회 실패</p>`;
    }
  }
}

function renderStatus(s: EquipmentStatus) {
  if (!_panelEl) return;
  const body = _panelEl.querySelector(".panel-body");
  if (!body) return;

  const statusClass = s.alarm ? "alarm" : s.running ? "running" : "stopped";
  const statusText = s.alarm
    ? `경보: ${s.alarm_message}`
    : s.running
      ? "운전중"
      : "정지";

  body.innerHTML = `
    <div class="equip-info">
      <div class="equip-name">${s.name}</div>
      <div class="equip-meta">${s.equipment_type} | ${s.floor}</div>
      <div class="equip-status ${statusClass}">${statusText}</div>
      
      <div class="equip-data">
        ${s.supply_temp !== null ? `<div class="data-row"><span>급기온도</span><span>${s.supply_temp}°C</span></div>` : ""}
        ${s.return_temp !== null ? `<div class="data-row"><span>환기온도</span><span>${s.return_temp}°C</span></div>` : ""}
        ${s.set_temp !== null ? `<div class="data-row"><span>설정온도</span><span>${s.set_temp}°C</span></div>` : ""}
        <div class="data-row"><span>전력</span><span>${s.power_kw} kW</span></div>
      </div>

      <div class="equip-controls">
        <button class="btn btn-start" id="btn-start" ${s.running ? "disabled" : ""}>기동</button>
        <button class="btn btn-stop" id="btn-stop" ${!s.running ? "disabled" : ""}>정지</button>
      </div>

      ${
        s.set_temp !== null
          ? `
      <div class="temp-control">
        <label>설정온도 변경</label>
        <div class="temp-input-row">
          <input type="number" id="set-temp-input" value="${s.set_temp}" step="0.5" min="15" max="30" />
          <button class="btn btn-temp" id="btn-set-temp">적용</button>
        </div>
      </div>
      `
          : ""
      }
    </div>
  `;

  body.querySelector("#btn-start")?.addEventListener("click", async () => {
    if (!_currentTag) return;
    try {
      const res = await sendCommand(_currentTag, { command: "START" });
      addLogEntry(res.message, "success");
      refreshPanel();
    } catch {
      addLogEntry(`${s.name} 기동 명령 실패`, "error");
    }
  });

  body.querySelector("#btn-stop")?.addEventListener("click", async () => {
    if (!_currentTag) return;
    try {
      const res = await sendCommand(_currentTag, { command: "STOP" });
      addLogEntry(res.message, "success");
      refreshPanel();
    } catch {
      addLogEntry(`${s.name} 정지 명령 실패`, "error");
    }
  });

  body.querySelector("#btn-set-temp")?.addEventListener("click", async () => {
    if (!_currentTag) return;
    const input = body.querySelector("#set-temp-input") as HTMLInputElement;
    const value = parseFloat(input.value);
    if (isNaN(value)) return;
    try {
      const res = await sendCommand(_currentTag, {
        command: "SET_TEMP",
        value,
      });
      addLogEntry(res.message, "success");
      refreshPanel();
    } catch {
      addLogEntry(`${s.name} 설정온도 변경 실패`, "error");
    }
  });
}
