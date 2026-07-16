# Total Cost of Ownership

## Objective

Build a traceable lifecycle-cost model, normalise it to useful output and test the sensitivity of a decision to uncertain assumptions.

## Model

The demonstrator uses the following transparent relationships:

```text
annual energy (kWh) = average IT power (kW) × PUE × annual operating hours
annual energy cost = annual energy (kWh) × electricity price
annual downtime cost = downtime hours × cost per downtime hour
annual recurring cost = energy + downtime + maintenance + software + support
net capital cost = purchase cost − residual value + decommissioning cost
TCO = net capital cost + analysis years × annual recurring cost
cost per job = TCO ÷ (jobs per year × analysis years)
```

PUE is used here as an allocation factor for facility energy. A real study must document how PUE and average power were measured and whether costs such as facilities, personnel, financing, networking and taxes belong in scope.

## Exercise 1 — reproduce the reference case

Use the values loaded in the web interface. The expected annual energy is 22,400 kWh, annual energy cost is EUR 5,376 and five-year TCO is EUR 107,380. If your result differs, check units and whether recurring costs were multiplied by the analysis period.

## Exercise 2 — sensitivity

Compare the 75%, 100% and 125% electricity-price cases. Identify the absolute and percentage change in TCO. Then choose one other uncertain input and test a plausible low/base/high range manually.

## Exercise 3 — decision memo

Write no more than 150 words covering: scope; base result; most influential assumption tested; excluded costs; data that must be validated before a decision. Avoid false precision.

## Solution notes

For the reference scenario, net capital cost is EUR 45,500 and annual recurring cost is EUR 12,376. The normalised cost per job is approximately EUR 1.79. These are synthetic teaching results, not market evidence or a quotation.
