/* The flight outfit he pulls on when the page is scrolled fast: a black leather cape and suit with
   orange trim, black gloves, and the streaks of air behind him. His own shapes underneath are
   unchanged. No other hero's emblem or colours. */
import * as THREE from 'three';

const LEATHER = '#17110F', TRIM = '#FF6112';
const leather = () => new THREE.MeshPhysicalMaterial({ color: LEATHER, roughness: 0.46, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.32, side: THREE.DoubleSide });

export function makeCostume(scene: THREE.Group) {
  const worn: THREE.Object3D[] = [];
  const gloves: { m: THREE.Mesh; skin: THREE.Material }[] = [];
  const glove = leather();
  const shells: THREE.Mesh[] = [];
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const name = (m.material as THREE.Material).name?.toUpperCase() ?? '';
    const part = `${o.name} ${o.parent?.name ?? ''}`;
    if (part.includes('arm_') && name.startsWith('#EDE5D8')) gloves.push({ m, skin: m.material as THREE.Material });
    if (part.includes('body') && name === '#FF6112') shells.push(m);
  });

  /* the suit: a second skin over the lower body, cut off below the face, with an orange belt and hem */
  const skin = leather();
  skin.side = THREE.FrontSide;
  skin.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSuit;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuit = position.y;\ntransformed += normalize(objectNormal) * 0.009;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSuit;')
      .replace('#include <color_fragment>', `#include <color_fragment>
if (vSuit > 0.865) discard;
if (vSuit > 0.838 || (vSuit > 0.555 && vSuit < 0.6)) diffuseColor.rgb = vec3(1.0, 0.12, 0.006);`);
  };
  for (const shell of shells) {
    const over = new THREE.Mesh(shell.geometry, skin);
    over.position.copy(shell.position); over.quaternion.copy(shell.quaternion); over.scale.copy(shell.scale);
    over.frustumCulled = false; over.visible = false;
    shell.parent!.add(over); worn.push(over);
  }

  /* the cape: a sheet from his shoulders, shaped and rippled every frame */
  const COLS = 20, ROWS = [...Array.from({ length: 23 }, (_, i) => (i / 22) * 0.95), 0.951, 0.975, 1];
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((COLS + 1) * ROWS.length * 3), col = new Float32Array(pos.length), index: number[] = [];
  const black = new THREE.Color(LEATHER), orange = new THREE.Color(TRIM);
  ROWS.forEach((v, r) => {
    for (let c = 0; c <= COLS; c++) {
      const i = r * (COLS + 1) + c, shade = v > 0.9505 ? orange : black;
      col.set([shade.r, shade.g, shade.b], i * 3);
      if (r && c) { const a = i, b = i - 1, d = i - (COLS + 1), e = d - 1; index.push(e, b, d, d, b, a); }
    }
  });
  geo.setIndex(index);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cloth = leather(); cloth.color.set('#ffffff'); cloth.vertexColors = true;
  const cape = new THREE.Mesh(geo, cloth); cape.frustumCulled = false;
  const held = new THREE.Group(); held.add(cape);
  /* collar: two leather points at the shoulders, joined by a clasp strap behind */
  const collar = new THREE.Group();
  for (const side of [-1, 1]) {
    const point = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), leather());
    point.position.set(side * 0.47, 1.42, -0.24); point.rotation.set(-0.35, 0, -side * 0.62); point.scale.z = 0.35;
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshStandardMaterial({ color: TRIM, roughness: 0.3, metalness: 0.4 }));
    stud.position.set(side * 0.535, 1.22, 0.1);
    collar.add(point, stud);
  }
  held.add(collar); held.visible = false;

  /* streaks of air, drawn in the world around him and turned to the line of flight */
  const air = new THREE.Group(), lines = new THREE.Group();
  air.add(lines); air.position.set(0, 1, -0.4); air.visible = false;
  const streaks = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#FF6112' : i % 3 === 1 ? '#FFB48A' : '#8F857B', transparent: true, depthWrite: false });
    const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.011 + (i % 3) * 0.004, 0.36, 3, 8), m);
    lines.add(o);
    return { o, m, x: ((i % 2 ? 1 : -1) * (0.62 + ((i * 0.37) % 1) * 0.62)), z: ((i * 0.53) % 1) * 0.8 - 0.4, off: (i * 0.618) % 1 };
  });

  let flow = 0, on = false;
  const smooth = (v: number) => v * v * (3 - 2 * v);

  /** k: how far the outfit is on (0 to 1). roll: his angle on screen. speed: page pixels a second. */
  return {
    held, stage: air,
    update(k: number, roll: number, speed: number, t: number, dt: number) {
      const wear = k > 0.35;
      if (wear !== on) {
        on = wear;
        for (const o of worn) o.visible = wear;
        for (const g of gloves) g.m.material = wear ? glove : g.skin;
      }
      held.visible = k > 0.02; air.visible = k > 0.05 && speed > 300;
      if (!held.visible) return;
      const rush = Math.min(1, speed / 5000), grow = smooth(Math.min(1, k * 1.4));
      flow += dt * (11 + rush * 16);
      collar.scale.setScalar(1); collar.visible = wear;
      ROWS.forEach((v, r) => {
        for (let c = 0; c <= COLS; c++) {
          const u = c / COLS - 0.5, i = (r * (COLS + 1) + c) * 3;
          const width = (0.8 + 0.9 * Math.pow(v, 0.8) * grow) * (1 + 0.09 * v * Math.sin(v * 9 - flow * 1.2 + (u > 0 ? 2.1 : 0)));
          const wave = Math.sin(v * 8.5 - flow + u * 3.2) * (0.04 + 0.13 * v) * v + Math.sin(v * 15 - flow * 1.7 - u * 7) * 0.035 * v;
          pos[i] = u * width + Math.sin(v * 5 - flow * 0.8) * 0.07 * v;
          pos[i + 1] = 1.36 - v * 1.56 * grow - u * u * 0.22 * (1 - v)
            /* a deep scalloped hem that ripples, rounded at the corners */
            + (Math.sin(u * 15 + flow * 0.9) * 0.085 + Math.pow(Math.abs(u) * 2, 4) * 0.24) * v * v * v;
          pos[i + 2] = -0.44 - 0.2 * Math.min(1, v * 3) - 0.22 * v + u * u * (0.9 - v * 0.5) + wave;
        }
      });
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      lines.rotation.z = roll;
      for (const s of streaks) {
        const p = (t * (1.6 + rush * 2.2) + s.off) % 1;
        s.o.position.set(s.x, 1.5 - p * 3.1, s.z);
        s.o.scale.y = 0.6 + rush * 1.2;
        s.m.opacity = Math.sin(p * Math.PI) * 0.75 * k * Math.min(1, speed / 1500);
      }
    },
  };
}
