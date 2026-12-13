import { useState } from 'react'
import './App.css'
import Login from './components/Login.jsx'
import Board from './components/Board.jsx'

export default function App() {
  const [session, setSession] = useState(null)

  if (!session) return <Login onLogin={setSession} />
  return <Board role={session.role} candidateId={session.candidateId} onLogout={() => setSession(null)} />
}
