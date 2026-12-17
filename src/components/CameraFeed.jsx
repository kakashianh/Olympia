import { useEffect, useRef, useState } from 'react'

const VISION_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm'
const FACE_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'

export default function CameraFeed({ stream, label = 'Camera', className = '', showCrown = false }) {
  const videoRef = useRef(null)
  const feedRef = useRef(null)
  const [crown, setCrown] = useState(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.srcObject = stream || null
    if (stream) video.play().catch(() => {})
    return () => {
      if (video.srcObject === stream) video.srcObject = null
    }
  }, [stream])

  useEffect(() => {
    const video = videoRef.current
    const feed = feedRef.current
    if (!stream || !video || !feed) {
      setCrown(null)
      return undefined
    }

    let cancelled = false
    let timerId
    let detector
    let lastVideoTime = -1
    let lastDetectionAt = 0

    const startDetection = async () => {
      try {
        const { FilesetResolver, FaceDetector } = await import('@mediapipe/tasks-vision')
        const vision = await FilesetResolver.forVisionTasks(VISION_WASM_URL)
        const options = {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.55,
          minSuppressionThreshold: 0.3,
        }

        try {
          detector = await FaceDetector.createFromOptions(vision, options)
        } catch {
          if (cancelled) return
          detector = await FaceDetector.createFromOptions(vision, {
            ...options,
            baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
          })
        }
        if (cancelled) {
          detector.close()
          return
        }

        const detect = () => {
          if (cancelled) return
          const now = performance.now()
          if (
            video.readyState >= 2 &&
            video.videoWidth > 0 &&
            video.currentTime !== lastVideoTime &&
            now - lastDetectionAt >= 80
          ) {
            lastVideoTime = video.currentTime
            lastDetectionAt = now
            try {
              const result = detector.detectForVideo(video, now)
              const face = result.detections
                .filter(item => (item.categories?.[0]?.score ?? 0) >= 0.55)
                .sort((a, b) => (b.categories?.[0]?.score ?? 0) - (a.categories?.[0]?.score ?? 0))[0]

              if (face?.boundingBox) {
                const box = face.boundingBox
                const feedWidth = feed.clientWidth
                const feedHeight = feed.clientHeight
                const scale = Math.max(feedWidth / video.videoWidth, feedHeight / video.videoHeight)
                const renderedWidth = video.videoWidth * scale
                const renderedHeight = video.videoHeight * scale
                const cropX = (renderedWidth - feedWidth) / 2
                const cropY = (renderedHeight - feedHeight) / 2
                const detectedCenterX = (box.originX + box.width / 2) * scale - cropX
                // Video is mirrored for a natural front-camera preview.
                const centerX = feedWidth - detectedCenterX
                const headY = box.originY * scale - cropY - box.width * scale * 0.12
                const iconSize = Math.max(25, Math.min(76, box.width * scale * 0.62)) * 2

                setCrown({
                  left: Math.max(0, Math.min(feedWidth, centerX)),
                  top: Math.max(0, Math.min(feedHeight, headY)),
                  size: iconSize,
                })
              } else {
                setCrown(null)
              }
            } catch {
              // Ignore a transient frame error; the next video frame will be checked.
            }
          }
          timerId = window.setTimeout(detect, 80)
        }

        detect()
      } catch (error) {
        console.warn('Không thể khởi tạo nhận diện khuôn mặt:', error)
      }
    }

    startDetection()

    return () => {
      cancelled = true
      window.clearTimeout(timerId)
      detector?.close()
      setCrown(null)
    }
  }, [stream])

  return (
    <div ref={feedRef} className={`camera-feed ${className}`} aria-label={label}>
      {stream ? (
        <>
          <video ref={videoRef} autoPlay muted playsInline />
          {showCrown && crown && (
            <img
              className="camera-face-crown"
              src={`${import.meta.env.BASE_URL}vong.png`}
              alt=""
              aria-hidden="true"
              draggable="false"
              style={{
                left: `${crown.left}px`,
                top: `${crown.top}px`,
                width: `${crown.size}px`,
                height: 'auto',
              }}
            />
          )}
        </>
      ) : <span className="camera-feed-placeholder">{label}</span>}
    </div>
  )
}
