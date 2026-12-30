import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { stringify } from 'yaml';
import { createPrompt, getFlag } from './cli';
import { configs, validName } from './static-apps.mjs';

const prompt = createPrompt();
const name = await prompt.ask('App 英文短名', '', getFlag('name'));
if (!validName.test(name)) throw Error('短名仅支持小写字母、数字和短横线');
const title = await prompt.ask('标题', name, getFlag('title'));
const description = await prompt.ask('简介', title, getFlag('description'));
prompt.close();
const shader = process.argv.includes('--shader');
if (shader && getFlag('url')) throw Error('Shader 无需 URL');
const config = join(configs, name + '.yaml');
if (existsSync(config)) throw Error('配置已存在 ' + config);
const order = Number(getFlag('order') ?? 99);
if (!Number.isFinite(order)) throw Error('排序应为数字');
const data = {
  title,
  description,
  category: getFlag('category') ?? (shader ? 'Shader' : 'App'),
  tags:
    getFlag('tags')
      ?.split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean) ?? [],
  cover: getFlag('cover') ?? '/studio/glass.webp',
  github: getFlag('github'),
  ...(shader ? { shader: name + '.frag' } : { url: getFlag('url') ?? '/apps/' + name + '/' }),
  status: getFlag('status') ?? 'experimental',
  featured: getFlag('featured') === 'true',
  order,
  draft: true,
};
if (shader) {
  mkdirSync('src/shaders', { recursive: true });
  writeFileSync(
    'src/shaders/' + name + '.frag',
    `precision highp float;
uniform float u_time;
uniform vec2 u_resolution, u_mouse;
void main(){
 vec2 uv = gl_FragCoord.xy / u_resolution;
 gl_FragColor = vec4(uv, 0.5 + 0.5*sin(u_time + length(uv-u_mouse)*8.0), 1.0);
}
`,
    { flag: 'wx' },
  );
}
mkdirSync(configs, { recursive: true });
writeFileSync(config, stringify(data), { flag: 'wx' });
console.log('已创建草稿，完成后设置 draft: false', config);
