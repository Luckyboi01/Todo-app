(()=>{
 const build=document.querySelector('#app-bundle').src,key='zadlist.failedBuild';
 let leaving=false;
 function rescue(){
  if(leaving)return;
  leaving=true;
  try{localStorage.setItem(key,build)}catch{}
  location.replace('/stable/');
 }
 try{
  if(new URLSearchParams(location.search).get('retry')==='1')localStorage.removeItem(key);
  if(localStorage.getItem(key)===build)return rescue();
 }catch{}
 document.querySelector('#app-bundle').addEventListener('error',rescue);
 window.addEventListener('error',e=>{
  if(e.filename===build&&!window.zadReady)rescue();
 });
 document.addEventListener('DOMContentLoaded',()=>{
  if(!window.zadReady)return rescue();
  document.querySelector('#rescue').remove();
 });
})();
