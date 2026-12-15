"""Cross-check Section 10 calculator certificates without any browser code."""
from math import prod,isqrt,gcd
from pathlib import Path
import sys,json
def B(a,b):return sum(x*x*y for x,y in zip(a,b))
def C(a):return B(a,a)
limit=prod(i for i in range(2,998) if all(i%j for j in range(2,isqrt(i)+1)))
def run(o):
 n=o['n'];m=min(5,n//2);k=o['kind'];order=o['order'];g=int(o['g'])
 u=list(map(int,o['u']));assert 6<=n<=120 and sorted(order)==list(range(n))
 def paired(x,a):
  y=[0]*n
  assert sorted(a)==list(range(n))
  for i,t in enumerate(x):y[a[2*i]]=t;y[a[2*i+1]]=-t
  return y
 if k=='opposites':
  assert len(u)==n//2
  return paired([g*x for x in u],order)
 assert k in ['paired','shifted']
 D,c=map(int,o['reg']);b=list(map(int,o['b']));M=int(o['M'])
 assert 0<abs(c)<=limit and 0<abs(D)<=limit
 assert M==((3*c)**2*abs(D)**3 if k=='shifted' else 3*abs(c))
 if k=='paired':assert D==1
 assert len(u)==len(b)==n+m*(m-1)//2+(m if k=='shifted' else 0)
 assert all(-M<=2*x<M for x in b)
 def raw(t):
  if k=='shifted':A=paired(t[:m],o['other']);t=t[m:]
  v=t[:m];V=paired(v,order)
  s=[0]*m;h=n
  for i in range(m):
   for j in range(i+1,m):
    s[i]+=t[h]*v[j]**2;s[j]-=t[h]*v[i]**2;h+=1
  X=[0]*n
  for i in range(m):X[order[2*i]]=t[m+i];X[order[2*i+1]]=s[i]-t[m+i]
  for i in range(2*m,n):X[order[i]]=t[i]
  assert B(V,X)==C(V)==0
  a=3*B(X,V);b0=C(X);Y=[a*x-b0*y for x,y in zip(X,V)]
  if k=='shifted':
   a,b0=B(A,Y),B(Y,A);Y=[a*x-b0*y for x,y in zip(Y,A)]
  assert not C(Y) and all(y%M==0 for y in Y)
  return Y
 raw(b)
 return [g*(x//M) for x in raw([a+M*y for a,y in zip(b,u)])]
def check(f):
 data=json.loads(Path(f).read_text(encoding='utf-8-sig'))
 if not isinstance(data,list):data=[data]
 for obj in data:
  v=run(obj['inputs']);assert v==list(map(int,obj['vector'])) and not C(v)
 print(Path(f).name, len(data), 'labels and ordered vectors passed.')
if __name__=='__main__':
 for f in sys.argv[1:] or [Path(__file__).with_name('Six-v1.3.json')]:check(f)
