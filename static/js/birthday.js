const { default: katex } = await import("https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/katex.mjs").catch(() => ({}));

const days = document.getElementById("days");
const people = document.getElementById("people");
const daysOutput = document.getElementById("days-output");
const peopleOutput = document.getElementById("people-output");
const calendar = document.getElementById("calendar");
const graph = document.getElementById("graph");
const readout = document.getElementById("readout");
const superStatus = document.getElementById("super-status");
const maxPeople = 50;
const trials = 100;
const superRuns = 100;
const plot = { left: 50, right: 350, top: 12, bottom: 252 };

const randomDay = (dayCount) => Math.floor(Math.random() * dayCount);

const collides = (peopleCount, dayCount) => {
  const seen = new Set();
  for (let i = 0; i < peopleCount; i++) {
    const day = randomDay(dayCount);
    if (seen.has(day)) return true;
    seen.add(day);
  }
  return false;
};

const simulate = (dayCount) => Array.from({ length: maxPeople }, (_, i) => {
  let hits = 0;
  for (let trial = 0; trial < trials; trial++) if (collides(i + 1, dayCount)) hits++;
  return (100 * hits) / trials;
});

const throttle = (callback, wait) => {
  let last = 0;
  let timer;
  return () => {
    clearTimeout(timer);
    const run = () => { last = Date.now(); callback(); };
    const remaining = last + wait - Date.now();
    if (remaining <= 0) run();
    else timer = setTimeout(run, remaining);
  };
};

const x = (peopleCount) => plot.left + (peopleCount / maxPeople) * (plot.right - plot.left);
const y = (percent) => plot.bottom - (percent / 100) * (plot.bottom - plot.top);

const set = (node, attributes) => {
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  return node;
};
const add = (tag, attributes, parent = graph) => parent.appendChild(set(document.createElementNS("http://www.w3.org/2000/svg", tag), attributes));
const label = (text, attributes) => { add("text", attributes).textContent = text; };

const clip = add("clipPath", { id: "plot-area" }, add("defs", {}));
add("rect", { x: plot.left, y: plot.top, width: plot.right - plot.left, height: plot.bottom - plot.top }, clip);
add("line", { class: "guide", x1: plot.left, x2: plot.right, y1: y(50), y2: y(50) });
const peopleLine = add("line", { class: "guide", y1: plot.top, y2: plot.bottom });
const upperBound = add("path", { class: "bound", "clip-path": "url(#plot-area)" });
const lowerBound = add("path", { class: "bound lower", "clip-path": "url(#plot-area)" });
add("path", { class: "axis", d: `M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}` });
for (let tick = 0; tick <= maxPeople; tick += 10) {
  add("line", { class: "axis", x1: x(tick), x2: x(tick), y1: plot.bottom, y2: plot.bottom + 4 });
  label(tick, { x: x(tick), y: plot.bottom + 18, "text-anchor": "middle" });
}
for (let tick = 0; tick <= 100; tick += 25) {
  add("line", { class: "axis", x1: plot.left - 4, x2: plot.left, y1: y(tick), y2: y(tick) });
  label(tick, { x: plot.left - 8, y: y(tick) + 4, "text-anchor": "end" });
}
label("# people", { x: (plot.left + plot.right) / 2, y: 294, "text-anchor": "middle" });
label("% double birthday", { x: -(plot.top + plot.bottom) / 2, y: 14, transform: "rotate(-90)", "text-anchor": "middle" });
const points = Array.from({ length: maxPeople }, () => add("rect", { class: "point", width: 5, height: 5 }));

const totals = new Array(maxPeople).fill(0);
let runs = 0;
let runDays;
let superStep = -1;

const clear = () => {
  totals.fill(0);
  runs = 0;
};

const boundPath = (factor, dayCount) => Array.from({ length: 4 * maxPeople - 3 }, (_, i) => 1 + i / 4)
  .map((peopleCount, i) => `${i ? "L" : "M"}${x(peopleCount).toFixed(1)} ${y((100 * factor * peopleCount * (peopleCount - 1)) / (2 * dayCount)).toFixed(1)}`)
  .join("");

const renderCalendar = (counts, peopleCount) => {
  if (calendar.childElementCount !== counts.length) {
    calendar.replaceChildren(...counts.map(() => Object.assign(document.createElement("span"), { className: "day" })));
  }
  calendar.style.setProperty("--columns", Math.floor(Math.sqrt(counts.length)));
  counts.forEach((count, i) => { calendar.children[i].dataset.count = Math.min(count, 4); });
  const shared = counts.filter((count) => count > 1).length;
  calendar.setAttribute("aria-label", `Calendar of ${counts.length} days with ${peopleCount} birthdays; ${shared} ${shared === 1 ? "day is" : "days are"} shared`);
};

const renderGraph = (dayCount, peopleCount) => {
  const averages = totals.map((total) => total / runs);
  points.forEach((point, i) => set(point, { x: x(i + 1) - 2.5, y: y(averages[i]) - 2.5 }));
  set(upperBound, { d: boundPath(1, dayCount) });
  set(lowerBound, { d: boundPath(0.632, dayCount) });
  set(peopleLine, { x1: x(peopleCount), x2: x(peopleCount) });
  const percent = averages[peopleCount - 1].toFixed(2);
  if (katex) katex.render(`P(${peopleCount}, ${dayCount}) = ${percent}\\%`, readout);
  else readout.textContent = `P(${peopleCount}, ${dayCount}) = ${percent}%`;
  graph.setAttribute("aria-label", `Simulated chance of a shared birthday for 1 to ${maxPeople} people over ${dayCount} days, averaged over ${runs} ${runs === 1 ? "update" : "updates"}. With ${peopleCount} people it is ${percent}%.`);
};

const update = () => {
  const dayCount = Number(days.value);
  const peopleCount = Number(people.value);
  if (dayCount !== runDays) clear();
  runDays = dayCount;
  const counts = new Array(dayCount).fill(0);
  for (let i = 0; i < peopleCount; i++) counts[randomDay(dayCount)]++;
  simulate(dayCount).forEach((percent, i) => { totals[i] += percent; });
  runs++;
  renderCalendar(counts, peopleCount);
  renderGraph(dayCount, peopleCount);
};

const superUpdate = () => {
  update();
  superStep++;
  const done = superStep >= superRuns;
  superStatus.textContent = done ? "Super update is inactive." : `Super update at ${superStep} out of ${superRuns}.`;
  if (done) superStep = -1;
  else requestAnimationFrame(superUpdate);
};

const syncSliders = () => {
  if (Number(people.value) > Number(days.value)) people.value = days.value;
  daysOutput.value = days.value;
  peopleOutput.value = people.value;
};

const throttledUpdate = throttle(update, 150);
[days, people].forEach((slider) => slider.addEventListener("input", () => {
  syncSliders();
  throttledUpdate();
}));

document.getElementById("reset").addEventListener("click", () => {
  clear();
  update();
});
document.getElementById("update").addEventListener("click", update);
document.getElementById("super-update").addEventListener("click", () => {
  if (superStep < 0) requestAnimationFrame(superUpdate);
  superStep = 0;
});

syncSliders();
update();
