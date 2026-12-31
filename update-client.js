const btn=document.querySelector('#install'), msg=document.querySelector('#msg');
btn.onclick=async()=>{
 btn.disabled=true;
 msg.textContent='Checking the latest release…';
 try{
  const request=async path=>{
   const r=await fetch(path,{cache:'no-store'});
   if(!r.ok)throw Error();
   const version=(await r.text()).match(/<small>(v\d+\.\d+)<\/small>/);
   if(!version)throw Error();
   return version[1];
  };
  const latest=(await (await fetch('/release.txt',{cache:'no-store'})).text()).trim();
  if('serviceWorker' in navigator){
   const reg=await navigator.serviceWorker.getRegistration('/');
   if(reg){
    await reg.update();
    let sent=false;
    for(let i=0;i<100;i++){
     if(reg.waiting&&!sent){reg.waiting.postMessage('apply-update');sent=true}
     if(!reg.installing&&!reg.waiting&&reg.active?.state==='activated')break;
     await new Promise(r=>setTimeout(r,200));
    }
   }
  }
  if(await request('/')!==latest)throw Error();
  msg.textContent=latest+' is ready. Open ZadList below.';
 }catch{msg.textContent='Update not confirmed. Check your connection, close all other ZadList windows and try again. Do not clear site data.'}
 finally{btn.disabled=false}
};
