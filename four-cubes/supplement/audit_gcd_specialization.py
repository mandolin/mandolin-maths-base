"""Independent integer-polynomial checks for pair gcds and finite deformation chains."""
from functools import reduce
from itertools import combinations
from math import gcd, isqrt, prod

from sympy import ZZ
from sympy.polys.rings import ring

from butcher_master import butcher_master
from four_cubes import cubic, rotate


def pair_gcds(rows):
    return tuple((rows[0]+rows[j]).gcd(sum(rows[k] for k in (1,2,3) if k != j))
                 for j in (1,2,3))


def check_valuations_and_specialization():
    _,a,b,c,d,t = ring("a,b,c,d,t", ZZ)
    s = a+b+c+d
    assert 3*(a+b)*(a+c)*(b+c) == s*(s*s-3*s*d+3*d*d)-(a**3+b**3+c**3+d**3)
    for point, expected in (((-29,11,27,15),(6,2,2)), ((-88,25,86,31),(9,2,3))):
        assert sum(k**3 for k in point)==0 and gcd(*point)==1
        assert tuple(gcd(point[0]+v,sum(point)) for v in point[1:]) == expected
        assert prod(expected) == abs(sum(point))
    source = cubic((a,b,c))
    target = cubic((t*a,t*b,t*c))
    assert reduce(lambda f,g:f.gcd(g),source) == 1
    assert reduce(lambda f,g:f.gcd(g),target) == t**3
    for original, actual in zip(pair_gcds(source),pair_gcds(target)):
        evaluated = original.compose([(a,t*a),(b,t*b),(c,t*c)])
        assert actual in (evaluated*t**2,-evaluated*t**2)


def step(a,b,c,d,u,v,x,y):
    w = u*v
    return (a*x*x+(d+b)*v*x*y-c*w*y*y, b*x*x+(a-c)*u*x*y+d*w*y*y,
            c*x*x-(d+b)*v*x*y-a*w*y*y, -d*x*x-(a-c)*u*x*y-b*w*y*y)


def check_general_divisor():
    _,a,b,u,v,scale,x,y = ring("a,b,u,v,scale,x,y", ZZ)
    divisor = 3*scale
    c, d = divisor*u-a, b+divisor*v
    assert step(a,b,c,d,u,v,1,0) == (a,b,c,-d)
    assert step(a,b,c,d,u,v,x,scale*y) == step(a,b,c,d,scale*u,scale*v,x,y)
    assert step(a,b,c,d,u,v,x,divisor*y) == step(a,b,c,d,a+c,d-b,x,y)


def check_chain_witness():
    _,x,y,i,j,k = ring("x,y,i,j,k", ZZ)
    forms = ((-29,84,-231),(15,120,-567),(11,-84,609),(27,-120,-315))
    b = tuple(a*x*x+h*x*y+c*y*y for a,h,c in forms)
    f = x*x-21*y*y
    assert sum(z**3 for z in b)==0 and sum(b)==24*f
    assert reduce(lambda a,b:a.gcd(b), b)==1
    for (xx,yy), point in (((1,0),(-29,15,11,27)), ((2,1),(-179,-267,485,-447))):
        assert tuple(z(xx,yy,0,0,0) for z in b)==point and gcd(*point)==1
    assert [(a+c).content() for a,c in combinations(b,2)]==[2,18,2,2,42,2]
    assert pair_gcds(b)==(2,6*f,2)
    assert b[0]+b[2]==-18*f and -b[1]-b[3]==-42*f
    for idx, value in enumerate((532,756,52), start=1):
        p,q = b[0]+b[idx], -sum(b[k] for k in (1,2,3) if k!=idx)
        assert (p*q).get((4,0,0,0,0))==value and isqrt(value)**2!=value
    assert 2 not in {(p*p-21*q*q)%4 for p in range(4) for q in range(4)}

    args = (3,1,2,1,0,1,0,1,0,0,-1)
    seed = rotate(butcher_master(args,1,0),2)
    assert seed==(-29,15,11,27)
    assert step(*seed[:3],-seed[3],-3,-7,x,y)==b

    a,b0,c,minus_d = rotate(tuple(-z for z in cubic((i,j,k))),2)
    d = -minus_d
    u,v = -(j*j-j*k+k*k), -(i*i-i*k+k*k)
    assert a+c==3*k*u and d-b0==3*k*v
    assert (a+c).gcd(d-b0)==3*k
    simple_family = step(a,b0,c,d,u,v,x,y)
    assert tuple(z.evaluate([(i,3),(j,1),(k,2)]) for z in simple_family) == tuple(
        z.evaluate([(i,3),(j,1),(k,2)]) for z in b)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable coefficient checks.")
    check_valuations_and_specialization()
    check_general_divisor()
    check_chain_witness()
    print("Verified the local identity, specialization jump, three witness pairings and extension inclusions.")
