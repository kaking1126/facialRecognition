import { Readout } from './Readout'
import { useFaceScan } from './useFaceScan'
import { Viewfinder } from './Viewfinder'

export default function App() {
  const { videoRef, canvasRef, phase, modelState, error, faces, fps, start, stop } =
    useFaceScan()

  const busy = phase === 'booting' || phase === 'starting'
  const live = phase === 'live'

  return (
    <div className="min-h-svh bg-void">
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 12% 8%, rgba(212,160,23,0.08), transparent 28%), radial-gradient(circle at 88% 92%, rgba(196,82,42,0.08), transparent 32%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-6 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-[0.28em] text-brass uppercase">
              On-device scan
            </p>
            <h1 className="mt-2 font-display text-5xl leading-none tracking-tight text-ivory sm:text-6xl">
              Rangefinder
            </h1>
            <p className="mt-3 max-w-xl text-base text-steel">
              Real-time face reading from your camera: a square box around each face, plus
              estimated age, emotion, gender, and look direction.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void start()}
              disabled={busy || live}
              className="min-h-11 cursor-pointer border border-brass bg-brass px-5 py-2.5 font-medium text-void transition-colors duration-200 hover:bg-amber disabled:cursor-not-allowed disabled:border-line disabled:bg-leather disabled:text-steel"
            >
              {phase === 'booting'
                ? 'Loading models'
                : phase === 'starting'
                  ? 'Opening camera'
                  : 'Start scan'}
            </button>
            <button
              type="button"
              onClick={stop}
              disabled={!live}
              className="min-h-11 cursor-pointer border border-line bg-transparent px-5 py-2.5 font-medium text-ivory transition-colors duration-200 hover:border-amber hover:text-amber disabled:cursor-not-allowed disabled:text-steel"
            >
              Stop scan
            </button>
          </div>
        </header>

        {error && (
          <p
            role="alert"
            className="mt-4 border border-signal/50 bg-signal/10 px-4 py-3 text-sm text-ivory"
          >
            {error}
          </p>
        )}

        <main className="mt-6 grid flex-1 items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,0.9fr)]">
          <Viewfinder
            videoRef={videoRef}
            canvasRef={canvasRef}
            phase={phase}
            modelState={modelState}
          />
          <Readout faces={faces} phase={phase} fps={fps} />
        </main>
      </div>
    </div>
  )
}
