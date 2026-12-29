import { formatValue } from "./statistics.js";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function emptyState(message) {
  return `<div class="empty-state"><span aria-hidden="true">✧</span><p>${escapeHtml(message)}</p></div>`;
}

function safeHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, document.baseURI);
    return url.protocol === "http:" || url.protocol === "https:"
      ? escapeHtml(url.href)
      : "";
  } catch {
    return "";
  }
}

export function renderBookCover(profile) {
  return `
    <div class="book-cover book-cover--front">
      <div class="book-cover__panel">
        <img class="book-cover__image" src="./assets/portada.png" alt="${escapeHtml(profile.name)} ${escapeHtml(profile.year)}">
        <button class="book-cover__open" type="button">
          <span>Abrir</span>
        </button>
      </div>
    </div>`;
}

export function renderBookBackCover(cover = {}) {
  const image = typeof cover.image === "string" ? safeHttpUrl(cover.image) : "";
  return `
    <div class="book-cover book-cover--back">
      ${image
        ? `<img class="book-cover__back-image" src="${image}" alt="${escapeHtml(cover.alt || "Contraportada del libro")}">`
        : ""}
    </div>`;
}

export function renderWelcome(profile) {
  return `
    <article class="scene scene--welcome">
      <div class="welcome-copy">
        <p class="eyebrow page-reveal">UNA HISTORIA HECHA EN DIRECTO</p>
        <h1 class="page-reveal"><span class="stat-value" style="font-size: 50px;">${escapeHtml(profile.name)}</span><strong>WRAPPED <em>${escapeHtml(profile.year)}</em></strong></h1>
        <p class="scene-description page-reveal">${escapeHtml(profile.tagline || "")}</p>
        <span class="welcome-hint page-reveal">TU AÑO, EN PRIMERA FILA <span aria-hidden="true">↓</span></span>
      </div>
      <span class="scene-index">A YEAR IN THE MAKING</span>
    </article>`;
}

export function renderStatistic(item, index, total) {
  const numeric = typeof item.value === "number" && Number.isFinite(item.value);
  return `
    <article class="scene scene--stat">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="stat-copy">
        <p class="eyebrow page-reveal">TU AÑO EN NÚMEROS</p>
        <p class="stat-label page-reveal">${escapeHtml(item.label)}</p>
        <p class="stat-value page-reveal" ${numeric ? `data-count="${item.value}"` : ""}>${numeric ? "0" : "—"}</p>
        <p class="stat-unit page-reveal">${escapeHtml(item.unit === "º" ? "" : item.unit || "")}</p>
        <p class="scene-description page-reveal">${escapeHtml(item.description || "")}</p>
      </div>
      <div class="stat-illustration" aria-hidden="true">
        <span class="stat-illustration__flower">✿</span>
        <span class="stat-illustration__spark">✧</span>
        <span class="stat-illustration__number">${String(index + 1).padStart(2, "0")}</span>
      </div>
      <span class="scene-index">${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
    </article>`;
}

export function renderLetterPages(letter) {
  const paragraphs = typeof letter.text === "string"
    ? letter.text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
    : [];
  const splitAt = Math.ceil(paragraphs.length / 2);
  const renderParagraphs = (items) => items.map((paragraph) => `
    <p class="letter-paragraph">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("");
  const openButton = `
    <button class="letter-open-button" type="button" aria-label="Romper el sello y abrir la carta">
      <span class="letter-envelope" aria-hidden="true">
        <span class="letter-envelope__paper"></span>
        <span class="letter-envelope__flap"></span>
        <span class="letter-envelope__seal">✦</span>
      </span>
      <span class="letter-open-button__label">Tocar para abrir</span>
    </button>`;
  return [
    `
      <article class="scene scene--letter" data-letter-page="first">
        <div class="letter-copy">
          <p class="eyebrow">UNA CARTA DE TU COMUNIDAD</p>
          <h2>${escapeHtml(letter.title || "Una carta para ti")}</h2>
          ${openButton}
          <div class="letter-text eyebrow" hidden>${renderParagraphs(paragraphs.slice(0, splitAt))}</div>
        </div>
        <span class="scene-index">CARTA · 01 / 02</span>
      </article>`,
    `
      <article class="scene scene--letter scene--letter-continuation" data-letter-page="second">
        <div class="letter-copy eyebrow">
          <p class="eyebrow">CON CARIÑO, TU COMUNIDAD</p>
          ${openButton}
          <div class="letter-text eyebrow" hidden>${renderParagraphs(paragraphs.slice(splitAt))}</div>
        </div>
        <span class="scene-index">CARTA · 02 / 02</span>
      </article>`
  ];
}

export function renderLetterIntroduction(introduction) {
  return `
    <article class="scene scene--letter-introduction">
      <div class="letter-introduction__copy">
        <p class="eyebrow page-reveal">ANTES DE EMPEZAR</p>
        <h2 class="page-reveal">${escapeHtml(introduction.title || "")}</h2>
        <p class="scene-description page-reveal">${escapeHtml(introduction.text || "")}</p>
      </div>
      <span class="scene-index">ANTES DE LEER</span>
    </article>`;
}

function shuffleItems(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

export function renderGameRanking({ title, eyebrow, subtitle, games, mood }) {
  const shuffledGames = shuffleItems(games);

  return `
    <article class="scene scene--games scene--overview ${mood === "graveyard" ? "scene--graveyard" : ""}">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="section-copy">
        <p class="eyebrow page-reveal">${escapeHtml(eyebrow)}</p>
        <h2 class="page-reveal">${escapeHtml(title)}</h2>
        <p class="scene-description page-reveal">${escapeHtml(subtitle)}</p>
        ${games.length === 0 ? emptyState("Aún no hay juegos registrados en games.json.") : ""}
      </div>
      ${games.length ? `<ul class="game-overview" aria-label="Juegos mostrados en orden mezclado">${shuffledGames.map((game, index) => `
        <li class="game-overview__item page-reveal" style="--item-index: ${index}">
          <span class="game-overview__flower" aria-hidden="true">✿</span>
          <span class="game-overview__name">${escapeHtml(game.name)}</span>
        </li>`).join("")}</ul>` : ""}
      <span class="scene-index">${String(games.length).padStart(2, "0")} JUEGOS</span>
    </article>`;
}

export function renderGamePodium({ games, firstRank, pageNumber, totalPages, mood }) {
  const lastRank = firstRank + games.length - 1;
  const graveyard = mood === "graveyard";
  return `
    <article class="scene scene--podium ${graveyard ? "scene--graveyard" : ""}">
      <div class="scene-frame" aria-hidden="true"></div>
      <header class="podium-heading">
        <div>
          <p class="eyebrow page-reveal">${graveyard ? "EL CEMENTERIO GAMER" : "LOS MEJORES JUEGOS DEL AÑO"}</p>
          <h2 class="page-reveal">${graveyard ? "MENOS JUGADOS" : "TOP"} ${String(firstRank).padStart(2, "0")} — ${String(lastRank).padStart(2, "0")}</h2>
        </div>
        <span class="podium-page">${String(pageNumber).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")}</span>
      </header>
      <div class="podium-grid">${games.map((game, index) => `
        <article class="game-card page-reveal" style="--item-index: ${index}">
          <div class="game-card__info">
            <h3>${escapeHtml(game.name)}</h3>
            <div class="game-card__details">
              ${!graveyard ? `<span class="game-card__rank">TOP ${String(game.displayRank).padStart(2, "0")}</span>` : ""}
              ${game.category ? `<p class="game-card__category">${escapeHtml(game.category)}</p>` : ""}
            </div>
            <div class="game-card__stats">
              <strong>${formatValue(game.hours)} <small>h</small></strong>
              ${Number.isFinite(game.percentage) ? `<span>${formatValue(game.percentage)}% del stream</span>` : ""}
            </div>
          </div>
        </article>`).join("")}</div>
      <span class="scene-index">${String(firstRank).padStart(2, "0")} — ${String(lastRank).padStart(2, "0")}</span>
    </article>`;
}

export function renderMoment({ moment, index, total }) {
  const position = String(index + 1).padStart(2, "0");
  const url = safeHttpUrl(moment.url);
  return `
    <article class="scene scene--moment">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="moment-copy">
        <p class="eyebrow page-reveal">UN MOMENTO DEL AÑO · ${position} / ${String(total).padStart(2, "0")}</p>
        <h2 class="page-reveal">${escapeHtml(moment.moment || "Momento para recordar")}</h2>
        ${moment.description ? `<p class="scene-description page-reveal">${escapeHtml(moment.description)}</p>` : ""}
        ${url ? `<a class="moment-link page-reveal" href="${url}" target="_blank" rel="noopener noreferrer">Ver este momento <span aria-hidden="true">↗</span></a>` : ""}
      </div>
      <svg class="moment-illustration page-reveal" viewBox="0 0 280 240" aria-hidden="true">
        <path d="M29 198c37-40 64-29 98-14 40 17 66 17 123-15" fill="none" stroke="#c6a879" stroke-width="4" stroke-linecap="round"/>
        <path d="M72 181v-49h28v49m68-1v-72h30v72" fill="#f0dce9" stroke="#b68e62" stroke-width="4"/>
        <path d="m57 132 30-31 30 31m33-21 35-42 35 42" fill="#fff7ea" stroke="#b68e62" stroke-width="4" stroke-linejoin="round"/>
        <path d="m137 40 5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#ddb957"/>
        <circle cx="228" cy="53" r="7" fill="#d9a8c8"/><circle cx="48" cy="74" r="5" fill="#d9a8c8"/>
      </svg>
      <span class="scene-index">${position} / ${String(total).padStart(2, "0")}</span>
    </article>`;
}

export function renderEmptyMoments(title) {
  return `
    <article class="scene scene--moment">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="moment-copy">
        <p class="eyebrow">PAUSA EL TIEMPO</p>
        <h2>${escapeHtml(title)}</h2>
        <p class="scene-description">Aún no hay momentos registrados en moments.json.</p>
      </div>
      <span class="scene-index">00 MOMENTOS</span>
    </article>`;
}

export function renderAwardOverview({ title, eyebrow, subtitle }) {
  return `
    <article class="scene scene--awards-overview">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="section-copy">
        <p class="eyebrow page-reveal">${escapeHtml(eyebrow)}</p>
        <h2 class="page-reveal">${escapeHtml(title)}</h2>
        <p class="scene-description page-reveal">${escapeHtml(subtitle)}</p>
      </div>
      <img
        class="awards-overview__trophy page-reveal"
        src="./assets/trofeo.png"
        alt="Trofeo de Lauluphine Awards"
        decoding="async"
      >
      <span class="scene-index">LAULUPHINE AWARDS</span>
    </article>`;
}

export function renderAwardPage(award, index, total) {
  const section = typeof award.section === "string" && award.section.trim()
    ? award.section.trim()
    : "Comunidad";
  const winner = typeof award.ganador === "string" && award.ganador.trim()
    ? award.ganador.trim()
    : typeof award.person === "string" && award.person.trim()
      ? award.person.trim()
      : "Por definir";
  const finalists = Array.isArray(award.finalistas)
    ? award.finalistas.filter((name) => typeof name === "string" && name.trim())
    : [];
  const shuffledFinalists = shuffleItems(finalists);
  const winnerKey = winner.trim().toLocaleLowerCase();
  if (
    shuffledFinalists.length > 1 &&
    winnerKey !== "por definir" &&
    shuffledFinalists[0].trim().toLocaleLowerCase() === winnerKey
  ) {
    const nonWinnerIndex = shuffledFinalists.findIndex((name, finalistIndex) =>
      finalistIndex > 0 && name.trim().toLocaleLowerCase() !== winnerKey
    );
    if (nonWinnerIndex > 0) {
      [shuffledFinalists[0], shuffledFinalists[nonWinnerIndex]] =
        [shuffledFinalists[nonWinnerIndex], shuffledFinalists[0]];
    }
  }

  return `
    <article class="scene scene--award-page" data-award-page>
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="award-page__heading">
        <p class="eyebrow page-reveal">PREMIOS DE ${escapeHtml(section.toLocaleUpperCase())} · ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</p>
      </div>
      <div class="award-card page-reveal">
        <span class="award-card__flower" aria-hidden="true">✿</span>
        <p class="award-card__category">${escapeHtml(award.category || "")}</p>
        ${award.description ? `<p class="award-card__description">${escapeHtml(award.description)}</p>` : ""}
        ${shuffledFinalists.length ? `<ul class="award-finalists" aria-label="Finalistas">${shuffledFinalists.map((name) => `
          <li class="award-finalist">
            <span class="award-finalist__name">${escapeHtml(name)}</span>
            <span class="award-finalist__strike" aria-hidden="true">
              <svg class="award-finalist__slash" viewBox="0 0 300 32" preserveAspectRatio="none">
                <path d="M3 20C26 10 36 24 58 16S91 8 113 17s33 4 55-3 36 10 59 3 44 0 70-8"/>
              </svg>
              <svg class="award-finalist__impact" viewBox="0 0 54 44">
                <path d="M24 22 19 5l9 11 9-10-3 15 15-3-13 9 9 10-16-5-5 11-3-14-15 5 10-11-12-8Z"/>
                <circle cx="6" cy="8" r="2"/><circle cx="46" cy="7" r="1.5"/><circle cx="47" cy="35" r="2"/>
              </svg>
              <svg class="award-finalist__drips" viewBox="0 0 30 34">
                <path d="M9 1C9 1 4 9 4 13a5 5 0 0 0 10 0C14 9 9 1 9 1ZM23 9c0 0-4 6-4 9a4 4 0 0 0 8 0c0-3-4-9-4-9Z"/>
              </svg>
            </span>
          </li>`).join("")}</ul>` : ""}
        <p class="award-winner" aria-live="polite" hidden></p>
          <button class="view-award-button" type="button" hidden>Ver Premio</button>
        <button class="reveal-button" type="button" data-winner="${escapeHtml(winner)}">
          <span aria-hidden="true">✧</span> Revelar
        </button>
      </div>
      <span class="scene-index">${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
    </article>`;
}

export function renderCommunityGreetingGroup({ greetings, page, totalPages }) {
  const firstGreeting = (page - 1) * 5 + 1;
  const lastGreeting = firstGreeting + greetings.length - 1;
  return `
    <article class="scene scene--greetings">
      <div class="scene-frame" aria-hidden="true"></div>
      <header class="greetings-heading">
        <div>
          <p class="eyebrow page-reveal">PALABRAS QUE NOS ACOMPAÑAN</p>
          <h2 class="page-reveal">Saludos de la comunidad</h2>
        </div>
        <span class="greetings-heading__counter">${String(page).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")}</span>
      </header>
      <div class="greeting-grid">
        ${greetings.map((item, index) => `
          <button
            class="greeting-envelope page-reveal"
            type="button"
            aria-haspopup="dialog"
            aria-label="Abrir saludo de ${escapeHtml(item.name || "la comunidad")}"
            data-greeting-name="${escapeHtml(item.name || "Comunidad")}"
            data-greeting-message="${escapeHtml(item.message || "")}"
            style="--item-index: ${index}"
          >
            <span class="greeting-envelope__flap" aria-hidden="true"></span>
            <span class="greeting-envelope__name">${escapeHtml(item.name || "Comunidad")}</span>
            <span class="greeting-envelope__seal" aria-hidden="true">✦</span>
          </button>`).join("")}
      </div>
      <span class="scene-index">${String(firstGreeting).padStart(2, "0")} — ${String(lastGreeting).padStart(2, "0")} SALUDOS</span>
    </article>`;
}

export function renderCommunityThanks(greetings) {
  const names = [];
  const seen = new Set();
  greetings.forEach(({ name }) => {
    if (typeof name !== "string" || !name.trim()) return;
    const normalized = name.trim().toLocaleLowerCase();
    if (seen.has(normalized)) return;
    seen.add(normalized);
    names.push(name.trim());
  });

  const splitAt = Math.ceil(names.length / 2);
  const pages = [
    {
      eyebrow: "A TODA MI COMUNIDAD",
      title: "Gracias por estar<br><span>conmigo.</span>",
      description: "Cada directo fue especial porque lo compartimos.",
      names: names.slice(0, splitAt)
    },
    {
      eyebrow: "LAS FIRMAS DE ESTE AÑO",
      title: "Este año también<br><span>lo hicimos juntos.</span>",
      description: "Cada nombre guarda un momento que hizo especial esta historia.",
      names: names.slice(splitAt)
    }
  ];

  return pages.map((page, pageIndex) => `
    <article class="scene scene--community-thanks">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="community-thanks__copy">
        <p class="eyebrow page-reveal">${page.eyebrow}</p>
        <h2 class="page-reveal">${page.title}</h2>
        <p class="scene-description page-reveal">${page.description}</p>
        <p class="community-thanks__signature-label page-reveal">FIRMAS DEL CHAT · 0${pageIndex + 1}/02</p>
        <ul class="community-thanks__names" aria-label="Firmas de la comunidad, página ${pageIndex + 1} de 2">
          ${page.names.map((name, index) => `
            <li class="page-reveal" style="--item-index: ${index}; --signature-rotation: ${index % 2 ? "1.2deg" : "-1.2deg"}">${escapeHtml(name)}</li>`).join("")}
        </ul>
      </div>
      <span class="scene-index">GRACIAS, CHAT · 0${pageIndex + 1} / 02</span>
    </article>`);
}

export function renderSpecialPosters({ title, posters, page, totalPages }) {
  const pagePosters = posters.map((poster) => ({
    image: typeof poster?.image === "string" ? safeHttpUrl(poster.image) : "",
    alt: typeof poster?.alt === "string" && poster.alt.trim()
      ? poster.alt.trim()
      : "Póster de la mansión"
  }));

  return `
    <article class="scene scene--special-posters">
      <div class="scene-frame" aria-hidden="true"></div>
      <header class="special-page-heading">
        <p class="eyebrow page-reveal">ARCHIVOS DE LA COMUNIDAD</p>
        <h2 class="page-reveal">${escapeHtml(title)}</h2>
      </header>
      <div class="special-posters__gallery" data-poster-gallery data-active-poster="0">
        ${pagePosters.map((poster, index) => `
          <button
            class="special-poster-card${index === 0 ? " is-active" : ""} page-reveal"
            type="button"
            data-special-poster
            data-no-flip
            data-poster-image="${poster.image}"
            data-poster-alt="${escapeHtml(poster.alt)}"
            aria-label="Ampliar póster ${index + 1}"
            aria-hidden="false"
            style="--item-index: ${index}"
          >
            ${poster.image
              ? `<img class="special-poster-image" src="${poster.image}" alt="" loading="lazy" decoding="async"><span class="special-poster-card__lost" hidden>Archivo perdido</span>`
              : `<span class="special-poster-card__lost">Archivo perdido</span>`}
          </button>`).join("")}
      </div>
      ${pagePosters.length > 1 ? `
        <nav class="special-posters__controls" aria-label="Pósteres de esta página">
          <button type="button" data-poster-step="-1" data-no-flip aria-label="Póster anterior">←</button>
          <span class="special-posters__counter" aria-live="polite">01 / ${String(pagePosters.length).padStart(2, "0")}</span>
          <button type="button" data-poster-step="1" data-no-flip aria-label="Póster siguiente">→</button>
        </nav>` : ""}
      <span class="scene-index">${String(page).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")}</span>
    </article>`;
}

function getBirthdaySongDetails(value) {
  if (typeof value !== "string" || !value.trim()) {
    return { type: "missing", url: "", videoId: "" };
  }

  try {
    const url = new URL(value, document.baseURI);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { type: "unsupported", url: "", videoId: "" };
    }
    const hostname = url.hostname.toLocaleLowerCase();
    let videoId = "";
    if (hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (hostname === "youtube.com" || hostname.endsWith(".youtube.com")) {
      videoId = url.searchParams.get("v") || url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1] || "";
    }
    if (/^[A-Za-z0-9_-]{6,}$/.test(videoId)) {
      return { type: "youtube", url: url.href, videoId };
    }
    if (url.pathname.toLocaleLowerCase().endsWith(".mp3")) {
      return { type: "audio", url: url.href, videoId: "" };
    }
  } catch {
    return { type: "unsupported", url: "", videoId: "" };
  }
  return { type: "unsupported", url: "", videoId: "" };
}

export function renderBirthdaySpecial(birthday, page, totalPages) {
  const portrait = birthday.portrait || {};
  const cake = birthday.cake || {};
  const portraitUrl = typeof portrait.image === "string" ? safeHttpUrl(portrait.image) : "";
  const cakeUrl = typeof cake.image === "string" ? safeHttpUrl(cake.image) : "";
  const song = getBirthdaySongDetails(birthday.cancionUrl);
  const songMessage = song.type === "missing"
    ? "Agrega una URL de YouTube o un archivo .mp3 en cancionUrl para activar la canción."
    : song.type === "unsupported"
      ? "Usa una URL de YouTube o un archivo .mp3 en cancionUrl."
      : "";

  return `
    <article class="scene scene--birthday" data-birthday-page>
      <div class="scene-frame" aria-hidden="true"></div>
      <p class="eyebrow page-reveal">UN DÍA PARA CELEBRAR</p>
      <h2 class="page-reveal">${escapeHtml(birthday.title || "¡Feliz cumpleaños!")}</h2>
      <div class="birthday-special__images">
        <figure class="birthday-special__image-wrap">
          ${portraitUrl
            ? `<img class="birthday-special__image special-image" src="${portraitUrl}" alt="${escapeHtml(portrait.alt || "Retrato de cumpleaños")}" loading="lazy" decoding="async"><span class="special-image__lost" hidden>Archivo perdido</span>`
            : `<span class="special-image__lost">Archivo perdido</span>`}
        </figure>
        <figure class="birthday-special__image-wrap birthday-special__image-wrap--cake">
          ${cakeUrl
            ? `<img class="birthday-special__image special-image" src="${cakeUrl}" alt="${escapeHtml(cake.alt || "Pastel de cumpleaños")}" loading="lazy" decoding="async"><span class="special-image__lost" hidden>Archivo perdido</span>`
            : `<span class="special-image__lost">Archivo perdido</span>`}
        </figure>
      </div>
      <p class="birthday-special__message page-reveal">${escapeHtml(birthday.message || "")}</p>
      <button
        class="birthday-song-button"
        type="button"
        data-song-type="${song.type}"
        data-song-url="${escapeHtml(song.url)}"
        data-video-id="${escapeHtml(song.videoId)}"
        aria-pressed="false"
        ${song.type === "missing" || song.type === "unsupported" ? "disabled" : ""}
      >▶ Feliz cumpleaños</button>
      <div class="birthday-special__media">
        ${song.type === "youtube"
          ? '<div class="birthday-youtube-player" id="birthday-youtube-player" data-no-flip aria-hidden="true"></div>'
          : ""}
        ${song.type === "audio"
          ? `<audio class="birthday-audio" src="${escapeHtml(song.url)}" preload="none" data-no-flip></audio>`
          : ""}
      </div>
      <p class="birthday-song-status" role="status" aria-live="polite">${escapeHtml(songMessage)}</p>
      <span class="scene-index">${String(page).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")} · CUMPLEAÑOS</span>
    </article>`;
}

export function renderAchievementSpecial(achievement, page, totalPages) {
  const image = typeof achievement.image === "string" ? safeHttpUrl(achievement.image) : "";
  return `
    <article class="scene scene--achievement">
      <div class="scene-frame" aria-hidden="true"></div>
      <p class="eyebrow page-reveal">NUEVO LOGRO</p>
      <h2 class="page-reveal">${escapeHtml(achievement.title || "Logro desbloqueado")}</h2>
      <div class="achievement-special__plaque-wrap">
        ${image
          ? `<img class="achievement-special__plaque special-image" src="${image}" alt="${escapeHtml(achievement.alt || "Placa de logro")}" loading="lazy" decoding="async"><span class="special-image__lost" hidden>Archivo perdido</span>`
          : `<span class="special-image__lost">Archivo perdido</span>`}
      </div>
      <p class="achievement-special__message page-reveal">${escapeHtml(achievement.message || "")}</p>
      <span class="scene-index">${String(page).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")} · LOGRO</span>
    </article>`;
}

export function renderNewYearSpecial(newYear, page, totalPages) {
  return `
    <article class="scene scene--new-year" data-new-year-page>
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="new-year__sparkles" aria-hidden="true">
        <span class="new-year__sparkle">✦</span>
        <span class="new-year__sparkle">✧</span>
        <span class="new-year__sparkle">✦</span>
        <span class="new-year__sparkle">✧</span>
        <span class="new-year__sparkle">✦</span>
      </div>
      <div class="new-year__content">
        <p class="eyebrow page-reveal">UN NUEVO COMIENZO</p>
        <h2 class="page-reveal">${escapeHtml(newYear.title || "¡Feliz 2027!")}</h2>
        <p class="new-year__message page-reveal">${escapeHtml(newYear.message || "")}</p>
      </div>
      <span class="scene-index">${String(page).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")} · NUEVO AÑO</span>
    </article>`;
}

export function renderExpedientes({ title, subtitle, items }) {
  return `
    <article class="scene scene--expedientes">
      <div class="scene-frame" aria-hidden="true"></div>
      <header class="expedientes-heading">
        <h2 class="page-reveal">${escapeHtml(title || "Archivos del 2026")}</h2>
        <p class="scene-description page-reveal">${escapeHtml(subtitle || "")}</p>
      </header>
      <div class="expedientes-grid" role="group" aria-label="Tablero de evidencias">
        <svg class="expedientes-board__threads" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
          <path d="M100 90C260 50 340 150 500 88S740 50 900 92M190 400C350 350 620 450 810 390M240 90C330 260 650 260 760 90"/>
        </svg>
        ${items.map((item, index) => {
          const number = String(item.number || index + 1).padStart(2, "0");
          const label = `Expediente ${number}`;
          const image = typeof item.image === "string" ? item.image.trim() : "";
          return `
            <button class="expediente-card page-reveal" type="button" data-expediente-index="${index}" data-no-flip aria-label="Abrir ${label}">
              <span class="expediente-folder">
                <span class="expediente-photo">
                  ${image ? `<img class="expediente-image" src="${escapeHtml(image)}" alt="${escapeHtml(item.title || label)}">` : ""}
                  <span class="expediente-photo__lost"${image ? " hidden" : ""}>Archivo perdido</span>
                  <span class="expediente-photo__clip" aria-hidden="true"></span>
                </span>
                <span class="expediente-card__label">${label}</span>
              </span>
            </button>`;
        }).join("")}
      </div>
      <span class="scene-index">${String(items.length).padStart(2, "0")} ARCHIVOS</span>
    </article>`;
}

export function renderCurrentFollowers(currentFollowers) {
  const platforms = Array.isArray(currentFollowers.platforms) ? currentFollowers.platforms : [];
  return `
    <article class="scene scene--social-growth">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="section-copy">
        <p class="eyebrow page-reveal">Y SEGUIMOS CRECIENDO</p>
        <h2 class="page-reveal">${escapeHtml(currentFollowers.title || "Así estamos hoy")}</h2>
        <p class="scene-description page-reveal">${escapeHtml(currentFollowers.message || "Y creciendo.")}</p>
      </div>
      <div class="social-growth__cards">
        ${platforms.map((platform, index) => `
          <div class="social-growth__card page-reveal" style="--item-index: ${index}">
            <span>${escapeHtml(platform.name || "")}</span>
            <strong>${escapeHtml(platform.value || "")}</strong>
            <small>seguidores</small>
          </div>`).join("")}
      </div>
      <span class="scene-index">HOY · ${String(platforms.length).padStart(2, "0")} COMUNIDADES</span>
    </article>`;
}

export function renderFinal(profile, statistics, games) {
  const followerTotal = statistics.items.find((item) => item.id === "followers");
  const hoursTotal = statistics.items.find((item) => item.id === "stream-hours");
  return `
    <article class="scene scene--final">
      <div class="scene-frame" aria-hidden="true"></div>
      <div class="final-copy">
        <p class="eyebrow page-reveal">FIN DEL RECAP · EL COMIENZO DE OTRA HISTORIA</p>
        <h2 class="page-reveal">Gracias por<br><span>cada momento.</span></h2>
        <p class="scene-description page-reveal">${escapeHtml(profile.name)} · ${escapeHtml(profile.year)}</p>
        <div class="final-stats">
          ${followerTotal ? `<span class="page-reveal"><strong>${formatValue(followerTotal.value)}</strong><small>nuevos follows</small></span>` : ""}
          ${hoursTotal ? `<span class="page-reveal"><strong>${formatValue(hoursTotal.value)}</strong><small>horas en directo</small></span>` : ""}
          <span class="page-reveal"><strong>${formatValue(games.length)}</strong><small>juegos registrados</small></span>
        </div>
      </div>
      <span class="scene-index">GG WP</span>
    </article>`;
}
