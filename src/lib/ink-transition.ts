const SVG_NS = "http://www.w3.org/2000/svg";
const SVG_CONTAINER_ATTR = "data-ink-transition-svg";

const DURATION_MS = 5500;
const MACRO_BASE_SCALE = 240;
const DETAIL_BASE_SCALE = 125;
const DISPLACEMENT_MARGIN = 300;
const FILTER_PAD = 420;

const DARK_BG = "#000000";
const LIGHT_BG = "#F8FAFC"; // hsl(210 40% 98%)

type InkTransitionOptions = {
  originX: number;
  originY: number;
  targetIsDark: boolean;
  onApplyTheme: () => void;
  toggleEl?: HTMLElement | null;
};

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

let activeRafId: number | null = null;
let activeTransition: ViewTransitionLike | null = null;
let activeToggleEl: HTMLElement | null = null;
let activeCanvas: HTMLCanvasElement | null = null;
let activeRunId = 0;

function removeSvgMask() {
  document.querySelectorAll(`svg[${SVG_CONTAINER_ATTR}]`).forEach((el) => {
    el.remove();
  });
}

function resetRootTransitionState() {
  const root = document.documentElement;
  root.classList.remove("ink-transitioning");
  root.style.removeProperty("--ink-duration");
  root.style.removeProperty("--ink-mask-url");
}

/**
 * Forces Chromium/ANGLE to discard any stale or clipped backdrop-filter GPU tiles
 * left behind on glass cards after a View Transition, in a single synchronous turn
 * with zero visual change or delay.
 */
function flushGlassCompositorTiles() {
  const panels = document.querySelectorAll<HTMLElement>(
    ".glass-panel, .glass-navbar, .liquid-glass-overlay, .liquid-glass-subcard",
  );
  if (panels.length === 0) return;

  const saved = Array.from(panels).map((el) => ({
    el,
    bf: el.style.getPropertyValue("backdrop-filter"),
    wbf: el.style.getPropertyValue("-webkit-backdrop-filter"),
  }));

  for (const { el } of saved) {
    el.style.setProperty("backdrop-filter", "none");
    el.style.setProperty("-webkit-backdrop-filter", "none");
  }

  void document.documentElement.offsetHeight;

  for (const { el, bf, wbf } of saved) {
    if (bf) el.style.setProperty("backdrop-filter", bf);
    else el.style.removeProperty("backdrop-filter");
    if (wbf) el.style.setProperty("-webkit-backdrop-filter", wbf);
    else el.style.removeProperty("-webkit-backdrop-filter");
  }
}

function cancelActiveTransition() {
  activeRunId += 1;

  if (activeRafId !== null) {
    cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }

  const transitionToSkip = activeTransition;
  activeTransition = null;
  if (transitionToSkip?.skipTransition) {
    try {
      transitionToSkip.skipTransition();
    } catch {
      // Ignore if transition already settled
    }
  }

  if (activeToggleEl) {
    activeToggleEl.style.viewTransitionName = "";
    activeToggleEl = null;
  }

  if (activeCanvas) {
    activeCanvas.remove();
    activeCanvas = null;
  }

  removeSvgMask();
  resetRootTransitionState();
}

/**
 * Controlled cinematic easing: gentle start, steady fluid mid-flow, natural deceleration.
 */
function easeInk(t: number): number {
  const gentleS = 0.5 * (1 - Math.cos(Math.PI * t));
  const easeOut = 1 - Math.pow(1 - t, 1.35);
  return gentleS * 0.25 + easeOut * 0.75;
}

function getViewportDiagonal(vw: number, vh: number): number {
  return Math.hypot(vw, vh);
}

function getMaxCornerDistance(x: number, y: number, vw: number, vh: number): number {
  return Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
}

/**
 * Creates a fresh inline SVG (zero-size, NOT display:none) with a two-stage
 * domain-warped liquid-marble ink filter producing large irregular lobes,
 * branching tendrils, narrow extensions, and varied detached islands.
 *
 * The filter and mask rect extend FILTER_PAD beyond every viewport edge so
 * displacement never pulls transparent pixels inward from edges or corners.
 */
function createSvgMask(
  vw: number,
  vh: number,
  originX: number,
  originY: number,
  runId: number,
) {
  removeSvgMask();

  const maskId = `ink-reveal-mask-${runId}`;
  const filterId = `ink-edge-${runId}`;
  const gradientId = `ink-reveal-gradient-${runId}`;
  const macroDisplaceId = `ink-macro-displace-${runId}`;
  const detailDisplaceId = `ink-detail-displace-${runId}`;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute(SVG_CONTAINER_ATTR, String(runId));
  svg.setAttribute("aria-hidden", "true");
  svg.style.position = "fixed";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.style.overflow = "hidden";
  svg.style.pointerEvents = "none";

  const defs = document.createElementNS(SVG_NS, "defs");

  const filter = document.createElementNS(SVG_NS, "filter");
  filter.id = filterId;
  filter.setAttribute("filterUnits", "userSpaceOnUse");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.setAttribute("x", String(-FILTER_PAD));
  filter.setAttribute("y", String(-FILTER_PAD));
  filter.setAttribute("width", String(vw + FILTER_PAD * 2));
  filter.setAttribute("height", String(vh + FILTER_PAD * 2));

  // Macro turbulence: large asymmetric liquid formations & deep lobes (non-repetitive)
  const macroNoise = document.createElementNS(SVG_NS, "feTurbulence");
  macroNoise.setAttribute("type", "fractalNoise");
  macroNoise.setAttribute("baseFrequency", "0.0042 0.0058");
  macroNoise.setAttribute("numOctaves", "3");
  macroNoise.setAttribute("seed", "11");
  macroNoise.setAttribute("result", "macroNoise");

  // Fine branching turbulence: intricate veins, tendrils & marbled pockets
  const detailNoise = document.createElementNS(SVG_NS, "feTurbulence");
  detailNoise.setAttribute("type", "fractalNoise");
  detailNoise.setAttribute("baseFrequency", "0.0155");
  detailNoise.setAttribute("numOctaves", "5");
  detailNoise.setAttribute("seed", "27");
  detailNoise.setAttribute("result", "detailNoise");

  // Domain-warp fine noise with macro flow to create authentic liquid-marble tendrils
  const warpedDetail = document.createElementNS(SVG_NS, "feDisplacementMap");
  warpedDetail.setAttribute("in", "detailNoise");
  warpedDetail.setAttribute("in2", "macroNoise");
  warpedDetail.setAttribute("scale", "160");
  warpedDetail.setAttribute("xChannelSelector", "R");
  warpedDetail.setAttribute("yChannelSelector", "G");
  warpedDetail.setAttribute("result", "warpedDetail");

  // Stage 1: Break radial front into large irregular liquid formations
  const macroDisplace = document.createElementNS(SVG_NS, "feDisplacementMap");
  macroDisplace.id = macroDisplaceId;
  macroDisplace.setAttribute("in", "SourceGraphic");
  macroDisplace.setAttribute("in2", "macroNoise");
  macroDisplace.setAttribute("scale", String(MACRO_BASE_SCALE));
  macroDisplace.setAttribute("xChannelSelector", "R");
  macroDisplace.setAttribute("yChannelSelector", "G");
  macroDisplace.setAttribute("result", "macroShape");

  // Stage 2: Carve branching tendrils, narrow extensions & jagged protrusions
  const detailDisplace = document.createElementNS(SVG_NS, "feDisplacementMap");
  detailDisplace.id = detailDisplaceId;
  detailDisplace.setAttribute("in", "macroShape");
  detailDisplace.setAttribute("in2", "warpedDetail");
  detailDisplace.setAttribute("scale", String(DETAIL_BASE_SCALE));
  detailDisplace.setAttribute("xChannelSelector", "R");
  detailDisplace.setAttribute("yChannelSelector", "G");
  detailDisplace.setAttribute("result", "displaced");

  // Medium detached formations ahead of front (max alpha <= 0.24)
  const macroIslands = document.createElementNS(SVG_NS, "feColorMatrix");
  macroIslands.setAttribute("in", "macroNoise");
  macroIslands.setAttribute("type", "matrix");
  macroIslands.setAttribute(
    "values",
    "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.24 0 0 0 0",
  );
  macroIslands.setAttribute("result", "macroIslands");

  // Small detached ink islands & interconnected marbled veins (max alpha <= 0.30)
  const fineIslands = document.createElementNS(SVG_NS, "feColorMatrix");
  fineIslands.setAttribute("in", "warpedDetail");
  fineIslands.setAttribute("type", "matrix");
  fineIslands.setAttribute(
    "values",
    "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.30 0 0 0 0",
  );
  fineIslands.setAttribute("result", "fineIslands");

  const withMacro = document.createElementNS(SVG_NS, "feComposite");
  withMacro.setAttribute("in", "displaced");
  withMacro.setAttribute("in2", "macroIslands");
  withMacro.setAttribute("operator", "arithmetic");
  withMacro.setAttribute("k1", "0");
  withMacro.setAttribute("k2", "1");
  withMacro.setAttribute("k3", "1");
  withMacro.setAttribute("k4", "0");
  withMacro.setAttribute("result", "withMacro");

  const combined = document.createElementNS(SVG_NS, "feComposite");
  combined.setAttribute("in", "withMacro");
  combined.setAttribute("in2", "fineIslands");
  combined.setAttribute("operator", "arithmetic");
  combined.setAttribute("k1", "0");
  combined.setAttribute("k2", "1");
  combined.setAttribute("k3", "1");
  combined.setAttribute("k4", "0");
  combined.setAttribute("result", "combined");

  // Complement of the original binary ink threshold (1 - (55*a - 41.2) = -55*a + 42.2)
  // so the static old-theme snapshot stays opaque outside the ink blot (zero stray spots at t=0)
  // and turns transparent inside it to uncover the unmasked live new theme underneath.
  // Forcing R=G=B=1 guarantees identical results under both alpha and luminance mask modes.
  const threshold = document.createElementNS(SVG_NS, "feComponentTransfer");
  threshold.setAttribute("in", "combined");
  const funcR = document.createElementNS(SVG_NS, "feFuncR");
  funcR.setAttribute("type", "linear");
  funcR.setAttribute("slope", "0");
  funcR.setAttribute("intercept", "1");
  const funcG = document.createElementNS(SVG_NS, "feFuncG");
  funcG.setAttribute("type", "linear");
  funcG.setAttribute("slope", "0");
  funcG.setAttribute("intercept", "1");
  const funcB = document.createElementNS(SVG_NS, "feFuncB");
  funcB.setAttribute("type", "linear");
  funcB.setAttribute("slope", "0");
  funcB.setAttribute("intercept", "1");
  const funcA = document.createElementNS(SVG_NS, "feFuncA");
  funcA.setAttribute("type", "linear");
  funcA.setAttribute("slope", "-55");
  funcA.setAttribute("intercept", "42.2");
  threshold.appendChild(funcR);
  threshold.appendChild(funcG);
  threshold.appendChild(funcB);
  threshold.appendChild(funcA);

  filter.appendChild(macroNoise);
  filter.appendChild(detailNoise);
  filter.appendChild(warpedDetail);
  filter.appendChild(macroDisplace);
  filter.appendChild(detailDisplace);
  filter.appendChild(macroIslands);
  filter.appendChild(fineIslands);
  filter.appendChild(withMacro);
  filter.appendChild(combined);
  filter.appendChild(threshold);

  const gradient = document.createElementNS(SVG_NS, "radialGradient");
  gradient.id = gradientId;
  gradient.setAttribute("gradientUnits", "userSpaceOnUse");
  gradient.setAttribute("cx", String(originX));
  gradient.setAttribute("cy", String(originY));
  gradient.setAttribute("r", "0");

  const stopCore = document.createElementNS(SVG_NS, "stop");
  stopCore.setAttribute("offset", "0%");
  stopCore.setAttribute("stop-color", "#ffffff");
  stopCore.setAttribute("stop-opacity", "1");

  const stopMid = document.createElementNS(SVG_NS, "stop");
  stopMid.setAttribute("offset", "48%");
  stopMid.setAttribute("stop-color", "#ffffff");
  stopMid.setAttribute("stop-opacity", "1");

  const stopOuter = document.createElementNS(SVG_NS, "stop");
  stopOuter.setAttribute("offset", "100%");
  stopOuter.setAttribute("stop-color", "#ffffff");
  stopOuter.setAttribute("stop-opacity", "0");

  gradient.appendChild(stopCore);
  gradient.appendChild(stopMid);
  gradient.appendChild(stopOuter);

  const mask = document.createElementNS(SVG_NS, "mask");
  mask.id = maskId;
  mask.setAttribute("maskUnits", "userSpaceOnUse");
  mask.setAttribute("maskContentUnits", "userSpaceOnUse");
  mask.setAttribute("mask-type", "alpha");
  mask.setAttribute("x", "0");
  mask.setAttribute("y", "0");
  mask.setAttribute("width", String(vw));
  mask.setAttribute("height", String(vh));

  // Start fully opaque white so the old snapshot covers the screen cleanly before frame 0
  const rect = document.createElementNS(SVG_NS, "rect");
  rect.setAttribute("x", String(-FILTER_PAD));
  rect.setAttribute("y", String(-FILTER_PAD));
  rect.setAttribute("width", String(vw + FILTER_PAD * 2));
  rect.setAttribute("height", String(vh + FILTER_PAD * 2));
  rect.setAttribute("fill", "#ffffff");

  mask.appendChild(rect);
  defs.appendChild(filter);
  defs.appendChild(gradient);
  defs.appendChild(mask);
  svg.appendChild(defs);
  document.body.appendChild(svg);

  return { gradient, rect, macroDisplace, detailDisplace, maskId, filterId, gradientId, svg };
}

function forceFullCoverage(rect: SVGRectElement) {
  rect.removeAttribute("filter");
  // fill="none" has alpha=0 and luminance=0, hiding the old snapshot completely
  // so 100% of the unmasked new theme is visible with zero residual fragments.
  rect.setAttribute("fill", "none");
}

function runViewTransition(
  { originX, originY, onApplyTheme, toggleEl }: InkTransitionOptions,
  runId: number,
) {
  const doc = document as DocumentWithViewTransition;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const viewportDiagonal = getViewportDiagonal(vw, vh);
  const maxCorner = getMaxCornerDistance(originX, originY, vw, vh);

  // Full coverage buffer accounting for macro lobes + branching tendril displacement
  const safeRadius = Math.max(viewportDiagonal, maxCorner) * 1.3 + DISPLACEMENT_MARGIN;
  const endRadius = safeRadius / 0.78;

  const { gradient, rect, macroDisplace, detailDisplace, maskId, filterId, gradientId, svg } =
    createSvgMask(vw, vh, originX, originY, runId);

  const root = document.documentElement;
  root.style.setProperty("--ink-duration", `${DURATION_MS}ms`);
  root.style.setProperty("--ink-mask-url", `url(#${maskId})`);
  root.classList.add("ink-transitioning");

  if (toggleEl) {
    activeToggleEl = toggleEl;
    toggleEl.style.viewTransitionName = "theme-toggle";
  }

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition!(() => {
      onApplyTheme();
      // Ensure updated theme styles/layout settle before Chromium captures the new view.
      void document.documentElement.offsetHeight;
    });
  } catch {
    if (activeRunId === runId) {
      if (toggleEl && activeToggleEl === toggleEl) {
        toggleEl.style.viewTransitionName = "";
        activeToggleEl = null;
      }
      svg.remove();
      resetRootTransitionState();
    }
    onApplyTheme();
    return;
  }
  activeTransition = transition;

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;

    svg.remove();

    if (activeRunId !== runId) return;

    if (activeRafId !== null) {
      cancelAnimationFrame(activeRafId);
      activeRafId = null;
    }

    forceFullCoverage(rect);

    if (activeTransition === transition) {
      activeTransition = null;
    }
    if (toggleEl && activeToggleEl === toggleEl) {
      toggleEl.style.viewTransitionName = "";
      activeToggleEl = null;
    }

    removeSvgMask();
    resetRootTransitionState();
    flushGlassCompositorTiles();
  };

  transition.ready
    .then(() => {
      if (activeRunId !== runId || activeTransition !== transition) return;

      rect.setAttribute("fill", `url(#${gradientId})`);
      rect.setAttribute("filter", `url(#${filterId})`);

      const startTime = performance.now();
      const tick = (now: number) => {
        if (activeRunId !== runId || activeTransition !== transition) return;

        const t = Math.min(1, (now - startTime) / DURATION_MS);
        const eased = easeInk(t);

        if (t >= 0.97) {
          // Force completely clean, undistorted full coverage before completion
          forceFullCoverage(rect);
        } else {
          const r = 1 + eased * endRadius;
          gradient.setAttribute("r", r.toFixed(1));

          // Continuously evolve macro lobes and branching tendrils as the front travels
          const macroScale = MACRO_BASE_SCALE + Math.sin(t * Math.PI * 2.2) * 45;
          const detailScale = DETAIL_BASE_SCALE + Math.sin(t * Math.PI * 3.8 + 1.1) * 35;
          macroDisplace.setAttribute("scale", macroScale.toFixed(1));
          detailDisplace.setAttribute("scale", detailScale.toFixed(1));
        }

        if (t < 1) {
          activeRafId = requestAnimationFrame(tick);
        } else {
          activeRafId = null;
          // Immediately complete and remove all transition layers with zero settling delay
          try {
            transition.skipTransition?.();
          } catch {
            // Ignore if already finished
          }
          cleanup();
        }
      };

      activeRafId = requestAnimationFrame(tick);
    })
    .catch(() => {
      cleanup();
    });

  transition.finished.then(cleanup, cleanup);
}

/** Deterministic fast 2D hash for fallback fractal ink noise */
function hash2(ix: number, iy: number): number {
  let n = ix * 374761393 + iy * 668265263 + 11 * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function runCanvasFallback(
  { originX, originY, targetIsDark, onApplyTheme }: InkTransitionOptions,
  runId: number,
) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(1, 440 / Math.max(vw, vh));
  const cw = Math.max(1, Math.round(vw * scale));
  const ch = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "fixed";
  canvas.style.inset = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  document.body.appendChild(canvas);
  activeCanvas = canvas;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    activeCanvas = null;
    onApplyTheme();
    return;
  }

  const targetHex = targetIsDark ? DARK_BG : LIGHT_BG;
  const [tr, tg, tb] = hexToRgb(targetHex);
  const ox = originX * scale;
  const oy = originY * scale;
  const diag = getViewportDiagonal(cw, ch);
  const maxCorner = getMaxCornerDistance(ox, oy, cw, ch);
  const noiseStrength = Math.max(diag, maxCorner) * 0.34;
  const endRadius = Math.max(diag, maxCorner) * 1.3 + noiseStrength + 24;

  // Precompute domain-warped liquid-marble field (macro lobes + branching tendrils + islands)
  const noiseField = new Float32Array(cw * ch);
  for (let py = 0; py < ch; py++) {
    for (let px = 0; px < cw; px++) {
      const qx = fbm(px * 0.011, py * 0.014, 3);
      const qy = fbm(px * 0.011 + 5.2, py * 0.014 + 1.3, 3);
      const macro = fbm(px * 0.008 + qx * 1.8, py * 0.009 + qy * 1.8, 3);
      const detail = fbm(px * 0.032 + qx * 3.1, py * 0.032 + qy * 3.1, 4);
      noiseField[py * cw + px] = (macro * 0.58 + detail * 0.42 - 0.5) * 2;
    }
  }

  const imgData = ctx.createImageData(cw, ch);
  const data = imgData.data;
  const startTime = performance.now();

  const tick = (now: number) => {
    if (activeRunId !== runId || activeCanvas !== canvas) return;

    const t = Math.min(1, (now - startTime) / DURATION_MS);

    if (t >= 0.97) {
      ctx.fillStyle = targetHex;
      ctx.fillRect(0, 0, cw, ch);
    } else {
      const radius = easeInk(t) * endRadius;
      let idx = 0;
      for (let py = 0; py < ch; py++) {
        const dy = py - oy;
        for (let px = 0; px < cw; px++) {
          const dx = px - ox;
          const dist = Math.hypot(dx, dy);
          const offset = noiseField[py * cw + px] * noiseStrength;
          const inside = dist < radius + offset;
          data[idx] = tr;
          data[idx + 1] = tg;
          data[idx + 2] = tb;
          data[idx + 3] = inside ? 255 : 0;
          idx += 4;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    if (t < 1) {
      activeRafId = requestAnimationFrame(tick);
    } else {
      activeRafId = null;
      onApplyTheme();
      canvas.remove();
      activeCanvas = null;
    }
  };

  activeRafId = requestAnimationFrame(tick);
}

export function runInkThemeTransition(options: InkTransitionOptions) {
  cancelActiveTransition();

  // Use default standard theme switch on mobile viewports (< 768px)
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    options.onApplyTheme();
    return;
  }

  const runId = activeRunId;
  const doc = document as DocumentWithViewTransition;

  if (typeof doc.startViewTransition === "function") {
    runViewTransition(options, runId);
  } else {
    runCanvasFallback(options, runId);
  }
}
