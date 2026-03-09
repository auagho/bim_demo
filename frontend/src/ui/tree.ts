import type { MappingEntry } from "../ems/types";
import { getMappings } from "../ems/mapping";

type TreeSelectCallback = (mapping: MappingEntry) => void;

let _treeEl: HTMLElement | null = null;
let _onSelect: TreeSelectCallback | null = null;

export function initTree(container: HTMLElement) {
  _treeEl = document.createElement("div");
  _treeEl.id = "equipment-tree";
  _treeEl.innerHTML = `
    <div class="tree-header">
      <h3>설비 목록</h3>
      <input type="text" id="tree-search" placeholder="검색..." />
    </div>
    <div class="tree-body" id="tree-body">
      <div class="tree-placeholder">IFC 파일을 로드하면<br/>설비 목록이 표시됩니다</div>
    </div>
  `;
  container.appendChild(_treeEl);

  _treeEl.querySelector("#tree-search")?.addEventListener("input", (e) => {
    const query = (e.target as HTMLInputElement).value.toLowerCase();
    filterTree(query);
  });
}

export function onTreeSelect(cb: TreeSelectCallback) {
  _onSelect = cb;
}

export function renderTree() {
  if (!_treeEl) return;
  const body = _treeEl.querySelector("#tree-body");
  if (!body) return;

  const mappings = getMappings();

  if (mappings.length === 0) {
    body.innerHTML = `<div class="tree-placeholder">IFC 파일을 로드하면<br/>설비 목록이 표시됩니다</div>`;
    return;
  }

  const groups = new Map<string, MappingEntry[]>();
  for (const m of mappings) {
    const key = m.equipment_type;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(m);
  }

  body.innerHTML = Array.from(groups.entries())
    .map(
      ([type, items]) => `
        <div class="tree-floor">
          <div class="tree-floor-label">
            ${getIcon(type)} ${type}
            <span class="tree-badge">${items.length}</span>
          </div>
          ${items
            .map(
              (item) =>
                `<button class="tree-item" data-tag="${item.ems_tag}" title="${item.name} (ID: ${item.express_id})">
                  <span class="tree-item-name">${item.name}</span>
                  <span class="tree-item-type">${item.ifc_type}</span>
                </button>`
            )
            .join("")}
        </div>
      `
    )
    .join("");

  body.querySelectorAll(".tree-item").forEach((el) => {
    el.addEventListener("click", () => {
      const tag = el.getAttribute("data-tag");
      if (!tag) return;
      const mapping = getMappings().find((m) => m.ems_tag === tag);
      if (mapping && _onSelect) {
        body
          .querySelectorAll(".tree-item")
          .forEach((i) => i.classList.remove("active"));
        el.classList.add("active");
        _onSelect(mapping);
      }
    });
  });
}

function filterTree(query: string) {
  if (!_treeEl) return;
  const items = _treeEl.querySelectorAll(".tree-item");
  items.forEach((el) => {
    const name =
      el.querySelector(".tree-item-name")?.textContent?.toLowerCase() ?? "";
    const type =
      el.querySelector(".tree-item-type")?.textContent?.toLowerCase() ?? "";
    const visible = name.includes(query) || type.includes(query);
    (el as HTMLElement).style.display = visible ? "" : "none";
  });
}

function getIcon(type: string): string {
  switch (type.toUpperCase()) {
    case "AHU":
      return "🌀";
    case "CHILLER":
      return "❄️";
    case "PUMP":
      return "💧";
    case "BOILER":
      return "🔥";
    case "FAN":
      return "🌬️";
    case "SENSOR":
      return "📡";
    case "TERMINAL":
      return "🔌";
    case "PIPE":
      return "🔧";
    case "FITTING":
      return "⚙️";
    case "VALVE":
      return "🔶";
    case "TANK":
      return "🛢️";
    case "FILTER":
      return "🧹";
    default:
      return "📦";
  }
}
