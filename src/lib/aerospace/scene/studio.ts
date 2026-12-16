/**
 * The studio: key light with a shadow, a cool rim, a travelling inspection light, the reflection environment, the
 * dark glossy floor and its pool of shade. Ported from the original's Studio.tsx; the environment is drei's
 * `<Environment><Lightformer/></Environment>` rebuilt by hand (same panels, same positions, same 256 px half-float
 * cube map rendered once), because plain three.js has no Lightformer.
 */

import * as THREE from "three";
import { PALETTE } from "../palette";
import { STAND_FLOOR } from "../engine/build";
import type { FrameCtx } from "./context";
import type { Tier } from "../types";

const { smoothstep, lerp } = THREE.MathUtils;

const FLOOR_Y = -STAND_FLOOR - 0.0225 - 0.002;

/** A value that moves smoothly between one setting per scene (u = 0 hero, 1 to 4 the scenes, 5 the closing frame). */
function across(u: number, v: number[]): number {
  const i = Math.min(v.length - 2, Math.max(0, Math.floor(u)));
  return lerp(v[i], v[i + 1], smoothstep(u - i, 0.15, 0.85));
}

/** One emissive panel of the reflection environment (drei's Lightformer). It faces the middle of the room. */
function lightformer(
  form: "rect" | "circle",
  intensity: number,
  color: string,
  position: [number, number, number],
  scale: number | [number, number],
): { mesh: THREE.Mesh; dispose: () => void } {
  const geometry = form === "circle" ? new THREE.RingGeometry(0, 0.5, 64) : new THREE.PlaneGeometry(1, 1);
  const material = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
  material.color.set(color).multiplyScalar(intensity);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (Array.isArray(scale)) mesh.scale.set(scale[0], scale[1], 1);
  else mesh.scale.setScalar(scale);
  mesh.lookAt(0, 0, 0);
  return {
    mesh,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

function radialTexture(stops: [number, string][], size = 256): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas context unavailable");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export class Studio {
  private readonly key: THREE.DirectionalLight;
  private readonly rim: THREE.SpotLight;
  private readonly sweep: THREE.PointLight;
  private readonly envTarget: THREE.WebGLCubeRenderTarget;
  private readonly floorGroup = new THREE.Group();
  private readonly floorMat: THREE.MeshStandardMaterial;
  private readonly poolMesh: THREE.Mesh;
  private readonly textures: THREE.Texture[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly tint = new THREE.Color();

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    tier: Tier,
  ) {
    // lights
    this.key = new THREE.DirectionalLight(PALETTE.cloudWhite);
    this.key.position.set(-4.5, 7, 6.5);
    this.key.castShadow = tier === "high";
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0002;
    this.key.shadow.normalBias = 0.025;
    this.key.shadow.radius = 5;
    Object.assign(this.key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
    this.key.shadow.camera.updateProjectionMatrix();

    this.sweep = new THREE.PointLight(PALETTE.lightBlue, 1, 9, 1.6);
    this.rim = new THREE.SpotLight(PALETTE.lightBlue, 1, 30, 0.42, 1, 1.4);
    this.rim.position.set(7, 3.5, -6.5);
    scene.add(this.key, this.sweep, this.rim);

    // the reflection environment: six emissive panels seen once from the middle of the room
    const virtual = new THREE.Scene();
    virtual.background = new THREE.Color("#000000");
    const panels = [
      lightformer("rect", 2.6, PALETTE.cloudWhite, [0, 7, 3], [11, 5]),
      lightformer("rect", 5.2, PALETTE.lightBlue, [-7.5, 1.2, 2.5], [1.3, 9]),
      lightformer("rect", 4, PALETTE.iceSilver, [7.5, 0.6, -1.5], [1, 8]),
      lightformer("circle", 3, PALETTE.iceSilver, [0, 1, -9], 6),
      lightformer("rect", 3.4, PALETTE.cloudWhite, [-2, 3.5, 10], [12, 5]),
      lightformer("rect", 0.7, PALETTE.aviationBlue, [0, -4, 3], [12, 2]),
    ];
    panels.forEach((p) => virtual.add(p.mesh));
    this.envTarget = new THREE.WebGLCubeRenderTarget(256);
    this.envTarget.texture.type = THREE.HalfFloatType;
    new THREE.CubeCamera(0.1, 1000, this.envTarget).update(renderer, virtual);
    scene.environment = this.envTarget.texture;
    panels.forEach((p) => p.dispose());

    // the floor: a dark glossy disc that fades into the background, and a soft pool of shade under the machine
    const fade = radialTexture([[0, "#fff"], [0.42, "#bbb"], [0.75, "#222"], [1, "#000"]]);
    const pool = radialTexture([[0, "rgba(0,0,0,0.78)"], [0.55, "rgba(0,0,0,0.34)"], [1, "rgba(0,0,0,0)"]]);
    this.textures.push(fade, pool);
    const disc = new THREE.CircleGeometry(22, 96);
    this.floorMat = new THREE.MeshStandardMaterial({ color: PALETTE.graphite, metalness: 0.7, roughness: 0.5, alphaMap: fade, transparent: true });
    const floor = new THREE.Mesh(disc, this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const poolGeo = new THREE.PlaneGeometry(4.4, 6.6);
    const poolMat = new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, toneMapped: false });
    this.poolMesh = new THREE.Mesh(poolGeo, poolMat);
    this.poolMesh.rotation.x = -Math.PI / 2;
    this.poolMesh.position.set(0, 0.003, -0.1);
    this.floorGroup.position.set(0, FLOOR_Y, 0);
    this.floorGroup.add(floor, this.poolMesh);
    scene.add(this.floorGroup);
    this.geometries.push(disc, poolGeo);
    this.materials.push(this.floorMat, poolMat);
  }

  update({ motion }: FrameCtx): void {
    const u = motion.u;
    const l = smoothstep(motion.light, 0, 1); // the room comes up with the opening
    const open = 0.35 + 0.65 * smoothstep(motion.reveal, 0.1, 1);
    const apart = motion.explode;
    const digital = smoothstep(motion.net, 0, 1) * (1 - smoothstep(motion.show, 0.1, 0.8));
    const close = 1 - 0.55 * motion.outro;
    this.scene.environmentIntensity = (0.04 + 1.3 * l * open * (1 - 0.3 * apart) * (1 - 0.5 * digital)) * close;

    this.key.position.set(
      across(u, [-4.5, -6, 4.2, -3, 0, 0]),
      across(u, [7, 4.8, 4, 8, 7, 8]),
      across(u, [6.5, 5, -3.5, 6, 8, 8]),
    );
    this.key.intensity = 2.3 * l * across(u, [1, 1.05, 0.72, 0.4, 0.5, 0.25]);
    this.key.color.set(PALETTE.cloudWhite).lerp(this.tint.set(PALETTE.lightBlue), 0.5 * across(u, [0, 0, 0.6, 1, 0.4, 0.3]));

    this.rim.position.set(lerp(7, -7, motion.guides), 3.5, lerp(-6.5, -2, motion.guides));
    this.rim.intensity = 26 * l * across(u, [1, 1.1, 1.8, 1.5, 0.9, 0.4]);

    // an inspection light travelling the length of the assembly while it separates
    this.sweep.position.set(0, 1.9, lerp(3.6, -5.6, smoothstep(u, 1.35, 2.5)));
    this.sweep.intensity = 10 * l * motion.guides * (1 - smoothstep(u, 2.5, 2.95));

    // the floor
    this.poolMesh.rotation.z = -motion.yaw;
    const room = 1 - smoothstep(motion.floor, 0.1, 0.8);
    this.poolMesh.visible = room > 0.02;
    this.floorMat.opacity = room;
    this.floorMat.visible = room > 0.01;
  }

  dispose(): void {
    this.scene.remove(this.key, this.sweep, this.rim, this.floorGroup);
    this.key.shadow.map?.dispose();
    this.rim.shadow.map?.dispose();
    if (this.scene.environment === this.envTarget.texture) this.scene.environment = null;
    this.envTarget.dispose();
    this.textures.forEach((t) => t.dispose());
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
