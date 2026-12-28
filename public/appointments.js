function stamp(n){return new Date(n).toISOString().replaceAll(/[-:]/g,'').split('.')[0]+'Z'}
function clean(v){return (v||'').replaceAll('\\','\\\\').replace(/\r?\n/g,'\\n').replaceAll(',','\\,').replaceAll(';','\\;')}
export function calendarLink(v){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ManiMiro//Salon//NL','BEGIN:VEVENT',
    'UID:'+v.id+'@nailmuse','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(v.starts),'DTEND:'+stamp(v.ends),
    'SUMMARY:'+clean(v.treatment+' · '+v.salon_name),'DESCRIPTION:'+clean('Afspraak bij '+v.stylist),'LOCATION:'+clean(v.address)];
  for(const alarm of ['-P1D','-PT1H'])lines.push('BEGIN:VALARM','TRIGGER:'+alarm,'ACTION:DISPLAY','DESCRIPTION:Je nagelafspraak','END:VALARM');
  lines.push('END:VEVENT','END:VCALENDAR','');
  const data=lines.map(line=>{
    let result='',n=0;
    for(const c of line){
      const size=new TextEncoder().encode(c).length;
      if(n+size>74){result+='\r\n ';n=1}
      result+=c;n+=size;
    }
    return result;
  }).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));
  a.download='ManiMiro-afspraak.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export async function pushActive(api){
  try{
    const registration=await navigator.serviceWorker.getRegistration('./salon.html');
    const sub=await registration?.pushManager?.getSubscription();
    return !!sub&&(await api('/device',{endpoint:sub.endpoint,enabled:null})).active;
  }catch{return false}
}
export async function enablePush(api){
  if(!('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window))throw Error();
  if(await Notification.requestPermission()!=='granted')throw Error();
  const {key}=await api('/push-key');
  await navigator.serviceWorker.register('./appointment-sw.js');
  const r=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,12000))]);
  const serverKey=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:serverKey});
  try{await api('/device',{endpoint:sub.endpoint,enabled:true})}
  catch(err){await sub.unsubscribe();throw err}
}
export async function disablePush(api){
  const r=await navigator.serviceWorker.getRegistration('./salon.html');
  const sub=await r?.pushManager.getSubscription();
  if(!sub)return;
  await api('/device',{endpoint:sub.endpoint,enabled:false});
  await sub.unsubscribe();
}
