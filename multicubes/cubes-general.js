// Preprint v1.2 §§8–9. A fixed label is compiled by the difference product (15).
// All coordinates, branch constants and editable inputs stay in BigInt.
(function(){
'use strict';
const check=x=>{if(!x)throw Error('invalid')};
const {C,B,gcd,abs,content}=CubeMath;
const seq=n=>Array.from({length:n},(_,i)=>i);
const zero=n=>Array(n).fill(0n);
const rr=(x,M)=>((x+M/2n)%M+M)%M-M/2n;
// Every exponent in L1, L2 and c* is positive, and p0 > 997.
let low=1n;for(let p=2;p<=997;p++){let i=2;while(i*i<=p&&p%i)i++;if(i*i>p)low*=BigInt(p)}
function inside(reg,M){
 if(!Array.isArray(reg)||reg.length!==4||!reg.every(v=>typeof v==='bigint'&&abs(v)<=42n*low*low))return false;
 const [d,f,c,e]=reg;
 return !!d&&f>0n&&f<=low*low&&!!c&&abs(c)<=low&&e>0n&&c%e===0n&&M===(3n*e**6n*c)**4n*f**6n*abs(d)**3n;
}
function layout(n){
 const k=n-8;
 if(n<12)return [[-6,n-6],[2,2,2,n-6],[2,2,2,2,2]];
 return [[4,4,k],[2,2,4,k],[2,2,2,2,k]];
}
let cache;
function names(n,mode){
 const kind=mode==='atlas'?'general':mode;
 check(Number.isInteger(n)&&n>=10&&n<=120&&['general','compact'].includes(kind)&&(kind==='general'||n%2));
 if(cache?.n===n&&cache?.kind===kind)return cache;
 const groups=[],labels=[],zeroBlocks=[];
 const fillK=(size,prefix)=>{
  for(let i=1;i<size;i++)for(let j=i+1;j<=size;j++)labels.push(prefix+'K['+i+','+j+']');
 };
 layout(n).forEach((row,j)=>{
  const layer=['A','A′','V'][j],start=labels.length;
  row.forEach((k,b)=>{
   const prefix=layer+(b+1)+'·';
   if(k===-6){for(const a of ['x','y','z','t','u'])labels.push(prefix+a);return}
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
 cache={n,kind,groups,labels,zeroBlocks,offset:pos};return cache;
}
// With a label every wire is (constant, polynomial difference).
// Only the constant inputs are checked and divided by M.
function evaluate(s,centersOnly=false){
 const {n,kind,u,g}=s,info=names(n,kind),jet=kind==='atlas',M=jet?s.M:1n;
 const N=centersOnly?info.offset:info.labels.length;
 check(typeof g==='bigint'&&Array.isArray(u)&&u.length===N);
 if(jet){
  check(inside(s.reg,M)&&s.b.length===N&&s.b.every(v=>typeof v==='bigint'&&v===rr(v,M)));
  check(s.order.length===n&&new Set(s.order).size===n&&s.order.every(i=>Number.isInteger(i)&&i>=0&&i<n));
 }
 const limit=(1n<<(jet?65536n:16384n))-1n;
 const keep=v=>{if(v>limit||v< -limit)throw Error('budget');return v};
 const val=v=>jet?[v,0n]:v;
 const add=jet?((x,y)=>[keep(x[0]+y[0]),keep(x[1]+y[1])]):((x,y)=>keep(x+y));
 const sub=jet?((x,y)=>[keep(x[0]-y[0]),keep(x[1]-y[1])]):((x,y)=>keep(x-y));
 const mul=jet?((x,y)=>[keep(x[0]*y[0]),keep(x[0]*y[1]+x[1]*y[0]+M*x[1]*y[1])]):((x,y)=>keep(x*y));
 const nz=x=>jet?x[0]||x[1]:x, O=val(0n);
 const sq=x=>mul(x,x),neg=x=>sub(O,x);
 const dot=(a,b)=>a.reduce((v,x,i)=>add(v,mul(sq(x),b[i])),O);
 const sec=(P,A)=>{const d=dot(A,P),h=dot(P,A);return P.map((x,i)=>sub(mul(d,x),mul(h,A[i])))};
 const tan=(X,V)=>{const h=mul(val(3n),dot(X,V)),f=dot(X,X);return X.map((x,i)=>sub(mul(h,x),mul(f,V[i])))};
 const z=u.map((v,i)=>{check(typeof v==='bigint');keep(v);return jet?[s.b[i],v]:v});
 let p=0;
 function skew(v){
  const r=v.map(sq),X=Array(v.length).fill(O);
  for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){
   const k=z[p++];if(!nz(k))continue;
   X[i]=add(X[i],mul(k,r[j]));X[j]=sub(X[j],mul(k,r[i]));
  }
  return X;
 }
 function block(k){
  if(k===-6){
   const [x,y,w,t,b]=z.slice(p,p+5);p+=5;
   return [[x,y,w],[y,w,x],[w,x,y]].flatMap(([a,c,d])=>{
     const h=mul(b,sub(sq(c),sq(d))),e=sub(mul(t,a),mul(b,mul(c,d)));
     return [add(h,e),sub(h,e)];
   });
  }
  if(k===2){const t=z[p++];return [t,neg(t)]}
  if(k%2===0){
   const x=z.slice(p,p+k);p+=k;const t=z[p++];
   if(!nz(t))return Array(k).fill(O);
   const F=dot(x,x);let H=O;
   for(let i=0;i<k;i+=2){const a=x[i],b=x[i+1];H=add(H,mul(sub(a,add(b,b)),add(mul(a,sub(a,b)),sq(b))))}
   return x.map((v,i)=>mul(t,i%2?sub(mul(add(H,F),v),mul(F,x[i-1])):add(mul(H,v),mul(F,x[i+1]))));
  }
  const m=(k-1)/2,gates=kind==='compact'?0:k*(k-1),end=p+k+m*(m-1)/2+2*gates;
  if(!nz(z[end])){p=end+1;return Array(k).fill(O)}
  for(let i=end-2*gates;i<end;i+=2)if(!nz(z[i])&&!nz(z[i+1])){p=end+1;return Array(k).fill(O)}
  const b=z.slice(p,p+m);p+=m;const x=z.slice(p,p+m);p+=m;
  const last=z[p++],sums=skew(b),X=[],V=[];
  for(let i=0;i<m;i++){X.push(x[i],sub(sums[i],x[i]));V.push(b[i],neg(b[i]))}
  X.push(last);V.push(O);let Y=tan(X,V);
  for(let j=0;j<gates;j++){
   const i=j%(k-1),a=z[p++],b=z[p++],A=Array(k).fill(O);
   A[i]=a;A[i+1]=neg(a);
   let t=0;for(let h=0;h<k&&t<2;h++)if(h!==i&&h!==i+1){A[h]=t===0?b:neg(b);t++}
   Y=sec(Y,A);
   if(!Y.some(nz)){p=end+1;return Y}
  }
  check(p===end);p++;return Y.map(x=>mul(x,z[end]));
 }
 // Section 9 crosses 1,2,3 with 7,8,9 and pairs H in increasing order.
 const [A,A2,V]=layout(n).map((row,j)=>{
  const v=row.flatMap(block);
  if(n>=12||j===0)return v;
  if(n===11&&j===2)v.push(O);
  return [0,2,4,6,7,8,1,3,5,9,10].slice(0,n).map(i=>v[i]);
 });
 if(centersOnly){check(!jet&&p===N);return [A,A2,V]}
 const X=skew(V);check(p===N);
 const out=sec(sec(tan(X,V),A2),A);keep(g);
 if(!jet)return out.map(x=>keep(x*g));
 const y=zero(n);
 out.forEach(([a,b],i)=>{check(a%M===0n);y[s.order[i]]=keep(g*(a/M+b))});
 return y;
}
function run(s){return evaluate(s)}
function preset(n,kind='general'){
 if(kind==='atlas')return sample(n);
 const info=names(n,kind);
 let s=2891+n;
 const next=()=>{s=(1664525*s+1013904223)>>>0;return BigInt((s>>>8)%5-2)};
 for(let trial=0;trial<50;trial++){
  const t=info.labels.map(v=>v.endsWith('·t')?(next()||1n):next());
  for(const k of info.zeroBlocks)t[k]=0n;
  const d={kind,n,u:t,g:1n},P=run(d);
  if(P.some(x=>x!==0n)&&P.filter(x=>x!==0n).length*4>=3*n)return d;
 }
 throw Error('invalid');
}

// Recover a branch for a specified tuple of center inputs. One Euclidean
// computation supplies the full K, including its sign and the content of V.
function recover(P,order,t){
 const n=P.length,f=content(P);check(f&&C(P)===0n);
 const [A,A2,V]=evaluate({kind:'general',n,u:t,g:1n},true);
 check(!C(A)&&!C(A2)&&!C(V));
 let Y=order.map(i=>P[i]/f),D=[];
 for(const a of [A,A2]){
  const d=B(a,Y),h=B(Y,a);
  if(!d||(D.length&&d<0n))return null;
  D.push(d);Y=Y.map((x,i)=>d*x-h*a[i]);
 }
 if(B(V,Y))return null;
 const c=B(Y,V),e=content(V);if(!c||!e)return null;
 const reg=[...D,c,e],M=(3n*e**6n*c)**4n*D[1]**6n*abs(D[0])**3n;
 if(!inside(reg,M))return null;
 let w=[],a=0n;
 for(const x of V){
  let i=1n,j=0n,k=0n,l=1n,r=x*x;
  while(r){const q=a/r;[a,r]=[r,a-q*r];[i,k]=[k,i-q*k];[j,l]=[l,j-q*l]}
  w=w.map(t=>i*t);w.push(j);
 }
 check(a===e*e);
 const s=t.slice();
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)s.push(Y[i]*w[j]-w[i]*Y[j]);
 const b=s.map(v=>rr(v,M));
 const d={kind:'atlas',n,M,reg,order,b,u:s.map((x,i)=>(x-b[i])/M),g:D[0]>0n?f:-f};
 check(String(run(d))===String(P));return d;
}
function sample(n){
 check(n===10||n===11);
 const P=(n===10?[-7,-5,-16,15,6,8,10,2,13,-14]:[9,13,-7,11,-10,-3,-6,2,4,-14,1]).map(BigInt);
 const z=zero(n===10?5:47);
 const t=[...(n===10?[3,2,1,2,1]:[1,2,3,2,1]).map(BigInt),...z,n===10?-2n:-1n,-1n,-1n,...z,1n,0n,1n,0n,0n];
 return recover(P,seq(n),t);
}
// A bounded fast path. Both secants are scaled transpositions. Solve the
// remaining diagonal equation by meeting two tables of small squares.
// A zero of the tangent functional for every transposition is unavoidable
// when all squares agree. Use a non-pair quartic in the second center.
function mixed(P,y,thin,z,a,b){
 const n=P.length;
 if(n===11)return null;
 const plus=new Map(),minus=new Map();
 for(let i=0;i<n;i++){
  if(!y[i])continue;
  const map=y[i]>0n?plus:minus,key=abs(y[i]);
  if(!map.has(key))map.set(key,[]);
  map.get(key).push(i);
 }
 for(const [h,p] of plus){
  const q=minus.get(h)||[];
  if(thin?p.length!==5||q.length!==5:p.length<6||q.length<2)continue;
  const head=thin?[1,1,-1,1,-1,-1,1,-1,-1,1]:[1,1,1,1,1,-1,-1,1];
  let i=0,j=0;
  const slots=head.map(s=>s===1?p[i++]:q[j++]);
  const order=slots.concat(seq(n).filter(k=>!slots.includes(k)));
  const t=z.slice();t[a]=0n;
  t.splice(a+(thin?3:2),5,-1n,-1n,-1n,1n,1n);
  if(thin)t.splice(b,5,0n,0n,1n,0n,2n);
  else t.splice(b,4,1n,1n,2n,2n);
  const hit=recover(P,order,t);
  if(hit){Object.defineProperty(hit,"viaMixed",{value:true});return hit}
 }
 return null;
}

function search(P){
 const n=P.length,f=content(P);
 if(n<10||n>120||!f||C(P)!==0n)return null;
 const y=P.map(x=>x/f);if(y.some(v=>abs(v)>low))return null;
 const thin=n<12,r=names(n,'general'),z=zero(r.offset);
 const a=r.groups[0][1],b=a+r.groups[1][1];
 if(thin){z[0]=1n;z[3]=1n}
 else{z[0]=1n;z[1]=-1n;z[4]=1n}
 z[a]=1n;
 const mixedResult=mixed(P,y,thin,z,a,b);if(mixedResult)return mixedResult;
 const pairs=thin?[[6,1],[0,7],[2,8],[3,4],[5,9]]:[[0,1],[2,3],[4,5],[6,7]];
 if(!thin&&n%2===0)pairs.push([8,9]);
 const k=pairs.length;
 let seed=9019;const next=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>4)%m};
 const limit=y.some(v=>abs(v)>100000000000000n)?24:72;
 const sq=seq(10).map(v=>BigInt(v*v));
 const o=seq(n);
 for(let trial=0;trial<limit;trial++){
  if(trial===1)o.sort((i,j)=>Number(!!y[j])-Number(!!y[i]));
  const cap=trial>0&&trial<=24?Math.min(n,Math.max(10,y.filter(Boolean).length)):n;
  if(trial)for(let i=cap-1;i>0;i--){const j=next(i+1);[o[i],o[j]]=[o[j],o[i]]}
  const x=o.map(i=>y[i]);
  if(!(x[0]+x[1])||(thin&&(x[0]+x[1])*(x[1]+x[6])<=0n))continue;
  const S=pairs.map(([i,j])=>x[i]+x[j]),l=pairs.map(([i,j])=>x[i]*x[i]-x[j]*x[j]);
  if(!S.some(q=>q>0n)||!S.some(q=>q<0n)||!l.some(Boolean))continue;
  const T=S.map(q=>sq.map(z=>z*q)),map=new Map();
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const key=T[0][i]+T[1][j];
   if(!map.has(key)||l[0]&&i||l[1]&&j)map.set(key,[i,j]);
  }
  for(let e=0;e<(k===4?1:10);e++)for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const q=map.get(-T[2][i]-T[3][j]-(k===4?0n:T[4][e]));
   if(!q)continue;
   const v=[...q,i,j,e].map(BigInt);
   const u=l.map((a,i)=>a*v[i]);
   if(!u.some(Boolean))continue;
   if(u.reduce((a,b)=>a+b,0n)===0n){const j=u.findIndex(x=>!!x);v[j]*=-1n}
   if(thin)z.splice(b,5,...v);
   else{
    for(let j=0;j<4;j++)z[b+j]=9n*v[j];
    if(k===5){z[b+4]=1n;z[b+5]=-1n;z[r.offset-1]=v[4]}
   }
   return recover(P,o,z);
  }
 }
 const ids=seq(n).sort((i,j)=>Number(!!y[j])-Number(!!y[i]));
 const pools=[ids.slice(0,14)];
 if(n>14)pools.push(seq(14).map(j=>ids[Math.floor(j*(n-1)/13)]),ids.slice(-14));
 for(const pick of pools){const r=conic(P,y,thin,z,b,pick);if(r)return r}
 return null;
}
// A second inverse path, following Cremona & Rusin, Efficient Solution of
// Rational Conics, §2 (https://johncremona.github.io/papers/conics.pdf).
// Only fully checked diagonal zeros and parameter reconstructions are accepted.
// Trial division and residue testing have work limits. Failure is inconclusive.
const mod=(a,m)=>(a%m+m)%m;
function powmod(x,b,p){
 let r=1n;x=mod(x,p);
 while(b){if(b&1n)r=r*x%p;x=x*x%p;b>>=1n}return r;
}
function inverseMod(x,p){
 let a=mod(x,p),b=p,u=1n,v=0n;
 while(b){const k=a/b;[a,b]=[b,a-k*b];[u,v]=[v,u-k*v]}
 return a===1n?mod(u,p):null;
}
function root(n,p){
 n=mod(n,p);if(p===2n||!n)return n;
 if(powmod(n,(p-1n)/2n,p)!==1n)return null;
 if(p%4n===3n){const w=powmod(n,(p+1n)/4n,p);return w*w%p===n?w:null}
 let q=p-1n,m=0n;while(!(q&1n)){q>>=1n;m++}
 let h=2n;while(h<65n&&powmod(h,(p-1n)/2n,p)!==p-1n)h++;
 if(h===65n)return null;
 let x=powmod(n,(q+1n)/2n,p),c=powmod(h,q,p),t=powmod(n,q,p);
 while(t!==1n){
  let i=0n,r=t;while(r!==1n&&i<m){i++;r=r*r%p}
  if(i>=m)return null;
  const b=powmod(c,1n<<(m-i-1n),p);
  x=x*b%p;c=b*b%p;t=t*c%p;m=i;
 }
 return x*x%p===n?x:null;
}
const smallPrimes=(()=>{const a=new Uint8Array(65537),p=[];for(let i=2;i<a.length;i++)if(!a[i]){p.push(BigInt(i));for(let j=i*i;j<a.length;j+=i)a[j]=1}return p})();
function factors(x,heavy,fuel){
 let q=abs(x);const fs=new Map();
 function push(p){fs.set(p,(fs.get(p)||0)+1)}
 for(const p of smallPrimes){if(p*p>q)break;while(q%p===0n){push(p);q/=p}}
 function tail(r){
  if(r===1n)return true; if(r===2n||r===3n){push(r);return true}
  const engine=globalThis.CubeSplitter;
  if(engine?engine.prime(r):powmod(2n,r-1n,r)===1n&&powmod(3n,r-1n,r)===1n){push(r);return true}
  if(engine&&heavy){
   const a=sqrtFloor(r);if(a*a===r)return tail(a)&&tail(a);
   const t=engine.split(r);
   return !!t&&t>1n&&t<r&&r%t===0n&&tail(t)&&tail(r/t);
  }
  if(!heavy||fuel.left<=0)return false;
  for(const a of [1n,3n,5n]){
   let x=2n,y=2n,z=1n;
   for(let k=0;k<(fuel.burst||12500)&&fuel.left>0;k++){
    fuel.left--;x=(x*x+a)%r;y=(y*y+a)%r;y=(y*y+a)%r;z=z*(x-y)%r;
    if(k%32===31){let g=gcd(r,z);if(g===r)break;if(g!==1n)return tail(g)&&tail(r/g);z=1n}
   }
  }
  return false;
 }
 return tail(q)?fs:null;
}
// Necessary conditions for rational isotropy. No call to a factorizer.
// They are applied only to nonzero ternary coefficients.
function oddSymbol(a,n) {
 let sign=1;
 a=((a%n)+n)%n;
 while(a){
  while(!(a&1n)){a>>=1n;const r=n&7n;if(r===3n||r===5n)sign=-sign}
  if((a&n&3n)===3n)sign=-sign;
  [a,n]=[n%a,a];
 }
 return n===1n?sign:0;
}
const ok8=(()=>{
 const r=new Uint8Array(512);
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++)
  for(const u of [0,1,4])for(const v of [0,1,4])for(const w of [0,1,4])
   if((u===1||v===1||w===1)&&!((a*u+b*v+c*w)&7))r[64*a+8*b+c]=1;
 return r;
})();
function ternaryPossible(a) {
 let idx=0;
 for(let x of a){
  if(!x)return true;
  while(!(x&3n))x>>=2n;
  idx=8*idx+Number(x&7n);
 }
 if(!ok8[idx])return false;
 for(let i=0;i<3;i++){
  const t=-a[(i+1)%3]*a[(i+2)%3];
  let n=abs(a[i]);
  while(!(n&1n))n>>=1n;
  while(n>1n){const d=gcd(n,t);if(d===1n)break;n/=d}
  if(n>1n&&oddSymbol(t,n)<0)return false;
 }
 return true;
}

function recordConic(terms){
 const stats=globalThis.CubeSplitter?.stats;
 if(stats)stats.matched=terms.map(({s,factor})=>({s,values:[...factor]}));
}
function diagonal3(terms){
 const a=terms.map(t=>t.s>0n?1n:-1n),f=[1n,1n,1n],pr=[[],[],[]];
 const primes=new Set(terms.flatMap(t=>[...t.factor.keys()]));
 for(const p of primes){
  const e=terms.map(t=>t.factor.get(p)||0),lo=Math.min(...e);
  const r=e.map(x=>x-lo);const bump=r.filter(x=>x%2).length===2?1:0;
  for(let i=0;i<3;i++){
   const h=r[i]+bump;
   if(h%2){a[i]*=p;pr[i].push(p)}
   f[i]*=p**BigInt(Math.floor(h/2));
  }
 }
 let L=[[1n,0n,0n],[0n,1n,0n],[0n,0n,1n]];
 // Intersect a row basis with one congruence. All lattice arithmetic is exact.
 function impose(c,p){
  const m=c.findIndex(v=>gcd(v,p)===1n);
  if(m<0)return c.every(t=>t%p===0n);
  const h=inverseMod(c[m],p),pivot=L[m];
  L=L.map((v,j)=>j===m?v.map(x=>p*x):v.map((x,i)=>x-mod(c[j]*h,p)*pivot[i]));
  return true;
 }
 for(let i=0;i<3;i++){
  const j=(i+1)%3,k=(i+2)%3;
  for(const p of pr[i]){
   const w=root(-a[k]*a[j],p);
   if(w===null||!impose(L.map(u=>a[j]*u[j]-w*u[k]),p))return null;
  }
 }
 const Q=x=>x.reduce((r,v,i)=>r+a[i]*v*v,0n),M=abs(a[0]*a[1]*a[2]);
 if(L.some(v=>Q(v)%M))return null;
 if(!impose(L.map(v=>Q(v)/M),2n))return null;
 const g=(i,j)=>L[i].reduce((r,x,h)=>r+abs(a[h])*x*L[j][h],0n);
 const round=(x,y)=>x>=0n?(2n*x+y)/(2n*y):-((y-2n*x)/(2n*y));
 const proj=(i,j)=>g(i,j)*g(0,0)-g(i,0)*g(j,0);
 let k=1;
 for(let loop=0;k<3&&loop<1400;loop++){
  for(let j=k-1;j>=0;j--){
   const b=j===0?round(g(k,0),g(0,0)):round(proj(k,j),proj(j,j));
   if(b)L[k]=L[k].map((x,i)=>x-b*L[j][i]);
  }
  if(k===1?4n*g(1,1)>=3n*g(0,0):4n*proj(2,2)>=3n*proj(1,1))k++;
  else{[L[k],L[k-1]]=[L[k-1],L[k]];k=Math.max(1,k-1)}
 }
 const F=f[0]*f[1]*f[2];
 for(let i=-1n;i<=1n;i++)for(let j=-1n;j<=1n;j++)for(let k=-1n;k<=1n;k++){
  if(!i&&!j&&!k)continue;
  const v=L[0].map((x,h)=>x*i+L[1][h]*j+L[2][h]*k);
  if(Q(v))continue;
  const yz=v.map((x,k)=>x*(F/f[k])),d=content(yz);if(!d)continue;
  const b=yz.map(x=>x/d);
  if(b.reduce((q,x,h)=>q+x*x*terms[h].s,0n)===0n)return b;
 }
 return null;
}
// Search triples of disjoint pairs. The normal form sends the two transpositions
// back to the original slots, then builds an index using the ordinary inverse.
function conic(P,y,thin,baseZ,offset,ids){
 const n=P.length;if(y.some(x=>abs(x)>1n<<200n))return null;

 const pairs=[];
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
  const u=ids[i],v=ids[j],s=y[u]+y[v],d=y[u]-y[v];
  if(s&&d)pairs.push({u,v,s,d,mask:1<<i|1<<j});
 }
 const fuel={left:125000},memo=new Map();
 for(let pass=0;pass<2;pass++){
  for(const t of pairs){
   let id=abs(t.s);
   if(!memo.has(id)||pass&&!memo.get(id))memo.set(id,factors(id,pass,fuel));
   t.factor=memo.get(id);
  }
  const all=pairs.filter(t=>t.factor);
  let visits=0;
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   const a=all[i],b=all[j];if(a.mask&b.mask)continue;
   for(let k=j+1;k<all.length;k++){
    const c=all[k];if(c.mask&(a.mask|b.mask)||a.s*b.s>0n&&b.s*c.s>0n)continue;
    if(++visits>11000)break;
    const triples=[a,b,c],v=diagonal3(triples);if(!v)continue;
    const rest=seq(n).filter(i=>!triples.some(t=>t.u===i||t.v===i));
    const z=baseZ.map((x,i)=>i<offset?x:0n),o=seq(n).map(()=>-1);
    let terms=triples;
    if(thin){
     // Choose a cross pair and an endpoint in another pair so D2 is positive.
     let found=false;
     for(let h=0;h<3&&!found;h++)for(let j=0;j<3&&!found;j++){
      if(h===j)continue;
      const p=triples[h],q=triples[j],r=triples[3-h-j];
      for(const u of [p.u,p.v])for(const w of [q.u,q.v]){
       if((y[u]+y[w])*p.s<=0n)continue;
       o[1]=u;o[6]=p.u+p.v-u;o[0]=w;o[7]=q.u+q.v-w;o[2]=r.u;o[8]=r.v;
       terms=[p,q,r];found=true;
      }
     }
     if(!found)continue;
    }else for(let h=0;h<3;h++){o[2*h]=triples[h].u;o[2*h+1]=triples[h].v}
    let rr=0;for(let h=0;h<n;h++)if(o[h]===-1)o[h]=rest[rr++];
    const active=terms.map(t=>v[triples.indexOf(t)]);
    for(let flip=-1;flip<3;flip++){
     for(let h=0;h<3;h++)z[offset+h]=h===flip?-active[h]:active[h];
     const hit=recover(P,o,z);if(hit){recordConic(terms);Object.defineProperty(hit,"viaLattice",{value:true});return hit}
    }
   }
  }
 }
 return null;
}

// Section 10. Small paired tangent with m<=5, optionally reversed by one secant.
// Both layouts use positions in the original tuple. The label bounds below
// are fixed independently of the target. This is a partial exact family.
function isPair(k){return ['paired','shifted','opposites'].includes(k)}
function pairGroups(n,k){
 check(Number.isInteger(n)&&n>=6&&n<=120&&isPair(k));
 const m=Math.min(5,n>>1);
 if(k==='opposites')return [['t',n>>1]];
 return [...(k==='shifted'?[['A',m]]:[]),['v',m],['x',m],...(n>2*m?[['z',n-2*m]]:[]),['K',m*(m-1)/2]];
}
function pairRun(d){
 const {n,kind,order,other,u,b,g,M,reg}=d,m=Math.min(5,n>>1),stepped=kind==='shifted';
 const perm=p=>Array.isArray(p)&&p.length===n&&new Set(p).size===n&&p.every(i=>Number.isInteger(i)&&i>=0&&i<n);
 const k=pairGroups(n,kind).reduce((v,z)=>v+z[1],0);
 check(perm(order)&&typeof g==='bigint'&&u.length===k&&u.every(x=>typeof x==='bigint'));
 const out=zero(n);
 if(kind==='opposites'){
  u.forEach((x,i)=>{out[order[2*i]]=g*x;out[order[2*i+1]]=-g*x});return out;
 }
 check(reg.length===2&&reg.every(v=>typeof v==='bigint'&&abs(v)<=low&&v!==0n));
 const [D,c]=reg;
 check(stepped?perm(other)&&M===(3n*c)**2n*abs(D)**3n:D===1n&&M===3n*abs(c));
 check(Array.isArray(b)&&b.length===k&&b.every(v=>typeof v==='bigint'&&v===rr(v,M)));
 const Z=[0n,0n],sum=([a,x],[b,y])=>[a+b,x+y],sub=([a,x],[b,y])=>[a-b,x-y];
 const mul=([a,x],[b,y])=>[a*b,a*y+b*x+M*x*y],neg=x=>sub(Z,x);
 const dot=(X,Y)=>X.reduce((v,x,i)=>sum(v,mul(mul(x,x),Y[i])),Z);
 const w=u.map((x,i)=>[b[i],x]);
 const A=Array(n).fill(Z),V=A.slice(),X=A.slice(),S=Array(m).fill(Z);
 let p=0;
 function pairs(P,o){for(let i=0;i<m;i++){const t=w[p++];P[o[2*i]]=t;P[o[2*i+1]]=neg(t)}}
 if(stepped)pairs(A,other);
 pairs(V,order);const start=p;p+=n-m;
 const r=seq(m).map(i=>{const t=V[order[2*i]];return mul(t,t)});
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
  const a=w[p++];S[i]=sum(S[i],mul(a,r[j]));S[j]=sub(S[j],mul(a,r[i]));
 }
 check(p===k);
 for(let i=0;i<m;i++){X[order[2*i]]=w[start+i];X[order[2*i+1]]=sub(S[i],w[start+i])}
 for(let j=2*m;j<n;j++)X[order[j]]=w[start+j-m];
 const h=mul([3n,0n],dot(X,V)),f=dot(X,X);
 let Y=X.map((x,i)=>sub(mul(h,x),mul(f,V[i])));
 if(stepped){
  const a=dot(A,Y),b=dot(Y,A);
  Y=Y.map((x,i)=>sub(mul(a,x),mul(b,A[i])));
 }
 return Y.map(([x,v])=>{check(x%M===0n);return g*(x/M+v)});
}
function pairedInverse(P,P0,Y,order,v,secant=null){
 const n=P.length,m=Math.min(5,n>>1);
 const h=content(v);if(!h)return null;
 v=v.map(x=>x/h);
 const X=order.map(i=>Y[i]),s=seq(m).map(i=>X[2*i]+X[2*i+1]);
 if(v.reduce((r,x,i)=>r+s[i]*x*x,0n))return null;
 const terms=v.map((x,i)=>s[i]*(X[2*i]-X[2*i+1])*x);
 let c=terms.reduce((a,b)=>a+b,0n);
 if(!c||abs(c)>low){
  const i=terms.findIndex(x=>x&&abs(c-2n*x)<=low&&c!==2n*x);
  if(i<0)return null;
  v[i]=-v[i];c-=2n*terms[i];
 }
 const D=secant?secant.D:1n;if(!D||abs(D)>low||!c||abs(c)>low)return null;
 let w=[],a=0n;
 for(const x of v){
  let r=x*x,i=1n,j=0n,k=0n,l=1n;
  while(r){const z=a/r;[a,r]=[r,a-r*z];[i,k]=[k,i-z*k];[j,l]=[l,j-z*l]}
  w=w.map(b=>b*i);w.push(j);
 }
 check(a===1n);
 const t=[...(secant?secant.coords:[]),...v,...seq(m).map(j=>X[2*j]),...X.slice(2*m)];
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)t.push(s[i]*w[j]-w[i]*s[j]);
 const M=secant?(3n*c)**2n*abs(D)**3n:3n*abs(c),b=t.map(x=>rr(x,M));
 const d={n,kind:secant?'shifted':'paired',order,reg:[D,c],M,b,u:t.map((x,i)=>(x-b[i])/M),g:content(P)*((secant?D:c)<0n?-1n:1n)};
 if(secant)d.other=secant.order;
 check(String(pairRun(d))===String(P));
 return d;
}
function* matchAll(I){
 if(!I.length){yield [];return}
 if(I.length%2){
  for(let i=I.length-1;i>=0;i--)for(const a of matchAll(I.filter(x=>x!==I[i])))yield a.concat(I[i]);
 }else for(let i=1;i<I.length;i++)for(const a of matchAll(I.filter(x=>x!==I[0]&&x!==I[i])))yield [I[0],I[i],...a];
}
function sqrtFloor(x){
 if(x<2n)return x;
 let n=1n<<BigInt((x.toString(2).length+1)>>1);
 for(;;){let m=(n+x/n)>>1n;if(m>=n)return n;n=m}
}
function binaryZero(a,b){
 if(!a||!b||(a<0n)===(b<0n))return null;
 const x=sqrtFloor(-a*b);return x*x===-a*b?[x,a]:null;
}
function cancelPairs(P){
 const n=P.length,ids=seq(n),o=[],u=[];
 if(n%2){const i=P.indexOf(0n);if(i<0)return null;ids.splice(i,1);o.push(i)}
 while(ids.length){
  const i=ids.pop(),k=ids.findIndex(j=>P[j]===-P[i]);
  if(k<0)return null;
  u.unshift(P[i]);o.unshift(i,ids.splice(k,1)[0]);
 }
 return {n,kind:'opposites',order:o,u,g:1n};
}
// Search on the rational diagonal cone. Folding replaces two coordinates by
// (r t,s t). Every expanded vector and the full polynomial image are rechecked.
function pairSearch(P,depth=1){
 const n=P.length,m=Math.min(5,n>>1),f=content(P);
 if(n<6||n>120||C(P)!==0n)return null;
 const plain=cancelPairs(P);if(plain)return plain;
 const Q=P.map(x=>x/f);
 if(Q.some(x=>abs(x)>1n<<440n))return null;
 const inds=seq(n);
 if(n>10){
  const neg=inds.filter(i=>Q[i]<0n),pos=inds.filter(i=>Q[i]>0n);
  const t=neg.slice(0,5).concat(pos.slice(0,5));
  inds.splice(0,n,...t,...inds.filter(i=>!t.includes(i)));
 }
 const orders=[...matchAll(inds.slice(0,10))].map(a=>a.concat(inds.slice(10)));
 let fuel={left:120000},memo=new Map(),checks=0,spent=0;
 function factor(x,deep){
  const key=abs(x); if(deep&&fuel.tried){if(fuel.tried.has(key))return memo.get(key);fuel.tried.add(key)}
  if(!memo.has(key)||deep&&!memo.get(key)&&fuel.left>0){
   if(memo.size>940)return null;
   memo.set(key,factors(key,deep,fuel));
  }
  return memo.get(key);
 }
 function solve(Y,A,stage,cap){
  let best=null;
  const rows=orders.slice(0,cap).map(order=>{
   const s=[],l=[];
   for(let i=0;i<m;i++){const x=Y[order[2*i]],y=Y[order[2*i+1]];s.push(x+y);l.push((x-y)*(x+y))}
   return {s,l,order};
  }).filter(t=>t.s.some(x=>x<0n)&&t.s.some(x=>x>0n)&&t.l.some(Boolean));
  for(const {s,l,order} of rows){
   for(let j=1;j<m;j++)for(let i=0;i<j;i++){
    if(!l[i]&&!l[j])continue;
    const a=binaryZero(s[i],s[j]);if(!a)continue;
    const b=zero(m);b[i]=a[0];b[j]=a[1];
    for(let flip=0;flip<2;flip++){
     const d=pairedInverse(P,Q,Y,order,b,A);
     if(d&&(!best||d.M<best.M))best=d;
     if(!A||n!==6)break;
     b[j]=-b[j];
    }
    if(best&&(!A||n!==6))return best;
   }
  }
  if(best||!stage)return best;
  function triple(order,groups,deep){
   if(++checks>29000)return null;
   const a=groups.map(t=>t.s);
   if(a.some(x=>!x)||a.every(v=>v>0n)||a.every(v=>v<0n))return null;
   if(n===6&&A&&!ternaryPossible(a))return null;
   if(n===6&&A)for(const p of smallPrimes){
    if(p>997n)break;
    if(p>2n&&a.some(x=>x%p===0n)&&localObstruction(a,p))return null;
   }
   const g=content(a);
   const terms=a.map(s=>({s:s/g,factor:factor(s/g,deep)}));
   if(terms.some(v=>!v.factor)||++spent>6400)return null;
   const x=diagonal3(terms);if(!x)return null;
   const v=zero(m);
   groups.forEach((t,i)=>{for(const [k,b] of t.loc)v[k]=x[i]*b});
   const answer=pairedInverse(P,Q,Y,order,v,A);if(answer)recordConic(terms);return answer;
  }
  const unit=(s,i)=>({s:s[i],loc:[[i,1n]]});
  for(let pass=0;pass<(stage>1?2:1);pass++)for(const {s,order} of rows){
   for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)for(let k=j+1;k<m;k++){
    const d=triple(order,[i,j,k].map(x=>unit(s,x)),pass);if(d)return d;
    if(checks>29000||spent>6400)return null;
   }
  }
  if(m>=4&&stage>=2){
   const ratios=[[1n,1n],[1n,2n],[2n,1n],[1n,3n],[3n,1n],[2n,3n],[3n,2n]];
   for(const [r,t] of ratios)for(const {s,order} of rows.slice(0,160)){
    for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
     const g={s:s[i]*r*r+s[j]*t*t,loc:[[i,r],[j,t]]},rest=seq(m).filter(k=>k!==i&&k!==j);
     if(!g.s){
      const v=zero(m);v[i]=r;v[j]=t;const d=pairedInverse(P,Q,Y,order,v,A);if(d)return d;
      continue;
     }
     for(let k=1;k<rest.length;k++)for(let b=0;b<k;b++){
      let d=triple(order,[g,unit(s,rest[b]),unit(s,rest[k])],false);if(d)return d;
      if(rest.length===3){
       const h=rest[3-k-b];
       d=triple(order,[g,{s:s[rest[b]]+s[rest[k]],loc:[[rest[b],1n],[rest[k],1n]]},unit(s,h)],false);
       if(d)return d;
      }
      if(checks>29000||spent>6400)return null;
     }
    }
   }
  }
  return null;
 }
 const direct=solve(Q,null,2,orders.length);if(direct||!depth||n>9)return direct;
 const candidates=[];
 for(const order of orders.slice(0,n<=7?105:16)){
  for(const pat of [[1,1,0],[1,-1,0],[2,1,1],[2,-1,1],[2,1,-1],[2,-1,-1],[1,2,1],[1,1,2],[1,1,1],[1,-1,1],[1,1,-1],[1,-1,-1],[1,2,0],[1,-2,0]]){
   const coords=zero(m);coords.splice(0,3,...pat.map(BigInt));
   const A=zero(n);coords.forEach((x,i)=>{A[order[2*i]]=x;A[order[2*i+1]]=-x});
   const D=B(A,Q),h=B(Q,A);
   if(!D||!h||abs(D)>low)continue;
   candidates.push({D,coords,order,Y:Q.map((x,i)=>D*x-h*A[i])});
  }
 }
 candidates.sort((a,b)=>abs(a.D)<abs(b.D)?-1:abs(a.D)>abs(b.D)?1:0);
 let best=null;
 for(let i=0;i<Math.min(n===6?candidates.length:42,candidates.length);i++){
  const a=candidates[i],d=solve(a.Y,a,0,n<8?105:55);
  if(d&&(!best||d.M<best.M))best=d;
  if(best&&n!==6)break;
 }
 if(best)return best;
 memo.clear();checks=spent=0;fuel.left=1100000;fuel.burst=2080;fuel.tried=new Set();
 for(let i=0;i<Math.min(candidates.length,n===6?210:30);i++){
  const a=candidates[i],d=solve(a.Y,a,n===6?2:1,n<8?105:60);if(d)return d;
 }
 return null;
}
// A proof of failure of the direct paired tangent, never an insolubility
// verdict for the original cubic. Only odd primes p<=997 and R are used.
 const localObstruction=(s,p)=>{
  const a=[[],[]];
  for(let x of s){
   let k=0;while(x%p===0n){x/=p;k^=1}
   a[k].push(x);
  }
  return a.every(t=>t.length<=2&&(t.length!==2||powmod(-t[0]*t[1],(p-1n)/2n,p)===p-1n));
 };
function auditPairs(P){
 const n=P.length;check(n>=6&&n<=9&&C(P)===0n);
 const f=content(P)||1n,Q=P.map(x=>x/f);
 const result=[];
 for(const order of matchAll(seq(n))){
  const s=seq(n>>1).map(i=>Q[order[2*i]]+Q[order[2*i+1]]);
  let why=null;
  if(s.every(x=>x!==0n)){
   if(s.every(t=>t>0n)||s.every(t=>t<0n))why='R';
   else for(const p of smallPrimes){
    if(p===2n)continue;if(p>997n)break;
    if(s.some(x=>x%p===0n)&&localObstruction(s,p)){why=String(p);break}
   }
  }
  result.push({order,s,why});
 }
 return result;
}
// Theorem 15, Lemma 17 and Corollary 18. This is a finite exhaustive
// fallback, separate from the fast heuristic. Enumerate absolute values,
// solving the last coordinate by an exact square root. No time promise.
function* sweep(P){
 const n=P.length,m=Math.min(5,n>>1),f=content(P);
 check(n>=6&&n<=120&&f&&C(P)===0n);
 const Q=P.map(x=>x/f);
 if(!Q.every(x=>x&&abs(x)<=10n**80n)||new Set(Q.map(abs)).size!==n)throw Error('position');
 let candidates;
 if(n<10)candidates=auditPairs(Q).filter(r=>!r.why);
 else{
  const ids=seq(n),plus=ids.filter(i=>Q[i]>0n),minus=ids.filter(i=>Q[i]<0n);
  const a=plus.length>=2&&minus.length>=2?[plus[0],plus[1],minus[0],minus[1]]:
    plus.length===1?[plus[0],minus[0],minus[1],minus[2]]:[minus[0],plus[0],plus[1],plus[2]];
  const order=a.concat(ids.filter(i=>!a.includes(i)));
  candidates=[{order,s:seq(m).map(j=>Q[order[2*j]]+Q[order[2*j+1]])}];
 }
 for(const r of candidates){
  const S=r.s.reduce((a,x)=>a+abs(x),0n);
  r.bound=(sqrtFloor(3n*S)+1n)**BigInt(m-1);
 }
 const largest=candidates.reduce((b,r)=>r.bound>b?r.bound:b,0n);
 let count=0n,ticks=0;
 for(let h=1n;h<=largest;h++){
  for(const {order,s,bound} of candidates){
   if(h>bound)continue;
   for(let j=0;j<m-1;j++){
    // j is the first maximum of the first m-1 nonnegative coordinates.
    const v=zero(m);v[j]=h;
    for(;;){
     let total=0n;for(let i=0;i<m-1;i++)total+=s[i]*v[i]*v[i];count++;
     if(total%s[m-1]===0n){
      const z=-total/s[m-1];
      if(z>=0n&&z<=bound*bound){
       const u=sqrtFloor(z);
       if(u*u===z){
        v[m-1]=u;const d=pairedInverse(P,Q,Q,order,v);check(d);return d;
       }
      }
     }
     if(++ticks>=2048){ticks=0;yield {count,h,largest}}
     let k=0;
     for(;k<m-1;k++){
      if(k===j)continue;
      if(++v[k]<(k<j?h:h+1n))break;
      v[k]=0n;
     }
     if(k===m-1)break;
    }
   }
  }
 }
 check(n<=9);return null;
}


globalThis.CubePair={sweep,run:pairRun,search:pairSearch,audit:auditPairs,groups:pairGroups,accepts:isPair,limit:low};

globalThis.CubeGeneral={run,preset,search,inside,recover,groups:(n,k)=>names(n,k).groups,label:(n,k,i)=>names(n,k).labels[i]};
})();
