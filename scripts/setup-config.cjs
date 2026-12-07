const PLACEHOLDER = /YOUR_|PROJECT_REF|ENCODED_PASSWORD|GENERATE_A_RANDOM|CHANGE_ME/i;

/** @param {Record<string, string | undefined>} [env] @returns {{key: string, message: string}[]} */
function getSetupIssues(env = process.env) {
  const issues = [];
  for (const key of ['DATABASE_URL', 'DIRECT_URL']) {
    const value = env[key];
    if (!value || PLACEHOLDER.test(value)) {
      issues.push({ key, message: `${key}: add your own PostgreSQL connection string to .env.` });
      continue;
    }
    try {
      const url = new URL(value);
      if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || !url.username || !url.password) throw new Error('invalid');
    } catch { issues.push({ key, message: `${key}: use a valid PostgreSQL URL with a username and URL-encoded password.` }); }
  }
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32 || PLACEHOLDER.test(env.AUTH_SECRET)) issues.push({ key: 'AUTH_SECRET', message: 'AUTH_SECRET: set a unique random secret of at least 32 characters.' });
  if (env.STORE_SETUP_DATABASE_ISSUE === 'tables') issues.push({ key: 'database', message: 'Database tables are missing. Run npm run db:setup, then restart npm run dev.' });
  if (env.STORE_SETUP_DATABASE_ISSUE === 'connection') issues.push({ key: 'database', message: 'Database connection failed. Check the project is active and your .env connection strings are correct, then restart npm run dev.' });
  return issues;
}

/** @param {string} version */
function isSupportedNode(version) {
  const [major, minor] = version.replace(/^v/, '').split('.').map(Number);
  return major > 20 || (major === 20 && minor >= 9);
}

/** @param {string | undefined} value */
function siteUrl(value) {
  try { const url = new URL(value || ''); if (['http:', 'https:'].includes(url.protocol)) return url; } catch {}
  return new URL('http://localhost:3000');
}

module.exports = { getSetupIssues, isSupportedNode, siteUrl };
