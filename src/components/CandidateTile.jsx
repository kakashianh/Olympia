import { AVATAR } from '../data/candidates.js'

export default function CandidateTile({ candidate, index, isActive, isMc, onSelect }) {
  const className = `candidate-tile${isActive ? ' is-active' : ''}${isMc ? ' is-clickable' : ''}`

  const handleClick = () => {
    if (isMc) onSelect(candidate.id)
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={!isMc}
      style={{ '--ring': candidate.ring }}
      title={isMc ? `Chọn ${candidate.name} đang trả lời` : candidate.name}
    >
      <span className="candidate-avatar">
        <img src={AVATAR} alt={`Ảnh thí sinh ${candidate.name}`} />
      </span>
      <span className="candidate-meta">
        <span className="candidate-name">
          {index + 1}. {candidate.name}
        </span>
        <span className="candidate-score">{candidate.score} điểm</span>
      </span>
      {isActive && <span className="candidate-badge">Đang trả lời</span>}
    </button>
  )
}
