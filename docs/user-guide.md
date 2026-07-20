# Conwaze user guide — Increment 1

## Start

```shell
docker compose up --build
```

Open `http://127.0.0.1:8080` in the latest desktop Firefox.

Conwaze is stateless. Export before closing when the header says **Not exported**.

## Model a landscape

1. Create teams.
2. Create applications and choose exactly one owning team for each.
3. Create directed dependencies. The source knows about or depends on the target.
4. Add optional descriptions and numeric communication frequency where known.

Deleting an application asks for confirmation and removes all its dependency records. A team cannot be deleted while it owns applications.

## Import and export

- **Import JSON** validates the complete file before replacing the current landscape.
- **Export JSON** downloads the complete unfiltered landscape in a human-readable format.
- Use the supplied file at `examples/fictional-microservices.json` for a demonstration.

Stop with `docker compose down`.
