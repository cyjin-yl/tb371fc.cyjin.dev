import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { createRequire } from 'node:module'

// The private 0.4 compiler shares program identity across all compilation stages.
const root = realpathSync('.proto')
const fromWorkspace = createRequire(join(root, 'package.json'))
const { register } = fromWorkspace('tsx/esm/api')
const { build } = fromWorkspace('esbuild')
const pin = readFileSync('proto.sha', 'utf8').trim()
if (execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim() !== pin)
  throw Error('Run pnpm run setup with the pinned checkout')
const tsconfig = join(root, 'tsconfig.json')
const loader = register({ namespace: 'tb371fc', tsconfig })
const load = (name) => loader.import(join(root, 'packages/compiler/src', name + '.ts'), import.meta.url)
const { createProtoProgram, analyzeProtoProgram } = await load('frontend')
const { produceComponentIR } = await load('producer')
const { emitWebComponents } = await load('targets/web-components')
const entries = Object.entries({
  LiquidGlassSurfaceRoot: 'surface/root',
  LiquidGlassButton: 'button/button',
}).map(([componentName, part]) => ({
  componentName,
  fileName: join(root, 'packages/prototypes/liquid-glass/src', part + '.proto.ts'),
}))
const rootNames = entries.map((e) => e.fileName)
const program = createProtoProgram({ rootNames, currentDirectory: root })
const { sourceClosure, diagnostics } = analyzeProtoProgram(program)
const failures = diagnostics.filter(
  (d) =>
    d.category === 'source-invalid' ||
    d.ruleId === 'proto/source-closure' ||
    !d.location?.file ||
    rootNames.includes(resolve(root, d.location.file)),
)
if (!sourceClosure.complete || failures.length) throw Error(JSON.stringify(failures))
mkdirSync('.generated', { recursive: true })
for (const { fileName, componentName } of entries) {
  const ir = produceComponentIR(program, { fileName, exportName: 'default', publicName: componentName })
  if (ir.status !== 'produced' || ir.diagnostics.length) throw Error(JSON.stringify(ir.diagnostics))
  writeFileSync('.generated/' + componentName + '.ts', emitWebComponents(ir.component, { componentName }))
  console.log('Compiled', componentName, pin)
}
await loader.unregister()
await build({
  entryPoints: ['client.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  tsconfig,
  alias: { '@proto.ui/compiler': join(root, 'packages/compiler/src') },
  outfile: 'dist/site.js',
  logLevel: 'info',
})
