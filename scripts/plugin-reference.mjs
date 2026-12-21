import {execFileSync} from "node:child_process"
import {readFileSync, readdirSync, writeFileSync} from "node:fs"
import {resolve} from "node:path"
import {strict as assert} from "node:assert"

const root = resolve(import.meta.dirname, "..")
const source = process.argv[2]
if (!source) throw Error("Usage: node scripts/plugin-reference.mjs CLOUD_CHECKOUT [--write]")
const cloud = resolve(source)
const read = path => readFileSync(resolve(root,path),"utf8")
const pages = JSON.parse(read("docs.json")).navigation.tabs.flatMap(tab =>
  tab.groups.flatMap(group => group.pages ?? []))
const catalog = read("developers/plugin-catalog.mdx")
const repos = JSON.parse(readFileSync(resolve(cloud,"sdk/organization.json"),"utf8"))
const publicPlugins = repos.filter(r => r.role==="plugin")
const restricted = ["managed-cms","discord"]
const expected = new Set([...publicPlugins.map(r=>r.name),...restricted])
const guides = readdirSync(resolve(root,"plugins")).filter(p=>p.endsWith(".mdx")).map(p=>p.slice(0,-4))
assert.deepEqual(new Set(guides),expected,"Plugin guide inventory differs from the reviewed catalog")
for (const id of expected) {
  const route = "plugins/"+id
  const body = read(route+".mdx")
  assert.equal(pages.filter(p=>p===route).length,1,"Navigation drift for "+id)
  assert.ok(catalog.includes("(/"+route+")"),"Missing catalog entry: "+id)
  assert.match(body,/^---\ntitle: .+\ndescription: .+\n---/)
  assert.match(body,/\/developers\/plugin-sandbox/)
  assert.doesNotMatch(body,/\/v1\/operator\/|\/operator\/|\.sandbox\/|\/home\//)
  if (restricted.includes(id)) assert.doesNotMatch(body,/github\.com\//)
  for(const [,input] of body.matchAll(/^s*```json\n([\s\S]*?)^s*```/gm)) JSON.parse(input)
}
const inspect = `
import {createSandbox,services} from "@spitzli/sandbox"
const data = Object.keys(services).sort().map(id=>{
  const implemented = new Set(createSandbox({plugins:[id]}).methods)
  const definitions = services[id].map(service=>({
    name:service.name,
    methods:service.methods.map(m=>({name:m.name, mock:implemented.has(service.typeName+"/"+m.name)}))
  }))
  return {id, definitions}
})
process.stdout.write(JSON.stringify(data))
`
const rows = JSON.parse(execFileSync(process.execPath,["--import","tsx","--input-type=module","-e",inspect],{cwd:cloud}))
const known = new Map(publicPlugins.flatMap(repo=>[repo.name,...repo.aliases].map(id=>[id,repo])))
const code = text => "`"+text+"`"
const lines=[
  "---",
  'title: "Plugin service index"',
  'description: "Find the generated browser, native Node and Rust clients and check which methods have local handlers."',
  "---",
  "",
  "These are development contracts. For an authorized project integration, start with [extension discovery](/api-reference/extensions). For a provider prototype, use the [local client examples](/api-reference/plugin-sdks).",
  "",
  "For a package ID such as "+code("hetzner")+", use "+code("@spitzli/hetzner")+" in browser code, "+code("@spitzli/hetzner/node")+" for native Node clients and "+code("spitzli-hetzner")+" in Cargo. The service column names the generated descriptors. The counts cover methods with registered mock handlers. Some handlers model a subset of inputs or outcomes.",
  "",
  "Local actions and UI-only tools are listed in the [plugin catalog](/developers/plugin-catalog). They have no generated RPC unless a matching Protobuf service exists.",
]
for(const [heading,filter] of [
  ["Plugin packages",r=>known.has(r.id)],
  ["Additional contracts",r=>!known.has(r.id)],
]){
  lines.push("", "## "+heading,"")
  if(heading==="Additional contracts")lines.push("A service in this group can be used to develop an adapter. Inclusion here does not indicate that a specific provider is installed or available.","")
  lines.push("| Package ID | Services | Mock methods |","| --- | --- | --- |")
  for(const {id,definitions} of rows.filter(filter)){
    const repo=known.get(id)
    const link=repo?"["+code(id)+"](/plugins/"+repo.name+(repo.name!==id?"#"+id:"")+")":code(id)
    const methods=definitions.flatMap(s=>s.methods)
    lines.push("| "+link+" | "+definitions.map(s=>code(s.name)).join(", ")+" | "+methods.filter(m=>m.mock).length+" of "+methods.length+" |")
  }
}
lines.push("","## Local method coverage","","Expand a package to see which RPCs can run in the default in-memory fixture. Methods without a handler return "+code("Unimplemented")+". Check [the sandbox guide](/developers/plugin-sandbox) for prerequisites and error scenarios.","","<AccordionGroup>")
for(const {id,definitions} of rows){
  lines.push('  <Accordion title="@spitzli/'+id+'">')
  for(const {name,methods} of definitions){
    lines.push("    **"+name+"**","")
    for(const [label,selected] of [["Available",methods.filter(m=>m.mock)],["No local handler",methods.filter(m=>!m.mock)]]){
      if(selected.length)lines.push("    "+label+" · "+selected.map(m=>code(m.name)).join(", "),"")
    }
  }
  lines.push("  </Accordion>")
}
lines.push("</AccordionGroup>","")
const output = "api-reference/plugin-contracts.mdx"
if(process.argv.includes("--write"))writeFileSync(resolve(root,output),lines.join("\n"))
else assert.ok(read(output)===lines.join("\n"),"Regenerate "+output+" with --write")
console.log("Verified "+guides.length+" guides and "+rows.length+" package entries")
