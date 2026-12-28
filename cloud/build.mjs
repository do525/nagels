import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const output=resolve(root,'dist');
await mkdir(resolve(output,'server'),{recursive:true});
await mkdir(resolve(output,'.openai'),{recursive:true});
for (const [source,dest] of [
  ['public','client'],['cloud/worker.mjs','server/index.js'],
  ['drizzle','.openai/drizzle'],['.openai/hosting.json','.openai/hosting.json']
]) await cp(resolve(root,source),resolve(output,dest),{recursive:true});
const config=JSON.parse(await readFile(resolve(output,'.openai/hosting.json'),'utf8'));
if(!config.project_id || config.d1!=='DB' || config.r2!=='BUCKET' || config.static)throw Error('Missing Sites Worker configuration');
const page=await readFile(resolve(output,'client/index.html'),'utf8');
if(!page.includes('NailMuse'))throw Error('NailMuse index missing');
await writeFile(resolve(output,'client/_headers'),[
  '/*','  X-Content-Type-Options: nosniff','  Referrer-Policy: no-referrer',
  '  Permissions-Policy: camera=(self), microphone=(), geolocation=()',
  '/assets/*.mjs','  Content-Type: text/javascript',
  '/assets/wasm/*.wasm','  Content-Type: application/wasm',''
].join('\n'));
