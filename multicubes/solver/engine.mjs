// Optional factor splitter for integral cube recovery. Each answer is checked
// with the host BigInt. Only one Wasm instance is used per dedicated worker.
import {putString,putBytes,bytesToBigInt,takePacket} from './abi.js';
import {isPrime} from './numtheory.js';
export function createEngine(module,notify=()=>{}){
 if(WebAssembly.Module.imports(module).length!==0)throw Error('unexpected imports');
 const x=new WebAssembly.Instance(module,{}).exports;
 if(x.qs_abi_version()!==6)throw Error('expected rusqsieve 0.5, ABI 6');
 const max=x.qs_max_input_bits(),sieveMax=x.qs_max_siqs_bits();
 function input(n,fn){
  const a=putString(x,String(n));
  try{return fn(a.ptr,a.len)}finally{x.qs_dealloc(a.ptr,a.len,1)}
 }
 function checked(n,a){
  const f=a&&a.length?bytesToBigInt(a):null;
  if(f===null)return null;
  if(f<=1n||f>=n||n%f!==0n)throw Error('invalid factor');return f;
 }
 const rho=(n,budget=65536)=>checked(n,input(n,(a,b)=>takePacket(x,x.qs_rho(a,b,budget,1,3),12)));
 const ecm=(n,curves=5,b1=700,b2=12000)=>checked(n,input(n,(a,b)=>takePacket(x,x.qs_ecm(a,b,b1,b2,curves,32771,0),13)));
 function siqs(n,cap=120){
  if(n.toString(2).length>sieveMax)return null;
  const c=input(n,(a,b)=>x.qs_coord_new(a,b));if(!c)return null;
  let w=0;
  try{
   w=input(n,(a,b)=>x.qs_worker_prepare(a,b));if(!w)return null;
   let goal=x.qs_coord_target(c),end=Math.min(cap,x.qs_coord_family_budget(c));
   for(let i=0;i<end;){
    const step=Math.min(2,end-i);
    const packet=takePacket(x,x.qs_worker_sieve(w,i,step),10);
    if(!packet)return null;i+=step;
    const a=putBytes(x,packet);let current;
    try{current=x.qs_coord_submit(c,a.ptr,a.len)}finally{x.qs_dealloc(a.ptr,a.len,1)}
    if(current>=goal){
     const factor=checked(n,takePacket(x,x.qs_coord_extract(c),11));if(factor)return factor;
     goal=current+Math.max(64,Math.ceil(goal/20));
    }
   }
   return null;
  }finally{if(w)x.qs_worker_free(w);x.qs_coord_free(c)}
 }
 const seen=new Map(),primality=new Map(),stats={candidates:0,splits:0,rho:0,ecm:0,siqs:0,largest:0};
 let level=0;
 function prime(n){if(!primality.has(n))primality.set(n,isPrime(n));return primality.get(n)}
 function split(n){
  const bits=n.toString(2).length;
  if(bits>max)return null;
  const v=seen.get(n);if(v&&(v.f||v.level>=level))return v.f;
  stats.candidates++;stats.largest=Math.max(bits,stats.largest);
  const methods=level===0?['rho']:level===1?['rho','ecm']:['rho','ecm','siqs'];
  let f=null;
  for(const phase of methods){
   if(phase==='siqs'&&(bits>196||bits<68))continue;
   stats[phase]++;notify(phase,stats,bits);
   f=phase==='rho'?rho(n,[4096,65536,262144][level]):phase==='ecm'?ecm(n,level===1?4:12):siqs(n,300);
   if(f){stats.splits++;break}
  }
  seen.set(n,{level,f});
  return f;
 }
 return {rho,ecm,siqs,split,prime,stats,limits:[max,sieveMax],start(i){level=i}};
}
