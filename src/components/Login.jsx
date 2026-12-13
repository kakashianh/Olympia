import { useState } from 'react'

const MC_PASSCODE = '1234'
const PLAYERS = ['Quang Minh', 'Anh Đức', 'Gia Bảo', 'Thái Dương']

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('player')
  const [candidateId, setCandidateId] = useState('1')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (mode === 'player') {
      onLogin({ role: 'player', candidateId: Number(candidateId) })
      return
    }
    if (code.trim() === MC_PASSCODE) {
      onLogin({ role: 'mc', candidateId: null })
      return
    }
    setError('Mã điều khiển không đúng.')
  }

  return (
    <main className="login">
      <div className="login-card">
        <p className="login-kicker">Đường lên đỉnh</p>
        <h1 className="login-title">OLYMPIA</h1>
        <div className="login-roles">
          <button type="button" className={`role-btn ${mode === 'player' ? 'is-active' : ''}`} onClick={() => { setMode('player'); setError('') }}>
            <span className="role-btn-title">Thí sinh</span>
            <span className="role-btn-desc">Xem màn hình thi đấu</span>
          </button>
          <button type="button" className={`role-btn ${mode === 'mc' ? 'is-active' : ''}`} onClick={() => { setMode('mc'); setError('') }}>
            <span className="role-btn-title">MC</span>
            <span className="role-btn-desc">Điều khiển và chấm điểm</span>
          </button>
        </div>
        <form onSubmit={submit} className="login-form">
          {mode === 'player' ? (
            <label className="login-field">
              Chọn vị trí thí sinh
              <select value={candidateId} onChange={(event) => setCandidateId(event.target.value)}>
                {PLAYERS.map((name, index) => <option key={index} value={index + 1}>{index + 1}. {name}</option>)}
              </select>
            </label>
          ) : (
            <label className="login-field">
              Mã điều khiển
              <input type="password" value={code} autoFocus placeholder="Nhập mã của MC" onChange={(event) => { setCode(event.target.value); setError('') }} />
            </label>
          )}
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="login-submit">Vào sân khấu</button>
        </form>
        <p className="login-hint">{mode === 'mc' ? 'Mã MC mặc định: 1234' : 'Mỗi laptop chọn đúng số báo danh của mình.'}</p>
      </div>
    </main>
  )
}
