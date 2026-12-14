const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist";

document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: `${KATEX}/katex.min.css` }));

const { default: renderMathInElement } = await import(`${KATEX}/contrib/auto-render.mjs`);
renderMathInElement(document.querySelector("main") ?? document.body, {
  delimiters: [
    { left: "$$", right: "$$", display: true },
    { left: "$", right: "$", display: false },
  ],
  throwOnError: false,
});
