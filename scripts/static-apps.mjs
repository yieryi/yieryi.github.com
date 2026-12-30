import {
  cpSync,
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  createReadStream,
} from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { lookup } from 'mrmime';

export const validName = /^[a-z0-9][a-z0-9-]*$/;
export const bundles = resolve('app-bundles');
export const configs = resolve('src/content/apps');
const allowed = (name) =>
  name && !name.startsWith('.') && !/[\\/\0]/.test(name) && name !== 'node_modules';
export function validateBundle(root) {
  function visit(path) {
    const info = lstatSync(path);
    if (info.isDirectory()) {
      for (const name of readdirSync(path)) {
        if (!allowed(name)) throw Error('不支持隐藏文件或依赖目录 ' + join(path, name));
        visit(join(path, name));
      }
    } else if (!info.isFile()) throw Error('仅支持普通文件 ' + path);
  }
  visit(root);
  if (!existsSync(join(root, 'index.html')) || !lstatSync(join(root, 'index.html')).isFile())
    throw Error('缺少 index.html ' + root);
}
function active(name) {
  const file = join(configs, name + '.yaml');
  if (!validName.test(name) || !existsSync(file)) return false;
  const data = parse(readFileSync(file, 'utf8'));
  return !data.draft && data.url?.trim() === '/apps/' + name + '/';
}
export default function staticApps() {
  return {
    name: 'static-apps',
    hooks: {
      'astro:build:done'({ dir }) {
        for (const file of readdirSync(configs)) {
          if (!file.endsWith('.yaml')) continue;
          const name = file.slice(0, -5);
          if (!active(name)) continue;
          const from = join(bundles, name),
            to = join(fileURLToPath(dir), 'apps', name);
          validateBundle(from);
          if (existsSync(to)) throw Error('App 路径冲突 ' + to);
          cpSync(from, to, { recursive: true });
        }
      },
      'astro:server:setup'({ server }) {
        server.middlewares.use((req, res, next) => {
          if (!req.url?.startsWith('/apps/')) return next();
          let parts;
          try {
            parts = decodeURIComponent(req.url.split('?')[0]).slice(6).split('/');
          } catch {
            return next();
          }
          const name = parts.shift();
          if (!parts.length || !active(name)) return next();
          if (parts.at(-1) === '') parts[parts.length - 1] = 'index.html';
          let path = join(bundles, name);
          if (!lstatSync(path, { throwIfNoEntry: false })?.isDirectory()) return next();
          for (const [i, part] of parts.entries()) {
            if (!allowed(part)) return next();
            path = join(path, part);
            const stat = lstatSync(path, { throwIfNoEntry: false });
            if (!stat || stat.isSymbolicLink() || (i < parts.length - 1 && !stat.isDirectory()))
              return next();
          }
          if (!lstatSync(path).isFile()) return next();
          res.setHeader('Content-Type', lookup(path) || 'application/octet-stream');
          createReadStream(path).on('error', next).pipe(res);
        });
      },
    },
  };
}
