import { MC_NAME } from '../data/candidates.js'
import CameraFeed from './CameraFeed.jsx'
import McArrow from './McArrow.jsx'

export default function McPanel({ stream, isMc = false, onNextRound, nextRound, disabled = false }) {
  return (
    <div className="frame mc-panel">
      <span className="panel-title">MC</span>
      <div className="mc-avatar">
        <CameraFeed stream={stream} label={MC_NAME} />
        {isMc && <McArrow onClick={onNextRound} nextRound={nextRound} disabled={disabled} />}
      </div>
      <strong className="mc-name">{MC_NAME}</strong>
    </div>
  )
}
