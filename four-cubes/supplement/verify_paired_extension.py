"""Check the strict 13-to-15 extension, its composition law, and symbolic normalization."""
from functools import reduce

from sympy import ZZ
from sympy.polys.rings import ring

from butcher_master import butcher_master
from four_cubes import cubic, rotate
from verify_specializations import deform


def paired_deformation(a,b,u,v,x,y):
    """Seed (a,b,c,-d) in coordinates a+c=3u, d-b=3v. No division."""
    c, d = 3*u-a, b+3*v
    xy, yy = x*y, u*v*y*y
    e, j = v*(d+b), u*(a-c)
    return (a*x*x+e*xy-c*yy, b*x*x+j*xy+d*yy,
            c*x*x-e*xy-a*yy, -d*x*x-j*xy-b*yy)


def verify_extension():
    _,a,b,u,v,x,y,r,s = ring("a,b,u,v,x,y,r,s", ZZ)
    seed = (a,b,3*u-a,-b-3*v)
    out = paired_deformation(a,b,u,v,x,y)
    assert paired_deformation(a,b,u,v,1,0) == seed
    assert paired_deformation(a,b,u,v,x,3*y) == deform(seed,x,y)
    seed_cubic = sum(z**3 for z in seed)
    assert sum(z**3 for z in out).rem(seed_cubic) == 0
    m = x*x-u*v*y*y
    assert out[0]+out[2] == 3*u*m and -out[1]-out[3] == 3*v*m
    assert paired_deformation(out[0],out[1],u*m,v*m,r,s) == paired_deformation(
        a,b,u,v,x*r+u*v*m*y*s,y*r+x*m*s)

    args = (-945,-586,819,3,1,-3,-2,6,-1,3547,-1)
    assert rotate(butcher_master(args,1,0),2) == (1,6,8,-9)
    assert paired_deformation(1,6,3,1,x,y) == (
        x*x+15*x*y-24*y*y, 6*x*x-21*x*y+27*y*y,
        8*x*x-15*x*y-3*y*y, -9*x*x+21*x*y-18*y*y)


def symbolic_family(i,j,k,h):
    """Generate a polynomial family; gcd and exact division act before evaluation."""
    rows = cubic((i,j,k))
    divisor = reduce(lambda a,b: a.gcd(b),rows)
    if not divisor:
        return rows
    return tuple(h*entry.exquo(divisor) for entry in rows)


def verify_normalization():
    _, x,y,z,w = ring("x,y,z,w", ZZ)
    u, v = x+z, -y-w
    h = u*u+u*v+v*v
    a, c = (u+v)*x-v*y, v*x+u*y
    b = a-h
    scale = h*(a*a+a*b+b*b)
    surface = x**3+y**3+z**3+w**3
    for row, target in zip(cubic((a,b,c)), (x,y,z,w)):
        assert (v*row-scale*target).rem(surface) == 0

    q = paired_deformation(1,6,3,1,x,y)
    u,v = q[0]+q[2], -q[1]-q[3]
    h = u*u+u*v+v*v
    a,c = (u+v)*q[0]-v*q[1], v*q[0]+u*q[1]
    actual = symbolic_family(a,a-h,c,x+y)
    target = tuple((x+y)*v for v in q)
    assert actual == target or actual == tuple(-v for v in target)


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable coefficient checks.")
    verify_extension()
    verify_normalization()
    print("Verified the paired extension, its exact composition, and the symbolic gcd construction.")
