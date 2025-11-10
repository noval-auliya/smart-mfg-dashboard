import { useEffect, useState } from 'react'
import { createMachine, deleteMachine, getMachines, updateMachine } from '../api'

export default function ManageMachines(){
  const [machines, setMachines] = useState([])
  const [form, setForm] = useState({ code:'', name:'', type:'CNC', location:'' })
  const [saving, setSaving] = useState(false)

  async function load(){ setMachines(await getMachines()) }
  useEffect(()=>{ load() }, [])

  function onChange(e){
    setForm(prev => ({...prev, [e.target.name]: e.target.value}))
  }

  async function onSubmit(e){
    e.preventDefault()
    setSaving(true)
    try {
      await createMachine(form)
      setForm({ code:'', name:'', type:'CNC', location:'' })
      await load()
    } finally {
      setSaving(false)
    }
  }

  async function onDelete(id){
    if(!confirm('Hapus mesin ini?')) return
    await deleteMachine(id)
    await load()
  }

  return (
    <div>
      <h2 style={{marginTop:0}}>Manajemen Data Mesin</h2>
      <div className="grid" style={{alignItems:'start'}}>
        <div className="card">
          <h3 style={{marginTop:0}}>Tambah Mesin</h3>
          <form onSubmit={onSubmit}>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
              <div>
                <label>Kode</label>
                <input className="input" name="code" value={form.code} onChange={onChange} required />
              </div>
              <div>
                <label>Nama</label>
                <input className="input" name="name" value={form.name} onChange={onChange} required />
              </div>
              <div>
                <label>Tipe</label>
                <select name="type" className="input" value={form.type} onChange={onChange}>
                  <option value="CNC">CNC</option>
                  <option value="Milling">Milling</option>
                  <option value="Press">Press</option>
                  <option value="Assembly">Assembly</option>
                </select>
              </div>
              <div>
                <label>Lokasi</label>
                <input className="input" name="location" value={form.location} onChange={onChange} />
              </div>
            </div>
            <div style={{marginTop:12}}>
              <button className="btn primary" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Daftar Mesin</h3>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th><th>Kode</th><th>Nama</th><th>Tipe</th><th>Lokasi</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {machines.map(m => (
                <tr key={m.id}>
                  <td>{m.id}</td>
                  <td>{m.code}</td>
                  <td>{m.name}</td>
                  <td>{m.type}</td>
                  <td>{m.location || '-'}</td>
                  <td>
                    <button className="btn small" onClick={() => onDelete(m.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
