import { loadWrappedData } from "./dataLoader.js";
import {
  addDecorations,
  animateCover,
  animateScene,
  configureMotionToggle
} from "./animations.js";
import { getLeastPlayedGames, getRankedGames } from "./statistics.js";
import {
  renderAwardOverview,
  renderAwardPage,
  renderBookBackCover,
  renderBookCover,
  renderBirthdaySpecial,
  renderCommunityGreetingGroup,
  renderCommunityThanks,
  renderCurrentFollowers,
  renderFinal,
  renderGamePodium,
  renderGameRanking,
  renderEmptyMoments,
  renderExpedientes,
  renderLetterIntroduction,
  renderLetterPages,
  renderMoment,
  renderAchievementSpecial,
  renderNewYearSpecial,
  renderSpecialPosters,
  renderStatistic,
  renderWelcome
} from "./components.js";
import { createNavigation } from "./navigation.js";

const book = document.querySelector("#book");
configureMotionToggle(document.querySelector("#motion-toggle"));
addDecorations(document.querySelector("#ambient-decoration"));

function appendGameSection(scenes, games, mood) {
  const graveyard = mood === "graveyard";
  const title = graveyard ? "El cementerio gamer" : "Los juegos";
  const gamesPerPage = 4;
  scenes.push({
    name: graveyard ? "graveyard" : "games",
    title,
    html: renderGameRanking({
      title,
      eyebrow: graveyard ? "JUEGOS QUE ESPERAN SU REGRESO" : "LOS MEJORES JUEGOS DEL AÑO",
      subtitle: graveyard
        ? "Nombres dispersos que esperan una segunda oportunidad; sus posiciones llegan después."
        : "Aquí los nombres se mezclan; sus posiciones se revelan en las siguientes historias.",
      games,
      mood
    })
  });

  const totalPages = Math.ceil(games.length / gamesPerPage);
  for (let offset = 0; offset < games.length; offset += gamesPerPage) {
    const group = games.slice(offset, offset + gamesPerPage);
    const firstRank = offset + 1;
    const lastRank = firstRank + group.length - 1;
    scenes.push({
      name: graveyard ? "graveyard-podium" : "game-podium",
      title: `${graveyard ? "Menos jugados" : "Top"} ${firstRank} a ${lastRank}`,
      html: renderGamePodium({
        games: group,
        firstRank,
        pageNumber: Math.floor(offset / gamesPerPage) + 1,
        totalPages,
        mood
      })
    });
  }
}

function appendAwardSection(scenes, awards) {
  if (!awards.length) {
    scenes.push({
      name: "awards",
      title: "Premios de la comunidad",
      html: renderAwardOverview({
        title: "Premios de la comunidad",
        eyebrow: "LAULUPHINE AWARDS",
        subtitle: "Aún no hay premios definidos en assets/premios.csv."
      })
    });
    return;
  }

  const sections = new Map();
  awards.forEach((award) => {
    const section = award.section.trim();
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push(award);
  });

  let awardOffset = 0;
  sections.forEach((sectionAwards, section) => {
    scenes.push({
      name: "awards",
      title: section,
      html: renderAwardOverview({
        title: section,
        eyebrow: "PREMIOS DE LA COMUNIDAD",
        subtitle: "La ceremonia de esta sección empieza aquí."
      })
    });

    for (let offset = 0; offset < sectionAwards.length; offset += 2) {
      const group = sectionAwards.slice(offset, offset + 2);
      scenes.push({
        name: "award-group",
        title: `${section} · premios ${offset + 1} a ${offset + group.length}`,
        pages: group.map((award, index) =>
          renderAwardPage(award, awardOffset + offset + index, awards.length)
        )
      });
    }
    awardOffset += sectionAwards.length;
  });
}

function appendCommunityGreetings(scenes, greetings) {
  const totalPages = Math.ceil(greetings.length / 5);
  for (let offset = 0; offset < greetings.length; offset += 5) {
    const group = greetings.slice(offset, offset + 5);
    const page = Math.floor(offset / 5) + 1;
    scenes.push({
      name: "community-greetings",
      title: `Saludos de la comunidad ${page}`,
      html: renderCommunityGreetingGroup({ greetings: group, page, totalPages })
    });
  }
}

function appendMomentScenes(scenes, title, moments) {
  if (moments.length === 0) {
    scenes.push({
      name: "moments",
      title,
      html: renderEmptyMoments(title)
    });
    return;
  }

  moments.forEach((moment, index) => {
    const position = index + 1;
    scenes.push({
      name: "moment",
      title: moment.moment || `Momento ${position}`,
      html: renderMoment({ moment, index, total: moments.length })
    });
  });
}

function appendSpecialScenes(scenes, specials) {
  const mansion = specials.mansion || {};
  const posters = Array.isArray(mansion.posters) ? mansion.posters : [];
  const posterPages = Math.ceil(posters.length / 2);
  const hasBirthday = Boolean(specials.birthday);
  const hasAchievement = Boolean(specials.achievement);
  const hasNewYear = Boolean(specials.newYear);
  const totalPages = posterPages + Number(hasBirthday) + Number(hasAchievement) + Number(hasNewYear);
  let pageNumber = 0;
  for (let offset = 0; offset < posters.length; offset += 2) {
    pageNumber += 1;
    scenes.push({
      name: "special-posters",
      title: `${mansion.title || "Mensajes desde la mansión"} · ${pageNumber} / ${totalPages}`,
      html: renderSpecialPosters({
        title: mansion.title || "Mensajes desde la mansión",
        posters: posters.slice(offset, offset + 2),
        page: pageNumber,
        totalPages
      })
    });
  }

  if (hasBirthday) {
    pageNumber += 1;
    scenes.push({
      name: "birthday",
      title: specials.birthday.title || "¡Feliz cumpleaños!",
      html: renderBirthdaySpecial(specials.birthday, pageNumber, totalPages)
    });
  }

  if (hasAchievement) {
    pageNumber += 1;
    scenes.push({
      name: "achievement",
      title: specials.achievement.title || "Logro desbloqueado",
      html: renderAchievementSpecial(specials.achievement, pageNumber, totalPages)
    });
  }

  if (hasNewYear) {
    pageNumber += 1;
    scenes.push({
      name: "new-year",
      title: specials.newYear.title || "¡Feliz 2027!",
      html: renderNewYearSpecial(specials.newYear, pageNumber, totalPages)
    });
  }
}

function buildScenes(data) {
  const scenes = [{
    name: "welcome",
    title: `Lauluphine Wrapped ${data.profile.year}`,
    html: renderWelcome(data.profile)
  }];

  scenes.push({
    name: "letter-introduction",
    title: data.letter.introduction.title,
    html: renderLetterIntroduction(data.letter.introduction)
  });

  scenes.push({
    name: "letter",
    title: data.letter.title || "Una carta para ti",
    pages: renderLetterPages(data.letter)
  });

  const statistics = Array.isArray(data.statistics.items) ? data.statistics.items : [];
  statistics.forEach((item, index) => scenes.push({
    name: "statistic",
    title: item.label,
    html: renderStatistic(item, index, statistics.length)
  }));

  const games = Array.isArray(data.games.games) ? data.games.games : [];
  appendGameSection(scenes, getRankedGames(games).slice(0, 10));
  appendGameSection(scenes, getLeastPlayedGames(games, 10), "graveyard");

  appendMomentScenes(
    scenes,
    data.moments.title || "Momentos para recordar",
    Array.isArray(data.moments.items) ? data.moments.items : []
  );

  appendAwardSection(
    scenes,
    Array.isArray(data.awards.items) ? data.awards.items : []
  );

  const greetings = Array.isArray(data.community.greetings)
    ? data.community.greetings
    : [];
  appendCommunityGreetings(scenes, greetings);

  const currentFollowers = data.statistics.currentFollowers;
  if (currentFollowers && Array.isArray(currentFollowers.platforms) && currentFollowers.platforms.length) {
    scenes.push({
      name: "social-growth",
      title: currentFollowers.title || "Así estamos hoy",
      html: renderCurrentFollowers(currentFollowers)
    });
  }

  scenes.push({
    name: "final",
    title: "Gracias por cada momento",
    html: renderFinal(data.profile, data.statistics, games)
  });
  const expedientes = Array.isArray(data.expedientes.items) ? data.expedientes.items : [];
  scenes.push({
    name: "expedientes",
    title: data.expedientes.title || "Archivos del 2026",
    html: renderExpedientes({
      title: data.expedientes.title,
      subtitle: data.expedientes.subtitle,
      items: expedientes
    })
  });
  if (greetings.length) {
    scenes.push({
      name: "community-thanks",
      title: "Gracias por estar conmigo",
      pages: renderCommunityThanks(greetings)
    });
  }
  appendSpecialScenes(scenes, data.specials);
  return scenes;
}

function errorMessage(error) {
  console.error(error);
  const state = document.createElement("div");
  state.className = "error-state";
  state.setAttribute("role", "alert");
  const title = document.createElement("h1");
  title.textContent = "No pudimos preparar el Wrapped";
  const errorText = document.createElement("p");
  errorText.textContent = String(error?.message || "Ocurrió un error al cargar los datos.");
  const help = document.createElement("p");
  help.textContent = "Comprueba que los archivos JSON y CSV estén disponibles y abre el proyecto mediante un servidor estático.";
  state.append(title, errorText, help);
  book.replaceChildren(state);
}

function configureMusic(url) {
  if (typeof url !== "string" || !url.trim()) return;
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  if (youtubeMatch) {
    const videoId = youtubeMatch[1];
    const container = document.querySelector("#music-control");
    container.innerHTML = '<div id="wrapped-youtube-player" aria-label="Música de fondo"></div>';
    window.wrappedMusicReady = false;
    window.wrappedMusicPlay = () => {
      if (window.wrappedYouTubePlayer?.playVideo) {
        window.wrappedYouTubePlayer.unMute?.();
        window.wrappedYouTubePlayer.setVolume?.(35);
        window.wrappedYouTubePlayer.playVideo();
      }
    };
    window.wrappedMusicPause = () => window.wrappedYouTubePlayer?.pauseVideo?.();
    window.wrappedMusicResume = () => window.wrappedMusicPlay?.();
    window.onYouTubeIframeAPIReady = () => {
      window.wrappedYouTubePlayer = new window.YT.Player("wrapped-youtube-player", {
        width: "1",
        height: "1",
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          loop: 1,
          playlist: videoId,
          mute: 1,
          playsinline: 1
        },
        events: {
          onReady: (event) => {
            window.wrappedMusicReady = true;
            event.target.mute();
            event.target.playVideo();
          }
        }
      });
    };
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    document.head.append(api);
    return;
  }

  const audio = document.createElement("audio");
  audio.src = url;
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.35;
  audio.controls = true;
  audio.setAttribute("aria-label", "Música de fondo");
  document.querySelector("#music-control").append(audio);
  window.wrappedMusicPlay = () => {
    audio.play().catch((error) => console.error("No se pudo reproducir la música de fondo.", error));
  };
  window.wrappedMusicPause = () => audio.pause();
  window.wrappedMusicResume = () => window.wrappedMusicPlay?.();
  audio.play().catch((error) => console.error("No se pudo iniciar la música de fondo.", error));
}

try {
  if (!window.St?.PageFlip || !window.gsap || !window.confetti) {
    throw new Error("No se pudieron cargar las bibliotecas visuales necesarias.");
  }

  const data = await loadWrappedData();
  document.title = `${data.profile.name} Wrapped ${data.profile.year}`;
  document.querySelector("#brand-name").textContent = data.profile.name.toUpperCase();
  document.querySelector("#brand-year").textContent = data.profile.year;
  configureMusic(data.profile.musicUrl);

  const scenes = buildScenes(data);
  document.querySelector("#wrapped").classList.add("design-preview");
  createNavigation({
    scenes,
    book,
    cover: renderBookCover(data.profile),
    backCover: renderBookBackCover(data.specials.closingCover),
    backCoverTitle: data.specials.closingTitle,
    previewOnly: false,
    progress: document.querySelector("#progress"),
    previousButton: document.querySelector("#previous"),
    nextButton: document.querySelector("#next"),
    announcement: document.querySelector("#scene-announcement"),
    greetingDialog: document.querySelector("#greeting-dialog"),
    specialPosterDialog: document.querySelector("#special-poster-dialog"),
    expedienteDialog: document.querySelector("#expediente-dialog"),
    awardDiplomaDialog: document.querySelector("#award-diploma-dialog"),
    expedientes: Array.isArray(data.expedientes.items) ? data.expedientes.items : [],
    animateCover,
    animateScene
  });
} catch (error) {
  errorMessage(error);
}
