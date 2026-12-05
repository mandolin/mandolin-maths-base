// Shared by the worker and by the time-sliced fallback for local file previews.
const FourCubesRange = (() => {
  function run(point, ranges, onUpdate) {
    const candidates = FourCubes.search(point, ranges);
    const seen = new Set();
    const deadline = performance.now() + 8000;
    let checked = 0;
    let timer = setTimeout(batch, 0);

    function batch() {
      const results = [];
      const end = performance.now() + 12;
      try {
        while (performance.now() < end) {
          if (performance.now() >= deadline || checked >= 2000000 || seen.size >= 256) {
            onUpdate({ state: "partial", checked, results });
            return;
          }
          const candidate = candidates.next();
          if (candidate.done) {
            onUpdate({ state: "complete", checked, results });
            return;
          }
          checked++;
          if (!candidate.value) continue;
          const { parameters, turns } = candidate.value;
          const key = `${turns}:${parameters.join(",")}`;
          if (seen.has(key)) continue;
          if (!FourCubes.matches(point, candidate.value)) throw new Error("The candidate did not reproduce the ordered target");
          seen.add(key);
          results.push(candidate.value);
        }
      } catch (error) {
        console.error(error);
        onUpdate({ state: "partial", checked, results });
        return;
      }
      onUpdate({ state: "running", checked, results });
      timer = setTimeout(batch, 0);
    }

    return () => clearTimeout(timer);
  }

  return { run };
})();
