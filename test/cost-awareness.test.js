import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateElectricitySensitivity,
  calculateTco,
  deterministicWorkload,
  measureTimeToSolution,
  validateScenario
} from "../src/cost-awareness.js";

const referenceScenario = {
  name: "Reference compute asset",
  currency: "EUR",
  analysisYears: 5,
  purchaseCost: 48_000,
  residualValue: 4_000,
  decommissioningCost: 1_500,
  averagePowerKw: 3.2,
  pue: 1.4,
  annualOperatingHours: 5_000,
  electricityPricePerKwh: 0.24,
  annualMaintenance: 2_400,
  annualSoftware: 1_000,
  annualSupport: 1_800,
  annualDowntimeHours: 12,
  downtimeCostPerHour: 150,
  jobsPerYear: 12_000
};

test("calculates the reference TCO from transparent components", () => {
  const result = calculateTco(referenceScenario);

  const approximately = (actual, expected) => {
    assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} should equal ${expected}`);
  };

  approximately(result.annualEnergyKwh, 22_400);
  approximately(result.annualEnergyCost, 5_376);
  approximately(result.annualDowntimeCost, 1_800);
  approximately(result.annualRecurringCost, 12_376);
  approximately(result.netCapitalCost, 45_500);
  approximately(result.totalCostOfOwnership, 107_380);
  approximately(result.annualizedCost, 21_476);
  approximately(result.costPerJob, 1.7896666666666667);
});

test("rejects inconsistent and unsafe scenario values", () => {
  assert.throws(
    () => validateScenario({ ...referenceScenario, residualValue: 50_000 }),
    /must not exceed/
  );
  assert.throws(
    () => validateScenario({ ...referenceScenario, pue: 0.9 }),
    /between 1 and 5/
  );
  assert.throws(
    () => validateScenario({ ...referenceScenario, annualOperatingHours: 8_761 }),
    /between 1 and 8760/
  );
});

test("electricity sensitivity preserves order and the baseline", () => {
  const sensitivity = calculateElectricitySensitivity(referenceScenario);

  assert.equal(sensitivity.length, 3);
  assert.equal(sensitivity[1].totalCostOfOwnership, 107_380);
  assert.ok(sensitivity[0].totalCostOfOwnership < sensitivity[1].totalCostOfOwnership);
  assert.ok(sensitivity[1].totalCostOfOwnership < sensitivity[2].totalCostOfOwnership);
});

test("deterministic workload returns a stable checksum", () => {
  assert.equal(deterministicWorkload(1_000), deterministicWorkload(1_000));
  assert.notEqual(deterministicWorkload(1_000), deterministicWorkload(1_001));
});

test("benchmark statistics are reproducible with an injected timer", () => {
  const ticks = [0, 4, 10, 16, 20, 30];
  const result = measureTimeToSolution({
    problemSize: 1_000,
    repetitions: 3,
    warmups: 0,
    now: () => ticks.shift()
  });

  assert.deepEqual(result.samplesMs, [4, 6, 10]);
  assert.equal(result.minimumMs, 4);
  assert.equal(result.maximumMs, 10);
  assert.equal(result.meanMs, 20 / 3);
  assert.equal(result.medianMs, 6);
});
