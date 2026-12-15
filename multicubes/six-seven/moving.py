"""Moving singleton in seven cubes. Formulas, inverse on a specified set and certificate."""
from six import Diff,scale,add,sub,exact,C,pairs,norm
from seven import dot,cross,square,eg,matchings,bad
from math import prod,gcd
from itertools import combinations
ROWS=((5,9),(7,11),(11,7),(13,3),(17,9),(19,23),(23,3),
      (29,31),(31,45),(37,65),(41,19),(43,77),(47,5))
NEW=(21,16,11,9,23,8,4,2,2,3,2,2,1)

def base(t):
    j=1+4*t
    A=2*t+4*t*t
    return (1,2,j),(0,1,A),(0,-j*A,-2*A*A),-A
def raw(q):
    t,d,*u=q
    assert len(u)==10
    v0,k0,u0,z0=base(t)
    V=[Diff(a,b,d) for a,b in zip(v0,u[:3])]
    K=[Diff(a,b,d) for a,b in zip(k0,u[3:6])]
    U=[Diff(a,b,d) for a,b in zip(u0,u[6:9])]
    Z=Diff(z0,u[9],d)
    S=cross(K,square(V))
    L=dot(S,[a*b for a,b in zip(U,V)]).d
    T=(C(S)+3*dot(S,square(U))+4*Z**3).d
    def val(x):return x.x+d*x.d
    return tuple(6*L*(val(a)+e*val(b))-e*T*val(v)
                 for a,b,v in zip(S,U,V) for e in (1,-1))+(12*L*val(Z),)
def forward(label,q):
    assert len(q)==len(label)==12
    y=raw([Diff(a,b,12) for a,b in zip(label,q)])
    assert all(i.x%12==0 for i in y)
    return tuple(i.x//12+i.d for i in y)
def recover(P,v,t):
    assert len(P)==7 and not C(P) and gcd(*v)==1
    s=tuple(a+b for a,b in pairs(P)); u=tuple(a-b for a,b in pairs(P))
    w=square(v)
    assert not dot(s,w)
    d=dot(s,[a*b for a,b in zip(u,v)])
    v0,k0,u0,z0=base(t)
    assert d
    g,i,j=eg(w[0],w[1]);f,k,l=eg(g,w[2])
    assert f==1
    b=exact(sub(v,v0),d)
    c=cross((i*k,j*k,l),exact(sub(s,cross(k0,w)),d))
    e=exact(sub(sub(u,scale(u[0],v)),u0),d)
    r=exact((P[6]-z0,),d)[0]
    inputs=(t,d,*b,*c,*e,r)
    label=norm(inputs,12); q=exact(sub(inputs,label),12)
    assert raw(inputs)==scale(12,P) and forward(label,q)==P
    return label,q
def inputs(t,l):
    d=2*l
    (_,_,j),_,_,z=base(t)
    A=-z
    return (t,d,0,0,0,-1,0,0,1,-j*(1+4*A+4*d),-2*(A*(1+j*j)+j*j*d),0)
LABEL=norm(inputs(1,1),12)
def sample(t,l):
    d=2*l
    (_,_,j),_,_,z=base(t)
    a=-z+j*j*d; c=-1-4*d; h=-z+d
    E=1+a**3+c**3+4*z**3-3*a*c*h*h+3*d*d
    k=-exact((E,),6*d)[0]
    U=(d+k,j*c*h+2*k,-2*a*h+j*k)
    return exact(tuple(x+i*y for x,y in zip((1,a,c),U) for i in (1,-1)),2)+(z,)
def crt():
    x,D=1,6
    for p,l in ROWS:
        x+=D*((l-x)*pow(D,-1,p*p)%(p*p))
        D*=p*p
    return x,D
def witness(n):
    x,D=crt()
    t=1+2*D*n
    A=2*t+4*t*t
    return t,x+D*A*A
def pairings(a):
    if not a:yield ();return
    for j in a[1:]:
        for rest in pairings([i for i in a[1:] if i!=j]):
            yield ((a[0],j),*rest)
def independent(X,m,p):
    s=[X[i]+X[j] for i,j in m]
    # Test the binary congruence with a set of multiples of nonzero squares.
    if any(x%(p*p)==0 for x in s):return False
    units=[a%p for a in s if a%p]
    if len(units)!=2:return False
    a,b=units
    return all((a*r*r+b)%p for r in range(p))
def audit():
    from random import Random
    from sympy import symbols,expand
    t,d=symbols('t d')
    v,K,u,z=base(t);j=v[-1];A=-z
    S=cross(K,square(v))
    assert all(expand(x)==0 for x in sub(S,(1,A,-1)))
    assert expand(dot(S,[x*y for x,y in zip(u,v)]))==0
    assert expand(C(S)+3*dot(S,square(u))+4*z**3)==0
    a=A+j*j*d; c=-1-4*d; h=A+d
    E=1+a**3+c**3-4*A**3-3*a*c*h*h+3*d*d
    assert not expand(E).coeff(d,0)
    J=-(1+a**3+c**3-4*A**3)/3
    k=-expand(E)/d/6
    assert expand(k.subs(t,1)+50*d**3+3218*d*d+7929*d/2+1366)==0
    U=(d+k,j*c*h+2*k,-2*a*h+j*k)
    assert expand(dot((1,a,c),square(U))-J)==0
    assert expand(dot((1,a,c),[x*y for x,y in zip(U,v)])-d)==0
    Y=raw(inputs(t,d/2))
    X=tuple((x+i*y)/2 for x,y in zip((1,a,c),U) for i in (1,-1))+(z,)
    assert all(expand(x-12*y)==0 for x,y in zip(Y,X))
    print('Symbolic seed and two-parameter identity verified. Fixed label',LABEL)
    M=set(matchings());N={ma for ids in combinations(range(7),6) for ma in pairings(ids)}
    assert M==N and len(N)==105
    for (p,l),num in zip(ROWS,NEW,strict=True):
        assert p>3 and all(p%i for i in range(2,p))
        X=sample(1,l)
        B={m for m in M if bad(m,X,p)}
        R={m for m in N if independent(X,m,p)}
        assert B==R and len(B)==num
        M-=B;N-=R
    assert N==M=={((0,1),(2,3),(4,5))}
    print('Independent checks of all 105 matchings passed. New removals',NEW)
    x,D=crt();print('l =',x,'mod',D)
    assert D==6*prod(p*p for p,_ in ROWS)
    rng=Random(55012)
    for t,l in [(1,1),(1,x),*(witness(i) for i in range(7))]:
        X=sample(t,l); B=inputs(t,l); v=base(t)[0]
        assert C(X)==0 and gcd(*X)==1 and X[0]+X[1]==1
        assert norm(B,12)==LABEL
        assert forward(LABEL,exact(sub(B,LABEL),12))==X
        assert forward(*recover(X,v,t))==X
        if l==1:continue
        assert 2*l>2*abs(X[-1])
        if l!=x:assert 2*l>X[-1]**2
        assert {m for m in matchings() if not any(bad(m,X,p) for p,_ in ROWS)}==N
    print('Exact moving preimages and inverse passed. Small example',sample(1,1))
    for i in range(500):
        q=[rng.randrange(-100,101) for j in LABEL]
        Y=forward(LABEL,q)
        assert not C(Y) and raw(add(LABEL,scale(12,q)))==scale(12,Y)
        q[1]=0
        assert not C(raw(q))
    # All labels here use d = 2 (mod 12). Check an additional valid d = 0 label.
    for i in range(40):
        q=[rng.randrange(-90,91) for j in LABEL];q[1]=0
        assert not C(forward((0,)*12,q))
    print('500 unrestricted edits, 500 raw and 40 fixed-label d=0 checks passed.')
if __name__=='__main__':audit()
