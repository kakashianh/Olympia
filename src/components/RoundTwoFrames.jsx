const CLUE_ROWS = [
  { id: 1, count: 4, color: 'blue' },
  { id: 2, count: 4, color: 'cyan' },
  { id: 3, count: 7, color: 'blue' },
  { id: 4, count: 7, color: 'blue' },
]

import { useState } from 'react'

export default function RoundTwoFrames({ candidates, question, backgroundImage, isMc = false, onSelectQuestion, round = 2, roundTitle = 'Vượt chướng ngại vật' }) {
  const [revealedCells, setRevealedCells] = useState([])
  const revealCell = (number) => {
    if (!isMc) return
    setRevealedCells((revealed) => revealed.includes(number) ? revealed : [...revealed, number])
  }

  return (
    <div className="round-two-score-bar">
      <section
        className="frame round-two-panel round-two-candidates"
        style={backgroundImage ? { backgroundImage: `url("${backgroundImage}")` } : undefined}
        aria-label="Bảng hình ảnh gồm bốn ô và một ô trung tâm"
      >
        <img className="round-two-candidates-background" src="https://img.magnific.com/free-vector/regal-king-with-crown-illustration_1308-173512.jpg?semt=ais_hybrid&w=740&q=80" alt="Minh họa nhà vua" />
        {[1, 2, 3, 4].map((number) => (
          <button
            type="button"
            className={`round-two-image-cell round-two-image-cell-${number}${revealedCells.includes(number) ? ' is-revealed' : ''}`}
            key={number}
            onClick={() => revealCell(number)}
            disabled={!isMc || revealedCells.includes(number)}
            aria-label={`Mở ô số ${number}`}
          >
            <strong>{number}</strong>
          </button>
        ))}
        <button
          type="button"
          className={`round-two-image-center${revealedCells.includes('center') ? ' is-revealed' : ''}`}
          onClick={() => revealCell('center')}
          disabled={!isMc || revealedCells.includes('center')}
          aria-label="Mở ô chính giữa"
        />
      </section>

      <section className="frame round-two-panel round-two-obstacle">
        <h2>{round === 2 ? 'CHƯỚNG NGẠI VẬT CÓ 8 CHỮ CÁI' : roundTitle.toUpperCase()}</h2>
        {round === 2 ? <div className="obstacle-content">
          <div className="obstacle-circles">
            {CLUE_ROWS.map((row) => (
              <div className="obstacle-row" key={row.id}>
                {Array.from({ length: row.count }, (_, index) => (
                  <span className={`obstacle-circle ${row.color}`} key={index} />
                ))}
                <button
                  type="button"
                  className="obstacle-row-number"
                  onClick={() => onSelectQuestion?.(row.id - 1)}
                  disabled={!isMc}
                  aria-label={`Hiển thị câu hỏi gợi ý số ${row.id}`}
                ><strong>{row.id}</strong></button>
              </div>
            ))}
          </div>
        </div> : <div className="round-placeholder-content"><strong>{roundTitle.toUpperCase()}</strong><span>{round === 3 ? "Các câu hỏi tăng tốc sẽ hiển thị tại đây." : "Phần thi về đích sẽ hiển thị tại đây."}</span></div>}
      </section>

      <section
        className={`frame round-two-panel round-two-clue${isMc ? ' is-clickable' : ''}`}
        onClick={isMc ? onNextQuestion : undefined}
        onKeyDown={isMc ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onNextQuestion?.()
          }
        } : undefined}
        role={isMc ? 'button' : undefined}
        tabIndex={isMc ? 0 : undefined}
        aria-label={isMc ? 'Nhấn để chuyển sang câu hỏi tiếp theo' : undefined}
      >
        <h2>{round === 2 ? "CÂU HỎI GỢI Ý" : "NỘI DUNG VÒNG THI"}</h2>
        <p>{question}</p>
      </section>
    </div>
  )
}      <section className="frame round-two-panel round-two-clue">
        <h2>{round === 2 ? "CÂU HỎI GỢI Ý" : "NỘI DUNG VÒNG THI"}</h2>
        <p>{question}</p>
      </section> [
  { id: 1, count: 4, color: 'blue' },
  { id: 2, count: 4, color: 'cyan' },
  { id: 3, count: 7, color: 'blue' },
  { id: 4, count: 7, color: 'blue' },
]

import { useState } from 'react'

export default function RoundTwoFrames({ candidates, question, backgroundImage, isMc = false, onSelectQuestion, round = 2, roundTitle = 'Vượt chướng ngại vật' }) {
  const [revealedCells, setRevealedCells] = useState([])
  const revealCell = (number) => {
    if (!isMc) return
    setRevealedCells((revealed) => revealed.includes(number) ? revealed : [...revealed, number])
  }

  return (
    <div className="round-two-score-bar">
      <section
        className="frame round-two-panel round-two-candidates"
        style={backgroundImage ? { backgroundImage: `url("${backgroundImage}")` } : undefined}
        aria-label="Bảng hình ảnh gồm bốn ô và một ô trung tâm"
      >
        <img className="round-two-candidates-background" src="https://img.magnific.com/free-vector/regal-king-with-crown-illustration_1308-173512.jpg?semt=ais_hybrid&w=740&q=80" alt="Minh họa nhà vua" />
        {[1, 2, 3, 4].map((number) => (
          <button
            type="button"
            className={`round-two-image-cell round-two-image-cell-${number}${revealedCells.includes(number) ? ' is-revealed' : ''}`}
            key={number}
            onClick={() => revealCell(number)}
            disabled={!isMc || revealedCells.includes(number)}
            aria-label={`Mở ô số ${number}`}
          >
            <strong>{number}</strong>
          </button>
        ))}
        <button
          type="button"
          className={`round-two-image-center${revealedCells.includes('center') ? ' is-revealed' : ''}`}
          onClick={() => revealCell('center')}
          disabled={!isMc || revealedCells.includes('center')}
          aria-label="Mở ô chính giữa"
        />
      </section>

      <section className="frame round-two-panel round-two-obstacle">
        <h2>{round === 2 ? 'CHƯỚNG NGẠI VẬT CÓ 8 CHỮ CÁI' : roundTitle.toUpperCase()}</h2>
        {round === 2 ? <div className="obstacle-content">
          <div className="obstacle-circles">
            {CLUE_ROWS.map((row) => (
              <div className="obstacle-row" key={row.id}>
                {Array.from({ length: row.count }, (_, index) => (
                  <span className={`obstacle-circle ${row.color}`} key={index} />
                ))}
                <button
                  type="button"
                  className="obstacle-row-number"
                  onClick={() => onSelectQuestion?.(row.id - 1)}
                  disabled={!isMc}
                  aria-label={`Hiển thị câu hỏi gợi ý số ${row.id}`}
                ><strong>{row.id}</strong></button>
              </div>
            ))}
          </div>
        </div> : <div className="round-placeholder-content"><strong>{roundTitle.toUpperCase()}</strong><span>{round === 3 ? "Các câu hỏi tăng tốc sẽ hiển thị tại đây." : "Phần thi về đích sẽ hiển thị tại đây."}</span></div>}
      </section>

      <section
        className={`frame round-two-panel round-two-clue${isMc ? ' is-clickable' : ''}`}
        onClick={isMc ? onNextQuestion : undefined}
        onKeyDown={isMc ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onNextQuestion?.()
          }
        } : undefined}
        role={isMc ? 'button' : undefined}
        tabIndex={isMc ? 0 : undefined}
        aria-label={isMc ? 'Nhấn để chuyển sang câu hỏi tiếp theo' : undefined}
      >
        <h2>{round === 2 ? "CÂU HỎI GỢI Ý" : "NỘI DUNG VÒNG THI"}</h2>
        <p>{question}</p>
      </section>
    </div>
  )
}
