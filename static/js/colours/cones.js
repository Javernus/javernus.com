import { draw, label, points } from "../rotors/svg.js";
import { lightColour, multiply, spectralXyz } from "./colour.js";

const svg = document.getElementById("cones-figure");
const choices = document.getElementById("cones-choice");
const condition = document.getElementById("cones-condition");

const [left, right] = [10, 350];
const [curveBottom, curveTop] = [100, 14];
const [stripTop, stripHeight] = [106, 18];
const [firstWavelength, lastWavelength, step] = [400, 700, 2];
const cones = [
  { name: "long", symbol: "L", anchors: [475, 575] },
  { name: "medium", symbol: "M", anchors: [475, 575] },
  { name: "short", symbol: "S", anchors: [485, 660] },
];

const conditions = {
  // ai
  "long medium short": "Trichromacy: typical colour vision",
  // ai
  "medium short": "Protanopia: no L cones",
  // ai
  "long short": "Deuteranopia: no M cones",
  // ai
  "long medium": "Tritanopia: no S cones",
  // ai
  "long": "Cone monochromacy: only L cones, so no colour",
  // ai
  "medium": "Cone monochromacy: only M cones, so no colour",
  // ai
  "short": "Blue cone monochromacy: only S cones, so no colour",
  // ai
  "": "No cones: nothing to see in daylight",
};

// Hunt–Pointer–Estévez matrix and its inverse.
const xyzToLms = [
  [0.4002, 0.7076, -0.0808],
  [-0.2263, 1.1653, 0.0457],
  [0, 0, 0.9182],
];
const lmsToXyz = [
  [1.8601, -1.1295, 0.2199],
  [0.3612, 0.6388, 0],
  [0, 0, 1.0891],
];

const wavelengths = Array.from({ length: (lastWavelength - firstWavelength) / step + 1 }, (_, index) => firstWavelength + index * step);
const lmsAt = (wavelength) => multiply(xyzToLms, spectralXyz(wavelength));
const peaks = cones.map((_, cone) => Math.max(...wavelengths.map((wavelength) => lmsAt(wavelength)[cone])));
const white = multiply(xyzToLms, [0.9505, 1, 1.089]);
const xOf = (wavelength) => left + (wavelength - firstWavelength) / (lastWavelength - firstWavelength) * (right - left);
const yOf = (response) => curveBottom - response * (curveBottom - curveTop);

// A dichromat sees every colour as a mix of white and one of two anchor wavelengths (Brettel, Viénot and Mollon, 1997).
// Colours beyond the anchor take its hue, with brightness from the L and M cones that remain.
const simulate = (lms, seen) => {
  const kept = [0, 1, 2].filter((cone) => seen[cone]);
  if (kept.length === 3) return lms;
  if (kept.length === 0) return [0, 0, 0];
  if (kept.length === 1) return white.map((value) => value * lms[kept[0]] / white[kept[0]]);

  const missing = seen.indexOf(false);
  const [first, second] = kept;
  const side = (colour) => Math.sign(colour[first] * white[second] - colour[second] * white[first]);
  const anchors = cones[missing].anchors.map(lmsAt);
  const anchor = anchors.find((candidate) => side(candidate) === side(lms)) ?? anchors[0];
  const determinant = white[first] * anchor[second] - white[second] * anchor[first];
  const whiteWeight = (lms[first] * anchor[second] - lms[second] * anchor[first]) / determinant;
  const anchorWeight = (white[first] * lms[second] - white[second] * lms[first]) / determinant;
  if (whiteWeight >= 0) return white.map((value, cone) => whiteWeight * value + anchorWeight * anchor[cone]);

  const luminance = (colour) => kept.filter((cone) => cone !== 2).reduce((sum, cone) => sum + colour[cone], 0);
  return anchor.map((value) => value * luminance(lms) / luminance(anchor));
};

const gradient = draw(draw(svg, "defs"), "linearGradient", { id: "cones-perceived" });
draw(svg, "line", { class: "baseline", x1: left, y1: curveBottom, x2: right, y2: curveBottom });
const curves = cones.map(({ name, symbol }, cone) => {
  const group = draw(svg, "g", { class: `cone cone-${name}` });
  const curve = wavelengths.map((wavelength) => [xOf(wavelength), yOf(lmsAt(wavelength)[cone] / peaks[cone])]);
  const peak = curve.reduce((highest, point) => point[1] < highest[1] ? point : highest);
  draw(group, "polygon", { points: points([[left, curveBottom], ...curve, [right, curveBottom]]) });
  draw(group, "polyline", { points: points(curve) });
  label(group, [peak[0], peak[1] - 8], symbol);
  return group;
});
draw(svg, "rect", { class: "strip", x: left, y: stripTop, width: right - left, height: stripHeight });
draw(svg, "rect", { class: "strip perceived", x: left, y: stripTop, width: right - left, height: stripHeight });
for (let wavelength = firstWavelength; wavelength <= lastWavelength; wavelength += 100) {
  label(svg, [xOf(wavelength), stripTop + stripHeight + 10], `${wavelength}nm`, "axis-label");
}

const render = () => {
  const selected = new FormData(choices).getAll("cone");
  const seen = cones.map(({ name }) => selected.includes(name));
  curves.forEach((curve, cone) => curve.classList.toggle("off", !seen[cone]));
  gradient.replaceChildren();
  for (const wavelength of wavelengths) {
    const { colour, brightness } = lightColour(multiply(lmsToXyz, simulate(lmsAt(wavelength), seen)));
    draw(gradient, "stop", { offset: (wavelength - firstWavelength) / (lastWavelength - firstWavelength), style: `stop-color: ${colour}; stop-opacity: ${brightness}` });
  }
  condition.textContent = conditions[selected.join(" ")];
};

choices.addEventListener("change", render);
render();
