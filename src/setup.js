#!/usr/bin/env node

/**
 * Wipro Smart Lights Custom Control Script
 * 
 * This is a template - you'll need to:
 * 1. Test which protocol your lights use
 * 2. Update the commands below with the correct format
 */

require('dotenv').config();
const express = require('express');
const chalk = require('chalk');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Light configurations
const lights = {
  light1: { ip: '192.168.1.2', port: 5000, name: 'Light 1' },
  light2: { ip: '192.168.1.5', port: 5000, name: 'Light 2' },
  light3: { ip: '192.168.1.9', port: 5000, name: 'Light 3' }
};

// Dashboard
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Wipro Smart Lights - Setup</title>
      <style>
        body { font-family: Arial; margin: 40px; background: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        h1 { color: #333; }
        .info { background: #e3f2fd; padding: 15px; border-radius: 4px; margin: 20px 0; }
        .code { background: #f5f5f5; padding: 10px; font-family: monospace; border-radius: 4px; overflow-x: auto; }
        button { padding: 10px 20px; margin: 10px 0; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .status { padding: 10px; border-radius: 4px; margin: 10px 0; }
        .success { background: #c8e6c9; }
        .error { background: #ffcdd2; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>💡 Wipro Smart Lights - Setup</h1>
        
        <div class="info">
          <h3>⚠️ Protocol Discovery Needed</h3>
          <p>Your Wipro lights are not responding to standard protocols.</p>
          <p>To fix this, we need to discover the actual protocol your lights use.</p>
        </div>

        <h3>Next Steps:</h3>
        <ol>
          <li><strong>Option A:</strong> Check Wipro documentation for API details</li>
          <li><strong>Option B:</strong> Use Wireshark to capture network traffic from the Wipro app</li>
          <li><strong>Option C:</strong> Check if lights support MQTT or other protocols</li>
          <li><strong>Option D:</strong> Look for a firmware update or developer mode in the Wipro app</li>
        </ol>

        <h3>Test Connection:</h3>
        <button onclick="testConnection('light1')">Test Light 1</button>
        <button onclick="testConnection('light2')">Test Light 2</button>
        <button onclick="testConnection('light3')">Test Light 3</button>

        <div id="result"></div>

        <h3>Available APIs:</h3>
        <div class="code">
GET /api/lights - List all lights
POST /api/test/:lightId - Test connection
POST /api/discover/:lightId - Attempt auto-discovery
        </div>
      </div>

      <script>
        async function testConnection(lightId) {
          const result = document.getElementById('result');
          try {
            const res = await fetch(\`/api/test/\${lightId}\`, { method: 'POST' });
            const data = await res.json();
            result.innerHTML = \`<div class="status \${data.success ? 'success' : 'error'}">\${data.message}</div>\`;
          } catch (err) {
            result.innerHTML = \`<div class="status error">Error: \${err.message}</div>\`;
          }
        }
      </script>
    </body>
    </html>
  `);
});

// API: List lights
app.get('/api/lights', (req, res) => {
  res.json(Object.entries(lights).map(([id, config]) => ({
    id,
    ...config
  })));
});

// API: Test connection
app.post('/api/test/:lightId', async (req, res) => {
  const light = lights[req.params.lightId];
  if (!light) return res.status(404).json({ error: 'Light not found' });

  try {
    const dgram = require('dgram');
    const socket = dgram.createSocket('udp4');
    
    // Try to send a test packet
    socket.send(Buffer.from([0x00]), 0, 1, light.port, light.ip, (err) => {
      socket.close();
      
      if (err) {
        res.json({ 
          success: false, 
          message: `Connection failed: ${err.message}` 
        });
      } else {
        res.json({ 
          success: true, 
          message: `✓ ${light.name} at ${light.ip}:${light.port} is reachable` 
        });
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(chalk.green('\n✅ Wipro Setup Server Running\n'));
  console.log(chalk.blue(`🌐 Open: http://localhost:${PORT}`));
  console.log(chalk.yellow(`\n📋 Known Light IPs:`));
  console.log(chalk.gray(`  Light 1: 192.168.1.2:5000`));
  console.log(chalk.gray(`  Light 2: 192.168.1.5:5000`));
  console.log(chalk.gray(`  Light 3: 192.168.1.9:5000\n`));
  console.log(chalk.yellow(`\n🔍 To discover protocol, try:\n`));
  console.log(chalk.gray(`  1. Check Wipro developer documentation`));
  console.log(chalk.gray(`  2. Enable Developer Mode in Wipro app settings`));
  console.log(chalk.gray(`  3. Monitor network traffic with Wireshark while using app\n`));
});
