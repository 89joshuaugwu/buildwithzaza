import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const finishes = [
  "Carbon steel",
  "Palladium",
  "Anodised orange",
  "Amber core",
  "Vermilion ceramic",
  "Pearl alloy",
  "Shadow",
];

// Keep the studio model's bevel normals and through-cut. Batch the 14 parts
// into one draw, retaining which layer, material and cap each vertex belongs to.
async function geometryForInset(bytes: ArrayBuffer) {
  const { scene } = await new GLTFLoader().parseAsync(bytes, "");
  const pieces: T.BufferGeometry[] = [];
  const materials = new Set<T.Material>();
  scene.updateMatrixWorld(true);
  scene.traverse((part) => {
    if (!(part instanceof T.Group) || !(part.children[0] instanceof T.Mesh)) return;
    const centre = new T.Box3().setFromObject(part).getCenter(new T.Vector3()).z;
    const cap = part.name.startsWith("Cap") ? 1 : 0;
    for (const mesh of part.children) {
      if (!(mesh instanceof T.Mesh)) continue;
      const geo: T.BufferGeometry = mesh.geometry;
      const finish = finishes.indexOf(mesh.material.name);
      const layer = new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3);
      for (let i = 0; i < layer.count; i++) layer.setXYZ(i, centre, cap, finish);
      geo.setAttribute("layer", layer);
      geo.applyMatrix4(mesh.matrixWorld);
      pieces.push(geo);
      materials.add(mesh.material);
    }
  });
  const batch = pieces.length ? mergeGeometries(pieces) : null;
  pieces.forEach((piece) => piece.dispose());
  materials.forEach((m) => m.dispose());
  if (!batch) throw new Error("Missing Inset geometry");
  return batch;
}

const vertexShader = /* glsl */ `
  attribute vec3 layer;
  uniform float lift, spread, fan;
  varying float finish;
  varying vec3 worldNormal, worldPoint, localPoint;

  void main() {
    float angle = layer.x * fan;
    mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
    vec3 p = position;
    p.xy = turn * p.xy + layer.y * vec2(-.18, 1.) * lift;
    p.z += layer.x * spread;
    vec4 point = modelMatrix * vec4(p, 1.);
    worldNormal = mat3(modelMatrix) * vec3(turn * normal.xy, normal.z);
    worldPoint = point.xyz;
    localPoint = position;
    finish = layer.z;
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`;

// Analytic light strips reflect in the polished edges. The face is satin
// with a much softer highlight so the cut-out stays legible as it turns.
const fragmentShader = /* glsl */ `
  varying float finish;
  varying vec3 worldNormal, worldPoint, localPoint;
  uniform float clock;

  float light(vec3 a, vec3 b) { return max(dot(a,normalize(b)),0.); }
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * .1031);
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  void main() {
    vec3 n = normalize(worldNormal);
    vec3 v = normalize(cameraPosition - worldPoint);
    vec3 r = reflect(-v,n);
    float d = light(n, vec3(-.58,.62,1.));
    float e = light(n, vec3(.75,.5,-.4));
    float rim = pow(max(0., 1. - abs(dot(n,v))), 3.);
    float spec = pow(light(r, vec3(-.5,.72,.7)), 18.);
    float streak = abs(r.y - .27*r.x + .04 + .06*sin(clock*.61));
    float band = smoothstep(.23,.36,streak) * (1. - smoothstep(.54,.8,streak));
    vec3 gold = vec3(1.,.38,.075);
    vec3 studio = vec3(.075,.067,.055) + vec3(.99,.96,.89)*band + .74*spec
      + gold*(pow(e,3.)*1.3 + smoothstep(.8,.95,abs(r.x)));
    float grain = .037 * (hash(floor(localPoint.xy * 762.)) - .5);
    float satin = clamp(.59 + .13*worldPoint.y - .068*worldPoint.x
      + .08*sin(.9*worldPoint.x + clock*.6),0.,1.);
    vec3 pearl = mix(vec3(.745,.71,.68),vec3(.964,.961,.953),satin)
      * (.48 + .56*d) + .018*band + .2*spec;
    vec3 color;
    if (finish < .5) color = .115*studio + .055 + .28*rim;
    else if (finish < 1.5) color = studio + .2*rim;
    else if (finish < 2.5) color = studio * vec3(1.,.4,.16) + vec3(.17,.053,.016);
    else if (finish < 3.5) color = vec3(1.,.32,.035) + .15*studio;
    else if (finish < 4.5) color = vec3(1.,.31,.06)*(.41 + .63*d) + .045*band + .23*spec;
    else if (finish < 5.5) color = pearl + .14*rim + .05*gold*e;
    else color = vec3(.035) + studio*.045;
    gl_FragColor = vec4(color + grain,1.);
  }
`;

export async function monogram(bytes: ArrayBuffer) {
  const geometry = await geometryForInset(bytes);
  const uniforms = {
    clock: { value: 0 },
    lift: { value: 0 },
    spread: { value: 0 },
    fan: { value: 0 },
  };
  const rig = new T.Mesh(geometry, new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms }));
  rig.frustumCulled = false;

  function pose(time: number, x: number, y: number, t: number) {
    const cut = T.MathUtils.smoothstep(t, 0.08, 0.82);
    const pass = T.MathUtils.smoothstep(t, 0.37, 1);
    const open = T.MathUtils.smoothstep(t, 0.024, 0.54);
    uniforms.clock.value = time;
    uniforms.lift.value = 0.37 * open + 0.031 * (1 - Math.cos(time * 1.18));
    uniforms.spread.value = cut * 4.4 + pass * 5.5;
    uniforms.fan.value = cut * 0.72;
    rig.rotation.set(
      -0.157 + x + 0.042 * Math.sin(time * 0.71) - cut * 0.17,
      -0.367 + y + 0.114 * Math.sin(time * 0.58) - cut * 1.41,
      -0.14 + 0.036 * Math.sin(time * 0.48) + cut * 0.61,
      "ZYX",
    );
    rig.position.set(0, 0.05 * Math.sin(time * 1.1), pass * 6.25);
  }
  return { rig, pose };
}
