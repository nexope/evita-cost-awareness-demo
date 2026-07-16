# NEXOPE Cost Awareness Lab

A small, dependency-free educational demonstrator for the EVITA competence unit **PE.PA3 – Cost awareness**. It is evidence of implementation capacity, not a completed or funded EVITA course.

![Cost Awareness Lab interface](preview.png)

The browser lab supports two draft learning modules:

1. **Time-to-solution constraints (2 hours):** run a deterministic workload repeatedly, compare median/mean/range and discuss measurement limits.
2. **Total Cost of Ownership (3 hours):** expose capital, energy, maintenance, software, support, downtime and residual-value assumptions; calculate lifecycle TCO and electricity-price sensitivity.

## Run locally

Requirements: Node.js 20 or newer. There are no runtime or npm package dependencies.

```bash
npm start
```

Open `http://127.0.0.1:4173`.

## Verify

```bash
npm test
npm run verify
```

The first command checks formulas, validation, sensitivity and benchmark statistics. The second checks the expected course-support structure and scans text files for selected secret and personal-data patterns.

## Model boundary

The included numbers are synthetic examples. This tool is not financial advice, a procurement quotation, a benchmark of a named HPC system or a substitute for traceable operational data. Browser timing is suitable for teaching measurement concepts, not for making claims about production HPC performance.

## Repository map

- `src/`: deterministic benchmark and transparent TCO calculation.
- `test/`: automated tests using Node's built-in test runner.
- `docs/`: draft episodes, assessment, learner reference and instructor guide.
- `examples/`: synthetic reference scenario.
- `BACKGROUND_AND_NON_OVERLAP.md`: separation from other NEXOPE proposals.
- `GENAI_PROVENANCE.md`: AI-assistance disclosure and human responsibility.

## Licences

Source code is MIT licensed. Educational content under `docs/` is CC BY-SA 4.0. See `LICENSE` and `CONTENT_LICENSE.md`.
