import * as T from "three";
import { workstation } from "./workstation";

export function createScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 35);
  camera.position.set(0, 0, 13.4);
  const { rig, caps, display } = workstation();
  scene.add(rig, ...caps);
  const origins = caps.map((c) => ({ y: c.position.y, z: c.rotation.z }));
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65, 1440 / Math.max(w, h)));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function render(time: number, rotX: number, rotY: number, scroll: number, mood: number) {
    display.time.value = time;
    display.mood.value = mood;
    rig.rotation.set(
      0.28 + rotX + 0.017 * Math.sin(time * 0.84),
      -0.5 + rotY + 0.046 * Math.sin(time * 0.62) + scroll * 0.86,
      0.165 + 0.025 * Math.sin(time * 0.91) - scroll * 0.24,
      "ZXY",
    );
    rig.position.set(-0.05, 0.095 * Math.sin(time * 1.22) + scroll * 0.48, scroll * 1.15);
    caps.forEach((c, i) => {
      c.position.y = origins[i].y + 0.153 * Math.sin(time * 1.22 + i * 2) + scroll * (i + 1) * 0.43;
      c.rotation.z = origins[i].z + 0.12 * Math.sin(time * 0.95 + i * 2) + scroll * (i + 1) * 0.81;
      c.rotation.y = [0.51, -0.41, -0.61][i] + 0.15 * Math.sin(time * 0.9 + i) + rotX;
    });
    renderer.render(scene, camera);
  }
  function dispose() {
    const materials = new Set<T.Material>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        materials.add(o.material);
      }
    });
    materials.forEach((m) => {
      if (m instanceof T.MeshBasicMaterial) m.map?.dispose();
      m.dispose();
    });
    renderer.dispose();
  }
  return { render, resize, dispose };
}
