"""Independent bounded audit. Only the final printed polynomial is imported."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from functools import cache
from itertools import product
from math import gcd, isqrt, prod

from four_cubes_direct import four_cubes


@cache
def norm_pairs(d):
    # (2r+s)^2 + 3s^2 = 4d. Simultaneous negation lets us take s positive.
    out = []
    for s in range(1, isqrt(4*d//3) + 1):
        a = 4*d - 3*s*s
        b = isqrt(a)
        if b*b == a and (b-s) % 2 == 0:
            for root in {b, -b}:
                out.append(((root-s)//2, s))
    return out


def inverse(ordered, scale):
    x, y, z, w = ordered
    A, B = x+z, -y-w
    h0, p, q = A*A+A*B+B*B, (A+B)*x-B*y, B*x+A*y
    common = gcd(h0, p, q)
    h, a, c = h0//common, p//common, q//common
    b = a-h
    assert h > 0 and h % 3 and gcd(a,b,c) == 1 and B != 0
    P = a*a+a*b+b*b
    Q = P-3*c*(a+b-c)
    cubic = (a*Q+c*P, c*Q+(c-a)*P, -b*Q-c*P, -c*Q+(b-c)*P)
    moduli = (gcd(P,c), gcd(P,a+b-c), gcd(h,a*a-a*c+c*c))
    D = prod(moduli)
    assert gcd(*cubic) == D
    sign = 1 if B > 0 else -1
    assert cubic == tuple(sign*D*i for i in ordered)
    pairs, t, step = [], 0, 1
    for d, second in zip(moduli,(b,b,-c)):
        if d == 1:
            pairs.append((1,0))
            continue
        r,s = next((r,s) for r,s in norm_pairs(d) if gcd(s,d)==1 and (a*s-second*r)%d==0)
        pairs.append((r,s))
        residue = second * pow((D//d)*s, -1, d) % d
        t += step * ((residue-t)*pow(step,-1,d) % d)
        step *= d
    (r,s),(j,l),(m,n) = pairs
    directions = ((r,s,0),(j,l,j+l),(m,m,-n))
    delta = [v-t*sum((D//d)*u for d,u in zip(moduli,col))
             for v,col in zip((a,b,c),zip(*directions))]
    assert step == D and all(v % D == 0 for v in delta)
    return (*(v//D for v in delta), r,s,j,l,m,n,t,scale*sign)


def audit(bound):
    sums = defaultdict(list)
    for x,y in product(range(-bound,bound+1), repeat=2):
        sums[x**3+y**3].append((x,y))
    counts, charts = Counter(), Counter()
    for value, pairs in sums.items():
        for (x,y),(z,w) in product(pairs,sums.get(-value,())):
            target = (x,y,z,w)
            counts["ordered"] += 1
            scale = gcd(*target)
            if not scale:
                assert four_cubes(0,0,0,0,0,0,0,0,0,0,0) == target
                continue
            a,b,c,d = (i//scale for i in target)
            rotations = ((a,b,c,d),(a,c,d,b),(a,d,b,c))
            eligible = [j for j,(v1,v2,v3,_) in enumerate(rotations)
                        if (v1+v2)%3==0 and (v1+v3)%3!=0]
            assert len(eligible)==1
            j, = eligible
            result = four_cubes(*inverse(rotations[j],scale))
            x0,y0,z0,w0 = result
            assert (result,(x0,w0,y0,z0),(x0,z0,w0,y0))[j] == target
            if scale==1:
                counts["primitive"] += 1
                counts["paired primitive" if sum(target)==0 else "other primitive"] += 1
                counts["primitive with zero"] += int(0 in target)
                charts[j] += 1
    return dict(counts), dict(sorted(charts.items()))


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--bound",type=int,default=64)
    args = p.parse_args()
    if not __debug__ or args.bound < 0:
        p.error("use a nonnegative bound with assertions enabled")
    print(audit(args.bound))
