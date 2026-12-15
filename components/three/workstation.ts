import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Studio lights in view space. The soft boxes stay still as the case turns.
// Colour is authored in display space so the poster and canvas match.
function plastic() {
  return new T.ShaderMaterial({
    vertexColors: true,
    vertexShader: `
      varying vec3 N, C, eye, pos;
      void main(){
        C = color; pos = position;
        N = normalMatrix * normal;
        vec4 p = modelViewMatrix * vec4(position,1.);
        eye = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 N, C, eye, pos;
      void main(){
        vec3 n = normalize(N), v = normalize(eye);
        vec3 r = reflect(-v,n);
        float up = n.y * .5 + .5;
        float key = smoothstep(-.55,.98, dot(n, normalize(vec3(-.65,.75,.62))));
        float rim = pow(1.-max(0.,dot(v,n)),3.);
        vec3 color = C * (vec3(.15,.115,.25) + vec3(.21,.22,.32)*up + vec3(.63,.65,.62)*key);
        color += C * vec3(.21,.12,.44) * smoothstep(.2,1.,n.x);
        color *= .79 + .21*smoothstep(-1.24,.88,pos.y);
        color *= 1. - .32*smoothstep(.5,1.,n.x)*smoothstep(-.8,1.5,-pos.z);
        color += vec3(.165,.16,.235)*smoothstep(.3,1.6,pos.y);
        color += vec3(.35,.2,.86)*pow(max(0.,dot(n,normalize(vec3(.9,.2,-.4)))),5.)*(.18+.82*smoothstep(-.5,1.,-pos.z));
        color += vec3(.40,.29,.92) * pow(max(0.,dot(n,normalize(vec3(.8,-.3,-.48)))),3.);
        color += vec3(.35,.31,.60)*rim;
        color += vec3(.39,.43,.55)*pow(max(0.,dot(r,normalize(vec3(-.55,1.,.15)))),12.);
        color += vec3(.38,.31,.69)*smoothstep(.91,.98,r.x)*(.8+.2*r.y);
        color += vec3(.18,.15,.33)*smoothstep(.65,.99,-r.y);
        color = min(color, .83 + .18*(1. - exp(-max(color-.83,vec3(0.))*5.)));
        float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        gl_FragColor = vec4(color + (grain-.5)*.025,1.);
      }`,
  });
}

type Point = [number, number, number];
const pale = 0xe5e2f5,
  shell = 0xbdb9d9,
  grey = 0x84809d;
const ink = 0x211e38,
  grape = 0x7950fc,
  lavender = 0xb393ff;

// Group stationary parts into one draw call per moving object.
function parts(parent: T.Group, material: T.Material) {
  const pieces: T.BufferGeometry[] = [];
  function add(geo: T.BufferGeometry, color: number, at: Point) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute("uv");
    const c = new T.Color(color).convertLinearToSRGB();
    const rgb = new Float32Array(3 * g.attributes.position.count);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    pieces.push(g.translate(...at));
    if (g !== geo) geo.dispose();
  }
  function box(at: Point, size: Point, color: number, radius = 0.025, segments = 2) {
    add(new RoundedBoxGeometry(...size, segments, radius), color, at);
  }
  function finish() {
    const merged = mergeGeometries(pieces);
    pieces.forEach((g) => g.dispose());
    parent.add(new T.Mesh(merged, material));
  }
  return { add, box, finish };
}

function print(
  parent: T.Group,
  at: Point,
  size: [number, number],
  paint: (ctx: CanvasRenderingContext2D) => void,
  rotation: Point = [0, 0, 0],
) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = Math.round((768 * size[1]) / size[0]);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(canvas.width / 100, canvas.height / 100);
  paint(ctx);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(...size),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.position.set(...at);
  mesh.rotation.set(...rotation);
  parent.add(mesh);
}

// Extrude a sequence of rounded rectangles into a recessed CRT bezel.
function bezel() {
  const rings = [
    [3.17, 2.35, 0.37, 1.169],
    [3.12, 2.3, 0.355, 1.192],
    [3.07, 2.25, 0.35, 1.21],
    [2.99, 2.17, 0.33, 1.212],
    [2.94, 2.12, 0.32, 1.201],
    [2.82, 2, 0.29, 1.13],
    [2.77, 1.95, 0.27, 1.1],
  ];
  const pos: number[] = [],
    idx: number[] = [];
  const count = 17 * 4;
  rings.forEach(([w, h, r, z], i) => {
    for (let corner = 0; corner < 4; corner++) {
      for (let j = 0; j <= 16; j++) {
        const a = ((corner + j / 16) * Math.PI) / 2;
        pos.push(
          (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r) + r * Math.cos(a),
          (corner < 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(a),
          z,
        );
        if (i) {
          const t = corner * 17 + j,
            k = i * count + t,
            l = i * count + ((t + 1) % count);
          idx.push(k - count, l - count, k, k, l - count, l);
        }
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function monitor(parent: T.Group, material: T.Material) {
  const { box, add, finish } = parts(parent, material);
  // Rear shell, recessed seam, face plate and foot.
  box([0, 0, -0.27], [3.47, 3.07, 2.12], shell, 0.23, 6);
  box([0, 0, 0.732], [3.448, 3.047, 0.21], ink, 0.1, 4);
  box([0, 0, 0.961], [3.49, 3.09, 0.44], pale, 0.2, 7);
  box([0, -1.545, -0.02], [3.13, 0.18, 2.11], ink, 0.08, 4);
  box([0, -1.68, -0.02], [3.16, 0.22, 2.12], grey, 0.096, 4);
  box([0, -1.774, -0.02], [2.99, 0.114, 1.98], ink, 0.05);
  // A cut-in display sits above the disk drive.
  add(bezel(), 0xa59fc0, [0, 0.19, 0.055]);
  box([0, 0.19, 1.186], [2.84, 2.01, 0.065], ink, 0.032, 3);
  box([0.8, -1.175, 1.179], [1.24, 0.125, 0.024], grey, 0.012);
  box([0.8, -1.17, 1.195], [1.18, 0.076, 0.018], 0x161228, 0.009);
  box([1.25, -1.33, 1.19], [0.27, 0.057, 0.045], shell, 0.022);
  box([-1.265, -1.178, 1.19], [0.355, 0.348, 0.065], grape, 0.032, 4);
  print(parent, [-1.265, -1.18, 1.226], [0.25, 0.21], (ctx) => {
    ctx.fillStyle = "white";
    ctx.fill(new Path2D("M16 6H99L93 29L47 71H85L79 94H0L6 71L54 29H10Z"));
  });
  print(parent, [-0.75, -1.188, 1.185], [0.52, 0.135], (ctx) => {
    ctx.fillStyle = "#4a4162";
    ctx.font = "bold 76px monospace";
    ctx.scale(0.24, 1);
    ctx.fillText("ZAZA-01", 2, 76);
  });
  box([-0.206, -1.183, 1.18], [0.17, 0.076, 0.04], ink);
  box([-0.206, -1.183, 1.201], [0.117, 0.035, 0.012], 0x70ffad);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const z = -1.003 + 0.099 * i;
      box([side * 1.742, 0.905, z], [0.017, 0.742, 0.061], grey, 0.008, 1);
      box([side * 1.755, 0.92, z], [0.012, 0.71, 0.044], ink, 0.006, 1);
      box([side * 1.742, -1.18, z], [0.015, 0.225, 0.052], ink, 0.006, 1);
    }
    for (const y of [-1.28, 1.28]) {
      for (const x of [-1.48, 1.48])
        add(new T.CylinderGeometry(0.053, 0.053, 0.021, 16).rotateX(Math.PI / 2), grey, [x, y, -1.327]);
    }
  }
  for (let i = 0; i < 20; i++) box([-0.93 + i * 0.098, 1.54, -0.68], [0.055, 0.014, 0.69], ink, 0.006, 1);
  box([0, -0.68, -1.33], [2.61, 0.57, 0.074], grey, 0.036);
  for (let i = 0; i < 4; i++) box([-0.916 + i * 0.6, -0.665, -1.372], [0.431, 0.194, 0.06], ink);
  finish();

  print(
    parent,
    [1.737, -0.214, -0.02],
    [1, 1],
    (ctx) => {
      ctx.translate(50, 50);
      ctx.rotate(-0.24);
      ctx.fillStyle = "#d8cdff";
      ctx.beginPath();
      ctx.arc(0, 0, 43, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2c125a";
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(-6, -31, 12, 62);
        ctx.rotate(Math.PI / 4);
      }
    },
    [0, Math.PI / 2, 0],
  );
  // Curved phosphor glass, with three expressions and a slow blink.
  const glass = new T.PlaneGeometry(2.862, 2.044, 40, 32);
  const position = glass.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) / 1.431,
      y = position.getY(i) / 1.022;
    position.setZ(i, 0.142 * (1 - x * x) * (1 - y * y));
  }
  const screen = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, mood: { value: 0 } },
    vertexShader: `
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader: `
      varying vec2 st;
      uniform float time, mood;
      void main(){
        vec2 p=(st-.5)*vec2(2.8,2.);
        vec2 corner=abs(p)-vec2(1.12,.72);
        if(length(max(corner,0.))>.28) discard;
        float f=pow(abs(p.x/1.4),3.)+pow(abs(p.y),3.);
        vec2 q = p*(1.+.056*dot(p,p));
        vec2 cell=floor(q*15.+.5);
        float x=abs(cell.x), y=cell.y;
        bool blink = mod(time,5.4)>5.23;
        bool eye = x>=5. && x<=7. && y>=1. && y<=6.;
        if(blink) eye=x>=4. && x<=8. && y==3.;
        if(mood==1.) eye=x>=3. && x<=9. && abs(y-5.+abs(x-6.))<=1.;
        if(mood==2.) eye=abs(y-4.-abs(x-6.))<=1. && x>=3. && x<=9.;
        bool smile = (x<=4. && y>=-6. && y<=-5.) || (x>=5. && x<=6. && y>=-5. && y<=-4.) || (x>=7. && x<=8. && y>=-4. && y<=-2.);
        vec3 col = vec3(.045,.039,.09) + vec3(.045,.035,.083)*(1.-min(f,1.));
        col += vec3(.26,.17,.47)*exp(-3.*length(vec2(abs(q.x)-.4,q.y-.21)));
        col += vec3(.29,.16,.5)*exp(-4.*length(vec2(q.x*.54,q.y+.34)));
        col += vec3(.27,.31,.5)*pow(max(0.,1.-length((p-vec2(-.8,1.25))*vec2(.57,1.7))),2.);
        col += vec3(.37,.34,.5)*smoothstep(.74,1.,p.y-.14*p.x-.18*p.x*p.x);
        col += vec3(.115,.095,.16)*smoothstep(.82,1.,f);
        col += vec3(.1,.1,.13)*smoothstep(.42,.44,p.y-.69*p.x)*(1.-smoothstep(.44,1.32,p.y-.69*p.x));
        if(eye||smile)col=vec3(.88,.84,1.);
        col *= .941+.059*sin(462.*st.y);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const face = new T.Mesh(glass, screen);
  face.position.set(0, 0.19, 1.225);
  parent.add(face);
  return screen.uniforms;
}

function keyboard(parent: T.Group, material: T.Material) {
  const { box, finish } = parts(parent, material);
  box([0, -0.073, 0], [3.59, 0.21, 1.31], grey, 0.098, 4);
  box([0, 0.018, 0], [3.6, 0.137, 1.32], pale, 0.067, 4);
  box([0, 0.083, 0], [3.405, 0.043, 1.143], ink, 0.02);
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2, 1],
    [2.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6, 1, 1],
    [1.3, 1.3, 1.3, 6.2, 1.3, 1.3, 1.3, 1, 1],
  ];
  rows.forEach((keys, i) => {
    let x = -1.66;
    keys.forEach((units, j) => {
      const w = units * 0.2075;
      const color =
        (i === 0 && !j) || (i === 2 && units > 2) || units > 4 ? grape : units > 1 || j > 11 ? lavender : pale;
      box([x + w / 2, 0.153, i * 0.217 - 0.434], [w - 0.016, 0.14, 0.194], color, 0.034, 2);
      if (units === 1)
        box([x + w / 2 - 0.039, 0.224, i * 0.217 - 0.455], [0.039, 0.004, 0.022], grey, 0.002, 1);
      x += w;
    });
  });
  finish();
}

function keycap(material: T.Material, glyph: string, color: number, at: Point, rotation: Point, scale: number) {
  const key = new T.Group();
  const { box, finish } = parts(key, material);
  box([0, 0, 0], [1, 1, 0.49], color, 0.117, 4);
  box([0, 0, -0.22], [0.97, 0.97, 0.139], color, 0.067, 3);
  finish();
  print(key, [0, 0, 0.248], [0.88, 0.88], (ctx) => {
    ctx.fillStyle = color === pale ? "#261f40" : "#ffffff";
    if (glyph === "↵" || glyph === "↗") {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 8;
      ctx.lineJoin = "round";
      ctx.stroke(new Path2D(glyph === "↵" ? "M77 25V55H20M41 34L20 55L41 76" : "M26 75L74 27M31 27H74V70"));
      return;
    }
    ctx.font = glyph.length === 1 ? "600 66px sans-serif" : "bold 40px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 50, 52);
  });
  key.position.set(...at);
  key.rotation.set(...rotation);
  key.scale.setScalar(scale);
  return key;
}

export function workstation() {
  const rig = new T.Group(),
    body = new T.Group(),
    keys = new T.Group();
  const material = plastic();
  const display = monitor(body, material);
  keyboard(keys, material);
  body.position.set(0.18, 0.62, 0);
  keys.position.set(0.01, -1.72, 1.31);
  keys.rotation.set(0.17, -0.015, -0.038);
  rig.add(body, keys);

  // A continuous cable connects both parts of the model, even at the back.
  const path = new T.CatmullRomCurve3(
    [
      [1.08, -0.08, -1.36],
      [2.18, -0.32, -1.92],
      [3.04, -0.53, -1.1],
      [2.28, -1.21, 0.09],
      [1.78, -1.34, 0.5],
      [1.31, -1.68, 0.91],
    ].map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const cord = parts(rig, material);
  cord.add(new T.TubeGeometry(path, 54, 0.061, 10, false), grape, [0, 0, 0]);
  cord.finish();

  const caps = [
    keycap(material, "</>", grape, [-2.8, 1.49, 1.3], [0.35, 0.51, 0.49], 0.7),
    keycap(material, "{ }", pale, [2.39, 2.44, 0.25], [-0.39, -0.41, -0.39], 0.64),
    keycap(material, "↵", lavender, [2.91, -1.86, 0.65], [0.55, -0.61, 0.61], 0.8),
  ];
  return { rig, display, caps };
}
