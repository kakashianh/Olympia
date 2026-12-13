import { useEffect, useRef } from 'react'

export default function CameraFeed({ stream, label = 'Camera', className = '' }) {
  const videoRef = useRef(null)
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.srcObject = stream || null
    if (stream) video.play().catch(() => {})
    return () => {
      if (video.srcObject === stream) video.srcObject = null
    }
  }, [stream])
  return (
    <div className={`camera-feed ${className}`} aria-label={label}>
      {stream ? <video ref={videoRef} autoPlay muted playsInline /> : <span className="camera-feed-placeholder">{label}</span>}
    </div>
  )
}
