const fs = require('fs');
const path = require('path');

function ensureDirectory(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readJsonFile(filePath, fallbackValue) {
  try {
    if (!fs.existsSync(filePath)) {
      ensureDirectory(filePath);
      fs.writeFileSync(filePath, JSON.stringify(fallbackValue, null, 2));
      return structuredClone(fallbackValue);
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) {
      return structuredClone(fallbackValue);
    }

    return JSON.parse(raw);
  } catch {
    return structuredClone(fallbackValue);
  }
}

function writeJsonFile(filePath, value) {
  ensureDirectory(filePath);
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

module.exports = {
  readJsonFile,
  writeJsonFile
};
