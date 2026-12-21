'use strict';
const CACHE_NAME='cantor-hours-v184';
const SCOPE=new URL(self.registration.scope);
const urlFor=name=>new URL(name,SCOPE).href;
const CORE=['index.html','manifest.json','apple-touch-icon.png','icon-512.png','icon-512.png?v=15'];
const allowed=new Set(CORE.map(urlFor));
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(CORE.map(name=>new Request(urlFor(name),{cache:'reload'})));
 })());
 // Do not skip waiting while a user is working in another version.
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  // Remove only known older Cantor Hours caches, never localStorage or user data.
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>/^cantor-hours-v\d+$/.test(k)&&k!==CACHE_NAME).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==SCOPE.origin||!u.pathname.startsWith(SCOPE.pathname))return;
 const isAppNav=req.mode==='navigate'&&(u.pathname===SCOPE.pathname||u.pathname===new URL('index.html',SCOPE).pathname);
 if(!isAppNav&&!allowed.has(u.href))return;
 event.respondWith((async()=>{
  const key=isAppNav?urlFor('index.html'):u.href;
  const cache=await caches.open(CACHE_NAME);
  try{
   const res=await fetch(req,{cache:'no-cache'});
   if(res.ok&&!res.redirected){try{await cache.put(key,res.clone())}catch(e){console.warn('Cache write failed',e)}return res}
   const saved=await cache.match(key);return saved||res;
  }catch(e){
   return await cache.match(key)||new Response('Cantor Hours is not yet available offline.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }
 })());
});
