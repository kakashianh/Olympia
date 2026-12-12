export default function QuestionPanel({ question }) {
  return (
    <div className="frame question-panel">
      <div className="question-panel-head">
        <span className="panel-title">Câu hỏi</span>
        <span className="panel-tag">Chung</span>
      </div>
      <p className="question-panel-text">{question}</p>
    </div>
  )
}
