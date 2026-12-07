const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

/** @param {string} directory */
function ensureLocalEnv(directory) {
  if (fs.existsSync(path.join(directory, '.env')) || fs.existsSync(path.join(directory, '.env.local'))) return false;
  const example = fs.readFileSync(path.join(directory, '.env.example'), 'utf8').replace('GENERATE_A_RANDOM_SECRET_SEE_README', randomBytes(32).toString('hex'));
  fs.writeFileSync(path.join(directory, '.env'), example, { flag: 'wx', mode: 0o600 });
  return true;
}
module.exports = { ensureLocalEnv };
