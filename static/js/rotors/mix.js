import { arc, arrow, curvedArrow, draw, label, labelBeyond, line, onCircle } from "./svg.js";

const svg = document.getElementById("mix-figure");
const slider = document.getElementById("mix-angle");
const output = document.getElementById("mix-angle-output");
const radius = 110;

const toScreen = ([x, y]) => [x * radius, -y * radius];

const render = () => {
  const angle = slider.valueAsNumber * Math.PI / 180;
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)];
  const origin = [0, 0];
  const corner = toScreen([cosine, 0]);
  const turned = toScreen([cosine, sine]);

  svg.replaceChildren();
  draw(svg, "circle", { class: "path", cx: 0, cy: 0, r: radius });
  arrow(svg, origin, toScreen([1, 0]), "vector faded");
  labelBeyond(svg, origin, toScreen([1, 0]), "v", "vector faded");
  arrow(svg, origin, toScreen([0, 1]), "parallel faded");
  labelBeyond(svg, origin, toScreen([0, 1]), "vB", "parallel faded");

  if (angle > 0.05) {
    curvedArrow(svg, arc(origin, radius * 0.3, 0, angle), "angle");
    label(svg, onCircle(origin, radius * 0.42, angle / 2), "φ", "angle");
  }

  line(svg, origin, corner, "component vector");
  line(svg, corner, turned, "component parallel");
  label(svg, [corner[0] / 2, 16], "v cos φ", "vector");
  label(svg, [corner[0] + (cosine < 0 ? -40 : 40), turned[1] / 2], "vB sin φ", "parallel");

  arrow(svg, origin, turned, "result");
  labelBeyond(svg, origin, turned, "v′", "result", 16);

  output.value = `${slider.value}°`;
};

slider.addEventListener("input", render);
render();
