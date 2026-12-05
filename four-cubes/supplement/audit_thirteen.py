"""Exact coefficient checks for the thirteen-parameter audit. Requires SymPy."""
from functools import reduce
from itertools import combinations

from sympy import ZZ
from sympy.polys.rings import ring

from butcher_master import butcher_data, butcher_master, joined_seed, old_data
from four_cubes import cubic, literal_four_cubes
from verify_specializations import deform


def dickson_euler(f, g, h, k):
    """Dickson, vol. II, pp. 553–554: (9), (8), then (5), with -D last."""
    u = f*(f*f+3*g*g) - h*(h*h+3*k*k)
    t = 3*k*(h*h+3*k*k) - 3*g*(f*f+3*g*g)
    p, q = f*t+3*g*u, g*t-f*u
    s, r = h*t+3*k*u, k*t-h*u
    return p+q, p-q, r-s, -r-s


def butcher_from_numerators(a, b, c, d):
    # Printed cubic numerators (25), without G, followed by (22), (23)
    # and the imaginary components of xi*zeta and eta*zeta.
    s = 9*(b**3-d**3) + 3*(a*a*b-c*c*d)
    t = a**3-c**3 + 3*(a*b*b-c*d*d)
    x, y, u, v = a*s-3*b*t, a*t+b*s, c*s-3*d*t, c*t+d*s
    return x+y, x-y, -u-v, -u+v


def audit_slices():
    _, *z = ring("a,b,c,d,e,f,g,h,i,j,k", ZZ)
    a,b,c,d = z[:4]
    den, r = old_data(z)
    g = literal_four_cubes(*z)
    assert tuple(den*u for u in g) == tuple(z[-1]*v for v in cubic(r))
    # Equality in eleven independent symbols, prior to any outer L substitution.
    assert joined_seed(z,0) == g
    for offset in (3,5,7):
        zero_pair = list(z)
        zero_pair[offset:offset+2] = (0,0)
        assert literal_four_cubes(*zero_pair) == (0,0,0,0)
        # At inner s=2 the corresponding (2,0) becomes a zero norm pair.
        zero_pair[offset:offset+2] = (2,0)
        assert joined_seed(zero_pair,2) == (0,0,0,0)
    assert joined_seed([c+2,d,*z[2:]],-1) == (0,0,0,0)
    assert butcher_data(a,b,a,b) == (0,(0,0,0),(0,0,0,0))
    assert butcher_master(z,1,1) == butcher_from_numerators(a,b,c,d)
    euler_slice = butcher_master([a,-b,c,-d,*z[4:]],1,1)
    assert (euler_slice[1],euler_slice[0],*euler_slice[2:]) == dickson_euler(a,b,c,d)


def quadratic_obstruction():
    _, x,y = ring("x,y", ZZ)
    def family(p,q):
        return (p*p+15*p*q-24*q*q, 6*p*p-21*p*q+27*q*q,
                8*p*p-15*p*q-3*q*q, -9*p*p+21*p*q-18*q*q)
    rows = family(x,y)
    assert sum(row**3 for row in rows) == 0
    assert sum(rows) == 6*(x*x-3*y*y)
    assert reduce(lambda a,b:a.gcd(b),rows) == 1
    assert [(a+b).content() for a,b in combinations(rows,2)] == [1,9,2,2,3,1]
    assert family(x,3*y) == deform((1,6,8,-9),x,y)
    assert family(2,1) == (10,9,-1,-12)

    _, a,b,c,d = ring("a,b,c,d", ZZ)
    delta, vector, _ = butcher_data(a,b,c,d)
    assert vector[0]-vector[1] == delta
    assert sum(cubic((a,b,c))) == -3*(a-b)*c*(a+b-c)
    # Under polynomial substitution, the minimum order of (a-c,b-d)
    # bounds the order of every component of Y from below.
    dx, dy = a-c, b-d
    cross = c*dy-d*dx
    assert vector == (a*dx+3*b*dy+cross, c*dx+3*d*dy+cross, 2*cross)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable exact checks.")
    audit_slices()
    quadratic_obstruction()
    print("Verified zero norms, both master slices, all four Euler rows and the quadratic obstruction data.")
