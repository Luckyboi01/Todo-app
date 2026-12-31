// Only shipped app files enter the cache. No task data, user URLs or external requests.
const VERSION='zadlist-static-df21a13697fa82c4';
const files=["/guides/day/index.html","/guides/study/index.html","/guides/errands/index.html","/guides/morning/index.html","/guides/start/index.html","/guides/exam/index.html","/guides/week/index.html","/guides/home/index.html","/guides/work/index.html","/guides/play/index.html","/","/stable/index.html","/guides/index.html","/about/index.html","/privacy/index.html","/assets/zadlist-28627359d1ce72d6.css","/assets/zadlist-6001b46c90232039.css","/assets/zadlist-8e711c48d42d1642.css","/assets/zadlist-adda8f4f2d6027c5.js","/assets/zadlist-c97d2670d5fdf7c2.js","/assets/zadlist-caacf55d33d27599.js","/assets/zadlist-cff9d7b7fc708b9e.js","/alpine.svg","/android-chrome-192x192.png","/android-chrome-512x512.png","/apple-touch-icon.png","/bloom.svg","/dm-sans.woff2","/favicon-16x16.png","/favicon-32x32.png","/favicon.ico","/favicon.png","/moon.svg","/sea.svg","/site.webmanifest","/sunset.svg"];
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
 if(path.startsWith("/guides/")&&path.endsWith("/"))path+="index.html"; if(/^\/(stable|guides|privacy|about)\/?$/.test(path))path=path.replace(/\/?$/,'/index.html');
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
self.addEventListener('message',event=>{
 if(event.data==='apply-update'&&event.source?.type==='window'&&new URL(event.source.url).origin===location.origin)event.waitUntil(self.skipWaiting());
});
