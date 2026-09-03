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

function faceTag(index: number): string {
  return String(index + 1).padStart(2, '0')
}

function drawIndexBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  index: number,
) {
  const tag = faceTag(index)
  const fontSize = 11
  ctx.font = `600 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`
  const paddingX = 6
  const width = ctx.measureText(tag).width + paddingX * 2
  const height = 18

  ctx.fillStyle = BRASS
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = PANEL
  ctx.textBaseline = 'middle'
  ctx.fillText(tag, x + paddingX, y + height / 2)
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  face: FaceReadout,
  index: number,
  canvasWidth: number,
  canvasHeight: number,
) {
  const age = face.age === null ? 'age —' : `age ${face.age}`
  const gender = face.gender ? ` · ${face.gender}` : ' · gender —'
  const line1 = `${faceTag(index)} · ${age}${gender}`
  const facing = face.facing ? `look ${face.facing}` : 'look —'
  const line2 = `${facing} · ${formatEmotion(face.emotion).toLowerCase()}`
  const fontSize = Math.max(12, Math.min(15, face.box.height * 0.075))
  ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`
  const paddingX = 10
  const paddingY = 6
  const lineGap = 3
  const textWidth = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width)
  const plateWidth = Math.min(canvasWidth - 16, textWidth + paddingX * 2)
  const plateHeight = fontSize * 2 + paddingY * 2 + lineGap
  const gap = 8
  let plateY = face.box.y - plateHeight - gap
  if (plateY < 8) {
    plateY = Math.min(face.box.y + face.box.height + gap, canvasHeight - plateHeight - 8)
  }
  let plateX = face.box.x
  if (plateX + plateWidth > canvasWidth - 8) {
    plateX = canvasWidth - plateWidth - 8
  }
  if (plateX < 8) {
    plateX = 8
  }

  ctx.fillStyle = PANEL
  roundRect(ctx, plateX, plateY, plateWidth, plateHeight, 2)
  ctx.fill()
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.fillStyle = IVORY
  ctx.textBaseline = 'middle'
  const maxText = plateWidth - paddingX * 2
  ctx.fillText(line1, plateX + paddingX, plateY + paddingY + fontSize / 2, maxText)
  ctx.fillText(line2, plateX + paddingX, plateY + paddingY + fontSize + lineGap + fontSize / 2, maxText)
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

  faces.forEach((face, index) => {
    drawFaceReticle(ctx, face.box.x, face.box.y, face.box.width, face.box.height)
    drawIndexBadge(ctx, face.box.x, face.box.y, index)
    drawPlate(ctx, face, index, width, height)
  })
}

export function clearFrame(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height)
}
