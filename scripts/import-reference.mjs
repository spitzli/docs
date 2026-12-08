import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const [profile, repository, revision] = process.argv.slice(2);
const contracts = {
  core: [
    ['docs/reference/openapi.json', '../openapi/core.json'],
    ['docs/reference/asyncapi.json', '../api-reference/asyncapi.json'],
    ['docs/reference/mcp.json', '../api-reference/mcp.json'],
  ],
  mail: [['docs/openapi/mail.json', '../openapi/mail.json']],
};
if (!Object.hasOwn(contracts, profile) || !repository || !revision) {
  throw new Error('Usage: node scripts/import-reference.mjs core|mail CLOUD_CHECKOUT REVISION');
}

const commit = execFileSync('git', ['-C', repository, 'rev-parse', '--verify', '--end-of-options', revision + '^{commit}'], { encoding: 'utf8' }).trim();
const sources = contracts[profile].map(([path, destination]) => [
  destination, execFileSync('git', ['-C', repository, 'show', commit + ':' + path], { encoding: 'utf8' }),
]);
const [openapi] = sources;
const { paths } = JSON.parse(openapi[1]);
const isPublic = profile === 'core'
  ? path => /^\/v1\/projects\/\{project\}\/(apps|operations)(\/|$)/.test(path)
  : path => !/(^|\/)(operator|internal)(\/|$)/.test(path);
if (!Object.keys(paths).length || !Object.keys(paths).every(isPublic)) {
  throw new Error('The OpenAPI document contains paths outside the public contract');
}
for (const [, json] of sources) JSON.parse(json);
for (const [destination, contents] of sources) {
  writeFileSync(new URL(destination, import.meta.url), contents);
}
console.log(`Imported ${profile} reference from ${commit}`);
