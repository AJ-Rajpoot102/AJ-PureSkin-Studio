const { spawnSync } = require('node:child_process');
const { loadEnvironment, checkNode, getSetupIssues } = require('./setup-runtime.cjs');
if (checkNode()) {
  loadEnvironment();
  const issues = getSetupIssues().filter(issue => ['DATABASE_URL', 'DIRECT_URL'].includes(issue.key));
  if (issues.length) {
    for (const issue of issues) console.error(issue.message);
    console.error('Add your own database URLs before running db:setup. No database was changed.');
    process.exitCode = 1;
  } else {
    console.log('Applying the included migrations to the database configured in your .env. No reset or sample data is used.');
    const cli = require.resolve('prisma/build/index.js');
    for (const args of [['migrate', 'deploy'], ['generate']]) {
      const result = spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit', env: process.env });
      if (result.error || result.status !== 0) { process.exitCode = result.status || 1; break; }
    }
    if (!process.exitCode) console.log('Database setup complete. Run npm run doctor, then npm run dev.');
  }
} else process.exitCode = 1;
