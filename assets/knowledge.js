const current = new URL(location.href);
const index = document.querySelector("#concept-index");
const fragment = document.getElementById(current.hash.slice(1));
const selected = fragment?.querySelector("[data-knowledge-select]");

function followLegacyAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  const link = target?.querySelector("[data-knowledge-select]");
  if (!link || !index.contains(target)) return false;
  location.replace(link.href);
  return true;
}

const legacyIndex = index?.hasAttribute("data-legacy-anchors");
if (legacyIndex) window.addEventListener("hashchange", followLegacyAnchor);
if (index && !(legacyIndex && followLegacyAnchor())) {
  const pane = document.querySelector("#preview");
  const frame = pane.querySelector("[data-knowledge-frame]");
  pane.hidden = false;

  function showTopic(link, goToPane) {
    const address = new URL(link.href);
    address.searchParams.set("view", "embedded");
    frame.src = address.href;
    frame.hidden = false;
    pane.querySelector("[data-knowledge-hint]").hidden = true;
    index.querySelector('[aria-current="true"]')?.removeAttribute("aria-current");
    link.setAttribute("aria-current", "true");
    if (goToPane && matchMedia("(max-width: 720px)").matches) {
      pane.scrollIntoView({block: "start"});
      pane.querySelector("h2").focus({preventScroll: true});
    }
  }

  index.addEventListener("click", (event) => {
    const link = event.target.closest("[data-knowledge-select]");
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showTopic(link, true);
  });
  if (index.contains(fragment) && selected) {
    showTopic(selected, false);
    const detail = fragment.querySelector("details");
    if (detail) detail.open = true;
  }
}

const entry = document.querySelector("[data-knowledge-entry]");
if (entry) {
  const from = current.searchParams.get("from") || "";
  const formula = /^s(?:0[1-9]|1[0-9]|2[0-5])$/.test(from);
  const minimum = entry.dataset.minimumSteps.split(" ").includes(from);
  const hasStep = formula || minimum;
  const embedded = current.searchParams.get("view") === "embedded" && window.top !== window;
  if (hasStep) {
    const context = entry.querySelector("[data-knowledge-context]");
    const proof = formula ? "read.html" : "minimum-read.html";
    context.querySelector("[data-knowledge-return]").href = "../four-cubes/" + proof + "#" + from;
    context.hidden = false;
  }
  if (embedded) {
    document.documentElement.classList.add("knowledge-embedded");
    entry.querySelector("[data-knowledge-standalone]").hidden = false;
    document.querySelectorAll("[data-knowledge-exit]").forEach((link) => { link.target = "_top"; });
  }
  for (const link of document.querySelectorAll("[data-knowledge-related], [data-knowledge-language], [data-knowledge-standalone] a")) {
    const address = new URL(link.href);
    if (hasStep) address.searchParams.set("from", from);
    if (embedded && link.hasAttribute("data-knowledge-related")) address.searchParams.set("view", "embedded");
    link.href = address.href;
  }
}
