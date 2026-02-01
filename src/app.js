#!/usr/bin/env node

require('dotenv').config();
const express = require('express');
const chalk = require('chalk');
const WiproLight = require('./lib/WiproLight');
const { applyMode } = require('./modes');

const app = express();
const PORT = process.env.PORT || 3000;

// Multiple light controllers - one for each IP
const lights = {
  light1: new WiproLight({ ip: '192.168.1.2', port: 5000 }),
  light2: new WiproLight({ ip: '192.168.1.5', port: 5000 }),
  light3: new WiproLight({ ip: '192.168.1.7', port: 5000 })
};

// Middleware
app.use(express.json());

// HTML Dashboard
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Wipro Smart Lights</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          padding: 40px;
          max-width: 600px;
          width: 100%;
        }
        h1 {
          color: #333;
          margin-bottom: 30px;
          text-align: center;
          font-size: 28px;
        }
        .light-selector {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 10px;
          margin-bottom: 30px;
        }
        .light-btn {
          padding: 12px;
          border: 2px solid #ddd;
          border-radius: 10px;
          background: white;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }
        .light-btn.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }
        .light-btn:hover {
          border-color: #667eea;
        }
        .status {
          background: #f5f5f5;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 30px;
          text-align: center;
        }
        .status-label {
          color: #999;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .status-value {
          color: #333;
          font-size: 24px;
          font-weight: 600;
          margin-top: 8px;
        }
        .controls {
          display: grid;
          gap: 15px;
          margin-bottom: 30px;
        }
        button {
          padding: 14px 20px;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .btn-on {
          background: #4CAF50;
          color: white;
        }
        .btn-on:hover {
          background: #45a049;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4);
        }
        .btn-off {
          background: #f44336;
          color: white;
        }
        .btn-off:hover {
          background: #da190b;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(244, 67, 54, 0.4);
        }
        .sliders {
          display: grid;
          gap: 20px;
          margin-bottom: 30px;
          padding: 20px;
          background: #f9f9f9;
          border-radius: 12px;
        }
        .slider-group {
          display: grid;
        }
        .slider-label {
          color: #666;
          font-size: 14px;
          margin-bottom: 8px;
          display: flex;
          justify-content: space-between;
        }
        input[type="range"] {
          width: 100%;
          height: 6px;
          cursor: pointer;
        }
        input[type="color"] {
          width: 100%;
          height: 50px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        .modes {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 10px;
          margin-bottom: 20px;
        }
        .btn-mode {
          background: #2196F3;
          color: white;
          padding: 12px;
          font-size: 14px;
        }
        .btn-mode:hover {
          background: #0b7dda;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(33, 150, 243, 0.4);
        }
        .message {
          padding: 12px;
          border-radius: 8px;
          text-align: center;
          display: none;
          margin-bottom: 20px;
          font-size: 14px;
          font-weight: 600;
        }
        .message.success {
          background: #d4edda;
          color: #155724;
          display: block;
        }
        .message.error {
          background: #f8d7da;
          color: #721c24;
          display: block;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>💡 Wipro Smart Lights</h1>
        
        <div id="message" class="message"></div>

        <div class="light-selector">
          <button class="light-btn active" onclick="selectLight('light1')">Light 1</button>
          <button class="light-btn" onclick="selectLight('light2')">Light 2</button>
          <button class="light-btn" onclick="selectLight('light3')">Light 3</button>
        </div>
        
        <div class="status">
          <div class="status-label">Status</div>
          <div class="status-value" id="status">Ready</div>
        </div>

        <div class="controls">
          <button class="btn-on" onclick="control('on')">Turn On</button>
          <button class="btn-off" onclick="control('off')">Turn Off</button>
        </div>

        <div class="sliders">
          <div class="slider-group">
            <div class="slider-label">
              <span>Brightness</span>
              <span id="brightness-val">100%</span>
            </div>
            <input type="range" id="brightness" min="0" max="100" value="100" 
                   oninput="updateBrightness(this.value)">
          </div>

          <div class="slider-group">
            <div class="slider-label">
              <span>Color Temperature</span>
              <span id="temp-val">6500K</span>
            </div>
            <input type="range" id="temperature" min="2700" max="6500" value="6500" 
                   step="100" oninput="updateTemperature(this.value)">
          </div>

          <div class="slider-group">
            <label>Color</label>
            <input type="color" id="color" value="#ffffff" onchange="updateColor(this.value)">
          </div>
        </div>

        <div class="modes">
          <button class="btn-mode" onclick="applyMode('movie')">🎬 Movie</button>
          <button class="btn-mode" onclick="applyMode('reading')">📖 Reading</button>
          <button class="btn-mode" onclick="applyMode('relax')">🧘 Relax</button>
        </div>
      </div>

      <script>
        let activeLight = 'light1';
        const API = '/api';

        function selectLight(light) {
          activeLight = light;
          document.querySelectorAll('.light-btn').forEach(btn => btn.classList.remove('active'));
          event.target.classList.add('active');
          updateStatus();
        }

        async function control(action) {
          try {
            const res = await fetch(\`\${API}/control/\${activeLight}\`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action })
            });
            const data = await res.json();
            showMessage(data.message, 'success');
            updateStatus();
          } catch (err) {
            showMessage('Error: ' + err.message, 'error');
          }
        }

        async function updateBrightness(value) {
          document.getElementById('brightness-val').textContent = value + '%';
          try {
            await fetch(\`\${API}/brightness/\${activeLight}\`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ brightness: parseInt(value) })
            });
          } catch (err) {
            showMessage('Error: ' + err.message, 'error');
          }
        }

        async function updateTemperature(value) {
          document.getElementById('temp-val').textContent = value + 'K';
          try {
            await fetch(\`\${API}/temperature/\${activeLight}\`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ temperature: parseInt(value) })
            });
          } catch (err) {
            showMessage('Error: ' + err.message, 'error');
          }
        }

        async function updateColor(hex) {
          try {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            
            await fetch(\`\${API}/color/\${activeLight}\`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ r, g, b })
            });
          } catch (err) {
            showMessage('Error: ' + err.message, 'error');
          }
        }

        async function applyMode(mode) {
          try {
            const res = await fetch(\`\${API}/mode/\${activeLight}/\${mode}\`, { method: 'POST' });
            const data = await res.json();
            showMessage('Mode: ' + data.mode, 'success');
            updateStatus();
          } catch (err) {
            showMessage('Error: ' + err.message, 'error');
          }
        }

        async function updateStatus() {
          try {
            const res = await fetch(\`\${API}/status/\${activeLight}\`);
            const data = await res.json();
            document.getElementById('status').textContent = data.on ? 'ON ✓' : 'OFF';
            document.getElementById('brightness').value = data.brightness || 100;
            document.getElementById('temperature').value = data.temperature || 6500;
          } catch (err) {
            document.getElementById('status').textContent = 'Ready';
          }
        }

        function showMessage(text, type) {
          const msg = document.getElementById('message');
          msg.textContent = text;
          msg.className = 'message ' + type;
          setTimeout(() => msg.className = 'message', 3000);
        }

        updateStatus();
      </script>
    </body>
    </html>
  `);
});

// API Endpoints - Control
app.post('/api/control/:lightId', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const { action } = req.body;
    if (action === 'on') {
      await light.turnOn();
    } else if (action === 'off') {
      await light.turnOff();
    }
    res.json({ message: `Light turned ${action}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Endpoints - Brightness
app.post('/api/brightness/:lightId', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const { brightness } = req.body;
    await light.setBrightness(brightness);
    res.json({ brightness });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Endpoints - Temperature
app.post('/api/temperature/:lightId', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const { temperature } = req.body;
    await light.setColorTemperature(temperature);
    res.json({ temperature });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Endpoints - Color
app.post('/api/color/:lightId', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const { r, g, b } = req.body;
    await light.setColor({ r, g, b });
    res.json({ r, g, b });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Endpoints - Status
app.get('/api/status/:lightId', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const status = await light.getStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Endpoints - Modes
app.post('/api/mode/:lightId/:mode', async (req, res) => {
  try {
    const light = lights[req.params.lightId];
    if (!light) return res.status(404).json({ error: 'Light not found' });
    
    const result = await applyMode(light, req.params.mode);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(chalk.green('\n✅ Wipro Smart Lights Server Running\n'));
  console.log(chalk.blue(`📱 Open in browser: http://localhost:${PORT}`));
  console.log(chalk.gray(`\nLights:`));
  console.log(chalk.gray(`  Light 1: 192.168.1.2:5000`));
  console.log(chalk.gray(`  Light 2: 192.168.1.5:5000`));
  console.log(chalk.gray(`  Light 3: 192.168.1.7:5000\n`));
});
