"""Polynomial parametrizations of zero sums of cubes. Preprint v1.1, Section 8.
Python 3.10+, no dependencies. Run with assertions enabled.
recover(P, layout, data) takes the ordered target and the center parameters.
build(label) compiles a fixed index into integer arithmetic. evaluate(T, inputs)
uses only constants, inputs and +, -, *. The illustrative indices are computed
from smaller witnesses. The large uniform residue bounds are proved in the paper,
not enumerated by this script. The optional one-secant and ten-variable examples
test additional identities. They make no claim of general ten-variable coverage.
"""
from itertools import combinations
def C(X):return sum(x*x*x for x in X)
def B(X,Y):return sum(x*x*y for x,y in zip(X,Y))
def mul(X,k):return tuple(x*k for x in X)
def sec(X,A):
 d,h=B(A,X),B(X,A)
 return tuple(d*x-h*a for x,a in zip(X,A))
def R(X):
 q=[(x,y,x*x-x*y+y*y) for x,y in zip(X[::2],X[1::2])]
 h=sum((x-2*y)*w for x,y,w in q);f=C(X)
 return tuple(t for x,y,w in q for t in (h*x+f*y,(h+f)*y-f*x))
def S(n,values):
 m=n//2
 b,x,z=values[:m],values[m:2*m],values[2*m]
 r=[t*t for t in b];s=[0]*m
 for (i,j),k in zip(combinations(range(m),2),values[2*m+1:]):
  s[i]+=k*r[j];s[j]-=k*r[i]
 X=tuple(y for i in range(m) for y in (x[i],s[i]-x[i]))+(z,)
 V=tuple(y for t in b for y in (t,-t))+(0,)
 h,f=3*B(X,V),C(X)
 return tuple(h*u-f*v for u,v in zip(X,V))
def unpermute(P,order):
 result=[0]*len(P)
 for i,t in zip(order,P):result[i]=t
 return tuple(result)

# Pairs for the polynomial difference in equation (15).
class Jet:
 def __init__(self,b,z,m): self.b,self.z,self.m=b,z,m
 def __add__(self,y):
  if isinstance(y,Jet):return Jet(self.b+y.b,self.z+y.z,self.m)
  return Jet(self.b+y,self.z,self.m)
 __radd__=__add__
 def __neg__(self):return Jet(-self.b,-self.z,self.m)
 def __sub__(self,y):return self+(-y)
 def __rsub__(self,y):return (-self)+y
 def __mul__(self,y):
  if isinstance(y,Jet):
   return Jet(self.b*y.b,self.b*y.z+self.z*y.b+self.m*(self.z*y.z),self.m)
  return Jet(self.b*y,self.z*y,self.m)
 __rmul__=__mul__

class Tape:
 def __init__(self):self.ops=[];self.idx={}
 def put(self,op,a,b=None):
  key=(op,a,b)
  if key not in self.idx:
   self.idx[key]=len(self.ops);self.ops.append(key)
  return Expr(self,self.idx[key])
 def variables(self,n):return [self.put("input",i) for i in range(n)]
class Expr:
 def __init__(self,t,i):self.t,self.i=t,i
 def other(self,z):
  return z.i if isinstance(z,Expr) else self.t.put("const",int(z)).i
 def __add__(self,y):return self.t.put("+",self.i,self.other(y))
 __radd__=__add__
 def __neg__(self):return self.t.put("-",self.other(0),self.i)
 def __sub__(self,y):return self.t.put("-",self.i,self.other(y))
 def __rsub__(self,y):return self.t.put("-",self.other(y),self.i)
 def __mul__(self,y):return self.t.put("*",self.i,self.other(y))
 __rmul__=__mul__
def evaluate(T,w):
 assert len(w)==T['inputs']
 a=[]
 for op,i,j in T['ops']:
  if op=='input':a.append(w[i])
  elif op=='const':a.append(i)
  elif op=='+':a.append(a[i]+a[j])
  elif op=='-':a.append(a[i]-a[j])
  elif op=='*':a.append(a[i]*a[j])
  else:raise ValueError(op)
 return tuple(a[i] for i in T['outputs'])

from math import gcd
def tri(n):return n*(n-1)//2
def count(n):
 if n==2:return 1
 assert n>=4
 return n+1 if n%2==0 else n+tri(n//2)+2*n*(n-1)+1
def Z(n,z):
 t=iter(z)
 if n==2:
  k=next(t);return (k,-k)
 if n%2==0:Y=R([next(t)for _ in range(n)])
 else:
  Y=S(n,[next(t)for _ in range(n+tri(n//2))])
  for _ in range(n):
   for i in range(n-1):
    j,k=[x for x in range(n)if x not in (i,i+1)][:2]
    a,b=next(t),next(t);H=[0]*n
    H[i],H[i+1],H[j],H[k]=a,-a,b,-b
    Y=sec(Y,H)
 return mul(Y,next(t))
def width(groups):return sum(count(len(g))for g in groups)
def center(groups,z):
 n=sum(map(len,groups));A=[None]*n;i=0
 for g in groups:
  r=len(g);U=Z(r,z[i:i+count(r)]);i+=count(r)
  for j,x in zip(g,U):A[j]=x
 assert i==len(z) and all(x is not None for x in A)
 return tuple(A)
def skew(v,k):
 r=[x*x for x in v];X=[0]*len(r);assert len(k)==tri(len(r))
 for (i,j),a in zip(combinations(range(len(r)),2),k):
  X[i]+=a*r[j];X[j]-=a*r[i]
 return tuple(X)
def raw(layout,z):
 n=sum(map(len,layout[-1]));A=[];i=0
 for groups in layout:
  assert sorted(x for g in groups for x in g)==list(range(n))
  k=width(groups);A.append(center(groups,z[i:i+k]));i+=k
 V=A.pop();X=skew(V,z[i:]);h,f=3*B(X,V),C(X)
 Y=tuple(h*x-f*v for x,v in zip(X,V))
 for a in reversed(A):Y=sec(Y,a)
 return Y
def ten(z):
 # Auxiliary ten-variable example. z=(v_1..v_5,K_12..K_45,g,u_1..u_5)
 v=z[:5];a=skew(v,z[5:15]);g=z[15];u=z[16:21]
 Y=tuple(x for ai,ui in zip(a,u)for x in (g*ai+ui,g*ai-ui))
 V=tuple(x for b in v for x in (b,-b))
 h=12*sum(ai*ui*vi for ai,ui,vi in zip(a,u,v))
 f=2*(g*g*C(a)+3*B(u,a))
 return tuple(h*y-f*b for y,b in zip(Y,V))
def build(label):
 # Only the fixed index is used here.
 M,b=label['M'],label['b'];order=label['order'];assert M>0
 fun=ten if label['layout']=='ten' else lambda x:raw(label['layout'],x)
 u0=fun(b);assert all(x%M==0 for x in u0)
 base=tuple(x//M for x in u0)
 T=Tape();z=T.variables(len(b)+1)
 out=fun([Jet(e,x,M)for e,x in zip(b,z)])
 Y=[None]*len(order)
 for i,r,t in zip(order,base,out):Y[i]=z[-1]*(r+t.z)
 return dict(inputs=len(z),ops=T.ops,outputs=[x.i for x in Y])
def bezout(v):
 # 返回 w 使 w·v²=gcd(v)²
 w=[];a=0
 for b in v:
  x,y=a,b*b;i,j,k,l=1,0,0,1
  while y:
   q=x//y;x,y=y,x-q*y;i,j,k,l=k,l,i-q*k,j-q*l
  w=[u*i for u in w]+[j];a=x
 assert a==gcd(*v)**2 and a==sum(i*b*b for i,b in zip(w,v))
 return w
def wedge(Y,w):return [Y[i]*w[j]-w[i]*Y[j]for i,j in combinations(range(len(Y)),2)]
def package(P,layout,z,m,order,scale,extra):
 M=abs(m);b=[(x+M//2)%M-M//2 for x in z]
 label=dict(layout=layout,M=M,b=b,order=list(order))
 inputs=[(x-r)//M for x,r in zip(z,b)]+[scale if m>0 else -scale]
 T=build(label)
 assert evaluate(T,inputs)==tuple(P) and C(P)==0
 return dict(P=P,label=label,inputs=inputs,info=extra,T=T)
def recover(P,layout,data):
 # Recover K and a residue index from a witness.
 assert C(P)==0 and any(P) and len(layout)==len(data)
 scale=gcd(*P);Y=tuple(x//scale for x in P);D=[];h=[]
 for groups,z in zip(layout[:-1],data[:-1]):
  A=center(groups,z);D.append(B(A,Y));h.append(B(Y,A))
  assert D[-1] and C(A)==0;Y=sec(Y,A)
 V=center(layout[-1],data[-1]);e=gcd(*V);c=B(Y,V)
 assert c and C(V)==B(V,Y)==0 and c%e==0
 z=[x for row in data for x in row]+wedge(Y,bezout(V))
 m=3*e**6*c
 for d in reversed(D):m=m*m*d**3
 assert raw(layout,z)==mul(tuple(x//scale for x in P),m)
 return package(P,layout,z,m,range(len(P)),scale,dict(D=D,h=h,c=c,e=e))
def tenrecover(P,v,order=tuple(range(10))):
 assert len(P)==10 and C(P)==0 and sorted(order)==list(range(10))
 scale=gcd(*P);Y=[P[i]//scale for i in order]
 s=[x+y for x,y in zip(Y[::2],Y[1::2])];g=gcd(*s)
 a=[x//g for x in s];u=[x-y for x,y in zip(Y[::2],Y[1::2])]
 e=gcd(*v);v=[i//e for i in v];c=sum(b*x*y for b,x,y in zip(v,a,u))
 assert B(v,a)==0 and c
 z=v+wedge(a,bezout(v))+[g]+u
 assert ten(z)==mul(Y,24*c)
 return package(P,'ten',z,24*c,order,scale,dict(g=g,a=a,u=u,v=v,c=c))
def canonical(n,short=False):
 assert n>=(16 if short else 12)
 def blocks(sizes):
  L=[];j=0
  for k in sizes:L.append(list(range(j,j+k)));j+=k
  assert j==n
  return L
 if short:return [blocks([4,4,4,n-12]),blocks([2,2,4,4,n-12])]
 return [blocks([4,4,n-8]),blocks([2,2,4,n-8]),blocks([2,2,2,2,n-8])]

import random
rng=random.Random(2515)
def show(name,r):
 T=r["T"];V=r['inputs'];L=r['label'];N=len(r["P"])
 assert evaluate(T,V)==tuple(r['P'])
 print(name, 'P',tuple(r['P']),'info',r['info'])
 print('M',L["M"],'inputs',T['inputs'],'nodes',len(T['ops']))
 assert all(t[0] in ('input','const','+','-','*') for t in T['ops'])
 rawf=ten if L['layout']=='ten' else lambda z:raw(L['layout'],z)
 for _ in range(70):
  t=[rng.randrange(-9,10)for _ in V]
  Y=evaluate(T,t);assert C(Y)==0
  F=rawf([a+L['M']*b for a,b in zip(L['b'],t)])
  assert all(Y[j]*L['M']==f*t[-1]for j,f in zip(L['order'],F))
 print('exact recovery and 70 random integer tests OK')
def many(P,arr):
 n=len(P);L=canonical(n,n==16);data=[]
 for row,A in zip(L,arr):
  z=[]
  for j,g in enumerate(row):
   # R(1,-1,0,0)=9(1,-1,0,0). Scale linear blocks by 9 too.
   if len(g)==2:
    assert A[g[0]]==-A[g[1]]
    z.append(A[g[0]]*9);continue
   u=sorted(g,key=lambda k:-A[k]);i,k=u[0],u[-1]
   assert A[i]==-A[k] and A[i]>0
   row[j]=[i,k]+u[1:-1];z.extend([1,-1,0,0,A[i]])
  assert center(row,z)==mul(A,9);data.append(z)
 z=[]
 for g in L[-1]:
  if len(g)==2:z.append(18)
  else:z.extend([1,-1,1,-1,1])
 assert center(L[-1],z)==tuple([18,-18]*(n//2))
 data.append(z)
 return recover(P,L,data)
if __name__=='__main__':
 show('10',tenrecover((5,-15,-9,-10,19,23,25,12,-24,-26),[1]*5))
 show('10g',tenrecover((-8,1,1,1,1,2,5,5,5,5),[1,0,0,0,1],[0,5,1,6,2,7,3,8,4,9]))
 show('12',many((41259,-41269,-2233,2261,4,-1,-19493,19486,-40487,2236,-2262,40499),
 [[-2,2,0,0,0,0,1,-1,2,0,0,-2],[-1,1,3,-3,0,0,-1,1,0,-3,3,0]]))
 show('16',many((-27,2562,6,-2550,-1267,1308,4,-9,-3,-2588,2556,5,-26,19,2561,-2551),
 [[0,-2,0,2,1,-1,0,0,0,2,-2,0,0,0,-2,2]]))
 # Extra modular tests, since degrees in the odd case grow rapidly.
 class F:
  p=1000000007
  def __init__(self,x):self.x=int(x)%self.p
  def __int__(self):return self.x
  def __add__(self,b):return F(self.x+int(b))
  __radd__=__add__
  def __neg__(self):return F(-self.x)
  def __sub__(self,b):return self+(-b)
  def __rsub__(self,b):return -self+b
  def __mul__(self,b):return F(self.x*int(b))
  __rmul__=__mul__
 for n in range(12,24):
  L=canonical(n);d=tri(n)+sum(map(width,L))
  ok=0
  for _ in range(25):
   Y=raw(L,[F(rng.randrange(F.p))for _ in range(d)])
   assert int(C(Y))==0
   ok+=int(any(map(int,Y)))
  print(n,'inputs before scale',d,'nonzero mod',F.p,ok)
  assert ok

