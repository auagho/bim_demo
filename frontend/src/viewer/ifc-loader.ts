import * as OBC from "@thatopen/components";
import { getComponents, getWorld } from "./setup";

export async function setupIfcLoader() {
  const components = getComponents();
  const world = getWorld();

  const ifcLoader = components.get(OBC.IfcLoader);
  const base = import.meta.env.BASE_URL;

  await ifcLoader.setup({
    autoSetWasm: false,
    wasm: {
      path: `${base}web-ifc/`,
      absolute: true,
    },
  });

  const fragments = components.get(OBC.FragmentsManager);

  const workerResp = await fetch(`${base}worker.mjs`);
  const workerBlob = await workerResp.blob();
  const workerFile = new File([workerBlob], "worker.mjs", {
    type: "text/javascript",
  });
  const workerObjUrl = URL.createObjectURL(workerFile);
  fragments.init(workerObjUrl);

  world.camera.controls.addEventListener("update", () =>
    fragments.core.update()
  );

  fragments.list.onItemSet.add(({ value: model }) => {
    model.useCamera(world.camera.three);
    world.scene.three.add(model.object);
    fragments.core.update(true);
  });

  fragments.core.models.materials.list.onItemSet.add(({ value: material }) => {
    if (!("isLodMaterial" in material && material.isLodMaterial)) {
      material.polygonOffset = true;
      material.polygonOffsetUnits = 1;
      material.polygonOffsetFactor = Math.random();
    }
  });

  return { ifcLoader, fragments };
}

export async function loadIfcFromUrl(url: string) {
  const components = getComponents();
  const ifcLoader = components.get(OBC.IfcLoader);

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch IFC: ${response.status}`);

  const data = await response.arrayBuffer();
  const buffer = new Uint8Array(data);
  const model = await ifcLoader.load(buffer, false, "model");
  return model;
}
