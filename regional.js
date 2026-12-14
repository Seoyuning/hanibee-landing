// 소개 페이지는 정적 HTML로 제공하고, 운영 서비스 이동만 로컬 미리보기에서 바꾼다.
(() => {
  if (["127.0.0.1", "localhost"].includes(location.hostname)) {
    for (const el of document.querySelectorAll("a[href], form[action]")) {
      const field = el.tagName === "A" ? "href" : "action";
      const url = new URL(el[field]);
      if (url.origin === "https://hanibee.vercel.app")
        el[field] = `http://${location.hostname}:5186` + url.pathname + url.search + url.hash;
    }
  }
  const toggle = document.querySelector("#toggle-menu");
  const header = document.querySelector(".hb-header");
  const tools = document.querySelector("#site-tools");
  const here = location.pathname.replace("/index.html", "/");
  for (const item of document.querySelectorAll("nav a[href]")) {
    if (here !== "/" && item.origin === location.origin && item.pathname === here && !item.hash)
      item.setAttribute("aria-current", "page");
  }
  if (toggle && header && tools) {
    toggle.hidden = false;
    header.classList.add("has-menu");
    function setOpen(open) {
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "소개 메뉴 닫기" : "소개 메뉴 열기");
    }
    toggle.addEventListener("click", () => {
      const opening = !header.classList.contains("menu-open");
      setOpen(opening);
      if (opening) tools.querySelector("button,a")?.focus({ preventScroll: true });
    });
    tools.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && header.classList.contains("menu-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("pointerdown", (e) => {
      if (!header.contains(e.target)) setOpen(false);
    });
  }

  const steps = document.querySelectorAll("[data-step]");
  for (const step of steps) {
    step.addEventListener("click", () => {
      const key = step.dataset.step;
      steps.forEach((button) => button.setAttribute("aria-pressed", String(button === step)));
      for (const item of document.querySelectorAll("[data-info],[data-phone]"))
        item.hidden = (item.dataset.info || item.dataset.phone) !== key;
    });
  }

  const filters = document.querySelector(".hb-faq-tools");
  const input = filters?.querySelector("input");
  const empty = document.querySelector(".hb-no-matches");
  const buttons = document.querySelectorAll("[data-category]");
  const questions = document.querySelectorAll(".faq .faq-item");
  let group = "전체";
  const normalize = (text) => text.toLowerCase().replace(/[\s·]/gu, "");
  function filter() {
    const term = normalize(input.value);
    let found = 0;
    for (const q of questions) {
      const matches =
        (group === "전체" || group === q.dataset.group) && normalize(q.textContent).includes(term);
      q.hidden = !matches;
      if (matches) found++;
    }
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.category === group)));
    empty.hidden = found !== 0;
  }
  function reset() {
    input.value = "";
    group = "전체";
    filter();
  }
  if (filters && empty) {
    filters.hidden = false;
    input.addEventListener("input", filter);
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        group = b.dataset.category;
        filter();
      }),
    );
    empty.querySelector("button").addEventListener("click", () => {
      reset();
      input.focus();
    });
  }
  const index = document.querySelector(".hb-index");
  if (index) {
    let desktop, frame;
    new ResizeObserver(([entry]) => {
      const wide = entry.contentRect.width > 840;
      if (wide === desktop) return;
      desktop = wide;
      // 목차를 여닫으면 페이지 높이가 바뀌므로 크기 측정이 끝난 다음 반영한다.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        index.open = wide;
      });
    }).observe(document.querySelector(".hb-surface"));
    index.addEventListener("click", (e) => {
      if (e.target.closest("a") && !desktop) index.open = false;
    });
  }
  function openTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches("details")) return;
    if (target.hidden && filters) reset();
    for (const element of document.querySelectorAll(".notice-acc details")) element.open = false;
    target.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();
  const sent = document.querySelector("#sent");
  if (sent && new URLSearchParams(location.search).get("sent") === "1") {
    sent.hidden = false;
    sent.focus();
  }
})();
