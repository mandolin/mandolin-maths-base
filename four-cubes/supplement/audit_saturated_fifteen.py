"""Independent coefficient and specialization certificates for the saturated map."""
from itertools import combinations, product
from random import Random

from sympy import GF, ZZ, discriminant, resultant, symbols
from sympy.polys.rings import ring

from butcher_master import butcher_data, butcher_master
from four_cubes import cubic, rotate
from saturated_fifteen import divided_norm, norm, pair_data, saturated_fifteen
from verify_paired_extension import paired_deformation
from verify_specializations import deform, swap


def check_factors():
    _,a,b,c,d,i,j,k,p,q = ring("a,b,c,d,i,j,k,p,q",ZZ)
    delta, y, _ = butcher_data(a,b,c,d)
    assert norm((y[0],y[2])) == delta*(a*a+3*b*b)
    assert norm((y[1],y[2])) == delta*(c*c+3*d*d)
    f = cubic((i,j,k))
    assert f[0]+f[1] == 3*k*norm((j,k))
    assert -f[2]-f[3] == 3*k*norm((i,k))
    for coeff in (0,1):
        base=(i,j)
        v2=(a if coeff==0 else b,a+b)
        v3=(c,-d)
        v4=(y[coeff],y[2])
        d2,d3=norm(v2),norm(v3)
        jprod=d2*d3*delta
        vec=tuple(jprod*base[h]+d3*delta*v2[h]+d2*delta*v3[h]+d2*d3*v4[h] for h in (0,1))
        m=divided_norm(base,(v2,v3,v4),(d2,d3,delta),(1,1,(a*a+3*b*b,c*c+3*d*d)[coeff]))
        assert jprod*m==norm(vec)
    a1,b1,c1,d1=swap(deform(swap((a,b,c,d)),p,q))
    u,v=a+b,-c-d
    z,w=(b-a)*u+(d-c)*v,-(a+c)*(b+d)
    assert a1+b1==u*p*p+z*p*q+w*v*q*q
    assert -c1-d1==v*p*p+z*p*q+w*u*q*q
    aa,bb,cc,dd=cubic((1,1-i,1))
    assert (bb-aa)*(i*i-i+1)+(dd-cc)==i*i*(-i*i+2*i-3)
    assert -(aa+cc)*(bb+dd)==i**4*(i*i-3*i+3)
    # An abstract full divisor 3*k: the old and new rows agree coefficient by coefficient.
    c,d=3*k*i-a,b+3*k*j
    xx,yy=p,k*q
    scaled=(a*xx**2+j*(d+b)*xx*yy-c*i*j*yy**2,
            b*xx**2+i*(a-c)*xx*yy+d*i*j*yy**2,
            c*xx**2-j*(d+b)*xx*yy-a*i*j*yy**2,
            -d*xx**2-i*(a-c)*xx*yy-b*i*j*yy**2)
    assert scaled==paired_deformation(a,b,k*i,k*j,p,q)
    t=symbols("t")
    assert resultant(7*t*t+13*t+7,t*t+3*t+3,t)==52
    assert (-36)**2-52*(3+7)**2==-3904


def check_slices():
    rng=Random(1205)
    for l,selector in product((-1,0,1,2,3),(0,1,-1)):
        z=tuple(rng.randrange(-2,3) for _ in range(11))
        g,u,v=pair_data(z,l,selector)
        a,b,c,e=rotate(butcher_master(z,l,selector),2)
        assert g*u==a+c and g*v==-b-e and g%3==0
        for x,y in ((1,0),(0,1),(1,1)):
            old=paired_deformation(a,b,(a+c)//3,(-b-e)//3,x,y)
            assert rotate(saturated_fifteen(z,l,selector,x,(g//3)*y),2)==old
            assert sum(h**3 for h in saturated_fifteen(z,l,selector,x,y))==0
    z=(3,1,2,1,0,1,0,1,0,0,-1)
    assert pair_data(z,1,0)==(-6,3,7)
    forms=((-29,84,-231),(15,120,-567),(11,-84,609),(27,-120,-315))
    # Evaluation at these three inputs determines all three quadratic coefficients.
    for x,y in ((1,0),(0,1),(1,1)):
        assert rotate(saturated_fifteen(z,1,0,x,-y),2)==tuple(a*x*x+b*x*y+c*y*y for a,b,c in forms)
    z=(1,2,0,1,0,1,0,1,0,0,1)
    assert pair_data(z,1,0)==(0,4,1)
    assert rotate(saturated_fifteen(z,1,0,1,1),2)==(63,126,-63,-126)
    z=(1,0,1,0,0,1,0,1,0,0,1)
    assert pair_data(z,0,0)==(3,1,1)
    assert pair_data(z,2,1)==(3,3,1)
    assert pair_data(z,1,1)==(0,1,1)
    for z in ((1,1,1,0,0,1,0,1,0,0,1),(1,1,1,1,0,0,0,1,0,0,1),
              (1,1,1,1,0,1,0,0,0,0,1),(1,1,1,1,0,1,0,1,0,0,0)):
        g,u,v=pair_data(z,1,0)
        a,b,c,e=rotate(butcher_master(z,1,0),2)
        assert (g*u,g*v)==(a+c,-b-e)
        assert sum(h**3 for h in saturated_fifteen(z,1,0,2,1))==0


def check_slice_gcd():
    # Along this line the inner seed has degree <=4; the last deformation gives <=12.
    ring_mod,t=ring("t",GF(1009))
    def interpolate(values):
        poly, basis = ring_mod.zero, ring_mod.one
        for x,value in enumerate(values):
            coefficient=(value-int(poly(x)))*pow(int(basis(x)),-1,1009)%1009
            poly += coefficient*basis
            basis *= t-x
        return poly
    values=[]
    for x in range(13):
        z=(1,2,3,1,-1,1,2,2,1,x,2*x+3)
        a,b,c,e=rotate(butcher_master(z,-1,1),2)
        g,_,_=pair_data(z,-1,1)
        values.append((a+c,-b-e,g))
    first,second,divisor=map(interpolate,zip(*values))
    assert (first.degree(),second.degree(),divisor.degree())==(12,12,2)
    assert first.gcd(second)==divisor.monic()


def check_counterexamples():
    _,x,y=ring("x,y",ZZ)
    w=deform((1,8,6,-9),x,y)
    u,v=3*x*x-6*x*y+7*y*y,x*x-6*x*y+21*y*y
    assert w[0]+w[1]==3*u and -w[2]-w[3]==3*v and u.gcd(v)==1
    assert [r.content() for r in (a+b for a,b in combinations(w,2))]==[3,7,2,2,1,3]
    n,x=symbols("n x")
    base=cubic((n,0,1))
    w=deform(base,x,1)
    u,v=w[0]+w[1],-w[2]-w[3]
    assert (base[0]+base[1]).expand()==3
    assert ((w[0]+w[2])*n**2+(w[1]+w[3])*(n*n-3*n+3)).expand()==0
    for form in (u,v):
        assert (discriminant(form,x)+27*n**4*(n-1)**4).expand()==0
    determinant=81*n**10*(n-1)**4*(n*n-3*n+3)*(n**4-3*n**3+6*n*n-6*n+3)
    assert (resultant(u,v,x)-determinant).expand()==0
    m=n-1
    assert (m**4+m**3+3*m*m+m+1-(n**4-3*n**3+6*n*n-6*n+3)).expand()==0


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable coefficient checks.")
    check_factors()
    check_slices()
    check_slice_gcd()
    check_counterexamples()
    print("Verified polynomial factors, boundary values, both slices and primitive conic witnesses.")
