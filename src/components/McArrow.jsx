// Decoration for MC only. It has no function yet.
export default function McArrow() {
  return (
    <div className="mc-arrow" aria-hidden="true">
      <span className="mc-arrow-text">MC</span>
      <svg viewBox="0 0 64 64" width="64" height="64">
        <path d="M46 12 L22 34 L46 56" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M56 12 L32 34 L56 56" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      </svg>
    </div>
  )
}
