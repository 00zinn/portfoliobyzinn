import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';

const MAX_COLORS = 8;
const DEFAULT_COLORS = ['#27272a', '#52525b', '#0a0a0a'];

function parseHexColor(hex) {
  if (typeof hex !== 'string') return [0.04, 0.04, 0.04];
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r / 255, g / 255, b / 255];
    }
  } else if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r / 255, g / 255, b / 255];
    }
  }
  return [0.04, 0.04, 0.04];
}

function buildColorUniformData(colors) {
  const source = Array.isArray(colors) && colors.length > 0 ? colors : DEFAULT_COLORS;
  const parsed = source.slice(0, MAX_COLORS).map(parseHexColor);
  if (parsed.length === 1) {
    parsed.push([...parsed[0]]);
  }
  const colorCount = parsed.length;
  const padded = [];
  for (let i = 0; i < MAX_COLORS; i += 1) {
    const rgb = parsed[Math.min(i, parsed.length - 1)];
    padded.push([rgb[0], rgb[1], rgb[2]]);
  }
  return { padded, colorCount };
}

const VERTEX_SHADER = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform vec3 iResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;
uniform float uMirror;
uniform float uDistort;
uniform float uShineFlip;
uniform vec3 uColors[8];
uniform int uColorCount;

vec2 rotate2D(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c) * p;
}

vec3 getStopColor(int idx) {
  if (idx <= 0) return uColors[0];
  if (idx == 1) return uColors[1];
  if (idx == 2) return uColors[2];
  if (idx == 3) return uColors[3];
  if (idx == 4) return uColors[4];
  if (idx == 5) return uColors[5];
  if (idx == 6) return uColors[6];
  return uColors[7];
}

vec3 sampleGradient(float t) {
  int count = uColorCount;
  if (count <= 1) return uColors[0];
  float clamped = clamp(t, 0.0, 1.0) * float(count - 1);
  int idx = int(floor(clamped));
  float f = fract(clamped);
  if (idx >= count - 1) {
    idx = count - 2;
    f = 1.0;
  }
  return mix(getStopColor(idx), getStopColor(idx + 1), smoothstep(0.0, 1.0, f));
}

void main() {
  float aspect = iResolution.x / max(iResolution.y, 1.0);

  // Rotate coordinates around center for angled architectural blinds
  vec2 centered = vUv - 0.5;
  centered.x *= aspect;
  vec2 rotated = rotate2D(centered, uAngle);
  rotated.x /= max(aspect, 0.0001);
  vec2 uvRot = rotated + 0.5;

  // Subtle fluid wave distortion
  float waveAmp = uDistort * 0.015;
  uvRot.x += sin(uvRot.y * 6.2831853 + uTime * 0.35) * waveAmp;
  uvRot.y += cos(uvRot.x * 6.2831853 - uTime * 0.28) * (waveAmp * 0.6);

  // Gradient coordinate with optional mirror symmetry
  float gradCoord = uvRot.x;
  if (uMirror > 0.5) {
    gradCoord = 1.0 - abs(mod(gradCoord * 2.0, 2.0) - 1.0);
  } else {
    gradCoord = clamp(gradCoord, 0.0, 1.0);
  }
  vec3 baseCol = sampleGradient(gradCoord);

  // Blind stripe segmentation & directional shine
  float blinds = max(uBlindCount, 1.0);
  float stripe = fract(uvRot.x * blinds);
  if (uShineFlip > 0.5) {
    stripe = 1.0 - stripe;
  }

  float slatBody = pow(1.0 - stripe, 1.25);
  float slatEdge = smoothstep(0.06, 0.0, stripe) * 0.35;
  float slatSeam = smoothstep(0.92, 1.0, stripe);

  // Radial cursor spotlight in aspect-corrected screen UV space
  vec2 spotDelta = vec2((vUv.x - uMouse.x) * aspect, vUv.y - uMouse.y);
  float dist = length(spotDelta);
  float radius = max(uSpotlightRadius, 0.001);
  float rawSpot = 1.0 - clamp(dist / radius, 0.0, 1.0);
  float spot = pow(rawSpot, max(uSpotlightSoftness, 0.05)) * uSpotlightOpacity;

  vec3 litGrad = baseCol * (0.65 + 1.15 * spot) + vec3(spot * 0.28 * (0.45 + 0.55 * slatBody));
  vec3 col = litGrad * (0.28 + 0.82 * slatBody) + vec3(slatEdge * (0.18 + 0.65 * spot));
  col *= (1.0 - 0.85 * slatSeam);

  // Subtle tactile film grain
  float grain = fract(
    sin(dot(gl_FragCoord.xy + vec2(uTime * 11.7, -uTime * 7.3), vec2(12.9898, 78.233))) * 43758.5453
  );
  col += (grain - 0.5) * uNoise * 0.12;
  col = clamp(col, 0.0, 1.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

export function GradientBlinds({
  gradientColors = DEFAULT_COLORS,
  angle = -15,
  noise = 0.2,
  blindCount = 18,
  blindMinWidth = 45,
  mouseDampening = 0.12,
  mirrorGradient = false,
  spotlightRadius = 0.65,
  spotlightSoftness = 0.9,
  spotlightOpacity = 0.85,
  distortAmount = 1.5,
  shineDirection = 'left',
  mixBlendMode = 'lighten',
  paused = false,
  dpr,
  className = '',
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    renderer: null,
    program: null,
    mesh: null,
    rafId: 0,
    mouseTarget: { x: 0.5, y: 0.5 },
    mouseCurrent: { x: 0.5, y: 0.5 },
    reducedMotion: false,
    paused: Boolean(paused),
    mouseDampening,
    blindCount,
    blindMinWidth,
    width: 1,
    height: 1,
    syncLoop: null,
    renderStaticFrame: null,
  });

  // Keep mutable config current without tearing down WebGL context on prop/language updates
  stateRef.current.paused = Boolean(paused);
  stateRef.current.mouseDampening = mouseDampening;
  stateRef.current.blindCount = blindCount;
  stateRef.current.blindMinWidth = blindMinWidth;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    const state = stateRef.current;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    state.reducedMotion = mediaQuery.matches;

    const resolvedDpr = dpr ?? Math.min(window.devicePixelRatio || 1, 2);

    let renderer;
    let gl;
    let geometry;
    let program;
    let mesh;

    try {
      renderer = new Renderer({
        dpr: resolvedDpr,
        alpha: true,
        antialias: true,
        depth: false,
        stencil: false,
      });
      gl = renderer.gl;
      if (!gl) return undefined;
    } catch {
      return undefined;
    }

    const canvas = gl.canvas;
    canvas.className = 'w-full h-full block';
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const { padded, colorCount } = buildColorUniformData(gradientColors);

    const uniforms = {
      iResolution: { value: [1, 1, 1] },
      uMouse: { value: [0.5, 0.5] },
      uTime: { value: 0 },
      uAngle: { value: (angle * Math.PI) / 180 },
      uNoise: { value: noise },
      uBlindCount: { value: Math.max(1, blindCount) },
      uSpotlightRadius: { value: spotlightRadius },
      uSpotlightSoftness: { value: spotlightSoftness },
      uSpotlightOpacity: { value: spotlightOpacity },
      uMirror: { value: mirrorGradient ? 1 : 0 },
      uDistort: { value: distortAmount },
      uShineFlip: { value: shineDirection === 'right' ? 1 : 0 },
      uColors: { value: padded },
      uColorCount: { value: colorCount },
    };

    geometry = new Triangle(gl);
    program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    mesh = new Mesh(gl, { geometry, program });

    state.renderer = renderer;
    state.program = program;
    state.mesh = mesh;

    const isAnimationPaused = () => state.paused || state.reducedMotion;

    const renderFrame = () => {
      if (!state.renderer || !state.mesh) return;
      state.renderer.render({ scene: state.mesh });
    };

    const renderStaticCenteredFrame = () => {
      state.mouseTarget.x = 0.5;
      state.mouseTarget.y = 0.5;
      state.mouseCurrent.x = 0.5;
      state.mouseCurrent.y = 0.5;
      uniforms.uMouse.value[0] = 0.5;
      uniforms.uMouse.value[1] = 0.5;
      uniforms.uTime.value = 0;
      renderFrame();
    };
    state.renderStaticFrame = renderStaticCenteredFrame;

    const updateSize = () => {
      if (!container || !state.renderer) return;
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width || container.clientWidth || 1));
      const height = Math.max(1, Math.round(rect.height || container.clientHeight || 1));
      state.width = width;
      state.height = height;

      state.renderer.setSize(width, height);
      canvas.style.width = '100%';
      canvas.style.height = '100%';

      const currentDpr = state.renderer.dpr || 1;
      uniforms.iResolution.value[0] = width * currentDpr;
      uniforms.iResolution.value[1] = height * currentDpr;
      uniforms.iResolution.value[2] = width / height;

      const minW = state.blindMinWidth;
      const targetBlinds = state.blindCount;
      const effectiveBlinds =
        minW > 0 ? Math.max(1, Math.min(targetBlinds, Math.floor(width / minW))) : Math.max(1, targetBlinds);
      uniforms.uBlindCount.value = effectiveBlinds;

      if (isAnimationPaused()) {
        renderStaticCenteredFrame();
      } else {
        renderFrame();
      }
    };

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => updateSize());
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', updateSize, { passive: true });
    }

    const onPointerMove = (e) => {
      if (isAnimationPaused() || !container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      state.mouseTarget.x = (e.clientX - rect.left) / rect.width;
      state.mouseTarget.y = 1 - (e.clientY - rect.top) / rect.height;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastTimestamp = 0;
    const tick = (now) => {
      if (isAnimationPaused()) {
        state.rafId = 0;
        return;
      }

      const dt = lastTimestamp ? Math.min((now - lastTimestamp) / 1000, 0.1) : 1 / 60;
      lastTimestamp = now;

      const damp = state.mouseDampening;
      if (damp <= 0) {
        state.mouseCurrent.x = state.mouseTarget.x;
        state.mouseCurrent.y = state.mouseTarget.y;
      } else {
        const alpha = Math.min(1, 1 - Math.exp(-dt / Math.max(damp, 0.001)));
        state.mouseCurrent.x += (state.mouseTarget.x - state.mouseCurrent.x) * alpha;
        state.mouseCurrent.y += (state.mouseTarget.y - state.mouseCurrent.y) * alpha;
      }

      uniforms.uMouse.value[0] = state.mouseCurrent.x;
      uniforms.uMouse.value[1] = state.mouseCurrent.y;
      uniforms.uTime.value = now * 0.001;

      renderFrame();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isAnimationPaused()) {
        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = 0;
        }
        lastTimestamp = 0;
        renderStaticCenteredFrame();
      } else if (!state.rafId) {
        lastTimestamp = 0;
        state.rafId = window.requestAnimationFrame(tick);
      }
    };
    state.syncLoop = syncLoop;

    const onMotionChange = (event) => {
      state.reducedMotion = event.matches;
      syncLoop();
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onMotionChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(onMotionChange);
    }

    updateSize();
    syncLoop();

    return () => {
      if (state.rafId) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      window.removeEventListener('pointermove', onPointerMove);
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', updateSize);
      }
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', onMotionChange);
      } else if (mediaQuery.removeListener) {
        mediaQuery.removeListener(onMotionChange);
      }

      state.syncLoop = null;
      state.renderStaticFrame = null;
      state.renderer = null;
      state.program = null;
      state.mesh = null;

      try {
        program?.remove?.();
      } catch {
        // Ignore cleanup errors on already-lost contexts
      }
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      try {
        gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore if context loss extension unavailable
      }
    };
  }, [dpr]);

  // Update shader uniforms dynamically if props change without recreating WebGL context
  const colorsKey = Array.isArray(gradientColors) ? gradientColors.join(',') : '';
  useEffect(() => {
    const state = stateRef.current;
    const program = state.program;
    if (!program) return;

    const { padded, colorCount } = buildColorUniformData(gradientColors);
    const u = program.uniforms;
    u.uColors.value = padded;
    u.uColorCount.value = colorCount;
    u.uAngle.value = (angle * Math.PI) / 180;
    u.uNoise.value = noise;
    u.uSpotlightRadius.value = spotlightRadius;
    u.uSpotlightSoftness.value = spotlightSoftness;
    u.uSpotlightOpacity.value = spotlightOpacity;
    u.uMirror.value = mirrorGradient ? 1 : 0;
    u.uDistort.value = distortAmount;
    u.uShineFlip.value = shineDirection === 'right' ? 1 : 0;

    const effectiveBlinds =
      blindMinWidth > 0
        ? Math.max(1, Math.min(blindCount, Math.floor(state.width / blindMinWidth)))
        : Math.max(1, blindCount);
    u.uBlindCount.value = effectiveBlinds;

    state.syncLoop?.();
  }, [
    colorsKey,
    angle,
    noise,
    blindCount,
    blindMinWidth,
    mirrorGradient,
    spotlightRadius,
    spotlightSoftness,
    spotlightOpacity,
    distortAmount,
    shineDirection,
    paused,
  ]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full block overflow-hidden ${className}`.trim()}
      style={mixBlendMode ? { mixBlendMode } : undefined}
      aria-hidden="true"
    />
  );
}

export default GradientBlinds;
