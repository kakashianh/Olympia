import { useState } from 'react'

export default function QuestionPanel({ question, isMc, isScoreBarVisible, onToggleScoreBar, isRoundTwo, isAnswerVisible, onToggleAnswer, showAnswerToggle, showMusicToggle, isRoundOneMusicOn, onToggleRoundOneMusic }) {
  const [bellActive, setBellActive] = useState(false)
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
        <span className="panel-title">Bảng điều khiển câu hỏi</span>
        <div className="question-panel-actions">
          <button
            type="button"
            className={`question-bell-toggle${bellActive ? ' is-active' : ''}`}
            onClick={() => setBellActive((active) => !active)}
            aria-label={bellActive ? 'Tắt chuông thông báo' : 'Bật chuông thông báo'}
            aria-pressed={bellActive}
            title={bellActive ? 'Tắt chuông thông báo' : 'Bật chuông thông báo'}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
          </button>
          <button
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
          </button>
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
      <p className="question-panel-text">{question}</p>
      {!isMc && (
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
