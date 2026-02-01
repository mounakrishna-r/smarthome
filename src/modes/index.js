const MovieMode = require('./MovieMode');
const ReadingMode = require('./ReadingMode');
const RelaxMode = require('./RelaxMode');

const MODES = {
  movie: MovieMode,
  reading: ReadingMode,
  relax: RelaxMode
};

async function applyMode(light, modeName) {
  const Mode = MODES[modeName.toLowerCase()];
  
  if (!Mode) {
    throw new Error(`Unknown mode: ${modeName}. Available modes: ${Object.keys(MODES).join(', ')}`);
  }
  
  return await Mode.apply(light);
}

module.exports = {
  MODES,
  applyMode
};
