"""Unrestricted seven-cube chart, inverse on its marked subset, and CRT certificate."""
from six import Diff,exact,add,scale,sub,norm,C,pairs
from itertools import permutations,combinations
from math import gcd,prod
V0=(1,7,5);K0=(0,2,1);U0=(0,-10,-7)
def dot(x,y):return sum(a*b for a,b in zip(x,y))
def cross(x,y):
    a,b,c=x;d,e,f=y
    return (b*f-c*e,c*d-a*f,a*e-b*d)
def square(x):return tuple(a*a for a in x)
def raw7(q):
    assert len(q)==11
    d=q[0];v=add(V0,scale(d,q[1:4]));z=d*q[10]
    V=[Diff(a,b,d) for a,b in zip(V0,q[1:4])]
    U=[Diff(a,b,d) for a,b in zip(U0,q[7:10])]
    K=[Diff(a,b,d) for a,b in zip(K0,q[4:7])]
    S=cross(K,square(V))
    L=dot(S,[x*y for x,y in zip(U,V)]).d
    T=(C(S)+3*dot(S,square(U))+4*Diff(0,q[10],d)**3).d
    s=cross(add(K0,scale(d,q[4:7])),square(v))
    u=add(U0,scale(d,q[7:10]))
    return tuple(6*L*(x+j*y)-j*T*w for x,y,w in zip(s,u,v) for j in (1,-1))+(12*L*z,)
def forward7(b,q):
    Y=raw7([Diff(a,u,12) for a,u in zip(b,q,strict=True)])
    assert all(x.x%12==0 for x in Y)
    return tuple(x.x//12+x.d for x in Y)
def eg(a,b):
    if not b:return abs(a),1 if a>=0 else -1,0
    g,x,y=eg(b,a%b)
    return g,y,x-y*(a//b)
def recover(P,v):
    assert len(P)==7 and not C(P) and gcd(*v)==1
    s=tuple(a+b for a,b in pairs(P));u=tuple(a-b for a,b in pairs(P))
    r=square(v)
    assert not dot(s,r)
    d=dot(s,[a*b for a,b in zip(u,v)])
    assert d and (v[0]-1)%d==0
    lam=u[0]
    g,i,j=eg(r[0],r[1]);f,k,l=eg(g,r[2])
    assert f==1
    K=cross((i*k,j*k,l),exact(sub(s,cross(K0,r)),d))
    U=exact(sub(sub(u,scale(lam,v)),U0),d)
    t=(d,*exact(sub(v,V0),d),*K,*U,*exact((P[6],),d))
    b=norm(t,12);q=exact(sub(t,b),12)
    assert raw7(t)==scale(12,P) and forward7(b,q)==P
    return b,q
def example(l):
    assert l>0 and l%2
    d=6*l
    a,c=1+25*d,-2-49*d
    h=1+2*d
    k=-2450*d**3-16748*d*d+2547*d//2+32
    u=(d+k,5*c*h+7*k,-7*a*h+5*k)
    Y=tuple((s+j*t)//2 for s,t in zip((1,a,c),u) for j in (1,-1))+(36*d,)
    return Y
def example_inputs(l):
    d=6*l
    return (d,0,0,0,-1,0,0,1,-265-490*d,-189-350*d,36)
# Each row is a prime and one allowed residue for l modulo p squared.
ROWS=((5,1),(7,1),(11,1),(13,1),(17,3),(19,1),(23,3),(29,1),
 (31,1),(37,1),(41,3),(43,5),(47,17),(53,7),(59,29),(61,17),
 (67,9),(71,35),(73,17),(79,11),(83,45),(89,11),(101,103),(103,13))
def matchings():
    for j in range(7):
        for e in permutations([i for i in range(7) if i!=j]):
            if e[0]<e[1] and e[2]<e[3] and e[4]<e[5] and e[0]<e[2]<e[4]:
                yield tuple(zip(e[::2],e[1::2]))
def bad(m,X,p):
    a=[(X[i]+X[j])%(p*p) for i,j in m]
    u=[j for j in a if j%p]
    return len(u)==2 and 0 not in a and pow(-prod(u),(p-1)//2,p)==p-1
def audit():
    mats=set(matchings())
    assert len(mats)==105
    left=mats.copy();x,y=1,2;counts=[]
    for p,l in ROWS:
        assert p>=5 and gcd(y,p)==1 and all(p%j for j in range(2,p))
        z=example(l)
        old=len(left)
        left={m for m in left if not bad(m,z,p)}
        counts.append(old-len(left))
        x+=y*((l-x)*pow(y,-1,p*p)%(p*p))
        y*=p*p
    assert left=={((0,1),(2,3),(4,5))}
    z=example(x)
    assert {m for m in mats if not any(bad(m,z,p) for p,_ in ROWS)}==left
    print('Seven: all matchings',len(mats),'eliminated by row',counts,'survivor',left)
    print('Progression',x,'mod',y)
    for l in (1,3,5,13,17,101,1001,10**150+1,x,x+y):
        z=example(l)
        t=example_inputs(l)
        b=norm(t,12)
        assert not C(z) and gcd(*z)==1 and z[0]+z[1]==1
        assert raw7(t)==scale(12,z) and forward7(b,exact(sub(t,b),12))==z
        recover(z,V0)
    return x,y
if __name__=='__main__':print(audit());print(example(1));print(recover(example(1),V0))
