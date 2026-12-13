const CLUE_ROWS = [
  { id: 1, count: 4, color: 'blue' },
  { id: 2, count: 4, color: 'cyan' },
  { id: 3, count: 7, color: 'blue' },
  { id: 4, count: 7, color: 'blue' },
]

export default function RoundTwoFrames({ candidates, question }) {
  return (
    <div className="round-two-score-bar">
      <section className="frame round-two-panel round-two-candidates">
        {candidates.map((candidate, index) => (
          <div className="round-two-candidate" key={candidate.id}>
            <strong>{index + 1}</strong>
            <span>{candidate.name}</span>
            <b>{candidate.score}</b>
          </div>
        ))}
      </section>

      <section className="frame round-two-panel round-two-obstacle">
        <h2>CHƯỚNG NGẠI VẬT CÓ 8 CHỮ CÁI</h2>
        <div className="obstacle-content">
          <div className="obstacle-circles">
            {CLUE_ROWS.map((row) => (
              <div className="obstacle-row" key={row.id}>
                {Array.from({ length: row.count }, (_, index) => (
                  <span className={`obstacle-circle ${row.color}`} key={index} />
                ))}
              </div>
            ))}
          </div>
          <div className="obstacle-numbers">
            {CLUE_ROWS.map((row) => <b key={row.id}>{row.id}</b>)}
          </div>
        </div>
      </section>

      <section className="frame round-two-panel round-two-clue">
        <h2>CÂU HỎI GỢI Ý</h2>
        <p>{question}</p>
      </section>
    </div>
  )
}
