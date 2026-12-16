export interface CompiledShaderProgram {
  program: WebGLProgram;
  vertexShader: WebGLShader;
  fragmentShader: WebGLShader;
}

export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function createShaderProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string
): CompiledShaderProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  return { program, vertexShader, fragmentShader };
}

export function disposeShaderProgram(
  gl: WebGLRenderingContext,
  compiled: CompiledShaderProgram | null
): void {
  if (!compiled) return;
  gl.deleteProgram(compiled.program);
  gl.deleteShader(compiled.vertexShader);
  gl.deleteShader(compiled.fragmentShader);
}

/**
 * Per-surface padded-quad vertex shader.
 * Operates in CSS pixel space for crisp SDF anti-aliasing regardless of DPR.
 */
export const SURFACE_VERTEX_SHADER = `
precision highp float;

attribute vec2 a_screenPos;
attribute vec2 a_localPos;
attribute vec2 a_halfSize;
attribute vec4 a_meta;   // x: cornerRadius, y: tier (0=card, 1=button, 2=panel), z: press, w: hover
attribute vec4 a_accent; // rgba optical tint

uniform vec2 u_resolution;

varying vec2 v_screenPos;
varying vec2 v_localPos;
varying vec2 v_halfSize;
varying vec4 v_meta;
varying vec4 v_accent;

void main() {
  vec2 clip = (a_screenPos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_screenPos = a_screenPos;
  v_localPos = a_localPos;
  v_halfSize = a_halfSize;
  v_meta = a_meta;
  v_accent = a_accent;
}
`;

/**
 * Pure Signed Distance Field Liquid Glass Fragment Shader.
 * Features:
 * - Exact sdRoundedBox + polynomial smooth-min (smin) liquid deformation
 * - Touch / pointer-driven surface ripple and lens bulge
 * - Finite-difference SDF meniscus normal for edge bevel curvature
 * - Simulated multi-channel RGB refraction & dispersion over ambient sky field
 * - Dynamic Fresnel rim & pointer-tracking specular caustic highlight
 * - Smooth SDF elevation shadow outside the glass boundary
 */
export const SURFACE_FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform vec2 u_pointer;       // CSS px (-9999 if inactive)
uniform float u_pointerDown;  // 0..1
uniform float u_darkMode;     // 0.0 light, 1.0 dark
uniform float u_time;

varying vec2 v_screenPos;
varying vec2 v_localPos;
varying vec2 v_halfSize;
varying vec4 v_meta;
varying vec4 v_accent;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  float clampedR = min(r, min(b.x, b.y));
  vec2 q = abs(p) - max(b - vec2(clampedR), vec2(0.0));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - clampedR;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / max(k, 0.0001);
  return min(a, b) - h * h * k * 0.25;
}

// Evaluate SDF at any local coordinate with touch/press liquid deformation
float evalSurfaceSDF(vec2 localP, vec2 halfSize, float radius, float tier, float press, float hover, vec2 localPointer, float ptrActive) {
  float dBox = sdRoundedBox(localP, halfSize, radius);

  // Subtle fluid expansion when pressing an interactive button or hovering a card
  float expand = press * (tier > 0.5 && tier < 1.5 ? 2.4 : 1.1) + hover * 0.65;

  if (ptrActive > 0.05) {
    vec2 delta = localP - localPointer;
    float ptrDist = length(delta);
    float influenceRadius = tier > 0.5 && tier < 1.5 ? 64.0 : 96.0;
    float falloff = exp(-(ptrDist * ptrDist) / (influenceRadius * influenceRadius));

    // Touch droplet SDF blended via smooth-min near the glass edge
    float dropR = mix(8.0, 22.0, press);
    float dTouch = ptrDist - dropR;
    float smoothK = mix(6.0, 14.0, press) * falloff * ptrActive;

    // Gentle radial liquid ripple when tapped/pressed
    float ripple = sin(ptrDist * 0.16 - u_time * 8.5) * exp(-ptrDist * 0.032) * press * 1.45;
    float blended = smin(dBox - expand, dTouch + 10.0, smoothK);
    return mix(dBox - expand, blended, 0.42 * falloff * (0.35 + press * 0.65)) - ripple;
  }

  return dBox - expand;
}

// Procedural ambient sky/nebula backdrop matching EverydayHub's starfield palette
vec3 sampleAmbientBackdrop(vec2 uv, float dark) {
  float t = u_time * 0.14;
  float waveA = 0.5 + 0.5 * sin(uv.x * 3.1 + uv.y * 2.2 + t);
  float waveB = 0.5 + 0.5 * cos(uv.x * 2.4 - uv.y * 3.4 - t * 0.7);
  float glowTopLeft = exp(-length(uv - vec2(0.18, 0.16)) * 2.6);
  float glowRight = exp(-length(uv - vec2(0.84, 0.42)) * 2.3);
  float glowBottom = exp(-length(uv - vec2(0.42, 0.88)) * 2.5);

  if (dark > 0.5) {
    vec3 base = vec3(0.045, 0.068, 0.135);
    vec3 skyBlue = vec3(0.16, 0.36, 0.74);
    vec3 indigo = vec3(0.32, 0.22, 0.68);
    vec3 cyan = vec3(0.10, 0.48, 0.65);
    vec3 col = base;
    col = mix(col, skyBlue, 0.24 * waveA + 0.28 * glowTopLeft);
    col = mix(col, indigo, 0.20 * waveB + 0.26 * glowRight);
    col += cyan * (0.14 * glowBottom);
    return col;
  } else {
    vec3 base = vec3(0.955, 0.972, 0.998);
    vec3 iceBlue = vec3(0.83, 0.90, 0.995);
    vec3 softViolet = vec3(0.89, 0.86, 0.99);
    vec3 skyMint = vec3(0.84, 0.95, 0.985);
    vec3 col = base;
    col = mix(col, iceBlue, 0.42 * waveA + 0.34 * glowTopLeft);
    col = mix(col, softViolet, 0.32 * waveB + 0.30 * glowRight);
    col = mix(col, skyMint, 0.22 * glowBottom);
    return col;
  }
}

void main() {
  float radius = v_meta.x;
  float tier = v_meta.y;
  float press = clamp(v_meta.z, 0.0, 1.0);
  float hover = clamp(v_meta.w, 0.0, 1.0);

  vec2 centerScreen = v_screenPos - v_localPos;
  float ptrActive = step(-1000.0, u_pointer.x);
  vec2 localPointer = u_pointer - centerScreen;

  // Slightly warp sampling near pointer when pressed for concave-convex fluid elasticity
  vec2 sampleLocal = v_localPos;
  if (ptrActive > 0.5 && (press > 0.01 || hover > 0.01)) {
    vec2 toPtr = v_localPos - localPointer;
    float distPtr = length(toPtr);
    float warpStrength = (press * 0.14 + hover * 0.03) * exp(-distPtr * 0.018);
    sampleLocal -= toPtr * warpStrength;
  }

  float d = evalSurfaceSDF(sampleLocal, v_halfSize, radius, tier, press, hover, localPointer, ptrActive);

  // Outer drop shadow & ambient occlusion halo for d > 0
  float shadowRange = tier > 0.5 && tier < 1.5 ? 16.0 : 22.0;
  if (d > 1.8) {
    float shadowFalloff = exp(-max(d - 1.2, 0.0) / (shadowRange * 0.38));
    float shadowAlpha = shadowFalloff * mix(0.11, 0.24, u_darkMode) * (1.0 - press * 0.25);
    vec3 shadowCol = mix(vec3(0.10, 0.16, 0.32), vec3(0.0, 0.01, 0.04), u_darkMode);
    gl_FragColor = vec4(shadowCol, shadowAlpha);
    return;
  }

  // Analytical finite-difference SDF gradient for curved glass meniscus normal
  float eps = 1.35;
  float dx = evalSurfaceSDF(sampleLocal + vec2(eps, 0.0), v_halfSize, radius, tier, press, hover, localPointer, ptrActive)
           - evalSurfaceSDF(sampleLocal - vec2(eps, 0.0), v_halfSize, radius, tier, press, hover, localPointer, ptrActive);
  float dy = evalSurfaceSDF(sampleLocal + vec2(0.0, eps), v_halfSize, radius, tier, press, hover, localPointer, ptrActive)
           - evalSurfaceSDF(sampleLocal - vec2(0.0, eps), v_halfSize, radius, tier, press, hover, localPointer, ptrActive);

  vec2 grad = normalize(vec2(dx, dy) + vec2(1e-5));

  // Bevel curvature inside the glass edge
  float bevelWidth = tier > 0.5 && tier < 1.5 ? 14.0 : 22.0;
  float edgeT = smoothstep(-bevelWidth, 0.0, d);
  float rimBend = pow(edgeT, 1.45) * 0.82;

  // Touch lens depression normal around pointer/finger
  vec2 touchTilt = vec2(0.0);
  if (ptrActive > 0.5) {
    vec2 toPtr = localPointer - sampleLocal;
    float ptrDist = length(toPtr);
    float lensBand = exp(-ptrDist * 0.022) * (0.14 + press * 0.42 + hover * 0.12);
    touchTilt = normalize(toPtr + vec2(1e-4)) * lensBand * sin(min(ptrDist * 0.045, 3.14159));
  }

  vec2 nXY = grad * rimBend - touchTilt;
  float nZ = sqrt(max(0.08, 1.0 - dot(nXY, nXY)));
  vec3 N = normalize(vec3(nXY, nZ));

  // Screen UV & simulated RGB chromatic dispersion refraction
  vec2 screenUV = v_screenPos / max(u_resolution, vec2(1.0));
  vec2 refractOffset = N.xy * (0.026 + press * 0.014);

  vec3 refracted;
  refracted.r = sampleAmbientBackdrop(screenUV - refractOffset * 0.78, u_darkMode).r;
  refracted.g = sampleAmbientBackdrop(screenUV - refractOffset * 1.00, u_darkMode).g;
  refracted.b = sampleAmbientBackdrop(screenUV - refractOffset * 1.24, u_darkMode).b;

  // Blend optical surface tint (primary blue, violet accent, rose, neutral glass)
  vec3 glassColor = mix(refracted, v_accent.rgb, v_accent.a);

  // Subtle internal vertical studio sheen (thicker bottom / brighter top meniscus)
  float verticalFrac = clamp((sampleLocal.y / max(v_halfSize.y, 1.0)) * 0.5 + 0.5, 0.0, 1.0);
  glassColor += mix(vec3(0.05, 0.06, 0.08), vec3(0.02, 0.03, 0.06), u_darkMode) * (1.0 - verticalFrac);

  // Studio rim light + dynamic pointer/finger tracking specular caustic
  vec3 studioLightDir = normalize(vec3(-0.45, -0.65, 0.78));
  float studioSpec = pow(max(dot(N, studioLightDir), 0.0), 28.0) * mix(0.24, 0.16, u_darkMode);

  float pointerGlow = 0.0;
  float pointerSpec = 0.0;
  if (ptrActive > 0.5) {
    vec2 ptrDelta = u_pointer - v_screenPos;
    float ptrDist = length(ptrDelta);
    float spotFalloff = exp(-ptrDist / mix(190.0, 140.0, tier > 0.5 && tier < 1.5 ? 1.0 : 0.0));
    vec3 L = normalize(vec3(ptrDelta / 220.0, 0.68));
    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
    pointerSpec = pow(max(dot(N, H), 0.0), mix(34.0, 18.0, press)) * spotFalloff * (0.28 + hover * 0.25 + press * 0.36);
    pointerGlow = spotFalloff * (0.08 + hover * 0.09 + press * 0.14);
  }

  // Fresnel optical border highlight along the exact SDF silhouette
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.1);
  float innerRim = smoothstep(-2.4, -0.35, d) * (1.0 - smoothstep(-0.35, 0.9, d));
  vec3 rimColor = mix(vec3(1.0, 1.0, 1.0), vec3(0.68, 0.84, 1.0), u_darkMode);
  float rimStrength = (fresnel * mix(0.55, 0.48, u_darkMode) + innerRim * mix(0.45, 0.30, u_darkMode)) * (0.85 + hover * 0.25 + press * 0.35);

  vec3 finalRgb = glassColor
    + rimColor * (studioSpec + pointerSpec + rimStrength)
    + mix(vec3(0.75, 0.88, 1.0), vec3(0.45, 0.72, 1.0), u_darkMode) * pointerGlow;

  // Smooth SDF boundary antialiasing + outer elevation shadow blend
  float insideMask = 1.0 - smoothstep(-0.85, 0.95, d);
  float baseAlpha = tier > 0.5 && tier < 1.5
    ? mix(0.62, 0.76, max(v_accent.a, 0.3))
    : mix(0.46, 0.56, 1.0 - u_darkMode);

  float glassAlpha = clamp(baseAlpha + fresnel * 0.22 + pointerGlow * 0.4, 0.0, 0.94);

  // Outer shadow near boundary 0..1.8px so border transition is seamless
  float shadowFalloff = exp(-max(d, 0.0) / (shadowRange * 0.38));
  float shadowAlpha = shadowFalloff * mix(0.11, 0.24, u_darkMode) * (1.0 - insideMask);
  vec3 shadowCol = mix(vec3(0.10, 0.16, 0.32), vec3(0.0, 0.01, 0.04), u_darkMode);

  vec3 outColor = mix(shadowCol, finalRgb, insideMask);
  float outAlpha = max(shadowAlpha, glassAlpha * insideMask);

  gl_FragColor = vec4(outColor, outAlpha);
}
`;

export const NAVBAR_VERTEX_SHADER = `
precision highp float;

attribute vec2 a_pos;
uniform vec2 u_size;
varying vec2 v_px;

void main() {
  vec2 clip = a_pos * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_px = a_pos * u_size;
}
`;

/**
 * Floating Navbar Liquid Glass Dock Shader.
 * Renders the floating pill-capsule SDF shell PLUS an internal smooth-min (smin)
 * liquid lens droplet that glides smoothly to the active route and reacts to touch/pointer.
 */
export const NAVBAR_FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_size;
uniform vec2 u_pointer;      // Local CSS px relative to navbar top-left (-9999 if outside)
uniform float u_pillCenterX; // Active nav item X center in px (-1 if none)
uniform float u_pillHalfW;   // Active nav item half-width in px
uniform float u_darkMode;
uniform float u_time;

varying vec2 v_px;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  float cr = min(r, min(b.x, b.y));
  vec2 q = abs(p) - max(b - vec2(cr), vec2(0.0));
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - cr;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / max(k, 0.0001);
  return min(a, b) - h * h * k * 0.25;
}

void main() {
  vec2 center = u_size * 0.5;
  vec2 local = v_px - center;
  vec2 halfBox = max(center - vec2(4.0, 6.0), vec2(8.0));
  float dDock = sdRoundedBox(local, halfBox, 16.0);

  if (dDock > 6.0) {
    discard;
  }

  // Soft elevation shadow beneath floating dock
  if (dDock > 0.8) {
    float sh = exp(-(dDock - 0.8) * 0.55) * mix(0.10, 0.28, u_darkMode);
    gl_FragColor = vec4(mix(vec3(0.08, 0.14, 0.28), vec3(0.0, 0.01, 0.04), u_darkMode), sh);
    return;
  }

  // Smooth-min liquid lens combining active nav droplet & pointer droplet
  float dPill = 999.0;
  if (u_pillCenterX > 0.0 && u_pillHalfW > 4.0) {
    vec2 pillLocal = v_px - vec2(u_pillCenterX, center.y);
    dPill = sdRoundedBox(pillLocal, vec2(u_pillHalfW, max(halfBox.y - 8.0, 8.0)), 11.0);
  }

  float ptrActive = step(-1000.0, u_pointer.x);
  float dPtr = 999.0;
  if (ptrActive > 0.5) {
    dPtr = length(v_px - u_pointer) - 18.0;
  }

  float dLiquidBlob = smin(dPill, dPtr, 16.0);
  float blobMask = 1.0 - smoothstep(-1.5, 2.5, dLiquidBlob);
  float blobRim = smoothstep(-3.0, -0.5, dLiquidBlob) * (1.0 - smoothstep(-0.5, 1.5, dLiquidBlob));

  // Bevel normal for floating dock shell
  float eps = 1.3;
  float dx = sdRoundedBox(local + vec2(eps, 0.0), halfBox, 16.0) - sdRoundedBox(local - vec2(eps, 0.0), halfBox, 16.0);
  float dy = sdRoundedBox(local + vec2(0.0, eps), halfBox, 16.0) - sdRoundedBox(local - vec2(0.0, eps), halfBox, 16.0);
  vec2 grad = normalize(vec2(dx, dy) + vec2(1e-5));
  float edgeT = smoothstep(-16.0, 0.0, dDock);
  vec2 nXY = grad * pow(edgeT, 1.4) * 0.78;
  float nZ = sqrt(max(0.1, 1.0 - dot(nXY, nXY)));
  vec3 N = normalize(vec3(nXY, nZ));

  // Ambient refracted gradient across horizontal dock
  vec2 uv = v_px / max(u_size, vec2(1.0));
  float shimmer = 0.5 + 0.5 * sin(uv.x * 5.0 + u_time * 0.35);

  vec3 glassBase = u_darkMode > 0.5
    ? mix(vec3(0.065, 0.092, 0.168), vec3(0.105, 0.155, 0.275), shimmer * 0.55)
    : mix(vec3(0.95, 0.975, 1.0), vec3(0.88, 0.935, 0.998), shimmer * 0.45);

  // Active liquid droplet tint (sky blue -> violet fluid gradient)
  vec3 blobTint = u_darkMode > 0.5
    ? vec3(0.22, 0.46, 0.96)
    : vec3(0.22, 0.48, 0.98);

  vec3 col = mix(glassBase, mix(glassBase, blobTint, u_darkMode > 0.5 ? 0.36 : 0.16), blobMask);

  // Specular pointer highlight
  if (ptrActive > 0.5) {
    float ptrDist = length(v_px - u_pointer);
    float spot = exp(-ptrDist / 130.0);
    col += mix(vec3(0.9, 0.96, 1.0), vec3(0.55, 0.80, 1.0), u_darkMode) * spot * mix(0.22, 0.18, u_darkMode);
  }

  // Fresnel crisp edge + droplet rim highlight
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.1);
  float innerRim = smoothstep(-2.0, -0.3, dDock) * (1.0 - smoothstep(-0.3, 0.8, dDock));
  vec3 rimCol = mix(vec3(1.0), vec3(0.66, 0.82, 1.0), u_darkMode);
  col += rimCol * (fresnel * 0.38 + innerRim * 0.32 + blobRim * 0.28);

  float inside = 1.0 - smoothstep(-0.85, 0.85, dDock);
  float alpha = clamp(mix(0.68, 0.62, u_darkMode) + fresnel * 0.18 + blobMask * 0.08, 0.0, 0.92) * inside;

  gl_FragColor = vec4(col, alpha);
}
`;
