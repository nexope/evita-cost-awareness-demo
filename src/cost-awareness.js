const MAX_ANNUAL_HOURS = 8760;

function finiteNumber(value, field, { min = 0, max = Number.POSITIVE_INFINITY } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new RangeError(`${field} must be a finite number between ${min} and ${max}.`);
  }
  return number;
}

function positiveInteger(value, field, max = Number.MAX_SAFE_INTEGER) {
  const number = finiteNumber(value, field, { min: 1, max });
  if (!Number.isInteger(number)) {
    throw new RangeError(`${field} must be an integer.`);
  }
  return number;
}

export function validateScenario(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Scenario must be an object.");
  }

  const scenario = {
    name: String(input.name || "Untitled scenario").trim(),
    currency: String(input.currency || "EUR").trim().toUpperCase(),
    analysisYears: positiveInteger(input.analysisYears, "analysisYears", 50),
    purchaseCost: finiteNumber(input.purchaseCost, "purchaseCost"),
    residualValue: finiteNumber(input.residualValue, "residualValue"),
    decommissioningCost: finiteNumber(input.decommissioningCost, "decommissioningCost"),
    averagePowerKw: finiteNumber(input.averagePowerKw, "averagePowerKw"),
    pue: finiteNumber(input.pue, "pue", { min: 1, max: 5 }),
    annualOperatingHours: finiteNumber(input.annualOperatingHours, "annualOperatingHours", {
      min: 1,
      max: MAX_ANNUAL_HOURS
    }),
    electricityPricePerKwh: finiteNumber(input.electricityPricePerKwh, "electricityPricePerKwh"),
    annualMaintenance: finiteNumber(input.annualMaintenance, "annualMaintenance"),
    annualSoftware: finiteNumber(input.annualSoftware, "annualSoftware"),
    annualSupport: finiteNumber(input.annualSupport, "annualSupport"),
    annualDowntimeHours: finiteNumber(input.annualDowntimeHours, "annualDowntimeHours", {
      max: MAX_ANNUAL_HOURS
    }),
    downtimeCostPerHour: finiteNumber(input.downtimeCostPerHour, "downtimeCostPerHour"),
    jobsPerYear: finiteNumber(input.jobsPerYear, "jobsPerYear", { min: 1 })
  };

  if (!scenario.name) {
    throw new RangeError("name must not be empty.");
  }
  if (scenario.residualValue > scenario.purchaseCost) {
    throw new RangeError("residualValue must not exceed purchaseCost.");
  }
  return scenario;
}

export function calculateTco(input) {
  const scenario = validateScenario(input);
  const annualEnergyKwh = scenario.averagePowerKw * scenario.pue * scenario.annualOperatingHours;
  const annualEnergyCost = annualEnergyKwh * scenario.electricityPricePerKwh;
  const annualDowntimeCost = scenario.annualDowntimeHours * scenario.downtimeCostPerHour;
  const annualRecurringCost =
    annualEnergyCost +
    annualDowntimeCost +
    scenario.annualMaintenance +
    scenario.annualSoftware +
    scenario.annualSupport;
  const lifecycleRecurringCost = annualRecurringCost * scenario.analysisYears;
  const netCapitalCost = scenario.purchaseCost - scenario.residualValue + scenario.decommissioningCost;
  const totalCostOfOwnership = netCapitalCost + lifecycleRecurringCost;
  const lifecycleOperatingHours = scenario.annualOperatingHours * scenario.analysisYears;
  const lifecycleJobs = scenario.jobsPerYear * scenario.analysisYears;

  return {
    scenario,
    annualEnergyKwh,
    annualEnergyCost,
    annualDowntimeCost,
    annualRecurringCost,
    lifecycleRecurringCost,
    netCapitalCost,
    totalCostOfOwnership,
    annualizedCost: totalCostOfOwnership / scenario.analysisYears,
    costPerOperatingHour: totalCostOfOwnership / lifecycleOperatingHours,
    costPerJob: totalCostOfOwnership / lifecycleJobs
  };
}

export function calculateElectricitySensitivity(input, multipliers = [0.75, 1, 1.25]) {
  const scenario = validateScenario(input);
  return multipliers.map((multiplier) => {
    const safeMultiplier = finiteNumber(multiplier, "sensitivity multiplier", { min: 0.01, max: 10 });
    const price = scenario.electricityPricePerKwh * safeMultiplier;
    const result = calculateTco({ ...scenario, electricityPricePerKwh: price });
    return {
      multiplier: safeMultiplier,
      electricityPricePerKwh: price,
      totalCostOfOwnership: result.totalCostOfOwnership,
      annualizedCost: result.annualizedCost,
      costPerJob: result.costPerJob
    };
  });
}

export function deterministicWorkload(problemSize) {
  const size = positiveInteger(problemSize, "problemSize", 50_000_000);
  let checksum = 2166136261 >>> 0;
  for (let index = 0; index < size; index += 1) {
    checksum ^= Math.imul(index + 1, 2654435761) >>> 0;
    checksum = Math.imul(checksum, 16777619) >>> 0;
  }
  return checksum >>> 0;
}

function mean(values) {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export function measureTimeToSolution({
  problemSize = 250_000,
  repetitions = 7,
  warmups = 2,
  now = () => performance.now()
} = {}) {
  const size = positiveInteger(problemSize, "problemSize", 50_000_000);
  const repeatCount = positiveInteger(repetitions, "repetitions", 100);
  const warmupCount = finiteNumber(warmups, "warmups", { min: 0, max: 20 });
  if (!Number.isInteger(warmupCount)) {
    throw new RangeError("warmups must be an integer.");
  }
  if (typeof now !== "function") {
    throw new TypeError("now must be a function.");
  }

  let checksum;
  for (let index = 0; index < warmupCount; index += 1) {
    checksum = deterministicWorkload(size);
  }

  const samplesMs = [];
  for (let index = 0; index < repeatCount; index += 1) {
    const start = now();
    checksum = deterministicWorkload(size);
    const end = now();
    const elapsed = end - start;
    if (!Number.isFinite(elapsed) || elapsed < 0) {
      throw new RangeError("Timer returned an invalid elapsed duration.");
    }
    samplesMs.push(elapsed);
  }

  return {
    problemSize: size,
    repetitions: repeatCount,
    warmups: warmupCount,
    checksum,
    samplesMs,
    minimumMs: Math.min(...samplesMs),
    maximumMs: Math.max(...samplesMs),
    meanMs: mean(samplesMs),
    medianMs: median(samplesMs)
  };
}
