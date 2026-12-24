export default function ControlPanel({ candidates, answeringId, onSelect, onAddScore, onReset }) {
  return (
    <div className="frame control-panel">
      <div className="control-head">
        <span className="panel-title">Bảng điều khiển</span>
        <span className="panel-tag panel-tag-mc">Chỉ MC</span>
      </div>

      <p className="control-label">Chọn thí sinh đang trả lời</p>
      <div className="control-list">
        {candidates.map((candidate, index) => (
          <button
            key={candidate.id}
            type="button"
            className={`control-btn${candidate.id === answeringId ? ' is-active' : ''}`}
            onClick={() => { onSelect(candidate.id); onAddScore?.(candidate.id, 10) }}
          >
            <span>{index + 1}. {candidate.name}</span>
            <span className="control-btn-score">{candidate.score}</span>
          </button>
        ))}
      </div>

      <p className="control-note">Bấm vào ô điểm trong khung xanh để cộng 10 điểm.</p>

      <button type="button" className="control-reset" onClick={onReset}>
        Đặt lại điểm
      </button>
    </div>
  )
}
