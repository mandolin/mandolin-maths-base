"""Section 27. Python 3.9+. No modules outside the standard library.
python branch-check.py --json > four.json   prints the complete witnesses.
"""
from itertools import combinations, count
from math import prod,gcd,isqrt
from json import dumps
import sys

def verify(b):
    if not b: raise ArithmeticError("failed verification")
def primes():
    for p in count(79,168):
        if all(p%d for d in range(2,isqrt(p)+1)): yield p
def h_and_r(P):
    a=b=0
    for x,y in zip(P[::2],P[1::2]):
        m=x*x-x*y+y*y
        a+=x*m
        b+=y*m
    H=a-2*b
    F=a+b
    return H,[z for x,y in zip(P[::2],P[1::2]) for z in (H*x+F*y,(H+F)*y-F*x)]
def matchings(s):
    if not s: yield ();return
    for j in s[1:]:
        for r in matchings([i for i in s[1:] if i!=j]):
            yield ((s[0],j),)+r
def crt(a):
    m=prod(n for n,r in a)
    return [sum(r[i]*(m//n)*pow(m//n,-1,n) for n,r in a)%m for i in range(8)]
def cert():
    ps=primes()
    choices={}
    for i,j in combinations(range(2,8),2):
        t=[-1,-6]+[0]*6
        t[i],t[j]=9,-8
        h=h_and_r(t)[0]; verify(h in {5766,558,2094,-1629,-93})
        p=next(ps)
        while h%p==0:p=next(ps)
        choices[frozenset((0,1,i,j))]=(p,[x or p for x in t])
    result=[]
    for r in range(1,5):
        a=[(p*p,w) for p,w in choices.values()]
        t=[1,-1]*r+[0]*(8-2*r)
        a.append((81 if r==3 else 27,t))
        W=crt(a)
        H,P=h_and_r(W)
        g=gcd(*P);P=[x//g for x in P]
        verify(sum(x**3 for x in P)==0 and gcd(*P)==1)
        verify(len(set(map(abs,P)))==8 and 0 not in P)
        verify([sum(x%3==c for x in P) for c in [1,2]]==[r,r])
        tests=0
        for pairs in matchings(list(range(8))):
            hit=[t for t in pairs if 0 in t or 1 in t]
            if len(hit)==1:hit.append(pairs[1])
            p,w=choices[frozenset((*hit[0],*hit[1]))]
            verify(H%p and g%p and all((g*x-H*y)%(p*p)==0 for x,y in zip(P,w)))
            a,b,c,d=[P[i]+P[j] for i,j in hit+[k for k in pairs if k not in hit]]
            verify((a*b)%p and c%p==d%p==0)
            verify(pow(-a*b,(p-1)//2,p)==p-1)
            verify(pow(-(c//p)*(d//p),(p-1)//2,p)==p-1)
            tests+=1
        verify(tests==105)
        result.append(dict(nonzero_mod3=2*r,checked=tests,vector=list(map(str,P))))
    return result
def lower(n):return sum(1+(n-9*j)//2 for j in range(n//9+1))-1
if __name__=="__main__":
    result=cert()
    if '--json' in sys.argv: print(dumps(result,indent=2))
    else:
        for row in result:print('n=8, support mod 3 =',row['nonzero_mod3'],'matchings =',row['checked'],'max digits =',max(len(x.lstrip('-')) for x in row['vector']))
        print('n, lower bound:',[(n,lower(n)) for n in (8,9,10,11,12,16,18,20,30,100)])

