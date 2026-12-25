import { useEffect, useState } from 'react'
import './App.css'
import Login from './components/Login.jsx'
import Board from './components/Board.jsx'
import { supabase } from './lib/supabase.js'

const ROOM_CODE = new URLSearchParams(window.location.search).get('room') || 'olympia-live'

async function resolveRole(user, roomCode) {
  if (!user) return null

  if (user.is_anonymous) {
    // Resolve the seat from the protected membership row, not editable user metadata.
    const { data, error } = await supabase
      .from('match_members')
      .select('candidate_no, matches!inner(room_code)')
      .eq('user_id', user.id)
      .eq('role', 'contestant')
      .eq('matches.room_code', roomCode)
      .limit(1)
      .maybeSingle()
    if (error || !data) return null
    return { role: 'player', candidateId: data.candidate_no }
  }

  const { data, error } = await supabase
    .from('organization_members')
    .select('role, organizations!inner(slug)')
    .eq('organizations.slug', 'olympia-live')
    .in('role', ['owner', 'admin', 'organizer', 'mc'])
    .limit(1)
    .maybeSingle()
  if (error || !data) return null
  return { role: 'mc', candidateId: null }
}

export default function App() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let active = true
    const applyUser = async (user) => {
      const next = await resolveRole(user, ROOM_CODE)
      if (active) {
        setSession(next)
        setCheckingSession(false)
      }
    }

    // Restore the Supabase session on reload so a returning contestant keeps their seat.
    supabase.auth.getSession().then(({ data }) => applyUser(data.session?.user || null))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => {
      // Defer database lookups until the Auth callback releases Supabase's internal lock.
      window.setTimeout(() => applyUser(authSession?.user || null), 0)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (checkingSession) return <main className="login"><div className="login-card">Đang khôi phục phiên Olympia…</div></main>
  if (!session) return <Login roomCode={ROOM_CODE} />
  return <Board role={session.role} candidateId={session.candidateId} onLogout={() => supabase.auth.signOut()} />
}
