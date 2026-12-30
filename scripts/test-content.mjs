import {
  mkdtempSync,
  cpSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  symlinkSync,
  existsSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const root = mkdtempSync(join(tmpdir(), 'content-test-'));
const path = (name) => join(root, name);
const read = (name) => readFileSync(path(name), 'utf8');
const write = (name, text) => writeFileSync(path(name), text);
function run(...args) {
  const result = spawnSync('bun', ['run', ...args], { cwd: root, encoding: 'utf8', input: '' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
}
function publish(file) {
  write(file, read(file).replace('draft: true', 'draft: false'));
}
try {
  for (const file of [
    'src',
    'scripts',
    'public',
    'astro.config.mjs',
    'package.json',
    'tsconfig.json',
  ])
    cpSync(resolve(file), path(file), { recursive: true });
  symlinkSync(resolve('node_modules'), path('node_modules'), 'dir');
  run(
    'new:post',
    '--title',
    '测试文章',
    '--slug',
    'fixture-post',
    '--series',
    '测试系列',
    '--tags',
    '自定义标签',
  );
  run(
    'new:project',
    '--title',
    '测试项目',
    '--slug',
    'fixture-case',
    '--cover',
    '/studio/glass.webp',
    '--url',
    '/apps/fixture-demo/',
    '--order',
    '0',
    '--featured',
    'true',
  );
  run('new:app', '--name', 'fixture-away', '--url', 'https://example.org/');
  run('new:app', '--name', 'fixture-shader', '--shader');
  run('new:app', '--name', 'fixture-hidden');
  for (const file of [
    'blog/fixture-post.md',
    'projects/fixture-case.mdx',
    'apps/fixture-away.yaml',
    'apps/fixture-shader.yaml',
  ])
    publish('src/content/' + file);
  mkdirSync(path('bundle'));
  write('bundle/index.html', '<script src="./test.js"></script>');
  write('bundle/test.js', '// initial');
  const args = ['import:app', '--source', 'bundle', '--name', 'fixture-demo'];
  run(...args);
  write('bundle/test.js', '// updated');
  run(...args, '--replace');
  run('import:app', '--source', 'bundle', '--name', 'fixture-hidden');
  run('build');
  run('check:links');
  for (const prefix of ['', 'en/']) {
    for (const route of ['writing/fixture-post', 'work/fixture-case', 'lab/shaders/fixture-shader'])
      assert.ok(existsSync(path('dist/' + prefix + route + '/index.html')), route);
    assert.ok(read('dist/' + prefix + 'index.html').includes('fixture-case'));
    assert.ok(read('dist/' + prefix + 'lab/index.html').includes('fixture-demo'));
  }
  assert.equal(read('dist/apps/fixture-demo/test.js'), '// updated');
  assert.ok(!existsSync(path('dist/apps/fixture-hidden')));
  assert.ok(!read('dist/search.json').includes('fixture-hidden'));
  assert.ok(read('dist/search.json').includes('fixture-away'));
  console.log('文章、项目、外链、Shader、静态应用更新与草稿隔离测试通过。');
} finally {
  rmSync(root, { recursive: true, force: true });
}
