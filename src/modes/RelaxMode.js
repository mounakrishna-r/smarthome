/**
 * Relax Mode - Soft warm lighting for evening relaxation
 */

class RelaxMode {
  static async apply(light) {
    console.log('🧘 Activating Relax Mode...');
    
    await light.setColorTemperature(2700); // Warm white
    await light.setBrightness(50);          // Medium-low
    
    return {
      mode: 'relax',
      brightness: 50,
      colorTemp: 2700,
      description: 'Soft warm light for relaxation'
    };
  }

  static async deactivate(light) {
    console.log('Deactivating Relax Mode');
    await light.setBrightness(100);
  }
}

module.exports = RelaxMode;
