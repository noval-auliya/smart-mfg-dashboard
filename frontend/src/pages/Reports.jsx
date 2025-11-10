import { useEffect, useState } from 'react'
import { getDailyReport, getShiftReport } from '../api'

function today(){ return new Date().toISOString().slice(0,10) }

export default function Reports(){
  const [date, setDate] = useState(today())
  const [shift, setShift] = useState('A')
  const [rows, setRows] = useState([])
  const [daily, setDaily] = useState([])

  async function load(){
    setRows(await getShiftReport(date, shift))
    setDaily(await getDailyReport(date))
  }
  useEffect(()=>{ load() }, [date, shift])

  return (
    <div>
      <h2 style={{marginTop:0}}>Laporan Produksi</h2>
      <div className="card" style={{marginBottom:16}}>
        <div style={{display:'flex', gap:12, alignItems:'end', flexWrap:'wrap'}}>
          <div>
            <label>Tanggal</label>
            <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
          </div>
          <div>
            <label>Shift</label>
            <select className="input" value={shift} onChange={e=>setShift(e.target.value)}>
              <option value="A">A (07-15)</option>
              <option value="B">B (15-23)</option>
              <option value="C">C (23-07)</option>
            </select>
          </div>
          <button className="btn" onClick={load}>Refresh</button>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h3 style={{marginTop:0}}>Per Shift (Tanggal {date} Shift {shift})</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Mesin</th>
                <th>Items</th>
                <th>Rata Suhu (°C)</th>
                <th>Runtime (mnt)</th>
                <th>Downtime (mnt)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.machine_code} — {r.machine_name}</td>
                  <td>{r.items_produced}</td>
                  <td>{r.avg_temperature ?? '-'}</td>
                  <td>{r.runtime_minutes}</td>
                  <td>{r.downtime_minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 style={{marginTop:0}}>Rekap Harian (Tanggal {date})</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Mesin</th>
                <th>Items (A+B+C)</th>
                <th>Rata Suhu (°C)</th>
                <th>Runtime (mnt)</th>
                <th>Downtime (mnt)</th>
              </tr>
            </thead>
            <tbody>
              {daily.map(r => (
                <tr key={r.machine_id}>
                  <td>{r.machine_code} — {r.machine_name}</td>
                  <td>{r.items_produced}</td>
                  <td>{r.avg_temperature ?? '-'}</td>
                  <td>{r.runtime_minutes}</td>
                  <td>{r.downtime_minutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
