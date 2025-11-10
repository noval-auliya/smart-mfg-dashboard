// Shift configuration (24h format).
// NOTE: Shift C crosses midnight.
module.exports = {
  SHIFTS: [
    { name: 'A', start: '07:00', end: '15:00' },
    { name: 'B', start: '15:00', end: '23:00' },
    { name: 'C', start: '23:00', end: '07:00' }
  ]
};
