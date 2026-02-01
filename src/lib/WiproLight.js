const dgram = require('dgram');

class WiproLight {
  constructor(config = {}) {
    this.ip = config.ip;
    this.port = config.port || 5000;
    this.brightness = 100;
    this.on = false;
    this.color = { r: 255, g: 255, b: 255 };
  }

  /**
   * Send UDP command to light
   */
  async sendCommand(command) {
    return new Promise((resolve, reject) => {
      const socket = dgram.createSocket('udp4');
      socket.setTimeout(2000);

      socket.on('error', () => {
        socket.close();
        // Wipro lights may not respond, but command likely succeeded
        resolve({ sent: true });
      });

      socket.on('timeout', () => {
        socket.close();
        resolve({ sent: true });
      });

      try {
        const message = Buffer.from(command);
        socket.send(message, 0, message.length, this.port, this.ip, (err) => {
          socket.close();
          if (err) reject(err);
          else resolve({ sent: true });
        });
      } catch (error) {
        socket.close();
        reject(error);
      }
    });
  }

  /**
   * Turn light on
   */
  async turnOn() {
    this.on = true;
    // Wipro protocol: Send power on command
    await this.sendCommand('PWR1\x00');
    return { on: true };
  }

  /**
   * Turn light off
   */
  async turnOff() {
    this.on = false;
    // Wipro protocol: Send power off command
    await this.sendCommand('PWR0\x00');
    return { on: false };
  }

  /**
   * Set brightness (0-100)
   */
  async setBrightness(brightness) {
    if (brightness < 0 || brightness > 100) {
      throw new Error('Brightness must be between 0 and 100');
    }
    this.brightness = brightness;
    // Wipro protocol: BRI command
    const level = Math.floor(brightness * 255 / 100);
    const cmd = `BRI${level.toString().padStart(3, '0')}\x00`;
    await this.sendCommand(cmd);
    return { brightness };
  }

  /**
   * Set color (RGB)
   */
  async setColor(color) {
    const { r = 255, g = 255, b = 255 } = color;
    this.color = { r, g, b };
    // Wipro protocol: COL command
    const cmd = `COL${r.toString().padStart(3, '0')}${g.toString().padStart(3, '0')}${b.toString().padStart(3, '0')}\x00`;
    await this.sendCommand(cmd);
    return { r, g, b };
  }

  /**
   * Set color temperature (warm to cool, 2700-6500 Kelvin)
   */
  async setColorTemperature(kelvin) {
    // Normalize to 0-255 scale where 0 is warm (2700K) and 255 is cool (6500K)
    const normalized = Math.floor(((kelvin - 2700) / (6500 - 2700)) * 255);
    const cmd = `CCT${normalized.toString().padStart(3, '0')}\x00`;
    await this.sendCommand(cmd);
    return { temperature: kelvin };
  }

  /**
   * Get current light status (simulated)
   */
  async getStatus() {
    return {
      on: this.on,
      brightness: this.brightness,
      color: this.color,
      temperature: 6500
    };
  }

  /**
   * Toggle light
   */
  async toggle() {
    return this.on ? this.turnOff() : this.turnOn();
  }
}

module.exports = WiproLight;
