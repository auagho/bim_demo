import * as THREE from "three";
import type { EquipmentStatus } from "../ems/types";
import { fetchEquipmentStatus } from "../ems/api";
import { worldToScreen } from "../viewer/highlighter";
import { getWorld } from "../viewer/setup";

let _floatingEl: HTMLElement | null = null;
let _viewerContainer: HTMLElement | null = null;
let _worldPos: THREE.Vector3 | null = null;
let _fixedMode = false;
let _visible = false;
let _rafId: number | null = null;

export function initFloatingInfo(viewerContainer: HTMLElement) {
  _viewerContainer = viewerContainer;

  _floatingEl = document.createElement("div");
  _floatingEl.id = "floating-info";
  _floatingEl.classList.add("floating-hidden");
  viewerContainer.appendChild(_floatingEl);

  trackCameraMovement();
}

function trackCameraMovement() {
  const world = getWorld();
  world.camera.controls.addEventListener("update", () => {
    if (_visible && _worldPos && !_fixedMode && _viewerContainer && _floatingEl) {
      updateScreenPosition();
    }
  });
}

function updateScreenPosition() {
  if (!_viewerContainer || !_floatingEl) return;

  if (_fixedMode) {
    positionAtCenter();
    return;
  }

  if (!_worldPos) return;

  const screen = worldToScreen(_worldPos, _viewerContainer);
  if (!screen) {
    _floatingEl.style.opacity = "0";
    return;
  }

  const rect = _viewerContainer.getBoundingClientRect();
  const elW = _floatingEl.offsetWidth;
  const elH = _floatingEl.offsetHeight;

  let left = screen.x + 16;
  let top = screen.y - elH / 2;

  if (left + elW > rect.width - 8) left = screen.x - elW - 16;
  if (top < 8) top = 8;
  if (top + elH > rect.height - 8) top = rect.height - elH - 8;

  _floatingEl.style.left = `${left}px`;
  _floatingEl.style.top = `${top}px`;
  _floatingEl.style.opacity = "1";
}

function positionAtCenter() {
  if (!_floatingEl || !_viewerContainer) return;
  const rect = _viewerContainer.getBoundingClientRect();
  const elW = _floatingEl.offsetWidth;
  const elH = _floatingEl.offsetHeight;
  _floatingEl.style.left = `${(rect.width - elW) / 2}px`;
  _floatingEl.style.top = `${(rect.height - elH) / 2}px`;
  _floatingEl.style.opacity = "1";
}

export async function showFloatingInfo(
  tag: string,
  worldPos: THREE.Vector3 | null
) {
  if (!_floatingEl || !_viewerContainer) return;

  _fixedMode = worldPos === null;
  _worldPos = worldPos ? worldPos.clone() : null;
  _visible = true;
  _floatingEl.classList.remove("floating-hidden");

  _floatingEl.innerHTML = `
    <div class="floating-body">
      <div class="floating-loading">로딩 중...</div>
    </div>
  `;

  if (_fixedMode) {
    positionAtCenter();
  } else {
    updateScreenPosition();
  }

  try {
    const status = await fetchEquipmentStatus(tag);
    if (!_visible) return;
    renderFloating(status);
    if (_fixedMode) {
      requestAnimationFrame(() => positionAtCenter());
    } else {
      updateScreenPosition();
    }
  } catch {
    if (!_visible) return;
    _floatingEl.innerHTML = `
      <div class="floating-body">
        <div class="floating-error">데이터 조회 실패</div>
      </div>
    `;
  }
}

export function hideFloatingInfo() {
  _visible = false;
  _worldPos = null;
  if (_floatingEl) {
    _floatingEl.classList.add("floating-hidden");
  }
  if (_rafId) {
    cancelAnimationFrame(_rafId);
    _rafId = null;
  }
}

function renderFloating(s: EquipmentStatus) {
  if (!_floatingEl) return;

  const statusClass = s.alarm ? "alarm" : s.running ? "running" : "stopped";
  const statusText = s.alarm
    ? `⚠️ ${s.alarm_message}`
    : s.running
      ? "✅ 운전중"
      : "⏹ 정지";

  const icon = getTypeIcon(s.equipment_type);

  _floatingEl.innerHTML = `
    <div class="floating-body">
      <button class="floating-close" id="floating-close">&times;</button>
      <div class="floating-title">
        <span class="floating-icon">${icon}</span>
        <div>
          <div class="floating-name">${s.name}</div>
          <div class="floating-meta">${s.equipment_type} · ${s.floor}</div>
        </div>
      </div>
      <div class="floating-status ${statusClass}">${statusText}</div>
      <div class="floating-data">
        ${s.supply_temp !== null ? `<div class="fdata-row"><span>급기</span><span>${s.supply_temp}°C</span></div>` : ""}
        ${s.return_temp !== null ? `<div class="fdata-row"><span>환기</span><span>${s.return_temp}°C</span></div>` : ""}
        ${s.set_temp !== null ? `<div class="fdata-row"><span>설정</span><span>${s.set_temp}°C</span></div>` : ""}
        <div class="fdata-row"><span>전력</span><span>${s.power_kw} kW</span></div>
      </div>
    </div>
    <div class="floating-arrow"></div>
  `;

  _floatingEl.querySelector("#floating-close")?.addEventListener("click", (e) => {
    e.stopPropagation();
    hideFloatingInfo();
  });
}

function getTypeIcon(type: string): string {
  switch (type) {
    case "AHU": return "🌀";
    case "CHILLER": return "❄️";
    case "PUMP": return "💧";
    case "BOILER": return "🔥";
    case "FAN": return "🌬️";
    case "SENSOR": return "📡";
    default: return "⚙️";
  }
}
