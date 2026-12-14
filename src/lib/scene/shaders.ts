/**
 * Small GPU programs (shaders) for the cinematic background.
 * Plain text; nothing here runs until the 3D scene starts.
 *
 * The two `#include` lines at the end of each fragment shader make the colours
 * come out right both when the scene is drawn straight to the screen and when
 * it goes through the post-processing pipeline.
 */

/**
 * Floating dust and light specks. All the motion happens on the graphics
 * card, so 500 specks cost almost nothing per frame.
 *
 * Each speck keeps a fixed place in the world. Its height is wrapped around the
 * camera, so there is always the same amount of dust on screen however far the
 * visitor has scrolled, and it still slides past at the right speed for its depth.
 *
 * Per-speck data (aData): x = random seed, y = size in pixels, z = rise speed,
 * w = kind (0 = glowing speck, 1 = large soft out-of-focus disc).
 */
export const PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uCamY;
  uniform float uWindow;
  uniform float uHalfW;
  uniform float uDist;
  uniform float uPx;
  uniform float uIntro;
  uniform float uGain;
  uniform float uAspect;
  // Clicks: xy = where (screen position, -1..1), z = when (scene seconds), w = 1 while in use
  uniform vec4 uWaveA;
  uniform vec4 uWaveB;
  attribute vec4 aData;
  varying float vSeed;
  varying float vAlpha;
  varying float vKind;
  varying float vSpark;

  // How strongly a click is lighting up a speck at this screen position: a bright flash
  // where the click happened, and a ring of light that spreads outwards and fades.
  float sparkle(vec4 wave, vec2 ndc) {
    if (wave.w < 0.5) return 0.0;
    float age = uTime - wave.z;
    if (age < 0.0 || age > 2.6) return 0.0;
    float dist = length((ndc - wave.xy) * vec2(uAspect, 1.0));
    float radius = 0.05 + age * 0.75;
    float band = 0.17 + age * 0.08;
    float offset = (dist - radius) / band;
    float ring = exp(-offset * offset); // (not pow(): pow of a negative number is undefined and can give NaN)
    float core = exp(-dist * dist / (0.05 + age * 0.06)) * exp(-age * 2.6);
    return (ring * 1.5 + core * 2.0) * exp(-age * 0.8);
  }

  void main() {
    float depthScale = (uDist - position.z) / uDist;
    vec3 p;
    p.z = position.z;
    p.x = position.x * uHalfW * depthScale * 1.1 + sin(uTime * 0.12 + aData.x * 40.0) * 0.25;

    float phase = position.y + uTime * aData.z / uWindow - uCamY / uWindow;
    float wrapped = fract(phase);
    p.y = uCamY + (wrapped - 0.5) * uWindow + sin(uTime * 0.2 + aData.x * 20.0) * 0.12;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float dist = max(-mv.z, 0.5);

    vec2 ndc = gl_Position.xy / gl_Position.w;
    float spark = min(sparkle(uWaveA, ndc) + sparkle(uWaveB, ndc), 2.5) * mix(1.0, 0.25, aData.w);
    vSpark = spark;
    gl_PointSize = aData.y * uPx * (uDist / dist) * (1.0 + spark * 1.4);

    float edge = smoothstep(0.0, 0.1, wrapped) * (1.0 - smoothstep(0.9, 1.0, wrapped));
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aData.x * 1.6) + aData.x * 30.0);
    float far = 1.0 - smoothstep(20.0, 36.0, dist);
    vSeed = aData.x;
    vKind = aData.w;
    vAlpha = edge * twinkle * far * uIntro * uGain * (1.0 + spark * 3.5);
  }
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vSeed;
  varying float vAlpha;
  varying float vKind;
  varying float vSpark;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float glow = pow(max(1.0 - d, 0.0001), 2.2);
    float disc = smoothstep(1.0, 0.72, d);
    float shape = mix(glow, disc, vKind);
    vec3 color = mix(uColorA, uColorB, vSeed) * mix(2.4, 0.9, vKind);
    // a lit-up speck turns bright white-violet
    color = mix(color, vec3(1.0, 0.92, 1.0) * 3.2, clamp(vSpark, 0.0, 1.0) * (1.0 - vKind));
    gl_FragColor = vec4(color, vAlpha * shape * mix(0.95, 0.07, vKind));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * A soft shaft of light: bright at the top, fading downwards and towards its
 * edges, with a slow shimmer. Drawn additively behind the portrait.
 */
export const BEAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const BEAM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    // Every value is kept finite and positive on purpose: a single NaN here would be smeared
    // across the whole screen by the glow (bloom) blur and blank the entire 3D layer.
    float x = abs(vUv.x - 0.5) * 2.0;
    float edge = max(1.0 - x, 0.0001);
    float across = edge * edge * sqrt(edge); // about edge^2.5, without pow()
    float h = clamp(vUv.y, 0.0001, 1.0);
    float along = smoothstep(0.0, 0.3, h) * sqrt(h) * (1.0 - smoothstep(0.9, 1.0, h));
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.35 + uSeed * 6.0 + h * 3.0);
    float a = clamp(across * along * shimmer * uIntensity, 0.0, 1.0);
    gl_FragColor = vec4(max(uColor, vec3(0.0)), a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Cinematic colour grade, applied to the whole picture at the end:
 * cool-violet tint in the shadows, a touch of blue-white in the highlights,
 * and a soft vignette that darkens the corners.
 */
export const GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null as unknown },
    uVignette: { value: 0.34 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      // multiplies (never adds), so the black background stays exactly as dark as the page
      c.rgb *= mix(vec3(1.0), vec3(1.04, 0.97, 1.16), 1.0 - smoothstep(0.0, 0.22, l));
      c.rgb *= mix(vec3(1.0), vec3(0.97, 0.99, 1.06), smoothstep(0.3, 1.6, l));
      vec2 q = vUv - 0.5;
      float v = 1.0 - uVignette * smoothstep(0.32, 0.95, length(q) * 1.4);
      c.rgb *= v;
      gl_FragColor = c;
    }
  `,
};

/**
 * A soft round glow, drawn behind a shape while it is lit up (hover or click).
 * It is a flat plane that always faces the camera.
 */
export const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(1.0 - d, 0.0001), 2.2) * uOpacity;
    gl_FragColor = vec4(uColor * 1.6, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * A burst of glowing sparks that flies out from where you clicked, slows down,
 * drifts up a little and fades. Positions are worked out on the graphics card
 * from the click point, so 80 sparks cost almost nothing. They are drawn on
 * the screen, not in the world, so they do not slide when the page scrolls
 * (a burst only lasts about two seconds).
 *
 * Per-spark data (aBurst): x = direction (radians), y = speed, z = size in
 * pixels, w = which of the two click slots it belongs to.
 */
export const BURST_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPx;
  uniform float uAspect;
  uniform vec4 uBurstA;
  uniform vec4 uBurstB;
  attribute vec4 aBurst;
  varying float vLife;
  varying float vHeat;

  void main() {
    vec4 b = aBurst.w < 0.5 ? uBurstA : uBurstB;
    float life = 1.3 + fract(aBurst.x * 7.31) * 0.8;
    float age = uTime - b.z;
    float t = age / life;
    if (b.w < 0.5 || age < 0.0 || t > 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vLife = 0.0;
      vHeat = 0.0;
      return;
    }
    float travel = aBurst.y * life * (1.0 - pow(max(1.0 - t, 0.0001), 2.2));
    vec2 dir = vec2(cos(aBurst.x), sin(aBurst.x));
    vec2 pos = b.xy + dir * travel * vec2(1.0 / uAspect, 1.0);
    pos.y += t * t * 0.07;
    gl_Position = vec4(pos, 0.0, 1.0);
    float twinkle = 0.7 + 0.3 * sin(age * 18.0 + aBurst.x * 40.0);
    vLife = (1.0 - t) * smoothstep(0.0, 0.05, t) * twinkle;
    vHeat = 1.0 - t;
    gl_PointSize = aBurst.z * uPx * (0.55 + 0.9 * (1.0 - t));
  }
`;

export const BURST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vLife;
  varying float vHeat;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    // a soft round glow with a hot white core, plus a faint four-point star shape
    float glow = pow(max(1.0 - d, 0.0001), 1.7);
    float cross = max(0.0, 1.0 - abs(c.x) * 9.0) * max(0.0, 1.0 - abs(c.y) * 2.4)
                + max(0.0, 1.0 - abs(c.y) * 9.0) * max(0.0, 1.0 - abs(c.x) * 2.4);
    float shape = glow + cross * 0.8;
    vec3 color = mix(uColor, vec3(1.0), pow(max(1.0 - d, 0.0001), 2.5) * (0.4 + 0.6 * vHeat)) * 3.4;
    gl_FragColor = vec4(color, clamp(shape, 0.0, 1.0) * vLife);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
