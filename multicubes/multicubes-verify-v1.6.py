"""Multicubes v1.6, §13, standard library only. Python >= 3.10. Run without -O.
Read old shifted certificates as input witnesses. Internally vertices are 0-based
and the distinguished zero vertex is the last one. No factorization routines.
"""
from itertools import combinations,product
from math import gcd,prod
from pathlib import Path
from random import Random
import sys,json
if not __debug__:raise SystemExit("Remove -O")
def dot(A,B):return sum(a*b for a,b in zip(A,B))
def B(A,Y):return sum(a*a*y for a,y in zip(A,Y))
def C(A):return B(A,A)
def combine(a,X,b,Y):return [a*x+b*y for x,y in zip(X,Y)]
def T(A,Y):return combine(B(A,Y),Y,-B(Y,A),A)
def bez(L):
 d=0;w=[]
 for x in L:
  a,b,c,e=1,0,0,1
  while x:
   q=d//x;d,x=x,d-q*x;a,c=c,a-q*c;b,e=e,b-q*e
  w=[a*i for i in w]+[b]
 return (-d,[-x for x in w]) if d<0 else (d,w)
def bases(v,g):
 b={2,g}|{abs(x+y) for x in v for y in v}|{abs(x-y) for x in v for y in v}
 b-={0,1}
 while True:
  for x,y in combinations(sorted(b),2):
   a=gcd(x,y)
   if a>1:
    b=(b-{x,y})|{a,x//a,y//a};b.discard(1);break
  else:return sorted(b)
def val(x,b,L):
 if not x:return L
 r=0
 while not x%b:r+=1;x//=b
 return r
def divs(v,d):assert d and v%d==0;return v//d
def solve(a,b,m):
 # a*x=b (mod m)
 g=gcd(a,m)
 return (divs(b,g)*pow(a//g,-1,m//g))%(m//g)
def crt(congs):
 m=prod(q for q,a in congs)
 return sum(m//q*pow(m//q,-1,q)*a for q,a in congs)%m
def groups(n,E):
 c=list(range(n))
 for i,j in E:
  a,b=c[i],c[j];c=[a if x==b else x for x in c]
 return [[i for i,x in enumerate(c) if x==r] for r in sorted(set(c))]
def quad(v,E):return [v[i]**2-v[j]**2 for i,j in E]
def forward(E,data):
 # All arithmetic up to the fixed 16 is integral polynomial evaluation.
 t,h0,q,y,rows,K,x=data
 v=y+[0];G=1;theta=quad(v,E);cc=groups(len(v),E)
 for signs,row in zip(product([1,-1],repeat=len(y)),rows,strict=True):
  b,f,z,X=row;W=[0]*len(v);sg=signs+(1,);N={}
  for j,I in enumerate(cc):
   L=prod(a for i,a in enumerate(f) if (i>>j)&1)
   n=b*prod(a*a for i,a in enumerate(f) if not (i>>j)&1)
   for i in I:
    common=0 if len(y) in I else z[j]
    p=0 if i==len(y) else X[i]
    W[i]=L*(sg[i]*common+n*p);N[i]=(common,n,p)
  Q=[]
  for i,j in E:
   a,n,u=N[i];b0,n0,w=N[j];assert a==b0 and n==n0
   Q.append(2*a*(sg[i]*u-sg[j]*w)+n*(u*u-w*w))
  g=b*prod(f)**2
  theta=[g*a+G*b1+2*(v[i]*W[i]-v[j]*W[j]) for a,b1,(i,j) in zip(theta,Q,E)]
  v=combine(g,v,G,W);G*=g
 assert quad(v,E)==[G*r for r in theta]
 a=[q*p for p in x]
 for z1,(i,j) in zip(K,combinations(range(len(x)),2),strict=True):
  a[i]+=z1*theta[j];a[j]-=z1*theta[i]
 u=h0*dot(x,theta)
 return [16*t*G*q,16*t*h0]+[8*i for i in v[:-1]]+[4*i for i in a]+[u]
def fixed16(E,data):
 r=[divs(x,16) for x in forward(E,data)]
 # Equivalent to the residue-tuple and fixed difference circuit at the chosen inputs.
 d,h=r[:2];m=len(data[3]);v=r[2:2+m];a=r[2+m:-1];u=r[-1]
 assert d*u==h*dot(quad(v+[0],E),a)
 return d,h,v,a,u
def recover(E,v0,a,d,h):
 v=v0+[0];m=len(v0);theta=quad(v,E);u=divs(h*dot(a,theta),d)
 t=gcd(d,h);h0=h//t;g=gcd(d//t,*theta);q=d//(t*g)
 cc=groups(m+1,E)
 rows=[];signs=list(product([1,-1],repeat=m))
 for sg in signs:rows.append([1,[1]*(1<<len(cc)),[0]*len(cc),[0]*m])
 choices=[[] for sg in signs]
 for p in bases(v,g):
  e=val(g,p,0)
  if not e:continue
  sg=[1]*m;r=[];roots=[]
  for I in cc:
   i=min(I,key=lambda i:val(v[i],p,e))
   b=val(v[i],p,e)
   r.append(min(b,e//2));roots.append(i if 2*b<e else m)
   if 2*b>=e:continue
   for l in I:
    assert l<m
    if 2*(v[l]-v[i])%p**(e-b):sg[l]=-1
    assert not (2*(v[l]-sg[l]*v[i]))%p**(e-b)
  j=signs.index(tuple(sg));rows[j][0]*=p**(e%2)
  for level in range(1,e//2+1):
   mask=sum(1<<k for k,r1 in enumerate(r) if r1>=level)
   rows[j][1][mask]*=p
  choices[j].append((p**e,roots))
 y=[2*x for x in v0]
 for sg,row,tests in zip(signs,rows,choices):
  b,f,z,x=row;G=b*prod(f)**2;H=g//G
  W=[0]*m
  for j,I in enumerate(cc):
   L=prod(a1 for i,a1 in enumerate(f) if (i>>j)&1)
   M=G//L
   if m not in I:
    z[j]=crt([(b1,solve(H*L,2*v[roots[j]],gcd(b1,M))) for b1,roots in tests])
   for i in I:
    if i==m:continue
    x[i]=solve(H*M,2*v[i]-H*L*sg[i]*z[j],G)
    W[i]=L*sg[i]*z[j]+M*x[i];y[i]-=H*W[i]
 y=[divs(p,g) for p in y]
 theta0=[b//g for b in theta];b,w=bez(theta0+[q]);assert b==1
 w=w[:-1];K=[a[i]*w[j]-a[j]*w[i] for i,j in combinations(range(len(a)),2)]
 x=[divs(4*(a1*(1-dot(w,theta0))+wj*dot(theta0,a)),q) for wj,a1 in zip(w,a)]
 data=[t,h0,q,y,rows,K,x]
 assert fixed16(E,data)==(d,h,v0,a,u)
 return data
def cancel(A,V,l,P0,d,h,u):
 e=B(V,l);t=e*h;U=combine(e,P0,-(u+B(V,P0)),l)
 X=combine(t,A,d,U);assert C(A)==C(V)==B(V,X)==0
 b=B(A,V);a=B(V,A);r=B(U,V);f=C(U)
 gamma=sum(a1*x*v for a1,x,v in zip(A,U,V));alpha=B(A,U);beta=B(U,A)
 p=t*t*b+2*t*d*gamma+d*d*r;Q=3*t*t*alpha+3*t*d*beta+d*d*f
 R=combine(3*p,U,-Q,V);s=3*p*t
 L=6*t*gamma*alpha+3*d*r*alpha-3*t*beta*b-d*f*b
 W=3*p*(3*t*r*alpha-t*b*f+3*d*r*beta-2*d*f*gamma)+Q*((3*t*beta+d*f)*a-3*t*alpha*B(V,U))
 F=combine(L,R,-W,A);Z=combine(3*p,X,-C(X),V)
 assert B(A,R)==d*L and s*L+B(R,A)==d*W
 assert T(A,Z)==[d**3*x for x in F] and C(F)==0
 return F
def placed(x,order):
 z=[0]*len(order)
 for u,i,j in zip(x,order[::2],order[1::2]):z[i]=u;z[j]=-u
 return z
def old(cert,detail=True):
 data=cert['inputs'];n=data['n'];m=min(5,n//2)
 assert data['kind']=='shifted'
 P=list(map(int,cert['vector']));P=[x//gcd(*P) for x in P];assert C(P)==0
 O=data['order'];L=data['other'];M=int(data['M'])
 t=[int(b)+M*int(x) for b,x in zip(data['b'],data['u'])]
 a,v=t[:m],t[m:2*m];A=placed(a,L);V=placed(v,O)
 E=[tuple(min(m,O.index(i)//2) for i in L[j:j+2]) for j in range(0,2*m,2)]
 D=B(A,P);h=-B(P,A);Y=T(A,P);c=B(Y,V);assert c and D and not B(V,Y)
 r=recover(E,v,a,D,h);d,h,v1,a1,u=fixed16(E,r)
 assert u==-B(V,P);b,l=bez([x*x for x in V]);assert b==1
 F=cancel(placed(a1,L),placed(v1,O),l,P,d,h,u);N=(3*c)**2
 assert F==[N*x for x in P] and M==N*abs(D)**3
 if detail:print('n',n,'D',D,'B(A,V)',B(A,V),'c',c,'M',M,'new M',N,'digits',len(str(M)),len(str(N)))
 return r
def randomtest():
 rng=Random(3412);dy=0;zero=0
 def y():return rng.randint(-15,15)
 def perturb(o):
  if type(o)==list:return [perturb(x) for x in o]
  return o+16*rng.randint(-1,1)
 for j in range(420):
  m=3+j%2;n=2*m+(j//2)%2
  O=list(range(n));L=O.copy();rng.shuffle(L)
  E=[(L[i]//2,L[i+1]//2) for i in range(0,2*m,2)]
  b=2**rng.randint(1,9)*3**rng.randint(0,4)*5**rng.randint(0,3);root=y()
  v=[(rng.choice([-root,root])+b*y()) for i in range(m)]
  if j%3==0:v=[b*y() for i in range(m)]
  if j%5==0:v=[(b//2)*rng.choice([1,-1])+y()*b for i in range(m)]
  a=[y() for i in range(m)];h=y();d=gcd(b,h*dot(a,quad(v+[0],E)));dy+=int(d%2==0)
  if j%2:d=-d
  data=recover(E,v,a,d,h)
  for p in [data,perturb(data)]:
   D,H,w,A,u=fixed16(E,p)
   zero+=int(D==0)
   cancel(placed(A,L),placed(w,O),[y() for _ in O],[y() for _ in O],D,H,u)
 print('420 graph witnesses, including',dy,'even moduli. 420 additional perturbed residue inputs. Zero D:',zero)
 for j in range(60):
  # d = 0 occurs in the free polynomial.
  m=3;L=list(range(6));O=[0,2,1,4,3,5];E=[(O[i]//2,O[i+1]//2) for i in range(0,6,2)]
  a=[y() for i in range(3)];v=[y() for i in range(3)]
  data=recover(E,v,a,1,0);data[0]=0
  d,h,w,a1,u=fixed16(E,data);assert not d
  cancel(placed(a1,O),placed(w,L),[y() for x in O],[y() for x in O],d,h,u)
 print('60 zero-modulus polynomial checks')
if __name__=='__main__':
 randomtest()
 for name in sys.argv[1:]:
  z=json.loads(Path(name).read_text());cases=[z] if isinstance(z,dict) else z
  used=0
  for cert in cases:
   if cert['inputs']['kind']=='shifted':old(cert,len(cases)==1);used+=1
  print('converted',used,Path(name).name)

