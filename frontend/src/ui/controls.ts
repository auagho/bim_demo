import { resetView } from "../viewer/setup";

let _controlsEl: HTMLElement | null = null;
let _guideEl: HTMLElement | null = null;

type LoadCallback = (url: string) => Promise<void>;

let _onLoad: LoadCallback | null = null;

function showGuide() {
  if (_guideEl) {
    _guideEl.classList.remove("guide-hidden");
  }
}

function hideGuide() {
  if (_guideEl) {
    _guideEl.classList.add("guide-hidden");
  }
}

export function initControls(container: HTMLElement) {
  _controlsEl = document.createElement("div");
  _controlsEl.id = "toolbar";
  _controlsEl.innerHTML = `
    <div class="toolbar-inner">
      <span class="toolbar-title">BIM EMS Demo</span>
      <div class="toolbar-actions">
        <button class="btn btn-reset" id="btn-reset-view" title="초기 시점으로 복귀">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 1 3 6.9"/><polyline points="3 22 3 12 13 12"/></svg>
          뷰 초기화
        </button>
        <button class="btn btn-reset" id="btn-show-guide" title="조작 가이드 보기">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          조작 가이드
        </button>
        <button class="btn btn-load" id="btn-load-sample">샘플 IFC 로드</button>
        <label class="btn btn-upload" for="ifc-upload">IFC 업로드</label>
        <input type="file" id="ifc-upload" accept=".ifc" style="display:none" />
      </div>
    </div>
  `;
  container.appendChild(_controlsEl);

  _controlsEl.querySelector("#btn-reset-view")?.addEventListener("click", () => {
    resetView();
  });

  _controlsEl.querySelector("#btn-show-guide")?.addEventListener("click", () => {
    showGuide();
  });

  _controlsEl.querySelector("#btn-load-sample")?.addEventListener("click", async () => {
    if (_onLoad) {
      const btn = _controlsEl!.querySelector("#btn-load-sample") as HTMLButtonElement;
      btn.textContent = "로딩 중...";
      btn.disabled = true;
      try {
        await _onLoad("/models/sample.ifc");
        btn.textContent = "로드 완료";
      } catch {
        btn.textContent = "로드 실패";
        btn.disabled = false;
      }
    }
  });

  _controlsEl.querySelector("#ifc-upload")?.addEventListener("change", async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file || !_onLoad) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/ifc/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      await _onLoad(`/api/ifc/${data.filename}`);
    } catch (err) {
      console.error("Upload error:", err);
    }
  });
}

export function onLoadIfc(cb: LoadCallback) {
  _onLoad = cb;
}

export function initViewerGuide(viewerContainer: HTMLElement) {
  const guide = document.createElement("div");
  guide.id = "viewer-guide";
  _guideEl = guide;

  guide.innerHTML = `
    <div class="guide-content">
      <div class="guide-row">
        <div class="guide-key">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
        </div>
        <div class="guide-desc">
          <strong>좌클릭 + 드래그</strong>
          <span>모델 회전 (Orbit)</span>
        </div>
      </div>
      <div class="guide-row">
        <div class="guide-key">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="4"/><line x1="12" y1="7" x2="12" y2="11"/></svg>
        </div>
        <div class="guide-desc">
          <strong>스크롤 (휠)</strong>
          <span>줌 인 / 줌 아웃</span>
        </div>
      </div>
      <div class="guide-row">
        <div class="guide-key">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="3" width="12" height="18" rx="4"/><circle cx="15" cy="9" r="1.5" fill="currentColor"/></svg>
        </div>
        <div class="guide-desc">
          <strong>우클릭 + 드래그</strong>
          <span>화면 이동 (Pan)</span>
        </div>
      </div>
      <div class="guide-row">
        <div class="guide-key">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 15l-2 5L9 9l11 4-5 2z"/></svg>
        </div>
        <div class="guide-desc">
          <strong>좌클릭</strong>
          <span>객체 선택</span>
        </div>
      </div>
      <div class="guide-tip">
        길을 잃으면 상단 <strong>뷰 초기화</strong> 버튼을 누르세요
      </div>
      <button class="guide-dismiss" id="guide-dismiss">확인</button>
    </div>
  `;
  viewerContainer.appendChild(guide);

  guide.querySelector("#guide-dismiss")?.addEventListener("click", () => {
    hideGuide();
  });
}
