export default function MachineCard({ machine, latest }){
  const status = latest?.status || 'IDLE'
  const statusMap = {
    RUNNING: { label: 'Running', class: 'ok' },
    IDLE: { label: 'Idle', class: 'idle' },
    MAINTENANCE: { label: 'Maintenance', class: 'maint' },
    ERROR: { label: 'Error', class: 'err' },
  }
  const s = statusMap[status] || statusMap.IDLE

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <div style={{fontSize:13, color:'#98a2b3'}}>{machine.code} • {machine.type} • {machine.location || '-'}</div>
          <h3 style={{margin:'6px 0 8px 0'}}>{machine.name}</h3>
        </div>
        <div className={`badge ${s.class}`}>{s.label}</div>
      </div>

      <div style={{display:'flex', gap:16, marginTop:8, flexWrap:'wrap'}}>
        <div className="card" style={{flex:'1 1 160px'}}>
          <div style={{color:'#98a2b3', fontSize:12}}>Output / menit</div>
          <div style={{fontSize:24, fontWeight:700}}>{latest?.items_per_minute ?? '-'}</div>
        </div>
        <div className="card" style={{flex:'1 1 160px'}}>
          <div style={{color:'#98a2b3', fontSize:12}}>Temperatur</div>
          <div style={{fontSize:24, fontWeight:700}}>{latest?.temperature ? `${latest.temperature} °C` : '-'}</div>
        </div>
        <div className="card" style={{flex:'1 1 160px'}}>
          <div style={{color:'#98a2b3', fontSize:12}}>Operator</div>
          <div style={{fontSize:18, fontWeight:600}}>{latest?.operator_name ?? '-'}</div>
        </div>
      </div>

      <div style={{marginTop:12, color:'#98a2b3', fontSize:12}}>
        Terakhir: {latest?.ts ? new Date(latest.ts).toLocaleString() : '-'}
      </div>
    </div>
  )
}
