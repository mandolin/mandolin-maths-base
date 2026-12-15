"""Companion checks for Wang Mite, Polynomial parametrizations of zero sums
of cubes in six or more variables, v1.0. Python 3 + SymPy.
Run with assertions enabled. This is not an implementation of the
simultaneous divisibility theorem and does not test the global norm theorem.
"""
from itertools import combinations
from itertools import product,combinations_with_replacement
from collections import Counter,defaultdict
from random import Random
import sympy as s
if not __debug__:raise RuntimeError("Enable assertions")
rng=Random(261000569)
def C(z):return sum(t**3 for t in z)
def pol(xs,ys):return sum(x*x*y for x,y in zip(xs,ys))
def pairs(z):return list(zip(z[::2],z[1::2]))
def AB(z):
 S=[(x,y,x*x-x*y+y*y)for x,y in pairs(z)]
 return sum(x*g for x,y,g in S),sum(y*g for x,y,g in S)
def lam(z,u,v):
 return tuple(c for x,y in pairs(z)for c in (u*x+v*y,(u+v)*y-v*x))
def even(z):
 a,b=AB(z)
 return lam(z,a-2*b,a+b)
def cen(p,a):
 d=pol(a,p);h=pol(p,a)
 return tuple(d*x-h*y for x,y in zip(p,a))
def tangent(b,K,x,e):
 m=len(b);u=[sum(K[i][j]*b[j]**2 for j in range(m)) for i in range(m)]
 X=tuple(j for v,w in zip(x,u) for j in (v,w-v))+(e,)
 v=tuple(t for i in b for t in (i,-i))+(0,)
 h=pol(X,v);f=C(X)
 return tuple(3*h*t-f*y for t,y in zip(X,v)),3*h
def symbolic():
 x,y,u,v=s.symbols('x y u v')
 n=x*x-x*y+y*y
 r,t=lam((x,y),u,v)
 assert s.expand(C((r,t))-(u*u+u*v+v*v)*(u*(x+y)-v*(x-2*y))*n)==0
 a,b,d,h,f,g=s.symbols('a b d h f g')
 assert s.expand(u*(d*v)-v*(d*u))==0
 assert s.expand(d*d*h-2*d*h*d+h*h*0+d*d*h)==0
 # Polarization.
 assert s.expand((d*x-h*y)**3-d**3*x**3+3*d*d*h*x*x*y-3*d*h*h*x*y*y+h**3*y**3)==0
 assert s.expand((x+y)**3+3*(x+y)*(x-y)**2-4*C((x,y)))==0
 assert s.expand((a+b)*(a*a-a*b+b*b)-a**3-b**3)==0
 # Split coordinates. z+w=x+y，zw=x²−xy+y²
 j=s.sqrt(-3)
 z=(x+y+(x-y)*j)/2
 w=(x+y-(x-y)*j)/2
 # z*w=n，C=z*w*(z+w)
 assert s.expand(z*w-n)==0 and s.expand(z*w*(z+w)-C((x,y)))==0
 print('symbolic identities PASS')
def even_target(z):
 assert C(z)==0
 if not any(z):return 'zero'
 n=len(z);c=list(range(n))
 for shift in (0,1):
  I=c[shift:]+c[:shift]
  for j in range(-1,n//2):
   J=I.copy()
   if j>=0:J[2*j],J[2*j+1]=J[2*j+1],J[2*j]
   w=tuple(z[i]for i in J)
   a,b=AB(w);d=a-2*b
   if d:
    # Only the required target quotients are checked here.
    assert a+b==0 and d==3*a
    assert lam(w,1,0)==w and even(w)==tuple(d*v for v in w)
    restored=[0]*n
    for i,r in zip(J,lam(w,1,0)):restored[i]=r
    assert tuple(restored)==z
    return ('raw' if j<0 else 'swap')+str(shift)
 raise AssertionError(z)
def box(n,b):
 G=defaultdict(list)
 for z in product(range(-b,b+1),repeat=n//2):G[C(z)].append(z)
 T=Counter()
 for h,V in G.items():
  for x in V:
   for y in G[-h]:
    T[even_target(x+y)]+=1
 print('C',n,'box',b,'count',sum(T.values()),dict(T))
def odd_test():
 for z,b in [((-7,-1,4,4,6),(1,1)),((-8,-4,6,6,-4,-2,6),(1,1,0)),((-8,-8,-6,7,-8,-3,4,7,7,7,7),(1,4,0,0,0))]:
  u=[x+y for x,y in pairs(z)];w=[1]+[0]*(len(u)-1)
  K=[[a*q-p*c for c,q in zip(u,w)]for a,p in zip(u,w)]
  X,H=tangent(b,K,z[::2],z[-1]);assert H and X==tuple(H*x for x in z)
  print('tangent',len(z),'scale',H)
 # Nine-variable example, including the inverse permutation.
 P=(1,)*8+(-2,)
 A=(1,1,-1,0,0,0,0,0,-1)
 Q=cen(P,A)
 assert Q==(4,4,-2,1,1,1,1,1,-5)
 I=(8,3,0,2,5,6,1,4,7)
 W=tuple(Q[i]for i in I);u=[x+y for x,y in pairs(W)]
 b=(1,1,1,0);a=[1,0,0,0]
 K=[[r*l-h*t for t,l in zip(u,a)]for r,h in zip(u,a)]
 Z,H=tangent(b,K,W[::2],W[-1])
 assert H and Z==tuple(H*x for x in W)
 U=tuple(Z[I.index(i)]for i in range(9))
 assert cen(U,A)==tuple(H*H*x for x in P)
 print('nine example',P,A,Q,I,W,u,H,'scale',H*H)
def tests():
 for m in range(2,9):
  for _ in range(100):
   v=lambda N:tuple(rng.randint(-7,7)for i in range(N))
   U=even(v(2*m));V=even(v(2*m));assert C(U)==C(V)==0
   assert C(cen(U,V))==0 and cen(cen(U,V),V)==tuple(pol(V,U)**3*x for x in U)
   a=v(m);r=[v(m)for j in range(m)];K=[[r[i][j]-r[j][i]for j in range(m)]for i in range(m)]
   assert C(tangent(a,K,v(m),1)[0])==0
 print('700 rotation / secant / tangent tests PASS')
def split():
 a,b,x,y=s.symbols('a b x y')
 j=s.sqrt(-3);o=(-1+j)/2
 z=lambda x,y:(x+y+j*(x-y))/2
 w=lambda x,y:(x+y-j*(x-y))/2
 X,Y=lam((x,y),a-2*b,a+b)
 assert s.expand(z(X,Y)-j*w(a,b)*z(x,y))==0
 assert s.expand(w(X,Y)+j*z(a,b)*w(x,y))==0
 print('split change of coordinates and constant sqrt(-3) PASS')
def two():
 count=0
 for n in (7,9):
  for ev in combinations_with_replacement([0,2,4,6],n-2):
   assert any(sum(z)%8==0 for k in (2,4) for z in combinations(ev,k))
   count+=1
  for k in range(4,n,2):
   z=(1,)*k+(0,)*(n-k)
   a=(1,-1,1)+(0,)*(k-3)+(-1,)+(0,)*(n-k-1)
   assert C(a)==0 and pol(a,z)%2 and pol(z,a)%2
   assert sum(x%2 for x in cen(z,a))==k-2
 print('parity multisets and parity adjustments PASS',count)

def seven():
 P=(2,-7,-5,-9,-3,6,10)
 assert C(P)==0
 a,b,c=[x+y for x,y in pairs(P)]
 k=-(a**3+b**3+c**3+4*P[-1]**3)//3
 d=c+2*P[-1]
 assert (a,b,c,k,d)==(-5,-14,3,-386,23)
 # No primitive zero of this particular diagonal form mod 9.
 assert not any((a*x*x+b*y*y+c*z*z)%9==0 and any(h%3 for h in (x,y,z))
                for x,y,z in product(range(9),repeat=3))
 u,v,t=9,2,-5
 r,w=0,1
 assert a*u*u+b*v*v==k-c*t*t==-461
 assert 2*(a*r*r+b*w*w)==t-d==-28
 Q=tuple(j for M,h in zip((a,b,c),(u,v,t)) for j in ((M+h)//2,(M-h)//2))+(P[-1],)
 assert Q==(2,-7,-6,-8,-1,4,10) and C(Q)==0
 A=tuple(x-y for x,y in zip(P,Q))
 D=pol(A,P)
 assert C(A)==0 and pol(P,A)==D==-2
 assert cen(P,A)==tuple(D*x for x in Q) and cen(Q,A)==tuple(D*x for x in P)
 I=(0,1,2,3,5,6,4)
 W=tuple(Q[i] for i in I)
 S=tuple(x+y for x,y in pairs(W))
 assert S==(-5,-14,14)
 B=(r,w,1)
 assert sum(x*b*b for x,b in zip(S,B))==0
 e=(0,1,0)
 K=[[x*q-p*y for y,q in zip(S,e)]for x,p in zip(S,e)]
 Z,h=tangent(B,K,W[::2],W[-1])
 assert h==-336 and Z==tuple(h*x for x in W)
 U=tuple(Z[I.index(i)] for i in range(7))
 assert cen(U,A)==tuple(D*h*h*x for x in P)
 print('seven example PASS',Q,'D =',D,'tangent =',h,'scale =',D*h*h)

def quartics():
 # k/c = (d + alpha*s^2)^2 + beta*v^2 over F_p.
 # Each nonzero alpha or beta need only be taken up to square class.
 cases=0
 for p in s.primerange(29,102):
  sq={w*w%p for w in range(1,p)}
  nonsq=next(i for i in range(1,p) if i not in sq)
  for alpha,beta in product((1,nonsq),repeat=2):
   for d in range(p):
    vals={((d+alpha*x)**2+beta*y)%p for x in sq for y in sq}
    assert all(t in vals for t in range(1,p))
    cases+=p-1
 print('finite-field checks for primes from 29 through 101 PASS',cases)

def line_samples():
 T=s.symbols('T')
 for P in ((2,-7,-5,-9,-3,6,10),(-8,-8,-5,-2,4,4,7,7,7)):
  assert C(P)==0
  n=len(P)
  hits=0
  for _ in range(8):
   X=tuple(rng.randint(-7,7)+rng.randint(-7,7)*T for i in range(n-1))
   A=tuple(s.expand(x)for x in even(X))+(0,)
   Y=cen(P,A)
   f=[s.Poly(x+y,T,domain=s.ZZ)for x,y in pairs(Y)]
   if any(g.degree()!=8 for g in f):continue
   if n==7:
    J=sum(g**3 for g in f)+4*s.Poly(Y[-1],T,domain=s.ZZ)**3
    if J.degree()!=24:continue
    f.append(J)
   if any(s.gcd(g,h).degree()!=0 for i,g in enumerate(f)for h in f[:i]):continue
   hits+=1
  assert hits
  print('sample lines in last center only',n,'variables:',hits,'of 8 coprime')
if __name__=="__main__":
 symbolic();split();odd_test();seven();tests();two();quartics();line_samples()
 for n,b in ((4,12),(6,5),(8,3),(10,2)):box(n,b)
 print('PASS. Finite and symbolic checks only. No proof of global coverage or of the external theorem.')
