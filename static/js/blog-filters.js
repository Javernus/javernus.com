const root = document.documentElement;
const list = document.getElementById("post-list");
const pagination = document.getElementById("pagination");
const noPosts = document.getElementById("no-posts");
const search = document.getElementById("post-search");
const clearFilters = document.getElementById("clear-filters");
const filtersToggle = document.getElementById("filters-toggle");
const filtersCount = document.getElementById("filters-count");
const status = document.getElementById("filter-status");
const template = document.getElementById("post-template");
const chips = [...document.querySelectorAll(".chip")];
const tagFeeds = [...document.querySelectorAll(".subscribe-group[data-tag]")];
const base = list.dataset.base;
const perPage = Number(list.dataset.perPage);
let posts;

const loadPosts = () => (posts ??= fetch(list.dataset.index).then((response) => {
  if (!response.ok) throw new Error(`Could not load ${list.dataset.index}`);
  return response.json();
}));

const readFilters = () => {
  const params = new URLSearchParams(location.search);
  return {
    tags: params.getAll("tag"),
    years: params.getAll("year"),
    query: params.get("q") ?? "",
    page: Math.max(1, Number.parseInt(params.get("page"), 10) || 1),
  };
};

const isFiltered = ({ tags, years, query }) => tags.length > 0 || years.length > 0 || query !== "";

const urlFor = ({ tags, years, query, page }) => {
  const params = new URLSearchParams();
  tags.forEach((tag) => params.append("tag", tag));
  years.forEach((year) => params.append("year", year));
  if (query) params.set("q", query);
  if (page > 1) params.set("page", page);
  return params.size ? `${base}?${params}` : base;
};

const matches = (post, { tags, years, query }) =>
  (tags.length === 0 || tags.some((tag) => post.tags.includes(tag))) &&
  (years.length === 0 || years.includes(post.year)) &&
  (query === "" || [post.title, post.description, ...post.tags].join(" ").toLowerCase().includes(query.toLowerCase()));

const renderPost = (post) => {
  const item = template.content.firstElementChild.cloneNode(true);
  const time = item.querySelector("time");
  time.dateTime = post.date;
  time.textContent = post.displayDate;
  const link = item.querySelector("h2 a");
  link.href = post.url;
  link.textContent = post.title;
  const description = item.querySelector("p");
  description.textContent = post.description;
  description.hidden = !post.description;
  const tagList = item.querySelector(".tag-list");
  tagList.hidden = post.tags.length === 0;
  tagList.append(...post.tags.map((tag) => {
    const tagLink = Object.assign(document.createElement("a"), { className: "badge", href: urlFor({ tags: [tag], years: [], query: "", page: 1 }), textContent: tag });
    const tagItem = document.createElement("li");
    tagItem.append(tagLink);
    return tagItem;
  }));
  return item;
};

const renderPagination = (filters, pageCount) => {
  const link = (page, rel, className, label) => Object.assign(document.createElement("a"), { href: urlFor({ ...filters, page }), rel, className, textContent: label });
  const position = Object.assign(document.createElement("span"), { className: "muted position", textContent: `Page ${filters.page} of ${pageCount}` });
  pagination.replaceChildren(...[
    filters.page > 1 && link(filters.page - 1, "prev", "eyebrow newer", "← Newer"),
    position,
    filters.page < pageCount && link(filters.page + 1, "next", "eyebrow older", "Older →"),
  ].filter(Boolean));
  pagination.hidden = pageCount < 2;
};

const syncControls = (filters) => {
  chips.forEach((chip) => {
    const selected = chip.dataset.filter === "tag" ? filters.tags : filters.years;
    chip.setAttribute("aria-pressed", selected.includes(chip.dataset.value));
  });
  if (document.activeElement !== search) search.value = filters.query;
  clearFilters.hidden = !isFiltered(filters);
  const activeCount = filters.tags.length + filters.years.length + (filters.query ? 1 : 0);
  filtersCount.textContent = activeCount ? ` · ${activeCount}` : "";
  tagFeeds.forEach((group) => { group.hidden = !filters.tags.includes(group.dataset.tag); });
};

const render = async () => {
  const filters = readFilters();
  syncControls(filters);
  if (!posts && !isFiltered(filters) && filters.page === 1) return;
  try {
    const found = (await loadPosts()).filter((post) => matches(post, filters));
    const pageCount = Math.max(1, Math.ceil(found.length / perPage));
    filters.page = Math.min(filters.page, pageCount);
    list.replaceChildren(...found.slice((filters.page - 1) * perPage, filters.page * perPage).map(renderPost));
    noPosts.hidden = found.length > 0;
    renderPagination(filters, pageCount);
    status.textContent = isFiltered(filters) ? `${found.length} ${found.length === 1 ? "post" : "posts"}` : "";
  } catch {
    posts = undefined;
    status.textContent = "Couldn't load posts. Try reloading the page.";
  } finally {
    delete root.dataset.filtering;
  }
};

const navigate = (filters, { replace = false } = {}) => {
  history[replace ? "replaceState" : "pushState"](null, "", urlFor(filters));
  render();
};

const scrollToList = () => {
  const top = list.getBoundingClientRect().top;
  if (top < 0) list.scrollIntoView({ block: "start" });
};

chips.forEach((chip) => {
  chip.addEventListener("pointerenter", loadPosts, { once: true });
  chip.addEventListener("click", () => {
    const filters = readFilters();
    const key = chip.dataset.filter === "tag" ? "tags" : "years";
    const values = filters[key].includes(chip.dataset.value)
      ? filters[key].filter((value) => value !== chip.dataset.value)
      : [...filters[key], chip.dataset.value];
    navigate({ ...filters, [key]: values, page: 1 });
  });
});

let searchTimer;
search.addEventListener("focus", loadPosts, { once: true });
search.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => navigate({ ...readFilters(), query: search.value.trim(), page: 1 }, { replace: true }), 150);
});

clearFilters.addEventListener("click", () => {
  search.value = "";
  navigate({ tags: [], years: [], query: "", page: 1 });
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("#post-list .tag-list a, #pagination a");
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== base) return;
  event.preventDefault();
  history.pushState(null, "", url.pathname + url.search);
  render().then(scrollToList);
});

filtersToggle.addEventListener("click", () => {
  filtersToggle.setAttribute("aria-expanded", filtersToggle.getAttribute("aria-expanded") !== "true");
});

addEventListener("popstate", render);
render();
