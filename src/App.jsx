import { useState } from 'react'
import './App.css'
import Login from './components/Login.jsx'
import Board from './components/Board.jsx'

export default function App() {
  const [role, setRole] = useState(null)

  if (!role) {
    return <Login onLogin={setRole} />
  }

  return <Board role={role} onLogout={() => setRole(null)} />
}
