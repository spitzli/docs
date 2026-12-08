# Spitzli Cloud documentation

This repository publishes [docs.spitzli.cloud](https://docs.spitzli.cloud) from `main` through Mintlify. The Greenfield implementation on [spitzli/cloud](https://github.com/spitzli/cloud/tree/feat/refactor) is the source for capability and contract claims. This edition uses the [reviewed Core revision](https://github.com/spitzli/cloud/tree/0c044cf9bbba250f55e2a81f1392901e9f4b35d0).

## Validate locally

Use Node.js 24.

```sh
npx --yes mint@4.3.147 validate
npx --yes mint@4.3.147 broken-links --check-anchors --check-redirects
npx --yes mint@4.3.147 dev --no-open
```

## Refresh generated contracts

Generate and check the contracts in the Cloud source checkout first. Import from its reviewed commit or branch.

```sh
node scripts/import-reference.mjs ../cloud-refactor feat/refactor
```

The importer verifies the generated source manifest's SHA-256 checksums and copies the public REST, WebSocket and MCP references. Mintlify generates the public REST pages from the resulting OpenAPI file. Execution and private configuration APIs remain outside this reference.

## Publish

Mintlify reads `docs.json` from the root of `spitzli/docs:main`. After a push, verify the live home, guides and native REST reference.
