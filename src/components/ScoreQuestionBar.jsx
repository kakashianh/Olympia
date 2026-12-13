import { AVATAR } from '../data/candidates.js'
import { useState } from 'react'

// Frame 8: the blue bar with 4 scores + the question + the answering candidate.
export default function ScoreQuestionBar({ candidates, question, timer, answering, isMc, onScoreClick, onNextQuestion, showCountdown = false, showFinishScores = false }) {
  const [countdownKey, setCountdownKey] = useState(0)
  const [countdownRunning, setCountdownRunning] = useState(false)

  return (
    <div className={`frame score-bar${showFinishScores ? ' is-finish-score-bar' : ''}`}>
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

      <p
        className={`score-question${isMc ? ' is-clickable' : ''}`}
        onClick={isMc ? onNextQuestion : undefined}
        onKeyDown={isMc ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onNextQuestion()
          }
        } : undefined}
        role={isMc ? 'button' : undefined}
        tabIndex={isMc ? 0 : undefined}
        title={isMc ? 'MC: nhấn để chuyển sang câu hỏi tiếp theo' : undefined}
      >
        {question}
      </p>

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
      {showFinishScores && (
        <aside className="finish-score-module" aria-label="Điểm thí sinh đang trả lời">
          <div className="finish-score-total">
            <span className="finish-score-chevron" aria-hidden="true">⌃</span>
            <strong>{answering?.score ?? 0}</strong>
          </div>
          <div className="finish-score-bonuses" aria-label="Các mức điểm">
            {[20, 20, 20].map((points, index) => (
              <span className="finish-score-bonus" key={index}>{points}</span>
            ))}
          </div>
        </aside>
      )}
      {showCountdown && (
        <button
          type="button"
          className={`score-bar-countdown${countdownRunning ? ' is-running' : ''}`}
          onClick={() => {
            if (!isMc) return
            setCountdownKey((key) => key + 1)
            setCountdownRunning(true)
          }}
          disabled={!isMc}
          aria-label="Bắt đầu hoặc chạy lại đồng hồ đếm ngược 30 giây"
          title={isMc ? 'Nhấn để bắt đầu hoặc đếm lại từ đầu' : 'Đồng hồ 30 giây'}
        >
          <span key={countdownKey} />
        </button>
      )}
    </div>
  )
}
