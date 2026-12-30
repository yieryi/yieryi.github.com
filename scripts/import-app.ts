import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
  lstatSync,
  realpathSync,
} from 'node:fs';
import { join, sep } from 'node:path';
import { parse, stringify } from 'yaml';
import { getFlag } from './cli';
import { configs, bundles, validName, validateBundle } from './static-apps.mjs';

const name = getFlag('name'),
  source = getFlag('source');
if (!name || !validName.test(name) || !source)
  throw Error('用法 import:app --name my-app --source ../my-app/dist [--replace]');
const from = realpathSync(source),
  dest = join(bundles, name),
  config = join(configs, name + '.yaml');
const url = '/apps/' + name + '/';
if (existsSync(config) && parse(readFileSync(config, 'utf8')).url !== url)
  throw Error('配置中的 url 必须为 ' + url);
mkdirSync(configs, { recursive: true });
mkdirSync(bundles, { recursive: true });
if (
  !lstatSync(bundles).isDirectory() ||
  (bundles + sep).startsWith(from + sep) ||
  (from + sep).startsWith(bundles + sep)
)
  throw Error('源目录不能与 app-bundles 重叠');
const old = lstatSync(dest, { throwIfNoEntry: false });
if (old && (!old.isDirectory() || !process.argv.includes('--replace') || !existsSync(config)))
  throw Error('目标已存在，更新已登记的 App 请加 --replace');
validateBundle(from);
const temp = mkdtempSync(join(bundles, '.import-')),
  backup = join(temp, 'old'),
  stage = join(temp, 'new');
let installed = false;
try {
  cpSync(from, stage, { recursive: true });
  validateBundle(stage);
  if (old) renameSync(dest, backup);
  try {
    renameSync(stage, dest);
    if (!existsSync(config))
      writeFileSync(
        config,
        stringify({
          title: getFlag('title') ?? name,
          description: getFlag('description') ?? name,
          url,
          category: 'App',
          featured: false,
          order: 99,
          draft: false,
        }),
        { flag: 'wx' },
      );
    installed = true;
  } catch (error) {
    if (old) renameSync(backup, dest);
    else if (!existsSync(stage) && existsSync(dest)) renameSync(dest, stage);
    throw error;
  }
  console.log('导入完成', url, config, '已有配置及草稿状态保持不变');
} finally {
  if (!existsSync(backup) || installed) rmSync(temp, { recursive: true, force: true });
  else console.error('备份保留在', backup);
}
