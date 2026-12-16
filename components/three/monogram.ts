import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// The front and back faces share one cut profile with the navigation mark.
// Each slice is separate so the camera can pass through the illuminated core.
const points = [
  [-1.68, 1.05],
  [-1.28, 1.66],
  [1.62, 1.66],
  [1.86, 1.42],
  [1.73, 0.91],
  [-0.42, -0.82],
  [1.43, -0.82],
  [1.04, -1.52],
  [-1.75, -1.52],
  [-1.9, -1.34],
  [-1.73, -0.85],
  [0.44, 0.89],
  [-1.56, 0.89],
];

const vertexShader = /* glsl */ `
  varying vec3 worldNormal, worldPoint, modelPoint;
  void main(){
    modelPoint=position;
    worldNormal=mat3(modelMatrix)*normal;
    vec4 p=modelMatrix*vec4(position,1.);
    worldPoint=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;

// A set of long strip lights, a warm sky and a dark horizon. Evaluating them
// in reflection space keeps the edges live without an HDR download or bloom pass.
const fragmentShader = /* glsl */ `
  varying vec3 worldNormal,worldPoint,modelPoint;
  uniform float finish,clock;
  float band(float x,float k){return exp(-abs(x)*k);}
  float hash(vec2 p){
    vec3 a=fract(p.xyx*.1031);
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  void main(){
    vec3 v=normalize(cameraPosition-worldPoint);
    vec3 n=normalize(worldNormal);
    vec3 r=reflect(-v,n);
    vec3 p=modelPoint;
    float edge=pow(1.-abs(dot(n,v)),3.);
    float fibre=hash(floor(vec2(p.x*30.,p.y*1450.+p.z*100.)))-.5;
    float grain=hash(floor((p.xy+vec2(.09,p.z))*980.))-.5;
    float sky=clamp(.5+r.y*.68,0.,1.);
    float sun=band(r.y+.12-r.x*.16,4.);
    float glint=band(r.x-.38*r.y+.86+.06*sin(.68*clock),14.);
    float strip=band(r.y+.33*r.x-.68,23.);
    float rim=band(r.y-.15*r.x+.62,18.);
    vec3 heat=vec3(1.,.27,.052);
    vec3 white=vec3(.89,.93,1.);
    vec3 steel=vec3(.022,.022,.026)+vec3(.31,.31,.34)*sky*sky;
    steel+=white*(glint*1.65+strip*.89);
    steel+=heat*(sun*.36+rim*1.4+edge*.96)*(.65+.42*r.x);
    steel+=.038*fibre+.083*grain;
    vec3 color;
    if(finish>1.9){
      color=vec3(1.,.21,.014)+vec3(.4,.51,.16)*band(p.z-.034,33.)*(.78+.22*sin(clock*2.+worldPoint.x));
    }else{
      color=steel*finish+heat*.22*edge;
      if(finish<.9){
        float lift=.5+.5*sin(p.x*1.48+p.y*1.1-clock*.45);
        color+=vec3(.052,.049,.044)*lift;
      }
    }
    gl_FragColor=vec4(color,1.);
  }`;

export function monogram() {
  const rig = new T.Group();
  const clock = { value: 0 };
  const metal = (finish: number) =>
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { clock, finish: { value: finish } },
    });
  const face = metal(0.54),
    silver = metal(1.32),
    graphite = metal(0.21),
    copper = metal(2);
  const base = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  base.closePath();
  const layers: T.Group[] = [];
  function slice(z: number, depth: number, bevel: number, paint: T.Material, edge: T.Material, size = 1) {
    const g = new T.Group();
    const geo = new T.ExtrudeGeometry(base, {
      depth,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 1,
    });
    const mesh = new T.Mesh(geo, [paint, edge]);
    mesh.position.z = -depth * 0.5;
    g.position.set(0, -0.07, z);
    g.scale.set(size, size, 1);
    g.add(mesh);
    layers.push(g);
    rig.add(g);
    return g;
  }
  slice(-0.528, 0.17, 0.048, face, silver);
  slice(-0.331, 0.063, 0.022, graphite, graphite, 0.987);
  slice(-0.235, 0.055, 0.01, copper, copper, 0.993);
  slice(-0.125, 0.095, 0.016, face, silver);
  slice(0, 0.066, 0.013, graphite, graphite, 0.966);
  slice(0.104, 0.073, 0.011, copper, copper, 1.007);
  slice(0.234, 0.1, 0.031, graphite, silver);
  slice(0.344, 0.055, 0.012, graphite, graphite, 0.988);
  const plate = slice(0.511, 0.145, 0.057, face, silver);

  // Recessed fasteners and registration lines, batched by material.
  const dark: T.BufferGeometry[] = [],
    hot: T.BufferGeometry[] = [],
    nickel: T.BufferGeometry[] = [];
  for (const [x, y] of [
    [-1.25, 1.25],
    [1.45, 1.25],
    [-1.48, -1.16],
    [1.04, -1.16],
  ]) {
    dark.push(new T.CylinderGeometry(0.051, 0.051, 0.01, 20).rotateX(Math.PI / 2).translate(x, y, 0.132));
    nickel.push(new T.TorusGeometry(0.052, 0.006, 4, 20).translate(x, y, 0.138));
    nickel.push(new T.CylinderGeometry(0.03, 0.03, 0.009, 6).rotateX(Math.PI / 2).translate(x, y, 0.14));
    dark.push(new T.BoxGeometry(0.03, 0.008, 0.002).rotateZ(-0.7).translate(x, y, 0.145));
  }
  for (let i = 0; i < 21; i++) {
    (i < 4 ? hot : dark).push(
      new T.BoxGeometry(0.017, 0.145, 0.005).rotateZ(-0.52).translate(-0.98 + 0.047 * i, 1.237, 0.13),
    );
  }
  for (let i = 0; i < 3; i++)
    hot.push(new T.BoxGeometry(0.075, 0.029, 0.008).translate(0.84 - i * 0.105, -1.16, 0.132));
  dark.push(new T.BoxGeometry(0.016, 0.95, 0.004).rotateZ(-0.54).translate(0.835, 1.26, 0.13));
  dark.push(new T.BoxGeometry(0.016, 0.81, 0.004).rotateZ(-0.54).translate(-0.875, -1.17, 0.13));
  for (const [set, material] of [
    [dark, graphite],
    [nickel, silver],
    [hot, copper],
  ] as const) {
    plate.add(new T.Mesh(mergeGeometries(set), material));
    set.forEach((g) => g.dispose());
  }
  const layout = layers.map((l) => l.position.z);
  function pose(time: number, x: number, y: number, t: number) {
    clock.value = time;
    const cut = T.MathUtils.smoothstep(t, 0.06, 0.83);
    const pass = T.MathUtils.smoothstep(t, 0.37, 1);
    const lift = 0.07 * Math.sin(time * 1.1);
    rig.rotation.set(
      -0.245 + x + 0.048 * Math.sin(time * 0.71) - cut * 0.18,
      -0.48 + y + 0.115 * Math.sin(time * 0.58) - cut * 1.42,
      -0.118 + 0.05 * Math.sin(time * 0.48) + cut * 0.62,
      "ZXY",
    );
    rig.position.y = lift;
    rig.position.z = pass * 5.15;
    layers.forEach((g, i) => {
      const d = layout[i];
      g.position.z = d * (1 + cut * 3.25 + pass * 5);
      g.rotation.z = d * cut * 0.62;
      g.position.y = -0.07 + d * pass * 0.93;
    });
  }
  return { rig, pose };
}
