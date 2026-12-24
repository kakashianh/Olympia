import './AnswerRevealBanner.css'

/**
 * Hiển thị đáp án chính thức của câu hỏi theo phong cách đồ họa Olympia.
 * Huy hiệu lấy từ public/vong.png.
 */
export default function AnswerRevealBanner({ answer, className = '' }) {
  if (!answer) return null

  return (
    <div className={`answer-reveal-banner ${className}`.trim()} role="status" aria-live="polite">
      <div className="answer-reveal-banner__backdrop" aria-hidden="true" />
      <div className="answer-reveal-banner__ribbon" aria-hidden="true" />
      <div className="answer-reveal-banner__emblem">
        <img src={`${import.meta.env.BASE_URL}images.jfif`} alt="" />
      </div>
      <div className="answer-reveal-banner__text">{answer}</div>
    </div>
  )
}
