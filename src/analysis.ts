import type { FaceResult, GestureResult, Point } from '@vladmandic/human'

export type FaceBox = {
  x: number
  y: number
  width: number
  height: number
}

export type GenderLabel = 'male' | 'female'
export type FacingLabel = 'left' | 'center' | 'right'

export type FaceReadout = {
  id: number
  age: number | null
  emotion: string | null
  emotionScore: number | null
  gender: GenderLabel | null
  facing: FacingLabel | null
  box: FaceBox
}

/** Matches Human.js facing-center ratio (~0.15) when falling back to yaw. */
const FACING_CENTER_YAW = 0.15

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

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function readGender(face: FaceResult): GenderLabel | null {
  if (face.gender === 'male' || face.gender === 'female') {
    return face.gender
  }
  return null
}

function facingFromYaw(yaw: number): FacingLabel {
  if (Math.abs(yaw) <= FACING_CENTER_YAW) {
    return 'center'
  }
  return yaw < 0 ? 'left' : 'right'
}

function mirrorFacing(facing: FacingLabel, mirrored: boolean): FacingLabel {
  if (!mirrored || facing === 'center') {
    return facing
  }
  return facing === 'left' ? 'right' : 'left'
}

function facingFromGestures(
  gestures: GestureResult[],
  faceIndex: number,
): FacingLabel | null {
  for (const gesture of gestures) {
    if (!('face' in gesture) || gesture.face !== faceIndex) {
      continue
    }
    const match = /^facing (left|center|right)$/.exec(gesture.gesture)
    if (match) {
      return match[1] as FacingLabel
    }
  }
  return null
}

function readFacing(
  face: FaceResult,
  faceIndex: number,
  gestures: GestureResult[],
  mirrored: boolean,
): FacingLabel | null {
  const fromGesture = facingFromGestures(gestures, faceIndex)
  const yaw = face.rotation?.angle.yaw
  const hasMesh = (face.mesh?.length ?? 0) > 300
  const facing =
    fromGesture ??
    (hasMesh && typeof yaw === 'number' ? facingFromYaw(yaw) : null)
  return facing ? mirrorFacing(facing, mirrored) : null
}

export function toReadouts(
  faces: FaceResult[],
  canvasWidth: number,
  mirrored: boolean,
  gestures: GestureResult[] = [],
): FaceReadout[] {
  return faces.map((face, index) => {
    const emotion = topEmotion(face.emotion)

    return {
      id: face.id,
      age: typeof face.age === 'number' ? Math.round(face.age) : null,
      emotion: emotion?.emotion ?? null,
      emotionScore: emotion ? Math.round(emotion.score * 100) : null,
      gender: readGender(face),
      facing: readFacing(face, index, gestures, mirrored),
      box: toFaceBox(faceBounds(face), canvasWidth, mirrored),
    }
  })
}

export function formatEmotion(emotion: string | null): string {
  if (!emotion) {
    return '—'
  }

  return capitalize(emotion)
}

export function formatGender(gender: GenderLabel | null): string {
  if (!gender) {
    return '—'
  }

  return capitalize(gender)
}

export function formatFacing(facing: FacingLabel | null): string {
  if (!facing) {
    return '—'
  }

  return capitalize(facing)
}

export function formatLiveReading(face: FaceReadout): string {
  const parts = [`About ${face.age ?? 'unknown'} years old`]
  if (face.gender) {
    parts.push(face.gender)
  }
  if (face.facing) {
    parts.push(`looking ${face.facing}`)
  }
  if (face.emotion) {
    const score = face.emotionScore !== null ? ` (${face.emotionScore}%)` : ''
    parts.push(`looking ${face.emotion.toLowerCase()}${score}`)
  }
  return `${parts.join(', ')}.`
}
