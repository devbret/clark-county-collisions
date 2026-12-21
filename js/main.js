import { state } from "./state.js";
import {
  buildHeatLayer,
  fitToData,
  toggleHeat,
  rebuildHeatFromFiltered,
} from "./heatmap.js";
import { updateStats } from "./stats.js";
import { buildFilterUIFromData } from "./ui.js";

function initMap() {
  state.map = L.map("map", { preferCanvas: true }).setView(
    [45.638, -122.661],
    12,
  );

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(state.map);
}

function initControls() {
  state.controls.radius = document.getElementById("radius");
  state.controls.blur = document.getElementById("blur");
  state.controls.radiusVal = document.getElementById("radiusVal");
  state.controls.blurVal = document.getElementById("blurVal");
  state.controls.stats = document.getElementById("stats");
  state.controls.fit = document.getElementById("fit");
  state.controls.toggle = document.getElementById("toggle");
}

async function loadData() {
  const res = await fetch("./collisions_latlon_min.json", {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to load JSON: ${res.status} ${res.statusText}`);
  }

  state.rawData = await res.json();

  buildFilterUIFromData();

  state.filteredData = state.rawData.slice();

  updateStats();
  rebuildHeatFromFiltered({ fit: true });
}

function wireControls() {
  state.controls.radius.addEventListener(
    "input",
    () => (state.controls.radiusVal.textContent = state.controls.radius.value),
  );
  state.controls.blur.addEventListener(
    "input",
    () => (state.controls.blurVal.textContent = state.controls.blur.value),
  );

  state.controls.radius.addEventListener("change", buildHeatLayer);
  state.controls.blur.addEventListener("change", buildHeatLayer);

  state.controls.fit.addEventListener("click", fitToData);
  state.controls.toggle.addEventListener("click", toggleHeat);
}

initMap();
initControls();
wireControls();

loadData().catch((err) => {
  console.error(err);
  state.controls.stats.textContent = `Error:\n${err.message}\n\nMake sure you're serving via HTTP (not file://).`;
});
