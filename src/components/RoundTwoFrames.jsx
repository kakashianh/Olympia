import React, { useRef } from 'react'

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



export default function RoundTwoFrames({ candidates, question, backgroundImage, isMc = false, onSelectQuestion, round = 2, roundTitle = 'Vượt chướng ngại vật', countdownToken = 0, onStartCountdown, revealedCells = [], clueStates = {}, onRevealCell, onClueAction }) {
  const handleClueCircleClick = (rowId, cellIndex, cellCount) => {
    if (!isMc) return
    if (cellIndex === 0) onClueAction?.(rowId, 'reveal_clue')
    else if (cellIndex === cellCount - 1) onClueAction?.(rowId, 'brown_clue')
  }
  const revealCell = (number) => {
    if (!isMc) return
    onRevealCell?.(number)
  }
  const countdownAudioRef = useRef(null)
  const audioContextRef = useRef(null)
  const fallbackStartedRef = useRef(false)

  const playFallbackCountdown = async () => {
    if (fallbackStartedRef.current) return
    fallbackStartedRef.current = true

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) throw new Error('Trình duyệt không hỗ trợ Web Audio API')

      const context = audioContextRef.current || new AudioContextClass()
      audioContextRef.current = context
      if (context.state === 'suspended') await context.resume()

      const startAt = context.currentTime + 0.08
      for (let second = 0; second < 30; second += 1) {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        const tickAt = startAt + second
        const isFinalTick = second === 29

        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(isFinalTick ? 1320 : 880, tickAt)
        gain.gain.setValueAtTime(0.0001, tickAt)
        gain.gain.exponentialRampToValueAtTime(0.16, tickAt + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, tickAt + (isFinalTick ? 0.42 : 0.09))
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start(tickAt)
        oscillator.stop(tickAt + (isFinalTick ? 0.45 : 0.1))
      }
      console.warn('[Olympia] Không tải được MP3 gốc; đã phát âm báo đếm ngược thay thế.')
    } catch (error) {
      console.error('[Olympia] Không thể phát cả âm thanh dự phòng:', error)
    }
  }

  const startRoundThreeCountdown = () => {
    if (!isMc) return
    fallbackStartedRef.current = false

    const audio = countdownAudioRef.current
    if (audio) {
      audio.pause()
      try { audio.currentTime = 0 } catch {}
      const playPromise = audio.play()
      if (playPromise?.catch) playPromise.catch(playFallbackCountdown)
    } else {
      playFallbackCountdown()
    }
    onStartCountdown?.()
  }

  if (round === 3) {
    return (
      <>
        <audio
          ref={countdownAudioRef}
          preload="auto"
          src="https://static.wikia.nocookie.net/duong-len-dinh-olympia/images/c/c8/TT_30s_left_O22.mp3/revision/latest?cb=20230724145410&path-prefix=vi"
          onError={playFallbackCountdown}
        />
        <div className="round-three-score-bar">
          <section className="frame round-three-question">
          <h2>{roundTitle.toUpperCase()}</h2>
          <p>{question}</p>
          <button
            type="button"
            className={`round-three-timer${countdownToken ? ' is-running' : ''}`}
            onClick={startRoundThreeCountdown}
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
                      className={['obstacle-circle', row.color, clueState.brown ? 'is-brown' : '', clueState.revealed ? 'has-letter' : ''].filter(Boolean).join(' ')}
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
                      {clueState.revealed ? letters[index] : ''}
                    </span>
                  )
                })}
                <button
                  type="button"
                  className="obstacle-row-number"
                  onClick={() => onSelectQuestion?.(row.id - 1)}
                  disabled={!isMc}
                  aria-label={`Hiển thị câu hỏi gợi ý số ${row.id}`}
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
        <p>{question}</p>
        <button
          type="button"
          className={`round-two-clue-timer${countdownToken ? " is-running" : ""}`}
          onClick={onStartCountdown}
          disabled={!isMc}
          aria-label="Bắt đầu lại đồng hồ đếm ngược 30 giây"
          title="Nhấn để đếm lại từ đầu"
        >
          <span key={countdownToken} />
        </button>
      </section>
    </div>
  )
}
