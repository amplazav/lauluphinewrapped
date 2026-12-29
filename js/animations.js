import { formatValue } from "./statistics.js";

const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

function setMotionState(button, enabled) {
  document.documentElement.dataset.motion = enabled ? "full" : "reduced";
  button.setAttribute("aria-pressed", String(enabled));
  button.setAttribute("aria-label", enabled ? "Desactivar animaciones" : "Activar animaciones");
  button.title = enabled ? "Desactivar animaciones" : "Activar animaciones";
  button.querySelector(".motion-toggle__icon").textContent = enabled ? "✧" : "✦";
  button.querySelector(".motion-toggle__state").textContent = enabled ? "ON" : "OFF";
}

export function configureMotionToggle(button) {
  let enabled = !motionPreference.matches;
  setMotionState(button, enabled);

  button.addEventListener("click", () => {
    enabled = !enabled;
    setMotionState(button, enabled);
    document.dispatchEvent(new Event("wrapped-motion-change"));
  });

  motionPreference.addEventListener?.("change", (event) => {
    enabled = !event.matches;
    setMotionState(button, enabled);
    document.dispatchEvent(new Event("wrapped-motion-change"));
  });
}

function resetAwardReveal(page) {
  const button = page.querySelector(".reveal-button");
  if (!button) return;
  button.disabled = false;
  page.querySelector(".award-card").style.boxShadow = "";
  document.querySelector(".book-frame").classList.remove("is-celebrating");
  const winner = page.querySelector(".award-winner");
  winner.hidden = true;
  winner.classList.remove("is-revealed");
  winner.replaceChildren();
  page.querySelectorAll(".award-finalist").forEach((finalist) => {
    finalist.classList.remove("is-eliminated");
    const slash = finalist.querySelector(".award-finalist__slash path");
    const impact = finalist.querySelector(".award-finalist__impact");
    const drips = finalist.querySelector(".award-finalist__drips");
    window.gsap.set(slash, {
      strokeDasharray: slash.getTotalLength(),
      strokeDashoffset: slash.getTotalLength()
    });
    window.gsap.set([impact, drips], { autoAlpha: 0, clearProps: "transform" });
  });
}

function sectionHeading(page) {
  if (page.querySelector(".scene--stat")) return page.querySelector(".stat-label");
  if (page.querySelector(".scene--games, .scene--graveyard, .scene--awards-overview")) {
    return page.querySelector(".section-copy h2");
  }
  if (page.querySelector(".scene--moment")) return page.querySelector(".moment-copy h2");
  return null;
}

function ensureBloodDrops(heading) {
  heading.classList.add("blood-title");
  let drops = heading.querySelector(".section-blood-drops");
  if (!drops) {
    drops = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    drops.setAttribute("class", "section-blood-drops");
    drops.setAttribute("viewBox", "0 0 50 48");
    drops.setAttribute("aria-hidden", "true");
    drops.innerHTML = '<path class="section-blood-drop" d="M15 1C15 1 9 10 9 15a6 6 0 0 0 12 0c0-5-6-14-6-14Z"/><path class="section-blood-drop" d="M37 8c0 0-5 7-5 11a5 5 0 0 0 10 0c0-4-5-11-5-11Z"/>';
    heading.append(drops);
  }
  return [...drops.querySelectorAll(".section-blood-drop")];
}

export function animateCover(book) {
  const drops = [...book.querySelectorAll(".book-cover__blood-drop")];
  if (!drops.length) return;
  if (document.documentElement.dataset.motion === "reduced") {
    window.gsap.set(drops, { autoAlpha: 1, y: 0, scaleY: 1 });
    return;
  }
  window.gsap.fromTo(
    drops,
    { autoAlpha: 0, y: -23, scaleY: 0.72, transformOrigin: "50% 0%" },
    {
      autoAlpha: 1,
      y: 0,
      scaleY: 1,
      duration: 1.08,
      stagger: 0.24,
      delay: 0.35,
      ease: "power2.in"
    }
  );
}

export function animateScene(page, scene) {
  const gsap = window.gsap;
  const reduced = document.documentElement.dataset.motion === "reduced";
  const revealElements = [...page.querySelectorAll(".page-reveal:not([data-count])")];
  const counters = [...page.querySelectorAll("[data-count]")];
  resetAwardReveal(page);
  if (scene?.name === "birthday" && !page.dataset.birthdayConfettiPlayed) {
    page.dataset.birthdayConfettiPlayed = "true";
    if (!reduced) {
      window.confetti({
        particleCount: 24,
        spread: 34,
        startVelocity: 16,
        gravity: 0.9,
        scalar: 0.7,
        ticks: 80,
        origin: { y: 0.68 },
        colors: ["#a7355b", "#d9b779", "#f4d9e6"],
        disableForReducedMotion: true
      });
    }
  }
  if (scene?.name === "achievement" && !page.dataset.achievementAnimated) {
    page.dataset.achievementAnimated = "true";
    if (!reduced) {
      requestAnimationFrame(() => {
        page.querySelector(".achievement-special__plaque")?.classList.add("is-dropping");
      });
    }
  }
  if (scene?.name === "new-year" && !page.dataset.newYearFireworksPlayed) {
    page.dataset.newYearFireworksPlayed = "true";
    if (!reduced) {
      [{ x: 0.28, y: 0.62 }, { x: 0.72, y: 0.62 }].forEach((origin) => {
        window.confetti({
          particleCount: 18,
          spread: 62,
          startVelocity: 19,
          gravity: 0.78,
          scalar: 0.65,
          ticks: 110,
          origin,
          colors: ["#d8b66a", "#f5e8b3", "#d69aa8"],
          disableForReducedMotion: true
        });
      });
    }
  }
  const heading = page.classList.contains("book-page--section-title") ? sectionHeading(page) : null;
  const sectionDrops = heading ? ensureBloodDrops(heading) : [];

  if (reduced) {
    if (revealElements.length) {
      gsap.set(revealElements, { clearProps: "all", autoAlpha: 1, x: 0, y: 0, scale: 1 });
    }
    if (counters.length) {
      gsap.set(counters, { clearProps: "all", autoAlpha: 1, x: 0, y: 0, scale: 1 });
    }
    if (sectionDrops.length) gsap.set(sectionDrops, { autoAlpha: 0.9, y: 0, scaleY: 1 });
    counters.forEach((counter) => {
      const target = Number(counter.dataset.count);
      if (Number.isFinite(target)) counter.textContent = formatValue(target);
    });
    return;
  }

  if (revealElements.length) {
    gsap.killTweensOf(revealElements);
    gsap.fromTo(
      revealElements,
      { autoAlpha: 0, y: 14 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.055,
        ease: "power2.out",
        clearProps: "transform"
      }
    );
  }
  if (sectionDrops.length) {
    gsap.fromTo(
      sectionDrops,
      { autoAlpha: 0, y: -17, scaleY: 0.7, transformOrigin: "50% 0%" },
      {
        autoAlpha: 0.92,
        y: 0,
        scaleY: 1,
        duration: 0.58,
        stagger: 0.12,
        delay: 0.18,
        ease: "power2.in"
      }
    );
  }

  counters.forEach((counter) => {
    const target = Number(counter.dataset.count);
    if (!Number.isFinite(target)) return;
    gsap.killTweensOf(counter);
    gsap.set(counter, { autoAlpha: 1, y: 0, clearProps: "transform" });
    const value = { current: 0 };
    counter.textContent = "0";
    gsap.to(value, {
      current: target,
      duration: 1.25,
      ease: "power2.out",
      onUpdate: () => {
        counter.textContent = formatValue(Math.round(value.current));
      }
    });
  });
}

export function addDecorations(container) {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 16; index += 1) {
    const speck = document.createElement("span");
    speck.className = "gold-dust";
    speck.style.setProperty("--x", `${(index * 37 + 13) % 100}%`);
    speck.style.setProperty("--y", `${(index * 53 + 19) % 100}%`);
    speck.setAttribute("aria-hidden", "true");
    fragment.append(speck);
  }
  container.replaceChildren(fragment);

  const animate = () => {
    const reduced = document.documentElement.dataset.motion === "reduced";
    const gsap = window.gsap;
    const decorations = container.querySelectorAll(".gold-dust");
    gsap.killTweensOf(decorations);
    if (reduced) {
      gsap.set(decorations, { clearProps: "all", opacity: 0.18 });
      return;
    }
    decorations.forEach((speck, index) => {
      gsap.to(speck, {
        opacity: index % 2 ? 0.38 : 0.2,
        y: index % 2 ? -10 : 10,
        duration: 3.5 + (index % 4),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });
  };

  animate();
  document.addEventListener("wrapped-motion-change", animate);
}
