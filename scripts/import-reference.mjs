import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const [repository, revision] = process.argv.slice(2);
if (!repository || !revision) {
  throw new Error('Usage: node scripts/import-reference.mjs CLOUD_CHECKOUT REVISION');
}

const artifacts = [
  ['docs/reference/openapi.json', '../openapi/core.json'],
  ['docs/reference/asyncapi.json', '../api-reference/asyncapi.json'],
  ['docs/reference/mcp.json', '../api-reference/mcp.json'],
];

const commit = execFileSync('git', ['-C', repository, 'rev-parse', '--verify', '--end-of-options', revision + '^{commit}'], { encoding: 'utf8' }).trim();
const read = path => execFileSync('git', ['-C', repository, 'show', commit + ':' + path]);
const manifest = JSON.parse(read('docs/reference/manifest.json'));
const sources = artifacts.map(([path, destination]) => {
  const contents = read(path);
  const digest = createHash('sha256').update(contents).digest('hex');
  if (digest !== manifest.artifacts[path]) throw new Error(`Invalid reference digest for ${path}`);
  JSON.parse(contents);
  return [destination, contents];
});
const { paths } = JSON.parse(sources[0][1]);
const routes = Object.keys(paths);
const fileAreas = '/v1/account/workspaces/{workspace}/file-areas';
const accountRoutes = new Set([
  '/v1/account/mcp-delegations',
  fileAreas,
  `${fileAreas}/{area}`,
  `${fileAreas}/{area}/files`,
  `${fileAreas}/{area}/files/{file}`,
  `${fileAreas}/{area}/files/{file}/content`,
]);
if (!routes.length || routes.some(path => !/^\/v1\/projects\/\{project\}\/(apps|operations)(\/|$)/.test(path)
    && !accountRoutes.has(path))) {
  throw new Error('The OpenAPI document contains paths outside the public Cloud contract');
}
for (const [destination, contents] of sources) {
  writeFileSync(new URL(destination, import.meta.url), contents);
}
console.log(`Imported Greenfield references from ${commit}`);
