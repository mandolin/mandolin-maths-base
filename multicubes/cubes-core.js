// Integer arithmetic only. A case file records all inputs as decimal strings.
// The compact branch data has constants, inputs and +, -, * instructions.
(function(){
'use strict';
const abs=a=>a<0n?-a:a;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a};
const C=x=>x.reduce((s,a)=>s+a*a*a,0n);
const B=(x,y)=>x.reduce((s,a,i)=>s+a*a*y[i],0n);
const scale=(x,g)=>x.map(a=>a*g);
const content=x=>x.reduce(gcd,0n);
function check(cond){if(!cond)throw Error("invalid")}
function tape(n,t){
 const L=cubeBranches[n];check(L&&t.length===L.inputs.length);
 const a=[];
 for(const tok of L.ops.split(' ')){
  const op=tok[0],u=tok.slice(1);
  if(op==='c'){a.push(BigInt(u));continue}
  if(op==='i'){a.push(t[+u]);continue}
  const [i,j]=u.split(',');
  a.push(op==='+'?a[i]+a[j]:op==='-'?a[i]-a[j]:a[i]*a[j]);
 }
 return L.outputs.map(i=>a[i]);
}
// The local arithmetic below treats a pair [a,s] as a+M s.
// The second component is computed with integer polynomial operations alone.
function algebra(M) {
 const plus=([a,s],[b,t])=>[a+b,s+t];
 const minus=([a,s],[b,t])=>[a-b,s-t];
 const mul=([a,s],[b,t])=>[a*b,a*t+b*s+M*s*t];
 const sum=xs=>xs.reduce(plus,[0n,0n]);
 const cube=x=>sum(x.map(a=>mul(a,mul(a,a))));
 function rotation(x){
  let h=[0n,0n], f=cube(x);
  for(let i=0;i<x.length;i+=2){
   const a=x[i],b=x[i+1];
   const q=plus(mul(a,minus(a,b)),mul(b,b));
   h=plus(h,mul(minus(a,plus(b,b)),q));
  }
  const out=[];
  for(let i=0;i<x.length;i+=2){
   const a=x[i],b=x[i+1];
   out.push(plus(mul(h,a),mul(f,b)),minus(mul(plus(h,f),b),mul(f,a)));
  }
  return out;
 }
 // x_i, d_i and z are free. The pair sums are successive cyclic differences.
 function cyclic(w) {
  const m=(w.length-1)/2, X=[],V=[];
  for(let i=0;i<m;i++){
   const s=minus(w[m+i],w[m+(i+m-1)%m]);
   X.push(w[i],minus(s,w[i]));V.push([1n,0n],[-1n,0n]);
  }
  X.push(w[w.length-1]);V.push([0n,0n]);
  const h=mul([3n,0n],sum(X.map((x,i)=>mul(mul(x,x),V[i])))),f=cube(X);
  return X.map((x,i)=>minus(mul(h,x),mul(f,V[i])));
 }
 return {rotation,cyclic,plus,minus,mul,sum,cube};
}
function simple(w,g) {
 const a=algebra(1n),u=w.map(x=>[0n,x]);
 return (w.length%2?a.cyclic(u):a.rotation(u)).map(x=>g*x[1]);
}
function base(n){
 const seq=[1,3,-2,4,5,-1,-3,2,-5,7,4,-4,6,-2,1,5,3,-3,2,-1];
 const w=Array.from({length:n},(_,i)=>BigInt(seq[i%seq.length]+Math.floor(i/seq.length)));
 if(simple(w,1n).every(v=>v===0n))w[0]+=1n;
 return w;
}
function Rscale(x){
 let H=0n;
 for(let i=0;i<x.length;i+=2){
  const a=x[i],b=x[i+1];
  H+=(a-2n*b)*(a*a-a*b+b*b);
 }
 return H;
}
function rotateBack(p){
 const n=p.length,e=content(p);check(e&&C(p)===0n);
 const order=Array.from({length:n},(_,i)=>i);
 if(n%2){
  const k=p.indexOf(0n);if(k<0)return null;
  order.splice(k,1);
 }
 const y=order.map(i=>p[i]/e);
 const j=y.findIndex(v=>v!==y[0]);check(j>0);
 [order[1],order[j]]=[order[j],order[1]];
 [y[1],y[j]]=[y[j],y[1]];
 let h=Rscale(y);
 if(!h){[order[0],order[1]]=[order[1],order[0]];[y[0],y[1]]=[y[1],y[0]];h=Rscale(y)}
 check(h);
 const M=abs(h),b=y.map(x=>((x+M/2n)%M+M)%M-M/2n);
 const u=y.map((x,i)=>(x-b[i])/M),g=h>0n?e:-e;
 return {kind:'R',n,order,h,M,b,u,g};
}
// For odd size only: a certified fast path when the ordinary sum equals one entry.
// Choose the singleton and pair orders so the tangent functional is nonzero.
function cyclicBack(p){
 const n=p.length,m=(n-1)/2,e=content(p);
 const k=p.indexOf(p.reduce((s,x)=>s+x,0n));if(k<0)return null;
 const order=Array.from({length:n},(_,i)=>i).filter(i=>i!==k);
 const y=order.map(i=>p[i]/e);
 const functional=()=>y.reduce((s,x,i)=>s+(i%2?-1n:1n)*x*x,0n);
 if(!functional()){
  const i=y.findIndex(x=>abs(x)!==abs(y[0]));if(i<0)return null;
  const j=i%2?0:1;
  [y[i],y[j]]=[y[j],y[i]];[order[i],order[j]]=[order[j],order[i]];
  if(!functional())return null;
 }
 const h=3n*functional(),M=abs(h),w=[],d=[];let s=0n;
 for(let i=0;i<m;i++){w.push(y[i*2]);s+=y[i*2]+y[i*2+1];d.push(s)}
 check(s===0n);w.push(...d,p[k]/e);order.push(k);
 const b=w.map(x=>((x+M/2n)%M+M)%M-M/2n);
 return {kind:'S',n,order,h,M,b,u:w.map((x,i)=>(x-b[i])/M),g:h>0n?e:-e};
}
function inverse(p){
 check(C(p)===0n);
 if(!content(p))return {kind:'simple',n:p.length,u:base(p.length),g:0n};
 return rotateBack(p)||(p.length%2?cyclicBack(p):null);
}

// General 12-coordinate block formula. Each index is independently checked.
// Only the constant term is divided when compiling a fixed residue class.
function shape(L){
 const lengths=[[4,4,4],[2,2,4,4],[2,2,2,2,4]];
 check(Array.isArray(L)&&L.length===3);
 L.forEach((row,i)=>{
   const v=row.flat();
   check(row.length===lengths[i].length&&row.every((g,j)=>Array.isArray(g)&&g.length===lengths[i][j]));
   check(v.length===12&&new Set(v).size===12&&v.every(x=>Number.isInteger(x)&&x>=0&&x<12));
 });
}
function rowCenters(layout,t,M){
 shape(layout);
 const {mul,rotation}=algebra(M);let l=0;
 return layout.map(row=>{
  let v=Array(12);
  for(const g of row){
   if(g.length===2){const a=t[l++];v[g[0]]=a;v[g[1]]=mul([-1n,0n],a)}
   else{
    const r=rotation(t.slice(l,l+4));l+=4;const s=t[l++];
    g.forEach((k,j)=>v[k]=mul(s,r[j]));
   }
  }
  return v;
 });
}
function twelve(d){
 const {M,b,u,layout,g}=d;
 check(d.n===12&&u.length===102&&b.length===102&&M>0n);
 const {plus,minus,mul,sum,cube}=algebra(M),P=(x,y)=>sum(x.map((a,i)=>mul(mul(a,a),y[i])));
 const t=b.map((c,i)=>[c,u[i]]),[a,a2,v]=rowCenters(layout,t,M);
 const X=Array(12).fill([0n,0n]),r=v.map(a=>mul(a,a));let l=36;
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){
  const k=t[l++];X[i]=plus(X[i],mul(k,r[j]));X[j]=minus(X[j],mul(k,r[i]));
 }
 const sec=(y,z)=>{
  const D=P(z,y),h=P(y,z);
  return y.map((x,i)=>minus(mul(D,x),mul(h,z[i])));
 }
 const f=cube(X),h=mul([3n,0n],P(X,v));
 const G=X.map((x,i)=>minus(mul(h,x),mul(f,v[i])));
 const values=sec(sec(G,a2),a);
 return values.map(([p,s])=>{check(p%M===0n);return g*(p/M+s)});
}
function twelveBack(p,layout,z){
 check(p.length===12&&z.length===36&&C(p)===0n);const factor=content(p);check(factor);
 const [A,A2,V]=rowCenters(layout,z.map(x=>[x,0n]),1n).map(r=>r.map(x=>x[0]));
 check([A,A2,V].every(a=>C(a)===0n));
 let y=p.map(x=>x/factor);const D=[];
 for(const a of [A,A2]){
  const b=B(a,y),h=B(y,a);if(!b)return null;
  D.push(b);y=y.map((x,i)=>b*x-h*a[i]);
 }
 if(B(V,y)!==0n||!B(y,V))return null;
 const c=B(y,V),e=content(V);
 // Extended Euclidean combination of V_i^2.
 let w=[],a=0n;
 for(const x of V){
  let i=1n,j=0n,k=0n,l=1n,r=x*x;
  while(r){const q=a/r;[a,r]=[r,a-q*r];[i,k]=[k,i-q*k];[j,l]=[l,j-q*l]}
  w=w.map(t=>i*t);w.push(j);
 }
 check(a===e*e);
 const s=z.slice();
 for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)s.push(y[i]*w[j]-w[i]*y[j]);
 const m=(3n*e**6n*c)**4n*D[1]**6n*D[0]**3n,M=abs(m);
 const b=s.map(x=>((x+M/2n)%M+M)%M-M/2n);
 const d={kind:'block',n:12,layout,b,M,u:s.map((x,i)=>(x-b[i])/M),g:m>0n?factor:-factor};
 check(String(twelve(d))===String(p));return {d,D,e,c};
}


function run(d){
 if(globalThis.CubePair?.accepts(d.kind))return CubePair.run(d);
 if(d.kind==="atlas"||d.kind==="general"||d.kind==="compact")return CubeGeneral.run(d);
 const {kind,n,g,u}=d;
 if(kind==='block')return twelve(d);
 if(kind==='fixed')return tape(n,[...u,g]);
 if(kind==='simple'){check(n>=4&&u.length===n);return simple(u,g)}
 check(kind==='R'||kind==='S');
 const {M,b,order}=d;
 check(M>0n&&b.length===u.length&&b.length===order.length&&b.length===(kind==='S'?n:n-n%2));
 check(new Set(order).size===order.length&&order.every(i=>Number.isInteger(i)&&i>=0&&i<n));
 if(kind==='S')check(n%2===1);
 const f=algebra(M)[kind==='R'?'rotation':'cyclic'];
 const t=f(b.map((x,i)=>[x,u[i]])),Y=Array(n).fill(0n);
 t.forEach(([a,v],i)=>{check(a%M===0n);Y[order[i]]=g*(a/M+v)});
 return Y;
}
function fixed(n){const a=cubeBranches[n].inputs.map(BigInt);return {kind:'fixed',n,u:a.slice(0,-1),g:a.at(-1)}}
function preset(n){return cubeBranches[n]?fixed(n):{kind:'simple',n,u:base(n),g:1n}}
globalThis.CubeMath={twelveBack,twelve,run,fixed,preset,inverse,abs,gcd,content,C,base,B,scale,tape};
})();

