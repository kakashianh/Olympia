const ANSWER_ROWS = [
  { id: 1, name: 'Hồng Giang', answer: '', time: 8 },
  { id: 2, name: 'Văn Hòa', answer: '*+*', time: 14 },
  { id: 3, name: 'Việt Lâm', answer: 'X+-', time: 22 },
  { id: 4, name: 'Đại Vỹ', answer: 'NHÂN CỘNG NHÂN', time: 27 },
]

// Mock riêng cho từng câu hỏi vòng 3. Thời gian tính bằng giây.
const ROUND_THREE_MOCK = [
  [
    { id: 1, answer: 'Cực quang', time: 8.42 },
    { id: 2, answer: 'Ánh sáng phương Bắc', time: 12.36 },
    { id: 3, answer: 'Bắc cực quang', time: 10.18 },
    { id: 4, answer: 'Nam cực quang', time: 15.27 },
  ],
  [
    { id: 1, answer: 'Trái Đất', time: 6.85 },
    { id: 2, answer: 'Sao Hỏa', time: 9.74 },
    { id: 3, answer: 'Trái Đất xanh', time: 11.22 },
    { id: 4, answer: 'Mặt Trăng', time: 14.06 },
  ],
  [
    { id: 1, answer: 'Thỏ', time: 7.13 },
    { id: 2, answer: 'Sóc', time: 8.96 },
    { id: 3, answer: 'Thỏ trắng', time: 12.41 },
    { id: 4, answer: 'Mèo', time: 16.08 },
  ],
  [
    { id: 1, answer: 'Thỏ', time: 5.92 },
    { id: 2, answer: 'Chó', time: 9.31 },
    { id: 3, answer: 'Thỏ con', time: 10.67 },
    { id: 4, answer: 'Mèo', time: 13.54 },
  ],
]

export default function AnswerFrame({ visible, candidates, answers, loading = false, round, questionIndex = 0 }) {
  let rows

  if (round === 3 && Array.isArray(candidates)) {
    const mock = ROUND_THREE_MOCK[questionIndex] || ROUND_THREE_MOCK[0]
    rows = candidates.map((candidate) => {
      const submitted = answers?.find((item) => item.candidate_id === candidate.id)
      const sample = mock.find((item) => item.id === candidate.id)
      return {
        id: candidate.id,
        name: candidate.name,
        answer: submitted ? submitted.answer_text : (sample?.answer || ''),
        time: sample?.time ?? 99,
      }
    }).sort((a, b) => a.time - b.time)
  } else if (Array.isArray(candidates)) {
    rows = candidates.map((candidate) => {
      const submitted = answers?.find((item) => item.candidate_id === candidate.id)
      return {
        id: candidate.id,
        name: candidate.name,
        answer: submitted ? submitted.answer_text : '',
        time: candidate.answer_time ?? 0,
      }
    })
  } else {
    rows = ANSWER_ROWS
  }

  return (
    {/* Gắn class theo vòng để CSS chỉ ẩn thời gian ở vòng 2. */}
    <div className={`frame answer round-${round}${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
      <div className="answer-rows">
        {rows.map((row) => (
          <div className="answer-row" key={row.id}>
            <strong className="answer-name">{row.name}</strong>
            <strong className="answer-value">{row.answer || ' '}</strong>
            <strong className="answer-time">{round === 3 ? row.time : ''}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}
