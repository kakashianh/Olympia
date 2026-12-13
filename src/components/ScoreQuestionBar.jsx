import { useState } from 'react'
import { AVATAR } from '../data/candidates.js'

// Frame 8: the blue bar with 4 scores + the question + the answering candidate.
export default function ScoreQuestionBar({ candidates, question, timer, answering, isMc, onScoreClick, onNextQuestion, roundFour = false }) {
  const [timerKey, setTimerKey] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)

  if (roundFour) {
    return (
      <div className="frame score-bar round-four-score-bar">
        <span className="score-wing score-wing-left" aria-hidden="true" />
        <span className="score-wing score-wing-right" aria-hidden="true" />
        <div className="round-four-score-content">
          <span className="round-four-star" aria-label="Ngôi sao">★</span>
          <div className="round-four-current-score">
            <span className="round-four-score-label">ĐIỂM THÍ SINH</span>
            <strong>{answering ? answering.score : '—'}</strong>
          </div>
          <div className="round-four-point-options" aria-label="Các mức điểm">
            {[20, 20, 20].map((points, index) => (
              <span className="round-four-point" key={index}>{points}</span>
            ))}
          </div>
        </div>
        <button
          type="button"
          className={`round-four-timer${timerRunning ? ' is-running' : ''}`}
          onClick={() => {
            setTimerKey((key) => key + 1)
            setTimerRunning(true)
          }}
          disabled={!isMc}
          aria-label="Bắt đầu hoặc chạy lại đồng hồ 30 giây"
          title={isMc ? 'Nhấn để bắt đầu hoặc đếm lại 30 giây' : 'Đồng hồ 30 giây'}
        >
          <span key={timerKey} />
        </button>
      </div>
    )
  }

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
    </div>
  )
}
