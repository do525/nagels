import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const output=resolve(root,'dist');
await mkdir(resolve(output,'server'),{recursive:true});
await mkdir(resolve(output,'.openai'),{recursive:true});
for (const [source,dest] of [
  ['public','client'],
  ['drizzle','.openai/drizzle'],['.openai/hosting.json','.openai/hosting.json']
]) await cp(resolve(root,source),resolve(output,dest),{recursive:true});
// Sites accepts one Worker module. Inline the pinned bcryptjs ESM distribution
// with its license and use the runtime Web Crypto implementation.
const source=name=>readFile(resolve(root,'cloud',name+'.mjs'),'utf8');
const bcrypt=(await source('bcryptjs')).replace('import nodeCrypto from "crypto";','const nodeCrypto=null;')
  .replaceAll('export function ','function ').replace('export default {','return {');
const accounts=(await source('accounts')).replace("import bcrypt from './bcryptjs.mjs';",'')
  .replaceAll('export async function ','async function ');
const business=(await source('reminders')+'\n'+await source('business'))
  .replace("import {reminders} from './reminders.mjs';",'').replaceAll('export async function ','async function ');
const art=(await readFile(resolve(root,'public/art-data.js'),'utf8')).replaceAll('export ','');
const occasions=(await readFile(resolve(root,'public/occasions.js'),'utf8')).replaceAll('export ','');
const controls=(await source('collection')).replace("import {occasions,localDay,enabled} from '../public/occasions.js';",'')
  .replaceAll('export ','');
const worker=(await source('worker')).replace("import {memberFor,accountApi} from './accounts.mjs';",'')
  .replace("import {collectionApi,manages} from './collection.mjs';",'const {collectionApi,manages}=(()=>{\n'+occasions+'\n'+controls+'\nreturn {collectionApi,manages};})();')
  .replace("import {cleanArt} from '../public/art-data.js';",'const cleanArt=(()=>{\n'+art+'\nreturn cleanArt;})();')
  .replace("import {business} from './business.mjs';",'');
await writeFile(resolve(output,'server/index.js'),'const bcrypt=(()=>{\n'+bcrypt+'\n})();\n'+accounts+'\n'+business+'\n'+worker);
const config=JSON.parse(await readFile(resolve(output,'.openai/hosting.json'),'utf8'));
if(!config.project_id || config.d1!=='DB' || config.r2!=='BUCKET' || config.static)throw Error('Missing Sites Worker configuration');
const page=await readFile(resolve(output,'client/index.html'),'utf8');
if(!page.includes('ManiMiro'))throw Error('ManiMiro index missing');
await writeFile(resolve(output,'client/_headers'),[
  '/*','  X-Content-Type-Options: nosniff','  Referrer-Policy: no-referrer',
  '  Permissions-Policy: camera=(self), microphone=(), geolocation=()',
  '/assets/*.mjs','  Content-Type: text/javascript',
  '/assets/wasm/*.wasm','  Content-Type: application/wasm',''
].join('\n'));
