const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");
const mobileLayout = window.matchMedia("(max-width: 48rem)");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.querySelector(".menu-label").textContent = isOpen ? "閉じる" : "メニュー";
}

menuToggle.hidden = false;
document.querySelector(".site-header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

mobileLayout.addEventListener("change", () => {
  const focusWasInNav = navigation.contains(document.activeElement);
  const focusWasOnToggle = document.activeElement === menuToggle;
  setMenuOpen(false);

  if (mobileLayout.matches && focusWasInNav) {
    menuToggle.focus();
  } else if (!mobileLayout.matches && focusWasOnToggle) {
    navigation.querySelector("[aria-current='page']").focus();
  }
});

const slideshow = document.querySelector("[data-slideshow]");

if (slideshow) {
  const slides = Array.from(slideshow.querySelectorAll("[data-slide]"));
  const position = slideshow.querySelector("[data-position]");
  const caption = slideshow.querySelector("[data-caption-text]");
  const announcement = slideshow.querySelector("[data-announcement]");
  const playButton = slideshow.querySelector("[data-play]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const displayTime = 5500;
  let current = 0;
  let playing = !reducedMotion.matches;
  let timer;

  function showSlide(index, announce = false) {
    slides[current].hidden = true;
    current = (index + slides.length) % slides.length;
    slides[current].hidden = false;
    const slideNumber = String(current + 1).padStart(2, "0");
    const total = String(slides.length).padStart(2, "0");
    position.textContent = `${slideNumber} / ${total}`;
    caption.textContent = slides[current].dataset.caption;

    if (announce) {
      announcement.textContent = `${slides.length}枚中${current + 1}枚目、${caption.textContent}`;
    }
  }

  function scheduleNextSlide() {
    window.clearTimeout(timer);
    if (playing && !document.hidden) {
      timer = window.setTimeout(() => {
        showSlide(current + 1);
        scheduleNextSlide();
      }, displayTime);
    }
  }

  function setPlaying(isPlaying) {
    playing = isPlaying;
    playButton.toggleAttribute("data-paused", !playing);
    playButton.setAttribute("aria-label", playing ? "自動切り替えを一時停止" : "自動切り替えを再生");
    scheduleNextSlide();
  }

  function moveSlide(direction) {
    setPlaying(false);
    showSlide(current + direction, true);
  }

  slideshow.querySelector("[data-prev]").addEventListener("click", () => moveSlide(-1));
  slideshow.querySelector("[data-next]").addEventListener("click", () => moveSlide(1));
  playButton.addEventListener("click", () => setPlaying(!playing));
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) setPlaying(false);
  });
  document.addEventListener("visibilitychange", scheduleNextSlide);

  slideshow.querySelector("[data-controls]").hidden = false;
  setPlaying(playing);
}
