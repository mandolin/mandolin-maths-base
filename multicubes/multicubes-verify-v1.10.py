"""Section 16 of v1.10. Standard Python 3.10+. Never run with -O."""
from math import gcd
from itertools import combinations,product
from functools import lru_cache
from random import Random
from pathlib import Path
from collections import Counter
import json,sys
if not __debug__: raise SystemExit("Enable assertions")
def B(A,P): return sum(x*x*y for x,y in zip(A,P))
def C(P):return B(P,P)
def T(A,P):
 d,h=B(A,P),B(P,A)
 return [d*x-h*y for x,y in zip(P,A)]
def G(X,V):
 assert not C(V) and not B(V,X)
 return [3*B(X,V)*x-C(X)*y for x,y in zip(X,V)]
def norm(z):
 a,b=z;return a*a-a*b+b*b
def mul(z,w):
 a,b=z;c,d=w;return (a*c-b*d,a*d+b*c-b*d)
def conj(z):return z[0]-z[1],-z[1]
def div(z,w):
 a,b=mul(z,conj(w));q=norm(w);assert q and not a%q and not b%q
 return a//q,b//q
def nearest(a,N): return (2*a+N)//(2*N)
@lru_cache(300000)
def euclid(z,w):
 while w!=(0,0):
  n=norm(w);t=tuple(nearest(x,n) for x in mul(z,conj(w)))
  r,s=mul(t,w);z,w=w,(z[0]-r,z[1]-s);assert norm(w)<n
 return z
def R(X):
 f=sum(x**3+y**3 for x,y in X)
 h=sum((x-2*y)*norm((x,y)) for x,y in X)
 return [u for x,y in X for u in (h*x+f*y,(h+f)*y-f*x)]
def pairs(I):
 if not I:yield ();return
 for k in range(1,len(I)):
  for t in pairs(I[1:k]+I[k+1:]):yield ((I[0],I[k]),)+t
@lru_cache(None)
def orders(n):
 ans=[]
 for m in pairs(tuple(range(n))):
  for sign in product((1,-1),repeat=n//2-1):
   ans.append(tuple(x[::d] for x,d in zip(m,sign+(1,))))
 return ans
def minimum(P):
 if len(P)%2: P=P+[0]
 assert not C(P) and gcd(*P)==1
 best=None
 for layout in orders(len(P)):
  Z=[(P[i],P[j]) for i,j in layout]
  h=sum((x-2*y)*norm((x,y)) for x,y in Z)
  if not h:continue
  delta=Z[0]
  for z in Z[1:]:
   if norm(delta)==1:break
   delta=euclid(delta,z)
  q=norm(delta)**2;assert not h%q
  if best is None or abs(h//q)<best[0]:
   X=[div(z,delta) for z in Z]
   assert R(X)==[h//q*P[i] for e in layout for i in e]
   best=(abs(h//q),h//q,layout,delta,X)
 assert best
 return best
def prime(p):return p>2 and all(p%i for i in range(2,int(p**.5)+1))
def check_barrier(obj):
 P=list(map(int,obj['P']));n=len(P);k=obj['K'];g=int(obj['content'])
 assert n in [6,7] and obj['n']==n and k==128
 assert not C(P) and gcd(*P)==1 and all(P) and len(set(map(abs,P)))==n
 assert all(sum(a)!=0 for a in combinations(P,4))
 w=list(map(int,obj['inputs']));assert len(w)==2*n-2
 def run(w):
  u,x=w[:n-1],w[n-1:]
  u.insert(5,-u[0]-u[1]-u[4]);x.insert(3,-sum(x[:3]))
  a=G(u,[1,-1,0,0,1,-1]+[0]*(n-6));y=G(x,[1,-1,1,-1,0,0]+[0]*(n-6))
  assert C(a)==C(y)==0
  return a,T(a,y)
 A,F=run(w)
 assert F==[g*x for x in P] and g==(12 if n==6 else 6)
 assert all(sum(q)!=0 for q in combinations(A,2)) or not any(all(D[i]+D[j]==0 for i,j in m) for m in pairs(tuple(range(n+(n%2)))) for D in [A+[0]*(n%2)])
 # Fixed-residue polynomial, including its individual-coordinate edits.
 for h in range(len(w)):
  c=w[:];c[h]+=g*(h+1);_,f=run(c);assert not C(f) and gcd(*f)%g==0
 V=P+[0]*(n%2);bad=set(range(1,k+1))|set(range(-k,0))
 cover={}
 for i,j,p,c in obj['cert']:
  assert 0<=i<j<n and prime(p) and p%12==1 and c in [-1,1]
  assert all(x%p==0 for l,x in enumerate(V) if l not in [i,j])
  s=(V[i]+V[j])%p;assert s and pow(s,(p-1)//2,p)==c%p
  cover.setdefault((i,j),set()).update(t for t in bad if pow((t*s)%p,(p-1)//2,p)==p-1)
 assert all(S==bad for S in cover.values())
 count=0
 for m in pairs(tuple(range(len(V)))):
  assert any(edge in cover for edge in m)
  count+=1
 assert count==(15 if n==6 else 105)
 if n==7:
  for j in range(7):
   # The eight-slot matchings exhaust the original three pairs and one possible extra weight.
   assert sum((j,7) in m for m in pairs(tuple(range(8))))==15
 b=minimum(P)[0];assert b>k
 print('barrier:',n,'max digits',max(len(str(abs(x))) for x in P),'fixed divisor',g,'edges',len(cover),'local tests',len(obj['cert']),'matchings',count,'signed costs excluded per matching',len(bad),'minimum rotation |b| digits',len(str(b)),flush=True)
def phi(t):
 a,b,c,l,m,h,x,y,z,*e=t
 X=[x,l*b*b+m*c*c-x,y,h*c*c-l*a*a-y,z,-m*a*a-h*b*b-z]+e
 return G(X,[a,-a,b,-b,c,-c]+[0]*len(e))
def mainpoly(z):
 n=(len(z)-6)//2
 b=[-1,0,1,0,-1,1,-1,1,0]+[0]*(n-6)+[1,0,0,0,-1,0,1,-1,1]+[0]*(n-6)
 t=[x+6*y for x,y in zip(b,z)]
 w=T(phi(t[:n+3]),phi(t[n+3:]))
 assert gcd(*w)%6==0 and not C(w)
 return [x//6 for x in w]
def algebra():
 r=Random(8654)
 for n in [6,7,8,9,10,12,19]:
  assert mainpoly([0]*(2*n+6))==[1,-7,6,0,1,5]+[0]*(n-6)
  for _ in range(120):mainpoly([r.randint(-999,999) for _ in range(2*n+6)])
 for _ in range(800):
  x=[(r.randrange(-13,14),r.randrange(-13,14)) for i in range(4)];w=(r.randrange(-9,10),r.randrange(-9,10))
  y=R(x);assert C(y)==0 and R([mul(z,w) for z in x])==[a*norm(w)**2 for a in y]
  u,v=x[3];assert y[-1]==sum(((2*v-u)*a-(u+v)*b)*norm((a,b)) for a,b in x[:3])-norm((u,v))**2
  ctr=[r.randrange(-15,16) for i in range(4)];A=[t for a in ctr for t in (a,-a)]
  D=T(A,y);h=ctr[-1]
  assert D[7]==sum((y[2*i]+y[2*i+1])*(y[7]*a*a+h*(y[2*i]-y[2*i+1])*a) for i,a in enumerate(ctr[:3]))+h*h*(y[6]+y[7])*y[6]
  assert C([A[7]*j-y[7]*i for i,j in zip(A,y)])==3*A[7]*y[7]*D[7]
  assert sum((y[2*i]+y[2*i+1])*(2*y[7]*ctr[i]+h*(y[2*i]-y[2*i+1]))**2 for i in range(3))*3+h*h*(sum((y[2*i]+y[2*i+1])**3 for i in range(3))+4*(y[6]+y[7])**3)==12*y[7]*D[7]
 print('fixed map 840 edits plus seven origins. 800 rotation and zero-slot identity checks.')
def record(data):
 for obj in data:
  z=list(map(int,obj['z']));P=mainpoly(z)
  assert P==list(map(int,obj['result'])) and gcd(*P)==1
  assert all((x-int(y))%obj['p']==0 for x,y in zip(P,obj['target']))
 print(len(data),'primitive residue certificates replayed.')
if __name__=='__main__':
 algebra()
 parent=Path(__file__).parent
 for t in json.loads((parent/'barriers.json').read_text()):check_barrier(t)
 for q in [[1,3,8,-2,-4,-5,-7],[2,-7,-5,-9,-3,6,10],[33,-5,-13,-18,-21,-21,-21]]:
  print(q,minimum(q))
 if (parent/'primitive.json').is_file():record(json.loads((parent/'primitive.json').read_text()))
 if '--box' in sys.argv:
  for n in [6,7]:
   samples=[list(map(int,q.split())) for q in (parent/'all.txt').read_text().splitlines() if len(q.split())==n]
   counts=Counter(minimum(p)[0] for p in samples)
   print(n,len(samples),'exact 1',counts[1],'<=128',sum(v for k,v in counts.items() if k<=128),'max',max(counts))
