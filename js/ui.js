import { state } from "./state.js";
import { toNum, uniqSorted } from "./utils.js";
import { applyFilters, resetAllFilters } from "./filters.js";

function addDivider(panel) {
  const hr = document.createElement("div");
  hr.style.height = "1px";
  hr.style.background = "rgba(0,0,0,0.08)";
  hr.style.margin = "10px 0";
  panel.appendChild(hr);
}

function makeSelectList(title, items, onChange, assignRef) {
  const wrap = document.createElement("div");
  wrap.style.marginTop = "10px";

  const label = document.createElement("div");
  label.className = "muted";
  label.style.marginBottom = "6px";
  label.textContent = title;

  const select = document.createElement("select");
  select.multiple = true;
  select.size = Math.min(6, Math.max(3, items.length));
  select.style.width = "100%";
  select.style.padding = "6px";
  select.style.borderRadius = "8px";
  select.style.border = "1px solid rgba(0,0,0,0.15)";

  for (const v of items) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    select.appendChild(opt);
  }

  select.addEventListener("change", () => {
    const selected = new Set(
      Array.from(select.selectedOptions).map((o) => o.value),
    );
    onChange(selected);
    applyFilters({ fit: false });
  });

  if (typeof assignRef === "function") assignRef(select);

  wrap.appendChild(label);
  wrap.appendChild(select);
  return wrap;
}

function makeNumberRange(
  title,
  placeholderMin,
  placeholderMax,
  step,
  onApply,
  assignRefs,
) {
  const wrap = document.createElement("div");
  wrap.style.marginTop = "10px";

  const label = document.createElement("div");
  label.className = "muted";
  label.style.marginBottom = "6px";
  label.textContent = title;

  const row = document.createElement("div");
  row.className = "row";
  row.style.margin = "6px 0 0 0";

  const minInput = document.createElement("input");
  minInput.type = "number";
  minInput.step = String(step ?? 1);
  minInput.placeholder = String(placeholderMin);
  minInput.style.width = "90px";

  const maxInput = document.createElement("input");
  maxInput.type = "number";
  maxInput.step = String(step ?? 1);
  maxInput.placeholder = String(placeholderMax);
  maxInput.style.width = "90px";

  const applyBtn = document.createElement("button");
  applyBtn.type = "button";
  applyBtn.className = "btn";
  applyBtn.textContent = "Apply";
  applyBtn.style.background = "#111";
  applyBtn.style.padding = "6px 10px";

  function doApply() {
    const minN = minInput.value === "" ? null : toNum(minInput.value, null);
    const maxN = maxInput.value === "" ? null : toNum(maxInput.value, null);
    onApply(minN, maxN);
    applyFilters({ fit: false });
  }

  applyBtn.addEventListener("click", doApply);
  minInput.addEventListener("keydown", (e) => e.key === "Enter" && doApply());
  maxInput.addEventListener("keydown", (e) => e.key === "Enter" && doApply());

  if (typeof assignRefs === "function") assignRefs(minInput, maxInput);

  row.appendChild(minInput);
  row.appendChild(maxInput);
  row.appendChild(applyBtn);

  wrap.appendChild(label);
  wrap.appendChild(row);
  return wrap;
}

function makeSearchBox(title, onChange, assignRef) {
  const wrap = document.createElement("div");
  wrap.style.marginTop = "10px";

  const label = document.createElement("div");
  label.className = "muted";
  label.style.marginBottom = "6px";
  label.textContent = title;

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "overcast, dusk, serious...";
  input.style.width = "346px";
  input.style.padding = "7px 8px";
  input.style.borderRadius = "8px";
  input.style.border = "1px solid rgba(0,0,0,0.15)";

  input.addEventListener("input", () => {
    onChange(input.value);
    applyFilters({ fit: false });
  });

  if (typeof assignRef === "function") assignRef(input);

  wrap.appendChild(label);
  wrap.appendChild(input);
  return wrap;
}

function makeResetAllButton(onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn";
  btn.textContent = "Reset All filters";
  btn.style.background = "#7a2cff";
  btn.style.marginTop = "12px";
  btn.style.width = "100%";
  btn.addEventListener("click", onClick);
  return btn;
}

export function buildFilterUIFromData() {
  if (state.filterUIReady) return;

  const panel = document.querySelector(".panel");
  if (!panel) return;

  addDivider(panel);

  const years = state.rawData
    .map((r) => toNum(r.CollYear, null))
    .filter((n) => n != null);
  const yearMin = years.length ? Math.min(...years) : 0;
  const yearMax = years.length ? Math.max(...years) : 0;

  const injuries = state.rawData.map((r) => toNum(r.NumInjuries, 0));
  const fatalities = state.rawData.map((r) => toNum(r.NumFatalities, 0));
  const injMin = injuries.length ? Math.min(...injuries) : 0;
  const injMax = injuries.length ? Math.max(...injuries) : 0;
  const fatMin = fatalities.length ? Math.min(...fatalities) : 0;
  const fatMax = fatalities.length ? Math.max(...fatalities) : 0;

  const weathers = uniqSorted(state.rawData.map((r) => r.Weather));
  const lightings = uniqSorted(state.rawData.map((r) => r.LightingCond));
  const severities = uniqSorted(state.rawData.map((r) => r.MostSevereInjType));

  panel.appendChild(
    makeNumberRange(
      "Year",
      yearMin,
      yearMax,
      1,
      (minN, maxN) => {
        state.filters.yearMin = minN;
        state.filters.yearMax = maxN;
      },
      (minEl, maxEl) => {
        state.filterControls.yearMinInput = minEl;
        state.filterControls.yearMaxInput = maxEl;
      },
    ),
  );

  panel.appendChild(
    makeNumberRange(
      "Injuries",
      injMin,
      injMax,
      1,
      (minN, maxN) => {
        state.filters.injuriesMin = minN;
        state.filters.injuriesMax = maxN;
      },
      (minEl, maxEl) => {
        state.filterControls.injuriesMinInput = minEl;
        state.filterControls.injuriesMaxInput = maxEl;
      },
    ),
  );

  panel.appendChild(
    makeNumberRange(
      "Fatalities",
      fatMin,
      fatMax,
      1,
      (minN, maxN) => {
        state.filters.fatalitiesMin = minN;
        state.filters.fatalitiesMax = maxN;
      },
      (minEl, maxEl) => {
        state.filterControls.fatalitiesMinInput = minEl;
        state.filterControls.fatalitiesMaxInput = maxEl;
      },
    ),
  );

  panel.appendChild(
    makeSelectList(
      "Weather",
      weathers,
      (set) => (state.filters.weather = set),
      (sel) => (state.filterControls.weatherSelect = sel),
    ),
  );

  panel.appendChild(
    makeSelectList(
      "Lighting",
      lightings,
      (set) => (state.filters.lighting = set),
      (sel) => (state.filterControls.lightingSelect = sel),
    ),
  );

  panel.appendChild(
    makeSelectList(
      "Severity",
      severities,
      (set) => (state.filters.severity = set),
      (sel) => (state.filterControls.severitySelect = sel),
    ),
  );

  panel.appendChild(
    makeSearchBox(
      "Text Contains",
      (txt) => (state.filters.text = txt),
      (input) => (state.filterControls.textInput = input),
    ),
  );

  panel.appendChild(makeResetAllButton(resetAllFilters));

  state.filterUIReady = true;
}
