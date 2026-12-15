// §28. No factorization, floating point coordinate arithmetic or parameter-height scan.
(function(root){
'use strict';
const N=n=>Array.from({length:n},(_,j)=>j),zero=n=>Array(n).fill(0n),abs=x=>x<0n?-x:x;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0n),sq=x=>x*x,add=(a,k,b)=>a.map((x,i)=>x+k*b[i]);
const B=(a,b)=>dot(a.map(sq),b),C=a=>B(a,a);
function check(b,e='inputs'){if(!b)throw Error(e)}
function gcd(a,b){while(b)[a,b]=[b,a%b];return abs(a)}
const gcds=a=>a.reduce(gcd,0n);
function eg(a,b){
 let x=1n,y=0n,u=0n,v=1n;
 while(b){const q=a/b;[a,b]=[b,a-b*q];[x,u]=[u,x-q*u];[y,v]=[v,y-q*v]}
 return a>=0n?[a,x,y]:[-a,-x,-y]
}
function row(s){
 const m=s.length,mat=N(m).map(i=>N(m).map(j=>+(i===j)?1n:0n));
 let d=s[0];
 for(let j=1;j<m;j++){
  const h=s[j];if(!h)continue;
  const [a,x,y]=eg(d,h),b=mat[0],c=mat[j];
  mat[0]=b.map((u,i)=>x*u+y*c[i]);mat[j]=b.map((u,i)=>(d/a)*c[i]-(h/a)*u);d=a
 }
 if(d<0n){mat[0]=mat[0].map(x=>-x);d=-d}
 return {d,w:mat[0],basis:mat.slice(1)}
}
// Squared orthogonal lengths and projection coefficients in exact fractions.
// d[j] = Gram determinant of the first j basis vectors.
function gram(b){
 const d=[1n],p=b.map(x=>b.map(y=>dot(x,y)));
 for(let i=0;i<b.length;i++){
  d.push(p[i][i]);check(d.at(-1)>0n,'rank');
  for(let j=i+1;j<b.length;j++)for(let k=i+1;k<b.length;k++)
   p[j][k]=(p[j][k]*p[i][i]-p[j][i]*p[i][k])/d[i]
 }
 return {d,p}
}
function nearest(x,y){return x<0n?-((-2n*x+y)/(2n*y)):(2n*x+y)/(2n*y)}
function reduce(b){
 let k=1,{d,p}=gram(b);
 while(k<b.length){
  for(let j=k-1;j>=0;j--){
   let q=nearest(p[k][j],d[j+1]);if(q){b[k]=add(b[k],-q,b[j]);({d,p}=gram(b))}
  }
  if(4n*(d[k+1]*d[k-1]+sq(p[k][k-1]))>=3n*sq(d[k]))k++;
  else{[b[k],b[k-1]]=[b[k-1],b[k]];({d,p}=gram(b));k=Math.max(1,k-1)}
 }
 return {basis:b,det:d,isolated:b.slice(1).every((x,i)=>d[i+2]>d[1]*d[i+1])}
}
function exact(x,k){
 if(x<0n){if(!(k&1n))return null;const y=exact(-x,k);return y===null?null:-y}
 if(x<=1n)return x;
 let u=1n<<((BigInt(x.toString(2).length)+k-1n)/k);
 for(;;){const v=((k-1n)*u+x/(u**(k-1n)))/k;if(v>=u)return u**k===x?u:null;u=v}
}
const pairs=n=>n<8?3:4, V=(v,n)=>v.flatMap(x=>[x,-x]).concat(zero(n-2*v.length));
const width=n=>n+pairs(n)*(pairs(n)-1)/2;
function layout(n){
 const m=pairs(n),a=N(m).map(i=>'v'+(i+1));
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)a.push('K'+(i+1)+(j+1));
 return [...a,...N(m).map(i=>'X'+(2*i+1)),...N(n-2*m).map(i=>'X'+(2*m+i+1)),'g']
}
function evaluate(n,t){
 check(Number.isSafeInteger(n)&&n>=6&&t.length===width(n)+1&&t.every(x=>typeof x==='bigint'));
 const m=pairs(n),v=t.slice(0,m),s=zero(m);let k=m;
 for(let i=0;i<m;i++)for(let j=i+1;j<m;j++){
  const z=t[k++];s[i]+=z*sq(v[j]);s[j]-=z*sq(v[i])
 }
 const X=s.flatMap((h,i)=>[t[k+i],h-t[k+i]]).concat(t.slice(k+m,-1)),U=V(v,n),beta=B(X,U);
 const out=add(X.map(x=>3n*beta*x),-C(X),U).map(x=>x*t.at(-1));
 check(C(out)===0n,'cube');return {out,X,beta,v,s}
}
function squared(p){
 const s=N(pairs(p.length)).map(i=>p[2*i]+p[2*i+1]);
 if(!gcds(s))return null;
 const info=reduce(row(s).basis),a=info.basis[0],r=a.map(abs);
 check(dot(a,s)===0n,'rank');
 const w=r.map(x=>exact(x,2n));
 const valid=(a.every(x=>x>=0n)||a.every(x=>x<=0n))&&!w.includes(null);
 return {...info,s,r:valid?r:a,w:valid?w:null}
}
function signs(w){
 const out=[];
 for(let h=0;h<1<<w.length;h++)out.push(w.map((x,i)=>h>>i&1?-x:x));
 return out
}
// Reconstruct Psi, in the specified order and on the first reduced line.
function invert(P){
 const n=P.length,m=pairs(n);check(n>=6&&C(P)===0n,'cube');
 const g=gcds(P);if(!g)return {t:zero(width(n)+1),info:null};
 const p=P.map(x=>x/g),info=squared(p);
 if(!info?.w)return {info};
 for(const v of signs(info.w)){
  const U=V(v,n),ell=B(p,U);
  if(!ell||ell%9n)continue;
  const b=exact(ell/9n,3n);if(!b)continue;
  const f=3n*b,{d,w}=row(v);check(d===1n);
  const t0=-dot(w,v.map((x,i)=>p[2*i]))%abs(f),a=add(p,t0,U);
  if(a.some(x=>x%f))continue;
  const X=a.map(x=>x/f);check(B(X,U)===b&&C(X)===t0,'identity');
  const s=N(m).map(i=>X[2*i]+X[2*i+1]),z=row(info.r).w,t=v.slice();
  for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)t.push(s[i]*z[j]-s[j]*z[i]);
  t.push(...N(m).map(i=>X[2*i]),...X.slice(2*m),g);
  check(evaluate(n,t).out.every((x,i)=>x===P[i]),'replay');
  return {info,t,ell,b,t0}
 }
 return {info}
}
// Coordinates used in the worked examples. Recovery never sees the generator inputs.
function demo(n,j=137n){
 const m=pairs(n),v=[6n*j,1n,6n*j+1n,12n*j+1n].slice(0,m),r=v.map(sq);
 const T=600n*v[0]*(1n+r.at(-1))**2n,s=[1n,0n,-T-1n,T*T].slice(0,m);
 s[1]=-dot(s,r);
 const h=(2n+dot(v,s.map(sq)))/2n, x=row(v.map((a,i)=>a*s[i])).w.map(a=>a*h);
 const X=s.flatMap((u,i)=>[x[i],u-x[i]]).concat(N(n-2*m).map(i=>6n*BigInt(i+1)));
 const U=V(v,n);check(B(X,U)===2n&&!B(U,X),'demo');
 const out=add(X.map(x=>6n*x),-C(X),U);check(!C(out)&&gcds(out)===1n,'demo');return out
}
root.WeightLab={evaluate,invert,squared,signs,demo,layout,pairs,V,C,B,gram,row,reduce,gcds,exact};
if(typeof module!=='undefined')module.exports=root.WeightLab;
})(globalThis);
