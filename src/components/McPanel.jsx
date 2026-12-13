import { MC_NAME } from '../data/candidates.js'
import CameraFeed from './CameraFeed.jsx'

export default function McPanel({ stream }) {
  return (
    <div className="frame mc-panel">
      <span className="panel-title">MC</span>
      <div className="mc-avatar">
        <CameraFeed stream={stream} label={MC_NAME} />
      </div>
      <strong className="mc-name">{MC_NAME}</strong>
    </div>
  )
}
