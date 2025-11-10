import { Outlet, Link, useNavigate } from 'react-router-dom'
import { me } from './api'
import { useEffect, useState } from 'react'

export default function App(){
  const [user, setUser] = useState(null)
  const nav = useNavigate()

  useEffect(() => {
    async function load(){
      try {
        const u = await me()
        setUser(u)
      } catch {
        nav('/login')
      }
    }
    load()
  }, [])

  function logout(){
    localStorage.removeItem('token')
    nav('/login')
  }

  if(!user) return null

  return (
    <>
      <nav className="navbar">
        <div className="brand">🏭 Smart Manufacturing Dashboard</div>
        <div className="nav-actions">
          <Link className="btn small" to="/">Monitoring</Link>
          <Link className="btn small" to="/machines">Data Mesin</Link>
          <Link className="btn small" to="/reports">Laporan</Link>
          <span style={{color:'#98a2b3', fontSize:13, marginLeft:8}}>Login sebagai <b>{user.name}</b></span>
          <button className="btn small" onClick={logout}>Keluar</button>
        </div>
      </nav>
      <div className="container">
        <Outlet />
      </div>
    </>
  )
}
