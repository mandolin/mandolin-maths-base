if(!globalThis.Secants)importScripts('../cubes-core.js?v=20261215-w3','../cubes-general.js?v=20261215-w3','../weights/weights.js?v=119','engine.js?v=119');
onmessage=e=>{
 try{
  const {op,mode,d,vector}=e.data,S=Secants;
  if(op==='edit'||op==='load'){
   const v=S.evaluate(d,op==='load');postMessage({done:true,item:{...d,vector:v}});return
  }
  const p=vector.map(S.read);
  let r=S.quick(p,mode==='long'?'any':mode);
  if(!r&&mode==='long')r=S.brute(p,m=>postMessage({progress:m}));
  postMessage({done:true,item:S.merge(r)||null});
 }catch(e){postMessage({error:e.message||'invalid'})}
};
