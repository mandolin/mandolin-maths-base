"""v1.9 sections and paired images. Python >=3.10, standard library. Keep assertions enabled."""
from itertools import combinations,product,permutations
from math import gcd,prod,comb
from random import Random
import sys,json
if not __debug__:raise SystemExit("Use python without -O.")
H=[a for a in product(range(4),repeat=3) if sum(a)==3]
A0=[0,0,-1,2,-2,1]
def B(x,y):return sum(a*a*b for a,b in zip(x,y))
def C(x):return B(x,x)
def T(A,x):return [B(A,x)*a-B(x,A)*b for a,b in zip(x,A)]
def div(x,y):assert y and x%y==0;return x//y
def pairs(I):
 if not I:yield ();return
 for i in range(1,len(I)):
  for q in pairs(I[1:i]+I[i+1:]):yield ((I[0],I[i]),)+q
def center(O,w):
 A=[0]*len(O)
 for (i,j),u in zip(zip(O[::2],O[1::2]),w):A[i]=u;A[j]=-u
 return A
def put(a,i):return [a[i.index(j)] for j in range(len(a))]
class Ring:
 def __init__(self,k):
  assert k in 'EMS';self.k=k;self.one=(1,1) if k=='S' else (1,0)
 def mul(self,a,b):
  x,y=a;u,v=b
  if self.k=='E':return x*u-y*v,y*u+x*v-y*v
  if self.k=='M':return x*u-2*y*v,y*u+x*v
  return x*u,y*v
 def norm(self,a):
  x,y=a;return {'E':x*x-x*y+y*y,'M':x*x+2*y*y,'S':x*y}[self.k]
 def conj(self,a):
  x,y=a;return {'E':(x-y,-y),'M':(x,-y),'S':(y,x)}[self.k]
 def L(self,a):
  x,y=a;return {'E':y,'M':x,'S':-x-y}[self.k]
 def row(self,a):return [self.L(self.mul(a,b)) for b in [(1,0),(0,1)]]
 def last(self,a):
  x,y=a;return {'E':[x+y,2*y-x],'M':[x+y,x-y,x],'S':[x,y,-x-y]}[self.k]
 def decompose(self,y):
  x,z=y[:2]
  if self.k=='E':
   v=div(x+z,3);return x-v,v
  if self.k=='M':return y[2],x-y[2]
  return x,z
 def extract(self,z,m):
  assert m>0
  if self.k=='S':
   f=gcd(z[0],m);a=(f,m//f);b=tuple(div(i,j) for i,j in zip(z,a))
  else:
   x,y=z,(m,0)
   while y!=(0,0):
    n=self.norm(y)
    q=tuple((2*v+n)//(2*n) for v in self.mul(x,self.conj(y)))
    x,y=y,tuple(v-w for v,w in zip(x,self.mul(q,y)))
   a=x;b=tuple(div(i,m) for i in self.mul(z,self.conj(x)))
  assert abs(self.norm(a))==m and self.mul(a,b)==z
  return a,b
def formula(k,tag,input):
 R=Ring(k);h=input[:10];p=input[10:12];q=input[12:14];r,s,l=input[14:17];z=input[17:19]
 scale=prod(h);f=[prod(v**a[i] for a,v in zip(H,h)) for i in range(3)]
 J=R.mul(p,q);a,b=R.row(J);w=(l*b+r*s*z[0],-l*a+r*s*z[1])
 rr=[r,s,R.L(R.mul(J,z))];Z=tuple(scale*i for i in R.mul(J,w))
 U,V,W=[(3 if i==tag else 1)*g*t*R.norm(j) for i,(g,t,j) in enumerate(zip(f,rr,[p,q,w]))]
 Y2=[U+V-W,U+W-V,V+W-U,-U-V-W]+[2*t for t in R.last(Z)]
 assert not any([C(Y2),sum(Y2[:4])])
 return Y2
def xgcd(a,b):
 p,q,m,n=1,0,0,1
 while b:
  d=a//b;a,b=b,a%b;p,m=m,p-d*m;q,n=n,q-d*n
 assert abs(a)==1
 return p*a,q*a
def split(scale,b):
 # First divide the three copies of scale among the three slots.
 groups={(0,0,0):scale}
 for _ in range(3):
  next={}
  for e,t in groups.items():
   for i in range(3):
    u=gcd(t,b[i]);t//=u;b[i]//=u
    f=tuple(k+(i==j) for j,k in enumerate(e));next[f]=next.get(f,1)*u
   assert t==1
  groups=next
 return [groups[a] for a in H]
def inv(k,y):
 R=Ring(k);Z=R.decompose(y[4:]);assert R.last(Z)==y[4:]
 a,b,c,d=y[:4];u=[a+b,a+c,b+c]
 assert not C(y) and not sum(y[:4])
 if not all(u):
  assert u[2]==0 and not R.L(Z)
  tag=2 if k=='E' else -1
  A,B=R.row(R.one);x,w=xgcd(A,B)
  l=Z[0]*w-Z[1]*x
  h=[1]*10+list(R.one)*2+u[:2]+[l,0,0]
 else:
  tag=next(i for i,t in enumerate(u) if t%3==0) if k=='E' else -1
  if tag>=0:u[tag]//=3
  scale=gcd(*Z);z=tuple(t//scale for t in Z);h=split(scale,u)
  factors=[];rr=[]
  for i in range(2):
   m=gcd(u[i],R.norm(z))
   if k=='M' and m%2==0:m//=2
   if k=='M' and R.norm(z)%2==0 and u[2]%2!=0:return None
   p,z=R.extract(z,m)
   factors.append(p);rr.append(div(u[i],R.norm(p)))
  J=R.mul(*factors);a,b=R.row(J)
  if gcd(a,b)!=1:return None
  x,w=xgcd(a,b)
  l=w*z[0]-x*z[1]
  if rr[0]*rr[1]:l%=abs(rr[0]*rr[1])
  Z0=[div(z[0]-b*l,prod(rr)),div(z[1]+a*l,prod(rr))]
  h+=list(factors[0])+list(factors[1])+rr+[l]+Z0
 assert len(h)==19 and formula(k,tag,h)==[2*i for i in y]
 return tag,h
def layouts(y):
 n=len(y)
 for tail in combinations(range(n),n-4):
  I=[i for i in range(n) if i not in tail]
  if sum(y[i] for i in I):continue
  if n==6:yield 'E',I+list(tail)
  else:
   for l in tail:
    j=[i for i in tail if i!=l];x,z=[y[i] for i in j]
    if x+z==2*y[l]:yield 'M',I+j+[l]
    if x+z==-y[l] and (all(y[i] for i in tail) or y[l]==0):yield 'S',I+j+[l]
def section(y):
 for k,O in layouts(y):
  for I in permutations(O[:3]):
   J=list(I)+O[3:];t=[y[i] for i in J]
   if not all(t[i]+t[j] for i,j in [(0,1),(0,2),(1,2)]) and t[1]+t[2]!=0:continue
   r=inv(k,t)
   if r:return k,J,*r
  raise ValueError((y,O))
def replay(c):
 assert c['format']=='multicubes-sections-1.8'
 k=c['ring'];tag=c['tag'];O=c['order'];Q=c['center'];b=list(map(int,c['b']));u=list(map(int,c['u']))
 n=6 if k=='E' else 7
 assert sorted(O)==list(range(n)) and (not Q or sorted(Q)==list(range(n)))
 assert tag in ([0,1,2] if k=='E' else [-1])
 A2=c.get('outer',[]);r2=int(c.get('outerR',1))
 assert (not A2 and r2==1) or (Q and sorted(A2)==list(range(n)) and 1<=r2<=128)
 assert len(b)==len(u)==(25 if A2 else 22 if Q else 19)
 r=int(c['r']);assert 1<=r<=128 and (Q or r==1)
 M=16*r*r*r2 if A2 else 4*r if Q else 2
 assert all(0<=a<M for a in b)
 def raw(v):
  z=put(formula(k,tag,v),O)
  if Q:z=T(center(Q,v[19:22]),z)
  return T(center(A2,v[22:25]),z) if A2 else z
 assert not any(x%2 for x in formula(k,tag,b)) and all(x%M==0 for x in raw(b))
 ans=[div(x,M)*int(c['scale']) for x in raw([x+M*y for x,y in zip(b,u)])]
 assert C(ans)==0
 if 'vector' in c:assert ans==list(map(int,c['vector']))
 return ans
def witness(P,A=None):
 g=gcd(*P) or 1;p=[i//g for i in P];r=1;Q=[]
 if A:
  d=B(A,p);z=T(A,p);e=gcd(*z)
  if not d:return
  r=div(d**3,e*e);g*=1 if r>0 else -1;r=abs(r)
  if r>128:return
  p=[i//e for i in z];q=list(range(len(A)))
  while len(q)>=2:
   a,b=next((i,j) for i,j in combinations(q,2) if A[i]==-A[j])
   Q.extend([a,b]);q.remove(a);q.remove(b)
  Q+=q
 w=section(p)
 if not w:return
 k,O,tag,x=w
 if Q:x+=[A[i] for i in Q[:6:2]]
 M=4*r if Q else 2
 c={'format':'multicubes-sections-1.8','ring':k,'tag':tag,'order':O,'center':Q,'r':r,
     'b':[str(a%M) for a in x],'u':[str(a//M) for a in x],'scale':str(g),'vector':list(map(str,P))}
 assert replay(c)==P
 return c
def family(t):
 assert t%2
 V=t;W=3*t*(1+2*t*t+4*t**4)
 Y=[(2+V-W)//2,(2+W-V)//2,(-2+V+W)//2,-(2+V+W)//2,2*t*t-1,4*t*t+1]
 assert C(Y)==0 and gcd(*Y)==1
 return Y,T(A0,Y)
Ltest=[(3,37),(2,157),(2,5),(1,13),(1,7),(1,7),(1,11),(2,37),(1,11),(1,109),(3,5),(1,109),(1,5),(1,5),(1,5)]
N=2*3*73*18773*prod(p*p for p in set(i[1] for i in Ltest))
def matrixdet(A):
 # fraction-free elimination
 d=1;s=1
 for i in range(len(A)-1):
  if A[i][i]==0:
   j=next(j for j in range(i+1,len(A)) if A[j][i]);A[i],A[j]=A[j],A[i];s*=-1
  for j in range(i+1,len(A)):
   for h in range(i+1,len(A)):
    A[j][h]=div(A[i][i]*A[j][h]-A[j][i]*A[i][h],d)
  d=A[i][i]
 return s*A[-1][-1]
def familytest():
 f=[-18,0,-9,12,-6,-8]
 h=[36,0,36,0,33,36,20,18,20,12,0]
 M=[[0]*i+p+[0]*(15-len(p)-i) for p in [f,h] for i in range(16-len(p))]
 assert matrixdet(M)==-(2**26*3**10*73*18773)
 for i in range(11):
  t=1+2*i;Y,P=family(t)
  assert [sum(a*t**j for j,a in enumerate(q[::-1])) for q in [f,h]]==[B(A0,Y),B(Y,A0)]
 for j in [*range(60),10**120+2]:
  t=1+j*N;Y,P=family(t)
  assert gcd(*P)==1 and not C(P) and len(set(map(abs,P)))==6 and all(P)
  assert not list(layouts(P)) and len({i*i%t for i in P})==1
  assert B(A0,P)==B(A0,Y)**2 and witness(P,A0)['r']==1
  for I,(j,p) in zip(pairs(tuple(range(6))),Ltest,strict=True):
   assert all(p%a for a in range(2,int(p**.5)+1))
   s=[P[a]+P[b] for a,b in I]
   x=s.pop(j-1)
   assert x%p==0 and x%(p*p) and pow(-prod(s),(p-1)//2,p)==p-1
 print('Progression step',N,'Resultant and all 15 exclusions at 61 progression inputs passed.')
def extras():
 from math import lcm
 V=[1,-1,1,-1,0,0];seen=set()
 for t in range(1,2002,2):
  b=-4*(3*t+2);h=t*(3*t**4-9*t**3+6*t*t-24*t-19)
  Y=[1+t,1+2*t,-1+4*t,-1-7*t,1+3*t,-1-3*t+3*t*t];g=gcd(b,h)
  P=[div(b*y-h*v,g) for y,v in zip(Y,V)]
  e=gcd(*(P[i]*V[j]-P[j]*V[i] for i,j in combinations(range(6),2)))
  X=[div(y-P[0]*v,e) for y,v in zip(P,V)]
  m=lcm(*(gcd(*(a[i]+a[j] for a in (X,V) for i,j in O)) for O in pairs(tuple(range(6)))))
  assert m==3*t and e*g==abs(b) and 79%g==0
  c=div(3*B(P,V),e**3*m);seen.add(abs(c))
  assert abs(c)==3*g
  assert [div(3*B(X,V)*x-C(X)*v,m) for x,v in zip(X,V)]==[c*z for z in P]
 print('Proposition 23 on 1001 odd inputs. Observed absolute multipliers',sorted(seen))
 # Check the three prescriptions, including the singleton and the mixed terms.
 cnt=0
 for p in range(335,70000,444):
  if any(p%i==0 for i in range(2,int(p**.5)+1)):continue
  u=pow(-4,pow(3,-1,p*(p-1)),p*p)
  for k in [1,2,3]:
   P=[3,5,4,-6,p,0,0] if k<3 else [1,1,1,1,p,0,u]
   I={1:[0,2,3,6],2:[0,2,4,5],3:[0,2,4,6]}[k]
   def L(v):return sum(v[i] for i in I)
   def Q(x,y,z):
    A=[x,-x,y,-y,z,-z,0]
    return L(T(A,P))
   assert C(P)%(p*p)==0 and L(P)%p
   a,b,c=Q(1,0,0),Q(0,1,0),Q(0,0,1)
   mid=Q(1,1,0)-a-b
   assert c%(p*p)==p*L(P)%(p*p)
   assert (Q(1,0,1)-a-c)%p==(Q(0,1,1)-b-c)%p==0
   assert [a%p,mid%p,b%p]==[x%p for x in {1:(24,20,-2),2:(72,36,6),3:(2*(2+u),0,2*(2+u))}[k]]
   assert pow(mid*mid-4*a*b,(p-1)//2,p)==p-1
  cnt+=1
 print('Theorem 26. Checked all crossing types at',cnt,'primes.')

def minimum():
 # Independent verification of §15, using the first crossing weight.
 from math import isqrt
 P=[30,-4,-11,-13,-18,-26]
 assert not C(P) and gcd(*P)==1 and not list(layouts(P))
 A=[1,-1,2,-2,-1,1];Y=[-40,14,-9,33,28,16]
 assert T(A,P)==[114*i for i in Y] and T(A,Y)==[-114*i for i in P] and list(layouts(Y))
 def divisors(z):return [t for t in range(1,abs(z)+1) if z%t==0]
 total=0;nn=0
 for pairs0 in pairs(tuple(range(6))):
  for quartet in combinations(range(6),4):
   S=sum(P[i] for i in quartet);assert S
   cross=[];inside=[]
   for i,j in pairs0:
    if (i in quartet)!=(j in quartet):
     cross.append((i,j) if i in quartet else (j,i))
    elif i in quartet:inside.append((i,j))
   if not cross:continue
   assert len(cross)==2 and len(inside)==1
   nn+=1
   I=cross+inside
   s1,s2,s3=[P[i]+P[j] for i,j in I]
   b1,b2,b3=[P[i]**2-P[j]**2 for i,j in I]
   assert b3!=0
   for u in divisors(gcd(s1,s2,s3)):
    for v in range(1,5):
     if gcd(u,v)!=1:continue
     for w in divisors(v*S):
      if gcd(u,w)!=1: continue
      for sign in (1,-1):
       L=sign*v*S//w
       for m in range(1,1+113//(v**3)):
        D=sign*m*v*u*u;h=m*u*u*w
        # a_2 = L-X, a_3 = (e+fX)/b_3
        e=h-b2*L;f=b2-b1
        a=(s1+s2)*b3*b3+s3*f*f
        b=-2*s2*L*b3*b3+2*s3*f*e
        c=(s2*L*L-D)*b3*b3+s3*e*e
        total+=1
        if a:
         dis=b*b-4*a*c
         if dis<0 or isqrt(dis)**2!=dis:continue
         vals=[t//(2*a) for t in [-b+isqrt(dis),-b-isqrt(dis)] if not t%(2*a)]
        elif b:vals=[-c//b] if not c%b else []
        else:assert c;continue
        for x in vals:
         if (e+f*x)%b3:continue
         A=center([i for t in I for i in t],[x,L-x,(e+f*x)//b3])
         assert B(A,P)==D and B(P,A)==h
         assert any((sign*v*t-w*z)%u for t,z in zip(P,A))
 assert nn==180
 A=[2,-1,-2,1,0,0];A1=[0,1,3,0,-1,-3];Y=[-4,0,-4,-6,1,7]
 assert list(layouts(Y)) and not C(Y)
 Z=T(A1,Y);assert gcd(*Z)==4
 Z=[x//4 for x in Z];assert gcd(*Z)==1
 assert T(A,Z) in ([59*p for p in P],[-59*p for p in P])
 print('Height-30 target. Checked',total,'univariate polynomials in 180 crossing cases. Minimum one-move cost = 114. Two moves attain costs 59 and 4.')

def tests():
 rand=Random(20261215)
 for k in 'EMS':
  for i in range(1200):
   v=[rand.randint(-6,6) for j in range(19)]
   if i%8==0:v[:10]=[1]*10
   tag=i%3 if k=='E' else -1
   Y=formula(k,tag,v);rand.shuffle(Y)
   c=witness(Y);assert c and replay(c)==Y
   assert section(Y)
   if i%5==0:
    Y=[a*(2**97*7**17) for a in Y]
    assert section(Y)
  print(k,'1200 random forward-inverse checks, including 240 large common multiples')
 for k in 'EMS':
  n=6 if k=='E' else 7
  for u in product(range(-4,5),repeat=3):
   V=[u[0],-u[0],u[1],-u[1],u[2],-u[2]]+[0]*(n-6)
   assert witness(V)
 for t in range(1,2002,2):
  X=[1+t,1+2*t,-1+4*t,-1-7*t,1+3*t,-1-3*t+3*t**2];b=-4*(3*t+2);h=t*(3*t**4-9*t**3+6*t**2-24*t-19)
  y=[b*x-h*v for x,v in zip(X,[1,-1,1,-1,0,0])];g=gcd(*y)
  assert witness([a//g for a in y])
 assert witness([2,7,55,-1,-21,-54],[1,0,-2,-1,0,2])['r']==5
 print('Zero-product and Proposition 22 checks passed. Old six-variable example now has r=5.')
 familytest();extras();minimum()
if __name__=='__main__':
 tests()
 for name in sys.argv[1:]:
  with open(name,encoding='utf8') as f:z=json.load(f)
  L=z if isinstance(z,list) else [z]
  for k in L:replay(k)
  print(name,len(L),'replayed')
