import { state } from "./state.js";
import { toNum, inRange, normalizeStr } from "./utils.js";
import { rebuildHeatFromFiltered } from "./heatmap.js";
import { updateStats } from "./stats.js";

export function applyFilters({ fit = false } = {}) {
  const q = normalizeStr(state.filters.text).toLowerCase();

  state.filteredData = state.rawData.filter((row) => {
    const y = toNum(row.CollYear, NaN);
    const inj = toNum(row.NumInjuries, 0);
    const fat = toNum(row.NumFatalities, 0);

    if (state.filters.yearMin != null || state.filters.yearMax != null) {
      if (!inRange(y, state.filters.yearMin, state.filters.yearMax))
        return false;
    }
    if (
      state.filters.injuriesMin != null ||
      state.filters.injuriesMax != null
    ) {
      if (!inRange(inj, state.filters.injuriesMin, state.filters.injuriesMax))
        return false;
    }
    if (
      state.filters.fatalitiesMin != null ||
      state.filters.fatalitiesMax != null
    ) {
      if (
        !inRange(fat, state.filters.fatalitiesMin, state.filters.fatalitiesMax)
      )
        return false;
    }

    const weather = normalizeStr(row.Weather);
    const lighting = normalizeStr(row.LightingCond);
    const severity = normalizeStr(row.MostSevereInjType);

    if (state.filters.weather.size && !state.filters.weather.has(weather))
      return false;
    if (state.filters.lighting.size && !state.filters.lighting.has(lighting))
      return false;
    if (state.filters.severity.size && !state.filters.severity.has(severity))
      return false;

    if (q) {
      const hay = `${weather} ${lighting} ${severity}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  updateStats();
  rebuildHeatFromFiltered({ fit });
}

export function resetAllFilters() {
  state.filters.yearMin = state.filters.yearMax = null;
  state.filters.injuriesMin = state.filters.injuriesMax = null;
  state.filters.fatalitiesMin = state.filters.fatalitiesMax = null;
  state.filters.weather = new Set();
  state.filters.lighting = new Set();
  state.filters.severity = new Set();
  state.filters.text = "";

  if (state.filterControls.yearMinInput)
    state.filterControls.yearMinInput.value = "";
  if (state.filterControls.yearMaxInput)
    state.filterControls.yearMaxInput.value = "";
  if (state.filterControls.injuriesMinInput)
    state.filterControls.injuriesMinInput.value = "";
  if (state.filterControls.injuriesMaxInput)
    state.filterControls.injuriesMaxInput.value = "";
  if (state.filterControls.fatalitiesMinInput)
    state.filterControls.fatalitiesMinInput.value = "";
  if (state.filterControls.fatalitiesMaxInput)
    state.filterControls.fatalitiesMaxInput.value = "";

  const clearMulti = (sel) => {
    if (!sel) return;
    for (const opt of sel.options) opt.selected = false;
  };
  clearMulti(state.filterControls.weatherSelect);
  clearMulti(state.filterControls.lightingSelect);
  clearMulti(state.filterControls.severitySelect);

  if (state.filterControls.textInput) state.filterControls.textInput.value = "";

  applyFilters({ fit: false });
}
