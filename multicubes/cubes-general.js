// Preprint v1.1, §8.1–8.2, equations (14)–(15) with b = 0, M = 1.
// Compact variant omits the permutation gates on the odd block.
// All operations on mathematical inputs use signed BigInt.
(function(){
'use strict';
const check=b=>{if(!b)throw new Error('invalid')};
const limit=(1n<<16384n)-1n;
const bounded=x=>{if(x>limit||x< -limit)throw new Error('budget');return x};
const C=x=>x.reduce((z,a)=>z+a*a*a,0n);
const B=(x,y)=>x.reduce((z,a,i)=>z+a*a*y[i],0n);
const scale=(x,k)=>x.map(u=>bounded(u*k));
function sec(P,A){
 const d=B(A,P),h=B(P,A);
 return P.map((x,i)=>bounded(d*x-h*A[i]));
}
function tangent(X,V){
 const h=3n*B(X,V),f=C(X);
 return X.map((x,i)=>bounded(h*x-f*V[i]));
}
function layout(n){
 const k=n-8;
 return [[4,4,k],[2,2,4,k],[2,2,2,2,k]];
}
function names(n,kind){
 check(Number.isInteger(n)&&n>=12&&n<=120&&['general','compact'].includes(kind)&&(kind==='general'||n%2));
 if(cache?.n===n&&cache?.kind===kind)return cache;
 const groups=[],labels=[],zeroBlocks=[];
 const fillK=(size,prefix)=>{
  for(let i=1;i<size;i++)for(let j=i+1;j<=size;j++)labels.push(prefix+'K['+i+','+j+']');
 };
 layout(n).forEach((row,j)=>{
  const layer=['A','A′','V'][j],start=labels.length;
  row.forEach((k,b)=>{
   const prefix=layer+(b+1)+'·';
   if(k===2){labels.push(prefix+'t');return}
   if(!(k%2)){
    for(let i=1;i<=k;i++)labels.push(prefix+'x'+i);
   }else{
    const m=(k-1)/2;
    for(let i=1;i<=m;i++)labels.push(prefix+'b'+i);
    for(let i=1;i<=m;i++)labels.push(prefix+'x'+i);
    labels.push(prefix+'z');fillK(m,prefix);
    if(kind==='general'){
     for(let r=1;r<=k;r++)for(let i=1;i<k;i++){
      labels.push(prefix+'a['+r+','+i+']',prefix+'b['+r+','+i+']');
     }
     zeroBlocks.push(labels.length);
    }
   }
   labels.push(prefix+'t');
  });
  groups.push([layer,labels.length-start]);
 });
 let pos=labels.length;fillK(n,'');groups.push(['K',labels.length-pos]);
 cache={n,kind,groups,labels,zeroBlocks};return cache;
}
let cache;
function run(s){
 const {n,kind,u,g}=s,info=names(n,kind);
 check(typeof g==='bigint'&&Array.isArray(u)&&u.length===info.labels.length);
 bounded(g);for(const x of u){check(typeof x==='bigint');bounded(x)}
 let p=0;
 function skew(v){
  const sq=v.map(x=>x*x),X=Array(v.length).fill(0n);
  for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){
   const k=u[p++];X[i]+=k*sq[j];X[j]-=k*sq[i];
  }
  return X.map(bounded);
 }
 function block(k){
  if(k===2){let t=u[p++];return [t,-t]}
  if(k%2===0){
   const x=u.slice(p,p+k);p+=k;
   const t=u[p++];if(!t)return Array(k).fill(0n);
   const F=C(x);let H=0n;
   for(let j=0;j<k;j+=2){let a=x[j],b=x[j+1];H+=(a-2n*b)*(a*a-a*b+b*b)}
   return x.map((v,i)=>bounded(t*(i%2?(H+F)*v-F*x[i-1]:H*v+F*x[i+1])));
  }
  const m=(k-1)/2,gates=kind==='general'?k*(k-1):0,end=p+k+m*(m-1)/2+2*gates;
  if(!u[end]){p=end+1;return Array(k).fill(0n)}
  for(let i=end-2*gates;i<end;i+=2)if(!u[i]&&!u[i+1]){p=end+1;return Array(k).fill(0n)}
  const b=u.slice(p,p+m);p+=m;const x=u.slice(p,p+m);p+=m;
  const z=u[p++],sums=skew(b),X=[],V=[];
  for(let i=0;i<m;i++){X.push(x[i],sums[i]-x[i]);V.push(b[i],-b[i])}
  X.push(z);V.push(0n);let Y=tangent(X,V);
  for(let j=0;j<gates;j++){
   const i=j%(k-1),a=u[p++],b=u[p++],A=Array(k).fill(0n);
   A[i]=a;A[i+1]=-a;
   let t=0;for(let h=0;h<k&&t<2;h++)if(h!==i&&h!==i+1){A[h]=t===0?b:-b;t++}
   Y=sec(Y,A);
   if(Y.every(v=>!v)){p=end+1;return Y}
  }
  check(p===end);return scale(Y,u[p++]);
 }
 const [A,A2,V]=layout(n).map(row=>row.flatMap(block));
 const X=skew(V);check(p===u.length);
 return scale(sec(sec(tangent(X,V),A2),A),g);
}
function preset(n,kind='general'){
 const info=names(n,kind);
 let s=2891+n;
 const next=()=>{s=(1664525*s+1013904223)>>>0;return BigInt((s>>>8)%5-2)};
 for(let trial=0;trial<50;trial++){
  const t=info.labels.map((v)=>v.endsWith('·t')?(next()||1n):next());
  // Neutralize exceptionally large odd blocks in this initial sample.
  // All entries of the other blocks and of the final skew matrix stay active.
  for(const k of info.zeroBlocks)t[k]=0n;
  const d={kind,n,u:t,g:1n},P=run(d);
  if(P.some(x=>x!==0n)&&P.filter(x=>x!==0n).length*4>=3*n)return d;
 }
 throw new Error('invalid');
}
globalThis.CubeGeneral={run,preset,groups:(n,k)=>names(n,k).groups,label:(n,k,i)=>names(n,k).labels[i]};
})();

