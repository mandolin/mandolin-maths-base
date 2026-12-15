// Wang Mite, multicubes v1.19 §§12, 27–28. Local exact arithmetic. Node / Web Worker.
(function(root){
"use strict";
const seq=n=>Array.from({length:n},(_,i)=>i),zero=n=>Array(n).fill(0n);
const abs=x=>x<0n?-x:x,mod=(x,m)=>(x%m+m)%m,mid=(x,m)=>mod(x+m/2n,m)-m/2n;
function check(x,s='invalid'){if(!x)throw Error(s)}
function gcd(a,b){while(b)[a,b]=[b,a%b];return abs(a)}
const content=x=>x.reduce(gcd,0n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0n),sq=x=>x*x;
function bez(v){
 let d=0n,l=[];
 for(let x of v){
  let i=1n,j=0n,k=0n,h=1n;
  while(x){let q=d/x;[d,x]=[x,d-q*x];[i,k]=[k,i-q*k];[j,h]=[h,j-q*h]}
  l=l.map(x=>x*i);l.push(j);
 }
 return d<0n?[-d,l.map(x=>-x)]:[d,l];
}
function inv(a,m){const [d,x]=bez([a,m]);check(d===1n);return mod(x[0],m)}
const jet=(b,s=0n)=>[[b,s]];
// Coefficients are (value at b, integral difference). Arithmetic is in Z[T].
function rings(M){
 const add=(x,y)=>[x[0]+y[0],x[1]+y[1]],neg=x=>[-x[0],-x[1]];
 const mul=([a,s],[b,t])=>[a*b,a*t+b*s+M*s*t];
 function trim(a){while(a.length>1&&!a.at(-1)[0]&&!a.at(-1)[1])a.pop();return a}
 const plus=(a,b)=>trim(seq(Math.max(a.length,b.length)).map(i=>add(a[i]||[0n,0n],b[i]||[0n,0n])));
 // Reduce intermediates modulo T*product_{j<=i}(T+d_j)^3.
 // The current remainder is divisible by (T+d_i)^3. After three
 // synthetic divisions it represents the quotient at the next precision.
 let modulus=null;
 function prepare(d){
  let f=[[0n,0n],[1n,0n]];
  for(const u of d)for(let j=0;j<3;j++)f=times(f,u);
  modulus=f
 }
 function shrink(d){for(let j=0;j<3;j++)modulus=drop(modulus,d)}
 function rem(t){
  if(!modulus)return trim(t);
  const n=modulus.length-1;
  for(let i=t.length-1;i>=n;i--){
   const c=t[i];
   if(c[0]||c[1])for(let j=0;j<n;j++)t[i-n+j]=add(t[i-n+j],neg(mul(c,modulus[j])));
   t.pop()
  }
  return trim(t)
 }
 function times(a,b){
  const z=Array.from({length:a.length+b.length-1},()=>[0n,0n]);
  for(let i=0;i<a.length;i++)if(a[i][0]||a[i][1])for(let j=0;j<b.length;j++)if(b[j][0]||b[j][1])z[i+j]=add(z[i+j],mul(a[i],b[j]));
  return rem(z);
 }
 // Exact synthetic division by T + d. Only multiplication and subtraction.
 function drop(a,d){
  if(a.length===1){check(a[0][0]===0n&&a[0][1]===0n,'remainder');return a}
  const q=a.slice(1);
  for(let i=q.length-2;i>=0;i--)q[i]=add(q[i],neg(mul(q[i+1],d)));
  check(add(a[0],neg(mul(q[0],d))).every(x=>x===0n),'remainder');return trim(q)
 }
 return {prepare,shrink,zero:jet(0n),one:jet(1n),three:jet(3n),add:plus,neg:x=>x.map(neg),mul:times,drop}
}
const integer={zero:0n,one:1n,three:3n,add:(a,b)=>a+b,neg:a=>-a,mul:(a,b)=>a*b};
function formulas(r){
 const {zero:z,one:o,three,add,neg,mul}=r, sq=x=>mul(x,x),cube=x=>mul(x,sq(x)),sub=(x,y)=>add(x,neg(y));
 const B=(a,b)=>a.reduce((s,x,i)=>add(s,mul(sq(x),b[i])),z);
 const V=(w,n)=>w.flatMap(x=>[x,neg(x)]).concat(Array(n-8).fill(z));
 const comb=(a,x,b,y)=>x.map((s,i)=>add(mul(a,s),mul(b,y[i])));
 const T=(a,x)=>comb(B(a,x),x,neg(B(x,a)),a);
 // Thirds of pair sums and singletons for the coefficientwise factor in §27.
 const thirds=new WeakMap();
 function G(x,v){
  const U=V(v,x.length),beta=B(x,U),a=comb(mul(three,beta),x,neg(B(x,x)),U);
  thirds.set(a,seq(4).map(j=>mul(beta,add(x[2*j],x[2*j+1]))).concat(x.slice(8).map(t=>mul(beta,t))));
  return a
 }
 function polar(a,b){
  const s=thirds.get(a),t=thirds.get(b);let sum=z;
  for(let j=0;j<4;j++){
   const x=a[2*j],y=b[2*j],h=s[j];
   sum=add(sum,add(mul(mul(h,sub(add(x,x),mul(three,h))),y),mul(sq(a[2*j+1]),t[j])))
  }
  for(let j=4;j<s.length;j++)sum=add(sum,mul(sq(three),mul(sq(s[j]),t[j])));
  return sum
 }
 function psi(t){
  let w=t.slice(0,4),s=[z,z,z,z],p=4;
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const u=t[p++];s[i]=add(s[i],mul(u,sq(w[j])));s[j]=sub(s[j],mul(u,sq(w[i])));
  }
  return G(s.flatMap((h,i)=>[t[10+i],sub(h,t[10+i])]).concat(t.slice(14)),w)
 }
 function identity(A){
  const a=sub(sq(A[1]),sq(A[3])),b=sub(sq(A[2]),sq(A[0]));
  return [o,o,z,z,add(a,b),z,z,z,z,z,a,neg(a),z,z].concat(Array(A.length-8).fill(z))
 }
 function F(n,k,t,normalized=false){
  let p=0;
  const take=len=>{p+=len;return t.slice(p-len,p)};
  const d=take(k).map(x=>x.concat([[1n,0n]])),A=[],W=[];
  const without=(j,i)=>d.slice(0,j).reduce((x,y,h)=>i===h?x:mul(x,y),o);
  if(k)r.prepare(d);
  let E=o;
  for(let j=0;j<k;j++){
   let data=take(n+6).map(a=>mul(a,E));
   for(let i=0;i<j;i++){
    const h=mul(t[p++],without(j,i)),c=cube(h),I=identity(A[i]);
    data=data.map((x,j)=>add(x,mul(I[j],j<10?h:c)));
   }
   A.push(psi(data));W.push(data.slice(0,4));E=mul(E,d[j])
  }
  let v=take(4).map(x=>mul(E,x)),R=take(n).map(x=>mul(E,x)),l=take(n);
  for(let i=0;i<k;i++){
   let e=without(k,i);
   v=comb(o,v,mul(e,t[p++]),W[i]);R=comb(o,R,mul(e,t[p++]),A[i])
  }
  check(p===t.length);const U=V(v,n),X=comb(B(U,l),R,neg(B(U,R)),l);
  let Z=G(X,v);
  for(let i=k-1;i>=0;i--){
   // Each quotient identity remains valid under the common shift d_i -> d_i+T.
   const drop=x=>r.drop(r.drop(r.drop(x,d[i][0]),d[i][0]),d[i][0]);
   if(!normalized)Z=T(A[i],Z).map(drop);
   else{
    const a=A[i],D=polar(a,Z),h=neg(polar(Z,a));
    const out=comb(D,Z,h,a).map(drop);
    thirds.set(out,comb(D,thirds.get(Z),h,thirds.get(a)).map(drop));Z=out
   }
   r.shrink(d[i][0]);
  }
  return Z.map(x=>x[0])
 }
 return {B,V,T,G,psi,comb,identity,F}
}
const {B,V,T,psi,comb,identity}=formulas(integer),C=x=>B(x,x);
const maxK=n=>5*Math.floor(n/2)+19,size=(n,k)=>k*(n+9)+k*(k-1)/2+2*n+4;
function upper(n){
 const a=BigInt(n),h=BigInt(maxK(n));let L=0n;
 for(let i=0n;i<h;i++)L=(1n+a*(a-1n))*(1000n*a**4n+20n*(6n*(L+4n)+6n)+20n);
 return (2048n*((L<<(h+2n))+1n))<<(h+3n)
}
function read(x){check(typeof x==='string'&&/^-?\d+$/.test(x));return BigInt(x)}
function evaluate(d,verify=true){
 const {format,n,k,order}=d,merged=format==='multicubes-1.19';check((merged||format==='multicubes-1.5')&&Number.isSafeInteger(n)&&n>=8&&n<=120&&Number.isInteger(k)&&k>=0&&k<=maxK(n));
 check(Array.isArray(order)&&order.length===n&&new Set(order).size===n&&order.every(i=>Number.isInteger(i)&&i>=0&&i<n));
 const M=read(d.M),b=d.b.map(read),u=d.u.map(read),g=read(d.g);
 check(M>0n&&BigInt(M.toString(2).length)<=upper(n)&&b.length===size(n,k)&&u.length===b.length&&b.every(x=>mid(x,M)===x));
 const original=merged?read(d.originalM):M;
 if(merged)check(k&&original>0n&&BigInt(original.toString(2).length)<=upper(n)&&original!==M&&reduced(original,k)===M);
 const F=formulas(rings(M)).F(n,k,b.map((x,i)=>jet(x,u[i])),merged),P=zero(n);
 let factor=1n;
 if(merged&&F.some(([x,y])=>x||y)){
  let e=(1n<<BigInt(k))-1n;for(let a=original/M;a>1n;a/=3n)e--;
  factor=3n**e
 }
 F.forEach(([x,s],i)=>{check(x%M===0n,'residue');P[order[i]]=g*factor*(x/M+s)});
 check(C(P)===0n,'cube');
 if(verify)check(Array.isArray(d.vector)&&d.vector.length===n&&d.vector.every((x,i)=>read(x)===P[i]),'mismatch');
 return P.map(String)
}
function reduced(M,k){
 let t=M,e=(1n<<BigInt(k))-1n;while(e&&t%3n===0n){t/=3n;e--}return t
}
function rebase(d,m){
 const t=d.u.map((x,i)=>read(x)*read(d.M)+read(d.b[i])),b=t.map(x=>mid(x,m));
 return {...d,M:String(m),b:b.map(String),u:t.map((x,i)=>String((x-b[i])/m))}
}
function merge(d){
 if(!d||d.format!=='multicubes-1.5'||!d.k)return d;
 const m=reduced(read(d.M),d.k);if(m===read(d.M))return d;
 const q={...rebase(d,m),format:'multicubes-1.19',originalM:d.M};evaluate(q);return q
}
function expand(d){
 if(d.format!=='multicubes-1.19')return d;
 const q=rebase(d,read(d.originalM));delete q.originalM;q.format='multicubes-1.5';evaluate(q);return q
}
function record(P,k,t,order,M,g){
 const n=P.length,b=t.map(x=>mid(x,M));
 const d={format:'multicubes-1.5',n,k,order,M:String(M),b:b.map(String),u:t.map((x,i)=>String((x-b[i])/M)),g:String(g),vector:P.map(String)};
 evaluate(d);return d
}
const first=n=>[1n,1n,0n,0n,3n,-4n,0n,0n,0n,0n,1n,3n,4n,0n,...zero(n-8)];
function path(P,order,ts){
 const n=P.length,g=content(P)||1n,A=[],D=[],h=[];
 let Y=order.map(i=>P[i]/g);
 for(const t of ts){
  const a=psi(t),d=B(a,Y);if(!d)return;
  D.push(d);A.push(a);h.push(B(Y,a));Y=T(a,Y)
 }
 return {n,P,order,ts,g,A,D,h,Y}
}
// The CRT uses the full available common divisors, removing shared prime factors by repeated gcd.
function recover(p,v){
 if(!p||content(v)!==1n)return;
 const {n,P,order,ts,g,A,D,h,Y}=p,k=A.length,U=V(v,n),c=B(Y,U);
 if(!c||B(U,Y))return;
 const l=bez(U.map(sq))[1],d=[],coeff=[];
 if(k===1&&ts[0].slice(0,4).every((a,i)=>a===v[i])){
  const t=[D[0],...ts[0],...zero(4),...order.map(i=>P[i]/g),...l,1n,-h[0]];
  return record(P,1,t,order,(3n*c)**2n,g)
 }
 if(k===1&&content(ts[0].slice(0,4))===1n){
  const w=ts[0].slice(0,4),x=dot(bez(w)[1],v);
  const diff=comb(1n,v,-x,w),f=gcd(D[0],content(diff)),a=D[0]<0n?-f:f;
  const t=[a,...ts[0],...diff.map(z=>z/a),...order.map(i=>P[i]/g*(D[0]/a)),...l,x,-h[0]];
  return record(P,1,t,order,(3n*c)**2n*(D[0]/a)**3n,g)
 }
 const prod=x=>x.reduce((s,b)=>s*b,1n);
 for(let i=0;i<k;i++){
  const w=ts[i].slice(0,4),I=identity(A[i]),[dw,sw]=bez(w),[da,sa]=bez(A[i]);
  let f=abs(D[i]);
  for(let j=i+1;j<k;j++)for(let e=0;e<I.length;e++)f=gcd(f,ts[j][e]-I[e]);
  for(const [a,b] of [[w,v],[A[i],Y]])for(let j=0;j<a.length&&f>1n;j++)for(let e=0;e<j&&f>1n;e++)f=gcd(f,a[j]*b[e]-a[e]*b[j]);
  const m=dw*da*prod(D.filter((x,j)=>i!==j));
  for(let r=gcd(m,f);r>1n;r=gcd(m,f))f/=r;
  d.push(D[i]>0n?f:-f);
  coeff.push([mod(dot(sw,v)*inv(dw,f),f),mod(dot(sa,Y)*inv(da,f),f)])
 }
 const s=d.slice(),divide=(t,e)=>t.map(x=>{check(x%e===0n);return x/e});
 let E=1n;
 for(let j=0;j<k;j++){
  let r=ts[j].slice(),zs=[];
  for(let i=0;i<j;i++){
   const e=E/d[i],z=inv(e,abs(d[i])),I=identity(A[i]);zs.push(z);
   r=r.map((x,j)=>x-I[j]*(e*z)**(j<10?1n:3n));
  }
  s.push(...divide(r,E),...zs);E*=d[j];
 }
 let R=Y.slice(),v0=v.slice(),pairs=[];
 for(let i=0;i<k;i++){
  const e=E/d[i],f=abs(d[i]),z=inv(e,f),x=mod(z*coeff[i][0],f),y=mod(z*coeff[i][1],f);
  pairs.push(x,y);R=comb(1n,R,-e*y,A[i]);v0=comb(1n,v0,-e*x,ts[i].slice(0,4))
 }
 s.push(...divide(v0,E),...divide(R,E),...l,...pairs);
 const M=(3n*c)**(1n<<BigInt(k))*prod(D.map((x,i)=>(x/d[i])**(3n<<BigInt(i))));
 if(BigInt(abs(M).toString(2).length)>upper(n))return;
 return record(P,k,s,order,abs(M),M>0n?g:-g)
}
function solve4(p,H=7,prefer=false){
 if(!p)return;
 const s=seq(4).map(i=>p.Y[2*i]+p.Y[2*i+1]);
 if(s.every((a,j)=>!a||p.Y[2*j]===p.Y[2*j+1]))return;
 const table=new Map;
 for(let a=0n;a<=H;a++)for(let b=0n;b<=H;b++){
  const q=a*a*s[0]+b*b*s[1];
  if(!table.has(q))table.set(q,[]);
  table.get(q).push([a,b])
 }
 for(let c=0n;c<=H;c++)for(let d=0n;d<=H;d++){
  const rows=table.get(-s[2]*c*c-s[3]*d*d);if(!rows)continue;
  for(const [a,b] of rows){
   const v=[a,b,c,d];if(content(v)!==1n)continue;
   for(let i=-1;i<4;i++){
    if(i>=0&&!v[i])continue;
    const w=v.map((x,j)=>i===j?-x:x);
    if(prefer&&gcd(p.D[0],content([w[0]-w[1],w[2],w[3]]))<3n)continue;
    const r=recover(p,w);if(r)return r
   }
  }
 }
}
function canonical(P){
 const a=seq(P.length).filter(i=>P[i]);
 if(a.length<3)return seq(P.length);
 const i=a[0],j=a[1],k=a[2],z=P[i]*P[j]>0n?[i,j,k]:P[i]*P[k]>0n?[i,k,j]:[j,k,i];
 const rest=seq(P.length).filter(i=>!z.includes(i));
 return [z[0],z[1],...rest.slice(0,2),z[2],...rest.slice(2)]
}
function quick(P,mode='any'){
 const n=P.length;check(n>=8&&n<=120&&C(P)===0n,'cube');
 if(!content(P)&&mode==='any')return record(P,0,zero(size(n,0)),seq(n),1n,1n);
 if(root.WeightLab&&(mode==='any'||mode==='zero'||mode==='lll')){
  const hit=root.WeightLab.invert(P);
  if(hit.t){
   const y=root.WeightLab.evaluate(n,hit.t),v=y.v,l=bez(V(v,n).map(sq))[1];
   const r=record(P,0,[...v,...y.X,...l],seq(n),1n,hit.t.at(-1));
   return r
  }
  if(mode==='lll')return
 }
 if(mode==='locked'){
  const t=[1n,1n,0n,0n,3n,0n,0n,0n,0n,0n,1n,-1n,0n,0n,...zero(n-8)];
  const p=path(P,seq(n),[t]);
  return solve4(p,32,true)||solve4(p,32)
 }
 const w=[1n,1n,0n,0n],t=first(n),ts=mode==='two'?[t,identity(psi(t))]:[t];
 if(mode==='any'||mode==='zero'){
  if(n<=9&&root.CubePair){
   const d=root.CubePair.search(P,0);
   if(d&&d.kind==='paired'){
    const v=d.b.slice(0,4).map((x,i)=>x+d.M*d.u[i]);
    const r=recover(path(P,d.order,[]),v);if(r)return r
   }
  }
  if(P.filter(Boolean).length===2){
   const o=seq(n).filter(i=>P[i]),b=seq(n).filter(i=>!P[i]);
   const r=recover(path(P,[o[0],b[0],o[1],...b.slice(1)],[]),w);if(r)return r
  }
 }
 let seed=18793;
 for(let i=0;i<200;i++){
  const order=seq(n);
  if(i)for(let j=n-1;j>0;j--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const h=seed%(j+1);[order[j],order[h]]=[order[h],order[j]]}
  if(mode==='any'||mode==='zero'){
   const r=solve4(path(P,order,[]),i===0?18:5);if(r)return r
  }
  if(mode!=='zero'){
   const a=path(P,order,ts);
   const r=recover(a,w)||solve4(a,5);if(r)return r;
   if(mode==='any'&&i<30){
    const t0=t.slice();t0[4]=BigInt(i%7-3);t0[5]=BigInt((i%9)-4);
    const q=solve4(path(P,order,[t0]),9);if(q)return q
   }
  }
 }
}
function brute(P,emit){
 const n=P.length,o=canonical(P);let tried=0n;
 for(let H=1n;;H++){
  for(let k=0;k<=maxK(n)&&k<=H;k++){
   const a=Array(4+k*(n+6)).fill(-H);
   for(;;){
    if(++tried%100000n===0n)emit({step:k,height:String(H),tried:String(tried)});
    if((k===Number(H)||H===1n||a.some(x=>abs(x)===H))&&content(a.slice(0,4))===1n){
     const ts=seq(k).map(i=>a.slice(4+i*(n+6),4+(i+1)*(n+6)));
     const ans=recover(path(P,o,ts),a.slice(0,4));if(ans)return ans;
    }
    let i=0;while(i<a.length&&a[i]===H){a[i]=-H;i++}
    if(i===a.length)break;a[i]++;
   }
  }
 }
}
root.Secants={merge,expand,rebase,reduced,size,upper,maxK,evaluate,path,recover,quick,brute,C,read,psi,identity,first};
if(typeof module!=='undefined')module.exports=root.Secants;
})(globalThis);
