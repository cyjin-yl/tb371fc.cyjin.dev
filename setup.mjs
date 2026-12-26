import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const pin = readFileSync('proto.sha', 'utf8').trim()
if (!/^[a-f0-9]{40}$/.test(pin)) throw Error('Expected a full Proto-UI SHA')
const git = (...args) => execFileSync('git', ['-C', '.proto', ...args], { encoding: 'utf8' }).trim()
if (!existsSync('.proto')) {
  execFileSync('git', ['init', '-q', '.proto'])
  git('fetch', '--depth=1', 'https://github.com/Proto-UI/Proto-UI.git', pin)
  git('checkout', '--detach', 'FETCH_HEAD')
}
if (git('rev-parse', 'HEAD') !== pin) throw Error('Provide a fresh .proto checkout for ' + pin)
execFileSync('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], {
  cwd: '.proto',
  stdio: 'inherit',
})
