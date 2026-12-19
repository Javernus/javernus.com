import { draw, label, line, points } from "../rotors/svg.js";
import { spectralColour, spectralXyz } from "./colour.js";

const svg = document.getElementById("spectrum-figure");
const slider = document.getElementById("spectrum-wavelength");
const output = document.getElementById("spectrum-wavelength-output");

const width = 360;
const waveMiddle = 35;
const waveHeight = 22;
const shortestPeriod = 12;
const longestPeriod = 400;
const barTop = 88;
const barHeight = 22;
const visibleShare = 0.3;
const [visibleFrom, visibleTo] = [400e-9, 700e-9];
const [lowestExponent, highestExponent] = [-12, 3];

const bands = [
  // ai
  { name: "Gamma rays", short: "γ", upTo: 1e-11 },
  // ai
  { name: "X-rays", short: "X-ray", upTo: 1e-8 },
  // ai
  { name: "Ultraviolet", short: "UV", upTo: visibleFrom },
  // ai
  { name: "Visible light", short: "Visible", upTo: visibleTo, visible: true },
  // ai
  { name: "Infrared", short: "IR", upTo: 1e-3 },
  // ai
  { name: "Microwaves", short: "Microwave", upTo: 1 },
  // ai
  { name: "Radio waves", short: "Radio", upTo: Infinity },
];

const units = [
  { exponent: 3, symbol: "km", name: "kilometres" },
  { exponent: 0, symbol: "m", name: "metres" },
  { exponent: -3, symbol: "mm", name: "millimetres" },
  { exponent: -6, symbol: "µm", name: "micrometres" },
  { exponent: -9, symbol: "nm", name: "nanometres" },
  { exponent: -12, symbol: "pm", name: "picometres" },
];

const invisibleDecades = highestExponent - lowestExponent - Math.log10(visibleTo / visibleFrom);
const visibleStart = (1 - visibleShare) * (Math.log10(visibleFrom) - lowestExponent) / invisibleDecades;
const scale = [[0, lowestExponent], [visibleStart, Math.log10(visibleFrom)], [visibleStart + visibleShare, Math.log10(visibleTo)], [1, highestExponent]];

const interpolate = (value, from, to) => {
  const next = scale.findIndex((knot) => knot[from] > value);
  const index = next === -1 ? scale.length - 2 : Math.max(0, next - 1);
  const [start, end] = [scale[index], scale[index + 1]];
  return start[to] + (value - start[from]) / (end[from] - start[from]) * (end[to] - start[to]);
};

const wavelengthAt = (position) => 10 ** interpolate(position, 0, 1);
const positionOf = (wavelength) => interpolate(Math.log10(Math.min(10 ** highestExponent, wavelength)), 1, 0);
const bandOf = (wavelength) => bands.find((band) => wavelength < band.upTo);
const nanometres = (wavelength) => wavelength * 1e9;
const brightnessAt = (wavelength) => Math.cbrt(spectralXyz(nanometres(wavelength))[1]);

const formatWavelength = (wavelength) => {
  const unit = units.find(({ exponent }) => wavelength >= 10 ** exponent * 0.9995) ?? units.at(-1);
  const amount = Number((wavelength / 10 ** unit.exponent).toPrecision(3));
  return { short: `${amount}${unit.symbol}`, long: `${amount} ${unit.name}` };
};

const drawBar = () => {
  const gradient = draw(draw(svg, "defs"), "linearGradient", { id: "spectrum-visible" });
  for (let wavelength = Math.round(nanometres(visibleFrom)); wavelength <= Math.round(nanometres(visibleTo)); wavelength += 10) {
    draw(gradient, "stop", { offset: (positionOf(wavelength * 1e-9) - visibleStart) / visibleShare, style: `stop-color: ${spectralColour(wavelength)}; stop-opacity: ${brightnessAt(wavelength * 1e-9)}` });
  }

  const group = draw(svg, "g");
  let from = 0;
  bands.forEach((band, index) => {
    const to = Math.min(1, positionOf(band.upTo));
    const area = { x: from * width, y: barTop, width: (to - from) * width, height: barHeight };
    draw(group, "rect", { class: `band ${index % 2 && !band.visible ? "odd" : ""}`, ...area });
    if (band.visible) draw(group, "rect", { class: "band visible", ...area });
    label(group, [(from + to) / 2 * width, barTop + barHeight + 14], band.short, "band-label");
    if (to < 1) label(group, [to * width, barTop - 10], formatWavelength(band.upTo).short, "divider-label").setAttribute("text-anchor", band.visible ? "end" : bands[index + 1].visible ? "start" : "middle");
    from = to;
  });
  return draw(svg, "g", { class: "marker" });
};

const marker = drawBar();
const wave = draw(svg, "polyline", { class: "wave" });

const render = () => {
  const position = slider.valueAsNumber / Number(slider.max);
  const wavelength = wavelengthAt(position);
  const band = bandOf(wavelength);
  const colour = band.visible ? `color-mix(in oklab, ${spectralColour(nanometres(wavelength))} ${brightnessAt(wavelength) * 100}%, var(--invisible))` : "";
  const period = shortestPeriod * (longestPeriod / shortestPeriod) ** position;
  const x = position * width;
  const { short, long } = formatWavelength(wavelength);

  wave.setAttribute("points", points(Array.from({ length: width * 4 + 1 }, (_, step) => [step / 4, waveMiddle - waveHeight * Math.sin(2 * Math.PI * step / 4 / period)])));
  wave.style.stroke = colour;
  marker.replaceChildren();
  line(marker, [x, barTop - 6], [x, barTop + barHeight + 4]);
  draw(marker, "polygon", { points: points([[x - 5, barTop - 12], [x + 5, barTop - 12], [x, barTop - 5]]) });

  output.value = short;
  slider.setAttribute("aria-valuetext", `${long}, ${band.name}`);
};

slider.value = Math.round(positionOf(470e-9) * Number(slider.max));
slider.addEventListener("input", render);
render();
