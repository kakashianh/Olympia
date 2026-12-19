const ANSWER_ROWS = [
  { id: 1, name: 'Hồng Giang', answer: '', score: '0.00' },
  { id: 2, name: 'Văn Hòa', answer: '*+*', score: '2.81' },
  { id: 3, name: 'Việt Lâm', answer: 'X+-', score: '16.91' },
  { id: 4, name: 'Đại Vỹ', answer: 'NHÂN CỘNG NHÂN', score: '17.38' },
]

export default function AnswerFrame({ visible, candidates, answers, loading = false }) {
  const rows = Array.isArray(candidates)
    ? candidates.map((candidate) => {
        const submitted = answers?.find((item) => item.candidate_id === candidate.id)
        return {
          id: candidate.id,
          name: candidate.name,
          answer: submitted?.answer_text || (loading ? 'Đang tải...' : 'Chưa trả lời'),
          score: Number(candidate.score || 0).toFixed(2),
        }
      })
    : ANSWER_ROWS

  return (
    <div className={`frame answer${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <div className="answer-rows">
        {rows.map((row) => (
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
