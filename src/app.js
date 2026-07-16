import {
  calculateElectricitySensitivity,
  calculateTco,
  measureTimeToSolution
} from "./cost-awareness.js";

const form = document.querySelector("#tco-form");
const results = document.querySelector("#tco-results");
const sensitivityBody = document.querySelector("#sensitivity-body");
const tcoError = document.querySelector("#tco-error");
const benchmarkButton = document.querySelector("#run-benchmark");
const benchmarkOutput = document.querySelector("#benchmark-output");
const benchmarkError = document.querySelector("#benchmark-error");

function numberFrom(id) {
  return Number(document.querySelector(`#${id}`).value);
}

function currentScenario() {
  return {
    name: document.querySelector("#name").value,
    currency: "EUR",
    analysisYears: numberFrom("analysisYears"),
    purchaseCost: numberFrom("purchaseCost"),
    residualValue: numberFrom("residualValue"),
    decommissioningCost: numberFrom("decommissioningCost"),
    averagePowerKw: numberFrom("averagePowerKw"),
    pue: numberFrom("pue"),
    annualOperatingHours: numberFrom("annualOperatingHours"),
    electricityPricePerKwh: numberFrom("electricityPricePerKwh"),
    annualMaintenance: numberFrom("annualMaintenance"),
    annualSoftware: numberFrom("annualSoftware"),
    annualSupport: numberFrom("annualSupport"),
    annualDowntimeHours: numberFrom("annualDowntimeHours"),
    downtimeCostPerHour: numberFrom("downtimeCostPerHour"),
    jobsPerYear: numberFrom("jobsPerYear")
  };
}

function money(value) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2
  }).format(value);
}

function number(value, digits = 2) {
  return new Intl.NumberFormat("en-IE", { maximumFractionDigits: digits }).format(value);
}

function renderTco() {
  try {
    const scenario = currentScenario();
    const tco = calculateTco(scenario);
    const sensitivity = calculateElectricitySensitivity(scenario);
    tcoError.textContent = "";
    results.innerHTML = `
      <article><span>Total cost of ownership</span><strong>${money(tco.totalCostOfOwnership)}</strong></article>
      <article><span>Annualised cost</span><strong>${money(tco.annualizedCost)}</strong></article>
      <article><span>Annual energy cost</span><strong>${money(tco.annualEnergyCost)}</strong></article>
      <article><span>Cost per job</span><strong>${money(tco.costPerJob)}</strong></article>
    `;
    sensitivityBody.innerHTML = sensitivity
      .map(
        (item) => `<tr>
          <td>${Math.round(item.multiplier * 100)}%</td>
          <td>${money(item.electricityPricePerKwh)}/kWh</td>
          <td>${money(item.totalCostOfOwnership)}</td>
          <td>${money(item.costPerJob)}</td>
        </tr>`
      )
      .join("");
  } catch (error) {
    tcoError.textContent = error.message;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  renderTco();
});

benchmarkButton.addEventListener("click", () => {
  try {
    benchmarkError.textContent = "";
    benchmarkButton.disabled = true;
    benchmarkButton.textContent = "Running...";
    const result = measureTimeToSolution({
      problemSize: numberFrom("problemSize"),
      repetitions: numberFrom("repetitions"),
      warmups: 2
    });
    benchmarkOutput.innerHTML = `
      <dl>
        <div><dt>Median</dt><dd>${number(result.medianMs, 3)} ms</dd></div>
        <div><dt>Mean</dt><dd>${number(result.meanMs, 3)} ms</dd></div>
        <div><dt>Range</dt><dd>${number(result.minimumMs, 3)}-${number(result.maximumMs, 3)} ms</dd></div>
        <div><dt>Checksum</dt><dd>${result.checksum}</dd></div>
      </dl>
      <p>Interpret the distribution, not a single run. Results depend on hardware, runtime state and browser conditions.</p>
    `;
  } catch (error) {
    benchmarkError.textContent = error.message;
  } finally {
    benchmarkButton.disabled = false;
    benchmarkButton.textContent = "Run benchmark";
  }
});

renderTco();
