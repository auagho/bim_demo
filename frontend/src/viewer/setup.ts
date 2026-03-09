import * as OBC from "@thatopen/components";
import * as THREE from "three";

let _components: OBC.Components | null = null;
let _world: OBC.SimpleWorld<OBC.SimpleScene, OBC.OrthoPerspectiveCamera, OBC.SimpleRenderer> | null = null;

const DEFAULT_EYE: [number, number, number] = [50, 30, 50];
const DEFAULT_TARGET: [number, number, number] = [0, 0, 0];

export function getComponents(): OBC.Components {
  if (!_components) throw new Error("Components not initialized");
  return _components;
}

export function getWorld() {
  if (!_world) throw new Error("World not initialized");
  return _world;
}

export async function resetView() {
  if (!_world) return;
  await _world.camera.controls.setLookAt(
    ...DEFAULT_EYE,
    ...DEFAULT_TARGET,
    true,
  );
}

export async function initScene(container: HTMLElement) {
  const components = new OBC.Components();
  _components = components;

  const worlds = components.get(OBC.Worlds);
  const world = worlds.create<
    OBC.SimpleScene,
    OBC.OrthoPerspectiveCamera,
    OBC.SimpleRenderer
  >();
  _world = world;

  world.scene = new OBC.SimpleScene(components);
  world.renderer = new OBC.SimpleRenderer(components, container);
  world.camera = new OBC.OrthoPerspectiveCamera(components);

  components.init();

  world.scene.setup();
  world.scene.three.background = new THREE.Color(0x1a1a2e);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  world.scene.three.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(50, 80, 50);
  world.scene.three.add(dirLight);

  await world.camera.controls.setLookAt(...DEFAULT_EYE, ...DEFAULT_TARGET);

  const grids = components.get(OBC.Grids);
  grids.create(world);

  return { components, world };
}
