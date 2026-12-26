import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
const url='http://127.0.0.1:4173/';
async function isRunning(){
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(1400)});
    return response.ok&&(await response.text()).includes('<title>NailMuse');
  }catch{return false}
}
if(!await isRunning()){
  const child=spawn(process.execPath,['server.mjs'],{windowsHide:true,detached:true,stdio:'ignore',cwd:import.meta.dirname,env:{...process.env,PORT:'4173',HOST:'127.0.0.1'}});
  child.unref();
  for(let i=0;i<35&&!await isRunning();i++)await delay(200);
}
if(!await isRunning()){
  console.error('NailMuse kon niet starten. Controleer of poort 4173 vrij is en Node.js 24 is geïnstalleerd.');
  process.exitCode=1;
}else if(!process.argv.includes('--no-browser')){
  const browser=spawn('explorer.exe',[url],{windowsHide:true,detached:true,stdio:'ignore'});
  browser.unref();
}
