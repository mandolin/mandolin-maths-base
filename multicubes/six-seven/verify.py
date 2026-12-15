"""Checks for Sections 30 and 31. Run with python verify.py and SymPy."""
import six as sixmap
from six import *
from seven import V0,K0,U0,dot,cross,square,raw7,forward7,example,example_inputs,matchings,audit,ROWS
import sympy as sp
from collections import Counter
def symbolic():
    a,x,y=sp.symbols('a x y')
    for h in ORDER:
        assert all(sp.expand(q)==0 for q in sub(W(seed(h,(a,x,y))),(8*a*F(a,x,y),0)))
    assert F(7,-32,2)==0
    v=sp.symbols('v:3');k=sp.symbols('k:3');u=sp.symbols('u:3')
    s=cross(k,square(v))
    assert sp.expand(dot(s,square(v)))==0
    assert cross(K0,square(V0))==(1,1,-2)
    assert C((1,1,-9,11,-9,5,0))==0
    assert dot((1,1,-2),tuple(x*y for x,y in zip(V0,U0)))==0
    d=sp.symbols('d');A=1+25*d;B=-2-49*d;h=1+2*d
    K=-2450*d**3-16748*d**2+sp.Rational(2547,2)*d+32
    u=(K+d,7*K+5*B*h,5*K-7*A*h)
    s=(1,A,B)
    q=dot(s,square(u))
    assert sp.expand(C(s)+3*q+4*(36*d)**3)==0
    assert sp.expand(q+28200*d**3-4177*d*d-171*d-2)==0
    assert sp.expand(dot(s,tuple(x*y for x,y in zip(V0,u)))-d)==0
    R=tuple(sp.expand((x+j*y)/2) for x,y in zip(s,u) for j in (1,-1))+(36*d,)
    assert sp.expand(sum(R)-12*d)==0 and [2*r.subs(d,0) for r in R]==[33,-31,215,-213,151,-155,0]
    assert all(not sp.expand(i-12*p) for i,p in zip(raw7((d,0,0,0,-1,0,0,1,-265-490*d,-189-350*d,36)),R))
    print('Symbolic checks passed: six sextic charts, base identities, seven-variable curve and exact composition.')
def stress():
    rand=Random(19053)
    rr=lambda n,d=20:tuple(rand.randint(-d,d) for i in range(n))
    moduli=Counter()
    for i in range(1000):
        J=pairs(rr(6,500))
        P=output(J,W(J))
        if i%3==0:P=tuple(rand.sample(P,6))
        if i%5==1:P=scale(-12,P)
        ms,task=replay(P)
        moduli[abs(task['M'])]+=1
    for P in [(1,-1,0,0,0,0),(3,4,5,-6,0,0),(1,1,1,-1,-1,-1),(-8,2,2,4,6,6),(7,-3,-15,20,-13,-14)]:
        replay(P)
    print('Six scalar reduction and assembly on 1000 generated targets and five edge cases passed. Final fixed divisors on random inputs',dict(moduli))
    z=demo()
    for i in range(66):
        t=rr(39)
        raw(STANDARD,t,True)
        raw(z['labels'],[0,*t[1:]],True)
        b=rr(11)
        assert not C(raw7(b)) and not C(raw7((0,)+b[1:]))
    for i in range(39):
        v=list(z['u']);v[i]+=1
        assert not C(forward(z['labels'],-3,z['b'],v,z['perm']))
    b=norm(example_inputs(1),12)
    for i in range(11):
        q=tuple(int(i==j)-13 for j in range(11))
        assert not C(forward7(b,q))
    print('Unrestricted arithmetic including zero divisors, all 39 and 11 edited inputs and old counterexample passed.')
def local():
    # Check the six choices over the split and inert fields and at 2 and 3.
    for p in [2,3,5,7,11,13]:
        O=list(product(range(p),repeat=2))
        by={}
        for z in O:by.setdefault(norm(scale(N(z),z),p),[]).append(z)
        c=0
        for z,w in product(O,repeat=2):
            for u in by.get(norm(scale(-1,W((z,w))),p),[]):
                J=(z,w,u)
                if not any(flat(J)):continue
                if p==3:
                    if not any(N(z0)%3 for z0 in J):continue
                    if z==w==u:continue
                if p>3 and p%3==1:
                    if any(all((a+b*r)%p==0 for a,b in J) for r in range(p) if (r*r+r+1)%p==0):continue
                for h in ORDER:
                    if N(add(J[h[0]],J[h[1]]))%p==0:continue
                    S,(a,b,x,y)=ratio(J,h,p)
                    if a%p==0:continue
                    assert F(a,x,y)%p==0
                    assert all(not t%p for t in sub(flat(each(S,seed(h,(a,x,y)))),scale(8*a,flat(J))))
                    if p>3:
                        n=x*x+3*y*y
                        grad=(16*a*(2+12*a*a+x*n),24*a*a*(x*x+y*y)+12*x*y*y*n,48*a*a*x*y+6*y*n*(x*x+9*y*y))
                        assert any(i%p for i in grad)
                    c+=1;break
                else:raise ValueError((p,J))
        print('Local residue check p =',p,'admissible base triples',c)
def independent():
    # Unordered pairings enumerated recursively, using direct square sets.
    def parts(a):
        if not a:yield ();return
        for j in a[1:]:
            for r in parts(tuple(i for i in a[1:] if i!=j)):yield ((a[0],j),)+r
    allm={m for S in combinations(range(7),6) for m in parts(S)}
    assert len(allm)==105
    for p,l in ROWS:
        z=raw7(example_inputs(l))
        assert z==scale(12,example(l))
        sq={j*j%p for j in range(p)}
        for m in allm.copy():
            a=[z[i]+z[j] for i,j in m]
            if any(i%p==0 and i%(p*p) and -j*k%p not in sq for i,j,k in permutations(a)):allm.remove(m)
    assert allm=={((0,1),(2,3),(4,5))}
    print('Independent matching enumeration and square-set check passed.')
if __name__=='__main__':symbolic();stress();local();audit();independent()
