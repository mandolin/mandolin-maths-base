"""Polynomial parametrizations of zero sums of cubes. Preprint v1.4, Sections 8 to 11.
Python 3.10+, no dependencies. Run with assertions enabled.
Pass a new output filename as the first argument to save the six-term lift table.
recover(P, layout, data) takes the ordered target and the center parameters.
build(label) compiles a fixed index into integer arithmetic. evaluate(T, inputs)
uses only constants, inputs and +, -, *. The illustrative indices are computed
from smaller witnesses. The large uniform residue bounds are proved in the paper,
not enumerated by this script. Section 9 uses a separate layout from the auxiliary ten-variable example.
In section 9 the code uses a tagged layout with canonical coordinate order.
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
def line(x,y,z,t,u):
 return tuple(v for a,b,c in [(x,y,z),(y,z,x),(z,x,y)]
              for v in (a*t+u*(b*b-c*c-b*c),-a*t+u*(b*b-c*c+b*c)))
def linecenters(n,data):
 v,b,t=data;r=n-6
 assert n in (10,11) and len(v)==5+count(r) and len(b)==3+count(r) and len(t)==5
 A=line(*v[:5])+Z(r,v[5:])
 u=Z(r,b[3:])
 A2=tuple(b[:3])+u[:3]+tuple(-i for i in b[:3])+u[3:]
 i,j,k,a,c=t
 V=(i,j,k,a,-a,c,-i,-j,-k,-c)+(0,)*(n-10)
 return A,A2,V
def raw(layout,z):
 if type(layout)==int:
  n=layout;r=count(n-6)
  h,j,k=5+r,8+2*r,13+2*r
  A,A2,V=linecenters(n,[z[:h],z[h:j],z[j:k]])
  X=skew(V,z[k:]);f=C(X);b=3*B(X,V)
  return sec(sec([b*x-f*v for x,v in zip(X,V)],A2),A)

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
def line_recover(P,data):
 n=len(P);scale=gcd(*P)
 assert C(P)==0 and scale>0
 X=tuple(v//scale for v in P)
 A,A2,V=linecenters(n,data)
 assert C(A)==C(A2)==C(V)==sum(A[:6])==0
 D1=B(A,X);Y=sec(X,A);D2=B(A2,Y);Y2=sec(Y,A2)
 c=B(Y2,V);e=gcd(*V)
 assert D1 and D2>0 and c and c%e==0 and B(V,Y2)==0
 z=[x for row in data for x in row]+wedge(Y2,bezout(V))
 m=(3*e**6*c)**4*D2**6*D1**3
 assert raw(n,z)==mul(X,m)
 return package(P,n,z,m,range(n),scale,dict(D=[D1,D2],c=c,e=e))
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
 for n in (10,11):
  P,q,b=((-7,-5,-16,15,6,8,10,2,13,-14),[3,2,1,2,1],[-2,-1,-1]) if n==10 else ((9,13,-7,11,-10,-3,-6,2,4,-14,1),[1,2,3,2,1],[-1,-1,-1])
  r=count(n-6);zeros=[0]*r
  data=[q+zeros,b+zeros,[1,0,1,0,0]]
  for factor in [1,7,10**60+39]:
   rec=line_recover(mul(P,factor),data)
   assert evaluate(rec['T'],rec['inputs'])==mul(P,factor)
   assert rec['T']['inputs']==(69 if n==10 else 163)
   assert all(op[0] in ('input','const','+','-','*') for op in rec['T']['ops'])
   if factor==1:
    print('Section 9',n,'P',P,rec['info'],'inputs',rec['T']['inputs'],'ops',len(rec['T']['ops']))
   for _ in range(15):
    v=[rng.randrange(-2,3)for _ in rec['inputs']]
    if n==11:v[4+r]=v[7+2*r]=0 # force odd scaled blocks off for integer tests only
    # The full symbolic circuit still evaluates the gate inputs, so zero a gate too.
    if n==11:v[11]=v[12]=v[14+r]=v[15+r]=0
    Y=evaluate(rec['T'],v)
    assert not C(Y)
    L=rec['label'];a=[e+L['M']*t for e,t in zip(L['b'],v)]
    assert mul(Y,L['M'])==mul(raw(n,a),v[-1])
  print('Exact recovery of three scales and 45 integer substitutions OK')
 for n in range(10,24):
  L=canonical(n) if n>=12 else n;d=tri(n)+(sum(map(width,L)) if n>=12 else 13+2*count(n-6))
  ok=0
  for _ in range(25):
   Y=raw(L,[F(rng.randrange(F.p))for _ in range(d)])
   assert int(C(Y))==0
   ok+=int(any(map(int,Y)))
  print(n,'inputs before scale',d,'nonzero mod',F.p,ok)
  assert ok


# Independent coefficient construction over the integers.
def determinant(rows):
 A=[list(r) for r in rows]
 s=c=1
 for i in range(len(A)-1):
  if not A[i][i]:
   k=next((j for j in range(i+1,len(A)) if A[j][i]),None)
   if k is None:return 0
   s=-s;A[i],A[k]=A[k],A[i]
  for j in range(i+1,len(A)):
   for k in range(i+1,len(A)):
    v=A[j][k]*A[i][i]-A[i][k]*A[j][i]
    assert v%c==0
    A[j][k]=v//c
  c=A[i][i]
 return s*A[-1][-1]
def proof_checks():
 from collections import Counter
 # Tuples of variable indices encode monomials.
 def mult(a,b):
  h=Counter()
  for i,f in a.items():
   for j,g in b.items():h[tuple(sorted(i+j))]+=f*g
  return h
 def sub(a,b):
  v=a.copy();v.subtract(b);return v
 L=[];N=[]
 for i in range(3):
  j,k=(i+1)%3,(i+2)%3
  for e in [1,-1]:
   L.append(Counter({(i,):e}))
   N.append(Counter({(j,j):1,(k,k):-1,tuple(sorted([j,k])):-e}))
 D={(i,j):sub(mult(L[i],N[j]),mult(L[j],N[i])) for i,j in combinations(range(6),2)}
 def mat(fs,k):
  return [[f[(0,)*i+(1,)*j+(2,)*(k-i-j)] for f in fs] for i in range(k+1) for j in range(k+1-i)]
 A=mat([mult(v,v)for v in D.values()],6)
 v=determinant(A[:14]+[A[15]])
 print('Squared minors, selected determinant:',v)
 assert v==2**28
 for I in combinations(range(6),3):
  A=mat([D[i,j]for i,j in combinations(I,2)],3)
  g1=gcd(*(x for row in A for x in row))
  g2=gcd(*(r[i]*s[j]-s[i]*r[j]for r,s in combinations(A,2) for i,j in combinations(range(3),2)))
  g3=gcd(*(determinant(rows)for rows in combinations(A,3)))
  assert (g1,g2//g1,g3//g2) in [(1,1,2),(1,2,2)]
 print('All twenty triples passed.')
if __name__=='__main__':proof_checks()

if __name__=='__main__':
 for n in (5,7,9,11,13):
  m=n//2
  for a,b in [(3,1),(2,-4),(5,0),(-1,6)]:
   u=[1,1]+[0]*(m-2)+[a,-a]+[0]*(m-2)+[0,a+b]+[0]*(tri(m)-1)
   Y=S(n,u)
   assert Y==mul((a,b,-a,-b)+(0,)*(n-4),6*(a*a-b*b))
   u[1]=-1
   assert not any(S(n,u))
 print("Odd-block local example: corrected signs passed. Old signs give the zero vector.")

"""Section 10, Python 3.10 or newer. Run with assertions enabled."""
def paired_checks():
 from math import prod,comb,isqrt
 def prime(p):return p>1 and all(p%j for j in range(2,isqrt(p)+1))
 def cube(t):return sum(x**3 for x in t)
 def B(x,y):return sum(i*i*j for i,j in zip(x,y))
 def sec(t,a):return tuple(B(a,t)*x-B(t,a)*y for x,y in zip(t,a))
 def obstruction(s,p):
  assert prime(p) and p>2 and all(s)
  groups=[[],[]]
  for x in s:
   j=0
   while x%p==0:j^=1;x//=p
   groups[j].append(x)
  for g in groups:
   assert 1<=len(g)<=2
   if len(g)==2:assert pow(-prod(g),(p-1)//2,p)==p-1
 # An elementary finite substitute for the prime existence input.
 pp=[p for p in range(79,1500000,168) if prime(p)]
 assert len(pp)>=945
 for p in pp[:945]:
  assert all(pow(a,(p-1)//2,p)==p-1 for a in [7,112,27,-1,-2])
  for a,b in [(-7,1),(8,-14),(-9,3)]:
   for t in [(p,), (2*p,), (p,2*p), (2*p,2*p)]:
    obstruction([a,b,*t],p)
 print('Section 10: first 945 primes in the progression checked. Last prime',pp[944])
 for m,r in [(3,1),(4,3),(5,6),(6,13)]:
  assert (r+1)*(2**m)<comb(2*m,m)
 B0=prod(p for p in range(2,998) if prime(p))
 assert len(str(B0))==416 and 5*7**4*10**320<B0
 P=(2,7,55,-1,-21,-54)
 witnesses=[[3,11,11],[19,5,11],[31,7,47],[5,19,47],[31,17,13]]
 for b in range(1,6):
  i,j,k,l=[a for a in range(1,6) if a!=b]
  for p,(w,x,y,z) in zip(witnesses[b-1],[(i,j,k,l),(i,k,j,l),(i,l,j,k)]):
   obstruction([P[0]+P[b],P[w]+P[x],P[y]+P[z]],p)
 A=(2,1,1,-2,-1,-1);D=B(A,P);Y=sec(P,A)
 assert D==-9 and B(P,A)==-277 and Y==(536,214,-218,-545,-88,209)
 V=(11,0,0,-11,-3,3);c=B(Y,V)
 assert c==792 and B(V,Y)==0
 assert all(cube(q)==0 for q in [P,Y,V,A])
 s=[Y[i]+Y[j] for i,j in [(0,3),(1,2),(4,5)]]
 v=(11,0,-3);w=(-2,0,27)
 assert B(v,w)==1
 K=[[s[i]*w[j]-w[i]*s[j] for j in range(3)] for i in range(3)]
 assert [B(v,k) for k in K]==s and (K[0][1],K[0][2],K[1][2])==(-8,-1,-108)
 M=(3*c)**2*abs(D)**3
 assert M==4115479104
 assert sec(tuple(3*c*t for t in Y),A)==tuple(-M*x for x in P)
 print('Section 10: all 15 prime witnesses passed. Six-term inverse:',D,c,M)
if __name__=='__main__':paired_checks()

# Section 11. Integer liftability in a prescribed residue class.
def liftable(z,N):
 assert N>=1 and len(z)>=6
 d=gcd(N,*z);L=N//d
 return C([x//d for x in z])%(L*gcd(3,L))==0

def parity_tests():
 from itertools import combinations_with_replacement as cwr, product
 def check(x):
  assert C(x)%8==0 and sum(v%2 for v in x)==2
  even=[v for v in x if not v%2]
  return any(sum(a)%8==0 for m in (2,4) for a in combinations(even,m))
 def T(a,x):
  d,h=B(a,x),B(x,a)
  return tuple((d*z-h*u)%8 for z,u in zip(x,a))
 A=(-1,-1,0,1,1,0);U=(-1,0,-1,0,1,1)
 exceptions=set()
 for e,o,b in product([0,4],[1,3,5,7],[2,6]):
  p=(e,o,b,b,b,-o);exceptions.add(tuple(sorted(x%8 for x in p)))
  y=T(A,p);z=T(U,y)
  assert B(A,p)%2 and B(U,y)%8==7 and B(y,U)%8==5
  assert [z[1],z[5],z[4]]==[(-e-4)%8,e,(2-o*b)%8] and check(z)
 for n in (6,7,8,9):
  bad={x for x in cwr(range(8),n) if C(x)%8==0 and sum(v%2 for v in x)==2 and not check(x)}
  assert bad==(exceptions if n==6 else set())
 center=(3,5,4,-6,1,-1)
 assert C(center)==0 and B(center,(1,-1,2,-2,0,0))==-56
 for p in product([1,3,5,7],repeat=6):
  if not (p[0]+p[1]+p[4]+p[5])%4:
   assert B(center,p)%4==0 and B(p,center)%8==6
   assert sum((t//2)%2 for t in T(center,p))==4
 for a in product(range(4),repeat=5):
  if sum(a)!=0 and sum(v%2 for v in a)==3 and a[4]%2==0:
   x=a[:4];assert sum(t%2 for t in T((1,1,-1,-1),x))==1
 print('Section 11: parity moves, eight unordered exceptions and 16 labeled cases passed.')
def lift_tests(save=None):
 import json
 table={}
 from itertools import combinations_with_replacement as cwr,product
 from functools import lru_cache
 for z,N in [((1,1,1,0,0,0),3),((2,0,0,0,0,0),4)]:
  assert C(z)%N==0 and not liftable(z,N)
 assert C((6,-4,-3,-5,0,0))==0 and liftable((1,1,2,0,0,0),5)
 # Split into triples and explicitly find an integral lift in a box.
 # No failure to find a point is ever used as a proof of impossibility.
 for N in range(2,11):
  allz=list(cwr(range(N),6))
  good=[z for z in allz if liftable(z,N)]
  left=good
  for H in (12,24,48,96,192):
   if not left:break
   grid=[tuple(x for x in range(-H,H+1) if x%N==t) for t in range(N)]
   @lru_cache(180)
   def triples(a):
    return {C(x):x for x in product(*(grid[t] for t in a))}
   misses=[]
   for z in left:
    u=triples(z[:3]);v=triples(z[3:])
    for k in u:
     if -k in v:
      y=u[k]+v[-k]
      table[str(N)+":"+"".join(map(str,z))]=y
      assert C(y)==0 and tuple(t%N for t in y)==z
      break
    else:misses.append(z)
   triples.cache_clear()
   last=H;left=misses
  print('N',N,'sorted',len(allz),'raw zeros',sum(C(z)%N==0 for z in allz),'predicted',len(good),'found',len(good)-len(left),'last H',last)
  assert not left
 assert len(table)==1113
 if save:
  with open(save,"w")as file:
   file.write("globalThis.sixLifts="+json.dumps(table,separators=(",",":"),sort_keys=True)+";\n")
if __name__=='__main__':
 import sys
 parity_tests();lift_tests(sys.argv[1] if len(sys.argv)>1 else None)
