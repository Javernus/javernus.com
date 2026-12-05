import { createRenderer } from "./renderer.js";
import { rotationMatrix, rotorFromAxisAngle } from "./rotor.js";
import { onThemeChange, readColour } from "./theme-colours.js";

const canvas = document.getElementById("rotor-canvas");
const controls = document.getElementById("rotor-controls");
const input = document.getElementById("rotor-vector");
const toggle = document.getElementById("rotor-toggle");
const hint = document.getElementById("rotor-hint");
const fallback = document.getElementById("rotor-fallback");
const axesHint = hint.textContent;
const radiansPerMillisecond = Math.PI / 6000;

const loadTeapot = async () => {
  const response = await fetch(new URL("teapot.bin", import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${response.url}`);
  const data = await response.arrayBuffer();
  const vertexCount = new Uint32Array(data, 0, 1)[0];
  return { vertices: new Int16Array(data, 4, vertexCount * 6), indices: new Uint16Array(data, 4 + vertexCount * 12) };
};

const parseVector = (text) => {
  const components = text.replace(/[[\]()]/g, " ").split(/[\s,]+/).filter(Boolean).map(Number);
  const isValid = components.length === 3 && components.every(Number.isFinite) && components.some((component) => component !== 0);
  return isValid ? components : null;
};

const showFallback = (message) => {
  fallback.textContent = message;
  fallback.hidden = false;
  canvas.hidden = controls.hidden = true;
};

const run = (renderer) => {
  const probe = canvas.parentElement.appendChild(document.createElement("span"));
  probe.hidden = true;
  let axis = parseVector(input.value) ?? [1, 0, 0];
  let angle = 0;
  let autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let onScreen = false;
  let frame = 0;
  let previousTime;

  const draw = () => renderer.draw(rotationMatrix(rotorFromAxisAngle(axis, angle)));
  const redraw = () => frame || draw();

  const tick = (time) => {
    angle += (time - (previousTime ?? time)) * radiansPerMillisecond;
    previousTime = time;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const syncLoop = () => {
    const shouldRun = autoRotate && onScreen && !document.hidden;
    if (shouldRun && !frame) {
      previousTime = undefined;
      frame = requestAnimationFrame(tick);
    }
    if (!shouldRun) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const showToggleLabel = () => {
    toggle.textContent = `${autoRotate ? "Stop" : "Start"} automatic rotation`;
  };

  const applyColours = () => {
    renderer.setColours({ teapot: readColour(probe, "var(--accent)"), axis: readColour(probe, "var(--highlight, var(--text))") });
    redraw();
  };

  input.addEventListener("input", () => {
    const vector = parseVector(input.value);
    input.setAttribute("aria-invalid", !vector);
    hint.textContent = vector ? axesHint : "Enter three numbers, not all zero, like [0, 1, 0].";
    if (!vector) return;
    axis = vector;
    angle = 0;
    renderer.setAxis(axis);
    redraw();
  });

  toggle.addEventListener("click", () => {
    autoRotate = !autoRotate;
    showToggleLabel();
    syncLoop();
  });

  new ResizeObserver(([entry]) => {
    if (!entry.contentRect.width) return;
    canvas.width = Math.round(entry.contentRect.width * devicePixelRatio);
    canvas.height = Math.round(entry.contentRect.height * devicePixelRatio);
    renderer.resize(canvas.width, canvas.height, devicePixelRatio);
    draw();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncLoop();
  }).observe(canvas);

  document.addEventListener("visibilitychange", syncLoop);
  onThemeChange(applyColours);
  renderer.setAxis(axis);
  applyColours();
  showToggleLabel();
};

const gl = canvas.getContext("webgl");
if (!gl) {
  showFallback("Your browser can't run WebGL, so the teapot can't be drawn here.");
} else {
  try {
    run(createRenderer(gl, await loadTeapot()));
  } catch {
    showFallback("Couldn't draw the teapot. Try reloading the page.");
  }
}
