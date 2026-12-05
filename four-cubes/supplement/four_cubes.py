"""Four cubes summing to zero: direct integer polynomials and their inverse.

Run python four_cubes.py --bound 128 to repeat the integer preimage check.
Add --symbolic (requires SymPy) to compare all coefficients of the literal formulas.
The forward function is four_cubes(u, v, n, r1, s1, r2, s2, r3, s3, t, k).
"""

from argparse import ArgumentParser
from dataclasses import dataclass
from itertools import product
from math import gcd, prod

from four_cubes_direct import four_cubes as literal_four_cubes


@dataclass(frozen=True, slots=True)
class E:
    """a + b*w, with w*w = -1-w. All arithmetic is exact."""
    a: int
    b: int = 0

    def __add__(self, other):
        if isinstance(other, int):
            return E(self.a + other, self.b)
        return E(self.a + other.a, self.b + other.b)

    __radd__ = __add__

    def __neg__(self):
        return E(-self.a, -self.b)

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return -self + other

    def __mul__(self, other):
        if isinstance(other, int):
            return E(self.a * other, self.b * other)
        a, b, c, d = self.a, self.b, other.a, other.b
        return E(a*c - b*d, a*d + b*c - b*d)

    __rmul__ = __mul__

    def bar(self):
        return E(self.a - self.b, -self.b)

    def norm(self):
        return self.a*self.a - self.a*self.b + self.b*self.b

    def linear_value(self):
        return self.a - 2*self.b


W = E(0, 1)
WB = W.bar()
PIVOTS = ((1, 0, 0), (1, 0, 1), (1, 1, 0))
# Each row stores i, j, the remaining index, tau and the three line coefficients.
ROWS = (
    (0, 1, 2, W,  (1, -W, 0)),
    (0, 1, 2, WB, (1, -W, W-1)),
    (0, 2, 1, W,  (1, -W, W-WB)),
    (0, 2, 1, WB, (1, -W, WB-1)),
    (1, 2, 0, W,  (0, 1, W)),
    (1, 2, 0, WB, (1, 0, WB)),
)


def dot(line, point):
    return sum((coef * value for coef, value in zip(line, point)), E(0))


def directions(pairs):
    (r, s), (u, v), (a, b) = pairs
    return (r, s, 0), (u, v, u+v), (a, a, -b)


def triple_products(factors):
    h1, h2, h3, h4, h5, h6 = factors
    return (h1.bar()*h3*h6, -h2.bar()*h4*h6.bar(),
            -h1*h4.bar()*h5.bar(), h2*h3.bar()*h5)


def four_cubes(u, v, n, r1, s1, r2, s2, r3, s3, t, k):
    """One chart. Its two cyclic rotations on the last three slots complete it."""
    center = (u, v, n)
    pairs = ((r1, s1), (r2, s2), (r3, s3))
    lines = directions(pairs)
    roots = [r - s*W for r, s in pairs]
    norms = [e.norm() for e in roots]
    factors = []
    for i, j, l, tau, form in ROWS:
        left = roots[i].bar()
        right = pairs[j][0] - tau.bar()*pairs[j][1]
        at_center = norms[l]*dot(form, center) + t*dot(form, lines[l])
        at_pivots = right*dot(form, PIVOTS[i]) + left*dot(form, PIVOTS[j])
        factors.append(left*right*at_center + t*norms[l]*at_pivots)
    return tuple(k*value.linear_value() for value in triple_products(factors))


def cubic(point):
    a, b, c = point
    p = a*a + a*b + b*b
    q = p - 3*c*(a+b-c)
    return a*q+c*p, c*q+(c-a)*p, -b*q-c*p, -c*q+(b-c)*p


def rotate(point, steps):
    first, *rest = point
    steps %= 3
    return (first, *rest[steps:], *rest[:steps])


def norm_direction(d, m, n):
    if d == 1:
        return (1, 0)
    root = m*pow(n, -1, d) % d
    a, b = E(d), E(root, -1)
    while b.norm():
        numerator = a*b.bar()
        den = b.norm()
        quotient = E((2*numerator.a+den)//(2*den), (2*numerator.b+den)//(2*den))
        a, b = b, a - quotient*b
    assert a.norm() == d and gcd(d, a.b) == 1
    return a.a, -a.b


def preimage(point):
    """Return eleven integers and the number of left rotations after evaluation."""
    if len(point) != 4 or sum(x**3 for x in point):
        raise ValueError("expected four integers with vanishing sum of cubes")
    scale = gcd(*point)
    if not scale:
        return (0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0), 0
    primitive = tuple(x//scale for x in point)
    orders = (rotate(primitive, i) for i in range(3))
    turns, ordered = next((i, p) for i, p in enumerate(orders)
                          if (p[0]+p[1]) % 3 == 0 and (p[0]+p[2]) % 3 != 0)
    x, y, z, w = ordered
    u, v = x+z, -y-w
    h0 = u*u + u*v + v*v
    a0, c0 = (u+v)*x - v*y, v*x + u*y
    g = gcd(h0, a0, c0)
    a, b, c = a0//g, (a0-h0)//g, c0//g
    p = a*a + a*b + b*b
    moduli = (gcd(c, p), gcd(a+b-c, p), gcd(a-b, a*a-a*c+c*c))
    d = prod(moduli)
    pairs = [norm_direction(mod, a, second)
             for mod, second in zip(moduli, (b, b, -c))]
    # CRT terms (D/d_i) times inverses form the three residue projectors.
    t = 0
    for mod, (_, s), second in zip(moduli, pairs, (b, b, -c)):
        if mod > 1:
            cofactor = d//mod
            residue = second*pow(s*cofactor, -1, mod) % mod
            t += residue*cofactor*pow(cofactor, -1, mod)
    t %= d
    if 2*t > d:
        t -= d
    translation = [a, b, c]
    for mod, line in zip(moduli, directions(pairs)):
        translation = [v0-t*(d//mod)*b0 for v0, b0 in zip(translation, line)]
    assert all(v0 % d == 0 for v0 in translation)
    k = scale if v > 0 else -scale
    params = (*(v0//d for v0 in translation), *(v0 for pair in pairs for v0 in pair), t, k)
    return params, (-turns) % 3


def check_identities():
    # Degree <= 3 in each variable: a four-point grid proves the four identities.
    for point in product(range(4), repeat=3):
        f = cubic(point)
        planes = triple_products([dot(row[-1], point) for row in ROWS])
        assert tuple((W-1)*v for v in planes) == tuple(sum(f)+(W-1)*x for x in f)
    # Independent check of the ninth-degree sum of cubes, again by interpolation.
    assert all(sum(x**3 for x in cubic(p)) == 0 for p in product(range(10), repeat=3))
    for i, j, _, tau, form in ROWS:
        for r, s in ((1, 0), (0, 1)):
            lines = directions(((r, s),)*3)
            assert dot(form, lines[i]) == (r-W*s)*dot(form, PIVOTS[i])
            assert dot(form, lines[j]) == (r-tau*s)*dot(form, PIVOTS[j])
    # Norm-zero inputs and arbitrary (also non-primitive) norm directions.
    choices = ((0, 0), (1, 0), (2, -1), (2, 2))
    for pairs in product(choices, repeat=3):
        center = (2, -3, 5)
        norms = [E(r, -s).norm() for r, s in pairs]
        d = prod(norms)
        weights = (norms[1]*norms[2], norms[0]*norms[2], norms[0]*norms[1])
        lines = directions(pairs)
        for t, k in product((-2, 0, 3), (-1, 0, 2)):
            args = (*center, *(x for pair in pairs for x in pair), t, k)
            result = four_cubes(*args)
            assert literal_four_cubes(*args) == result
            point = tuple(d*z + t*sum(w*b[h] for w, b in zip(weights, lines))
                          for h, z in enumerate(center))
            assert tuple(d*x for x in result) == tuple(k*x for x in cubic(point))
            assert sum(x**3 for x in result) == 0


def check_literal_coefficients():
    """Derive the four quotients by coefficient comparison, then check the literal formulas."""
    from sympy import ZZ
    from sympy.polys.rings import ring

    names = "u,v,n,r1,s1,r2,s2,r3,s3,t,k"
    _, u, v, n, r1, s1, r2, s2, r3, s3, t, k = ring(names, ZZ)
    pairs = ((r1, s1), (r2, s2), (r3, s3))
    d1, d2, d3 = (r*r + r*s + s*s for r, s in pairs)
    d = d1*d2*d3
    weights = (d2*d3, d1*d3, d1*d2)
    vector = tuple(d*center + t*sum(w*b for w, b in zip(weights, column))
                   for center, column in zip((u, v, n), zip(*directions(pairs))))

    def divide_norm(polynomial, r, s):
        # Each entry of the substituted cubic has degree at most six in r.
        assert polynomial.degree(r) <= 6
        coefficients = [polynomial.coeff_wrt(r, j) for j in range(7)]
        quotient = [polynomial.ring.zero] * 7
        for j in range(6, 1, -1):
            quotient[j-2] = coefficients[j] - s*quotient[j-1] - s**2*quotient[j]
        assert coefficients[0] == s**2*quotient[0]
        assert coefficients[1] == s*quotient[0] + s**2*quotient[1]
        return sum(value*r**j for j, value in enumerate(quotient[:5]))

    derived_coordinates = []
    for numerator in cubic(vector):
        derived = k*numerator
        for r, s in pairs:
            derived = divide_norm(derived, r, s)
        derived_coordinates.append(derived)

    literal = literal_four_cubes(u, v, n, r1, s1, r2, s2, r3, s3, t, k)
    assert tuple(derived_coordinates) == literal
    print("All four coefficient comparisons passed. Monomial counts:",
          ", ".join(str(len(f)) for f in literal))


def check_box(bound):
    cube_root = {i**3: i for i in range(-bound, bound+1)}
    count = primitive = 0
    for (cx, x), (cy, y), (cz, z) in product(cube_root.items(), repeat=3):
        w = cube_root.get(-cx-cy-cz)
        if w is None:
            continue
        target = x, y, z, w
        params, turns = preimage(target)
        result = literal_four_cubes(*params)
        assert result == four_cubes(*params)
        assert rotate(result, turns) == target
        count += 1
        primitive += gcd(*target) == 1
    return count, primitive


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--bound", type=int, default=32)
    parser.add_argument("--symbolic", action="store_true", help="compare coefficients with SymPy")
    args = parser.parse_args()
    if args.bound < 0 or not __debug__:
        parser.error("use a nonnegative bound with assertions enabled")
    check_identities()
    if args.symbolic:
        check_literal_coefficients()
    total, primitive = check_box(args.bound)
    print(f"Exact identities verified. Bound {args.bound}: {total} ordered solutions, "
          f"including {primitive} primitive; every inverse verified.")
