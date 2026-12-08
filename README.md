# Spitzli Cloud documentation

This repository is the Mintlify source for [docs.spitzli.cloud](https://docs.spitzli.cloud). The published site reads `docs.json` from the repository root.

The hosted product guides were imported from [Cloud main at 75f695b](https://github.com/spitzli/cloud/tree/75f695b3b93bf6e8f0073c2e0c41c32d56bee22f/docs). The Core API preview started from [Cloud refactor at 0e48c81](https://github.com/spitzli/cloud/tree/0e48c815/docs/reference). The preview contract documents an isolated sandbox. Review release evidence before advertising hosted availability.

## Check the site

Use Node.js 24.

```sh
npx --yes mint@4.3.147 validate
npx --yes mint@4.3.147 broken-links --check-anchors --check-redirects
npx --yes mint@4.3.147 dev --no-open
```

## Update the API contracts

Generate each contract in the Cloud code repository and import the checked output. Pass a reviewed commit or branch in the sibling Cloud checkout.

```sh
node scripts/import-reference.mjs core ../cloud-refactor feat/refactor
node scripts/import-reference.mjs mail ../cloud main
```

Core imports the portable REST, WebSocket and MCP references. Mail imports the retained Mail contract. The importer checks REST paths before writing any file. Keep internal handovers, configuration endpoints and live credentials in their owning project.

## Publishing

The existing Mintlify site should use `spitzli/cloud-docs`, branch `main`, with the documentation directory set to the repository root. Once the source changes, verify the custom domain, a hosted guide, a Core preview operation and the Scalar page.
