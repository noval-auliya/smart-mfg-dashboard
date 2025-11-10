const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export async function login(email, password) {
  const r = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!r.ok) throw new Error((await r.json()).error || 'Login gagal');
  return r.json();
}

export function token() {
  return localStorage.getItem('token');
}

export function authHeaders() {
  return { 'Authorization': `Bearer ${token()}` };
}

export async function me() {
  const r = await fetch(`${API_BASE}/me`, { headers: authHeaders() });
  if (!r.ok) throw new Error('Auth error');
  return r.json();
}

export async function getMachines() {
  const r = await fetch(`${API_BASE}/machines`, { headers: authHeaders() });
  if (!r.ok) throw new Error('Error');
  return r.json();
}

export async function createMachine(data) {
  const r = await fetch(`${API_BASE}/machines`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!r.ok) throw new Error('Gagal menyimpan');
  return r.json();
}

export async function updateMachine(id, data) {
  const r = await fetch(`${API_BASE}/machines/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data)
  });
  if (!r.ok) throw new Error('Gagal update');
  return r.json();
}

export async function deleteMachine(id) {
  const r = await fetch(`${API_BASE}/machines/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!r.ok) throw new Error('Gagal delete');
  return true;
}

export function openEventStream() {
  const url = new URL(`${API_BASE}/stream`);
  url.searchParams.set('token', token());
  return new EventSource(url.toString());
}

export async function getShiftReport(date, shift){
  const url = new URL(`${API_BASE}/reports/shift`);
  url.searchParams.set('date', date);
  url.searchParams.set('shift', shift);
  const r = await fetch(url.toString(), { headers: authHeaders() });
  if (!r.ok) throw new Error('Gagal ambil laporan');
  return r.json();
}

export async function getDailyReport(date){
  const url = new URL(`${API_BASE}/reports/daily`);
  url.searchParams.set('date', date);
  const r = await fetch(url.toString(), { headers: authHeaders() });
  if (!r.ok) throw new Error('Gagal ambil laporan');
  return r.json();
}
