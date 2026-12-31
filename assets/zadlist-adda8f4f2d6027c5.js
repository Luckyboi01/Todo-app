(()=>{
 if(location.origin!=='https://zadlist.netlify.app')return;
 const slot=document.querySelector('[data-sponsor]'), id='G-43D8SCHE31';
 function allowed(key){
  try{return localStorage.getItem('zadlist.'+key)==='yes'}catch{return false}
 }
 const isolated='https://6b36893459f09e43cfeb6e8e--zadlist.netlify.app';
 let failed=false,near=!('IntersectionObserver' in window),timer;
 if(slot&&!near){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){near=true;observer.disconnect();ads()}
  },{rootMargin:'350px 0px'});
  observer.observe(slot);
 }
 function fail(){failed=true;ads()}
 addEventListener('message',event=>{
  const frame=slot?.querySelector('iframe');
  if(!frame||event.source!==frame.contentWindow)return;
  const native=slot.dataset.sponsor==='native';
  if(event.origin!==(native?isolated:'null'))return;
  if(event.data==='ad-failed')return fail();
  if(!native)return;
  if(event.data==='native-ready'&&allowed('ads'))frame.contentWindow.postMessage('native-start',isolated);
  if(Number.isFinite(event.data?.height)&&event.data.height>5){
   clearTimeout(timer);
   frame.style.height=Math.min(600,event.data.height)+'px';
   slot.style.minHeight='0';
  }
 });
 function ads(){
  if(!slot)return;
  const type=slot.dataset.sponsor,native=type==='native';
  const show=!failed&&allowed('ads')&&(native||innerWidth>=320);
  slot.hidden=!show;
  if(!show){clearTimeout(timer);slot.replaceChildren();return}
  if(!near||slot.childElementCount)return;
  const frame=document.createElement('iframe');
  frame.title='Advertisement';
  frame.sandbox='allow-scripts allow-popups'+(native?' allow-same-origin':'');
  frame.referrerPolicy='no-referrer';
  frame.src=native?isolated+'/native-unit.html':'/ad-frame/rectangle/';
  if(native)timer=setTimeout(fail,20000);
  slot.append(frame);
 }
 ads();
 if(slot?.dataset.sponsor==='rectangle')matchMedia('(min-width:320px)').addEventListener('change',ads);
 addEventListener('pageshow',ads);
 addEventListener('storage',e=>{
  if(e.key&&!['zadlist.ads','zadlist.metrics'].includes(e.key))return;
  ads();
  if(!allowed('metrics'))window['ga-disable-'+id]=true;
 });
 if(!id||navigator.globalPrivacyControl||!allowed('metrics'))return;
 window.dataLayer=[];
 function track(){window.dataLayer.push(arguments)}
 const path=document.querySelector('link[rel=canonical]').href;
 track('js',new Date());
 track('config',id,{page_location:path,page_title:document.title,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false});
 if(slot?.dataset.sponsor==='rectangle')track('event','guide_opened',{guide_id:new URL(path).pathname.split('/')[2]});
 const tag=document.createElement('script');
 tag.async=true;tag.referrerPolicy='no-referrer';
 tag.src='https://www.googletagmanager.com/gtag/js?id='+id;
 document.head.append(tag);
})();
