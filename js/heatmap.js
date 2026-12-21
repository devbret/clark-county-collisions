import { state } from "./state.js";
import { clamp, normalizeStr } from "./utils.js";

export function computeIntensity(row) {
  const inj = Number(row.NumInjuries ?? 0) || 0;
  const fat = Number(row.NumFatalities ?? 0) || 0;

  const sev = normalizeStr(row.MostSevereInjType).toLowerCase();
  let sevW = 0;
  if (sev.includes("serious")) sevW = 1.5;
  else if (sev.includes("minor")) sevW = 0.6;
  else if (sev.includes("possible")) sevW = 0.3;

  const w = 1 + inj * 0.35 + fat * 2.0 + sevW;
  return clamp(w, 0.5, 6);
}

export function buildHeatLayer() {
  const radius = Number(state.controls.radius.value);
  const blur = Number(state.controls.blur.value);

  if (state.heatLayer) state.heatLayer.remove();

  state.heatLayer = L.heatLayer(state.heatPoints, {
    radius,
    blur,
    maxZoom: 17,
  }).addTo(state.map);

  state.heatVisible = true;
  state.controls.toggle.textContent = "Toggle Heat";
  state.controls.toggle.style.background = "#444";
}

export function fitToData() {
  if (state.bounds) state.map.fitBounds(state.bounds.pad(0.05));
}

export function toggleHeat() {
  if (!state.heatLayer) return;

  if (state.heatVisible) {
    state.heatLayer.remove();
    state.heatVisible = false;
    state.controls.toggle.textContent = "Show Heat";
    state.controls.toggle.style.background = "#111";
  } else {
    state.heatLayer.addTo(state.map);
    state.heatVisible = true;
    state.controls.toggle.textContent = "Hide Heat";
    state.controls.toggle.style.background = "#444";
  }
}

export function rebuildHeatFromFiltered({ fit = true } = {}) {
  state.heatPoints = [];
  const latlngs = [];

  for (const row of state.filteredData) {
    const lat = Number(row.lat);
    const lon = Number(row.lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;

    state.heatPoints.push([lat, lon, computeIntensity(row)]);
    latlngs.push([lat, lon]);
  }

  state.bounds = latlngs.length ? L.latLngBounds(latlngs) : null;

  const wasVisible = state.heatVisible;

  buildHeatLayer();

  if (!wasVisible && state.heatLayer) {
    state.heatLayer.remove();
    state.heatVisible = false;
    state.controls.toggle.textContent = "Show Heat";
    state.controls.toggle.style.background = "#111";
  }

  if (fit && state.bounds) state.map.fitBounds(state.bounds.pad(0.05));
}
