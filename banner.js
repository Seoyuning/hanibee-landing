// 첫 화면 배너: 5초마다 옆으로 넘어가며 끝없이 돈다. 스크립트가 없으면 첫 장만 보인다.
(() => {
  const banner = document.querySelector(".hb-banner");
  if (!banner) return;
  const slides = [...banner.querySelectorAll(".hb-slide")];
  const track = banner.querySelector(".hb-slides");
  const controls = banner.querySelector(".hb-banner-controls");
  const dots = [...controls.querySelectorAll(".hb-dot")];
  const play = controls.querySelector(".hb-play");
  // '동작 줄이기'를 켠 기기에서는 저절로 넘기지 않고, 넘길 때도 움직임 없이 바꾼다.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let playing = !still.matches;
  let hovered = false;
  let focused = false;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (playing && !hovered && !focused && !document.hidden)
      timer = setTimeout(() => move(1), 5000);
  }
  function show(next, direction) {
    if (next !== current) {
      const [from, to] = [slides[current], slides[next]];
      // 넘어가는 도중에 또 누르면 앞의 움직임을 바로 끝낸다.
      for (const slide of slides) for (const motion of slide.getAnimations()) motion.finish();
      from.classList.remove("is-current");
      to.classList.add("is-current");
      dots[current].removeAttribute("aria-current");
      dots[next].setAttribute("aria-current", "true");
      current = next;
      if (!still.matches) {
        const timing = { duration: 650, easing: "cubic-bezier(0.45, 0, 0.15, 1)" };
        const side = (n) => ({ transform: `translateX(${n * 100}%)`, visibility: "visible" });
        from.animate([side(0), side(-direction)], timing);
        to.animate([side(direction), side(0)], timing);
      }
    }
    schedule();
  }
  const move = (step) => show((current + step + slides.length) % slides.length, step);
  function setPlaying(on) {
    playing = on;
    play.setAttribute("aria-label", on ? "일시정지" : "재생");
    play.querySelector("use").setAttribute("href", "/images/icons.svg#" + (on ? "pause" : "play"));
    // 멈춰 있을 때 직접 넘긴 배너만 화면 낭독기가 읽어 준다.
    track.setAttribute("aria-live", on ? "off" : "polite");
    schedule();
  }

  controls.querySelector(".hb-prev").addEventListener("click", () => move(-1));
  controls.querySelector(".hb-next").addEventListener("click", () => move(1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i, Math.sign(i - current))));
  play.addEventListener("click", () => {
    // 마우스가 단추 위에 있어도 '재생'을 누르면 바로 다시 돈다.
    hovered = focused = false;
    setPlaying(!playing);
  });

  banner.addEventListener("pointerenter", (e) => {
    hovered = e.pointerType === "mouse";
    schedule();
  });
  banner.addEventListener("pointerleave", () => {
    hovered = false;
    schedule();
  });
  // 키보드로 안쪽 단추를 고르는 동안에도 멈춘다.
  banner.addEventListener("focusin", (e) => {
    focused = e.target.matches(":focus-visible");
    schedule();
  });
  banner.addEventListener("focusout", () => {
    focused = false;
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);

  // 휴대폰에서는 손가락으로 밀어 넘긴다.
  let start;
  track.addEventListener("pointerdown", (e) => {
    start = e.pointerType === "mouse" ? undefined : { x: e.clientX, y: e.clientY };
  });
  track.addEventListener("pointerup", (e) => {
    if (!start) return;
    const [x, y] = [e.clientX - start.x, e.clientY - start.y];
    start = undefined;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) move(x < 0 ? 1 : -1);
  });
  track.addEventListener("pointercancel", () => (start = undefined));

  controls.hidden = false;
  setPlaying(playing);
})();
