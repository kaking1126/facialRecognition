import { formatEmotion, type FaceReadout } from './analysis'

const BRASS = '#d4a017'
const AMBER = '#f0c36a'
const IVORY = '#f3e6d0'
const PANEL = '#1c1714'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function drawFaceReticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const edge = Math.min(width, height)
  ctx.strokeStyle = BRASS
  ctx.lineWidth = Math.max(2, edge * 0.012)
  ctx.strokeRect(x, y, width, height)

  const tick = Math.max(10, edge * 0.16)
  ctx.strokeStyle = AMBER
  ctx.lineWidth = Math.max(3, edge * 0.02)
  ctx.beginPath()
  ctx.moveTo(x, y + tick)
  ctx.lineTo(x, y)
  ctx.lineTo(x + tick, y)
  ctx.moveTo(x + width - tick, y)
  ctx.lineTo(x + width, y)
  ctx.lineTo(x + width, y + tick)
  ctx.moveTo(x + width, y + height - tick)
  ctx.lineTo(x + width, y + height)
  ctx.lineTo(x + width - tick, y + height)
  ctx.moveTo(x + tick, y + height)
  ctx.lineTo(x, y + height)
  ctx.lineTo(x, y + height - tick)
  ctx.stroke()
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  face: FaceReadout,
  canvasHeight: number,
) {
  const age = face.age === null ? 'age —' : `age ${face.age}`
  const emotion = ` · ${formatEmotion(face.emotion).toLowerCase()}`
  const label = `${age}${emotion}`
  const fontSize = Math.max(13, Math.min(18, face.box.height * 0.08))
  ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`
  const paddingX = 10
  const paddingY = 7
  const textWidth = ctx.measureText(label).width
  const plateWidth = Math.min(face.box.width, textWidth + paddingX * 2)
  const plateHeight = fontSize + paddingY * 2
  const gap = 8
  let plateY = face.box.y - plateHeight - gap
  if (plateY < 8) {
    plateY = Math.min(face.box.y + face.box.height + gap, canvasHeight - plateHeight - 8)
  }
  const plateX = face.box.x

  ctx.fillStyle = PANEL
  roundRect(ctx, plateX, plateY, plateWidth, plateHeight, 2)
  ctx.fill()
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.fillStyle = IVORY
  ctx.textBaseline = 'middle'
  ctx.fillText(label, plateX + paddingX, plateY + plateHeight / 2, plateWidth - paddingX * 2)
}

export function drawFrame(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  faces: FaceReadout[],
  mirrored: boolean,
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }

  const width = canvas.width
  const height = canvas.height
  ctx.clearRect(0, 0, width, height)

  if (mirrored) {
    ctx.save()
    ctx.translate(width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, width, height)
    ctx.restore()
  } else {
    ctx.drawImage(video, 0, 0, width, height)
  }

  for (const face of faces) {
    drawFaceReticle(ctx, face.box.x, face.box.y, face.box.width, face.box.height)
    drawPlate(ctx, face, height)
  }
}

export function clearFrame(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}
