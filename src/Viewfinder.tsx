import type { RefObject } from 'react'
import type { ScanPhase } from './useFaceScan'

type ViewfinderProps = {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  phase: ScanPhase
  modelState: string
}

function statusCopy(phase: ScanPhase, modelState: string): string {
  if (phase === 'booting') {
    return modelState === 'ready' ? 'Models ready' : 'Loading face models'
  }
  if (phase === 'starting') {
    return 'Opening camera'
  }
  if (phase === 'live') {
    return 'Live scan'
  }
  if (phase === 'error') {
    return 'Scan paused'
  }
  return 'Camera closed'
}

export function Viewfinder({ videoRef, canvasRef, phase, modelState }: ViewfinderProps) {
  const live = phase === 'live'

  return (
    <section className="relative overflow-hidden rounded-[2px] border border-line bg-leather">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <p className="font-mono text-[11px] tracking-[0.22em] text-steel uppercase">
          Viewfinder
        </p>
        <p className="font-mono text-[11px] tracking-[0.18em] text-amber uppercase">
          {statusCopy(phase, modelState)}
        </p>
      </div>

      <div className="relative aspect-video bg-void">
        <video
          ref={videoRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-0"
          playsInline
          muted
          aria-hidden="true"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full bg-void object-contain"
          role="img"
          aria-label={
            live
              ? 'Live camera with square boxes around detected faces'
              : 'Camera preview'
          }
        />

        {!live && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <ReticleMark />
            <p className="max-w-sm text-sm text-ivory/80">
              {phase === 'booting'
                ? 'Preparing on-device models. The camera stays off until you start a scan.'
                : 'Start a scan to draw a square around each face and read age, emotion, gender, and look direction.'}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

function ReticleMark() {
  return (
    <svg
      width="72"
      height="72"
      viewBox="0 0 72 72"
      aria-hidden="true"
      className="text-brass"
    >
      <rect x="10" y="10" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M10 24V10H24M48 10H62V24M62 48V62H48M24 62H10V48"
        fill="none"
        stroke="#f0c36a"
        strokeWidth="3"
        strokeLinecap="square"
      />
    </svg>
  )
}
