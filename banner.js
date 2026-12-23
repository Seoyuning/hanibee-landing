// 첫 화면 배너: 5초마다 옆으로 넘어가며 끝없이 돈다. 마우스를 올리면 멈추고, 벗어나면 다시 5초를 센다.
// 스크립트가 없으면 첫 장만 보인다.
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
  let hovering = false;
  let timer;

  function schedule() {
    clearTimeout(timer);
    if (playing && !hovering && !document.hidden) timer = setTimeout(turn, 5000);
  }
  // 키보드로 배너 속 링크를 고른 동안은 기다린다.
  function turn() {
    if (slides[current].querySelector(":focus-visible")) timer = setTimeout(turn, 300);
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

  // 배너가 화면을 거의 채워서, 사이트를 열 때 마우스가 이미 그 자리에 있는 일이 많다.
  // 그때도 멈추면 안 넘어가는 배너로 보이므로 실제로 움직인 마우스만 올린 것으로 본다.
  let spot;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const last = spot;
    spot = e.clientX + "," + e.clientY;
    if (hovering || !last || last === spot || !banner.contains(e.target)) return;
    hovering = true;
    schedule();
  });
  // 다른 탭이나 뒤로 가기로 돌아오면 마우스가 나간 것을 알 수 없어 처음부터 다시 센다.
  const leave = () => {
    hovering = false;
    schedule();
  };
  banner.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", leave);
  addEventListener("pageshow", (e) => e.persisted && leave());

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
