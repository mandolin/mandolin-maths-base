"""The paired fifteen-parameter map with its full polynomial common divisor removed."""
from math import prod

from butcher_master import butcher_data, butcher_master, joined_seed
from four_cubes import directions, rotate
from verify_specializations import Increment, theta


def norm(pair):
    a, b = pair
    return a*a - a*b + b*b


def polar(first, second):
    a, b = first
    c, d = second
    return (2*a-b)*c + (2*b-a)*d


def divided_norm(center, vectors, divisors, norm_quotients):
    """N(J*center + sum((J/d_i)*vector_i))/J, expanded without divisions."""
    value = prod(divisors)*norm(center)
    for i, vector in enumerate(vectors):
        other = prod(d for j,d in enumerate(divisors) if i != j)
        value += other*(polar(center,vector) + norm_quotients[i])
        for j in range(i):
            rest = prod(d for k,d in enumerate(divisors) if k not in (i,j))
            value += rest*polar(vectors[j],vector)
    return value


def inner_data(shifted, s):
    anchor = (0,0,0,1,0,1,0,1,0,0,1)
    old = [(1-s)*v+s*w for v,w in zip(shifted,anchor)]
    u,v,n,r1,s1,r2,s2,r3,s3,t,kappa = old
    pairs = ((r1,s1),(r2,s2),(r3,s3))
    d1,d2,d3 = (r*r+r*b+b*b for r,b in pairs)
    dirs = directions(pairs)
    a,b,c,d = 1-s+s*shifted[0], s*shifted[1], s*shifted[2], s*shifted[3]
    delta, direction, _ = butcher_data(a,b,c,d)
    third = delta*(d2*d3*n+t*(d3*(r2+s2)-d2*s3))+s*d2*d3*direction[2]
    norm_values = []
    for i,center,norm_y in ((0,u,a*a+3*b*b),(1,v,c*c+3*d*d)):
        base = (d1*center+t*dirs[0][i], d1*n)
        vectors = [(t*d1*line[i], t*d1*line[2]) for line in dirs[1:]]
        vectors.append((s*d1*direction[i],s*d1*direction[2]))
        quotients = ((t*d1)**2,(t*d1)**2,(s*d1)**2*norm_y)
        norm_values.append(divided_norm(base,vectors,(d2,d3,delta),quotients))
    return 3*kappa*third, kappa, norm_values[0], norm_values[1]


def pair_data(z, l, selector):
    """Return signed polynomial gcd G and the two evaluated polynomial quotients."""
    weight = l**4
    shifted = [Increment(b,(2-l)*(zi-origin),weight)
               for b,zi,origin in zip(theta(l),z,theta(1))]
    s = Increment(0,(2-l)*selector,weight)
    divisor,kappa,m1,m2 = inner_data(shifted,s)
    shifted[-1] = Increment(1,0,weight)
    a,b,c,d = joined_seed(shifted,s)
    mixed = (b-a)*m2 + (d-c)*m1
    product = -(a+c)*(b+d)
    # Divide just the fixed base terms, identically in L, before evaluation.
    mixed_reduced = -l*l+2*l-3 + l*l*mixed.delta
    product_reduced = l*l-3*l+3 + product.delta
    kappa = kappa.value()
    m1, m2 = m1.value(), m2.value()
    p,q = 1+(l-1)*(z[0]-1), (l-1)*z[1]
    cross = mixed_reduced*p*kappa*q
    tail = product_reduced*(kappa*q)**2
    return divisor.value(), m2*p*p+cross+m1*tail, m1*p*p+cross+m2*tail


def saturated_fifteen(z, l, selector, x, y):
    """Four polynomial rows in the original K order, also defined when G=0."""
    a,b,c,minus_d = rotate(butcher_master(z,l,selector),2)
    d = -minus_d
    _,u,v = pair_data(z,l,selector)
    mixed_a, mixed_b, w = v*(d+b)*x*y, u*(a-c)*x*y, u*v*y*y
    rotated = (a*x*x+mixed_a-c*w, b*x*x+mixed_b+d*w,
               c*x*x-mixed_a-a*w, -d*x*x-mixed_b-b*w)
    return rotate(rotated,1)
