import * as THREE from "three";
import * as OBC from "@thatopen/components";
import { getComponents, getWorld } from "./setup";

type SelectionCallback = (expressId: number | null) => void;

let _onSelect: SelectionCallback | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _model: any = null;
let _highlightedIds: number[] = [];

const HIGHLIGHT_COLOR = new THREE.Color(0x00ff88);

export function onEquipmentSelect(cb: SelectionCallback) {
  _onSelect = cb;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function setActiveModel(model: any) {
  _model = model;
}

export async function clearHighlight() {
  if (_model && _highlightedIds.length > 0) {
    try {
      await _model.resetColor(_highlightedIds);
    } catch {
      // model may have changed
    }
    _highlightedIds = [];
  }
}

export function setupClickHandler() {
  const world = getWorld();
  const components = getComponents();
  const renderer = world.renderer;
  if (!renderer) return;

  const raycaster = components.get(OBC.Raycasters).get(world);
  const container = renderer.three.domElement;

  container.addEventListener("click", async () => {
    const result = await raycaster.castRay();

    if (!result || !result.object) {
      await clearHighlight();
      if (_onSelect) _onSelect(null);
      return;
    }

    const mesh = result.object as THREE.Mesh;

    if (mesh.geometry) {
      const faceIndex = result.faceIndex;
      if (faceIndex !== undefined && faceIndex !== null) {
        const geometry = mesh.geometry;
        const index = geometry.index;

        if (index) {
          const expressIdAttr = geometry.attributes["expressID"];
          if (expressIdAttr) {
            const vertexIndex = index.getX(faceIndex * 3);
            const expressId = expressIdAttr.getX(vertexIndex);
            if (_onSelect) _onSelect(expressId);
            return;
          }
        }
      }
    }

    if (_onSelect) _onSelect(mesh.id);
  });
}

export async function findAndHighlightByExpressId(
  expressId: number
): Promise<THREE.Vector3 | null> {
  await clearHighlight();

  if (!_model) return null;

  try {
    const positions: THREE.Vector3[] = await _model.getPositions([expressId]);
    if (positions && positions.length > 0) {
      await _model.setColor([expressId], HIGHLIGHT_COLOR);
      _highlightedIds = [expressId];
      return positions[0];
    }
  } catch {
    // fallback: position not available
  }

  return null;
}

export async function focusOnExpressId(
  expressId: number
): Promise<THREE.Vector3 | null> {
  const center = await findAndHighlightByExpressId(expressId);
  if (!center) return null;

  const world = getWorld();
  const offset = 5;
  const eye: [number, number, number] = [
    center.x + offset,
    center.y + offset * 0.7,
    center.z + offset,
  ];
  const target: [number, number, number] = [center.x, center.y, center.z];

  await world.camera.controls.setLookAt(...eye, ...target, true);

  return center;
}

export function worldToScreen(
  worldPos: THREE.Vector3,
  viewerContainer: HTMLElement
): { x: number; y: number } | null {
  const world = getWorld();
  const camera = world.camera.three;

  const projected = worldPos.clone().project(camera);

  if (projected.z > 1) return null;

  const rect = viewerContainer.getBoundingClientRect();
  const x = ((projected.x + 1) / 2) * rect.width;
  const y = ((-projected.y + 1) / 2) * rect.height;

  return { x, y };
}
