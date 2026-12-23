// 첫 화면 배너: 5초마다 옆으로 넘어가며 끝없이 돈다. 스크립트가 없으면 첫 장만 보인다.
(() => {
  const banner = document.querySelector(".hb-banner");
  if (!banner) return;
  const slides = [...banner.querySelectorAll(".hb-slide")];
  const track = banner.querySelector(".hb-slides");
  const controls = banner.querySelector(".hb-banner-controls");
  const dots = [...controls.querySelectorAll(".hb-dot")];
  const play = controls.querySelector(".hb-play");
  // '동작 줄이기'를 켠 기기에서는 옆으로 밀지 않고 서서히 바꾼다.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let playing = true;
  let moved = -Infinity;
  let due;
  let timer;

  function schedule() {
    clearTimeout(timer);
    due = performance.now() + 5000;
    if (playing && !document.hidden) timer = setTimeout(turn, 5000);
  }
  // 누르려는 순간에 넘어가면 다른 장이 눌린다. 마우스를 옮기는 중이면 길어도 3초만 더 기다리고,
  // 키보드로 배너 속 링크를 고른 동안은 계속 기다린다.
  function turn() {
    const now = performance.now();
    const aiming = now - moved < 800 && now - due < 3000;
    if (aiming || slides[current].querySelector(":focus-visible")) timer = setTimeout(turn, 300);
    else move(1);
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
      const timing = { duration: 650, easing: "cubic-bezier(0.45, 0, 0.15, 1)" };
      const side = (n) => ({
        visibility: "visible",
        ...(still.matches ? { opacity: n ? 0 : 1 } : { transform: `translateX(${n * 100}%)` }),
      });
      from.animate([side(0), side(-direction)], timing);
      to.animate([side(direction), side(0)], timing);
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
  play.addEventListener("click", () => setPlaying(!playing));

  // 여기서 5초를 다시 세면 안 된다. 배너가 화면을 거의 채워서 늘 멈춘 것처럼 보인다.
  banner.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") moved = performance.now();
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
