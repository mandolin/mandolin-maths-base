'use strict';
importScripts('../cubes-core.js?v=20261215-w3','../cubes-general.js?v=20261215-w3');
async function loadEngine(progress){
 const {createEngine}=await import('./engine.mjs?v=1');
 const response=await fetch('./rusqsieve.wasm?v=050');
 if(!response.ok)throw Error('wasm');
 const bytes=await response.arrayBuffer();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!=='6d1e0cc21c32036353f7f5b33ac53e620a8cef00ab713f7c8aa4074344527d23')throw Error('digest');
 return createEngine(await WebAssembly.compile(bytes),progress);
}
self.onmessage=async event=>{
 try{
  const P=event.data,n=P.length;
  if(!Array.isArray(P)||n<6||n>120||P.some(x=>typeof x!=='bigint')||CubeMath.C(P))throw Error('invalid');
  let last=0,active='',stage=0;
  const engine=await loadEngine((phase,stats,bits)=>{
   const now=Date.now();
   if(now-last>175||phase==='siqs'&&active!==phase){
    last=now;active=phase;self.postMessage({type:'progress',phase,stage,stats,bits});
   }
  });
  globalThis.CubeSplitter=engine;
  for(;stage<=2;stage++){
   engine.start(stage);
   const d=(n>=10&&CubeGeneral.search(P))||CubePair.search(P);
   if(d){
    if(String(CubeMath.run(d))!==String(P))throw Error('mismatch');
    self.postMessage({type:'answer',d,stage,stats:engine.stats});return;
   }
  }
  self.postMessage({type:'answer',d:null,stats:engine.stats});
 }catch(e){self.postMessage({type:'error',error:String(e.message).slice(0,95)})}
};
