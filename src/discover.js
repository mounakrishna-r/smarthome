#!/usr/bin/env node

const { exec } = require('child_process');
const chalk = require('chalk');
const dns = require('dns');
const os = require('os');

console.log(chalk.blue('🔍 Scanning for Wipro Smart Lights on local network...\n'));

// Get local network info
function getLocalIPRange() {
  const interfaces = os.networkInterfaces();
  const lines = [];
  
  for (const [name, addrs] of Object.entries(interfaces)) {
    addrs.forEach(addr => {
      if (addr.family === 'IPv4' && !addr.internal) {
        console.log(chalk.gray(`Interface: ${name} - ${addr.address}`));
        // Extract network range (e.g., 192.168.1.x)
        const parts = addr.address.split('.');
        const networkPrefix = parts.slice(0, 3).join('.');
        lines.push(networkPrefix);
      }
    });
  }
  return lines;
}

// Scan network using arp-scan or nmap
function scanNetwork() {
  const networks = getLocalIPRange();
  
  if (networks.length === 0) {
    console.log(chalk.yellow('Could not determine network range'));
    return;
  }

  const network = networks[0];
  console.log(chalk.blue(`\nScanning network: ${network}.0/24\n`));

  // Try using arp-scan if available
  exec(`arp-scan -l 2>/dev/null | grep -i wipro`, (err, stdout) => {
    if (stdout) {
      console.log(chalk.green('✓ Found Wipro devices via ARP:'));
      console.log(stdout);
    } else {
      // Fallback: suggest manual IP entry
      console.log(chalk.yellow('Could not auto-discover devices.'));
      console.log(chalk.blue('\nManual setup:'));
      console.log('1. Open your Wipro app on iPhone');
      console.log('2. Go to settings and note the device IP address');
      console.log('3. Add to .env file:');
      console.log('   LIGHT_IP=192.168.1.xxx');
      console.log('   LIGHT_PORT=8080\n');
    }
  });
}

scanNetwork();

// Alternative: List all devices on network
setTimeout(() => {
  console.log(chalk.blue('\n📡 All devices on network:'));
  exec(`arp -a`, (err, stdout) => {
    if (stdout) {
      console.log(stdout);
    }
  });
}, 2000);
