import { arc, arrow, createHandle, curvedArrow, draw, label, labelBeyond, line, points } from "./svg.js";

const svg = document.getElementById("bivector-figure");
const swapButton = document.getElementById("bivector-swap");
const readout = document.getElementById("bivector-readout");
const unit = 40;
const extent = { x: 4, y: 3 };
const keyStep = 0.25;
const vectors = { a: [2.5, 0.5], b: [1, 2] };

const toScreen = ([x, y]) => [x * unit, -y * unit];
const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

const scene = draw(svg, "g");
const moveTo = (name, [x, y]) => {
  vectors[name] = [clamp(x, extent.x), clamp(y, extent.y)];
  render();
};

const handles = Object.fromEntries(Object.keys(vectors).map((name) => [name, createHandle(svg, `vector-${name}`, `Draggable point of the ${name} vector. When focused, arrow keys also allow it to be moved.`, {
  drag: ([x, y]) => moveTo(name, [x / unit, -y / unit]),
  step: (right, down) => moveTo(name, [vectors[name][0] + right * keyStep, vectors[name][1] - down * keyStep]),
})]));

const drawGrid = () => {
  for (let x = -extent.x; x <= extent.x; x++) line(scene, toScreen([x, -extent.y]), toScreen([x, extent.y]), x ? "grid" : "grid axis-line");
  for (let y = -extent.y; y <= extent.y; y++) line(scene, toScreen([-extent.x, y]), toScreen([extent.x, y]), y ? "grid" : "grid axis-line");
};

const drawOrientation = (centre, area, a, b) => {
  const radius = Math.min(0.75, Math.sqrt(Math.abs(area)) * 0.35);
  const direction = Math.sign(area);
  const [lengthA, lengthB] = [Math.hypot(...a), Math.hypot(...b)];
  const gapAngle = Math.atan2(a[1] / lengthA + b[1] / lengthB, a[0] / lengthA + b[0] / lengthB);
  const halfGap = 0.2 * Math.PI;
  curvedArrow(scene, arc(toScreen(centre), radius * unit, gapAngle + direction * halfGap, gapAngle + direction * (2 * Math.PI - halfGap)), "orientation");
};

const describe = (area) => {
  if (Math.abs(area) < 0.005) return "The vectors do not form a plane";
  return area > 0
    ? "Anticlockwise rotation"
    : "Clockwise rotation";
};

const render = () => {
  const { a, b } = vectors;
  const area = a[0] * b[1] - a[1] * b[0];
  const origin = [0, 0];
  scene.replaceChildren();
  drawGrid();
  draw(scene, "polygon", { class: "bivector-area", points: points([origin, a, [a[0] + b[0], a[1] + b[1]], b].map(toScreen)) });
  if (Math.abs(area) >= 0.005) {
    drawOrientation([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], area, a, b);
  }
  for (const name of ["a", "b"]) {
    const tip = toScreen(vectors[name]);
    arrow(scene, origin, tip, `vector-${name}`);
    labelBeyond(scene, origin, tip, name, `vector-${name}`, 18);
    handles[name].place(tip);
  }
  label(scene, toScreen([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), "a ∧ b", "area-label");
  const description = describe(area);
  if (readout.textContent !== description) readout.textContent = description;
};

swapButton.addEventListener("click", () => {
  [vectors.a, vectors.b] = [vectors.b, vectors.a];
  render();
});

render();
