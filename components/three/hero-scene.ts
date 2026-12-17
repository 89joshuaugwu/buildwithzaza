export { monogram } from "./monogram";
import * as T from "three";
import type { monogram } from "./monogram";

export function createScene(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  model: Awaited<ReturnType<typeof monogram>>,
) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(26.65, 1, 0.1, 35);
  camera.position.z = 12.8;
  const { rig, pose } = model;
  scene.add(rig);

  // A single instanced draw for the floating pieces of basalt.
  const rock = new T.IcosahedronGeometry(1, 1);
  const coords = rock.attributes.position;
  for (let i = 0; i < coords.count; i++) {
    const x = coords.getX(i),
      y = coords.getY(i),
      z = coords.getZ(i);
    const s = 0.87 + 0.21 * Math.sin(x * 21 + y * 87 + z * 23);
    coords.setXYZ(i, x * s * 0.72, y * s, z * s * 0.84);
  }
  rock.computeVertexNormals();
  const rubble = new T.InstancedMesh(
    rock,
    new T.MeshStandardMaterial({ color: 0x52463f, flatShading: true }),
    18,
  );
  rubble.frustumCulled = false;
  const piece = new T.Object3D();
  const light = new T.DirectionalLight(0xff692b, 7);
  light.position.set(2, -1, -1.3);
  const fill = new T.DirectionalLight(0xffe6d9, 1.15);
  fill.position.set(-1, 2, 0.6);
  scene.add(rubble, light, fill);
  function resize(limit = 1280) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, limit / Math.max(w, h)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function render(time: number, x: number, y: number, progress: number) {
    pose(time, x, y, progress);
    for (let i = 0; i < rubble.count; i++) {
      const a = i * 2.4 + time * (0.019 + (i % 4) * 0.005) + progress * 0.8;
      const radius = 2.47 + 0.26 * Math.sin(i * 68.1) + progress * 2;
      piece.position.set(
        Math.cos(a) * radius * 0.94,
        Math.sin(a) * radius + 0.07 * Math.sin(i + time),
        Math.cos(i * 4) * 0.81 - 0.3 + progress * 3,
      );
      piece.scale.setScalar((i % 7 === 1 ? 0.073 : 0.013 + 0.022 * (i % 3)) * (1 + 0.45 * Math.sin(i * 4)));
      piece.rotation.set(i + time * 0.14, i * 4 + time * 0.27 + progress, i + time * 0.12);
      piece.updateMatrix();
      rubble.setMatrixAt(i, piece.matrix);
    }
    rubble.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() {
    const materials = new Set<T.Material>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        for (const mat of [o.material].flat()) materials.add(mat);
      }
    });
    rubble.dispose();
    materials.forEach((m) => m.dispose());
    renderer.dispose();
  }
  return { render, resize, dispose };
}
