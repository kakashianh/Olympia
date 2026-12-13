import { AVATAR } from '../data/candidates.js'

export default function MainStage({ candidate, isWinner = false }) {
  return (
    <div className="frame main-stage">
      <div className="stage-glow" aria-hidden="true" />
      <div className="stage-avatar">
        <img src={AVATAR} alt={candidate ? `Ảnh thí sinh ${candidate.name}` : 'Ảnh thí sinh'} />
      </div>
      <div className="stage-caption">
        {candidate ? (
          <>
            <span className="stage-label">{isWinner ? "NHÀ VÔ ĐỊCH" : "Thí sinh đang trả lời"}</span>
            <strong className="stage-name">{candidate.name}</strong>
          </>
        ) : (
          <span className="stage-label">Chưa chọn thí sinh. MC bấm vào khung thí sinh để chọn.</span>
        )}
      </div>
    </div>
  )
}
