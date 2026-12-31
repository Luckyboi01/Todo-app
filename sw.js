// Only shipped app files enter the cache. No task data, user URLs or external requests.
const VERSION='zadlist-static-e68ea5db4e0ce52e';
const files=["/","/guides/index.html","/about/index.html","/privacy/index.html","/assets/zadlist-4af14861b97f2279.css","/assets/zadlist-af3d6c7d2cec90df.css","/assets/zadlist-c5bce4f608a6860d.js","/alpine.svg","/android-chrome-192x192.png","/android-chrome-512x512.png","/apple-touch-icon.png","/dm-sans.woff2","/favicon-16x16.png","/favicon-32x32.png","/favicon.ico","/favicon.png","/moon.svg","/site.webmanifest","/sunset.svg"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('zadlist-static-')&&name!==VERSION)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==location.origin)return;
 let path=url.pathname;
 if(path==='/index.html')path='/';
 if(/^\/(guides|privacy|about)\/?$/.test(path))path=path.replace(/\/?$/,'/index.html');
 if(!files.includes(path))return;
 event.respondWith((async()=>{
  const cached=await caches.open(VERSION).then(cache=>cache.match(path)).catch(()=>null);
  // Pretty URLs can redirect index.html to a directory. Navigation responses
  // must not carry a cached redirect chain in manual redirect mode.
  if(cached?.redirected&&event.request.mode==='navigate'){
   return new Response(cached.body,{status:cached.status,statusText:cached.statusText,headers:cached.headers});
  }
  return cached||fetch(event.request);
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const app=pages.find(p=>['/','/index.html'].includes(new URL(p.url).pathname));
  return app?app.focus():self.clients.openWindow('/');
 })());
});
