"""Verify a published 17-vertex Ramsey (3,6)-graph.
Source: https://users.cecs.anu.edu.au/~bdm/data/r36_17.g6
First record. This is a check of a known lower-bound witness, NOT a
search for an 18-vertex graph or a proof of the upper bound.
Python standard library only.
"""
from itertools import combinations

G6 = 'P??GaOo`XMGsIcT?pSLaGuA?'
n = ord(G6[0]) - 63
assert n == 17
bits = [(ord(c)-63 >> b) & 1 for c in G6[1:] for b in range(5,-1,-1)]
assert len(bits) >= n*(n-1)//2
adj = [set() for _ in range(n)]
p = 0
for j in range(1,n):
    for i in range(j):
        if bits[p]:
            adj[i].add(j)
            adj[j].add(i)
        p += 1
assert all(v not in adj[v] and all(v in adj[w] for w in adj[v]) for v in range(n))
triangles = sum(all(j in adj[i] for i,j in combinations(S,2))
                for S in combinations(range(n),3))
def independent_count(k):
    return sum(all(j not in adj[i] for i,j in combinations(S,2))
               for S in combinations(range(n),k))
ind5, ind6 = independent_count(5), independent_count(6)
assert triangles == 0 and ind6 == 0 and ind5 > 0
print('graph6:', G6)
print('vertices:', n)
print('red edges:', sum(map(len,adj))//2)
print('red degree multiset:', sorted(map(len,adj)))
print('red triangles:', triangles)
print('black K5:', ind5)
print('black K6:', ind6)
print('independence number: 5')
for v, neighbors in enumerate(adj):
    print(v, ':', ' '.join(map(str,sorted(neighbors))))
