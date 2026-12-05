importScripts("four-cubes-math.js", "four-cubes-range.js");

self.onmessage = ({ data: { point, ranges } }) => {
  FourCubesRange.run(point, ranges, update => self.postMessage(update));
};
