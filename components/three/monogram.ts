import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { zContours } from "../z-profile";

// Convert the SVG profile to world units with the origin at its centre.
const X = (u: number) => (u - 50) * 0.043;
const Y = (v: number) => (36 - v) * 0.043;
function plateContour(path: (typeof zContours)[number]) {
  const shape = new T.Shape();
  for (const s of path) {
    switch (s[0]) {
      case "M":
        shape.moveTo(X(s[1]), Y(s[2]));
        break;
      case "H":
        shape.lineTo(X(s[1]), shape.currentPoint.y);
        break;
      case "L":
        shape.lineTo(X(s[1]), Y(s[2]));
        break;
      case "C":
        shape.bezierCurveTo(X(s[1]), Y(s[2]), X(s[3]), Y(s[4]), X(s[5]), Y(s[6]));
        break;
    }
  }
  shape.closePath();
  return shape;
}

const vertexShader = /* glsl */ `
  varying vec3 worldNormal, worldPoint, modelPoint;
  void main(){
    modelPoint=position;
    worldNormal=mat3(modelMatrix)*normal;
    vec4 p=modelMatrix*vec4(position,1.);
    worldPoint=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;

// Moving strip lights and a horizon reflected across a satin face and polished rims.
const fragmentShader = /* glsl */ `
  varying vec3 worldNormal,worldPoint,modelPoint;
  uniform float clock;
  uniform vec3 base, reflection;
  uniform float polish, glow;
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
    float edge=pow(max(0.,1.-abs(dot(n,v))),3.);
    float fibre=hash(floor(vec2(p.x*27.,p.y*850.+p.z*100.)))-.5;
    float grain=hash(floor(p.xy*685.))-.5;
    float sky=clamp(.5+r.y*.62,0.,1.);
    float sun=band(r.y+.12-r.x*.16,6.);
    float axis=r.x-.46*r.y+.84+.09*sin(.67*clock);
    float strip=band(axis,11.)+.27*band(axis+.066,55.)+.32*band(axis-.2,17.);
    float rim=band(r.y-.15*r.x+.62,18.)+band(r.y+.33*r.x-.68,20.);
    vec3 flame=vec3(1.,.24,.024);
    float softbox=.54+.40*sky+.19*sin(p.x*1.92+p.y*.68-clock*.4);
    vec3 color=base*(softbox+.048*fibre+.045*grain);
    color+=reflection*(strip+.18*band(axis,2.4)+rim*.38);
    color+=flame*polish*(sun*.7+rim*1.32+edge*.78);
    color+=glow*vec3(1.,.26,.018)*(.86+.14*sin(clock*1.5+worldPoint.x));
    gl_FragColor=vec4(color,1.);
  }`;

export function monogram() {
  const rig = new T.Group();
  const clock = { value: 0 };
  const finish = (base: number, reflection: number, polish: number, glow = 0) =>
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        clock,
        base: { value: new T.Color(base) },
        reflection: { value: new T.Color(reflection) },
        polish: { value: polish },
        glow: { value: glow },
      },
    });
  const ivory = finish(0xd1cec9, 0x9da3ac, 0.18);
  const enamel = finish(0xfa7726, 0xfbb368, 0.32);
  const chrome = finish(0x777478, 0xffffff, 1);
  const copper = finish(0x923b14, 0xffbd8c, 0.85);
  const graphite = finish(0x222126, 0x5d5b5a, 0.18);
  const amber = finish(0x762208, 0xffbd89, 0.6, 1.1);
  const layers: { object: T.Group; z: number; side: number }[] = [];

  zContours.forEach((contour, index) => {
    const shape = plateContour(contour);
    const side = index === 0 ? 1 : -1;
    const bezel = index === 0 ? chrome : copper;
    function slice(z: number, depth: number, bevel: number, face: T.Material, wall: T.Material) {
      const object = new T.Group();
      const geometry = new T.ExtrudeGeometry(shape, {
        depth,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 4,
        curveSegments: 12,
      });
      geometry.translate(0, 0, -depth / 2);
      object.add(new T.Mesh(geometry, [face, wall]));
      layers.push({ object, z, side });
      rig.add(object);
      return object;
    }
    slice(-0.34, 0.115, 0.029, graphite, bezel);
    slice(-0.18, 0.103, 0.018, graphite, graphite);
    slice(-0.055, 0.065, 0.01, amber, amber);
    slice(0.074, 0.118, 0.021, graphite, bezel);
    slice(0.184, 0.028, 0.009, graphite, graphite);
    const plate = slice(0.334, 0.158, 0.041, index === 0 ? ivory : enamel, bezel);

    // Recessed hardware sits only on the two horizontal lands, clear of the slit.
    const dark: T.BufferGeometry[] = [],
      nickel: T.BufferGeometry[] = [];
    for (const u of index === 0 ? [17, 87] : [25, 84]) {
      const x = X(u),
        y = Y(index === 0 ? 7.5 : 64.5);
      dark.push(new T.CylinderGeometry(0.042, 0.042, 0.005, 20).rotateX(Math.PI / 2).translate(x, y, 0.122));
      nickel.push(new T.TorusGeometry(0.043, 0.004, 4, 20).translate(x, y, 0.126));
      nickel.push(new T.CylinderGeometry(0.022, 0.022, 0.005, 6).rotateX(Math.PI / 2).translate(x, y, 0.125));
      dark.push(new T.BoxGeometry(0.019, 0.006, 0.002).rotateZ(-0.6).translate(x, y, 0.128));
    }
    if (index === 0)
      for (let i = 0; i < 14; i++) {
        dark.push(
          new T.BoxGeometry(0.012, 0.1, 0.004).rotateZ(-0.6).translate(X(24 + i * 0.94), Y(7.5), 0.121),
        );
      }
    for (const [geos, material] of [
      [dark, graphite],
      [nickel, chrome],
    ] as const) {
      plate.add(new T.Mesh(mergeGeometries(geos), material));
      geos.forEach((g) => g.dispose());
    }
  });

  function pose(time: number, x: number, y: number, t: number) {
    clock.value = time;
    const cut = T.MathUtils.smoothstep(t, 0.08, 0.82);
    const pass = T.MathUtils.smoothstep(t, 0.37, 1);
    const open = T.MathUtils.smoothstep(t, 0.024, 0.54);
    rig.rotation.set(
      -0.225 + x + 0.044 * Math.sin(time * 0.71) - cut * 0.17,
      -0.415 + y + 0.099 * Math.sin(time * 0.58) - cut * 1.41,
      -0.097 + 0.041 * Math.sin(time * 0.48) + cut * 0.61,
      "ZXY",
    );
    rig.position.set(0.03, 0.07 * Math.sin(time * 1.1), pass * 5.15);
    // Open across the seam first, then fan the layers along their depth axis.
    const gap = open * 0.61 + 0.011 * (1 - Math.cos(time * 1.18));
    for (const { object, z, side } of layers) {
      object.position.set(-side * gap * 0.57, side * gap + z * pass * 0.93, z * (1 + cut * 5.2 + pass * 6.5));
      object.rotation.z = z * cut * 0.78;
    }
  }
  return { rig, pose };
}
