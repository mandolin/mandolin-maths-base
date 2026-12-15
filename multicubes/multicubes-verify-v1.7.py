"""v1.7 Proposition 22 and the fixed center of Section 13.3. Python 3.10+."""
from itertools import product
from math import gcd
import sys
if not __debug__:raise SystemExit('Keep assertions enabled')
U=[1,1,-1,-1,1,-1]
V=[1,-1,1,-1,0,0]
A=[3,4,5,-6,0,0]
W=[1,2,-1,-2,-2,2]
def B(x,y):return sum(a*a*b for a,b in zip(x,y))
def C(x):return B(x,x)
def comb(a,x,b,y):return [a*u+b*v for u,v in zip(x,y)]
def T(a,x):return comb(B(a,x),x,-B(x,a),a)
def paired(I):
 if not I:yield ();return
 for i in range(1,len(I)):
  for p in paired(I[1:i]+I[i+1:]):yield ((I[0],I[i]),)+p
def center(p,a=(1,-2,3)):
 x=[0]*6
 for (i,j),w in zip(p,a):
  x[i]=w;x[j]=-w
 return x
def point(t):
 assert t>0 and t%2
 X=[1+t,1+2*t,-1+4*t,-1-7*t,1+3*t,-1-3*t+3*t*t]
 b=-4*(3*t+2);h=t*(3*t**4-9*t**3+6*t**2-24*t-19)
 R=comb(b,X,-h,V);g=gcd(*R)
 assert B(V,X)==0 and B(X,V)==3*t*b and C(X)==9*t*h
 assert C(R)==0 and B(V,R)==0 and B(R,V)==3*t*b**3 and gcd(g,t)==1
 P=[x//g for x in R]
 assert gcd(*P)==1 and not C(P) and B(P,V)!=0 and B(P,V)%t==0
 return P
def witness(t):
 P=point(t)
 assert len(set(map(abs,P)))==6 and all(P)
 Y=T(A,P);s=[Y[i]+Y[j] for i,j in [(0,2),(1,4),(3,5)]]
 assert B(W,Y)%t==0
 k=t
 while k%3==0:k//=3
 assert gcd(2*s[0],k)==gcd(B(Y,W),k)==1
 # Lift simultaneously from modulus k to k^4, preserving a unit tangent value.
 w=1
 if k>1:
  mod=k
  for _ in range(2):
   mod=mod**2
   w=(w-(s[0]*w*w+4*s[1]+4*s[2])*pow(2*s[0]*w,-1,mod))%mod
  vv=[w,2,-w,-2,-2,2]
  assert B(vv,Y)%(k**4)==0 and gcd(B(Y,vv),k)==1
 return P
if __name__=='__main__':
 Z=T(A,U)
 assert C(A)==0 and B(A,U)==-36 and B(W,A)==0 and B(A,W)==-56
 assert Z==[-54,-60,6,72,-36,36] and B(W,Z)==0 and B(Z,W)==-288
 pp=list(paired(tuple(range(6))));assert len(pp)==15
 for t in range(1,2002,2):
  P=witness(t);X=[x%t for x in P]
  for k,p in enumerate(pp):
   a=center(p,(1,k-4,11))
   assert B(X,a)%t==0
   X=[x%t for x in T(a,X)]
   assert len({x*x%t for x in X})==1
  for p in pp:assert B(X,center(p))%t==0
 print('1001 odd inputs. 15 successive modular steps per input, all 15 terminal matchings, fixed-center lift away from 3.')
 for t in [1009,10**80+1]+[int(x) for x in sys.argv[1:]]:
  P=witness(t)
  print('t',t,'primitive',P if t<10**6 else 'large','direct c/t',B(P,V)//t if t<10**6 else 'nonzero integer','new local c mod t',B(T(A,P),W)%t)

