/**
 * Adapted from Afnan Aerospace Titanium (src/scene/engine/materials.ts), Stage 6.3 of the portfolio.
 * Plain three.js, no React Three Fiber, no drei, no GSAP. The geometry, numbers and look are the original's;
 * only imports and type locations were changed. Kept as close to the original as possible on purpose
 * (the Stage 6.2 visual-fidelity reference is the yardstick).
 */
import * as THREE from 'three'
import { PALETTE } from '../palette'
import type { MatKey, PartId } from './build'

/* --------------------------------------------------------------------- */
/* procedural finishes                                                     */
/* --------------------------------------------------------------------- */

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0
    return s / 0xffffffff
  }
}

type Finish = 'axial' | 'turned' | 'spun'

/**
 * Grey level is roughness (roughnessMap) and height (bumpMap).
 * A lathe maps U around the part and V along the profile, so:
 *   axial: marks vary around the part and run along it
 *   turned: marks vary along the part and run around it
 *   spun: like axial, finer and stronger, so a dome reads as spun metal with marks fanning out
 */
function makeFinish(kind: Finish, seed: number): THREE.CanvasTexture {
  const rand = rng(seed)
  const long = 1024
  const short = 16
  const w = kind === 'turned' ? short : long
  const h = kind === 'turned' ? long : short
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas context unavailable')
  const img = ctx.createImageData(w, h)

  const line = new Float32Array(long)
  let drift = 0
  for (let i = 0; i < long; i++) {
    drift = drift * (kind === 'spun' ? 0.7 : 0.9) + (rand() - 0.5) * (kind === 'spun' ? 0.5 : 0.34)
    const hair = rand() < 0.04 ? (rand() - 0.5) * 0.5 : 0
    line[i] = drift + hair
  }
  const base = kind === 'spun' ? 0.3 : 0.33
  const gain = kind === 'spun' ? 0.22 : 0.17

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = kind === 'turned' ? y : x
      const jitter = (rand() - 0.5) * 0.04
      const v = Math.min(1, Math.max(0, base + line[k] * gain + jitter))
      const i = (y * w + x) * 4
      const g = Math.round(v * 255)
      img.data[i] = g
      img.data[i + 1] = g
      img.data[i + 2] = g
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.NoColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

/* --------------------------------------------------------------------- */
/* the machine turning into a grid                                          */
/* --------------------------------------------------------------------- */

/**
 * One set of uniforms shared by every patched material, so a single write per frame drives them all.
 * Fragments in front of the scan front (world Z above uScan) stop being metal: only the engineering grid
 * remains, drawn from the part's own coordinates (meridians and rings; radial and chord lines on blades).
 * Just behind the front the metal glows. uFade dissolves the grid away in blocks.
 */
export const digitalUniforms = {
  uScan: { value: 99 },
  uFade: { value: 0 },
  uTime: { value: 0 },
  uLineA: { value: new THREE.Color(PALETTE.aviationBlue) },
  uLineB: { value: new THREE.Color(PALETTE.iceSilver) },
  uEdge: { value: new THREE.Color(PALETTE.lightBlue) },
}

function patchDigital(mat: THREE.MeshPhysicalMaterial) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, digitalUniforms)

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDLocal;\nvarying vec3 vDWorld;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 dl = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dl = instanceMatrix * dl;
        #endif
        vDLocal = dl.xyz;
        vDWorld = (modelMatrix * dl).xyz;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vDLocal;
        varying vec3 vDWorld;
        uniform float uScan;
        uniform float uFade;
        uniform float uTime;
        uniform vec3 uLineA;
        uniform vec3 uLineB;
        uniform vec3 uEdge;
        float dHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float dLine(float x, float w) {
          float fw = max(fwidth(x), 1e-4);
          float d = abs(fract(x - 0.5) - 0.5) / fw;
          return 1.0 - smoothstep(w - 0.5, w + 0.5, d);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float dz = vDWorld.z - uScan;
        if (dz > 0.0) {
          if (uFade > 0.001 && dHash(floor(vDLocal * 46.0)) < uFade) discard;
          float a = atan(vDLocal.x, vDLocal.z) / 6.2831853;
          float r = length(vDLocal.xz);
          #ifdef USE_INSTANCING
            float m = max(dLine(r * 10.0, 0.8), dLine(vDLocal.y * 12.0, 0.8));
          #else
            float m = max(dLine(a * 48.0, 0.8), dLine(vDLocal.y * 10.0, 0.8));
          #endif
          if (m < 0.2) discard;
          float flow = 0.5 + 0.5 * sin(vDLocal.y * 5.0 - uTime * 1.5);
          vec3 col = mix(uLineA, uLineB, flow * flow * 0.8) * (0.8 + 0.5 * flow);
          gl_FragColor = vec4(col, 1.0);
        } else {
          #include <opaque_fragment>
          float glow = 1.0 - smoothstep(0.0, 0.22, -dz);
          gl_FragColor.rgb += uEdge * glow * glow * 1.4;
        }`,
      )
  }
  mat.customProgramCacheKey = () => 'digital-grid-v1'
}

/* --------------------------------------------------------------------- */
/* material library: one material per part and finish, so a part can glow  */
/* on its own without lighting everything that shares its metal            */
/* --------------------------------------------------------------------- */

export interface LibraryOptions {
  /** patch in the scan-front grid (the machine itself does; showpieces do not) */
  digital?: boolean
  /** multiplies the roughness map: below 1 is more polished */
  polish?: number
}

export class MaterialLibrary {
  private textures: Record<Finish, THREE.CanvasTexture>
  private mats = new Map<string, THREE.MeshPhysicalMaterial>()
  private opts: Required<LibraryOptions>

  constructor(opts: LibraryOptions = {}) {
    this.opts = { digital: opts.digital ?? true, polish: opts.polish ?? 1 }
    this.textures = {
      axial: makeFinish('axial', 11),
      turned: makeFinish('turned', 23),
      spun: makeFinish('spun', 37),
    }
  }

  get(part: PartId, key: MatKey): THREE.MeshPhysicalMaterial {
    const id = `${part}:${key}`
    let m = this.mats.get(id)
    if (!m) {
      m = this.make(key)
      if (this.opts.digital) patchDigital(m)
      m.emissive = new THREE.Color(PALETTE.lightBlue)
      m.emissiveIntensity = 0
      m.userData.part = part
      this.mats.set(id, m)
    }
    return m
  }

  all() {
    return this.mats.values()
  }

  /** Brightness of the hover and selection glow per part. */
  setGlow(part: PartId, amount: number) {
    for (const m of this.mats.values()) if (m.userData.part === part) m.emissiveIntensity = amount
  }

  /** Fade a whole set out, for showpieces that arrive and leave. */
  setOpacity(o: number) {
    const solid = o > 0.995
    for (const m of this.mats.values()) {
      m.opacity = o
      m.transparent = !solid
      m.depthWrite = o > 0.6
    }
  }

  private make(key: MatKey) {
    const t = this.textures
    const metal = (finish: Finish, color: string, rough: number, bump = 0.5) => {
      const m = new THREE.MeshPhysicalMaterial({
        color,
        metalness: 1,
        roughness: rough * this.opts.polish,
        roughnessMap: t[finish],
        bumpMap: t[finish],
        bumpScale: bump,
      })
      return m
    }
    switch (key) {
      case 'turned':
        return metal('turned', PALETTE.titanium, 1, 0.4)
      case 'axial':
        return metal('axial', PALETTE.titanium, 1, 0.5)
      case 'spun':
        return metal('spun', PALETTE.iceSilver, 1, 0.9)
      case 'blade': {
        const m = metal('axial', PALETTE.iceSilver, 0.82, 0.25)
        return m
      }
      case 'internal':
        return metal('axial', '#8E98A2', 1, 0.3)
      case 'internalDark':
        return metal('turned', '#58626C', 1, 0.3)
      case 'anodized':
        return new THREE.MeshPhysicalMaterial({ color: PALETTE.aviationBlue, metalness: 1, roughness: 0.34 })
      case 'liner':
        return new THREE.MeshPhysicalMaterial({ color: '#0B1015', metalness: 0.25, roughness: 0.86 })
      case 'rub':
        return new THREE.MeshPhysicalMaterial({ color: '#39424B', metalness: 0.5, roughness: 0.68 })
      case 'graphite':
        return new THREE.MeshPhysicalMaterial({ color: PALETTE.graphiteUp, metalness: 0.75, roughness: 0.46 })
    }
  }

  dispose() {
    Object.values(this.textures).forEach((t) => t.dispose())
    this.mats.forEach((m) => m.dispose())
    this.mats.clear()
  }
}
