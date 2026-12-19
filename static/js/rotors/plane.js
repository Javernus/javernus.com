import { leftMultiply, rotate, rotorFromAxisAngle } from "./rotor.js";
import { arrow, curvedArrow, draw, label, labelBeyond, line, onArrowKeys, onDrag, points } from "./svg.js";

const svg = document.getElementById("plane-figure");
const slider = document.getElementById("plane-angle");
const output = document.getElementById("plane-angle-output");
const sides = document.getElementById("plane-sides");
const scale = 58;
const planeSize = 2;
const normal = [0, 1, 0];
const vector = [1.5, 1.2, 0.4];
const dragSpeed = 0.01;
const keyStep = 0.1;
let azimuth = -0.5;
let elevation = 0.4;

const camera = () => {
  const [cosAzimuth, sinAzimuth, cosElevation, sinElevation] = [Math.cos(azimuth), Math.sin(azimuth), Math.cos(elevation), Math.sin(elevation)];
  return ([x, y, z]) => {
    const forward = sinAzimuth * x + cosAzimuth * z;
    return [(cosAzimuth * x - sinAzimuth * z) * scale, -(cosElevation * y - sinElevation * forward) * scale];
  };
};

const turnedBy = (angle, point) => rotate(rotorFromAxisAngle(normal, angle), point);
const scaled = (point, factor) => point.map((component) => component * factor);

const render = () => {
  const project = camera();
  const angle = slider.valueAsNumber * Math.PI / 180;
  const side = new FormData(sides).get("sides");
  const parallel = [vector[0], 0, vector[2]];
  const perpendicular = [0, vector[1], 0];
  const turn = side === "one" ? angle : 2 * angle;
  const turned = side === "one" ? leftMultiply(rotorFromAxisAngle(normal, 2 * angle), vector).vector : turnedBy(turn, vector);
  const turnedParallel = [turned[0], 0, turned[2]];
  const turnedPerpendicular = [0, turned[1], 0];
  const perpendicularVanished = Math.abs(turned[1]) < 0.15;
  const origin = project([0, 0, 0]);
  const circle = (radius, height, steps = 72, sweep = 2 * Math.PI) => Array.from({ length: steps + 1 }, (_, index) => project(turnedBy(sweep * index / steps, [parallel[0] * radius, height, parallel[2] * radius])));

  svg.replaceChildren();
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => project([x * planeSize, 0, z * planeSize]));
  draw(svg, "polygon", { class: "plane", points: points(corners) });
  label(svg, project([planeSize * 0.8, 0, planeSize * 0.95]), "B", "plane-label");
  line(svg, project(scaled(normal, -1.6)), project(scaled(normal, 2)), "normal");

  draw(svg, "polyline", { class: "path", points: points(circle(1, 0)) });
  if (side === "both") draw(svg, "polyline", { class: "path", points: points(circle(1, vector[1])) });
  if (angle > 0.05) {
    const arc = circle(0.45, 0, Math.max(2, Math.round(turn * 12)), turn);
    curvedArrow(svg, arc, "angle");
    label(svg, project(turnedBy(turn / 2, scaled(parallel, 0.62))), side === "one" ? "φ" : "2φ", "angle");
  }

  arrow(svg, origin, project(parallel), "parallel faded");
  arrow(svg, origin, project(vector), "vector faded");
  labelBeyond(svg, origin, project(vector), "v", "vector faded");

  if (side === "one") arrow(svg, origin, project(perpendicular), "perpendicular-part faded");
  arrow(svg, origin, project(turnedPerpendicular), "perpendicular-part");
  const perpendicularTip = project(turnedPerpendicular);
  if (!perpendicularVanished) label(svg, [perpendicularTip[0] + 18, perpendicularTip[1]], "v⊥", "perpendicular-part");
  line(svg, project(turnedParallel), project(turned), "connector");
  arrow(svg, origin, project(turnedParallel), "parallel");
  if (!perpendicularVanished) labelBeyond(svg, origin, project(turnedParallel), "v∥′", "parallel");
  arrow(svg, origin, project(turned), "vector");
  labelBeyond(svg, origin, project(turned), "v′", "vector");

  output.value = `${slider.value}°`;
};

const orbit = (right, down) => {
  azimuth += right;
  elevation = Math.min(1.4, Math.max(-1.4, elevation + down));
  render();
};

onDrag(svg, (_, deltaX, deltaY) => orbit(deltaX * dragSpeed, deltaY * dragSpeed));
onArrowKeys(svg, (right, down) => orbit(right * keyStep, down * keyStep));
slider.addEventListener("input", render);
sides.addEventListener("change", render);
render();
