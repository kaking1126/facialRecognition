import Human from '@vladmandic/human'
import type { Config } from '@vladmandic/human'

export const MAX_FACES = 6

const config = {
  backend: 'webgl',
  modelBasePath: `${import.meta.env.BASE_URL}models`,
  warmup: 'face',
  debug: false,
  cacheModels: true,
  filter: { enabled: false },
  face: {
    enabled: true,
    detector: {
      rotation: false,
      maxDetected: MAX_FACES,
      minConfidence: 0.5,
      skipFrames: 0,
      skipTime: 0,
      scale: 1,
    },
    mesh: { enabled: true },
    description: { enabled: true, skipFrames: 5, skipTime: 200 },
    emotion: { enabled: true, skipFrames: 5, skipTime: 200 },
    iris: { enabled: false },
    attention: { enabled: false },
    antispoof: { enabled: false },
    liveness: { enabled: false },
    gear: { enabled: false },
  },
  body: { enabled: false },
  hand: { enabled: false },
  object: { enabled: false },
  gesture: { enabled: true },
  segmentation: { enabled: false },
} as Partial<Config>

let instance: Human | null = null
let ready: Promise<Human> | null = null

export function getHumanState(): string {
  return instance?.state ?? 'idle'
}

export function getHuman(): Promise<Human> {
  if (!ready) {
    ready = (async () => {
      instance = new Human(config)
      await instance.load()
      await instance.warmup()
      return instance
    })().catch((error) => {
      ready = null
      instance = null
      throw error
    })
  }

  return ready
}
