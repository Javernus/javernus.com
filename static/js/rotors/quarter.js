import { arc, arrow, createHandle, curvedArrow, draw, label, labelBeyond, onCircle } from "./svg.js";

const svg = document.getElementById("quarter-figure");
const unit = 80;
const lengthLimits = [0.4, 1.4];
const keyStep = 0.1;
const quarterTurns = [
  { name: "v", className: "vector" },
  { name: "vB", className: "parallel" },
  { name: "vBB = −v", className: "vector faded" },
  { name: "vBBB", className: "parallel faded" },
];
let vector = [1.1, 0.35];

const toScreen = ([x, y]) => [x * unit, -y * unit];
const turnedQuarter = ([x, y]) => [-y, x];

const scene = draw(svg, "g");

const moveTo = ([x, y]) => {
  const length = Math.hypot(x, y) || 1;
  const clamped = Math.min(lengthLimits[1], Math.max(lengthLimits[0], length));
  vector = [x / length * clamped, y / length * clamped];
  render();
};

const handle = createHandle(svg, "vector", "Draggable point of the vector v. When focused, arrow keys also allow it to be moved.", {
  drag: ([x, y]) => moveTo([x / unit, -y / unit]),
  step: (right, down) => moveTo([vector[0] + right * keyStep, vector[1] - down * keyStep]),
});

const render = () => {
  const length = Math.hypot(...vector);
  const startAngle = Math.atan2(vector[1], vector[0]);
  const origin = [0, 0];
  const radius = length * unit;
  scene.replaceChildren();
  draw(scene, "circle", { class: "path", cx: 0, cy: 0, r: radius });

  let tip = vector;
  for (const [turn, { name, className }] of quarterTurns.entries()) {
    const from = startAngle + turn * Math.PI / 2;
    if (turn < quarterTurns.length - 1) {
      curvedArrow(scene, arc(origin, radius * 0.55, from + 0.06 * Math.PI, from + 0.44 * Math.PI), "angle");
      label(scene, onCircle(origin, radius * 0.78, from + Math.PI / 4), "×B", "angle");
    }
    arrow(scene, origin, toScreen(tip), className);
    labelBeyond(scene, origin, toScreen(tip), name, className, 12);
    tip = turnedQuarter(tip);
  }
  handle.place(toScreen(vector));
};

render();
