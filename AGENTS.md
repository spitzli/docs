# Spitzli Cloud public documentation

- Use the Greenfield Cloud implementation and its acceptance evidence as sources. Distinguish tested local behavior from hosted qualification and planned work.
- Use English MDX, descriptive frontmatter, root-relative links and language-tagged code fences.
- Keep Staff endpoints, internal records and secrets out of the public tree.
- Refresh the generated public API references with scripts/import-reference.mjs. Mintlify renders REST operations from OpenAPI. Keep the playground disabled for the development contract.
- Use Node.js 24 with the Mintlify version in README.md. Run validation and broken-link checks before publication.
- After verification, commit completed documentation changes automatically with a focused Conventional Commit such as `docs(cli): describe storage commands`. Stage only changes that belong to the task. Push or publish when authorized.
