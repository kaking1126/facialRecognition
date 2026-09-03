import { useCallback, useEffect, useRef, useState } from 'react'
import { toReadouts, type FaceReadout } from './analysis'
import { cameraErrorMessage, startCamera, stopCamera } from './camera'
import { clearFrame, drawFrame } from './drawOverlay'
import { getHuman, getHumanState } from './humanClient'

export type ScanPhase = 'booting' | 'ready' | 'starting' | 'live' | 'error'

const MIRROR = true
const READOUT_MS = 160

export function useFaceScan() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const detectRafRef = useRef(0)
  const drawRafRef = useRef(0)
  const liveRef = useRef(false)
  const lastReadoutRef = useRef(0)
  const detectingRef = useRef(false)

  const [phase, setPhase] = useState<ScanPhase>('booting')
  const [modelState, setModelState] = useState('loading')
  const [error, setError] = useState<string | null>(null)
  const [faces, setFaces] = useState<FaceReadout[]>([])
  const [fps, setFps] = useState(0)

  useEffect(() => {
    let cancelled = false
    const timer = window.setInterval(() => {
      setModelState(getHumanState())
    }, 200)

    getHuman()
      .then(() => {
        if (!cancelled) {
          setPhase((current) => (current === 'error' ? current : 'ready'))
          setModelState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Face models failed to load. Check your network and refresh.')
          setPhase('error')
        }
      })
      .finally(() => window.clearInterval(timer))

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  const stopLoops = useCallback(() => {
    liveRef.current = false
    detectingRef.current = false
    window.cancelAnimationFrame(detectRafRef.current)
    window.cancelAnimationFrame(drawRafRef.current)
  }, [])

  const stop = useCallback(() => {
    stopLoops()
    const video = videoRef.current
    if (video) {
      stopCamera(video, streamRef.current)
    } else {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
    streamRef.current = null
    const canvas = canvasRef.current
    if (canvas) {
      clearFrame(canvas)
    }
    setFaces([])
    setFps(0)
    setPhase((current) => (current === 'error' ? current : 'ready'))
  }, [stopLoops])

  const start = useCallback(async () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) {
      return
    }

    setError(null)
    setPhase('starting')

    try {
      const human = await getHuman()
      const stream = await startCamera(video)
      streamRef.current = stream

      if (video.videoWidth === 0) {
        await new Promise<void>((resolve) => {
          video.onloadedmetadata = () => resolve()
        })
      }

      canvas.width = video.videoWidth || 1280
      canvas.height = video.videoHeight || 720
      liveRef.current = true
      lastReadoutRef.current = 0
      setPhase('live')

      let lastDetect = human.now()

      const detectLoop = () => {
        if (!liveRef.current) {
          return
        }
        detectRafRef.current = window.requestAnimationFrame(detectLoop)
        if (detectingRef.current || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          return
        }
        detectingRef.current = true
        const started = human.now()
        human
          .detect(video)
          .then(() => {
            const elapsed = human.now() - started
            if (elapsed > 0) {
              setFps(Math.round((1000 / (human.now() - lastDetect)) * 10) / 10)
              lastDetect = human.now()
            }
          })
          .catch(() => {
            if (liveRef.current) {
              setError('Face analysis stopped unexpectedly. Try starting the camera again.')
              setPhase('error')
              stop()
            }
          })
          .finally(() => {
            detectingRef.current = false
          })
      }

      const drawLoop = () => {
        if (!liveRef.current) {
          return
        }
        drawRafRef.current = window.requestAnimationFrame(drawLoop)
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          return
        }

        const interpolated = human.next()
        const nextFaces = toReadouts(
          interpolated.face,
          canvas.width,
          MIRROR,
          interpolated.gesture,
        )
        drawFrame(canvas, video, nextFaces, MIRROR)

        const now = performance.now()
        if (now - lastReadoutRef.current >= READOUT_MS) {
          lastReadoutRef.current = now
          setFaces(nextFaces)
        }
      }

      detectLoop()
      drawLoop()
    } catch (caught) {
      stopCamera(video, streamRef.current)
      streamRef.current = null
      setError(cameraErrorMessage(caught))
      setPhase('error')
    }
  }, [stop])

  useEffect(() => {
    return () => {
      stopLoops()
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [stopLoops])

  return {
    videoRef,
    canvasRef,
    phase,
    modelState,
    error,
    faces,
    fps,
    start,
    stop,
  }
}
