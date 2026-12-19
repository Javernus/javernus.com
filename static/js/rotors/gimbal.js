import { createRenderer } from "./renderer.js";
import { multiply, normalise, rotate, rotationMatrix, rotorFromAxisAngle } from "./rotor.js";
import { draw, onArrowKeys, onDrag } from "./svg.js";
import { teapot } from "./teapot.js";
import { onThemeChange, readColour } from "./theme-colours.js";

const gimbalStage = document.getElementById("gimbal-stage");
const rotorStage = document.getElementById("gimbal-rotor-stage");
const sliders = Object.fromEntries(["yaw", "pitch", "roll"].map((name) => [name, document.getElementById(`gimbal-${name}`)]));
const lockButton = document.getElementById("gimbal-lock");
const ringsBehind = draw(gimbalStage, "svg", { class: "stage-layer", "aria-hidden": "true" });
const ringsInFront = draw(gimbalStage, "svg", { class: "stage-layer front", "aria-hidden": "true" });
const planeBehind = draw(rotorStage, "svg", { class: "stage-layer", "aria-hidden": "true" });
const planeInFront = draw(rotorStage, "svg", { class: "stage-layer front", "aria-hidden": "true" });
const planeRadius = 1.3;
const cameraPosition = [2.4, 1.9, 3.5];
const lockedWithin = 0.9995;
const arcballSize = 0.9;
const keyAngle = Math.PI / 36;
const ringSteps = 64;
const pinLength = 0.2;

const rings = [
  { name: "yaw", radius: 1.45, axis: [0, 1, 0], circle: (angle) => [Math.cos(angle), Math.sin(angle), 0] },
  { name: "pitch", radius: 1.25, axis: [1, 0, 0], circle: (angle) => [Math.cos(angle), 0, Math.sin(angle)] },
  { name: "roll", radius: 1.05, axis: [0, 0, 1], circle: (angle) => [0, Math.cos(angle), Math.sin(angle)] },
];

const toRadians = (degrees) => degrees * Math.PI / 180;
const toDegrees = (radians) => Math.round(radians * 180 / Math.PI);
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const scaled = (point, factor) => point.map((component) => component * factor);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

const onArcball = (clientX, clientY) => {
  const box = rotorStage.getBoundingClientRect();
  const radius = Math.min(box.width, box.height) / 2 * arcballSize;
  const [x, y] = [(clientX - box.left - box.width / 2) / radius, -(clientY - box.top - box.height / 2) / radius];
  const lengthSquared = x * x + y * y;
  return lengthSquared < 1 ? [x, y, Math.sqrt(1 - lengthSquared)] : [x / Math.sqrt(lengthSquared), y / Math.sqrt(lengthSquared), 0];
};
const segment = ([startX, startY], [endX, endY]) => `M${startX.toFixed(1)} ${startY.toFixed(1)}L${endX.toFixed(1)} ${endY.toFixed(1)}`;

const normalised = (rotor) => {
  const length = Math.hypot(rotor.scalar, rotor.xy, rotor.yz, rotor.zx);
  return { scalar: rotor.scalar / length, xy: rotor.xy / length, yz: rotor.yz / length, zx: rotor.zx / length };
};
const reverse = ({ scalar, xy, yz, zx }) => ({ scalar, xy: -xy, yz: -yz, zx: -zx });
const negated = ({ scalar, xy, yz, zx }) => ({ scalar: -scalar, xy: -xy, yz: -yz, zx: -zx });
const alignedWith = (rotor, previous) =>
  rotor.scalar * previous.scalar + rotor.xy * previous.xy + rotor.yz * previous.yz + rotor.zx * previous.zx < 0 ? negated(rotor) : rotor;

const gimbalFrames = ({ yaw, pitch, roll }) => {
  const yawFrame = rotorFromAxisAngle([0, 1, 0], yaw);
  const pitchFrame = multiply(yawFrame, rotorFromAxisAngle([1, 0, 0], pitch));
  const rollFrame = multiply(pitchFrame, rotorFromAxisAngle([0, 0, 1], roll));
  return { yaw: yawFrame, pitch: pitchFrame, roll: rollFrame };
};

const anglesOf = (rotor, previousYaw) => {
  const [towardsX, towardsY, towardsZ] = rotate(rotor, [0, 0, 1]);
  const pitch = Math.asin(Math.max(-1, Math.min(1, -towardsY)));
  const yaw = Math.hypot(towardsX, towardsZ) < 1e-6 ? previousYaw : Math.atan2(towardsX, towardsZ);
  const { scalar, xy } = multiply(reverse(gimbalFrames({ yaw, pitch, roll: 0 }).roll), rotor);
  return { yaw, pitch, roll: wrap(2 * Math.atan2(-xy, scalar)) };
};

const angles = Object.fromEntries(Object.entries(sliders).map(([name, slider]) => [name, toRadians(slider.valueAsNumber)]));
let orientation = gimbalFrames(angles).roll;

const createStage = async (container, render) => {
  const canvas = container.appendChild(document.createElement("canvas"));
  const gl = canvas.getContext("webgl");
  if (!gl) throw new Error("WebGL is not available");
  const renderer = createRenderer(gl, await teapot, { cameraPosition });
  const redraw = () => render(renderer);
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width) return;
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
    renderer.resize(canvas.width, canvas.height, devicePixelRatio);
    redraw();
  }).observe(container);
  return { renderer, redraw };
};

const circleSegments = (project, pointAt) => {
  const projected = Array.from({ length: ringSteps + 1 }, (_, index) => project(pointAt(2 * Math.PI * index / ringSteps)));
  return projected.slice(0, -1).map((start, index) => [start, projected[index + 1]]);
};

const splitByDepth = (segments) => {
  const paths = { behind: "", inFront: "" };
  for (const [start, end] of segments) paths[start[2] + end[2] < 0 ? "behind" : "inFront"] += segment(start, end);
  return paths;
};

const ringPaths = (project, ring, frame) => {
  const circle = circleSegments(project, (angle) => rotate(frame, scaled(ring.circle(angle), ring.radius)));
  const axle = rotate(frame, ring.axis);
  const pins = [1, -1].map((sign) => [project(scaled(axle, ring.radius * sign)), project(scaled(axle, (ring.radius + pinLength) * sign))]);
  return splitByDepth([...circle, ...pins]);
};

const renderGimbal = (renderer) => {
  const frames = gimbalFrames(angles);
  const locked = Math.abs(rotate(frames.pitch, [0, 0, 1])[1]) > lockedWithin;

  gimbalStage.classList.toggle("locked", locked);
  ringsBehind.replaceChildren();
  ringsInFront.replaceChildren();
  for (const ring of rings) {
    const { behind, inFront } = ringPaths(renderer.project, ring, frames[ring.name]);
    draw(ringsBehind, "path", { class: `ring ring-${ring.name} back`, d: behind });
    draw(ringsInFront, "path", { class: `ring ring-${ring.name}`, d: inFront });
  }
  renderer.draw(rotationMatrix(frames.roll));

  for (const [name, slider] of Object.entries(sliders)) slider.nextElementSibling.value = `${toDegrees(angles[name])}°`;
};

const drawPlane = (project, axis) => {
  const across = normalise(cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const along = cross(axis, across);
  const segments = circleSegments(project, (angle) => across.map((component, index) => (component * Math.cos(angle) + along[index] * Math.sin(angle)) * planeRadius));
  const { behind, inFront } = splitByDepth(segments);
  draw(planeBehind, "polygon", { class: "rotor-plane-fill", points: segments.map(([[x, y]]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ") });
  draw(planeBehind, "path", { class: "rotor-plane back", d: behind });
  draw(planeInFront, "path", { class: "rotor-plane", d: inFront });
};

const renderRotor = (renderer) => {
  const angle = 2 * Math.acos(Math.max(-1, Math.min(1, orientation.scalar)));
  planeBehind.replaceChildren();
  planeInFront.replaceChildren();
  if (angle > 0.01 && angle < 2 * Math.PI - 0.01) drawPlane(renderer.project, normalise([-orientation.yz, -orientation.zx, -orientation.xy]));
  renderer.draw(rotationMatrix(orientation));
};

const run = (gimbal, rotor) => {
  const probe = rotorStage.appendChild(document.createElement("span"));
  probe.hidden = true;

  const applyColours = () => {
    for (const { renderer, redraw } of [gimbal, rotor]) {
      renderer.setColours({ teapot: readColour(probe, "var(--teapot)") });
      redraw();
    }
  };

  const redrawBoth = () => {
    gimbal.redraw();
    rotor.redraw();
  };

  const setAngle = (name, degrees) => {
    angles[name] = toRadians(degrees);
    orientation = alignedWith(gimbalFrames(angles).roll, orientation);
    redrawBoth();
  };

  const turnRotor = ([viewX, viewY, viewZ], angle) => {
    if (!angle || Math.hypot(viewX, viewY, viewZ) < 1e-9) return;
    const { right, up, back } = rotor.renderer.axes;
    const axis = right.map((component, index) => component * viewX + up[index] * viewY + back[index] * viewZ);
    orientation = normalised(multiply(rotorFromAxisAngle(axis, angle), orientation));
    Object.assign(angles, anglesOf(orientation, angles.yaw));
    for (const [name, slider] of Object.entries(sliders)) slider.value = toDegrees(angles[name]);
    redrawBoth();
  };

  for (const [name, slider] of Object.entries(sliders)) slider.addEventListener("input", () => setAngle(name, slider.valueAsNumber));
  lockButton.addEventListener("click", () => {
    sliders.pitch.value = 90;
    setAngle("pitch", 90);
  });
  onDrag(rotorStage, (event, deltaX, deltaY) => {
    const from = onArcball(event.clientX - deltaX, event.clientY - deltaY);
    const to = onArcball(event.clientX, event.clientY);
    turnRotor(cross(from, to), Math.acos(Math.min(1, dot(from, to))));
  });
  onArrowKeys(rotorStage, (right, down) => turnRotor([down, right, 0], keyAngle));
  onThemeChange(applyColours);
  applyColours();
};

try {
  run(await createStage(gimbalStage, renderGimbal), await createStage(rotorStage, renderRotor));
} catch {
  for (const stage of [gimbalStage, rotorStage]) {
    const fallback = document.createElement("p");
    fallback.className = "rotor-fallback";
    fallback.textContent = "Your browser can't run WebGL, so this visualisation cannot load.";
    stage.replaceChildren(fallback);
  }
}
