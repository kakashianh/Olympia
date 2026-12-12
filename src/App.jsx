import { useState } from 'react'
import './App.css'
import Login from './components/Login.jsx'
import Board from './components/Board.jsx'
import useDevtoolsGuard from './hooks/useDevtoolsGuard.js'

export default function App() {
  useDevtoolsGuard()
  const [role, setRole] = useState(null)

  if (!role) {
    return <Login onLogin={setRole} />
  }

  return <Board role={role} onLogout={() => setRole(null)} />
}
