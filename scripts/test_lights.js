const WiproLight = require('../src/lib/WiproLight');

const lights = [
  new WiproLight({ ip: '192.168.1.2', port: 5000 }),
  new WiproLight({ ip: '192.168.1.5', port: 5000 }),
  new WiproLight({ ip: '192.168.1.7', port: 5000 })
];

function wait(ms){ return new Promise(r=>setTimeout(r,ms)); }

(async function runTests(){
  for (let i=0;i<lights.length;i++){
    const l = lights[i];
    console.log(`\n--- Testing ${l.ip} ---`);
    try {
      const on = await l.sendCommand('PWR1\x00');
      console.log('PWR1 ->', on);
    } catch (e) {
      console.log('PWR1 error ->', e.message || e);
    }
    await wait(400);
    try {
      const bri = await l.sendCommand('BRI128\x00');
      console.log('BRI128 ->', bri);
    } catch (e) {
      console.log('BRI128 error ->', e.message || e);
    }
    await wait(400);
    try {
      const col = await l.sendCommand('COL255000000\x00');
      console.log('COL red ->', col);
    } catch (e) {
      console.log('COL error ->', e.message || e);
    }
    await wait(400);
    try {
      const off = await l.sendCommand('PWR0\x00');
      console.log('PWR0 ->', off);
    } catch (e) {
      console.log('PWR0 error ->', e.message || e);
    }
  }
  console.log('\nTest run complete');
})();