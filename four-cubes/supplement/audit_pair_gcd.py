"""Exact checks for the fixed-pair composition and the permutation-invariant gcd tests."""
from collections import Counter
from functools import reduce
from itertools import combinations, permutations
from math import prod

from sympy import QQ, ZZ
from sympy.polys.rings import ring

from four_cubes import cubic
from verify_paired_extension import paired_deformation
from verify_specializations import deform


def check_pair_matrices():
    _,a,b,u,v,x,y,r,s = ring("a,b,u,v,x,y,r,s", ZZ)
    c,d,w = 3*u-a,b+3*v,u*v
    first,second,third,fourth = paired_deformation(a,b,u,v,x,y)
    alpha,beta = a-c,d+b
    m = x*x-w*y*y
    assert (first+third,-second-fourth) == (3*m*u,3*m*v)
    assert first-third == (x*x+w*y*y)*alpha + 2*v*x*y*beta
    assert second-fourth == 2*u*x*y*alpha + (x*x+w*y*y)*beta
    X,Y = x*r+w*m*y*s, y*r+x*m*s
    assert X*X-w*Y*Y == m*(r*r-w*m*m*s*s)
    # Multiplication of the two matrices xI+yN and rI+smN, where N^2=wI.
    assert X*alpha+v*Y*beta == r*(x*alpha+v*y*beta)+s*m*v*(x*beta+u*y*alpha)
    assert X*beta+u*Y*alpha == r*(x*beta+u*y*alpha)+s*m*u*(x*alpha+v*y*beta)


def check_pair_products():
    _,a,b,c,d = ring("a,b,c,d", ZZ)
    rows = a,b,c,d
    total = sum(rows)
    e2 = sum(i*j for i,j in combinations(rows,2))
    assert 3*(a+b)*(a+c)*(a+d)-total*(3*a*a+3*e2-total**2) == sum(i**3 for i in rows)
    for rows in (cubic((a,b,c)), deform((1,8,6,-9),a,b),
                 tuple(6*a*z for z in cubic((a,b,c)))):
        total = sum(rows)
        content = reduce(lambda f,g:f.gcd(g), rows)
        observed = prod(total.gcd(rows[0]+entry) for entry in rows[1:])
        assert observed in (total*content**2,-total*content**2)


def check_obstruction():
    R,x,y = ring("x,y", ZZ)
    rows = (x*x+17*x*y-42*y*y, 8*x*x-35*x*y+63*y*y,
            6*x*x-17*x*y-7*y*y, -9*x*x+35*x*y-56*y*y)
    assert rows == deform((1,8,6,-9),x,y)
    assert sum(z**3 for z in rows) == 0
    assert sum(rows) == 6*(x*x-7*y*y)
    assert reduce(lambda f,g:f.gcd(g),rows) == 1
    assert [(f+g).content() for f,g in combinations(rows,2)] == [3,7,2,2,1,3]
    u = (rows[0]+rows[1]).exquo(R(3))
    v = (-rows[2]-rows[3]).exquo(R(3))
    assert (u,v) == (3*x*x-6*x*y+7*y*y, x*x-6*x*y+21*y*y)
    assert u.gcd(v) == 1
    for f in (u,v):
        assert f[(1,1)]**2-4*f[(2,0)]*f[(0,2)] == -48


def core_gcd(rows):
    x,y,z,w = rows
    u,v = x+z,-y-w
    h = u*u+u*v+v*v
    a,c = (u+v)*x-v*y,v*x+u*y
    triple = (a,a-h,c)
    divisor = reduce(lambda f,g:f.gcd(g),triple)
    out = cubic(tuple(f.exquo(divisor) for f in triple))
    quotient = out[0].exquo(x)
    assert out == tuple(quotient*f for f in rows)
    return reduce(lambda f,g:f.gcd(g),out).monic()


def check_core_orders():
    _,x,y = ring("x,y", QQ)
    previous = paired_deformation(1,6,3,1,x,y)
    first = (x*x+3*y*y)*(x*x-3*x*y+3*y*y)
    second = (19*x*x-48*x*y+57*y*y)*(31*x*x-105*x*y+93*y*y)
    assert Counter(core_gcd(p) for p in permutations(previous)) == Counter({
        first.monic():12, second.monic():12})

    # Build a univariate substitution for which both quartics acquire at
    # least n different irreducible rational factors; check one instance.
    R,t = ring("t", QQ)
    n = 3
    phi, modulus = R.zero, R.one
    for j in range(2*n):
        root = t-j
        prime = root**2+3
        target = root if j<n else (24+13*root)/19
        inv,_,unit = modulus.gcdex(prime)
        assert unit == 1
        phi += modulus*((target-phi)*inv).rem(prime)
        modulus *= prime
    for j in range(2*n):
        prime = (t-j)**2+3
        factor = phi**2+3 if j<n else 19*phi**2-48*phi+57
        assert factor.rem(prime) == 0


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable coefficient checks.")
    check_pair_matrices()
    check_pair_products()
    check_obstruction()
    check_core_orders()
    print("Verified the matrix law, pair gcd certificates, 15-parameter obstruction and all 24 core orders.")
