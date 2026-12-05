// BigInt port of four-cubes/supplement/four_cubes.py. The six linear forms
// evaluate the division-free formulas, including when a norm is zero.
const FourCubes = (() => {
  class Eisenstein {
    constructor(a, b = 0n) {
      this.a = a;
      this.b = b;
    }

    add(other) {
      return new Eisenstein(this.a + other.a, this.b + other.b);
    }

    subtract(other) {
      return this.add(other.scale(-1n));
    }

    multiply(other) {
      const { a, b } = this;
      const { a: c, b: d } = other;
      return new Eisenstein(a * c - b * d, a * d + b * c - b * d);
    }

    scale(integer) {
      return new Eisenstein(this.a * integer, this.b * integer);
    }

    conjugate() {
      return new Eisenstein(this.a - this.b, -this.b);
    }

    norm() {
      return this.a * this.a - this.a * this.b + this.b * this.b;
    }
  }

  const zero = new Eisenstein(0n);
  const one = new Eisenstein(1n);
  const omega = new Eisenstein(0n, 1n);
  const conjugateOmega = omega.conjugate();
  const negativeOmega = omega.scale(-1n);
  const pivots = [[1n, 0n, 0n], [1n, 0n, 1n], [1n, 1n, 0n]];
  // Starting at zero, each row gives i, j, the remaining index, τ and ℓ.
  const rows = [
    [0, 1, 2, omega, [one, negativeOmega, zero]],
    [0, 1, 2, conjugateOmega, [one, negativeOmega, omega.subtract(one)]],
    [0, 2, 1, omega, [one, negativeOmega, omega.subtract(conjugateOmega)]],
    [0, 2, 1, conjugateOmega, [one, negativeOmega, conjugateOmega.subtract(one)]],
    [1, 2, 0, omega, [zero, one, omega]],
    [1, 2, 0, conjugateOmega, [one, zero, conjugateOmega]],
  ];

  function directions([[r1, s1], [r2, s2], [r3, s3]]) {
    return [[r1, s1, 0n], [r2, s2, r2 + s2], [r3, r3, -s3]];
  }

  function weightedDirections(pairs, norms, product) {
    const lines = directions(pairs);
    return [0, 1, 2].map(coordinate => lines.reduce(
      (sum, line, index) => sum + product / norms[index] * line[coordinate], 0n,
    ));
  }

  function dot(form, point) {
    return form.reduce((sum, coefficient, index) => sum.add(coefficient.scale(point[index])), zero);
  }

  function evaluate([u, v, n, r1, s1, r2, s2, r3, s3, t, k]) {
    const center = [u, v, n];
    const pairs = [[r1, s1], [r2, s2], [r3, s3]];
    const lines = directions(pairs);
    const roots = pairs.map(([r, s]) => new Eisenstein(r, -s));
    const norms = roots.map(root => root.norm());
    const [h1, h2, h3, h4, h5, h6] = rows.map(([i, j, remaining, tau, form]) => {
      const [r, s] = pairs[j];
      const left = roots[i].conjugate();
      const right = new Eisenstein(r).subtract(tau.conjugate().scale(s));
      const atCenter = dot(form, center).scale(norms[remaining]).add(dot(form, lines[remaining]).scale(t));
      const atPivots = right.multiply(dot(form, pivots[i])).add(left.multiply(dot(form, pivots[j])));
      return left.multiply(right).multiply(atCenter).add(atPivots.scale(t * norms[remaining]));
    });
    const products = [
      h1.conjugate().multiply(h3).multiply(h6),
      h2.conjugate().multiply(h4).multiply(h6.conjugate()).scale(-1n),
      h1.multiply(h4.conjugate()).multiply(h5.conjugate()).scale(-1n),
      h2.multiply(h3.conjugate()).multiply(h5),
    ];
    return products.map(({ a, b }) => k * (a - 2n * b));
  }

  function sumOfCubes(point) {
    return point.reduce((sum, value) => sum + value ** 3n, 0n);
  }

  function rotate([first, ...rest], turns) {
    return [first, ...rest.slice(turns), ...rest.slice(0, turns)];
  }

  function matches(point, { parameters, turns }) {
    return rotate(evaluate(parameters), turns).every((value, index) => value === point[index]);
  }

  function gcd(left, right) {
    while (right !== 0n) {
      [left, right] = [right, left % right];
    }
    return left < 0n ? -left : left;
  }

  function modulo(value, modulus) {
    const remainder = value % modulus;
    return remainder < 0n ? remainder + modulus : remainder;
  }

  function inverseModulo(value, modulus) {
    let [a, b] = [modulus, modulo(value, modulus)];
    let [x, y] = [0n, 1n];
    while (b !== 0n) {
      const quotient = a / b;
      [a, b] = [b, a - quotient * b];
      [x, y] = [y, x - quotient * y];
    }
    if (a !== 1n) throw new Error("No modular inverse");
    return modulo(x, modulus);
  }

  function floorDivide(value, divisor) {
    // BigInt truncates toward zero. The norm algorithm rounds the same way as Python.
    const quotient = value / divisor;
    return value % divisor < 0n ? quotient - 1n : quotient;
  }

  function normDirection(modulus, m, n) {
    if (modulus === 1n) return [1n, 0n];
    const root = modulo(m * inverseModulo(n, modulus), modulus);
    let [left, right] = [new Eisenstein(modulus), new Eisenstein(root, -1n)];
    let norm = right.norm();
    while (norm !== 0n) {
      const numerator = left.multiply(right.conjugate());
      const quotient = new Eisenstein(
        floorDivide(2n * numerator.a + norm, 2n * norm),
        floorDivide(2n * numerator.b + norm, 2n * norm),
      );
      [left, right] = [right, left.subtract(quotient.multiply(right))];
      norm = right.norm();
    }
    if (left.norm() !== modulus || gcd(modulus, left.b) !== 1n) {
      throw new Error("The recovered direction has the wrong norm");
    }
    return [left.a, -left.b];
  }

  function recoverTriple([x, y, z, w]) {
    const u = x + z;
    const v = -y - w;
    const h = u * u + u * v + v * v;
    // If both pair sums vanish, the cubic forces a = b. In that slice
    // F(a,a,c) = 3(a² − ac + c²)(a,c−a,−a,a−c).
    if (h === 0n) return [x, x, x + y];
    const a = (u + v) * x - v * y;
    const c = v * x + u * y;
    const common = gcd(h, gcd(a, c));
    return [a / common, (a - h) / common, c / common];
  }

  function recover(point) {
    if (point.length !== 4 || sumOfCubes(point) !== 0n) {
      throw new Error("Expected an ordered solution of the four-cube equation");
    }
    const scale = point.reduce(gcd, 0n);
    if (scale === 0n) {
      return { parameters: [0n, 0n, 0n, 1n, 0n, 1n, 0n, 1n, 0n, 0n, 0n], turns: 0 };
    }
    const primitive = point.map(value => value / scale);
    const orders = [primitive, rotate(primitive, 1), rotate(primitive, 2)];
    const turn = orders.findIndex(([x, y, z]) => (x + y) % 3n === 0n && (x + z) % 3n !== 0n);
    const v = -orders[turn][1] - orders[turn][3];
    const [a, b, c] = recoverTriple(orders[turn]);
    const p = a * a + a * b + b * b;
    const moduli = [gcd(c, p), gcd(a + b - c, p), gcd(a - b, a * a - a * c + c * c)];
    const product = moduli.reduce((result, value) => result * value, 1n);
    const second = [b, b, -c];
    const pairs = moduli.map((modulus, index) => normDirection(modulus, a, second[index]));

    // Chinese remainder theorem with the same residue projectors as the reference.
    let t = 0n;
    for (const [index, modulus] of moduli.entries()) {
      if (modulus === 1n) continue;
      const cofactor = product / modulus;
      const [, s] = pairs[index];
      const residue = modulo(second[index] * inverseModulo(s * cofactor, modulus), modulus);
      t += residue * cofactor * inverseModulo(cofactor, modulus);
    }
    t = halfCentered(modulo(t, product), product);

    const translation = [a, b, c];
    for (const [index, direction] of directions(pairs).entries()) {
      const weight = t * (product / moduli[index]);
      direction.forEach((entry, coordinate) => { translation[coordinate] -= weight * entry; });
    }
    if (translation.some(entry => entry % product !== 0n)) {
      throw new Error("The recovered translation is not integral");
    }
    const k = v > 0n ? scale : -scale;
    const parameters = [...translation.map(entry => entry / product), ...pairs.flat(), t, k];
    return { parameters, turns: (3 - turn) % 3 };
  }

  function cubic([a, b, c]) {
    const p = a * a + a * b + b * b;
    const q = p - 3n * c * (a + b - c);
    return [a * q + c * p, c * q + (c - a) * p, -b * q - c * p, -c * q + (b - c) * p];
  }

  function signedCubeRoot(value) {
    const magnitude = value < 0n ? -value : value;
    let low = 0n;
    let high = 1n << BigInt(Math.ceil(magnitude.toString(2).length / 3));
    while (high - low > 1n) {
      const mid = (low + high) / 2n;
      if (mid ** 3n <= magnitude) low = mid;
      else high = mid;
    }
    if (low ** 3n !== magnitude) return null;
    return value < 0n ? -low : low;
  }

  function congruentTranslation(point, weights, divisor) {
    // Merge the three linear congruences, allowing their moduli to overlap.
    let residue = 0n;
    let period = 1n;
    for (const [index, weight] of weights.entries()) {
      const factor = gcd(weight, divisor);
      if (point[index] % factor !== 0n) return null;
      const modulus = divisor / factor;
      if (modulus === 1n) continue;
      const required = modulo(point[index] / factor * inverseModulo(weight / factor, modulus), modulus);
      const overlap = gcd(period, modulus);
      if ((required - residue) % overlap !== 0n) return null;
      const reduced = modulus / overlap;
      const adjustment = modulo((required - residue) / overlap * inverseModulo(period / overlap, reduced), reduced);
      residue += period * adjustment;
      period *= reduced;
    }
    return { residue, period };
  }

  function withinLine([low, high], [minimum, maximum], offset, slope) {
    if (slope === 0n) return minimum <= offset && offset <= maximum ? [low, high] : null;
    const ascending = slope > 0n;
    const denominator = ascending ? slope : -slope;
    const first = ascending ? minimum - offset : offset - maximum;
    const last = ascending ? maximum - offset : offset - minimum;
    const lower = -floorDivide(-first, denominator);
    const upper = floorDivide(last, denominator);
    if (lower > low) low = lower;
    if (upper < high) high = upper;
    return low <= high ? [low, high] : null;
  }

  function halfCentered(residue, period) {
    return 2n * residue > period ? residue - period : residue;
  }

  function randomRecovery(point, previous, pick) {
    const base = recover(point);
    const [u, v, n, r1, s1, r2, s2, r3, s3, t, k] = base.parameters;
    const pairs = [[r1, s1], [r2, s2], [r3, s3]];
    const norms = pairs.map(([r, s]) => r * r + r * s + s * s);
    const divisor = norms.reduce((product, norm) => product * norm, 1n);
    function makeResult(selected, weights, triple, newT) {
      const center = triple.map((entry, index) => (entry - newT * weights[index]) / divisor);
      return { parameters: [...center, ...selected.flat(), newT, k], turns: base.turns };
    }
    const weights = weightedDirections(pairs, norms, divisor);
    const triple = [u, v, n].map((entry, index) => divisor * entry + t * weights[index]);
    const selected = pairs.map(([r, s]) => {
      const associates = [[r, s], [s, -r - s], [-r - s, r], [-r, -s], [-s, r + s], [r + s, -r]];
      return associates[Number(pick(6n))];
    });
    const nextWeights = weightedDirections(selected, norms, divisor);
    const shift = pick(17n) - 8n;
    const progression = congruentTranslation(triple, nextWeights, divisor);
    const chosenPairs = progression ? selected : pairs;
    const chosenWeights = progression ? nextWeights : weights;
    const start = progression ? halfCentered(progression.residue, progression.period) : t;
    const newT = start + shift * divisor;
    const candidate = makeResult(chosenPairs, chosenWeights, triple, newT);
    const compare = previous ?? base;
    if (candidate.parameters.every((value, index) => value === compare.parameters[index])) {
      return makeResult(chosenPairs, chosenWeights, triple, newT + (shift === 8n ? -divisor : divisor));
    }
    return candidate;
  }

  function* box(ranges, prefix = []) {
    if (!ranges.length) {
      yield prefix;
      return;
    }
    const [[low, high], ...remaining] = ranges;
    for (let value = low; value <= high; value++) yield* box(remaining, [...prefix, value]);
  }

  function* searchZero(ranges) {
    const [low, high] = ranges[10];
    const other = ranges.slice(0, 10);
    function* atScale(k) {
      for (const values of box(other)) {
        const parameters = [...values, k];
        if (k !== 0n && evaluate(parameters).some(value => value !== 0n)) {
          yield null;
          continue;
        }
        for (let turns = 0; turns < 3; turns++) yield { parameters, turns };
      }
    }
    if (low <= 0n && high >= 0n) yield* atScale(0n);
    for (let k = low; k <= high; k++) if (k !== 0n) yield* atScale(k);
  }

  function* search(point, ranges) {
    const scale = point.reduce(gcd, 0n);
    if (scale === 0n) {
      yield* searchZero(ranges);
      return;
    }

    const [kLow, kHigh] = ranges[10];
    const low = kLow > -scale ? kLow : -scale;
    const high = kHigh < scale ? kHigh : scale;
    const scales = [];
    for (let k = low; k <= high; k++) {
      if (k !== 0n && scale % k === 0n) scales.push(k);
      yield null;
    }
    if (!scales.length) return;
    const groups = [new Map(), new Map(), new Map()];
    for (const [index, group] of groups.entries()) {
      for (const [r, s] of box(ranges.slice(3 + 2 * index, 5 + 2 * index))) {
        const norm = r * r + r * s + s * s;
        if (norm !== 0n) {
          if (!group.has(norm)) group.set(norm, []);
          group.get(norm).push([r, s]);
        }
        yield null;
      }
      if (!group.size) return;
    }
    const primitive = point.map(value => value / scale);

    for (let turns = 0; turns < 3; turns++) {
      const ordered = rotate(primitive, (3 - turns) % 3);
      const primitiveTriple = recoverTriple(ordered);
      const output = cubic(primitiveTriple);
      const pivot = ordered.findIndex(value => value !== 0n);
      if (output[pivot] % ordered[pivot] !== 0n) continue;
      const coefficient = output[pivot] / ordered[pivot];
      if (coefficient === 0n || !output.every((value, index) => value === coefficient * ordered[index])) continue;

      for (const [d1, first] of groups[0]) for (const [d2, second] of groups[1]) for (const [d3, third] of groups[2]) {
        const norms = [d1, d2, d3];
        const divisor = d1 * d2 * d3;
        const numerator = scale * divisor;
        for (const k of scales) {
          yield null;
          const denominator = k * coefficient;
          if (numerator % denominator !== 0n) continue;
          const multiplier = signedCubeRoot(numerator / denominator);
          if (multiplier === null) continue;
          const triple = primitiveTriple.map(entry => multiplier * entry);
          const [a, b, c] = triple;
          if (c % d1 !== 0n || (a + b - c) % d2 !== 0n || (a - b) % d3 !== 0n) continue;

          for (const p1 of first) for (const p2 of second) for (const p3 of third) {
            yield null;
            const pairs = [p1, p2, p3];
            const weights = weightedDirections(pairs, norms, divisor);
            const progression = congruentTranslation(triple, weights, divisor);
            if (!progression) continue;
            let limits = ranges[9];
            for (const [index, weight] of weights.entries()) {
              limits = withinLine(limits, ranges[index].map(endpoint => endpoint * divisor), triple[index], -weight);
              if (!limits) break;
            }
            if (!limits) continue;
            const [start, end] = limits;
            const { residue, period } = progression;
            for (let t = start + modulo(residue - start, period); t <= end; t += period) {
              const center = triple.map((entry, index) => (entry - t * weights[index]) / divisor);
              yield { parameters: [...center, ...pairs.flat(), t, k], turns };
            }
          }
        }
      }
    }
  }

  return { evaluate, recover, rotate, sumOfCubes, matches, randomRecovery, search };
})();
