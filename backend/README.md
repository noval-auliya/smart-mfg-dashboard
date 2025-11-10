# Smart MFG Dashboard — Backend (Express + PostgreSQL)

**Jalankan API**
```bash
npm run dev
```

4) **Jalankan Simulatsi readings (realtime)**
```bash
npm run simulate
```

---

## Endpoints

### Auth
- `POST /auth/login` – body: `{ "email": "admin@factory.local", "password": "admin123" }`  
  → returns `{ token, user }`

### Machines (JWT)
- `GET /machines` – list all
- `POST /machines` – create  
  body: `{ "code": "CNC-05", "name": "CNC #05", "type": "CNC", "location": "Line A" }`
- `PUT /machines/:id` – update (partial)
- `DELETE /machines/:id`

### Ingest (API key)
- `POST /machines/:id/readings` – headers: `x-api-key: <INGEST_API_KEY>`  
  body:
```json
{
  "items_per_minute": 8,
  "status": "RUNNING",
  "temperature": 72.4,
  "operator_name": "Budi",
  "ts": "2025-01-01T07:30:00Z"   // optional
}
```

### Reports (JWT)
- `GET /reports/shift?date=YYYY-MM-DD&shift=A|B|C`
- `GET /reports/daily?date=YYYY-MM-DD`

### Real-time stream (JWT)
- `GET /stream?token=<jwt>` – Server-Sent Events: `event: reading` with JSON payload

---

## cURL examples

Login:
```bash
curl -s -X POST http://localhost:4000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@factory.local","password":"admin123"}'
```

Send one reading (machine id 1):
```bash
curl -s -X POST http://localhost:4000/machines/1/readings \
  -H 'x-api-key: demo-ingest-key' \
  -H 'Content-Type: application/json' \
  -d '{"items_per_minute":10,"status":"RUNNING","temperature":71.2,"operator_name":"Budi"}'
```

Get shift report:
```bash
TOKEN=<copy_token_here>
curl -s 'http://localhost:4000/reports/shift?date=2025-01-01&shift=A' -H "Authorization: Bearer $TOKEN" | jq .
```