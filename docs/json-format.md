# Conwaze JSON format v1

Conwaze imports and exports UTF-8 JSON conforming to [`conwaze-landscape-v1.schema.json`](../schemas/conwaze-landscape-v1.schema.json). `schemaVersion` is the integer `1`. Unknown versions are rejected rather than guessed.

The document contains:

- `landscape.teams`: unique current team names.
- `landscape.applications`: unique application names and optional descriptions.
- `landscape.dependencies`: directed, individually identified dependency records.
- `asIs.assignments`: exactly one current team assignment for every application.
- `toBe`: a separate optional proposed arrangement, reserved for a later increment.
- `optimization`: optional metadata associated with `toBe`.

Application names are identifiers. Renaming an application updates dependency endpoints and arrangements. Dependency names need not be unique; dependency `id` values must be unique.

Import has two validation stages: JSON Schema validation and cross-field domain validation. A failure rejects the complete file and leaves the current browser state unchanged.

Example documents:

- [`fictional-microservices.json`](../examples/fictional-microservices.json) is a compact valid landscape for learning the workflow.
- [`complex-enterprise-landscape.json`](../examples/complex-enterprise-landscape.json) is a larger valid landscape with 10 uneven teams, 50 applications, and 300 dependencies. It deliberately combines high-coupling hubs, ordinary services, lightly connected applications, and one disconnected experiment for graph exploration.
- [`invalid-landscape.json`](../examples/invalid-landscape.json) demonstrates accumulated-error behavior.
