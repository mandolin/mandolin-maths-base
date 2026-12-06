(() => {
  const card = document.getElementById("symbol-card");
  const title = document.getElementById("symbol-card-title");
  const content = document.getElementById("symbol-card-body");
  const closeButton = document.getElementById("close-symbol");
  const returnButton = document.getElementById("return-to-reading");
  const jumps = [];
  let origin;
  let pinned = false;
  let ignoreFocus = false;
  let closeTimer;

  function positionCard() {
    if (card.hidden || !origin) return;
    const rect = origin.getBoundingClientRect();
    const gap = 8;
    const { offsetWidth: width, offsetHeight: height } = card;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const above = rect.top - height - gap;
    const below = rect.bottom + gap;
    const left = Math.max(gap, Math.min(viewportWidth - width - gap, rect.left));
    const top = Math.max(gap, Math.min(viewportHeight - height - gap, below + height <= viewportHeight - gap ? below : above));
    card.style.left = left + "px";
    card.style.top = top + "px";
  }

  function show(trigger, fix = false, moveFocus = false) {
    if (pinned && !fix) return;
    clearTimeout(closeTimer);
    origin?.setAttribute("aria-expanded", "false");
    const term = document.getElementById("term-" + trigger.dataset.trace);
    title.textContent = term.textContent;
    content.replaceChildren(...Array.from(term.nextElementSibling.children, child => child.cloneNode(true)));
    origin = trigger;
    pinned = fix;
    card.hidden = false;
    origin.setAttribute("aria-expanded", "true");
    positionCard();
    if (moveFocus) closeButton.focus({ preventScroll: true });
  }

  function focusWithoutPreview(element) {
    ignoreFocus = true;
    element?.focus({ preventScroll: true });
    ignoreFocus = false;
  }

  function close(restore = false) {
    clearTimeout(closeTimer);
    if (card.hidden) return;
    card.hidden = true;
    pinned = false;
    origin?.setAttribute("aria-expanded", "false");
    if (restore) focusWithoutPreview(origin);
  }

  function scheduleClose() {
    clearTimeout(closeTimer);
    if (!pinned) closeTimer = setTimeout(close, 210);
  }

  document.addEventListener("pointerover", event => {
    const trigger = event.target.closest(".min-trace");
    if (trigger && event.pointerType === "mouse" && !trigger.contains(event.relatedTarget)) show(trigger);
  });
  document.addEventListener("pointerout", event => {
    if (event.target.closest(".min-trace") && !event.relatedTarget?.closest?.(".min-trace, #symbol-card")) scheduleClose();
  });
  card.addEventListener("pointerenter", () => clearTimeout(closeTimer));
  card.addEventListener("pointerleave", scheduleClose);
  document.addEventListener("focusin", event => {
    if (event.target.closest("#symbol-card")) clearTimeout(closeTimer);
    if (event.target.matches(".min-trace") && !ignoreFocus) show(event.target);
  });
  document.addEventListener("focusout", event => {
    if (!event.relatedTarget?.closest?.(".min-trace, #symbol-card")) scheduleClose();
  });

  document.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest(".min-trace");
    if (trigger) {
      event.preventDefault();
      show(trigger, true, event.detail === 0);
      return;
    }
    const source = event.target.closest("#symbol-card [data-source-jump]");
    if (source) {
      event.preventDefault();
      const step = document.getElementById(source.hash.slice(1));
      jumps.push({ scroll: window.scrollY, origin });
      close();
      document.querySelector(".min-source-highlight")?.classList.remove("min-source-highlight");
      step.classList.add("min-source-highlight");
      step.scrollIntoView({ block: "start" });
      step.querySelector("h2").focus({ preventScroll: true });
      returnButton.hidden = false;
      return;
    }
    if (!card.contains(event.target)) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !card.hidden) close(true);
    if (event.key === " " && event.target.matches(".min-trace")) {
      event.preventDefault();
      show(event.target, true, true);
    }
  });

  closeButton.addEventListener("click", () => close(true));
  returnButton.addEventListener("click", () => {
    const entry = jumps.pop();
    if (!entry) return;
    close();
    window.scrollTo(0, entry.scroll);
    focusWithoutPreview(entry.origin);
    returnButton.hidden = jumps.length === 0;
  });
  const languageLink = document.querySelector(".language a:not([aria-current])");
  function preserveSection() {
    languageLink.hash = location.hash;
  }
  preserveSection();
  window.addEventListener("hashchange", preserveSection);
  window.addEventListener("resize", positionCard);
  window.addEventListener("scroll", () => {
    if (pinned) positionCard();
    else close();
  }, { passive: true });
})();
