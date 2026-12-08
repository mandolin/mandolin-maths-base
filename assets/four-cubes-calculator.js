(() => {
  const chinese = {
    language: "语言",
    back: "← 返回四立方专题",
    title: "四立方和计算器",
    intro: "输入十一个整数生成有序解，也可以从任意已有整数解反推一组参数和对应的输出次序。",
    equationLabel: "四个整数的立方和等于零",
    forward: "由参数生成解",
    parameterLegend: "十一个整数参数",
    order: "输出次序",
    order0: "原次序 (G₁, G₂, G₃, G₄)",
    order1: "末三项左移一位 (G₁, G₃, G₄, G₂)",
    order2: "末三项左移两位 (G₁, G₄, G₂, G₃)",
    calculate: "计算有序解",
    random: "随机整数（−5 到 5）",
    solution: "有序整数解",
    reverse: "由解反推参数",
    pointLegend: "按顺序输入四个坐标",
    examplePoint: "选择典型解组",
    classicPointOne: "经典解组（3, 4, 5, −6）",
    classicPointTwo: "经典解组（−1, 9, 10, −12）",
    classicPointThree: "经典解组（1, 6, 8, −9）",
    historicalPoint: "（19, 24, −10, −27）· 已发表公式对照",
    historicalPointNote: "即使允许全部坐标排列和整体变号，下列各版本直接代入整数参数也取不到这组解。本页完整的十一参数公式可以直接得到它。",
    exampleComparisonList: "展开完整比较清单（作者与式号）",
    butcherDirectNote: "布切尔原式直接代入：定理 2、定理 3 和式（25）未约分、未减半的四坐标形式均取不到这组解。",
    butcherAlgorithmNote: "布切尔完整算法：原文表 1 用式（25）的三个分子除以公因数 3，再换序并整体变号，就得到这组解。",
    exampleComparison: "查看完整比较清单与逐式证明",
    multiplierPoint: "（15, −30, 25, 20）· 整体乘数的作用",
    multiplierPointNote: "本页完整公式可以直接生成这组解，例如取 k = 5。若把 k 固定为 1，得到的受限公式才无法生成它。",
    zeroPoint: "（0, −7, 0, 7）· 含零的相消解",
    recover: "标准反推",
    randomRecovery: "随机换一组",
    randomRecoveryNote: "从同范数方向中抽样，并在 −8 到 8 步内平移。",
    useSolution: "填入正向计算结果",
    parameters: "反推出的一组参数",
    useParameters: "带入正向计算",
    rangeHeading: "按范围查找",
    bound: "最大绝对值 B",
    boundNote: "默认十一项（包括 k）均取 [−B, B]，包含端点。",
    customBounds: "单独设置参数上下限",
    customNote: "空白端点沿用统一范围。上下限相同可固定该项。",
    parameterName: "参数",
    min: "下限",
    max: "上限",
    search: "查找",
    stop: "停止搜索",
    next: "换一组",
    formulaView: "公式查看",
    formulaIntro: "两种写法都用同样的十一项参数生成四个坐标。切换输出次序时，G₁ 固定，G₂、G₃、G₄ 循环移位。",
    formulaExpanded: "完全展开式",
    formulaExpandedNote: "等号右边只用原始的十一项参数。点开任一坐标就能看到完整公式，沿用 Python 源码按 t 的幂分组。",
    formulaPython: "Python 源码",
    formulaLayered: "分层写法",
    formulaLayeredNote: "从四个输出坐标开始，逐层展开，查看每个中间量怎样由输入算出。",
    formulaProducts: "四个乘积 P₁–P₄",
    formulaFactors: "六个因子 H₁–H₆",
    formulaFactorsNote: "六个因子用同一条公式。第 m 行给出 Hₘ 对应的 i、j、ℓ、τ 和 λ。",
    formulaDefinitions: "由十一项输入得到的定义",
    formulaAlgebraNote: "乘积按 ω² 的关系合并同类项。上横线表示把 ω 换成它的共轭。点号表示三个分量的点积。",
  };
  const messages = {
    en: {
      invalid: symbol => `Enter an integer for ${symbol}.`,
      nonzero: sum => `The sum of cubes is ${sum}. Enter four integers whose cubes sum to zero.`,
      failed: () => "The calculation could not be verified.",
      order: arrangement => `Output order · ${arrangement}`,
      verified: point => `Substitution reproduces the original order ${point}.`,
      size: value => `Largest absolute parameter · ${value}`,
      changed: () => "Found a different parameter tuple.",
      invalidBound: () => "Enter a nonnegative integer for B.",
      boundOrder: symbol => `The lower limit for ${symbol} must not exceed its upper limit.`,
      running: (count, checked) => `Searching · ${checked} steps checked · ${count} verified results`,
      complete: count => count ? `Search complete · ${count} results` : "No solution in the specified range. Search complete.",
      partial: (count, checked) => count
        ? `Search ended before completion · ${count} verified results in ${checked} steps`
        : `Only part of the range was checked (${checked} steps). No result found yet.`,
      position: (index, count) => `Result ${index} of ${count}`,
    },
    zh: {
      invalid: symbol => `请为 ${symbol} 输入整数。`,
      nonzero: sum => `这四项的立方和为 ${sum}。请输入立方和等于零的四个整数。`,
      failed: () => "这次计算未能通过回代核验。",
      order: arrangement => `输出次序 · ${arrangement}`,
      verified: point => `已回代验证，按原顺序得到 ${point}。`,
      size: value => `十一项的最大绝对值 · ${value}`,
      changed: () => "已换一组。",
      invalidBound: () => "请输入非负整数 B。",
      boundOrder: symbol => `${symbol} 的下限须小于或等于上限。`,
      running: (count, checked) => `正在查找 · 已检查 ${checked} 步 · 已验证 ${count} 组`,
      complete: count => count ? `已完整查完，共找到 ${count} 组。` : "已完整查完，范围内无解。",
      partial: (count, checked) => count
        ? `已检查 ${checked} 步，找到 ${count} 组。范围尚未查完，暂未找到更多。`
        : `已检验部分范围（${checked} 步），暂未找到。`,
      position: (index, count) => `第 ${index} 组，共 ${count} 组`,
    },
  };

  const byId = id => document.getElementById(id);
  const forward = byId("forward");
  const reverse = byId("reverse");
  const bounded = byId("bounded-reverse");
  const outputOrder = forward.elements.order;
  const forwardResult = byId("forward-result");
  const reverseResult = byId("reverse-result");
  const useSolution = byId("use-solution");
  const parameterFields = [...forward.querySelectorAll("input")];
  const coordinateFields = [...reverse.querySelectorAll("input")];
  const examplePoint = byId("example-point");
  const exampleOptions = byId("example-options");
  const exampleLabel = byId("example-point-label");
  let selectedExample = null;

  function toggleExamples(open) {
    exampleOptions.hidden = !open;
    examplePoint.setAttribute("aria-expanded", String(open));
  }

  function renderExampleLabel() {
    const defaultText = language === "zh" ? chinese.examplePoint : "Choose an example solution";
    exampleLabel.textContent = selectedExample
      ? tuple(selectedExample.dataset.point.split(","))
      : defaultText;
    examplePoint.setAttribute("aria-label", selectedExample
      ? `${defaultText}: ${exampleLabel.textContent}`
      : defaultText);
  }
  const boundFields = parameterFields.map(field => {
    const row = document.createElement("tr");
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = field.dataset.symbol;
    row.append(name);
    const fields = ["min", "max"].map(endpoint => {
      const cell = document.createElement("td");
      const input = document.createElement("input");
      input.name = `${field.name}-${endpoint}`;
      input.dataset.symbol = field.dataset.symbol;
      input.dataset.aria = endpoint;
      input.setAttribute("aria-label", endpoint === "min" ? "Lower limit" : "Upper limit");
      input.spellcheck = false;
      cell.append(input);
      row.append(cell);
      return input;
    });
    byId("individual-bounds").append(row);
    return fields;
  });
  const localizedText = [...document.querySelectorAll("[data-copy]")].map(node => [node, node.textContent]);
  const localizedAria = [...document.querySelectorAll("[data-aria]")].map(node => [node, node.getAttribute("aria-label")]);
  for (const coordinate of document.querySelectorAll("[data-coordinate]")) {
    coordinate.addEventListener("toggle", () => {
      const expansion = coordinate.querySelector(".formula-expansion");
      if (coordinate.open && !expansion.firstElementChild) {
        expansion.innerHTML = fourCubesExpansion[Number(coordinate.dataset.coordinate)];
      }
    });
  }
  const errors = new Map();
  let language = "en";
  let latestPoint = null;
  let latestRecovery = null;
  let rangeState = null;
  let cancelSearch = null;

  const display = value => value.toString().replace("-", "−");
  const tuple = values => `(${values.map(display).join(", ")})`;

  function renderError(form) {
    const node = byId(`${form.id}-error`);
    const error = errors.get(form);
    node.textContent = error ? messages[language][error.key](error.value) : "";
    node.hidden = !error;
  }

  function setError(form, key, value) {
    errors.set(form, { key, value });
    renderError(form);
  }

  function clearError(form) {
    errors.delete(form);
    const invalid = form.querySelector("[aria-invalid]");
    invalid?.removeAttribute("aria-invalid");
    invalid?.removeAttribute("aria-describedby");
    renderError(form);
  }

  function readIntegers(form, fields) {
    const integers = [];
    for (const input of fields) {
      const value = input.value.trim().replace(/^−/, "-");
      if (!/^[+-]?[0-9]+$/.test(value)) {
        setError(form, "invalid", input.dataset.symbol);
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", `${form.id}-error`);
        input.focus();
        return null;
      }
      integers.push(BigInt(value));
    }
    return integers;
  }

  function setInputs(fields, values) {
    fields.forEach((field, index) => { field.value = values[index].toString(); });
  }

  function renderValues(container, fields, values) {
    container.replaceChildren(...fields.map((field, index) => {
      const group = document.createElement("div");
      const name = document.createElement("dt");
      const value = document.createElement("dd");
      name.textContent = field.dataset.symbol;
      value.textContent = display(values[index]);
      group.append(name, value);
      return group;
    }));
  }

  function renderRecovery() {
    if (!latestRecovery) return;
    const { point, turns, parameters, changed } = latestRecovery;
    byId("recovered-order").textContent = messages[language].order(outputOrder.options[turns].textContent);
    byId("recovered-check").textContent = messages[language].verified(tuple(point));
    const size = parameters.reduce((largest, value) => {
      const absolute = value < 0n ? -value : value;
      return absolute > largest ? absolute : largest;
    }, 0n);
    byId("recovered-size").textContent = messages[language].size(size);
    byId("recovery-change").textContent = messages[language].changed();
    byId("recovery-change").hidden = !changed;
  }

  function localize() {
    const localizedLink = new URLSearchParams(location.search).get("lang");
    const useChineseLink = location.hash !== "#en" && localizedLink === "zh";
    language = location.hash === "#zh" || useChineseLink ? "zh" : "en";
    const useChinese = language === "zh";
    document.documentElement.lang = useChinese ? "zh-CN" : "en";
    for (const [node, english] of localizedText) {
      node.textContent = useChinese ? chinese[node.dataset.copy] : english;
    }
    for (const [node, english] of localizedAria) {
      const label = useChinese ? chinese[node.dataset.aria] : english;
      node.setAttribute("aria-label", node.dataset.symbol ? `${node.dataset.symbol} ${label}` : label);
    }
    renderExampleLabel();
    byId("example-comparison").href = useChinese
      ? "../zh/four-cubes/ramanujan-butcher.html#inventory"
      : "ramanujan-butcher.html#inventory";
    document.title = `${document.querySelector("h1").textContent} · Mandolin Maths Base`;
    byId("home").href = useChinese ? "../zh/index.html" : "../index.html";
    byId("project").href = useChinese ? "../zh/four-cubes/index.html" : "index.html";
    for (const link of document.querySelectorAll(".language a")) {
      if (link.hash === `#${language}`) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    renderError(forward);
    renderError(reverse);
    renderError(bounded);
    renderRecovery();
    renderRange();
  }

  function clearForwardResult() {
    latestPoint = null;
    forwardResult.hidden = true;
    useSolution.disabled = true;
  }

  function clearReverseResult() {
    latestRecovery = null;
    reverseResult.hidden = true;
  }

  function calculate() {
    clearError(forward);
    clearForwardResult();
    const parameters = readIntegers(forward, parameterFields);
    if (!parameters) return;
    const point = FourCubes.rotate(FourCubes.evaluate(parameters), Number(outputOrder.value));
    if (FourCubes.sumOfCubes(point) !== 0n) {
      setError(forward, "failed");
      return;
    }
    latestPoint = point;
    renderValues(byId("solution-values"), coordinateFields, point);
    byId("cube-equation").textContent = `${point.map(value => `(${display(value)})³`).join(" + ")} = 0`;
    const cubes = point.map(value => value ** 3n);
    const expansion = cubes.slice(1).reduce((text, cube) => (
      cube < 0n ? `${text} − ${-cube}` : `${text} + ${cube}`
    ), display(cubes[0]));
    byId("cube-expansion").textContent = `${expansion} = 0`;
    forwardResult.hidden = false;
    useSolution.disabled = false;
  }

  function readPoint() {
    clearError(reverse);
    const point = readIntegers(reverse, coordinateFields);
    if (!point) return null;
    const sum = FourCubes.sumOfCubes(point);
    if (sum !== 0n) {
      setError(reverse, "nonzero", display(sum));
      return null;
    }
    return point;
  }

  function showRecovery(point, result, source, changed = false) {
    if (!FourCubes.matches(point, result)) throw new Error("Ordered substitution check failed");
    latestRecovery = { ...result, point, source, changed };
    renderValues(byId("parameter-values"), parameterFields, result.parameters);
    renderRecovery();
    reverseResult.hidden = false;
  }

  function chooseInteger(bound) {
    const span = 1n << 32n;
    const limit = span - span % bound;
    const buffer = new Uint32Array(1);
    let value;
    do {
      value = BigInt(crypto.getRandomValues(buffer)[0]);
    } while (value >= limit);
    return value % bound;
  }

  function recover(random = false) {
    const previous = latestRecovery;
    clearRange();
    clearReverseResult();
    const point = readPoint();
    if (!point) return;
    try {
      const result = random ? FourCubes.randomRecovery(point, previous, chooseInteger) : FourCubes.recover(point);
      showRecovery(point, result, random ? "random" : "standard", random && previous !== null);
    } catch (error) {
      console.error(error);
      setError(reverse, "failed");
    }
  }

  function readRanges() {
    clearError(bounded);
    const bound = readIntegers(bounded, [bounded.elements.bound]);
    if (!bound) return null;
    const [size] = bound;
    if (size < 0n) {
      setError(bounded, "invalidBound");
      bounded.elements.bound.focus();
      return null;
    }
    const ranges = [];
    for (const [lower, upper] of boundFields) {
      const low = lower.value.trim() ? readIntegers(bounded, [lower])?.[0] : -size;
      if (low === undefined) return null;
      const high = upper.value.trim() ? readIntegers(bounded, [upper])?.[0] : size;
      if (high === undefined) return null;
      if (low > high) {
        setError(bounded, "boundOrder", lower.dataset.symbol);
        lower.focus();
        return null;
      }
      ranges.push([low, high]);
    }
    return ranges;
  }

  function renderRange() {
    const status = byId("search-status");
    status.hidden = !rangeState;
    byId("stop-search").hidden = rangeState?.state !== "running";
    byId("range-navigation").hidden = !(rangeState?.results.length > 1);
    if (!rangeState) return;
    const { state, results, checked, index } = rangeState;
    status.textContent = messages[language][state](results.length, checked);
    byId("range-position").textContent = messages[language].position(index + 1, results.length);
  }

  function clearRange() {
    cancelSearch?.();
    cancelSearch = null;
    rangeState = null;
    renderRange();
  }

  function searchRange() {
    clearRange();
    clearReverseResult();
    const point = readPoint();
    const ranges = readRanges();
    if (!point || !ranges) return;
    const session = { point, state: "running", results: [], checked: 0, index: 0 };
    rangeState = session;
    renderRange();

    function update({ state, checked, results }) {
      if (rangeState !== session || session.state !== "running") return;
      const first = session.results.length === 0 && results.length > 0;
      session.results.push(...results);
      session.state = state;
      session.checked = checked;
      if (first) showRecovery(point, results[0], "range");
      if (state !== "running") {
        cancelSearch?.();
        cancelSearch = null;
      }
      renderRange();
    }

    if (location.protocol !== "file:") {
      try {
        const worker = new Worker("../assets/four-cubes-worker.js");
        cancelSearch = () => worker.terminate();
        worker.onmessage = event => update(event.data);
        worker.onerror = event => {
          event.preventDefault();
          worker.terminate();
          if (rangeState !== session) return;
          if (session.checked === 0) cancelSearch = FourCubesRange.run(point, ranges, update);
          else update({ state: "partial", checked: session.checked, results: [] });
        };
        worker.postMessage({ point, ranges });
        return;
      } catch (error) {
        cancelSearch?.();
        console.info("Starting time-sliced search", error);
      }
    }
    cancelSearch = FourCubesRange.run(point, ranges, update);
  }

  forward.addEventListener("submit", event => {
    event.preventDefault();
    calculate();
  });
  reverse.addEventListener("submit", event => {
    event.preventDefault();
    recover();
  });
  bounded.addEventListener("submit", event => {
    event.preventDefault();
    searchRange();
  });
  forward.addEventListener("input", event => {
    if (event.target === outputOrder) return;
    clearError(forward);
    clearForwardResult();
  });
  function clearPointResults() {
    clearError(reverse);
    clearError(bounded);
    clearRange();
    clearReverseResult();
  }

  reverse.addEventListener("input", event => {
    if (!coordinateFields.includes(event.target)) return;
    selectedExample = null;
    renderExampleLabel();
    clearPointResults();
  });
  examplePoint.addEventListener("click", () => toggleExamples(exampleOptions.hidden));
  exampleOptions.addEventListener("click", event => {
    const choice = event.target.closest("button[data-point]");
    if (!choice) return;
    selectedExample = choice;
    setInputs(coordinateFields, choice.dataset.point.split(","));
    clearPointResults();
    renderExampleLabel();
    toggleExamples(false);
    examplePoint.focus();
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".example-picker")) toggleExamples(false);
  });
  examplePoint.parentElement.addEventListener("keydown", event => {
    if (event.key === "Escape" && !exampleOptions.hidden) {
      event.preventDefault();
      toggleExamples(false);
      examplePoint.focus();
    }
  });
  bounded.addEventListener("input", () => {
    clearError(bounded);
    clearRange();
    if (latestRecovery?.source === "range") clearReverseResult();
  });
  outputOrder.addEventListener("change", calculate);
  byId("random").addEventListener("click", () => {
    setInputs(parameterFields, parameterFields.map(() => Math.floor(Math.random() * 11) - 5));
    calculate();
  });
  useSolution.addEventListener("click", () => {
    selectedExample = null;
    renderExampleLabel();
    setInputs(coordinateFields, latestPoint);
    recover();
  });
  byId("random-recovery").addEventListener("click", () => recover(true));
  byId("stop-search").addEventListener("click", () => {
    cancelSearch?.();
    cancelSearch = null;
    rangeState.state = "partial";
    renderRange();
  });
  byId("next-recovery").addEventListener("click", () => {
    rangeState.index = (rangeState.index + 1) % rangeState.results.length;
    showRecovery(rangeState.point, rangeState.results[rangeState.index], "range", true);
    renderRange();
  });
  byId("use-parameters").addEventListener("click", () => {
    setInputs(parameterFields, latestRecovery.parameters);
    outputOrder.value = String(latestRecovery.turns);
    calculate();
    forwardResult.focus();
  });
  function updateLocation() {
    localize();
    if (location.hash === "#formula-view") {
      const formula = byId("formula-view");
      formula.open = true;
      requestAnimationFrame(() => formula.scrollIntoView());
    }
  }

  window.addEventListener("hashchange", updateLocation);
  updateLocation();
  calculate();
})();
