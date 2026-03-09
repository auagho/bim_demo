import { initScene } from "./viewer/setup";
import { setupIfcLoader, loadIfcFromUrl } from "./viewer/ifc-loader";
import {
  setupClickHandler,
  onEquipmentSelect,
  focusOnExpressId,
  findAndHighlightByExpressId,
  setActiveModel,
} from "./viewer/highlighter";
import { extractEquipmentFromModel } from "./viewer/ifc-extractor";
import { updateMappings, fetchMappings } from "./ems/api";
import { setMappings, findByExpressId } from "./ems/mapping";
import { initPanel, showEquipmentInfo, clearPanel } from "./ui/panel";
import { initEventLog, addLogEntry } from "./ui/event-log";
import { initTree, onTreeSelect, renderTree } from "./ui/tree";
import { initControls, onLoadIfc, initViewerGuide } from "./ui/controls";
import {
  initFloatingInfo,
  showFloatingInfo,
  hideFloatingInfo,
} from "./ui/floating-info";

import "./style.css";

async function main() {
  const appEl = document.getElementById("app");
  if (!appEl) throw new Error("No #app element found");

  appEl.innerHTML = `
    <div id="toolbar-container"></div>
    <div id="main-layout">
      <div id="left-panel"></div>
      <div id="viewer-container"></div>
      <div id="right-panel"></div>
    </div>
    <div id="bottom-panel"></div>
  `;

  const toolbarContainer = document.getElementById("toolbar-container")!;
  const leftPanel = document.getElementById("left-panel")!;
  const viewerContainer = document.getElementById("viewer-container")!;
  const rightPanel = document.getElementById("right-panel")!;
  const bottomPanel = document.getElementById("bottom-panel")!;

  initControls(toolbarContainer);
  initTree(leftPanel);
  initPanel(rightPanel);
  initEventLog(bottomPanel);

  addLogEntry("시스템 초기화 중...", "info");

  await initScene(viewerContainer);
  await setupIfcLoader();
  setupClickHandler();
  initViewerGuide(viewerContainer);
  initFloatingInfo(viewerContainer);

  addLogEntry("3D 뷰어 초기화 완료", "success");

  renderTree();

  onEquipmentSelect(async (expressId) => {
    if (expressId === null) {
      clearPanel();
      hideFloatingInfo();
      return;
    }

    const mapping = findByExpressId(expressId);
    if (mapping) {
      showEquipmentInfo(mapping.ems_tag);
      addLogEntry(`설비 선택: ${mapping.name} (${mapping.ems_tag})`, "info");

      const center = await findAndHighlightByExpressId(mapping.express_id);
      showFloatingInfo(mapping.ems_tag, center);
    } else {
      clearPanel();
      hideFloatingInfo();
      addLogEntry(`객체 선택 (ID: ${expressId}) - 매핑 없음`, "info");
    }
  });

  onTreeSelect(async (mapping) => {
    showEquipmentInfo(mapping.ems_tag);
    addLogEntry(`설비 선택: ${mapping.name} (${mapping.ems_tag})`, "info");

    const worldPos = await focusOnExpressId(mapping.express_id);
    showFloatingInfo(mapping.ems_tag, worldPos);

    if (!worldPos) {
      addLogEntry(
        `${mapping.name}: 3D 위치를 찾을 수 없습니다`,
        "warning"
      );
    }
  });

  onLoadIfc(async (url: string) => {
    addLogEntry(`IFC 파일 로드 시작: ${url.split("/").pop()}`, "info");
    try {
      const model = await loadIfcFromUrl(url);
      addLogEntry("IFC 모델 로드 완료", "success");

      setActiveModel(model);

      addLogEntry("IFC에서 설비 요소 추출 중...", "info");
      const equipment = await extractEquipmentFromModel(model);
      addLogEntry(`${equipment.length}개 MEP 요소 발견`, "success");

      if (equipment.length > 0) {
        try {
          await updateMappings(equipment);
          const mappings = await fetchMappings();
          setMappings(mappings);
          renderTree();
          addLogEntry(
            `설비 매핑 ${mappings.length}건 등록 완료 - 좌측 목록에서 클릭하세요`,
            "success"
          );
        } catch {
          setMappings(equipment);
          renderTree();
          addLogEntry(
            "백엔드 매핑 등록 실패 - 로컬 데이터로 표시합니다",
            "warning"
          );
        }
      }
    } catch (err) {
      addLogEntry(`IFC 로드 실패: ${err}`, "error");
      throw err;
    }
  });
}

main().catch((err) => {
  console.error("App initialization failed:", err);
});
