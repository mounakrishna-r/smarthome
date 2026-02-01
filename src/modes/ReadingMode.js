/**
 * Reading Mode - Bright, cool white light for focus
 */

class ReadingMode {
  static async apply(light) {
    console.log('📖 Activating Reading Mode...');
    
    await light.setColorTemperature(5000); // Neutral white
    await light.setBrightness(90);          // Bright
    
    return {
      mode: 'reading',
      brightness: 90,
      colorTemp: 5000,
      description: 'Bright neutral light for reading and focus'
    };
  }

  static async deactivate(light) {
    console.log('Deactivating Reading Mode');
    await light.setBrightness(100);
  }
}

module.exports = ReadingMode;
