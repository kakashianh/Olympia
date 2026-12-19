import { useState } from 'react'

export default function QuestionPanel({ question, questionNumber, isMc, isScoreBarVisible, onToggleScoreBar, isRoundTwo, isAnswerWindowOpen = false, isAnswerVisible, onToggleAnswer, showAnswerToggle, showMusicToggle, isRoundOneMusicOn, onToggleRoundOneMusic, showVideoToggle, isRoundOneVideoOn, onToggleRoundOneVideo, showBellToggle, isBellEnabled, onToggleBell, gameRound = 0, isWelcomeRound = false }) {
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
            aria-label={isScoreBarVisible ? 'Ẩn câu hỏi trên sân khấu' : 'Hiện câu hỏi trên sân khấu'}
            aria-pressed={isScoreBarVisible}
            title={isScoreBarVisible ? 'Ẩn câu hỏi' : 'Hiện câu hỏi'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9.2 9a2.9 2.9 0 1 1 4.9 2.1c-.9.8-2.1 1.4-2.1 2.9" />
              <circle cx="12" cy="18" r=".8" />
            </svg>
          </button>}
          {showBellToggle && (
            <button
              type="button"
              className={`question-bell-toggle${isBellEnabled ? ' is-active' : ''}`}
              onClick={onToggleBell}
              aria-label={isBellEnabled ? 'Khóa chuông thí sinh' : 'Cho phép thí sinh bấm chuông'}
              aria-pressed={isBellEnabled}
              title={isBellEnabled ? 'Khóa chuông thí sinh' : 'Cho phép thí sinh bấm chuông'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </button>
          )}
          {showVideoToggle && (
            <button
              type="button"
              className={`score-visibility-toggle round-one-video-toggle${isRoundOneVideoOn ? ' is-visible' : ''}`}
              onClick={onToggleRoundOneVideo}
              aria-label={isRoundOneVideoOn ? 'Ẩn video' : 'Hiện video'}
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
          <button type="submit" aria-label="Gửi câu trả lời" title="Gửi câu trả lời" disabled={!answerText.trim() || !isAnswerWindowOpen}>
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
