import { state } from "./state.js";

export function updateStats() {
  const total = state.rawData.length;
  const shown = state.filteredData.length;

  const injSum = state.filteredData.reduce(
    (a, r) => a + (Number(r.NumInjuries) || 0),
    0,
  );
  const fatSum = state.filteredData.reduce(
    (a, r) => a + (Number(r.NumFatalities) || 0),
    0,
  );

  state.controls.stats.textContent =
    `Records: ${shown} / ${total}\n` +
    `Total Injuries: ${injSum}\n` +
    `Total Fatalities: ${fatSum}`;
}
