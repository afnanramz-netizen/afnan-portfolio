/**
 * A very cheap stand-in for an engine piece, used ONLY to find what is under the pointer.
 *
 * Testing the pointer against the real geometry meant testing about 1.8 million triangles on every mouse move, which
 * made slower machines drop to a few frames a second. Every piece of the engine is turned around its axis (local +Y), so
 * a simple turned shape with the same inner and outer outline, length and angle span is a close match, and a few hundred
 * triangles instead. It is never added to the scene or drawn; it only borrows the real piece's position when picking.
 */

import * as THREE from "three";

const SEGMENTS = 32;
const SLICES = 14;
/** vertices looked at per piece: plenty for an outline, and quick */
const SAMPLES = 700;
const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

export function pickProxy(geometry: THREE.BufferGeometry, instances?: THREE.Matrix4[]): THREE.Mesh {
  const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
  const matrices = instances ?? [null];
  const perCopy = Math.max(60, Math.floor(SAMPLES / matrices.length));
  const step = Math.max(1, Math.floor(pos.count / perCopy));
  const count = Math.ceil(pos.count / step) * matrices.length;
  const radius = new Float32Array(count);
  const height = new Float32Array(count);
  const angles = new Uint8Array(72); // 5 degree bins around the axis
  const v = new THREE.Vector3();
  let n = 0;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (const m of matrices) {
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i);
      if (m) v.applyMatrix4(m);
      const r = Math.hypot(v.x, v.z);
      radius[n] = r;
      height[n] = v.y;
      n++;
      if (r > 1e-3) angles[Math.floor((Math.atan2(v.x, v.z) + Math.PI * 2) / (Math.PI / 36)) % 72] = 1;
      if (v.y < yMin) yMin = v.y;
      if (v.y > yMax) yMax = v.y;
    }
  }
  // the inner and outer radius in slices along the axis, so a cone or a flared casing keeps its shape
  const length = Math.max(yMax - yMin, 1e-3);
  const rMin = new Float32Array(SLICES).fill(Infinity);
  const rMax = new Float32Array(SLICES).fill(-1);
  for (let i = 0; i < n; i++) {
    const k = Math.min(SLICES - 1, Math.floor(((height[i] - yMin) / length) * SLICES));
    if (radius[i] < rMin[k]) rMin[k] = radius[i];
    if (radius[i] > rMax[k]) rMax[k] = radius[i];
  }
  // the covered angle: a cut-away casing must keep its opening, so find the widest empty stretch
  let gapStart = 0;
  let gap = 0;
  for (let i = 0, run = 0; i < 144; i++) {
    run = angles[i % 72] ? 0 : run + 1;
    if (run > gap && run <= 72) {
      gap = run;
      gapStart = (i - run + 1 + 72) % 72;
    }
  }
  const full = gap < 4; // tiny holes (spacing between bolts) count as a full ring
  const phiStart = full ? 0 : ((gapStart + gap) % 72) * (Math.PI / 36);
  const phiLength = full ? Math.PI * 2 : (72 - gap) * (Math.PI / 36);
  // one closed outline: up the outside, back down the inside; thin pieces get a little body so they can be hovered
  const outer: THREE.Vector2[] = [];
  const inner: THREE.Vector2[] = [];
  for (let k = 0; k < SLICES; k++) {
    if (rMax[k] < 0) continue; // an empty slice: the neighbours join up
    const low = yMin + (k / SLICES) * length - 0.003;
    const high = yMin + ((k + 1) / SLICES) * length + 0.003;
    const lo = Math.max(0, rMin[k] - 0.003);
    const hi = Math.max(rMax[k] + 0.003, lo + 0.012);
    outer.push(new THREE.Vector2(hi, low), new THREE.Vector2(hi, high));
    inner.push(new THREE.Vector2(lo, low), new THREE.Vector2(lo, high));
  }
  const profile = [...outer, ...inner.reverse(), outer[0]];
  const proxy = new THREE.Mesh(new THREE.LatheGeometry(profile, SEGMENTS, phiStart, phiLength), material);
  proxy.matrixAutoUpdate = false;
  return proxy;
}
