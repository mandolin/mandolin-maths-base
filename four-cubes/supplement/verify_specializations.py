"""Reproduce the residue certificates, CRT example and larger polynomial families."""
from itertools import permutations, product
from math import gcd

from four_cubes import cubic, literal_four_cubes, rotate

TARGET = (19, 24, -10, -27)


def excluded_modulo(form, arity, modulus, denominator=1):
    targets = {tuple(sorted(s * denominator * n % modulus for n in TARGET)) for s in (1, -1)}
    for point in product(range(modulus), repeat=arity):
        if tuple(sorted(n % modulus for n in form(*point))) in targets:
            raise AssertionError((modulus, point))


def quadratic(rows):
    def evaluate(x, y):
        return tuple(a*x*x + b*x*y + c*y*y for a,b,c in rows)
    return evaluate


RAMANUJAN = quadratic(((3,5,-5),(4,-4,6),(5,-5,-3),(-6,4,-4)))


def verify_quadratics():
    # Reznick (1.3),(1.4): compare each of the first two pairs to the third.
    for first in (((4,-4,6),(5,-5,-3)), ((6,-4,4),(-3,-5,5))):
        excluded_modulo(quadratic((*first,(-6,8,-6),(3,-11,3))),2,8)
    for first in (((6,-4,4),(-5,5,3)), ((4,-4,6),(3,5,-5))):
        scaled = [tuple(21*c for c in row) for row in first]
        excluded_modulo(quadratic((*scaled,(-94,8,-94),(-23,199,-23))),2,8,21)
    cases = [
        (4, ((1,16,-21),(-1,16,21),(2,-4,42),(-2,-4,-42))),
        (8, ((1,7,-9),(2,-4,12),(-2,0,-10),(-1,9,1))),
        (13, ((3,15,-8),(18,-21,9),(24,-15,-1),(-27,21,-6))),
        (3, ((28,34,-17),(56,-40,20),(68,-34,-7),(-80,40,-14))),
        (13, ((7,17,-6),(56,-35,9),(42,-17,-1),(-63,35,-8))),
    ]
    for modulus, rows in cases:
        f = quadratic(rows)
        excluded_modulo(f,2,modulus)
        assert all(sum(v**3 for v in f(x,y)) == 0 for x,y in product(range(7),repeat=2))

    def narayanan(l,x,y):
        e,m,n,p = l*(l**3+1),2*l**3-1,l*(l**3-2),l**3+1
        return (m*x*x-m*x*y-p*y*y, n*x*x-n*x*y+e*y*y,
                -p*x*x-m*x*y+m*y*y, e*x*x-n*x*y+n*y*y,
                -p*x*x+(m+2*p)*x*y-p*y*y, e*x*x+(n-2*e)*x*y+e*y*y)
    for i,j in ((0,2),(0,4),(2,4)):
        def family(l,x,y):
            v = narayanan(l,x,y)
            return v[i],v[i+1],-v[j],-v[j+1]
        excluded_modulo(family,3,8)

    def hermite(a,b):
        r = a*a+a*b+b*b
        return r*(a+2*b)-1,r*r-a-2*b,-r*r+a-b,-a**3+b**3+1
    excluded_modulo(hermite,2,12)
    assert all(sum(v**3 for v in hermite(a,b)) == 0 for a,b in product(range(13),repeat=2))

    def binet(a,b):
        t = a*a+b*b-a*b
        return 3*b+9*t*t,3*a-9*t*t,1-9*a*t,-1-9*b*t
    excluded_modulo(binet,2,12)


def verify_sandor():
    for ordered in permutations(TARGET):
        for sign in (1,-1):
            a,b,minus_c,minus_d = (sign*z for z in ordered)
            p,q = a+minus_c,b+minus_d
            g = gcd(p,q)
            for h in range(-g,g+1):
                if h == 0 or g % h or ((p+q)//h) % 3:
                    continue
                assert any(all((p*x*x+q*y*y-h*h) % m
                               for x,y in product(range(m),repeat=2)) for m in (3,8,37))


def deform(seed, p, q):
    a,b,c,minus_d = seed
    d = -minus_d
    delta, e, f = (a+c)*(d-b), d*d-b*b, a*a-c*c
    return (a*p*p+e*p*q-c*delta*q*q, b*p*p+f*p*q+d*delta*q*q,
            c*p*p-e*p*q-a*delta*q*q, -d*p*p-f*p*q-b*delta*q*q)


def swap(point):
    return point[2],point[1],point[0],point[3]


class Increment:
    """Encode base + weight*delta without dividing by weight, including weight zero."""
    def __init__(self, base, delta, weight):
        self.base, self.delta, self.weight = base, delta, weight

    def __add__(self, other):
        if isinstance(other, int):
            return Increment(self.base + other, self.delta, self.weight)
        return Increment(self.base + other.base, self.delta + other.delta, self.weight)

    __radd__ = __add__

    def __neg__(self):
        return Increment(-self.base, -self.delta, self.weight)

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return -self + other

    def __mul__(self, other):
        if isinstance(other, int):
            return Increment(other*self.base, other*self.delta, self.weight)
        delta = self.base*other.delta + self.delta*other.base + self.weight*self.delta*other.delta
        return Increment(self.base*other.base, delta, self.weight)

    __rmul__ = __mul__

    def __pow__(self, n):
        if n < 0:
            raise ValueError("only nonnegative powers are polynomial")
        value = Increment(1,0,self.weight)
        for _ in range(n):
            value *= self
        return value

    def value(self):
        return self.base + self.weight*self.delta


def theta(l):
    return (1,1-l,1,1,0,1,0,1,0,0,1)


def scaled_seed_deformation(z, l, seed):
    """Evaluate a seed with base G(theta(l)) and perturbation divisible by l^4."""
    weight = l**4
    args = [Increment(c,(2-l)*(zi-origin),weight) for c,zi,origin in zip(theta(l),z,theta(1))]
    a,b,c,minus_d = swap(seed(*args))
    d = -minus_d
    uv = (a+c)*(d-b)
    ep, fp = d*d-b*b, a*a-c*c
    norm = l*l-3*l+3
    # Constant terms divided symbolically by l^4, l^2, l^2 respectively.
    w = norm + uv.delta
    e = norm*(2*l+norm) + l*l*ep.delta
    f = l*(a.base-c.base) + l*l*fp.delta
    p, q = 1+(l-1)*(z[0]-1), (l-1)*z[1]
    a,b,c,d = (i.value() for i in (a,b,c,d))
    return swap((a*p*p+e*p*q-c*w*q*q, b*p*p+f*p*q+d*w*q*q,
                 c*p*p-e*p*q-a*w*q*q, -d*p*p-f*p*q-b*w*q*q))


def ramanujan_master(z, l):
    """Twelve free integers z[0:11], l. No numeric divisions, even at l=0."""
    return scaled_seed_deformation(z, l, literal_four_cubes)


def verify_master():
    from random import Random
    rng = Random(12013)
    for l in range(-2,6):
        for _ in range(8):
            z = tuple(rng.randint(-2,2) for _ in range(11))
            output = ramanujan_master(z,l)
            assert sum(i**3 for i in output)==0
            if l == 1:
                assert output==literal_four_cubes(*z)
            if l == 2:
                assert swap(output)==RAMANUJAN(z[0],z[1])
            if l:
                par = tuple(a+l**4*(2-l)*(b-origin) for a,b,origin in zip(theta(l),z,theta(1)))
                p,q = 1+(l-1)*(z[0]-1),(l-1)*z[1]
                raw = swap(deform(swap(literal_four_cubes(*par)),l*l*p,q))
                assert raw==tuple(l**4*v for v in output)
    assert all(swap(ramanujan_master((x,y,0,0,0,0,0,0,0,0,0),2))==RAMANUJAN(x,y)
               for x,y in product(range(-3,4),repeat=2))
    args = (-5,-3,-1,1,0,2,1,1,0,2,-1)
    assert rotate(ramanujan_master(args,1),2)==TARGET


def verify_larger_family():
    args = (-5,-3,-1,1,0,2,1,1,0,2,-1)
    assert rotate(literal_four_cubes(*args),2) == TARGET
    assert rotate(tuple(-n//7 for n in cubic((-3,-5,-1))),2) == TARGET
    assert all(n%7==0 for n in cubic((-3,-5,-1)))
    # The polynomial identity of the deformation also follows from Sandor (4).
    for seed in [TARGET,(3,4,5,-6),(5,-7,-5,7),(0,0,0,0)]:
        assert deform(seed,1,0)==seed
        for p,q in product(range(7),repeat=2):
            assert sum(v**3 for v in deform(seed,p,q))==0
    for a,b,c in product(range(5),repeat=3):
        assert all(v%5==0 for v in cubic((a,b,c))) == (a==b==c==0)


if __name__ == "__main__":
    verify_quadratics()
    verify_sandor()
    verify_larger_family()
    verify_master()
    print("Residue certificates, signed pairings, CRT example and both slices of the new 12-parameter map verified.")
