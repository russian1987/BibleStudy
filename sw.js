const root = self.registration.scope
const name = 'abide-biblestudy-v1'
const files = ['index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'].map(path => new URL(path,root).href)
self.addEventListener('install',event => event.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event => event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('abide-biblestudy-') && key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const url=new URL(request.url)
 url.search='';url.hash=''
 const key=url.href===root?files[0]:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  let response
  try{response=await fetch(request,{cache:'no-cache'})}
  catch(error){return (await caches.match(key,{cacheName:name}))||Response.error()}
  if(response.ok && !response.redirected){
   try{await (await caches.open(name)).put(key,response.clone())}catch{}
  }
  return response
 })())
})
