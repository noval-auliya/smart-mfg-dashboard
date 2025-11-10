import { useEffect, useMemo, useState } from 'react'
import { getMachines, openEventStream } from '../api'
import MachineCard from '../components/MachineCard'

export default function Dashboard(){
  const [machines, setMachines] = useState([])
  const [latest, setLatest] = useState({}) // machineId -> reading

  useEffect(() => {
    async function load(){
      setMachines(await getMachines())
    }
    load()

    const es = openEventStream()
    es.addEventListener('reading', (e) => {
      const data = JSON.parse(e.data)
      setLatest(prev => ({ ...prev, [data.machine_id]: data }))
    })
    return () => es.close()
  }, [])

  return (
    <div>
      <h2 style={{marginTop:0}}>Monitoring Produksi</h2>
      <p style={{color:'#98a2b3', marginTop:-6}}>Data real-time dari mesin (jalankan "npm run simulate" untuk melihat simulasi realtime-nya).</p>
      <div className="grid">
        {machines.map(m => (
          <MachineCard key={m.id} machine={m} latest={latest[m.id]} />
        ))}
      </div>
    </div>
  )
}
