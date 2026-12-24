import './QuestionSectionBanner.css'

/**
 * Banner tiêu đề chuyên mục theo phong cách đồ họa Olympia.
 * Icon sử dụng ảnh public/vong.png có sẵn trong source.
 */
export default function QuestionSectionBanner({ title = 'Tập hợp số hữu tỉ', className = '' }) {
  return (
    <div className={`question-section-banner ${className}`.trim()}>
      <div className="question-section-banner__backdrop" aria-hidden="true" />
      <div className="question-section-banner__ribbon" aria-hidden="true" />
      <div className="question-section-banner__emblem">
        <img src="/vong.png" alt="" />
      </div>
      <div className="question-section-banner__title">{title}</div>
    </div>
  )
}
