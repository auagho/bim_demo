# BIM EMS 3D Demo

IFC(BIM) 파일을 웹 브라우저에서 3D로 시각화하고, MEP 설비를 자동 탐색하여 Mock EMS 데이터 조회 및 모의 제어가 가능한 데모 애플리케이션입니다.

## 주요 기능

- **IFC 3D 뷰어** - IFC 파일을 로드하여 웹에서 3D 모델을 실시간 렌더링
- **MEP 설비 자동 추출** - IFC 파일 내 배관, 터미널, 피팅, 컨트롤러 등 MEP 요소를 자동 탐색하여 설비 목록 생성
- **설비 3D 하이라이트** - 설비 클릭 시 해당 위치로 카메라 이동 + 초록색 하이라이트 + 플로팅 정보 팝업
- **Mock EMS 연동** - 각 설비의 운전 상태, 온도, 전력 등 시뮬레이션 데이터 조회
- **모의 제어** - 기동/정지, 설정온도 변경 등 설비 제어 명령 전송
- **뷰 컨트롤** - 3D 회전/줌/팬, 뷰 초기화, 조작 가이드 오버레이

## 기술 스택

| 구분 | 기술 |
|------|------|
| **Frontend** | Vite 7 + TypeScript, Three.js, `@thatopen/components`, `web-ifc` |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic |
| **3D 엔진** | That Open Engine (FragmentsModel 기반 LOD 렌더링) |
| **IFC 파싱** | web-ifc (WebAssembly), FragmentsModel API |

## 사전 요구사항

- **Node.js** 18 이상 (권장: 20+)
- **Python** 3.10 이상 (권장: 3.11+)
- **npm** 또는 **pnpm**

## 로컬 실행 방법

### 1. 저장소 클론

```bash
git clone <repository-url>
cd bim_demo
```

### 2. 백엔드 실행

```bash
cd backend

# 가상환경 생성 및 활성화
python3 -m venv venv
source venv/bin/activate        # macOS / Linux
# venv\Scripts\activate         # Windows

# 의존성 설치
pip install -r requirements.txt

# 서버 실행 (포트 8000)
uvicorn main:app --reload --port 8000
```

서버가 시작되면 `http://localhost:8000/docs`에서 Swagger API 문서를 확인할 수 있습니다.

### 3. 프론트엔드 실행

새 터미널을 열고:

```bash
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행 (포트 5173)
npm run dev
```

### 4. 브라우저 접속

`http://localhost:5173` 을 열면 BIM EMS Demo 화면이 표시됩니다.

> Vite 개발 서버가 `/api` 경로를 백엔드(`localhost:8000`)로 프록시합니다. 백엔드와 프론트엔드가 모두 실행 중이어야 정상 동작합니다.

## 사용 방법

1. **IFC 로드** - 상단 툴바의 "샘플 IFC 로드" 클릭 (Duplex MEP 샘플 모델 자동 로드)
2. **설비 자동 탐색** - IFC 내 MEP 요소가 자동 추출되어 좌측 설비 목록에 카테고리별로 표시
3. **설비 선택** - 좌측 트리에서 설비 클릭 → 3D 모델에서 해당 설비 하이라이트 + 카메라 자동 이동
4. **정보 확인** - 플로팅 팝업과 우측 패널에서 운전 상태, 온도, 전력 등 확인
5. **모의 제어** - 우측 패널에서 기동/정지, 설정온도 변경
6. **뷰 조작** - 좌클릭 드래그(회전), 스크롤(줌), 우클릭 드래그(이동), "뷰 초기화" 버튼
7. **이벤트 로그** - 하단 패널에서 모든 조작 이력 확인

## 프로젝트 구조

```
bim_demo/
├── backend/                     # FastAPI 백엔드
│   ├── main.py                  # FastAPI 앱, CORS, 라우터 등록
│   ├── requirements.txt         # Python 의존성
│   ├── routers/
│   │   ├── equipment.py         # 설비 상태 조회, 제어, 매핑 API
│   │   └── ifc.py               # IFC 파일 업로드/서빙 API
│   ├── services/
│   │   ├── mapping.py           # IFC expressID ↔ EMS 태그 매핑 관리
│   │   └── mock_ems.py          # Mock EMS 시뮬레이션 데이터 생성
│   ├── models/
│   │   └── equipment.py         # Pydantic 모델 (설비, 명령, 매핑)
│   └── data/                    # 런타임 매핑 JSON 저장소
│
├── frontend/                    # Vite + TypeScript 프론트엔드
│   ├── index.html
│   ├── vite.config.ts           # Vite 설정 (API 프록시, web-ifc 제외)
│   ├── tsconfig.json
│   ├── public/
│   │   ├── models/
│   │   │   └── sample.ifc       # Duplex MEP 샘플 IFC 파일 (17MB)
│   │   ├── web-ifc/             # web-ifc WASM 바이너리
│   │   └── worker.mjs           # Fragments 워커
│   └── src/
│       ├── main.ts              # 앱 엔트리포인트, 파이프라인 오케스트레이션
│       ├── style.css            # 전체 UI 스타일
│       ├── viewer/
│       │   ├── setup.ts         # Three.js 씬/카메라/렌더러 초기화
│       │   ├── ifc-loader.ts    # IFC 로더 설정, 파일 로드
│       │   ├── ifc-extractor.ts # IFC 모델에서 MEP 설비 자동 추출
│       │   └── highlighter.ts   # 설비 하이라이트, 카메라 이동, 좌표 변환
│       ├── ems/
│       │   ├── types.ts         # TypeScript 인터페이스
│       │   ├── api.ts           # 백엔드 API 호출 (설비, 매핑, 제어)
│       │   └── mapping.ts       # 프론트엔드 매핑 캐시
│       └── ui/
│           ├── controls.ts      # 상단 툴바 (IFC 로드, 뷰 초기화, 가이드)
│           ├── tree.ts          # 좌측 설비 트리 (카테고리별 그룹화)
│           ├── panel.ts         # 우측 설비 상세 패널
│           ├── floating-info.ts # 3D 위치 기반 플로팅 정보 팝업
│           └── event-log.ts     # 하단 이벤트 로그
│
└── README.md
```

## API 엔드포인트

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/equipment` | 전체 설비 상태 목록 조회 |
| `GET` | `/api/equipment/{tag}` | 특정 설비 상태 조회 |
| `POST` | `/api/equipment/{tag}/command` | 설비 제어 명령 전송 |
| `GET` | `/api/equipment/{tag}/history` | 특정 설비 제어 이력 |
| `GET` | `/api/history` | 전체 제어 이력 |
| `GET` | `/api/mapping` | IFC expressID ↔ EMS 태그 매핑 조회 |
| `PUT` | `/api/mapping` | 매핑 갱신 (IFC 로드 시 프론트에서 호출) |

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
PUT /api/mapping → 백엔드에 동적 매핑 등록
    ↓
좌측 트리에 카테고리별 설비 목록 렌더링
    ↓
설비 클릭 → model.getPositions([id]) → 3D 좌표 취득
    ↓
model.setColor([id], green) + 카메라 이동 + 플로팅 팝업
```

`FragmentsModel`의 `localId`는 IFC의 `expressID`와 동일하여, IFC에서 추출한 ID로 3D 모델 내 정확한 위치를 찾아 하이라이트할 수 있습니다.
