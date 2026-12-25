import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

const PLAYERS = ['Quang Minh', 'Anh Đức', 'Gia Bảo', 'Thái Dương']

export default function Login({ roomCode = 'olympia-live' }) {
  const [mode, setMode] = useState('player')
  const [candidateId, setCandidateId] = useState('1')
  const [email, setEmail] = useState('facebookanhduong@gmail.com')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'mc') {
        // MC identity is verified by Supabase Auth; no shared frontend passcode is used.
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) throw signInError
        return
      }

      let { data: sessionData } = await supabase.auth.getSession()
      if (!sessionData.session?.user?.is_anonymous) {
        const { data, error: authError } = await supabase.auth.signInAnonymously()
        if (authError) throw authError
        sessionData = data
      }

      // The database verifies the anonymous JWT and assigns this account to the selected seat.
      const { error: joinError } = await supabase.rpc('join_olympia_room', {
        p_room_code: roomCode,
        p_candidate_no: Number(candidateId),
      })
      if (joinError) throw joinError
      // Re-resolve the authenticated contestant membership after the join RPC completes.
      window.location.reload()
    } catch (submitError) {
      console.error('[Olympia Auth] Login failed:', submitError)
      setError(mode === 'player' && /anonymous|disabled|not enabled/i.test(submitError.message || '')
        ? 'Đăng nhập thí sinh chưa được bật trong Supabase. Hãy bật Anonymous Sign-ins.'
        : submitError.message || 'Không thể đăng nhập. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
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
            <>
              <label className="login-field">
                Email MC
                <input type="email" value={email} autoComplete="username" required onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label className="login-field">
                Mật khẩu
                <input type="password" value={password} autoComplete="current-password" required placeholder="Nhập mật khẩu Supabase" onChange={(event) => setPassword(event.target.value)} />
              </label>
            </>
          )}
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Đang xác thực…' : 'Vào sân khấu'}
          </button>
        </form>
        <p className="login-hint">{mode === 'mc' ? 'Đăng nhập bằng tài khoản MC đã được cấp quyền.' : 'Mỗi laptop chọn đúng số báo danh của mình.'}</p>
      </div>
    </main>
  )
}
