"""不使用数域取素的五项九参同余图。局部反求、模数合并及本原值构造。"""
from itertools import product,permutations,combinations
from random import Random
from math import gcd,prod,isqrt
from functools import lru_cache
assert __debug__
pi=(2,0,3,4,1)
e=(0,0,0,0,0,0,0,-1)
Id=tuple(range(5));orders=[(0,4,3,1,2),(1,3,0,2,4),(2,0,4,1,3),(3,2,4,0,1),(4,1,3,2,0)]
def perm(X,I):return tuple(X[i] for i in I)
def restore(X,I):return tuple(X[I.index(i)] for i in Id)
def B(A,X):return sum(a*a*x for a,x in zip(A,X))
def C(P):return B(P,P)
def T(A,X):
 d=B(A,X);h=B(X,A)
 return tuple(d*x-h*a for a,x in zip(A,X))
def red(P,m):return tuple(x%m for x in P)
def scalar(P,a,m):return tuple(a*x%m for x in P)
def f(u,v,b,k):
 x=1+2*u;y=36*x*x*v*v*v
 Z=(6*x*v,u+y,u+1-y,-u-1-y,-u+y)
 return T((0,1,-1,b,-b),T((1,0,k,-1,-k),Z))
def J(z):return T(perm(f(*z[:4]),pi),f(*z[4:]))
class Diff:
    def __init__(self,x,t,y=0):self.x,self.t,self.y=x,t,y
    def cast(self,b):return b if isinstance(b,Diff)else Diff(b,self.t)
    def __add__(self,b):
        b=self.cast(b)
        return Diff(self.x+b.x,self.t,self.y+b.y)
    __radd__=__add__
    def __neg__(self):return Diff(-self.x,self.t,-self.y)
    def __sub__(self,b):return self+-b
    def __rsub__(self,b):return -self+b
    def __mul__(self,b):
        b=self.cast(b)
        return Diff(self.x*b.x,self.t,self.y*b.x+(self.x+self.t*self.y)*b.y)
    __rmul__=__mul__
def nine(v):
    *z,t=v;assert len(z)==8
    L=J([Diff(a,t,b)for a,b in zip(e,z)])
    assert all(i.x==0 for i in L)
    return tuple(i.y for i in L)
def proj(P,p):
 t=next((x for x in P if x%p),0)
 return scalar(P,pow(t,-1,p),p) if t else None
def prime(p):return p>1 and all(p%i for i in range(2,isqrt(p)+1))
def primes(B):return [p for p in range(2,B+1) if prime(p)]
def factor(n):
    assert n>0
    r=isqrt(n)
    if r*r==n and n>1:
        for p,q in factor(r):yield p,q*q
        return
    d=2
    while d*d<=n:
        if n%d==0:
            q=1
            while n%d==0:q*=d;n//=d
            yield d,q
        d+=1+(d>2)
    if n>1:yield n,n
def allp(p):
    r=9 if p==3 else p
    D={}
    for i in range(p):D.setdefault(i**3%r,[]).append(i)
    for j in range(4):
        for z in product(range(p),repeat=3-j):
            for a in D.get((-1-sum(x**3 for x in z))%r,[]):
                yield (0,)*j+(1,)+z+(a,)
@lru_cache(None)
def smallcenters(p):
 z={}
 for a in product(range(p),repeat=4):
    A=red(perm(f(*a),pi),p);key=proj(A,p)
    if key not in z and key:z[key]=(a,A)
 return list(z.values())
@lru_cache(None)
def sq(p):
 return {r*r%p:r for r in range(1,(p+1)//2)}
def root(a,p):
    if p<=16384:return sq(p).get(a)
    if not a or pow(a,(p-1)//2,p)!=1:return None
    if p%4==3:return pow(a,(p+1)//4,p)
    q=p-1;r=0
    while q%2==0:q//=2;r+=1
    d=2
    while pow(d,(p-1)//2,p)!=p-1:d+=1
    g=pow(d,q,p);t=pow(a,q,p);s=pow(a,(q+1)//2,p)
    while t!=1:
        h=1;z=t*t%p
        while z!=1:h+=1;z=z*z%p
        b=pow(g,1<<(r-h-1),p)
        g=b*b%p;s=s*b%p;t=t*g%p;r=h
    return s
def tryend(Q,p,limit=None):
    # 返回 b 和二次式的非零单根 X。
    if not (Q[1]+Q[2])%p and not (Q[3]+Q[4])%p:return
    if not (sum(Q)-Q[0])%p:return
    for b in range(p if limit is None else min(limit,p)):
        d=(Q[1]+Q[2]+b*b*(Q[3]+Q[4]))%p
        if d==0:continue
        h=(Q[1]*Q[1]-Q[2]*Q[2]+b*(Q[3]*Q[3]-Q[4]*Q[4]))%p
        S=d*sum(Q)%p; j=(S-d*Q[0])%p
        c=(d*(Q[2]+Q[4])+h*(1+b))%p
        if not c or not j:continue
        a=(d*(Q[0]+Q[3])-b*h)%p
        W=(2*(S-a)-c)%p
        if p<5:
            if not W:continue
            options=(W,)
        else:
            q=root((W*W-4*S**3*pow(3*c,-1,p))%p,p)
            if q is None:continue
            options=((W+q)*((p+1)//2)%p,(W-q)*((p+1)//2)%p)
        for x in options:
            if x and (a*j*j+c*(x-d*(Q[1]+Q[2]))**2)%p:return b,x
def initial(P,p,gen):
    for i,(t,A) in enumerate(gen):
        if B(A,P)%p:
            hit=tryend(red(T(A,P),p),p,128 if i<625 else None)
            if hit is not None:return t,*hit,i
def choose_order(P,N):
    for I in orders:
        R=perm(P,I)
        if all(N%p or initial(red(R,p),p,smallcenters(p)) for p in (2,3)):
            return I
    raise ValueError('2,3')
def general(p):
    # 标准近似优先。末尾有限枚举保证所证范围内的反求终止。
    if p<=3:yield from smallcenters(p);return
    for t in product((0,1,-1,2,-2),repeat=4):
        yield t,red(perm(f(*t),pi),p)
    for t in product(range(p),repeat=4):
        yield t,red(perm(f(*t),pi),p)
def digits(P,p,m):
    """m 为 p 的正幂。只需 P 的立方和被 m（p=3 时 3m）整除。"""
    assert any(x%p for x in P) and C(P)%(m*(3 if p==3 else 1))==0
    t,b,x,_=initial(red(P,p),p,general(p))
    A=perm(f(*t),pi)
    Q=T(A,P);U=T((0,1,-1,b,-b),Q)
    S=sum(U);j=S-U[0];c=U[2]+U[4];a=U[0]+U[3];W=2*(S-a)-c
    assert c*j*x*(2*x-W)%p
    V=(S//3)*S*S if p==3 else S**3*pow(3,-1,m)
    V=V*pow(c,-1,m)%m
    q=p
    assert (x*x-W*x+V)%p==0
    while q<m:
        q=min(q*q,m)
        x=(x-(x*x-W*x+V)*pow(2*x-W,-1,q))%q
    assert (x*x-W*x+V)%m==0
    k=(x-U[1]-U[2])*pow(j,-1,m)%m
    # 除 2 或 3 时需高一位。由真实的 U 的立方和余数反求。
    if p==2:
        # 求 X 的额外一位，确保归一化后 Z 的一半方向也精确。
        mm=2*m
        z=S**3*pow(3*c,-1,mm)
        x=(x-(x*x-W*x+z)*pow(2*x-W,-1,mm))%mm
        u=(x*pow(c,-1,mm)%mm-1)//2
        v=(S//2)*pow(3*x,-1,m)%m
    else:
        u=(x*pow(c,-1,m)-1)*pow(2,-1,m)%m
        v=((S//3)*pow(2*x,-1,m) if p==3 else S*pow(6*x,-1,m))%m
    raw=t+(u,v,b,k)
    V=J(raw)
    i=next(i for i,a in enumerate(P) if a%p)
    h=V[i]*pow(P[i],-1,m)%m
    assert h%p and red(V,m)==scalar(P,h,m),(P,p,m,t,b,k,u,v,h)
    y=tuple((z-a)*pow(h,-1,m)%m for z,a in zip(raw,e))+(h,)
    assert red(nine(y),m)==red(P,m)
    return y
def crt(v,M,w,q):
    return tuple(x+M*((y-x)*pow(M,-1,q)%q) for x,y in zip(v,w))
def inverse(P,N):
    assert N>0 and gcd(N,*P)==1 and C(P)%(N*gcd(N,3))==0
    I=choose_order(P,N);P=perm(P,I)
    v=(0,)*9;M=1
    for p,q in factor(N):
        w=digits(P,p,q)
        v=crt(v,M,w,q);M*=q
    assert M==N and red(nine(v),N)==red(P,N)
    return I,v
def check23():
 def orbital(P,Q):return min(tuple(sorted(zip(P,Q))),tuple(sorted(zip(P,red([-x for x in Q],3)))))
 d={};g={}
 for p in (2,3):
    d[p]=list(allp(p))
    g[p]=[P for P in d[p] if initial(P,p,smallcenters(p))]
    print('small p, projective, centers, covered',p,len(d[p]),len(smallcenters(p)),len(g[p]))
 full={orbital(P,Q) for P in d[2] for Q in d[3]}
 hit={orbital(P,Q) for P in g[2] for Q in g[3]}
 assert full==hit and len(full)==10
 print('joint 2 and 3 orbits',len(full))
def checksmall():
 total=0
 for p in primes(72)[2:]:
    G=list(general_short(p))
    a=0;b=0
    for P in allp(p):
        h=initial(P,p,G)
        if h is None:raise AssertionError((p,P))
        a+=1;b=max(b,h[-1]+1)
    total+=a
    print('p, projective directions, prefix used',p,a,b,flush=True)
 print('total',total)
def general_short(p):
 for t in product((0,1,-1,2,-2),repeat=4):
    yield t,red(perm(f(*t),pi),p)
if __name__=='__main__':
    check23()
    checksmall()

    d=0
    for P in allp(2):
        for Q in allp(3):
            R=tuple((3*x+4*y)%6 for x,y in zip(P,Q))
            I=choose_order(R,6)
            for p in (2,3):
                A=perm(R,I)
                z=digits(A,p,p)
                assert red(nine(z),p)==red(A,p)
            d+=1
    print('joint ordered projective pairs at 2 and 3',d)
