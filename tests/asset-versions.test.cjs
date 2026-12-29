const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

test('a build changes asset URLs only when their contents change', (t) => {
  const root = path.resolve(__dirname, '..');
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'saltflats-assets-'));
  t.after(() => fs.rmSync(fixture, { recursive: true, force: true }));
  for (const folder of ['public', 'templates', 'data', 'scripts']) {
    fs.cpSync(path.join(root, folder), path.join(fixture, folder), { recursive: true });
  }
  function build() {
    const result = spawnSync(process.execPath, ['scripts/build.cjs'], { cwd: fixture, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const html = fs.readFileSync(path.join(fixture, 'dist/about/index.html'), 'utf8');
    return {
      style: html.match(/\/css\/styles\.css\?v=([a-f0-9]{12})/)[1],
      script: html.match(/\/js\/main\.js\?v=([a-f0-9]{12})/)[1]
    };
  }
  const first = build();
  assert.deepEqual(build(), first);
  fs.appendFileSync(path.join(fixture, 'public/css/styles.css'), '\n/* stylesheet edit */\n');
  const cssEdit = build();
  assert.notEqual(cssEdit.style, first.style);
  assert.equal(cssEdit.script, first.script);
  fs.appendFileSync(path.join(fixture, 'public/js/main.js'), '\n/* script edit */\n');
  const jsEdit = build();
  assert.equal(jsEdit.style, cssEdit.style);
  assert.notEqual(jsEdit.script, cssEdit.script);
});
