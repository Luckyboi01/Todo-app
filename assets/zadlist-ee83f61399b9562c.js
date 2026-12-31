(()=>{
 if(location.origin!=='https://zadlist.netlify.app')return;
 const slot=document.querySelector('[data-sponsor]'), id='G-43D8SCHE31';
 function allowed(key){
  try{return localStorage.getItem('zadlist.'+key)==='yes'}catch{return false}
 }
 let failed=false,near=!('IntersectionObserver' in window);
 if(slot&&!near){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){near=true;observer.disconnect();ads()}
  },{rootMargin:'350px 0px'});
  observer.observe(slot);
 }
 addEventListener('message',event=>{
  const frame=slot?.querySelector('iframe');
  if(frame && event.source===frame.contentWindow && event.origin==='null' && event.data==='ad-failed'){
   failed=true;ads();
  }
 });
 function ads(){
  if(!slot)return;
  const type=slot.dataset.sponsor;
  const show=!failed&&allowed('ads')&&(type==='native'||innerWidth>=320);
  slot.hidden=!show;
  if(!show){slot.replaceChildren();return}
  if(!near||slot.childElementCount)return;
  const frame=document.createElement('iframe');
  frame.loading='lazy';
  frame.title='Advertisement';
  frame.sandbox='allow-scripts allow-popups';
  frame.referrerPolicy='no-referrer';
  frame.src='/ad-frame/'+type+'/';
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
