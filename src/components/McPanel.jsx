import { AVATAR, MC_NAME } from '../data/candidates.js'

export default function McPanel() {
  return (
    <div className="frame mc-panel">
      <span className="panel-title">MC</span>
      <div className="mc-avatar">
        <img src={AVATAR} alt={`Ảnh ${MC_NAME}`} />
      </div>
      <strong className="mc-name">{MC_NAME}</strong>
    </div>
  )
}
