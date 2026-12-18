import CameraFeed from './CameraFeed.jsx'

export default function MainStage({ candidate, isWinner = false, stream, className = '', videoUrl = '' }) {
  return (
    <div className={`frame main-stage ${className}`.trim()}>
      {videoUrl ? (
        <video
          src={videoUrl}
          title="Video giới thiệu chương trình Olympia"
          autoPlay
          controls={false}
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          playsInline
          preload="auto"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000', zIndex: 5 }}
        />
      ) : (
        <>
          <div className="stage-glow" aria-hidden="true" />
          <div className="stage-avatar">
            <CameraFeed stream={stream} label={candidate?.id ? candidate.name : 'MC'} showCrown={isWinner} />
          </div>
          <div className="stage-caption">
            {candidate?.id ? (
              <>
                <span className="stage-label">{isWinner ? 'NHÀ VÔ ĐỊCH' : 'Thí sinh đang trả lời'}</span>
                <strong className="stage-name">{candidate.name}</strong>
              </>
            ) : (
              <>
                <span className="stage-label">MC</span>
                <strong className="stage-name">{candidate?.name || 'MC'}</strong>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
