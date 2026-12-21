# Spitzli Cloud documentation

This repository publishes [docs.spitzli.cloud](https://docs.spitzli.cloud) from `main` through Mintlify. The Greenfield implementation on [spitzli/cloud](https://github.com/spitzli/cloud/tree/main) is the source for capability and contract claims. The generated API reference is imported from the reviewed Core commit using the manifest checks below.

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
node scripts/import-reference.mjs ../cloud HEAD
```

The importer verifies the generated source manifest's SHA-256 checksums and copies the public REST, WebSocket and MCP references. Mintlify generates the public REST pages from the resulting OpenAPI file. Execution and private configuration APIs remain outside this reference.

## Publish

Mintlify reads `docs.json` from the root of `spitzli/docs:main`. After a push, verify the live home, guides and native REST reference.


## Licensing

The docs site retains its [MIT license](LICENSE) and Mintlify attribution.
Generated Cloud API references under `openapi/` and
`api-reference/{asyncapi,mcp}.json` follow the Core contract's
[Apache-2.0 license](LICENSES/Apache-2.0.txt).

## Check plugin documentation

Use the reviewed Cloud checkout with its locked dependencies installed.
The public API importer verifies committed artifacts. The plugin generator
uses the workspace descriptors and registered local handlers. Run it from
a clean checkout at the same revision.

```sh
node scripts/import-reference.mjs ../cloud HEAD
node scripts/plugin-reference.mjs ../cloud --write
node scripts/plugin-reference.mjs ../cloud
```

The plugin check compares the official catalog with the public repository
inventory and explicitly listed restricted guides. It checks navigation,
JSON examples, provider aliases and the generated service index. Review
the guide and exercise each example against local synthetic data before
release. Never copy a private source inventory or release overlay into the
public site.
