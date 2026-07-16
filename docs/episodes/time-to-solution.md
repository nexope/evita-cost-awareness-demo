# Time-to-solution constraints

## Objective

Design and interpret a repeatable measurement without mistaking a convenient browser experiment for a production HPC benchmark.

## Concept

Time to solution is the elapsed time required to obtain an acceptable result for a defined problem. A useful comparison fixes the problem, correctness criterion, environment, warm-up policy and repetition count. Reporting one fast run conceals variation.

The lab runs the same deterministic integer workload after warm-ups. It reports minimum, maximum, mean and median. The checksum is a simple correctness guard: comparable runs should complete the same work and produce the same value.

## Exercise 1 — establish a baseline

1. Keep problem size at 250,000 and run seven repetitions.
2. Record median and range.
3. Repeat three times without changing the inputs.
4. Explain why the results vary even when the checksum does not.

Expected observations include browser scheduling, background work, thermal state, runtime optimisation and timer resolution. Do not claim that this predicts an HPC application's runtime.

## Exercise 2 — scale the problem

Double the problem size twice. For each size, record the median. Calculate the ratio between consecutive medians and state whether the observed scaling is close to linear. Treat short measurements cautiously because fixed overhead and measurement noise can dominate.

## Checkpoint

Before comparing two systems, document: workload and input; correctness check; software versions; hardware allocation; warm-ups and repetitions; statistic used; sources of uncertainty.

## Solution notes

A sound answer prioritises the median or the full distribution over a single minimum. It keeps correctness constant and avoids generalising a browser microbenchmark to production infrastructure. A non-linear observed ratio is not automatically evidence of an algorithmic change; environmental effects must be investigated.
