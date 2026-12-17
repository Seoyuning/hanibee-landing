// 스크롤하면 블록이 좌·우·아래에서 부드럽게 나타난다.
// 스크립트가 없거나 '동작 줄이기'를 켠 기기에서는 처음부터 모두 보인다.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window))
    return;
  const blocks = document.querySelectorAll(".reveal-left, .reveal-right, .reveal-up");
  document.documentElement.classList.add("hb-reveal");
  const show = (el) => {
    el.classList.add("in");
    observer.unobserve(el);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) show(entry.target);
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
  );
  blocks.forEach((el) => {
    observer.observe(el);
    // 키보드로 먼저 도달한 버튼이 보이지 않는 일이 없게 한다.
    el.addEventListener("focusin", () => show(el), { once: true });
  });
})();
