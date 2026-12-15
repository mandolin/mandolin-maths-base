"""Six cubes. Integer-polynomial formulas and inverse certificates. Python 3.10+.
The forward maps have no division by an input. Fixed divisions use compiler labels.
The target reduction returns scalar product tasks. This file does not assume a
general solver for them.
"""
from itertools import combinations, product, permutations
from math import gcd,prod
from random import Random
import json
ORDER=tuple((i,j,h) for i,j in combinations(range(3),2) for h in (0,1))
zero=(0,0)
def add(*w):return tuple(map(sum,zip(*w)))
def mul(z,w):
    a,b=z;c,d=w
    return (a*c-b*d,a*d+b*c-b*d)
def conj(z):return (z[0]-z[1],-z[1])
def scale(k,z):return tuple(k*j for j in z)
def N(z):a,b=z;return a*a-a*b+b*b
def W(J):return add(*(scale(N(z),z) for z in J))
def pairs(v):return tuple(zip(v[::2],v[1::2]))
def flat(J):return tuple(x for z in J for x in z)
def each(rho,J):return tuple(mul(rho,z) for z in J)
def C(v):return sum(j**3 for j in v)
def F(a,x,y):
    n=x*x+3*y*y
    return 8*a*a*(2+6*a*a+x*n)+3*y*y*n*n
def seed(h,t):
    i,j,swap=h;a,x,y=t
    A,B=4*a*a,-y*(x*x+3*y*y)
    if swap:A,B=B,A
    z=[None]*3
    z[i]=(4*a+A+B,2*B)
    z[j]=(4*a-A-B,-2*B)
    z[3-i-j]=(4*a*(x+y),8*a*y)
    return tuple(z)
def output(X,Wm):
    A,B=Wm
    return flat(each((A-2*B,-A-B),X))
# Generic 39-input assembly. The six scalar blocks supply (m,t,c) with F(t)=mc.
# Position 0 has F=0, position 7 is the shift. The ordered expansion allows m=0.
def assemble(m0,rho0,blocks,shift,trace=False):
    ms=[m0];Y=[each(rho0,seed(ORDER[0],(7,-32,2)))];B=[zero]
    for h,(m,t,c,r) in zip(ORDER,blocks,strict=True):
        ms.append(m);Y.append(each(r,seed(h,t)))
        B.append(scale(8*t[0]*c*N(r),r))
    Y.append(pairs(shift))
    L=range(7)
    M=prod(ms)
    e=[prod(ms[k] for k in L if k!=i) for i in range(8)]
    X=pairs(add(*(scale(e[i],flat(y)) for i,y in enumerate(Y))))
    Z=add(*(scale(e[i]**2,B[i]) for i in L))
    # Symmetric polarization from W(z)=z*z*conj(z).
    for i in range(8):
        for j in range(i,8):
            for k in range(8):
                if i==j==k and k!=7:continue
                multi=(i,j,k)
                v=prod(ms[l]**(2-multi.count(l)) for l in L)
                q=add(*(mul(mul(a,b),conj(c)) for a,b,c in zip(Y[i],Y[j],Y[k])))
                Z=add(Z,scale((1 if i==j else 2)*v,q))
    if trace:
        assert W(X)==scale(M,Z)
        assert C(output(X,Z))==0
        return output(X,Z),X,Z,ms
    return output(X,Z)
# A pair stores the constant and the difference divided by the fixed label.
class Diff:
    def __init__(self,x,d,m):self.x=x;self.d=d;self.m=m
    def lift(self,v):return v if isinstance(v,Diff) else Diff(v,0,self.m)
    def __add__(self,v):
        v=self.lift(v)
        return Diff(self.x+v.x,self.d+v.d,self.m)
    __radd__=__add__
    def __neg__(self):return Diff(-self.x,-self.d,self.m)
    def __sub__(self,v):return self+(-v)
    def __rsub__(self,v):return (-self)+v
    def __mul__(self,v):
        v=self.lift(v)
        return Diff(self.x*v.x,self.x*v.d+self.d*v.x+self.m*self.d*v.d,self.m)
    __rmul__=__mul__
    def __pow__(self,e):
        a=1
        for _ in range(e):a=a*self
        return a
def fixedquot(f,b,c,x):
    # Only the precomputed constant f(b) is divided. b and c are fixed labels.
    q=f(*b)
    assert c and q%c==0
    return q//c+f(*(Diff(i,j,c) for i,j in zip(b,x))).d
def raw(labels,u,trace=False):
    assert len(u)==39 and len(labels)==6
    blocks=[]
    for i,(c,b) in enumerate(labels):
        s=3+5*i
        q=u[s:s+3]
        m=fixedquot(F,b,c,q)
        t=add(b,scale(c,q))
        blocks.append((m,t,c,u[s+3:s+5]))
    return assemble(u[0],u[1:3],blocks,u[33:],trace)
def forward(labels,M,b,u,perm=range(6),g=1):
    # For a fixed chart b,M, the only division is that of the constant term.
    r=raw(labels,[Diff(i,j,M) for i,j in zip(b,u)])
    assert len(b)==len(u)==39 and M and all(v.x%M==0 for v in r)
    p=tuple(g*(v.x//M+v.d) for v in r)
    return tuple(p[i] for i in perm)
STANDARD=((64,(1,0,0)),)*6
def universal(u):
    return raw(STANDARD,u)
def centered(x,m):return (x+m//2)%m-m//2
def norm(z,m):return tuple(centered(j,m) for j in z)
def quor(z,m):return tuple(j//m for j in z)
def exact(z,m):
    assert m and all(j%m==0 for j in z)
    return quor(z,m)
def sub(z,w):return add(z,scale(-1,w))
def equot(z,w,check=False):
    v=mul(z,conj(w));m=N(w)
    if check:return exact(v,m)
    return quor(sub(v,norm(v,m)),m)
def egcd(z,w):
    while N(w):z,w=w,sub(z,mul(equot(z,w),w))
    return z
def ratio(J,h,m):
    i,j,swap=h
    S=add(J[i],J[j])
    v=scale(pow(N(S),-1,m),conj(S))
    p,q=mul(J[j],v)
    a,b=1-2*p+q,-q
    p,q=mul(J[3-i-j],v)
    x,y=2*p-q,q
    if swap:a,b=b,a
    return S,norm((a,b,x,y),m)
def copart(m,c):
    # Largest factor of m supported away from c, with multiplicities.
    while (d:=gcd(m,c))>1:m//=d
    return m
def reduce_target(P):
    assert len(P)==6 and C(P)==0
    if not any(P):return {'zero':True}
    g=gcd(*P)
    P=exact(P,g)
    perm=list(range(6))
    if not W(pairs(P))[0]:
        j=next(i for i in range(1,6) if P[0]!=P[i])
        perm[1],perm[j]=perm[j],perm[1]
        if not W(pairs([P[i] for i in perm]))[0]:perm[0],perm[1]=perm[1],perm[0]
    Z=pairs(tuple(P[i] for i in perm))
    delta=egcd(egcd(*Z[:2]),Z[2])
    if N(delta)==1:delta=(1,0)
    J=tuple(equot(z,delta,True) for z in Z)
    h0=3*W(Z)[0]
    d0=exact((h0,),N(delta)**2)[0]
    D=gcd(*W(J))
    assert output(J,W(J))==scale(d0,flat(Z)) and abs(d0) in (D,3*D)
    m=D//3 if D%3==0 and D%9 else D
    B=8 if m%2==0 else 1
    M=B**4*d0//m
    assert abs(M) in [B**4*j for j in (1,3,9)]
    todo=m;blocks=[]
    for h in ORDER:
        i,j,sw=h
        mi=copart(todo,N(add(J[i],J[j])))
        if mi>1:
            S,(a,b,x,y)=ratio(J,h,mi)
            mi=copart(mi,a)
        if mi>1:
            S,(a,b,x,y)=ratio(J,h,mi)
            assert F(a,x,y)%mi==0
            r=norm(scale(pow((8//B)*a*(m//mi),-1,mi),S),mi)
            t=(a,x,y)
            assert all(v%mi==0 for v in sub(scale(B,flat(J)),scale(m//mi,flat(each(r,seed(h,t))))))
        else:r=zero;t=(1,0,0)
        blocks.append((mi,t,F(*t)//mi,r))
        todo//=mi
    assert todo==1
    Z0=add(*(scale(m//b[0],flat(each(b[3],seed(h,b[1])))) for h,b in zip(ORDER,blocks)))
    shift=exact(sub(scale(B,flat(J)),Z0),m)
    return dict(g=g,perm=tuple(perm.index(i) for i in range(6)),M=M,J=J,blocks=blocks,shift=shift)
def replay(P):
    data=reduce_target(P)
    if 'zero' in data:return
    p,X,T,ms=assemble(1,zero,data['blocks'],data['shift'],True)
    assert tuple(data['g']*p[i] for i in data['perm'])==scale(data['M'],P)
    return ms,data
def demo():
    P=(7,-3,-15,20,-13,-14)
    Q=(-15,-14,-3,-13,7,20)
    pi=[Q.index(j) for j in P]
    J=pairs(Q);m=1419
    preset={(0,2,0):(3,48),(0,1,1):(11,-47),(1,2,1):(43,-7)}
    labels=[];u=[1,0,0];X0=(0,)*6
    for h in ORDER:
        mi,c=preset.get(h,(1,64))
        if mi>1:
            S,(a,b,x,y)=ratio(J,h,mi)
            t=(a,x,y);r=norm(scale(pow(8*a*(m//mi),-1,mi),S),mi)
        else:t=(1,0,0);r=zero
        assert F(*t)==mi*c
        X0=add(X0,scale(m//mi,flat(each(r,seed(h,t)))))
        b=norm(t,abs(c))
        labels.append((c,b))
        u.extend([*exact(sub(t,b),c),*r])
    u.extend(exact(sub(Q,X0),m))
    p,X,T,ms=raw(labels,u,True)
    assert X==J and T==(-1,1) and p==scale(-3,Q)
    b=norm(u,3);inputs=exact(sub(u,b),-3)
    v=forward(labels,-3,b,inputs,pi)
    assert v==P
    return dict(labels=labels,M=-3,b=b,u=inputs,perm=pi,raw=u,ms=ms,X=flat(X),W_over_m=T,P=v)
if __name__=='__main__':
    print(json.dumps(demo(),ensure_ascii=False,indent=1))

