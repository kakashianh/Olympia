import { AVATAR } from '../data/candidates.js'

// Frame 8: the blue bar with 4 scores + the question + the answering candidate.
export default function ScoreQuestionBar({ candidates, question, timer, answering, isMc, onScoreClick }) {
  return (
    <div className="frame score-bar">
      <span className="score-wing score-wing-left" aria-hidden="true" />
      <span className="score-wing score-wing-right" aria-hidden="true" />
      <div className="score-row">
        {candidates.map((candidate, index) => (
          <button
            key={candidate.id}
            type="button"
            className={`score-cell${candidate.id === answering?.id ? ' is-active' : ''}`}
            onClick={() => onScoreClick(candidate.id)}
            disabled={!isMc}
            title={isMc ? `Cộng 5 điểm cho ${candidate.name}` : 'Chỉ MC được cộng điểm'}
          >
            <span className="score-cell-name">
              {index + 1}.{candidate.name}
            </span>
            <span className="score-cell-value">{candidate.score}</span>
          </button>
        ))}
      </div>

      <p className="score-question">{question}</p>

      <div className="score-answer">
        {answering ? (
          <div className="answer-card">
            <img src={AVATAR} alt={`Ảnh thí sinh ${answering.name}`} />
            <span className="answer-name">{answering.name}</span>
            <span className="answer-state">đang trả lời</span>
          </div>
        ) : (
          <p className="answer-empty">Chưa có thí sinh trả lời.</p>
        )}
      </div>

      <span className="score-timer">{timer}</span>
    </div>
  )
}
