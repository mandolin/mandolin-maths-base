"""Direct thirteen-integer formula. Call butcher_master(z, l, s) with eleven entries in z.

s=0 gives ramanujan_master(z,l). At (l,s)=(1,1) the first four inputs
give the four raw Butcher quartics in order. All forward operations are polynomial.
Run this file for the integer regression checks, or add --symbolic for coefficient checks.
"""
from argparse import ArgumentParser
from itertools import combinations, product
from random import Random

from four_cubes import cubic, directions, literal_four_cubes
from verify_specializations import (Increment, RAMANUJAN, deform, ramanujan_master,
                                    scaled_seed_deformation, swap, theta)


def butcher_data(a, b, c, d):
    u, v = a*a + 3*b*b, c*c + 3*d*d
    t, k = a*c + 3*b*d, b*c - a*d
    h = (u*u - (t-3*k)*v, (t+3*k)*v - u*u,
         v*v - (t+3*k)*u, (t-3*k)*u - v*v)
    delta = (a-c)**2 + 3*(b-d)**2
    vector = (u-t+k, t-v+k, 2*k)
    return delta, vector, h


def old_data(z):
    u, v, n, r1, s1, r2, s2, r3, s3, t, _ = z
    pairs = ((r1, s1), (r2, s2), (r3, s3))
    a, b, c = (r*r+r*s+s*s for r, s in pairs)
    denominator = a*b*c
    vector = tuple(denominator*center + t*(b*c*x + a*c*y + a*b*w)
                   for center, (x,y,w) in zip((u,v,n), zip(*directions(pairs))))
    return denominator, vector


def cubic_derivative(point, direction):
    """Coefficient of h in cubic(point + h*direction), without division."""
    a, b, c = point
    x, y, z = direction
    p = a*a + a*b + b*b
    q = p - 3*c*(a+b-c)
    dp = (2*a+b)*x + (a+2*b)*y
    dq = dp - 3*(z*(a+b-c) + c*(x+y-z))
    return (x*q+a*dq+z*p+c*dp, z*q+c*dq+(z-x)*p+(c-a)*dp,
            -y*q-b*dq-z*p-c*dp, -z*q-c*dq+(y-z)*p+(b-c)*dp)


def joined_seed(z, s):
    anchor = (0,0,0, 1,0, 1,0, 1,0, 0,1)
    old = tuple((1-s)*x + s*y for x,y in zip(z, anchor))
    new = (1-s+s*z[0], s*z[1], s*z[2], s*z[3])
    den, r = old_data(old)
    delta, v, quartics = butcher_data(*new)
    g = literal_four_cubes(*old)
    return tuple(delta**2*gi + old[-1]*(delta*s*di + den*s**2*ei + den**2*s**3*hi)
                 for gi,di,ei,hi in zip(g, cubic_derivative(r,v), cubic_derivative(v,r), quartics))


def butcher_master(z, l, s):
    """All three families in one polynomial. No exceptions for zero norm or l=0."""
    lifted_s = Increment(0, (2-l)*s, l**4)
    return scaled_seed_deformation(z, l, lambda *args: joined_seed(args, lifted_s))


def published_quartics(a,b,c,d):
    # Independent route via Butcher (25)'s numerators and Lemma 4's full sums.
    u, v = a*a+3*b*b, c*c+3*d*d
    s, t = 3*(b*u-d*v), a*u-c*v
    A, B, C, E = a*s-3*b*t, a*t+b*s, c*s-3*d*t, c*t+d*s
    return A+B, A-B, -C-E, -C+E


def integer_checks():
    # Each variable has degree <=6 in F(vector)-delta*H and <=4 in the two H's.
    # Interpolation on this entire grid certifies both polynomial identities.
    for point in product(range(7), repeat=4):
        delta, vector, h = butcher_data(*point)
        assert cubic(vector) == tuple(delta*x for x in h)
        assert h == published_quartics(*point)
    rng = Random(130125)
    cases = [(0,)*11, (1,1,-2,-1,0,0,0,0,0,0,0)]
    cases.extend(tuple(rng.randrange(-3,4) for _ in range(11)) for _ in range(12))
    for z in cases:
        x, y = z[:2]
        zero = 3*(2-x)**2 + 9*(2-x)*y + 9*y*y
        assert ramanujan_master(z,0) == (zero,0,-zero,0)
        assert ramanujan_master(z,1) == literal_four_cubes(*z)
        assert swap(ramanujan_master(z,2)) == RAMANUJAN(x,y)
        assert butcher_master(z,1,1) == published_quartics(*z[:4])
        for l in (-2,-1,0,1,2,3):
            assert butcher_master(z,l,0) == ramanujan_master(z,l)
            for s in (-1,1,2):
                result = butcher_master(z,l,s)
                assert sum(i**3 for i in result) == 0
                if l == 0:
                    assert result == (zero,0,-zero,0)
                if l == 2:
                    assert swap(result) == RAMANUJAN(x,y)
                if l:
                    inner = tuple(a+l**4*(2-l)*(b-c) for a,b,c in zip(theta(l),z,theta(1)))
                    seed = swap(joined_seed(inner, l**4*(2-l)*s))
                    p, q = 1+(l-1)*(x-1), (l-1)*y
                    assert swap(deform(seed,l*l*p,q)) == tuple(l**4*i for i in result)
        minus_one = ramanujan_master(z,-1)
        assert minus_one[0]+minus_one[2] != 0
    assert published_quartics(1,1,-2,-1) == (30,-72,81,-57)


def coefficient_checks():
    from sympy import GF, ZZ
    from sympy.polys.rings import ring

    _, a,b,c,d,p,q = ring("a,b,c,d,p,q", ZZ)
    surface = a**3+b**3+c**3-d**3
    residual = sum(x**3 for x in deform((a,b,c,-d),p,q))
    assert residual.exquo(surface)*surface == residual
    delta, v, h = butcher_data(a,b,c,d)
    assert h == published_quartics(a,b,c,d)
    assert cubic(v) == tuple(delta*x for x in h)
    assert joined_seed((a,b,c,d,0,0,0,0,0,0,0),1) == h
    assert [(first+second).content() for first,second in combinations(h,2)] == [6,1,1,1,1,6]

    # Arbitrary perturbations of the four seed coordinates in the ideal (l^4).
    # Quotient constant terms use polynomial arithmetic independently of Increment.
    _, l,a1,b1,c1,d1 = ring("l,a1,b1,c1,d1", ZZ)
    a,b,c,minus_d = swap(cubic((1,1-l,1)))
    a,b,c,d = (base+l**4*step for base,step in zip((a,b,c,-minus_d),(a1,b1,c1,d1)))
    numerators = (d*d-b*b, a*a-c*c, (a+c)*(d-b))
    quotients = [f.exquo(l**m) for f,m in zip(numerators,(2,2,4))]
    assert [f.evaluate(l,0) for f in quotients] == [9,0,3]

    _, x,y,z,u,v,w,t = ring("x,y,z,u,v,w,t", ZZ)
    r, v = (x,y,z), (u,v,w)
    left = cubic(tuple(ri+t*vi for ri,vi in zip(r,v)))
    right = tuple(f+t*df+t**2*dg+t**3*g for f,df,dg,g in
                  zip(cubic(r), cubic_derivative(r,v), cubic_derivative(v,r), cubic(v)))
    assert left == right

    # Full degree four survives reduction at this line. A repeated nonconstant
    # factor over Q would give a repeated factor here, by Gauss's lemma.
    _, t = ring("t", GF(5))
    rows = published_quartics(t, t+1, -2*t-1, 1-t)
    for first, second in combinations(rows, 2):
        pair_sum = first+second
        assert pair_sum.degree() == 4
        assert pair_sum.gcd(pair_sum.diff(t)) == 1


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--symbolic", action="store_true", help="also check coefficients with SymPy")
    args = parser.parse_args()
    if not __debug__:
        parser.error("run with assertions enabled")
    integer_checks()
    if args.symbolic:
        coefficient_checks()
    print("Verified the four Butcher polynomials, the old slices, and the 13-parameter construction.")
