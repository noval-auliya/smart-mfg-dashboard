require('dotenv').config();
const axios = require('axios');

const API_BASE = process.env.API_BASE || 'http://localhost:4000';
const API_KEY = process.env.INGEST_API_KEY || 'demo-ingest-key';

const MACHINE_IDS = [1,2,3,4];
const statuses = ['RUNNING','RUNNING','RUNNING','IDLE','MAINTENANCE','ERROR']; // Weighted

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

async function pushReading(machineId) {
  const status = statuses[rand(0, statuses.length-1)];
  const items = status === 'RUNNING' ? rand(3, 12) : 0;
  const temp = status === 'RUNNING' ? (60 + Math.random()*20).toFixed(1) : (50 + Math.random()*10).toFixed(1);
  const operatorName = ['Budi','Sari','Andi'][rand(0,2)];
  try {
    await axios.post(`${API_BASE}/machines/${machineId}/readings`, {
      items_per_minute: items,
      status,
      temperature: Number(temp),
      operator_name: operatorName
    }, { headers: { 'x-api-key': API_KEY }});
    console.log('Sent reading -> machine', machineId, status, items, temp);
  } catch (e) {
    console.error('Error sending reading:', e.response?.data || e.message);
  }
}

async function run() {
  console.log('Simulator started. Sending readings every 5s...');
  setInterval(() => {
    for (const id of MACHINE_IDS) pushReading(id);
  }, 5000);
}

run();
