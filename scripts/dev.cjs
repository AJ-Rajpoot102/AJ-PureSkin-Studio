const { ensureLocalEnv } = require('./prepare-env.cjs');
const { spawn } = require('node:child_process');
const { loadEnvironment, checkNode, checkDatabase, getSetupIssues } = require('./setup-runtime.cjs');

async function main() {
  if (!checkNode()) { process.exitCode = 1; return; }
  // Create a private local starter file only when no local env file exists.
  if (ensureLocalEnv(process.cwd())) console.log('Created your ignored .env with a unique local authentication secret. Add your own database settings there.');
  loadEnvironment();
  const issues = getSetupIssues({ ...process.env, STORE_SETUP_DATABASE_ISSUE: undefined });
  let databaseIssue = '';
  if (!issues.length) databaseIssue = (await checkDatabase()) || '';
  if (issues.length || databaseIssue) {
    console.log('\nStore setup is incomplete. The browser will show /setup with the next steps.');
    for (const issue of issues) console.log(`- ${issue.message}`);
    if (databaseIssue === 'tables') console.log('- Run npm run db:setup to create the included tables.');
    if (databaseIssue === 'connection') console.log('- Cannot connect to your database. Check .env and whether your Supabase project is paused.');
    console.log('Run npm run doctor for a setup check. Restart npm run dev after fixing settings.\n');
  }
  const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'dev', ...process.argv.slice(2)], { cwd: process.cwd(), stdio: 'inherit', env: { ...process.env, STORE_SETUP_DATABASE_ISSUE: databaseIssue } });
  child.on('error', () => { console.error('Could not start Next.js. Run npm install, then try again.'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 0; });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
}
main().catch(() => { console.error('Could not prepare development mode. Check file permissions and run npm run doctor.'); process.exitCode = 1; });
