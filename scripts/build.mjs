import { mkdir, copyFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const output = resolve(project, 'dist')
await mkdir(output, { recursive: true })
for (const file of ['index.html', 'game.js']) {
  await copyFile(resolve(project, file), resolve(output, file))
}
console.log(`Built static game into ${output}`)
