import type { FaceResult, Point } from '@vladmandic/human'

export type FaceBox = {
  x: number
  y: number
  width: number
  height: number
}

export type FaceReadout = {
  id: number
  age: number | null
  emotion: string | null
  emotionScore: number | null
  box: FaceBox
}

const FACE_PAD = 0.06

function boundsFromPoints(points: Point[]): [number, number, number, number] | null {
  if (!points.length) {
    return null
  }

  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  for (const point of points) {
    const x = point[0]
    const y = point[1]
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
  }

  const width = maxX - minX
  const height = maxY - minY
  if (width < 1 || height < 1) {
    return null
  }

  return [minX, minY, width, height]
}

export function faceBounds(face: FaceResult): [number, number, number, number] {
  return (
    boundsFromPoints(face.annotations?.silhouette ?? []) ??
    boundsFromPoints(face.mesh ?? []) ??
    face.box
  )
}

export function toFaceBox(
  box: [number, number, number, number],
  canvasWidth: number,
  mirrored: boolean,
): FaceBox {
  const [x, y, width, height] = box
  const padX = width * FACE_PAD
  const padY = height * FACE_PAD
  let left = x - padX
  const top = y - padY
  const boxedWidth = Math.max(width + padX * 2, 1)
  const boxedHeight = Math.max(height + padY * 2, 1)

  if (mirrored) {
    left = canvasWidth - left - boxedWidth
  }

  return { x: left, y: top, width: boxedWidth, height: boxedHeight }
}

export function topEmotion(
  emotions: FaceResult['emotion'],
): { emotion: string; score: number } | null {
  if (!emotions?.length) {
    return null
  }

  return emotions.reduce((best, current) =>
    current.score > best.score ? current : best,
  )
}

export function toReadouts(
  faces: FaceResult[],
  canvasWidth: number,
  mirrored: boolean,
): FaceReadout[] {
  return faces.map((face) => {
    const emotion = topEmotion(face.emotion)

    return {
      id: face.id,
      age: typeof face.age === 'number' ? Math.round(face.age) : null,
      emotion: emotion?.emotion ?? null,
      emotionScore: emotion ? Math.round(emotion.score * 100) : null,
      box: toFaceBox(faceBounds(face), canvasWidth, mirrored),
    }
  })
}

export function formatEmotion(emotion: string | null): string {
  if (!emotion) {
    return '—'
  }

  return emotion.charAt(0).toUpperCase() + emotion.slice(1)
}
