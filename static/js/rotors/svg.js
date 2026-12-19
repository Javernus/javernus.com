const namespace = "http://www.w3.org/2000/svg";
const headLength = 9;
const headSpread = 0.45;

export const draw = (parent, tag, attributes = {}, text) => {
  const element = document.createElementNS(namespace, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
};

export const points = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const arrowHead = (parent, [fromX, fromY], [x, y]) => {
  const angle = Math.atan2(y - fromY, x - fromX);
  const corner = (side) => [x - headLength * Math.cos(angle + side * headSpread), y - headLength * Math.sin(angle + side * headSpread)];
  draw(parent, "polygon", { points: points([[x, y], corner(1), corner(-1)]) });
};

export const arrow = (parent, from, to, className = "") => {
  const group = draw(parent, "g", { class: `arrow ${className}` });
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (length < 1) return group;
  const shaftEnd = Math.max(0, length - headLength * 0.8) / length;
  draw(group, "line", { x1: from[0], y1: from[1], x2: from[0] + (to[0] - from[0]) * shaftEnd, y2: from[1] + (to[1] - from[1]) * shaftEnd });
  arrowHead(group, from, to);
  return group;
};

export const line = (parent, [x1, y1], [x2, y2], className = "") => draw(parent, "line", { class: className, x1, y1, x2, y2 });

export const onCircle = ([x, y], radius, angle) => [x + radius * Math.cos(angle), y - radius * Math.sin(angle)];

export const arc = (centre, radius, from, to, steps = Math.max(2, Math.ceil(Math.abs(to - from) * 12))) =>
  Array.from({ length: steps + 1 }, (_, index) => onCircle(centre, radius, from + (to - from) * index / steps));

export const curvedArrow = (parent, path, className = "") => {
  const group = draw(parent, "g", { class: `arrow ${className}` });
  if (path.length < 2) return group;
  draw(group, "polyline", { points: points(path.slice(0, -1)) });
  arrowHead(group, path.at(-2), path.at(-1));
  return group;
};

export const label = (parent, [x, y], text, className = "") => draw(parent, "text", { x, y, class: className, "text-anchor": "middle", "dominant-baseline": "central" }, text);

export const labelBeyond = (parent, from, to, text, className = "", distance = 14) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [directionX, directionY] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const element = label(parent, [to[0] + directionX * distance, to[1] + directionY * distance], text, className);
  element.setAttribute("x", to[0] + directionX * (distance + element.getComputedTextLength() / 2));
  return element;
};

const svgPoint = (svg, event) => {
  const { x, y, width, height } = svg.viewBox.baseVal;
  const box = svg.getBoundingClientRect();
  return [x + (event.clientX - box.left) / box.width * width, y + (event.clientY - box.top) / box.height * height];
};

export const onDrag = (element, move) => {
  element.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    element.setPointerCapture(event.pointerId);
    let last = [event.clientX, event.clientY];
    const onMove = (moveEvent) => {
      move(moveEvent, moveEvent.clientX - last[0], moveEvent.clientY - last[1]);
      last = [moveEvent.clientX, moveEvent.clientY];
    };
    element.addEventListener("pointermove", onMove);
    element.addEventListener("lostpointercapture", () => element.removeEventListener("pointermove", onMove), { once: true });
  });
};

const arrowKeys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export const onArrowKeys = (element, move) => {
  element.addEventListener("keydown", (event) => {
    const direction = arrowKeys[event.key];
    if (!direction) return;
    event.preventDefault();
    move(...direction);
  });
};

export const createHandle = (svg, className, ariaLabel, { drag, step }) => {
  const handle = draw(svg, "g", { class: `handle ${className}`, tabindex: 0, role: "button", "aria-label": ariaLabel });
  draw(handle, "rect", { class: "handle-hit", x: -14, y: -14, width: 28, height: 28 });
  draw(handle, "rect", { class: "handle-mark", x: -5, y: -5, width: 10, height: 10 });
  onDrag(handle, (event) => drag(svgPoint(svg, event)));
  onArrowKeys(handle, step);
  return { place: ([x, y]) => handle.setAttribute("transform", `translate(${x} ${y})`) };
};
