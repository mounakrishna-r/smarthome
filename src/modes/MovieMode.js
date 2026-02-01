/**
 * Movie Mode - Dim lights to cinematic levels
 */

class MovieMode {
  static async apply(light) {
    console.log('🎬 Activating Movie Mode...');
    
    await light.setColorTemperature(3000); // Warm white
    await light.setBrightness(5);           // Very dim
    
    return {
      mode: 'movie',
      brightness: 5,
      colorTemp: 3000,
      description: 'Cinematic lighting - very dim warm light'
    };
  }

  static async deactivate(light) {
    console.log('Deactivating Movie Mode');
    await light.setBrightness(100);
  }
}

module.exports = MovieMode;
