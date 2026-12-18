// Exact BigInt arithmetic extracted from the public six-full/index.html calculator.
self.mcCore6=(()=>{
'use strict';
const sum=t=>t.reduce((x,y)=>x+y,0n),prod=t=>t.reduce((x,y)=>x*y,1n);
const sc=(m,x)=>x.map(v=>v*m),add=(x,y)=>x.map((v,i)=>v+y[i]);
const plus=x=>x.reduce(add),cube=x=>x*x*x,cubes=x=>sum(x.map(cube));
const mul=([a,b],[c,d])=>[a*c-b*d,a*d+b*c-b*d],bar=([a,b])=>[a-b,-b],N=([a,b])=>a*a-a*b+b*b;
const split=x=>[x.slice(0,2),x.slice(2,4),x.slice(4,6)];
const rot=(r,y)=>split(y).flatMap(z=>mul(r,z));
function fixed(x,c){if(x%c!==0n)throw Error('Fixed divisor');return x/c}

const dot=(x,y)=>sum(x.map((v,i)=>v*y[i])),had=(x,y)=>x.map((v,i)=>v*y[i]),indices=[0,1,2,3,4,5];
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
const gd=(a,b)=>{while(b)[a,b]=[b,a%b];return a<0n?-a:a};
const mod=(a,m)=>(a%m+m)%m;
const W=x=>plus(split(x).map(z=>sc(N(z),z)));
const terms=[[1n,3,3,3,3,3,3],[6n,1,1,3,3,3,3],[9n,1,1,1,1,3,3],[432n,0,0,2,2,2,2],[1296n,0,0,0,0,2,2],[216n,0,0,2,1,1,1],[72n,0,0,2,1,3,3]];
function Gdelta(y,d,q){
 let a=0n,b=0n;
 for(const [c,...ix] of terms){
  let t=c,j=0n;
  for(const i of ix){j=j*(y[i]+q*d[i])+t*d[i];t*=y[i]}
  a+=t;b+=j
 }
 return [a,b]
}
const G=y=>Gdelta(y,[0n,0n,0n,0n],0n)[0];
function det(A){
 const n=A.length,lim=1<<n;
 let dp=new Array(lim).fill(0n);dp[0]=1n;
 for(let mask=0;mask<lim-1;mask++){
  if(!dp[mask])continue;
  let i=0;for(let k=mask;k;k>>=1)i+=k&1;
  let parity=1n;
  for(let j=n-1;j>=0;j--){
   if(mask&(1<<j))parity=-parity;
   else dp[mask|(1<<j)]+=dp[mask]*A[i][j]*parity;
  }
 }
 return dp[lim-1]
}
// Section 36. All variable arithmetic uses BigInt. Number indexes fixed arrays only.
const tab=(n,f)=>Array.from({length:n},(_,i)=>f(i)),o=[0n,0n],one=[1n,0n],neg=z=>[-z[0],-z[1]],nz=z=>z[0]!==0n||z[1]!==0n;
const pairAt=(a,i)=>[a[i],a[i+1]],oSum=v=>v.reduce(add,o);
function char24(M){
 let a=[one];
 for(let j=23;j>=0;j--){
  let v=M[j].slice(j+1),n=v.length,b=[one,neg(M[j][j])];
  for(let l=0;l<n;l++){
   b.push(neg(oSum(v.map((z,i)=>mul(z,M[j+1+i][j])))));
   if(l+1<n)v=tab(n,d=>oSum(v.map((z,i)=>mul(z,M[j+1+i][j+1+d]))))
  }
  a=tab(n+2,i=>oSum(a.slice(0,i+1).map((z,d)=>mul(z,b[i-d]))))
 }
 return a
}
const powers=[1,32,1024,32768];
const codes=tab(24,i=>i%2+(Math.floor(i/2)%3)*32+(Math.floor(i/6)%2)*1024+Math.floor(i/12)*32768);
const remexp=(m,i)=>Math.floor(m/powers[i])%32;
function inc(h,i,z){
 let v=add(h[i]||o,z);
 if(nz(v))h[i]=v;else delete h[i];
}
const elt=i=>({[i]:one});
function merge(...xs){const y={};for(let x of xs)for(let i in x)inc(y,i,x[i]);return y}
function km(z,x){let v={};if(nz(z))for(let i in x)inc(v,i,mul(z,x[i]));return v}
const kn=(a,x)=>km([a,0n],x);
function ring(v){
 const b=v[0],pi=pairAt(v,1),t0=pairAt(v,3),delta=pairAt(v,5),eta=pairAt(v,7);
 const c=-b*(1n+b**3n),B=-b*c*c;
 function chi(m){
  if(remexp(m,1)||remexp(m,3))return o;
  let a=one;
  for(let j=0;j<remexp(m,0);j++)a=mul(a,t0);
  for(let j=0;j<remexp(m,2);j++)a=mul(a,eta);
  return a
 }
 const ev=codes.map(chi);
 const rules=[[2,[[1,one],[0,neg(oSum([t0,neg(mul(t0,t0)),mul(pi,delta)]))]],neg(delta)],
   [3,[[2*1024+32768,one],[3*32768,[-B,0n]]],o]];
 for(let j=0;j<2;j++){
  let w=tab(8,i=>pairAt(v,9+16*j+2*i)),li=[2,3,6,7,12,13];
  let e=add(j?o:mul(eta,eta),oSum(li.map((r,i)=>mul(w[i],ev[r]))));
  let repl=li.map((l,i)=>[codes[l],neg(w[i])]);
  repl.push([0,oSum([e,neg(mul(pi,w[6])),mul(t0,w[7])])],[1,neg(w[7])]);
  rules.push([2,repl,neg(w[6])])
 }
 const cache=new Map(codes.map((x,i)=>[x,[elt(i),o]]));
 function red(m){
  if(cache.has(m))return cache.get(m);
  for(let j=0;j<4;j++){
   const [n,terms,d]=rules[j];if(remexp(m,j)<n)continue;
   const s=m-n*powers[j];let y={},err=mul(chi(s),d);
   for(const [a,z] of terms)if(nz(z)){
    const [r,e]=red(s+a);err=add(err,mul(z,e));
    for(let l in r)inc(y,l,mul(r[l],z))
   }
   const ans=[y,err];cache.set(m,ans);return ans
  }
  throw Error('basis')
 }
 function times(...vs){
  return vs.reduce((x,y)=>{
   let g={};
   for(const i in x)for(const j in y){
    let z=mul(x[i],y[j]),[v]=red(codes[i]+codes[j]);
    for(let u in v)inc(g,u,mul(z,v[u]))
   }
   return g
  })
 }
 const X=elt(2),Y=elt(6),Z=elt(12),X3=times(X,X,X),z1=kn(c,Z),z2=kn(b,X);
 const w1=kn(-1n,times(X,X,merge(kn(b*b*c,Z),Y))),w2=merge(kn(c**3n,times(Z,Z,Z)),X3);
 const w3=merge(kn(c*c,times(Y,Z,Z)),kn(-b*b,X3)),s=merge(z1,z2),r=merge(w1,w2),l=times(X,r),t=times(w3,s);
 const coords=[merge(times(z1,w1),kn(-1n,times(z2,w2))),merge(l,t),times(s,r),km([-1n,-2n],merge(l,kn(-1n,t)))];
 const beta=tab(24,i=>pairAt(v,41+2*i)),db=beta[0];
 beta[0]=add(mul(pi,db),neg(oSum(beta.slice(1).map((z,i)=>mul(z,ev[i+1])))));
 let cols=[],replace=[];
 for(let j=0;j<24;j++){
  let col={},a=mul(db,ev[j]);
  for(let i=0;i<24;i++)if(nz(beta[i])){
   const [r,e]=red(codes[i]+codes[j]);a=add(a,mul(e,beta[i]));
   for(let l in r)inc(col,l,mul(beta[i],r[l]))
  }
  cols.push(col);replace.push(a)
 }
 let M=tab(24,j=>cols.map(x=>x[j]||o));
 return {pi,coords,times,M,replace}
}
function provider(v){
 const {pi,coords,times,M,replace}=ring(v),a=char24(M),d=char24([replace,...M.slice(1)])[24],q=N(d);
 if(String(a[24])!==String(mul(pi,d)))throw Error('det M');
 const c=tab(49,j=>oSum(a.map((z,i)=>j<i||j-i>24?o:mul(z,bar(a[j-i]))))[0]);
 const rows=[v.slice(89,137)];
 for(let l=1;l<48;l++){
  let w=rows[l-1],y=[];
  for(let j=0;j<24;j++){
   let p=0n,q=0n;
   for(let i=0;i<24;i++){
    const [a,b]=M[i][j],r=w[2*i],s=w[2*i+1];
    p+=r*a+s*b;q+=-r*b+s*(a-b)
   }
   y.push(p,q)
  }
  rows.push(y)
 }
 const f={'':elt(0),0:coords[0],1:coords[1],2:coords[2],3:coords[3]},cache={};
 function ww(s){
   if(cache[s])return cache[s];
   if(!f[s])f[s]=times(f[s.slice(0,-1)],f[s.at(-1)]);
   return cache[s]=rows.map(w=>{let z=0n;for(let i in f[s])z+=w[2*i]*f[s][i][0]+w[2*i+1]*f[s][i][1];return z})
 }
 const rho=s=>-sum(ww(s).map((x,i)=>x*c[47-i])),L=rho(''),out=tab(4,i=>rho(String(i)));
 function J(f,h){
  let u=ww(h),v=ww(f),r=ww(''),s=ww(f+h),t=0n;
  for(let i=0;i<47;i++)for(let j=0;j<47-i;j++)t+=c[46-i-j]*(u[i]*v[j]-r[i]*s[j]);
  return t
 }
 let E=0n;
 for(let [a,...seq] of terms){
  let z=0n,t=seq.join('');
  for(let j=1;j<=5;j++)z=z*out[t[j]]+L**BigInt(j-1)*J(t.slice(0,j),t[j]);
  E+=a*z
 }
 let Q=N(pi)*E;
 if(G(out)!==q*Q)throw Error('G');
 return [q,...out,Q]
}
const orders=[[0,1],[0,1],[0,2],[0,2],[1,2],[1,2]];
function slot(index,sign,v){
 if(!sign)return {q:0n,Y:Array(6).fill(0n),J:o,m:1n};
 const src=provider(v),[q,a0,x0,h0,t0,Q]=src,k=v[137],b=v[141],c=v.slice(142,147),w=v.slice(147,153),rho=v.slice(153);
 const y=sc(k,[a0,x0,h0,t0]),dy=[...v.slice(138,141),0n];
 const [a,x,h,t]=add(y,sc(q,dy)),z=Q*k**6n+Gdelta(y,dy,q)[1];
 const g=[216n*a*a*h*(2n*h**3n+6n*a*a*h+x**3n),0n,9n*x**4n+72n*a*a*x*h,0n,6n*x*x,0n];
 const alpha=[b*q-c.reduceRight((s,a)=>(s+a)*t,0n),...c];
 let cols=[],row=[],m=alpha,s=b;
 for(let j=0;j<6;j++){
  cols.push(m);row.push(s);s=t*s-z*m[5];m=add([0n,...m.slice(0,5)],sc(-m[5],g))
 }
 const B=indices.map(i=>cols.map(o=>o[i])),D=det([row,...B.slice(1)]);
 function minor(I,J){return det(B.filter((_,i)=>!I.includes(i)).map(row=>row.filter((_,j)=>!J.includes(j))))}
 const wc=[...w.slice(1),-dot(w,g)];
 const [R,L]=[0,1].map(i=>sum(indices.map(j=>((i+j)%2?-1n:1n)*w[j]*minor([i],[j]))));
 let prev=0n,H=0n;
 for(let i=1;i<=5;i++){
  let delta=0n;
  for(let j=0;j<6;j++)for(let l=j+1;l<6;l++)
   delta+=((i+j+l)%2?-1n:1n)*(w[j]*wc[l]-w[l]*wc[j])*minor([0,i],[j,l]);
  prev=L*prev+R**BigInt(i-1)*delta;
  H-=(g[i+1]??1n)*R**BigInt(5-i)*prev
 }
 const A=a*R,X=x*R,P=h*R,cc=36n*A*P*P;
 let rs=36n*A*A*P,ss=-L*(L*L+3n*X*X);
 if(index%2)[rs,ss]=[ss,rs];
 const [i,j]=orders[index],u=[];
 u[i]=[cc+rs+ss,2n*ss];u[j]=[cc-rs-ss,-2n*ss];u[3-i-j]=[12n*A*P*(3n*X+L),24n*A*P*L];
 const Y=rot(rho,u.flat()),J=sc(BigInt(sign)*216n*A*P*P*q*H*N(rho),rho);m=BigInt(sign)*D;
 if(String(W(Y))!==String(sc(m,J)))throw Error('slot');
 return {m,Y,J,q,src}
}
function raw6(signs,v){
 const blocks=indices.map(i=>slot(i,signs[i],v.slice(155*i,155*(i+1))));
 const ms=blocks.map(o=>o.m),M=prod(ms),e=tab(7,i=>prod(ms.filter((_,j)=>j!==i)));
 const Y=[...blocks.map(o=>o.Y),v.slice(930)],X=plus(Y.map((y,i)=>sc(e[i],y)));
 let Z=plus(blocks.map(({J},i)=>sc(e[i]**2n,J)));
 let A=Y.map(split);
 for(let i=0;i<7;i++)for(let j=i;j<7;j++)for(let l=0;l<7;l++){
    if(i===j&&j===l&&i!==6)continue;
    const m=prod(ms.map((m,t)=>m**BigInt(2-Number(i===t)-Number(j===t)-Number(l===t))));
    if(!m)continue;
    Z=add(Z,sc(i===j?m:2n*m,plus(tab(3,h=>mul(mul(A[i][h],A[j][h]),bar(A[l][h]))))))
 }
 if(String(W(X))!==String(sc(M,Z)))throw Error('assembly');
 return {M,X,Z,blocks,raw:rot([Z[0]-2n*Z[1],-Z[0]-Z[1]],X)}
}
function solve6({signs,i,j,residues,order,u,g}){
 if(![i,j].every(Number.isInteger)||i<0||i>30||j<0||j>22||signs.length!==6||signs.some(s=>![0,1,-1].includes(s))||order.some(s=>!Number.isInteger(s))||String([...order].sort())!=='0,1,2,3,4,5'||u.length!==936||residues.length!==936)throw Error('format');
 const D=2n**BigInt(i)*3n**BigInt(j);
 if(residues.some(a=>a<0n||a>=D))throw Error('range');
 if(D!==1n&&residues.some(Boolean)&&raw6(signs,residues).raw.some(x=>x%D))throw Error('label');
 let trace=raw6(signs,add(residues,sc(D,u))),output=order.map(l=>fixed(trace.raw[l],D)*g);
 if(cubes(output)!==0n)throw Error('cube');
 return {...trace,output,D}
}


return solve6;
})();
