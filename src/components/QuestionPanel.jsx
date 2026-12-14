import McArrow from './McArrow.jsx'

export default function QuestionPanel({ question, isMc, isScoreBarVisible, onToggleScoreBar, onNextRound, isRoundTwo, isAnswerVisible, onToggleAnswer, showAnswerToggle, showMusicToggle, isRoundOneMusicOn, onToggleRoundOneMusic }) {
  return (
    <div className="frame question-panel">
      <div className="question-panel-head">
        <span className="panel-title">Bảng điều khiển câu hỏi</span>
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
      <p className="question-panel-text">{question}</p>
      {isMc && !isRoundTwo && (
        <div className="question-panel-footer">
          <McArrow onClick={onNextRound} />
        </div>
      )}
      {isMc && showAnswerToggle && (
        <button type="button" className="control-answer-toggle" onClick={onToggleAnswer}>
          {isAnswerVisible ? 'Ẩn câu trả lời' : 'Hiển thị câu trả lời'}
        </button>
      )}
    </div>
  )
}
