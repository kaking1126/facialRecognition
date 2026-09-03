import { mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const modelsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models')
const base = 'https://vladmandic.github.io/human-models/models'
const files = ['blazeface.bin', 'facemesh.bin', 'faceres.bin', 'emotion.bin']

async function exists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

await mkdir(modelsDir, { recursive: true })

for (const name of files) {
  const dest = path.join(modelsDir, name)
  if (await exists(dest)) {
    continue
  }

  const response = await fetch(`${base}/${name}`)
  if (!response.ok) {
    throw new Error(`Failed to download ${name}: ${response.status}`)
  }

  await writeFile(dest, Buffer.from(await response.arrayBuffer()))
}
