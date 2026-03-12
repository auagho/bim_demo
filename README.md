# BIM EMS 3D Demo

IFC(BIM) 파일을 웹 브라우저에서 3D로 시각화하고, MEP 설비를 자동 탐색하여 Mock EMS 데이터 조회 및 모의 제어가 가능한 데모 애플리케이션입니다.

> 백엔드 없이 프론트엔드만으로 동작하며, GitHub Pages에서 바로 확인할 수 있습니다.

## 라이브 데모

**[https://\<username\>.github.io/bim_demo/]()**

(GitHub Pages 배포 후 위 URL에서 접속 가능)

## 주요 기능

- **IFC 3D 뷰어** - IFC 파일을 로드하여 웹에서 3D 모델을 실시간 렌더링
- **MEP 설비 자동 추출** - IFC 파일 내 배관, 터미널, 피팅, 컨트롤러 등 MEP 요소를 자동 탐색하여 설비 목록 생성
- **설비 3D 하이라이트** - 설비 클릭 시 해당 위치로 카메라 이동 + 초록색 하이라이트 + 플로팅 정보 팝업
- **Mock EMS 연동** - 각 설비의 운전 상태, 온도, 전력 등 시뮬레이션 데이터 조회 (프론트엔드 인메모리)
- **모의 제어** - 기동/정지, 설정온도 변경 등 설비 제어 명령 전송
- **뷰 컨트롤** - 3D 회전/줌/팬, 뷰 초기화, 조작 가이드 오버레이

## 기술 스택

| 구분 | 기술 |
|------|------|
| **Frontend** | Vite 7 + TypeScript, Three.js, `@thatopen/components`, `web-ifc` |
| **3D 엔진** | That Open Engine (FragmentsModel 기반 LOD 렌더링) |
| **IFC 파싱** | web-ifc (WebAssembly), FragmentsModel API |
| **EMS 시뮬레이션** | 프론트엔드 인메모리 Mock (백엔드 불필요) |
| **배포** | GitHub Pages + GitHub Actions |

## 로컬 실행 방법

### 사전 요구사항

- **Node.js** 18 이상 (권장: 20+)

### 실행

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속하면 됩니다. 백엔드 서버 없이 프론트엔드만으로 동작합니다.

## 사용 방법

1. **IFC 로드** - 상단 툴바의 "샘플 IFC 로드" 클릭 (Duplex MEP 샘플 모델 자동 로드)
2. **설비 자동 탐색** - IFC 내 MEP 요소가 자동 추출되어 좌측 설비 목록에 카테고리별로 표시
3. **설비 선택** - 좌측 트리에서 설비 클릭 → 3D 모델에서 해당 설비 하이라이트 + 카메라 자동 이동
4. **정보 확인** - 플로팅 팝업과 우측 패널에서 운전 상태, 온도, 전력 등 확인
5. **모의 제어** - 우측 패널에서 기동/정지, 설정온도 변경
6. **뷰 조작** - 좌클릭 드래그(회전), 스크롤(줌), 우클릭 드래그(이동), "뷰 초기화" 버튼

## GitHub Pages 배포

### 자동 배포 (GitHub Actions)

`main` 브랜치에 push하면 자동으로 빌드 및 배포됩니다.

GitHub 저장소에서 아래 설정이 필요합니다:

1. **Settings > Pages > Source** 를 "GitHub Actions"으로 변경

### 수동 배포

```bash
cd frontend
npm run build
```

`frontend/dist/` 폴더가 정적 사이트 결과물입니다.

## 프로젝트 구조

```
bim_demo/
├── frontend/                    # Vite + TypeScript 프론트엔드
│   ├── index.html
│   ├── vite.config.ts           # Vite 설정 (base: "./" 상대경로)
│   ├── tsconfig.json
│   ├── public/
│   │   ├── models/
│   │   │   └── sample.ifc       # Duplex MEP 샘플 IFC 파일 (17MB)
│   │   ├── web-ifc/             # web-ifc WASM 바이너리
│   │   └── worker.mjs           # Fragments 워커
│   └── src/
│       ├── main.ts              # 앱 엔트리포인트
│       ├── style.css            # 전체 UI 스타일
│       ├── viewer/
│       │   ├── setup.ts         # Three.js 씬/카메라/렌더러 초기화
│       │   ├── ifc-loader.ts    # IFC 로더 설정, 파일 로드
│       │   ├── ifc-extractor.ts # IFC 모델에서 MEP 설비 자동 추출
│       │   └── highlighter.ts   # 설비 하이라이트, 카메라 이동
│       ├── ems/
│       │   ├── types.ts         # TypeScript 인터페이스
│       │   ├── api.ts           # API 인터페이스 (내부적으로 Mock 호출)
│       │   ├── mock-ems.ts      # Mock EMS 시뮬레이션 (상태, 센서, 제어)
│       │   └── mapping.ts       # IFC expressID <-> EMS 태그 매핑
│       └── ui/
│           ├── controls.ts      # 상단 툴바
│           ├── tree.ts          # 좌측 설비 트리
│           ├── panel.ts         # 우측 설비 상세 패널
│           ├── floating-info.ts # 3D 플로팅 정보 팝업
│           └── event-log.ts     # 하단 이벤트 로그
│
├── backend/                     # FastAPI 백엔드 (참고용, 실서버 연동 시 활용)
├── .github/workflows/
│   └── deploy.yml               # GitHub Pages 자동 배포
└── README.md
```

## 동작 원리

```
IFC 파일 로드
    ↓
IfcLoader.load() → FragmentsModel
    ↓
getItemsOfCategories(MEP 패턴) → localID 목록
    ↓
getItemsData(localIDs) → 설비 Name, IFC Type
    ↓
setMappings() → 프론트엔드 인메모리 매핑 등록
    ↓
좌측 트리에 카테고리별 설비 목록 렌더링
    ↓
설비 클릭 → model.getPositions([id]) → 3D 좌표 취득
    ↓
model.setColor([id], green) + 카메라 이동 + 플로팅 팝업
    ↓
mock-ems.ts → 타입별 Mock 센서 데이터 실시간 생성
```
