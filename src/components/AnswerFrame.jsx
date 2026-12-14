const ANSWER_ROWS = [
  { id: 1, name: 'Hồng Giang', answer: '', score: '0.00' },
  { id: 2, name: 'Văn Hòa', answer: '*+*', score: '2.81' },
  { id: 3, name: 'Việt Lâm', answer: 'X+-', score: '16.91' },
  { id: 4, name: 'Đại Vỹ', answer: 'NHÂN CỘNG NHÂN', score: '17.38' },
]

export default function AnswerFrame({ visible }) {
  return (
    <div className={`frame answer${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <div className="answer-rows">
        {ANSWER_ROWS.map((row) => (
          <div className="answer-row" key={row.id}>
            <strong className="answer-name">{row.name}</strong>
            <strong className="answer-value">{row.answer || ' '}</strong>
            <strong className="answer-score">{row.score}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}
