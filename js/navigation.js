export function createNavigation({
  scenes,
  book,
  cover,
  backCover,
  animateCover,
  previewOnly = false,
  progress,
  previousButton,
  nextButton,
  announcement,
  greetingDialog,
  specialPosterDialog,
  expedienteDialog,
  awardDiplomaDialog,
  expedientes,
  backCoverTitle = "Fin del capítulo 2026",
  animateScene
}) {
  let turnFallbackTimer = null;
  let isTurning = false;
  const portrait = window.matchMedia("(max-width: 640px)").matches;
  const pageWidth = portrait
    ? Math.max(220, Math.min(305, window.innerWidth - 28, (window.innerHeight - 188) * 305 / 406))
    : Math.max(280, Math.min(548, (window.innerWidth - 40) / 2, (window.innerHeight - 170) * 548 / 730));
  const pageHeight = pageWidth * (portrait ? 406 / 305 : 730 / 548);
  const coverWidth = portrait ? pageWidth : pageWidth * 420 / 548;
  const coverHeight = portrait ? pageHeight : pageHeight * 560 / 730;
  const spreadWidth = portrait ? pageWidth : pageWidth * 2;
  const wrapped = document.querySelector("#wrapped");
  wrapped.style.setProperty("--page-width", `${pageWidth}px`);
  wrapped.style.setProperty("--page-height", `${pageHeight}px`);
  wrapped.style.setProperty("--cover-width", `${coverWidth}px`);
  wrapped.style.setProperty("--cover-height", `${coverHeight}px`);
  wrapped.style.setProperty("--spread-width", `${spreadWidth}px`);
  const firstStatisticIndex = scenes.findIndex((scene) => scene.name === "statistic");
  const firstMomentIndex = scenes.findIndex((scene) => scene.name === "moment");
  const physicalStories = scenes.flatMap((scene, index) => {
    const pages = Array.isArray(scene.pages) ? scene.pages : [scene.html];
    return pages.map((html, pageIndex) => {
      const sectionTitlePage = pageIndex === 0 && (
        (scene.name === "statistic" && index === firstStatisticIndex)
        || (scene.name === "moment" && index === firstMomentIndex)
        || ["games", "graveyard", "moments", "awards"].includes(scene.name)
      );
      return { storyIndex: index, html, sectionTitlePage };
    });
  });
  const backCoverPageIndex = previewOnly
    ? physicalStories.length
    : physicalStories.length + (physicalStories.length % 2) + 1;
  const storyPages = physicalStories.map((page, physicalIndex) => `
    <div class="book-page book-page--story${page.sectionTitlePage ? " book-page--section-title" : ""}" data-story-index="${page.storyIndex}" data-physical-index="${physicalIndex}" aria-label="Historia ${page.storyIndex + 1}">
      <img class="book-page__texture" src="./assets/${page.sectionTitlePage ? "pergamino.png" : "pergamino-limpio.png"}" alt="" aria-hidden="true">
      <div class="book-page__content">${page.html}</div>
    </div>`);
  const bookPages = [
    `<div class="book-page book-page--hard" data-density="hard" aria-label="Portada">${cover}</div>`,
    ...storyPages
  ];
  if (!previewOnly) {
    if (physicalStories.length % 2) {
      bookPages.push('<div class="book-page book-page--blank" aria-hidden="true"></div>');
    }
    bookPages.push(`<div class="book-page book-page--hard book-page--back" data-density="hard" aria-label="Contraportada">${backCover}</div>`);
  }
  book.innerHTML = bookPages.join("");

  const pageFlip = new window.St.PageFlip(book, {
    width: pageWidth,
    height: pageHeight,
    size: "fixed",
    minWidth: 220,
    maxWidth: 620,
    minHeight: 293,
    maxHeight: 820,
    autoSize: false,
    usePortrait: portrait,
    showCover: true,
    startPage: 0,
    drawShadow: true,
    maxShadowOpacity: 0.24,
    flippingTime: document.documentElement.dataset.motion === "reduced" ? 1 : 650,
    mobileScrollSupport: false,
    clickEventForward: true,
    disableFlipByClick: false,
    swipeDistance: 36
  });

  const birthdayStoryIndex = scenes.findIndex((scene) => scene.name === "birthday");
  let birthdayPageActive = false;
  let birthdayPlaying = false;
  let birthdaySongButton = null;
  let birthdaySongAudio = null;
  let birthdayYouTubePlayer = null;
  let birthdayYouTubeApiPromise = null;
  let communityGreetingsActive = false;

  const updateBirthdayButton = (playing) => {
    if (!birthdaySongButton) return;
    birthdaySongButton.textContent = playing ? "Pausar" : "▶ Feliz cumpleaños";
    birthdaySongButton.setAttribute("aria-pressed", String(playing));
  };

  const setBirthdayStatus = (message) => {
    const status = book.querySelector(".birthday-song-status");
    if (status) status.textContent = message;
  };

  const finishBirthdayPlayback = (message = "") => {
    if (!birthdayPlaying) {
      if (message) setBirthdayStatus(message);
      return;
    }
    birthdayPlaying = false;
    updateBirthdayButton(false);
    setBirthdayStatus(message);
    window.wrappedMusicResume?.();
  };

  const stopBirthdaySong = () => {
    if (birthdaySongAudio && !birthdaySongAudio.paused) {
      birthdaySongAudio.pause();
      birthdaySongAudio.currentTime = 0;
    }
    if (birthdayPlaying && birthdayYouTubePlayer?.stopVideo) {
      birthdayYouTubePlayer.stopVideo();
    }
    finishBirthdayPlayback();
  };

  const loadYouTubeIframeApi = () => {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (birthdayYouTubeApiPromise) return birthdayYouTubeApiPromise;

    birthdayYouTubeApiPromise = new Promise((resolve, reject) => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try {
          previousCallback?.();
        } catch (error) {
          reject(error);
          return;
        }
        if (window.YT?.Player) resolve(window.YT);
        else reject(new Error("YouTube no pudo preparar el reproductor."));
      };

      const apiUrl = "https://www.youtube.com/iframe_api";
      let script = [...document.scripts].find((item) => item.src === apiUrl);
      if (!script) {
        script = document.createElement("script");
        script.src = apiUrl;
      }
      script.addEventListener("error", () => {
        reject(new Error("No se pudo cargar el reproductor de YouTube."));
      }, { once: true });
      if (!script.isConnected) document.head.append(script);
    }).catch((error) => {
      birthdayYouTubeApiPromise = null;
      throw error;
    });

    return birthdayYouTubeApiPromise;
  };

  const playBirthdaySong = async (button) => {
    if (button.disabled || !birthdayPageActive) return;
    birthdaySongButton = button;
    if (birthdayPlaying) {
      if (birthdaySongAudio) {
        birthdaySongAudio.pause();
        birthdaySongAudio.currentTime = 0;
      } else {
        birthdayYouTubePlayer?.pauseVideo?.();
      }
      finishBirthdayPlayback();
      return;
    }

    const type = button.dataset.songType;
    window.wrappedMusicPause?.();
    birthdayPlaying = true;
    updateBirthdayButton(true);
    setBirthdayStatus("Preparando la canción…");

    if (type === "audio") {
      birthdaySongAudio = book.querySelector(".birthday-audio");
      if (!birthdaySongAudio) {
        finishBirthdayPlayback("No se encontró el archivo de audio.");
        return;
      }
      birthdaySongAudio.onended = () => finishBirthdayPlayback();
      birthdaySongAudio.onerror = () => {
        const error = new Error("No se pudo cargar el archivo de cumpleaños.");
        console.error(error);
        finishBirthdayPlayback(error.message);
      };
      try {
        await birthdaySongAudio.play();
        if (!birthdayPageActive || !birthdayPlaying) {
          birthdaySongAudio.pause();
          birthdaySongAudio.currentTime = 0;
          return;
        }
        setBirthdayStatus("");
      } catch (error) {
        console.error("No se pudo reproducir la canción de cumpleaños.", error);
        finishBirthdayPlayback("No se pudo reproducir la canción. Revisa el enlace en especiales.json.");
      }
      return;
    }

    if (type !== "youtube") {
      finishBirthdayPlayback("Configura una URL de YouTube o un archivo .mp3 en especiales.json.");
      return;
    }

    const playerContainer = book.querySelector("#birthday-youtube-player");
    if (!playerContainer) {
      finishBirthdayPlayback("No se encontró el reproductor de cumpleaños.");
      return;
    }
    try {
      await loadYouTubeIframeApi();
      if (!birthdayPageActive || !birthdayPlaying) return;
      if (birthdayYouTubePlayer) {
        birthdayYouTubePlayer.playVideo();
        return;
      }
      birthdayYouTubePlayer = new window.YT.Player(playerContainer, {
        width: "200",
        height: "200",
        videoId: button.dataset.videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          playsinline: 1,
          rel: 0
        },
        events: {
          onReady: (event) => {
            if (birthdayPageActive && birthdayPlaying) event.target.playVideo();
          },
          onStateChange: (event) => {
            const state = window.YT.PlayerState;
            if (event.data === state.PLAYING) {
              setBirthdayStatus("");
            } else if (event.data === state.PAUSED || event.data === state.ENDED) {
              finishBirthdayPlayback();
            }
          },
          onError: (event) => {
            const error = new Error(`YouTube no pudo reproducir la canción (código ${event.data}).`);
            console.error(error);
            finishBirthdayPlayback(error.message);
          }
        }
      });
    } catch (error) {
      console.error("No se pudo preparar la canción de cumpleaños.", error);
      finishBirthdayPlayback(error.message);
    }
  };

  const syncPageSize = (pageIndex) => {
    const frame = document.querySelector(".book-frame");
    const wrapper = document.querySelector(".stf__wrapper");
    const pageBlock = book.querySelector(".stf__block");
    const isOpen = pageIndex > 0 && pageIndex < backCoverPageIndex;
    const pageOffsetX = isOpen && !portrait ? (spreadWidth - coverWidth) / 2 : 0;
    const pageOffsetY = (pageHeight - coverHeight) / 2;
    if (pageBlock) {
      pageBlock.style.transition = document.documentElement.dataset.motion === "reduced"
        ? "none"
        : "transform 650ms ease";
      pageBlock.style.transform = `translate(${pageOffsetX}px, ${pageOffsetY}px)`;
    }
    if (!isOpen) {
      frame.style.width = `${coverWidth}px`;
      frame.style.height = `${coverHeight}px`;
      book.style.minWidth = `${coverWidth}px`;
      book.style.minHeight = `${coverHeight}px`;
      book.style.width = `${coverWidth}px`;
      book.style.height = `${coverHeight}px`;
      if (wrapper) {
        wrapper.style.width = `${coverWidth}px`;
        wrapper.style.height = `${coverHeight}px`;
        wrapper.style.position = "absolute";
        wrapper.style.left = "50%";
        wrapper.style.top = "0";
        wrapper.style.margin = "0";
        wrapper.style.transform = "translateX(-50%)";
      }
    } else {
      frame.style.width = `${spreadWidth}px`;
      frame.style.height = `${pageHeight}px`;
      book.style.minWidth = `${spreadWidth}px`;
      book.style.minHeight = `${pageHeight}px`;
      book.style.width = `${spreadWidth}px`;
      book.style.height = `${pageHeight}px`;
      if (wrapper) {
        wrapper.style.width = `${spreadWidth}px`;
        wrapper.style.height = `${pageHeight}px`;
        wrapper.style.position = "relative";
        wrapper.style.left = "0";
        wrapper.style.top = "0";
        wrapper.style.margin = "0 auto";
        wrapper.style.transform = "none";
      }
    }
    wrapped.classList.toggle("is-open", isOpen);
  };

  const goToPage = (target) => {
    if (isTurning) return;
    window.clearTimeout(turnFallbackTimer);
    if (pageFlip.getCurrentPageIndex() === 0 && target > 0) {
      window.wrappedMusicPlay?.();
    }
    isTurning = true;
    previousButton.disabled = true;
    nextButton.disabled = true;
    if (document.documentElement.dataset.motion === "reduced") {
      syncPageSize(target);
      pageFlip.turnToPage(target);
      isTurning = false;
      window.setTimeout(() => updateProgress(pageFlip.getCurrentPageIndex()), 100);
    } else {
      syncPageSize(target);
      pageFlip.flip(target, "top");
      turnFallbackTimer = window.setTimeout(() => {
        if (!isTurning) return;
        isTurning = false;
        updateProgress(pageFlip.getCurrentPageIndex());
      }, 1200);
    }
  };

  const updateProgress = (pageIndex) => {
    const atBackCover = !previewOnly && pageIndex >= backCoverPageIndex;
    wrapped.classList.toggle("is-back-cover", atBackCover);
    const visiblePhysicalIndices = pageFlip.getOrientation() === "portrait"
      ? [pageIndex - 1]
      : [pageIndex - 1, pageIndex];
    const activeIndices = [...new Set(visiblePhysicalIndices
      .filter((index) => index >= 0 && index < physicalStories.length)
      .map((index) => physicalStories[index].storyIndex))];
    const furthestVisible = atBackCover
      ? scenes.length - 1
      : activeIndices.length ? Math.max(...activeIndices) : -1;
    progress.replaceChildren(...scenes.map((scene, index) => {
      const segment = document.createElement("span");
      segment.className = `progress__segment${index <= furthestVisible ? " is-complete" : ""}`;
      segment.setAttribute("aria-hidden", "true");
      return segment;
    }));

    const activeIndex = activeIndices.length ? Math.min(...activeIndices) : -1;
    announcement.textContent = atBackCover
      ? backCoverTitle
      : activeIndex < 0
        ? "Portada del libro. Pulsa Abrir para comenzar."
      : `${scenes[activeIndex].title}, historia ${activeIndex + 1} de ${scenes.length}`;
    previousButton.disabled = isTurning || pageIndex === 0 || atBackCover;
    nextButton.disabled = isTurning;
    nextButton.innerHTML = atBackCover
      ? '<span class="nav-label">VOLVER A EMPEZAR</span><span aria-hidden="true">↻</span>'
      : furthestVisible === scenes.length - 1
        ? '<span class="nav-label">CERRAR LIBRO</span><span aria-hidden="true">→</span>'
      : '<span class="nav-label">SIGUIENTE</span><span aria-hidden="true">→</span>';
    nextButton.setAttribute(
      "aria-label",
      atBackCover
        ? "Volver a empezar"
        : furthestVisible === scenes.length - 1 ? "Cerrar libro" : "Siguiente historia"
    );
    syncPageSize(pageIndex);
    return activeIndices;
  };

  const visiblePhysicalIndices = () => {
    const pageIndex = pageFlip.getCurrentPageIndex();
    return pageFlip.getOrientation() === "portrait"
      ? [pageIndex - 1]
      : [pageIndex - 1, pageIndex];
  };

  const currentStoryIndices = () => updateProgress(pageFlip.getCurrentPageIndex());

  const animateVisibleStories = () => {
    const visibleIndices = currentStoryIndices();
    const greetingsAreVisible = visibleIndices.some(
      (index) => scenes[index]?.name === "community-greetings"
    );
    if (greetingsAreVisible !== communityGreetingsActive) {
      communityGreetingsActive = greetingsAreVisible;
      if (communityGreetingsActive) window.wrappedMusicPause?.();
      else window.wrappedMusicResume?.();
    }
    const birthdayIsVisible = visibleIndices.includes(birthdayStoryIndex);
    if (birthdayPageActive && !birthdayIsVisible) stopBirthdaySong();
    birthdayPageActive = birthdayIsVisible;
    if (birthdayPageActive) {
      const birthdayButton = book.querySelector(".birthday-song-button");
      if (birthdayButton?.dataset.songType === "youtube" && !window.YT?.Player) {
        loadYouTubeIframeApi().catch((error) => {
          console.error("No se pudo preparar YouTube para la canción de cumpleaños.", error);
          setBirthdayStatus("No se pudo cargar YouTube. Revisa tu conexión e inténtalo de nuevo.");
        });
      }
    }
    visiblePhysicalIndices().forEach((physicalIndex) => {
      if (physicalIndex < 0 || physicalIndex >= physicalStories.length) return;
      const physicalPage = book.querySelector(`[data-physical-index="${physicalIndex}"]`);
      if (!physicalPage) return;
      const scene = scenes[physicalStories[physicalIndex].storyIndex];
      animateScene(physicalPage, scene);
    });
    return visibleIndices;
  };

  const closeBook = () => {
    goToPage(0);
  };

  const observedControls = new WeakSet();
  const stopPageTurnOnInteractiveControls = () => {
    book.querySelectorAll("button, a, audio, [data-no-flip]").forEach((control) => {
      if (observedControls.has(control)) return;
      observedControls.add(control);
      ["pointerdown", "mousedown", "touchstart"].forEach((eventName) => {
        control.addEventListener(eventName, (event) => event.stopPropagation(), { passive: true });
      });
    });
  };

  const showGreeting = (button) => {
    greetingDialog.querySelector("#greeting-dialog-name").textContent = button.dataset.greetingName || "";
    const greetingMessage = greetingDialog.querySelector("#greeting-dialog-message");
    const greetingAudio = greetingDialog.querySelector("#greeting-dialog-audio");
    greetingAudio.pause();
    greetingAudio.removeAttribute("src");
    greetingAudio.load();
    const audioUrl = button.dataset.greetingAudio || "";
    if (audioUrl) {
      greetingMessage.textContent = "";
      greetingAudio.src = audioUrl;
      greetingAudio.setAttribute("aria-label", `Audio enviado por ${button.dataset.greetingName || "la comunidad"}`);
      greetingAudio.hidden = false;
      greetingDialog.setAttribute("aria-describedby", greetingAudio.id);
    } else {
      greetingAudio.hidden = true;
      greetingMessage.textContent = button.dataset.greetingMessage || "";
      greetingDialog.setAttribute("aria-describedby", greetingMessage.id);
    }
    greetingDialog.showModal();
    greetingMessage.scrollTop = 0;
  };

  let currentExpedienteIndex = 0;
  const showExpediente = (index) => {
    if (!Number.isInteger(index) || index < 0 || index >= expedientes.length) return;
    currentExpedienteIndex = index;
    const item = expedientes[index];
    const number = String(item.number || index + 1).padStart(2, "0");
    const title = typeof item.title === "string" && item.title.trim()
      ? item.title.trim()
      : "Título pendiente";
    const note = typeof item.note === "string" && item.note.trim()
      ? item.note.trim()
      : "Nota pendiente";
    const image = expedienteDialog.querySelector("#expediente-dialog-image");
    const lost = expedienteDialog.querySelector("#expediente-dialog-lost");

    expedienteDialog.querySelector("#expediente-dialog-number").textContent = `EXPEDIENTE ${number}`;
    expedienteDialog.querySelector("#expediente-dialog-title").textContent = title;
    expedienteDialog.querySelector("#expediente-dialog-note").textContent = note;
    image.alt = title === "Título pendiente" ? `Expediente ${number}` : title;
    image.hidden = !item.image;
    lost.hidden = Boolean(item.image);
    if (item.image) image.src = item.image;
    else image.removeAttribute("src");

    if (!expedienteDialog.open) expedienteDialog.showModal();
    expedienteDialog.classList.remove("is-opening");
    void expedienteDialog.offsetWidth;
    expedienteDialog.classList.add("is-opening");
  };

  const showAwardDiploma = (button) => {
    awardDiplomaDialog.querySelector("#award-diploma-category").textContent =
      button.dataset.awardCategory || "";
    awardDiplomaDialog.querySelector("#award-diploma-winner").textContent =
      button.dataset.awardWinner || "";
    awardDiplomaDialog.showModal();
  };

  const showSpecialImage = (button) => {
    const image = specialPosterDialog.querySelector(".special-poster-dialog__image");
    const lost = specialPosterDialog.querySelector(".special-poster-dialog__lost");
    const source = button.dataset.posterImage || button.dataset.specialImage || "";
    image.alt = button.dataset.posterAlt || button.dataset.specialAlt || "Imagen de la historia";
    specialPosterDialog.classList.toggle("is-poster", button.hasAttribute("data-special-poster"));
    image.hidden = !source;
    lost.hidden = Boolean(source);
    if (source) image.src = source;
    else image.removeAttribute("src");
    specialPosterDialog.showModal();
  };

  const stepPosterGallery = (button) => {
    const scene = button.closest(".scene--special-posters");
    const gallery = scene?.querySelector("[data-poster-gallery]");
    if (!gallery) return;
    const posters = [...gallery.querySelectorAll(".special-poster-card")];
    if (posters.length < 2) return;
    const current = Number(gallery.dataset.activePoster || 0);
    const step = Number(button.dataset.posterStep);
    const next = (current + step + posters.length) % posters.length;
    gallery.dataset.activePoster = String(next);
    posters.forEach((poster, index) => {
      const active = index === next;
      poster.classList.toggle("is-active", active);
      poster.setAttribute("aria-hidden", String(!active));
    });
    const counter = scene.querySelector(".special-posters__counter");
    if (counter) counter.textContent = `${String(next + 1).padStart(2, "0")} / ${String(posters.length).padStart(2, "0")}`;
  };

  const openLetter = () => {
    const pages = book.querySelectorAll(".scene--letter");
    if ([...pages].some((page) => page.classList.contains("is-open"))) return;
    pages.forEach((page) => {
      page.classList.add("is-open");
      page.querySelector(".letter-text").hidden = false;
      page.querySelector(".letter-open-button").hidden = true;
    });
    const paragraphs = [...book.querySelectorAll(".letter-paragraph")];
    window.gsap.set(paragraphs, { clearProps: "all", autoAlpha: 1, clipPath: "none" });
  };

  const revealAward = async (button) => {
    const award = button.closest("[data-award-page]");
    if (!award || button.disabled) return;
    button.disabled = true;

    const reducedMotion = document.documentElement.dataset.motion === "reduced";
    const winner = (button.dataset.winner || "").trim();
    const isDefined = winner && winner.toLocaleLowerCase() !== "por definir";
    const winnerMessage = award.querySelector(".award-winner");
    const finalists = [...award.querySelectorAll(".award-finalist")];

    if (!isDefined) {
      winnerMessage.textContent = "Aún es un secreto.";
      winnerMessage.hidden = false;
      if (reducedMotion) {
        winnerMessage.classList.add("is-revealed");
      } else {
        window.gsap.fromTo(winnerMessage, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 });
      }
      return;
    }

    const winnerKey = winner.toLocaleLowerCase();
    const nonWinners = finalists.filter((item) =>
      item.querySelector(".award-finalist__name").textContent.trim().toLocaleLowerCase() !== winnerKey
    );
    const showWinner = () => {
      const sparkle = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      sparkle.setAttribute("class", "award-winner__sparkle");
      sparkle.setAttribute("viewBox", "0 0 48 48");
      sparkle.setAttribute("aria-hidden", "true");
      sparkle.innerHTML = '<path d="m24 2 4.5 15.5L44 23l-15.5 4.5L24 43l-4.5-15.5L4 23l15.5-5.5Z"/><path d="m39 2 2.2 6.8L48 11l-6.8 2.2L39 20l-2.2-6.8L30 11l6.8-2.2Z"/>';
      winnerMessage.replaceChildren(document.createTextNode(winner), sparkle);
      winnerMessage.hidden = false;
      const viewAwardButton = award.querySelector(".view-award-button");
      if (viewAwardButton) {
        viewAwardButton.dataset.awardCategory =
          award.querySelector(".award-card__category").textContent.trim();
        viewAwardButton.dataset.awardWinner = winner;
        viewAwardButton.hidden = false;
      }
      document.querySelector(".book-frame").classList.add("is-celebrating");
      if (reducedMotion) {
        winnerMessage.classList.add("is-revealed");
        return;
      }
      window.gsap.fromTo(
        winnerMessage,
        { autoAlpha: 0, y: 18, scale: 0.82 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.72, ease: "back.out(1.8)" }
      );
      window.gsap.fromTo(
        sparkle,
        { autoAlpha: 0, scale: 0.55, rotation: -16 },
        { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.42, ease: "back.out(1.7)" }
      );
      window.confetti({
        particleCount: 34,
        spread: 40,
        startVelocity: 20,
        origin: { y: 0.62 },
        colors: ["#7d1520", "#b58b47", "#ead49a", "#fff5dd"],
        disableForReducedMotion: true
      });
    };
    const backdrop = document.querySelector(".storybook-backdrop");
    const impactFinalist = (item) => {
      item.classList.add("is-eliminated");
      const splatter = item.querySelector(".award-finalist__impact");
      const drips = item.querySelector(".award-finalist__drips");
      window.gsap.fromTo(
        splatter,
        { autoAlpha: 0, scale: 0.18, rotation: -12 },
        { autoAlpha: 0.78, scale: 1, rotation: 0, duration: 0.25, ease: "back.out(1.8)" }
      );
      window.gsap.fromTo(
        drips,
        { autoAlpha: 0, y: -8 },
        { autoAlpha: 0.78, y: 0, duration: 0.32, ease: "power2.in" }
      );
      window.gsap.fromTo(
        award,
        { x: 0 },
        { x: -2, duration: 0.045, repeat: 3, yoyo: true, clearProps: "x" }
      );
    };
    for (const [index, item] of nonWinners.entries()) {
      const slash = item.querySelector(".award-finalist__slash path");
      const length = slash.getTotalLength();
      window.gsap.set(slash, { strokeDasharray: length, strokeDashoffset: length });
      if (!reducedMotion) {
        window.gsap.to(backdrop, { filter: "brightness(.58)", duration: 0.08 });
      }
      await new Promise((resolve) => {
        window.gsap.to(slash, {
          strokeDashoffset: 0,
          duration: 0.3,
          ease: "power2.in",
          onComplete: resolve
        });
      });
      if (reducedMotion) {
        item.classList.add("is-eliminated");
      } else {
        impactFinalist(item);
      }
      if (index < nonWinners.length - 1) {
        await new Promise((resolve) => window.setTimeout(resolve, 180));
      }
    }

    await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 500 : 200));
    if (!reducedMotion) {
      await new Promise((resolve) => {
        window.gsap.to(backdrop, { filter: "brightness(.24)", duration: 0.1, onComplete: resolve });
      });
      await new Promise((resolve) => {
        window.gsap.to(backdrop, { filter: "brightness(1.28)", duration: 0.14, onComplete: resolve });
      });
      await new Promise((resolve) => {
        window.gsap.to(backdrop, { filter: "brightness(1)", duration: 0.1, onComplete: resolve });
      });
      window.gsap.to(award, { boxShadow: "0 0 32px rgba(184, 132, 61, .34)", duration: 0.28 });
    }
    showWinner();
  };

  book.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const openButton = event.target.closest(".book-cover__open");
    if (openButton) {
      event.preventDefault();
      window.wrappedMusicPlay?.();
      if (document.documentElement.dataset.motion !== "reduced") {
        const backdrop = document.querySelector(".storybook-backdrop");
        window.gsap.timeline()
          .to(backdrop, { filter: "brightness(.38)", duration: 0.14 })
          .to(backdrop, { filter: "brightness(1.18)", duration: 0.12 })
          .to(backdrop, { filter: "brightness(1)", duration: 0.26 });
      }
      goToPage(1);
      return;
    }
    const revealButton = event.target.closest(".reveal-button");
    if (revealButton) {
      revealAward(revealButton);
      return;
    }
    const viewAwardButton = event.target.closest(".view-award-button");
    if (viewAwardButton) {
      showAwardDiploma(viewAwardButton);
      return;
    }
    const posterStepButton = event.target.closest("[data-poster-step]");
    if (posterStepButton) {
      stepPosterGallery(posterStepButton);
      return;
    }
    const specialImageButton = event.target.closest("[data-special-poster], [data-special-image]");
    if (specialImageButton) {
      showSpecialImage(specialImageButton);
      return;
    }
    const birthdayButton = event.target.closest(".birthday-song-button");
    if (birthdayButton) {
      playBirthdaySong(birthdayButton);
      return;
    }
    const greetingButton = event.target.closest(".greeting-envelope");
    if (greetingButton) {
      greetingButton.classList.add("is-opening");
      if (document.documentElement.dataset.motion === "reduced") {
        showGreeting(greetingButton);
        return;
      }
      window.gsap.to(greetingButton.querySelector(".greeting-envelope__seal"), {
        scale: 1.35,
        rotation: 35,
        opacity: 0,
        duration: 0.22,
        onComplete: () => showGreeting(greetingButton)
      });
      return;
    }
    const expedienteButton = event.target.closest(".expediente-card");
    if (expedienteButton) {
      showExpediente(Number(expedienteButton.dataset.expedienteIndex));
      return;
    }
    const letterButton = event.target.closest(".letter-open-button");
    if (letterButton) {
      openLetter();
    }
  });
  greetingDialog.querySelector(".community-greeting-dialog__close")
    .addEventListener("click", () => greetingDialog.close());
  greetingDialog.addEventListener("click", (event) => {
    if (event.target === greetingDialog) greetingDialog.close();
  });
  greetingDialog.addEventListener("close", () => {
    const greetingAudio = greetingDialog.querySelector("#greeting-dialog-audio");
    greetingAudio.pause();
    greetingAudio.removeAttribute("src");
    greetingAudio.load();
    greetingAudio.hidden = true;
    greetingDialog.setAttribute("aria-describedby", "greeting-dialog-message");
    book.querySelector(".greeting-envelope.is-opening")?.classList.remove("is-opening");
  });
  expedienteDialog.querySelector(".expediente-dialog__close")
    .addEventListener("click", () => expedienteDialog.close());
  expedienteDialog.querySelector(".expediente-dialog__previous")
    .addEventListener("click", () => showExpediente((currentExpedienteIndex - 1 + expedientes.length) % expedientes.length));
  expedienteDialog.querySelector(".expediente-dialog__next")
    .addEventListener("click", () => showExpediente((currentExpedienteIndex + 1) % expedientes.length));
  expedienteDialog.addEventListener("click", (event) => {
    if (event.target === expedienteDialog) expedienteDialog.close();
  });
  expedienteDialog.addEventListener("close", () => {
    expedienteDialog.classList.remove("is-opening");
  });
  awardDiplomaDialog.querySelector(".award-diploma-dialog__close")
    .addEventListener("click", () => awardDiplomaDialog.close());
  awardDiplomaDialog.addEventListener("click", (event) => {
    if (event.target === awardDiplomaDialog) awardDiplomaDialog.close();
  });
  specialPosterDialog.querySelector(".special-poster-dialog__close")
    .addEventListener("click", () => specialPosterDialog.close());
  specialPosterDialog.addEventListener("click", (event) => {
    if (event.target === specialPosterDialog) specialPosterDialog.close();
  });
  specialPosterDialog.addEventListener("close", () => {
    const image = specialPosterDialog.querySelector(".special-poster-dialog__image");
    image.removeAttribute("src");
    image.hidden = true;
    specialPosterDialog.querySelector(".special-poster-dialog__lost").hidden = true;
    specialPosterDialog.classList.remove("is-poster");
  });

  const handleBookImageError = (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.matches(".book-cover__back-image")) {
      console.error("No se pudo cargar la contraportada. Comprueba que exista assets/contraportada.png.");
      image.hidden = true;
      return;
    }
    if (!image.matches(
      ".game-card__image, .expediente-image, .special-poster-image, .special-poster-dialog__image, .special-image"
    )) return;
    image.hidden = true;
    if (image.nextElementSibling) image.nextElementSibling.hidden = false;
  };
  book.addEventListener("error", handleBookImageError, true);
  expedienteDialog.addEventListener("error", handleBookImageError, true);
  specialPosterDialog.addEventListener("error", handleBookImageError, true);
  stopPageTurnOnInteractiveControls();
  const controlObserver = new MutationObserver(stopPageTurnOnInteractiveControls);
  controlObserver.observe(book, { childList: true, subtree: true });

  pageFlip.on("flip", () => {
    window.clearTimeout(turnFallbackTimer);
    isTurning = false;
    syncPageSize(pageFlip.getCurrentPageIndex());
    animateVisibleStories();
  });
  pageFlip.on("changeOrientation", () => {
    syncPageSize(pageFlip.getCurrentPageIndex());
    animateVisibleStories();
  });
  document.addEventListener("wrapped-motion-change", () => {
    pageFlip.setting.flippingTime = document.documentElement.dataset.motion === "reduced" ? 1 : 650;
    animateVisibleStories();
  });
  document.addEventListener("keydown", (event) => {
    if (awardDiplomaDialog.open) {
      if (event.key === "Escape") {
        event.preventDefault();
        awardDiplomaDialog.close();
      }
      return;
    }
    if (specialPosterDialog.open) {
      if (event.key === "Escape") {
        event.preventDefault();
        specialPosterDialog.close();
      }
      return;
    }
    if (expedienteDialog.open) {
      if (event.key === "Escape") {
        event.preventDefault();
        expedienteDialog.close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showExpediente((currentExpedienteIndex - 1 + expedientes.length) % expedientes.length);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showExpediente((currentExpedienteIndex + 1) % expedientes.length);
      }
      return;
    }
    if (event.key === "Escape" && greetingDialog.open) {
      event.preventDefault();
      greetingDialog.close();
      return;
    }
    if (greetingDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, audio, iframe, [contenteditable='true']")) return;
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      if (pageFlip.getCurrentPageIndex() === 0) {
        goToPage(1);
      }
      else nextButton.click();
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      if (isTurning) return;
      const step = pageFlip.getOrientation() === "portrait" ? 1 : 2;
      goToPage(Math.max(0, pageFlip.getCurrentPageIndex() - step));
    } else if (event.key === "Home") {
      event.preventDefault();
      closeBook();
    } else if (event.key === "End") {
      event.preventDefault();
      goToPage(physicalStories.length);
    }
  });

  pageFlip.loadFromHTML(book.querySelectorAll(".book-page"));
  stopPageTurnOnInteractiveControls();
  syncPageSize(pageFlip.getCurrentPageIndex());
  previousButton.addEventListener("click", () => {
    if (isTurning) return;
    const step = pageFlip.getOrientation() === "portrait" ? 1 : 2;
    goToPage(Math.max(0, pageFlip.getCurrentPageIndex() - step));
  });
  nextButton.addEventListener("click", () => {
    if (!previewOnly && pageFlip.getCurrentPageIndex() >= backCoverPageIndex) {
      closeBook();
      return;
    }
    const visibleIndices = currentStoryIndices();
    if (pageFlip.getCurrentPageIndex() === 0) {
      goToPage(1);
      return;
    }
    if (visibleIndices.includes(scenes.length - 1)) {
      if (previewOnly) closeBook();
      else goToPage(backCoverPageIndex);
      return;
    }
    const step = pageFlip.getOrientation() === "portrait" ? 1 : 2;
    goToPage(Math.min(pageFlip.getCurrentPageIndex() + step, physicalStories.length));
  });
  updateProgress(pageFlip.getCurrentPageIndex());
  book.classList.add("is-ready");
  animateCover?.(book);
  return { pageFlip };
}
