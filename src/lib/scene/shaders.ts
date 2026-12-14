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
  attribute vec4 aData;
  varying float vSeed;
  varying float vAlpha;
  varying float vKind;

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
    gl_PointSize = aData.y * uPx * (uDist / dist);

    float edge = smoothstep(0.0, 0.1, wrapped) * (1.0 - smoothstep(0.9, 1.0, wrapped));
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.8 + aData.x * 1.6) + aData.x * 30.0);
    float far = 1.0 - smoothstep(20.0, 36.0, dist);
    vSeed = aData.x;
    vKind = aData.w;
    vAlpha = edge * twinkle * far * uIntro;
  }
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vSeed;
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float glow = pow(1.0 - d, 2.2);
    float disc = smoothstep(1.0, 0.72, d);
    float shape = mix(glow, disc, vKind);
    vec3 color = mix(uColorA, uColorB, vSeed) * mix(2.4, 0.9, vKind);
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
    float x = abs(vUv.x - 0.5) * 2.0;
    float across = pow(max(1.0 - x, 0.0), 2.4);
    float along = smoothstep(0.0, 0.3, vUv.y) * pow(vUv.y, 0.9) * (1.0 - smoothstep(0.9, 1.0, vUv.y));
    float shimmer = 0.78 + 0.22 * sin(uTime * 0.35 + uSeed * 6.0 + vUv.y * 3.0);
    float a = across * along * shimmer * uIntensity;
    gl_FragColor = vec4(uColor, a);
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
