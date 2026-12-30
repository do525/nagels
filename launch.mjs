import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';

async function status(url) {
  try {
    const response=await fetch(url,{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(1300)});
    if(response.ok && response.headers.get('x-studio-app')==='ManiMiro')return 'ready';
    // Ook een al geopende, oudere versie van de lokale server herkennen.
    if(response.ok && response.headers.get('content-type')?.includes('text/html')){
      const page=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(1300)});
      const reader=page.body.getReader();
      try {
        const {value}=await reader.read();
        if(new TextDecoder().decode(value).includes('<title>ManiMiro'))return 'ready';
      } finally {await reader.cancel()}
    }
    return 'busy';
  }catch(e){return e.cause?.code==='ECONNREFUSED'?'free':'busy'}
}
async function launch(){
  for(const port of [4173,4175]){
    const url='http://127.0.0.1:'+port+'/';
    const current=await status(url);
    if(current==='ready')return url;
    if(current==='busy')continue;
    const child=spawn(process.execPath,['server.mjs'],{windowsHide:true,detached:true,stdio:'ignore',cwd:import.meta.dirname,env:{...process.env,PORT:String(port),HOST:'127.0.0.1'}});
    child.unref();
    for(let i=0;i<35;i++){
      await delay(200);
      const state=await status(url);
      if(state==='ready')return url;
      if(state==='busy'||child.exitCode!==null)break;
    }
  }
}
const url=await launch();
if(!url){
  console.error('ManiMiro kon niet starten. Controleer poorten 4173 en 4175 en de installatie van Node.js 24.');
  process.exitCode=1;
}else {
  console.log('ManiMiro draait op '+url);
  if(!process.argv.includes('--no-browser')){
    spawn('explorer.exe',[url],{windowsHide:true,detached:true,stdio:'ignore'}).unref();
  }
}
