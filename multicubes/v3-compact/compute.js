"use strict";
const last=(x)=>x[x.length-1];
const D=(x,limit=20000)=>{if(typeof x!=="string"||x.length>limit||!/^(?:0|-?[1-9][0-9]*)$(?![\s\S])/.test(x))throw Error("Use canonical decimal integer strings.");return BigInt(x)};
const vec=(a,n,f=D)=>{if(!Array.isArray(a)||a.length!==n)throw Error("Wrong array length.");return a.map(x=>f(x))};
const sm=(x,a,b)=>{if(!Number.isSafeInteger(x)||x<a||x>b)throw Error("Invalid small integer index.");return x;};
const orderFor=(a,n)=>{let o=vec(a,n,x=>sm(x,0,n-1));if(new Set(o).size!==n)throw Error("Invalid coordinate permutation.");return o;};
const rem=(x,d)=>(x%d+d)%d;
const z=n=>Array(n).fill(0n);
const e48=()=>[...z(47),1n];
function expand6(x){
 let a=[];
 for(let j=0;j<6;j++){let v=x.slice(102*j,102*(j+1));a.push(...v.slice(0,89),...e48(),...v.slice(89,99),...z(5),...v.slice(99));}
 return [...a,...x.slice(612)];
}
function expand7(x){
 let a=[],start=0,j=0;
 for(const off of [14,196]){
  let k=off-start;a.push(...x.slice(j,j+k));j+=k;
  a.push(...x.slice(j,j+94),...e48(),...x.slice(j+94,j+106),0n,0n,x[j+106]);j+=107;start=off+157;
 }
 return [...a,...x.slice(j)];
}
const SCHEMA="multicubes-v3.0";
const atlas=n=>n===6?"zero-cubes-v3/c6-619-r1":"zero-cubes-v3/c7-311-r1";
function evaluate(c){
 const n=c?.n; if(n!==6&&n!==7)throw Error("This calculator supports six or seven terms.");
 if(c.schema!==SCHEMA||c.atlas_id!==atlas(n)||c.chart!==0)throw Error("Wrong certificate version or family.");
 const p=vec(c.parameters,n===6?619:311),b=vec(c.label?.b,p.length-1),g=last(p),o=orderFor(c.label?.order,n);
 const l=c.label, en=n===6?expand6:expand7, zeros=en(z(b.length));
 let d,mod,signs,i,j,L,c0,sign,signL;
 if(n===6){
  i=sm(l.i,0,30);j=sm(l.j,0,22);d=mod=2n**BigInt(i)*3n**BigInt(j);
  signs=vec(l.signs,6,s=>sm(s,-1,1));
 }else{
  L=D(l.L);c0=D(l.c0);if(L<1n||c0<1n)throw Error("Both moduli must be positive.");
  sign=BigInt(sm(l.sign,-1,1));signL=BigInt(sm(l.signL,-1,1));if(!sign||!signL)throw Error("Signs must be ±1.");
  d=mod=L*c0;
 }
 if(b.some(x=>x<0n||x>=d))throw Error("Noncanonical residue.");
 const base=en(b).map(x=>rem(x,mod));
 const u=en(p.slice(0,-1)).map((x,k)=>x-zeros[k]+zeros[k]/d);
 const out=n===6?self.mcCore6({signs,i,j,residues:base,order:o,u,g}).output:
   self.mcCore7({L,c:c0,sign,signL,order:o,b:base,u,scale:g}).out;
 if(out.length!==n||out.some(x=>typeof x!=="bigint")||out.reduce((a,x)=>a+x**3n,0n)!==0n)throw Error("Exact cubic identity failed.");
 return {...c,expected:out.map(String)};
}
function replay(c){
 const v=vec(c?.expected,c?.n||0,x=>{D(x,1000000);return x;});
 const r=evaluate(c);
 if(r.expected.some((x,i)=>x!==v[i]))throw Error("Replay did not match the ordered tuple.");
 return r;
}
if(typeof module!=="undefined")module.exports={evaluate,replay,expand6,expand7,SCHEMA,atlas};
else{
 importScripts("core6.js","core7.js");
 self.onmessage=({data})=>{const {id,operation,payload}=data||{};
  try{if(!["forward","verify"].includes(operation))throw Error("Only forward and certificate replay are implemented.");
   const r=operation==="verify"?replay(payload):evaluate(payload);
   self.postMessage({id,ok:true,certificate:r});
  }catch(e){self.postMessage({id,ok:false,error:String(e?.message||e)});}
 };
}
