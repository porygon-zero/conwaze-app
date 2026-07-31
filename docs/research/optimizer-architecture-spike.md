# Optimizer architecture spike

**Decision:** Keep the approved two-stage optimizer, process isolation, SSE progress,
cooperative/forced cancellation, and explicit three-phase lexicographic solve. Before
Increment 7, replace the documented `same[dependency, team]` cut encoding with one
reified `crossing[dependency]` Boolean per dependency (or one per ordered endpoint pair
with an integer multiplicity). Also make the preliminary proposal the coordinator's
authoritative initial incumbent; a CP-SAT hint is an optimization aid, not a lifecycle
event.

With those corrections, the architecture is suitable for planning Increment 6 and
Increment 7. Exact runtime remains deliberately unbounded, and the measurements below
are spike evidence rather than release acceptance evidence.

## Scope and method

The spike tested the model and lifecycle described by [REQ42](../../REQ42.md) and
[ARC42](../../ARC42.md) at repository commit `03227ae`. The realistic case copied the
existing QR-01 fixture shape: 200 applications, 2,000 directed dependency records, 20
proposed teams, and inclusive team sizes 5–15. Adversarial cases covered many equivalent
optima (an edgeless 200-application graph), a clustered graph whose proof is not quick,
early cancellation, and a small graph with a hand-checkable lexicographic optimum.

Measurements used OR-Tools 9.15.6755 and Python 3.11 on the Apple M1 macOS host. The
release gate must repeat on the documented Python 3.12 Linux container and target
hardware; Docker was unavailable during this research session. All counts below come
from validated `CpModel` protocol buffers, and all timings are wall-clock samples rather
than a statistically powered benchmark.

The spike implementation was deliberately throwaway and was not committed as product
code. That keeps this artifact focused on decisions rather than prematurely establishing
an implementation.

## Findings

### 1. A five-second preliminary result is feasible with ample margin

A simple feasible construction followed by deliberately naïve fixed-capacity swap
improvement was run three times for 0.25 seconds on the 200/2,000 fixture. All runs
returned exactly 20 teams of 10 applications. Costs varied, as the requirements permit:

| Seed | Wall time | Candidate swaps | Cross-team cost | Team-size range |
|---:|---:|---:|---:|---:|
| 1 | 0.250 s | 1,640 | 1,568 | 10–10 |
| 2 | 0.250 s | 1,642 | 1,613 | 10–10 |
| 3 | 0.250 s | 1,638 | 1,578 | 10–10 |

This is not a quality claim—the local-search delta calculation intentionally rescanned
all 2,000 dependencies—but it is strong evidence that arithmetic feasibility,
minimum-variance capacities, construction, and bounded improvement fit comfortably
inside QR-02. Increment 6 should emit the constructed candidate as soon as it exists,
use a monotonic deadline for improvement, and reserve part of the five seconds for
validation, process startup, serialization, and delivery rather than giving the full
budget to local search.

### 2. The documented exact cut encoding should be made compact

Both encodings below represent the same integer objective: every directed dependency
record contributes one exactly when its endpoint team indices differ. Parallel records
therefore still count separately and reciprocal records still count once per direction.

| 200 apps / 2,000 dependencies / 20 teams | Variables | Constraints | Binary model | Build time |
|---|---:|---:|---:|---:|
| Documented `same[e,t]` conjunctions | 44,242 | 120,442 | 6,275,770 B | 0.602 s |
| Reified `crossing[e] ↔ team(u) != team(v)` | 6,242 | 4,442 | 433,151 B | 0.052 s |

The compact form uses the existing one-hot assignment variables for team sizes and an
integer team-index variable per application. Each dependency then needs one Boolean,
with equality enforced when false and inequality when true. It cuts variables by 86%,
constraints by 96%, and serialized model size by 93% in the required benchmark shape.

The architecture should therefore change before exact implementation. Collapsing
parallel records with identical ordered endpoints into one crossing Boolean multiplied
by their record count is a compatible optional refinement, but it needs oracle tests to
prove that parallel and reciprocal semantics remain intact.

### 3. Exact work must remain asynchronous and honestly unbounded

On a smaller clustered case (40 applications, 200 dependencies, four teams), the
single-worker fixed-seed solve returned only `FEASIBLE` after a five-second limit. The
callback reported a feasible incumbent after 0.124 seconds, but optimality was not
proved. The compact encoding likewise retained the hinted cost but remained `FEASIBLE`
at five seconds.

This supports the current product contract: the preliminary proposal must unblock
exploration, exact work must run outside the API event loop, and only `OPTIMAL` may
advance a phase or ultimately produce `proven optimal`. OR-Tools distinguishes
`FEASIBLE` from `OPTIMAL` explicitly, and a stopped/limited search may return `UNKNOWN`;
the UI and exported metadata must preserve that distinction.

### 4. Incumbent callbacks work, but the preliminary must be retained independently

The Python solution callback delivered objective, best bound, wall time, and assignment
for a new feasible solution. This is sufficient for coalesced SSE progress events.
However, a complete preliminary assignment supplied as a hint was not guaranteed to be
the first callback event: in one expanded-model run the preliminary cost was 28 while
the first solver callback reported cost 30.

Therefore:

- Store and publish the preliminary before CP-SAT starts.
- Initialize `best known` from that proposal.
- Treat solver callbacks only as candidates and publish one only when its full
  lexicographic score improves the retained score.
- Stream the proven lower bound separately if desired; never present it as a feasible
  proposal.

OR-Tools documents `add_hint` only as adding `var == value` as a solver hint; it does
not define a delivery guarantee. Its callback API explicitly exposes solution values,
objective, best bound, and wall time.

### 5. Cooperative cancellation is viable; the fallback remains necessary

Calling `CpSolver.stop_search()` from another thread returned the compact
100-application/1,000-dependency solve 1.007 seconds after start when cancellation was
requested at 1.000 second. It returned `FEASIBLE` with a callback incumbent. The larger
expanded encoding also returned promptly, but could return `UNKNOWN` without ever
calling the solution callback.

That combination confirms the approved lifecycle:

1. Set the cancellation flag and call `stop_search()` cooperatively.
2. Retain the independently stored preliminary or last strictly better callback
   incumbent regardless of solver status.
3. If the child does not stop within a short grace interval, terminate the worker
   process and report `cancelled / best known`, never `optimal`.

OR-Tools documents both solver-level and callback-level `stop_search()` as asynchronous.
The forced-process path still needs a Linux-container integration test because this
session did not exercise Docker or multiprocessing supervision.

### 6. Explicit lexicographic phases produce deterministic final assignments

Three complete reruns of a hand-checkable eight-application/two-team case produced the
same assignment, primary cost, and balance objective. The expected alphabetical vector
was `[0,0,0,0,1,1,1,1]`; every run matched it with cut `0` and sum-of-squared team sizes
`32`.

The adversarial edgeless 200-application/20-team case has enormous primary-objective
symmetry. Primary proof took 0.135 seconds, balance proof 0.142 seconds, and sequential
alphabetical finalization 6.639 seconds (6.915 seconds total). It still produced the
canonical ten-applications-per-team alphabetical assignment.

So the three-phase design is correct and deterministic, but alphabetical finalization
is observable work, not bookkeeping. Keep a distinct `finalizing deterministic result`
phase, do not claim optimality until every per-application fixing solve is `OPTIMAL`, and
include adversarial many-optima fixtures in the exact acceptance suite. A fixed seed and
one search worker make the search path repeatable; the explicit final phase is what makes
the final assignment independent of which primary optimum was found first. OR-Tools
notes that single-worker search may sacrifice performance compared with its parallel
portfolio, matching the trade-off already accepted in ARC42.

## Required architecture and planning changes

1. **Revise ARC42's exact model before Increment 7:** use reified crossing variables,
   preserve directed-record multiplicity, and require small exhaustive-oracle tests for
   equivalence.
2. **Make retained state explicit in the API lifecycle:** preliminary is incumbent zero;
   callbacks may replace it only on a better full score; cancellation, worker death, and
   stream loss retain it without proof claims.
3. **Budget preliminary end to end:** define a solver-local deadline below five seconds
   and test the user-visible preliminary event against the full QR-02 clock.
4. **Expose exact phases honestly:** primary optimization, balance optimization, and
   deterministic finalization are separate progress states; only three `OPTIMAL` phase
   outcomes permit `proven optimal`.
5. **Carry verification into the increment plans:** rerun model-size, preliminary,
   callback, cancellation/coalescing, deterministic-rerun, brute-force oracle, and
   forced-process tests in the pinned Linux container.

These are refinements of the approved architecture, not reasons to replace CP-SAT,
process isolation, SSE, or the preliminary/exact release split. No additional product
decision is blocked by the spike; the findings can flow directly into the existing API
lifecycle and increment-planning tickets.

## Primary sources

- Conwaze requirements and quality targets: [REQ42](../../REQ42.md), especially US-11
  through US-15 and QR-02 through QR-05.
- Conwaze optimizer design and risks: [ARC42](../../ARC42.md), especially sections 4.2,
  6.3–6.4, 8.4–8.5, ADR-004 through ADR-006, and AR-01 through AR-03.
- Google OR-Tools, [CP-SAT solver guide](https://developers.google.com/optimization/cp/cp_solver):
  integer modelling and the meanings of `OPTIMAL`, `FEASIBLE`, and `UNKNOWN`.
- Google OR-Tools, [Python `CpSolverSolutionCallback` reference](https://or-tools.github.io/docs/python/classortools_1_1sat_1_1python_1_1cp__model_1_1CpSolverSolutionCallback.html):
  solution callbacks, objective/bound/time access, and asynchronous `stop_search()`.
- Google OR-Tools, [Python `CpModel` reference](https://or-tools.github.io/docs/python/classortools_1_1sat_1_1python_1_1cp__model_1_1CpModel.html):
  solution hints, model validation/export, and objective replacement.
- Google OR-Tools, [CP-SAT troubleshooting](https://github.com/google/or-tools/blob/stable/ortools/sat/docs/troubleshooting.md):
  model export/validation, solve statuses, and the performance advantage normally
  available from multiple workers.
