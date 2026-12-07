const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { getSetupIssues, isSupportedNode, siteUrl } = require('../scripts/setup-config.cjs');
const { ensureLocalEnv } = require('../scripts/prepare-env.cjs');
const configured = { DATABASE_URL: 'postgresql://student:private-password@localhost:5432/store', DIRECT_URL: 'postgresql://student:private-password@localhost:5432/store', AUTH_SECRET: 'a'.repeat(64) };

test('missing and placeholder credentials produce setup instructions without exposing values', () => {
  assert.equal(getSetupIssues({}).length, 3);
  assert.equal(getSetupIssues({ DATABASE_URL: 'postgresql://postgres.PROJECT_REF:ENCODED_PASSWORD@YOUR_HOST/postgres', AUTH_SECRET: 'GENERATE_A_RANDOM_SECRET_SEE_README' }).length, 3);
  const issues = getSetupIssues({ ...configured, DATABASE_URL: 'not a url with private-password' });
  assert.equal(issues.length, 1); assert.ok(!JSON.stringify(issues).includes('private-password'));
});
test('valid core settings permit startup without optional storage and SMTP credentials', () => {
  assert.equal(getSetupIssues(configured).length, 0);
  assert.equal(getSetupIssues({ ...configured, STORE_SETUP_DATABASE_ISSUE: 'tables' })[0].key, 'database');
  assert.match(getSetupIssues({ ...configured, STORE_SETUP_DATABASE_ISSUE: 'connection' })[0].message, /connection failed/);
});
test('unsupported Node versions receive a clear version check', () => {
  for (const version of ['v18.20.0', 'v20.8.1']) assert.equal(isSupportedNode(version), false);
  for (const version of ['v20.9.0', 'v20.20.2', 'v22.0.0', 'v24.1.0']) assert.equal(isSupportedNode(version), true);
});
test('invalid metadata URLs cannot crash an unconfigured clone', () => {
  for (const value of [undefined, '', 'YOUR_SITE_URL', 'javascript:alert(1)']) assert.equal(siteUrl(value).origin, 'http://localhost:3000');
  assert.equal(siteUrl('https://store.example.com').origin, 'https://store.example.com');
});
test('first run generates unique private secrets and never overwrites student environment files', () => {
  const tempRoot = fs.realpathSync(os.tmpdir());
  const sandbox = fs.mkdtempSync(path.join(tempRoot, 'ecom-setup-test-'));
  try {
    const example = 'AUTH_SECRET="GENERATE_A_RANDOM_SECRET_SEE_README"\nDATABASE_URL="YOUR_DATABASE"\n';
    for (const dir of ['first', 'second', 'existing-local']) fs.mkdirSync(path.join(sandbox, dir));
    for (const dir of ['first', 'second', 'existing-local']) fs.writeFileSync(path.join(sandbox, dir, '.env.example'), example);
    assert.equal(ensureLocalEnv(path.join(sandbox, 'first')), true);
    assert.equal(ensureLocalEnv(path.join(sandbox, 'second')), true);
    const first = fs.readFileSync(path.join(sandbox, 'first', '.env'), 'utf8');
    const second = fs.readFileSync(path.join(sandbox, 'second', '.env'), 'utf8');
    assert.ok(!first.includes('GENERATE_A_RANDOM')); assert.notEqual(first, second);
    assert.equal(ensureLocalEnv(path.join(sandbox, 'first')), false);
    assert.equal(fs.readFileSync(path.join(sandbox, 'first', '.env'), 'utf8'), first);
    fs.writeFileSync(path.join(sandbox, 'existing-local', '.env.local'), 'AUTH_SECRET="student-existing-secret"');
    assert.equal(ensureLocalEnv(path.join(sandbox, 'existing-local')), false);
    assert.equal(fs.existsSync(path.join(sandbox, 'existing-local', '.env')), false);
  } finally {
    const resolved = path.resolve(sandbox);
    if (path.dirname(resolved) !== tempRoot || !path.basename(resolved).startsWith('ecom-setup-test-')) throw new Error('Unsafe test cleanup path');
    fs.rmSync(resolved, { recursive: true, force: true });
  }
});
