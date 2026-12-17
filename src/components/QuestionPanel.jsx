import { useState } from 'react'

export default function QuestionPanel({ question, questionNumber, isMc, isScoreBarVisible, onToggleScoreBar, isRoundTwo, isAnswerVisible, onToggleAnswer, showAnswerToggle, showMusicToggle, isRoundOneMusicOn, onToggleRoundOneMusic, showVideoToggle, isRoundOneVideoOn, onToggleRoundOneVideo, isWelcomeRound = false }) {
  const [answerText, setAnswerText] = useState('')
  const [answerNotice, setAnswerNotice] = useState('')

  const handleAnswerSubmit = (event) => {
    event.preventDefault()
    if (!answerText.trim()) return
    setAnswerNotice('Bản nháp đã sẵn sàng — chức năng gửi sẽ được kết nối API sau.')
  }

  return (
    <div className="frame question-panel">
      <div className="question-panel-head">
        {!isWelcomeRound && <span className="panel-title">
          Bảng điều khiển câu hỏi{questionNumber ? ` — Câu ${questionNumber}` : ''}
        </span>}
        <div className="question-panel-actions">
          {!isWelcomeRound && <button
            type="button"
            className={`score-visibility-toggle${isScoreBarVisible ? ' is-visible' : ''}`}
            onClick={onToggleScoreBar}
            aria-label={isScoreBarVisible ? 'Ẩn thanh điểm trên sân khấu' : 'Hiện thanh điểm trên sân khấu'}
            aria-pressed={isScoreBarVisible}
            title={isScoreBarVisible ? 'Ẩn thanh điểm' : 'Hiện thanh điểm'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>}
          {showVideoToggle && (
            <button
              type="button"
              className={`score-visibility-toggle round-one-video-toggle${isRoundOneVideoOn ? ' is-visible' : ''}`}
              onClick={onToggleRoundOneVideo}
              aria-label={isRoundOneVideoOn ? 'Ẩn video vòng Khởi động' : 'Hiện video vòng Khởi động'}
              aria-pressed={isRoundOneVideoOn}
              title={isRoundOneVideoOn ? 'Ẩn video' : 'Hiện video'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="6" width="13" height="12" rx="2" />
                <path d="m16 10 5-3v10l-5-3" />
              </svg>
            </button>
          )}
          {showMusicToggle && (
            <button
              type="button"
              className={`score-visibility-toggle round-one-music-toggle${isRoundOneMusicOn ? ' is-visible' : ''}`}
              onClick={onToggleRoundOneMusic}
              aria-label={isRoundOneMusicOn ? 'Tắt nhạc khởi động' : 'Bật nhạc khởi động'}
              aria-pressed={isRoundOneMusicOn}
              title={isRoundOneMusicOn ? 'Tắt nhạc khởi động' : 'Bật nhạc khởi động'}
            >
              <span aria-hidden="true">♫</span>
            </button>
          )}
        </div>
      </div>
      {!isWelcomeRound && <p className="question-panel-text">{question}</p>}
      {!isMc && isRoundTwo && (
        <form className="candidate-answer-composer" onSubmit={handleAnswerSubmit}>
          <input
            type="text"
            value={answerText}
            onChange={(event) => {
              setAnswerText(event.target.value)
              setAnswerNotice('')
            }}
            placeholder="Nhập câu trả lời..."
            aria-label="Nhập câu trả lời"
          />
          <button type="submit" aria-label="Gửi câu trả lời" title="Gửi câu trả lời" disabled={!answerText.trim()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22 2 11 13" />
              <path d="m22 2-7 20-4-9-9-4Z" />
            </svg>
          </button>
          {answerNotice && <span className="candidate-answer-notice">{answerNotice}</span>}
        </form>
      )}
      {isMc && showAnswerToggle && (
        <button type="button" className="control-answer-toggle" onClick={onToggleAnswer}>
          {isAnswerVisible ? 'Ẩn câu trả lời' : 'Hiển thị câu trả lời'}
        </button>
      )}
    </div>
  )
}
