import { useState } from 'react'
import { login } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = useState('admin@factory.local')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function onSubmit(e){
    e.preventDefault()
    setError('')
    try {
      const { token } = await login(email, password)
      localStorage.setItem('token', token)
      nav('/')
    } catch (e) {
      setError(e.message || 'Login gagal')
    }
  }

  return (
    <div className="container" style={{ maxWidth: 380, marginTop: 60 }}>
      <div className="card">
        <h2 style={{marginTop:0}}>Masuk</h2>
        <p style={{color:'#98a2b3', marginTop:-10}}>Smart Manufacturing Dashboard</p>
        <form onSubmit={onSubmit}>
          <div style={{marginBottom:12}}>
            <label>Email</label>
            <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />
          </div>
          <div style={{marginBottom:16}}>
            <label>Kata sandi</label>
            <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          </div>
          {error && <div className="badge err" style={{marginBottom:12}}>{error}</div>}
          <button className="btn primary" type="submit" style={{width:'100%'}}>Masuk</button>
        </form>
      </div>
    </div>
  )
}
