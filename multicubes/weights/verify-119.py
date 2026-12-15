"""Wang Mite, multicubes v1.19, sections 12 and 27-28. Python 3.10+, no third-party modules.
Run with no arguments for tests, or with certificate paths to verify.
The forward calculation uses a monic polynomial in one new variable.
The inverse below also includes a (very slow) exhaustive fallback.
Never execute Python received in place of a data certificate.
"""
from itertools import combinations, product, count
from math import gcd, prod
import json,random,sys
from pathlib import Path
if not __debug__: raise SystemExit('Run without -O')
def require(x):
    if not x: raise ValueError("Invalid inputs or certificate")
class Poly:
    def __init__(self,x):
        a=list(x) if isinstance(x,(list,tuple)) else [x]
        while len(a)>1 and not a[-1]: a.pop()
        self.a=a
    def __add__(self,q):
        b=aspoly(q).a; a=self.a; n=max(len(a),len(b))
        return Poly([x+y for x,y in zip(a+[0]*(n-len(a)),b+[0]*(n-len(b)))])
    __radd__=__add__
    def __neg__(self): return Poly([-x for x in self.a])
    def __sub__(self,q):return self+-q
    def __rsub__(self,q):return -self+q
    def __mul__(self,q):
        a=self.a;b=aspoly(q).a;c=[0]*(len(a)+len(b)-1)
        for i,x in enumerate(a):
            if x:
                for j,y in enumerate(b):
                    if y:c[i+j]+=x*y
        return Poly(c)
    __rmul__=__mul__
    def __pow__(self,e):
        r=Poly(1); a=self
        while e:
            if e&1:r=r*a
            e>>=1
            if e:a=a*a
        return r
    def quotient0(self,f):
        a=self.a[:];b=f.a;n=len(b)-1
        assert b[-1]==1
        q=0
        for j in range(len(a)-1,n-1,-1):
            q=a[j]
            if q:
                for i,y in enumerate(b):a[j-n+i]-=q*y
        assert not any(a)
        return q
def aspoly(a):return a if isinstance(a,Poly) else Poly(a)
def B(x,y):return sum(a*a*b for a,b in zip(x,y))
def C(x):return B(x,x)
def comb(f,x,g,y):return [f*a+g*b for a,b in zip(x,y)]
def V(v,n):return [a for b in v for a in [b,-b]]+[0]*(n-8)
def T(a,x):return comb(B(a,x),x,-B(x,a),a)
def G(x,v):
    u=V(v,len(x));return comb(3*B(x,u),x,-C(x),u)
def psi(t):
    v=t[:4];s=[0]*4
    for (i,j),a in zip(combinations(range(4),2),t[4:10]):
        s[i]+=a*v[j]**2;s[j]-=a*v[i]**2
    return G([a for x,h in zip(t[10:14],s) for a in [x,h-x]]+t[14:],v)
def identity(A):
    a=A[1]**2-A[3]**2;b=A[2]**2-A[0]**2
    return [1,1,0,0,a+b,0,0,0,0,0,a,-a,0,0]+[0]*(len(A)-8)
def upper(n):
    k=5*(n//2)+19; L=0
    for j in range(k):L=(1+n*(n-1))*(1000*n**4+20*(6*(L+4)+6)+20)
    return 2048*((L<<(k+2))+1)<<(k+3)
def size(n,k):return k*(n+9)+k*(k-1)//2+2*n+4
def forward(n,k,t,raw=False):
    assert n>=8 and 0<=k<=5*(n//2)+19 and len(t)==size(n,k)
    t=iter(t); get=lambda h:[next(t) for i in range(h)]
    d=get(k)
    if not raw:d=[Poly([a,1]) for a in d]
    A=[];W=[]; E=1
    for j in range(k):
        b=[a*E for a in get(n+6)]
        for i,z in enumerate(get(j)):
            h=z*prod(d[:i]+d[i+1:j])
            b=[x+y*h**(1 if l<10 else 3) for l,(x,y) in enumerate(zip(b,identity(A[i])))]
        A.append(psi(b));W.append(b[:4]);E*=d[j]
    v=[E*x for x in get(4)];R=[E*x for x in get(n)]
    l=get(n)
    for i in range(k):
        e=prod(d[:i]+d[i+1:])
        v=comb(1,v,e*next(t),W[i]);R=comb(1,R,e*next(t),A[i])
    V0=V(v,n);X=comb(B(V0,l),R,-B(V0,R),l)
    Z=G(X,v)
    for a in A[::-1]:Z=T(a,Z)
    if raw or not k:return Z
    f=prod(w**(3<<i) for i,w in enumerate(d))
    return [aspoly(x).quotient0(f) for x in Z]
def centered(x,M):return (x+M//2)%M-M//2
def replay(o):
    if o['format']=='weights-119':
        n=o['n'];m=3 if n<8 else 4
        require(type(n)==int and n>=6)
        u=list(map(int,o['inputs']))
        require(len(u)==n+m*(m-1)//2+1)
        w=u[:m];s=[0]*m;a=m
        for i,j in combinations(range(m),2):
            s[i]+=u[a]*w[j]**2;s[j]-=u[a]*w[i]**2;a+=1
        x=[l for j,h in enumerate(s) for l in [u[a+j],h-u[a+j]]]+u[a+m:-1]
        W=[l for z in w for l in [z,-z]]+[0]*(n-2*m)
        out=comb(3*B(x,W)*u[-1],x,-C(x)*u[-1],W)
        require(C(out)==0 and out==list(map(int,o['vector'])))
        return out
    if o['format']=='multicubes-1.19':
        M,m=int(o['originalM']),int(o['M']);k,n=o['k'],o['n']
        require(type(k)==type(n)==int and n>=8 and 1<=k<=5*(n//2)+19 and M>m>0)
        a=M;e=(1<<k)-1
        while e and a%3==0:a//=3;e-=1
        require(a==m)
        b=list(map(int,o['b']));u=list(map(int,o['u']))
        require(len(b)==len(u)==size(n,k) and all(centered(x,m)==x for x in b))
        t=comb(1,b,m,u);r=[centered(x,M) for x in t]
        return replay(dict(o,format='multicubes-1.5',M=M,b=r,u=[(x-y)//M for x,y in zip(t,r)]))

    require(o['format']=='multicubes-1.5');n=o['n'];k=o['k'];order=o['order']
    require(type(n)==int and type(k)==int and n>=8 and 0<=k<=5*(n//2)+19)
    require(list(sorted(order))==list(range(n)))
    M=int(o['M']);b=list(map(int,o['b']));u=list(map(int,o['u']));g=int(o['g'])
    require(M>0 and M.bit_length()<=upper(n) and len(b)==len(u)==size(n,k))
    require(all(centered(x,M)==x for x in b))
    a=forward(n,k,b);require(all(x%M==0 for x in a))
    f=forward(n,k,comb(1,b,M,u))
    require(all((x-y)%M==0 for x,y in zip(f,a)))
    out=[0]*n
    for i,j in enumerate(order):out[j]=g*(f[i]//M)
    require(not C(out) and out==list(map(int,o['vector'])))
    return out
def cert(P,k,t,order,M,g):
    b=[centered(x,M) for x in t];u=[(x-y)//M for x,y in zip(t,b)]
    obj=dict(format='multicubes-1.5',n=len(P),k=k,order=order,M=str(M),g=str(g),
        b=list(map(str,b)),u=list(map(str,u)),vector=list(map(str,P)))
    replay(obj)
    return obj
def bezout(a):
    d=0;l=[]
    for x in a:
        i,j,k,h=1,0,0,1
        while x:
            q=d//x;d,x=x,d-q*x;i,k=k,i-q*k;j,h=h,j-q*h
        l=[b*i for b in l]+[j]
    if d<0:l=[-b for b in l];d=-d
    return d,l
def inverse(P,tlist,v,order=None):
    n=len(P);k=len(tlist);g=gcd(*P) or 1
    order=list(range(n)) if order is None else order
    Y=[P[i]//g for i in order]
    if C(Y) or gcd(*v)!=1:return
    A=[];D=[]
    for t in tlist:
        a=psi(t);delta=B(a,Y)
        if not delta:return
        A.append(a);D.append(delta);Y=T(a,Y)
    V0=V(v,n);c=B(Y,V0)
    if B(V0,Y) or not c:return
    d=[]; coeff=[]
    for i,a in enumerate(A):
        w=tlist[i][:4];I=identity(a)
        f=abs(D[i]);dw,sw=bezout(w);da,sa=bezout(a)
        for t in tlist[i+1:]:f=gcd(f,*comb(1,t,-1,I))
        for u,y in [(w,v),(a,Y)]:
            f=gcd(f,*(u[j]*y[l]-u[l]*y[j] for j,l in combinations(range(len(u)),2)))
        m=dw*da*prod(D[:i]+D[i+1:])
        while (r:=gcd(m,f))>1:f//=r
        d.append(f if D[i]>0 else -f)
        coeff.append((sum(x*y for x,y in zip(sw,v))*pow(dw,-1,f)%f,
                      sum(x*y for x,y in zip(sa,Y))*pow(da,-1,f)%f))
    s=d[:];E=1
    def quotient(x,E):
        assert all(u%E==0 for u in x)
        return [u//E for u in x]
    for j,t in enumerate(tlist):
        r=t[:];zs=[]
        for i in range(j):
            e=E//d[i];z=pow(e,-1,abs(d[i]));zs.append(z)
            r=[x-y*(e*z)**(1 if l<10 else 3) for l,(x,y) in enumerate(zip(r,identity(A[i])))]
        s+=quotient(r,E)+zs;E*=d[j]
    R=Y[:];v0=v[:];pairs=[]
    for i,(p,q) in enumerate(coeff):
        e=E//d[i];f=abs(d[i]);zi=pow(e,-1,f)
        x=p*zi%f;y=q*zi%f;pairs.extend([x,y])
        R=comb(1,R,-e*y,A[i]);v0=comb(1,v0,-e*x,tlist[i][:4])
    s+=quotient(v0,E)+quotient(R,E)+bezout([x*x for x in V0])[1]+pairs
    M=(3*c)**(1<<k)*prod((z//u)**(3<<i) for i,(z,u) in enumerate(zip(D,d)))
    if abs(M).bit_length()>upper(n):return
    return cert(P,k,s,order,abs(M),g if M>0 else -g)
def search(P):
    """Proof-complete fallback. Unbounded simultaneous height. Intended for clarity, not speed."""
    n=len(P);require(n>=8 and not C(P))
    active=[i for i,x in enumerate(P) if x]
    if len(active)<=2:
        # Put the two nonzero entries in distinct pairs.
        order=list(range(n))
        if active:
            a,b=active;rest=[x for x in order if x not in active];order=[a,rest[0],b]+rest[1:]
        if not active:return cert(P,0,[0]*size(n,0),order,1,1)
        return inverse(P,[],[1,1,0,0],order)
    a,b=next((i,j) for i,j in combinations(active,2) if P[i]*P[j]>0)
    c=next(i for i in active if i!=a and i!=b)
    rest=[i for i in range(n) if i not in (a,b,c)]
    order=[a,b,*rest[:2],c,*rest[2:]]
    for height in count(1):
        for k in range(0,min(height,5*(n//2)+19)+1):
            for t in product(range(-height,height+1), repeat=4+k*(n+6)):
                if height>1 and k<height and max(map(abs,t))<height:continue
                if gcd(*t[:4])!=1:continue
                q=inverse(P,[list(t[i:i+n+6]) for i in range(4,len(t),n+6)],list(t[:4]),order)
                if q:return q
P8=[1,12,-2,-11,5,8,-3,-10]
P9=[4,14,-3,-15,6,8,-1,-2,-5]
def first(n):
    return [1,1,0,0,3,-4,0,0,0,0,1,3,4,0]+[0]*(n-8)
def selftest():
    rng=random.Random(29152026)
    for P in [P8,P9]:
        n=len(P);w=[1,1,0,0];t=first(n);A=psi(t);D=B(A,P);h=B(P,A);Y=T(A,P)
        c=B(Y,V(w,n));raw=[D]+t+[0]*4+P+[1]+[0]*(n-1)+[1,-h]
        M=(3*c)**2
        o=cert(P,1,raw,list(range(n)),M,1)
        print('n',n,'D',D,'h',h,'c',c,'M',M,'free',len(raw)+1)
        assert forward(n,1,raw,True)==[x*M*D**3 for x in P]
        print('at d=0',forward(n,1,[0]+raw[1:]))
        for k in range(3):
            ts=[t,identity(A)][:k]
            result=inverse(P,ts,w); assert result
            print('recovered',n,k,'d',[int(x)+int(result['M'])*int(y) for x,y in zip(result['b'][:k],result['u'][:k])])
        assert replay(search([0]*n))==[0]*n
        assert replay(search([-3,3]+[0]*(n-2)))==[-3,3]+[0]*(n-2)
    checked=0
    for n in [8,9,10,12,17]:
        for k in range(3):
            for z in range(9):
                t=[rng.randint(-2,2) for _ in range(size(n,k))]
                if z<k:t[z]=0
                f=forward(n,k,t)
                assert not C(f)
                m=prod(w**(3<<i) for i,w in enumerate(t[:k]))
                assert forward(n,k,t,True)==[m*x for x in f]
                checked+=1
    print('monic division, random inputs, zero divisors, identity and cube tests:',checked)
if __name__=='__main__':
    if hasattr(sys,'set_int_max_str_digits'):sys.set_int_max_str_digits(0)
    if sys.argv[1:]:
        for path in sys.argv[1:]:
            x=json.loads(Path(path).read_text())
            data=x if isinstance(x,list) else [x]
            for obj in data:replay(obj)
            print('verified',len(data),path)
    else:selftest()
