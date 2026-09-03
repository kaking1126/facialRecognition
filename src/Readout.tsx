import {
  formatEmotion,
  formatFacing,
  formatGender,
  formatLiveReading,
  type FaceReadout,
} from './analysis'
import { MAX_FACES } from './humanClient'
import type { ScanPhase } from './useFaceScan'

type ReadoutProps = {
  faces: FaceReadout[]
  phase: ScanPhase
  fps: number
}

export function Readout({ faces, phase, fps }: ReadoutProps) {
  const live = phase === 'live'
  const primary = faces[0] ?? null
  const faceWord = faces.length === 1 ? 'face' : 'faces'

  return (
    <aside className="flex flex-col gap-4 rounded-[2px] border border-line bg-panel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-mono text-[11px] tracking-[0.22em] text-steel uppercase">
          Plate
        </h2>
        <p className="font-mono text-[11px] text-steel">
          {live ? `${fps.toFixed(1)} fps · ${faces.length} ${faceWord}` : 'standby'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Meter
          label={faces.length > 1 ? 'Age 01' : 'Age'}
          value={primary?.age !== null && primary?.age !== undefined ? String(primary.age) : '—'}
        />
        <Meter
          label={faces.length > 1 ? 'Emotion 01' : 'Emotion'}
          value={formatEmotion(primary?.emotion ?? null)}
        />
        <Meter
          label={faces.length > 1 ? 'Gender 01' : 'Gender'}
          value={formatGender(primary?.gender ?? null)}
        />
        <Meter
          label={faces.length > 1 ? 'Facing 01' : 'Facing'}
          value={formatFacing(primary?.facing ?? null)}
        />
      </div>

      <div
        className="rounded-[2px] border border-line bg-void px-3 py-3"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="font-mono text-[11px] tracking-[0.18em] text-steel uppercase">Live reading</p>
        <p className="mt-2 text-sm text-ivory">
          {!live && 'Camera is closed. No faces are being scanned.'}
          {live && faces.length === 0 && 'No face in frame. Look toward the lens.'}
          {live && faces.length === 1 && primary && formatLiveReading(primary)}
          {live && faces.length > 1 && primary && (
            <>
              {faces.length} faces in frame (up to {MAX_FACES}). Face 01: {formatLiveReading(primary)}
            </>
          )}
        </p>
      </div>

      {faces.length > 1 && (
        <ol className="flex flex-col gap-2">
          {faces.map((face, index) => (
            <li
              key={`${face.id}-${index}`}
              className="flex items-center justify-between gap-3 border-t border-line pt-2 font-mono text-xs text-amber"
            >
              <span>Face {String(index + 1).padStart(2, '0')}</span>
              <span>
                {face.age ?? '—'} · {formatGender(face.gender)} · {formatFacing(face.facing)} ·{' '}
                {formatEmotion(face.emotion)}
                {face.emotionScore !== null ? ` ${face.emotionScore}%` : ''}
              </span>
            </li>
          ))}
        </ol>
      )}

      <p className="text-xs leading-5 text-steel">
        Estimates only — not identity matching, medical advice, or a verified age check.
        Analysis stays on this device; the camera feed never leaves the browser.
      </p>
    </aside>
  )
}

function Meter({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-void px-3 py-4">
      <p className="font-mono text-[11px] tracking-[0.2em] text-steel uppercase">{label}</p>
      <p className="mt-2 font-display text-3xl tracking-tight text-amber">{value}</p>
    </div>
  )
}
