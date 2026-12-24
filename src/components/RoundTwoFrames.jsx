
const CLUE_ROWS = [
  { id: 1, count: 4, color: 'blue' },
  { id: 2, count: 4, color: 'blue' },
  { id: 3, count: 7, color: 'blue' },
  { id: 4, count: 7, color: 'blue' },
]

const CLUE_ANSWERS = {
  1: ['s', 'a', 'o', 'a'],
  2: ['s', 'a', 'o', 'b'],
  3: ['s', 'a', 'o', 'a', 'b', 'c', 'd'],
  4: ['s', 'a', 'o', 'b', 'c', 'd', 'e'],
}



export default function RoundTwoFrames({ candidates, buzzedCandidateIds = [], question, backgroundImage, isMc = false, onNextRoundThreeQuestion, onSelectQuestion, round = 2, roundTitle = 'Vượt chướng ngại vật', countdownToken = 0, onStartCountdown, revealedCells = [], clueStates = {}, onRevealCell, onClueAction, isRoundTwoQuestionVisible = false, activeQuestionIndex = -1 }) {
  const handleClueCircleClick = (rowId, cellIndex, cellCount) => {
    if (!isMc) return
    if (cellIndex === 0) onClueAction?.(rowId, 'reveal_clue')
    else if (cellIndex === cellCount - 1) onClueAction?.(rowId, 'brown_clue')
  }
  const revealCell = (number) => {
    if (!isMc) return
    onRevealCell?.(number)
  }
  const startRoundThreeCountdown = () => {
    if (!isMc) return
    onStartCountdown?.()
  }

  if (round === 3) {
    const questionData = question || {}
    return (
      <>
        <div className="round-three-score-bar">
          <section
            className={`frame round-three-question${isMc ? ' is-clickable' : ''}`}
            onClick={() => isMc && onNextRoundThreeQuestion?.()}
            role={isMc ? 'button' : undefined}
            tabIndex={isMc ? 0 : undefined}
            onKeyDown={isMc ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onNextRoundThreeQuestion?.()
              }
            } : undefined}
            aria-label={isMc ? 'Chuyển sang câu hỏi Tăng tốc tiếp theo' : 'Câu hỏi Tăng tốc'}
          >
            <h2>{roundTitle.toUpperCase()}</h2>
            <p>{questionData.text}</p>
            {questionData.type === 'image' && (
              <img className="round-three-media" src={questionData.mediaUrl} alt="Hình ảnh câu hỏi" />
            )}
            {questionData.type === 'youtube' && (
              <div className="round-three-media-wrap">
                <iframe className="round-three-media" src={countdownToken ? `${questionData.mediaUrl}${questionData.mediaUrl.includes("?") ? "&" : "?"}autoplay=1&mute=1&controls=0&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1` : questionData.mediaUrl} title="Video câu hỏi" allow="autoplay; encrypted-media; picture-in-picture" />
              </div>
            )}
            {questionData.type === 'video' && (
              <video className="round-three-media" src={questionData.mediaUrl} autoPlay={Boolean(countdownToken)} muted playsInline preload="metadata" controlsList="nodownload noplaybackrate noremoteplayback" disablePictureInPicture onClick={(event) => event.stopPropagation()} />
            )}
            <button
              type="button"
              className={`round-three-timer${countdownToken ? ' is-running' : ''}`}
              onClick={(event) => { event.stopPropagation(); startRoundThreeCountdown() }}
              disabled={!isMc}
              aria-label="Bắt đầu hoặc chạy lại đồng hồ đếm ngược 30 giây"
              title="Nhấn để bắt đầu hoặc đếm lại từ đầu"
            >
              <span key={countdownToken} />
            </button>
          </section>
        </div>
        <div className="round-three-bottom-bar" aria-label="Khu vực nội dung bổ sung vòng Tăng tốc" />
      </>
    )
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
                {Array.from({ length: row.count }, (_, index) => {
                  const letters = CLUE_ANSWERS[row.id]
                  const clueState = clueStates[row.id]
                  return (
                    <span
                      className={['obstacle-circle', row.color, isRoundTwoQuestionVisible && activeQuestionIndex === row.id - 1 ? 'is-highlighted' : '', clueState.brown ? 'is-brown' : '', clueState.revealed ? 'has-letter' : ''].filter(Boolean).join(' ')}
                      style={clueState.revealed ? {
                        background: '#c58a49',
                        boxShadow: 'none',
                        textShadow: 'none',
                        filter: 'none',
                        color: '#fff',
                        WebkitTextFillColor: '#fff',
                      } : undefined}
                      key={index}
                      onClick={isMc && (index === 0 || index === row.count - 1) ? () => handleClueCircleClick(row.id, index, row.count) : undefined}
                      role={isMc ? 'button' : undefined}
                      tabIndex={isMc && (index === 0 || index === row.count - 1) ? 0 : undefined}
                      onKeyDown={isMc && (index === 0 || index === row.count - 1) ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          handleClueCircleClick(row.id, index, row.count)
                        }
                      } : undefined}
                      aria-label={index === 0 ? `Hiện đáp án câu ${row.id}` : index === row.count - 1 ? `Chuyển các ô câu ${row.id} sang màu nâu` : `Ô đáp án câu ${row.id}`}
                    >
                      {clueState.revealed ? letters[index].toUpperCase() : ''}
                    </span>
                  )
                })}
                <button
                  type="button"
                  className="obstacle-row-number"
                  onClick={() => onSelectQuestion?.(row.id - 1)}
                  disabled={!isMc}
                  aria-label={`Hiện hoặc ẩn câu hỏi gợi ý số ${row.id}`} title={isRoundTwoQuestionVisible && activeQuestionIndex === row.id - 1 ? 'Ẩn câu hỏi gợi ý' : 'Hiện câu hỏi gợi ý'}
                >
                  <strong>{row.id}</strong>
                </button>
              </div>
            ))}
          </div>
        </div> : <div className="round-placeholder-content"><strong>{roundTitle.toUpperCase()}</strong><span>{round === 3 ? "Các câu hỏi tăng tốc sẽ hiển thị tại đây." : "Phần thi về đích sẽ hiển thị tại đây."}</span></div>}
      </section>

      <section className="frame round-two-panel round-two-clue">
        <h2>{round === 2 ? "CÂU HỎI GỢI Ý" : "NỘI DUNG VÒNG THI"}</h2>
        {isRoundTwoQuestionVisible && <p>{question?.text ?? question}</p>}
        {round === 2 && buzzedCandidateIds.length > 0 && (
          <div className="round-two-buzz-list" aria-label="Thứ tự thí sinh bấm chuông">
            {buzzedCandidateIds.map((id) => {
              const candidate = candidates.find((item) => item.id === id)
              return candidate ? (
                <button type="button" className="score-cell round-two-buzz-cell" key={id} disabled>
                  <span className="score-cell-name">{candidate.name}</span>
                </button>
              ) : null
            })}
          </div>
        )}
        <button
          type="button"
          className={`round-two-clue-timer${countdownToken ? " is-running" : ""}`}
          onClick={onStartCountdown}
          disabled={!isMc}
          aria-label="Bắt đầu lại đồng hồ đếm ngược 15 giây"
          title="Nhấn để đếm lại từ đầu (15 giây)"
        >
          <span key={countdownToken} />
        </button>
      </section>
    </div>
  )
}
