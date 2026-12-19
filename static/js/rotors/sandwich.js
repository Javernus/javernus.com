import { leftMultiply, rotate, rotorFromAxisAngle } from "./rotor.js";
import { arc, arrow, curvedArrow, draw, label, labelBeyond, onCircle } from "./svg.js";

const svg = document.getElementById("sandwich-figure");
const slider = document.getElementById("sandwich-angle");
const output = document.getElementById("sandwich-angle-output");
const radius = 100;
const vector = [1, 0, 0];

const toScreen = ([x, y]) => [x * radius, -y * radius];

const drawHalfTurn = (from, to, arcRadius) => {
  curvedArrow(svg, arc([0, 0], arcRadius, from, to), "angle");
  if (to - from > 0.2) label(svg, onCircle([0, 0], arcRadius + 16, (from + to) / 2), "φ/2", "angle");
};

const addTilde = (text, index) => {
  const centre = text.getStartPositionOfChar(index).x + text.getSubStringLength(index, 1) / 2;
  draw(svg, "text", { class: text.getAttribute("class"), x: centre, y: text.getBBox().y + 6, "text-anchor": "middle" }, "~");
};

const render = () => {
  const angle = slider.valueAsNumber * Math.PI / 180;
  const rotor = rotorFromAxisAngle([0, 0, 1], angle);
  const halfway = leftMultiply(rotor, vector).vector;
  const rotated = rotate(rotor, vector);
  const origin = [0, 0];

  svg.replaceChildren();
  draw(svg, "circle", { class: "path", cx: 0, cy: 0, r: radius });
  if (angle > 0.05) {
    drawHalfTurn(0, angle / 2, 34);
    drawHalfTurn(angle / 2, angle, 58);
  }
  arrow(svg, origin, toScreen(vector), "vector faded");
  labelBeyond(svg, origin, toScreen(vector), "v", "vector faded");
  arrow(svg, origin, toScreen(halfway), "halfway");
  labelBeyond(svg, origin, toScreen(halfway), "vR", "halfway", 18);
  arrow(svg, origin, toScreen(rotated), "vector");
  addTilde(labelBeyond(svg, origin, toScreen(rotated), "RvR", "vector", 24), 0);

  output.value = `${slider.value}°`;
};

slider.addEventListener("input", render);
render();
