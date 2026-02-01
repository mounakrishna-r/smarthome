#!/usr/bin/env node

require('dotenv').config();
const chalk = require('chalk');
const WiproLight = require('./lib/WiproLight');

async function main() {
  try {
    const light = new WiproLight({
      ip: process.env.LIGHT_IP || '192.168.1.100',
      port: process.env.LIGHT_PORT || 8080,
      token: process.env.LIGHT_AUTH_TOKEN
    });

    console.log(chalk.blue('🏠 Wipro Smart Light Control'));
    console.log('================================\n');

    // Example commands
    console.log(chalk.yellow('Testing connection...'));
    
    // Turn on
    await light.turnOn();
    console.log(chalk.green('✓ Light turned on'));

    // Set brightness
    await light.setBrightness(80);
    console.log(chalk.green('✓ Brightness set to 80%'));

    // Set color (if RGB available)
    await light.setColor({ r: 255, g: 200, b: 0 });
    console.log(chalk.green('✓ Color set to warm white'));

    // Check status
    const status = await light.getStatus();
    console.log(chalk.blue(`\n📊 Current Status:`));
    console.log(JSON.stringify(status, null, 2));

  } catch (error) {
    console.error(chalk.red('❌ Error:'), error.message);
    process.exit(1);
  }
}

main();
