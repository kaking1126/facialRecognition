export function cameraErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'The camera could not be started.'
  }

  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    return 'Camera access is blocked. Allow the camera in your browser settings, then try again.'
  }

  if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') {
    return 'No camera was found on this device.'
  }

  if (error.name === 'NotReadableError') {
    return 'The camera is already in use by another app.'
  }

  if (error.name === 'SecurityError') {
    return 'This page needs a secure origin (localhost or HTTPS) to use the camera.'
  }

  return error.message || 'The camera could not be started.'
}

export async function startCamera(video: HTMLVideoElement): Promise<MediaStream> {
  if (!window.isSecureContext) {
    throw new DOMException(
      'This page needs a secure origin (localhost or HTTPS) to use the camera.',
      'SecurityError',
    )
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    throw new DOMException(
      'This browser does not support camera access.',
      'NotSupportedError',
    )
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: 'user',
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
  })

  video.srcObject = stream
  video.muted = true
  video.playsInline = true
  await video.play()

  return stream
}

export function stopCamera(video: HTMLVideoElement, stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
  video.pause()
  video.srcObject = null
}
