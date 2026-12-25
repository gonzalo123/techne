const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l4 2",
  coffee:
    "M3 8h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2",
  pencil: "M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4",
  list: "M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1",
  down: "m6 9 6 6 6-6",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  book: "M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15",
  bulb: "M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9zM10 21h4",
  file: "M5 2h9l5 5v15H5zM14 2v6h5M10 12l-2 2 2 2m4-4 2 2-2 2",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  play: "M5 3l15 9-15 9z",
  enter: "M20 5v10H4m5-5-5 5 5 5",
  eraser: "m3 13 10-10 8 8-10 10H8l-5-5zM7 9l8 8m-4 4h10",
  stop: "M5 5h14v14H5z",
  terminal: "m3 5 7 7-7 7m10 0h8",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  shrink: "M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5",
  keys: "M2 5h20v14H2zM5 9h.1M9 9h.1M13 9h.1M17 9h.1M5 12h.1M9 12h.1M13 12h.1M17 12h.1M8 15h8",
  save: "M7 18H5a4 4 0 0 1 0-8 7 7 0 0 1 14-1 5 5 0 0 1 1 9h-2M9 16l2 2 5-5",
  functional: "M8 2h8M10 2v7L4 19q-1 2 2 2h12q3 0 2-2L14 9V2M8 13h8",
  design: "M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4M6 16v-4h12v4",
  check: "M4 12l5 5L20 6",
  fail: "M6 6l12 12M6 18 18 6",
};

export function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[name]);
  if (name === "play") path.setAttribute("fill", "currentColor");
  svg.append(path);
  return svg;
}
