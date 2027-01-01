(() => {
  "use strict";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const params = new URLSearchParams(location.search);
  const introMode = params.get("intro");
  const body = document.body;
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  const menu = document.getElementById("menu");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const poster = document.querySelector("[data-poster]");
  const heroImage = document.querySelector("[data-hero-image]");
  const couple = document.querySelector("[data-couple]");
  const city = document.querySelector("[data-city]");

  const I18N = {
    es: {
      banner: "PRÓXIMAMENTE",
      close: "Cerrar",
      editionLine: "Todo el mapa, todas las historias y el atardecer completo.",
      editionTitle: "Edición especial",
      explore: "Explorar →",
      exploreMore: "Explorar más →",
      extraLabel: "Contenido adicional",
      eyetape: "Cinta",
      galleryTitle: "La galería",
      glanceTitle: "Un vistazo más a fondo",
      mediaTitle: "Media y arte",
      menu: "Menú",
      menuTitle: "VII",
      motion: "Movimiento",
      motionFull: "Completo",
      motionOff: "Reducido",
      musicTitle: "Radio, banda sonora y música",
      navCast: "Personajes",
      navEdition: "Edición especial",
      navHome: "Inicio",
      navMedia: "Media",
      navMusic: "Música",
      navNews: "Novedades",
      navOnly: "Solo en Oklahoma",
      navPlaces: "Lugares",
      navShots: "Capturas",
      navStory: "Oklahoma City",
      navTrailer: "Tráiler",
      navWatch: "Ver",
      neonLine: "Misiones, trajes y una radio que no apaga el centro.",
      neonTitle: "Paquete noches de neón",
      wait: "Lista de espera privada ↗", waitTitle: "Lista de espera privada", notify: "Unirme a la lista",
      play: "Reproducir",
      pause: "Pausar",
      mute: "Silenciar",
      unmute: "Activar sonido",
      progress: "Progreso",
      reserve: "Reservar ahora",
      seeAll: "Ver todo →",
      seeMore: "Ver más →",
      soon: "1 ene 2027",
      soonToast: "1 ene 2027. Esta sección se publicará aquí.",
      trailerLede: "Mientras llega el tráiler, puedes reproducir este recorte animado de la portada.",
      welcome: "Bienvenido a Oklahoma City",
      privacy: "Aviso de privacidad",
      cookies: "Cookies",
      legal: "Legal",
      clubTitle: "Beneficios del VII Club",
      clubLine: "Una membresía de fan inventada: avisos, fondos y un rincón para quienes siguen la página.",
      clubBenefits: "Ver beneficios →",
      radioTitle: "Emisoras de Oklahoma",
      formName: "Tu nombre",
      formEmail: "Tu correo",
      send: "Enviar",
      newsBoxTitle: "Recibe las noticias de VII",
      newsBoxNote: "Solo se guarda en este dispositivo. No es un boletín oficial.",
      formNote: "Usaremos tu correo para confirmar tu registro y avisarte si hay acceso a VII. Unirte no garantiza una invitación ni sustituye tu código de reserva.",
      soonLede: "1 de enero de 2027 · 1:00 a. m. · CDMX",
      news1: "La página de fan ya muestra su primer cartel al atardecer",
      news2: "Así imaginamos las noches del centro, sin sirenas de verdad",
      news3: "De Oklahoma City a Tulsa por la Ruta 66",
      merchTitle: "Ropa, coleccionables y más",
      boxTitle: "La colección Oklahoma",
      shop: "Tienda",
      featuredNews: "Noticias destacadas",
      launch: "Lanzamiento",
      wallLede: "Un muro abierto de la comunidad de fans. No es un canal oficial.",
      wallName: "Nombre (opcional)",
      wallText: "¿Qué quieres contar?",
      wallPublish: "Publicar",
      wallEmpty: "Todavía no hay novedades. Sé el primero en escribir.",
      wallWait: "Espera 10 segundos antes de publicar otra vez.",
      wallError: "No se pudo publicar. Revisa el texto (hasta 280 caracteres) e inténtalo de nuevo.",
      wallOk: "Publicado. Ya está en el muro.",
      catGeneral: "General",
      catArte: "Arte",
      catMusica: "Música",
      catComunidad: "Comunidad",
      catRumor: "Rumor",
      skipTo: "Bajar al tráiler"
    },
    en: {
      banner: "COMING SOON",
      close: "Close",
      editionLine: "The full map, every story, and the complete sunset.",
      editionTitle: "Special edition",
      explore: "Explore →",
      exploreMore: "Explore more →",
      extraLabel: "Extra content",
      eyetape: "Tape",
      galleryTitle: "The gallery",
      glanceTitle: "A closer look",
      mediaTitle: "Media and art",
      menu: "Menu",
      menuTitle: "VII",
      motion: "Motion",
      motionFull: "Full",
      motionOff: "Reduced",
      musicTitle: "Radio, score and music",
      navCast: "Characters",
      navEdition: "Special edition",
      navHome: "Home",
      navMedia: "Media",
      navMusic: "Music",
      navNews: "News wall",
      navOnly: "Only in Oklahoma",
      navPlaces: "Places",
      navShots: "Captures",
      navStory: "Oklahoma City",
      navTrailer: "Trailer",
      navWatch: "Watch",
      neonLine: "Missions, outfits, and a radio that never shuts off downtown.",
      neonTitle: "Neon nights pack",
      wait: "Private waitlist ↗", waitTitle: "Private waitlist", notify: "Join the waitlist",
      play: "Play",
      pause: "Pause",
      mute: "Mute",
      unmute: "Unmute",
      progress: "Progress",
      reserve: "Reserve now",
      seeAll: "See all →",
      seeMore: "See more →",
      soon: "Jan 1, 2027",
      soonToast: "Jan 1, 2027. This section will be published here.",
      trailerLede: "Until there is a trailer, you can play this animated crop of the cover art.",
      welcome: "Welcome to Oklahoma City",
      privacy: "Privacy notice",
      cookies: "Cookies",
      legal: "Legal",
      clubTitle: "VII Club benefits",
      clubLine: "A fictional fan membership: updates, wallpapers, and a corner for people who follow the page.",
      clubBenefits: "See benefits →",
      radioTitle: "Oklahoma stations",
      formName: "Your name",
      formEmail: "Your email",
      send: "Send",
      newsBoxTitle: "Get the VII news",
      newsBoxNote: "Saved only on this device. This is not an official newsletter.",
      formNote: "We’ll use your email to confirm your registration and send VII access updates. Joining does not guarantee an invitation or replace your reservation code.",
      soonLede: "January 1, 2027 · 1:00 AM · Mexico City",
      news1: "The fan page already shows its first sunset poster",
      news2: "How we imagine downtown nights, with no real sirens",
      news3: "From Oklahoma City to Tulsa on Route 66",
      merchTitle: "Clothes, collectibles and more",
      boxTitle: "The Oklahoma collection",
      shop: "Store",
      featuredNews: "Featured news",
      launch: "Release",
      wallLede: "An open wall for the fan community. This is not an official channel.",
      wallName: "Name (optional)",
      wallText: "What do you want to share?",
      wallPublish: "Publish",
      wallEmpty: "There are no posts yet. Be the first to write.",
      wallWait: "Wait 10 seconds before posting again.",
      wallError: "Could not publish. Check the text (up to 280 characters) and try again.",
      wallOk: "Published. It is now on the wall.",
      catGeneral: "General",
      catArte: "Art",
      catMusica: "Music",
      catComunidad: "Community",
      catRumor: "Rumor",
      skipTo: "Skip to the trailer"
    }
  };

  const langLabels = { es: "Español", en: "English" };

  function storedLang() {
    try {
      const v = localStorage.getItem("vii-lang");
      if (v === "en" || v === "es") return v;
    } catch {}
    return "es";
  }

  function storedMotion() {
    try {
      const v = localStorage.getItem("vii-motion");
      if (v === "reduced" || v === "full") return v;
    } catch {}
    return null;
  }

  let lang = storedLang();
  let motionPref = storedMotion();

  function reduceOn() {
    if (motionPref === "reduced") return true;
    if (motionPref === "full") return false;
    return motionQuery.matches;
  }

  function t(key) {
    const dict = I18N[lang] || I18N.es;
    return dict[key] || I18N.es[key] || key;
  }

  function applyMotionClass() {
    root.classList.toggle("is-reduced-motion", reduceOn());
    document.querySelectorAll("[data-motion]").forEach((btn) => {
      const val = btn.getAttribute("data-motion");
      const current = reduceOn() ? "reduced" : "full";
      btn.setAttribute("aria-pressed", val === current ? "true" : "false");
    });
  }

  const launch = Date.parse("2027-01-01T01:00:00-06:00");
  const clock = document.getElementById("launch-clock");
  const display = document.querySelector("[data-countdown]");
  let tick;

  function countdown() {
    clearTimeout(tick);
    const ms = launch - Date.now();
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60, seconds % 60];
    if (display) {
      const units = [Math.floor(parts[0] / 30), parts[0] % 30, ...parts.slice(1)];
      display.textContent = units.map(n => String(n).padStart(2, "0")).join(" : ");
    }
    if (ms <= 0) {
      const label = lang === "en" ? "Out now" : "Ya disponible";
      if (clock) clock.hidden = true;
      document.querySelectorAll('.banner-text, [data-i18n="soon"]').forEach(el => el.textContent = label);
      return;
    }
    const label = lang === "en" ? "COMING SOON" : "PRÓXIMAMENTE";
    document.querySelectorAll('.banner-text, [data-i18n="soon"]').forEach(el => {
      if (el.textContent !== label) el.textContent = label;
    });
    if (clock) {
      clock.hidden = false;
      clock.textContent = parts.map((n, i) => String(n).padStart(2, "0") + "dhms"[i]).join(" ");
    }
    tick = setTimeout(countdown, ms % 1000 || 1000);
  }
  document.addEventListener("visibilitychange", countdown);

  function applyLang() {
    const dict = I18N[lang] || I18N.es;
    root.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key]) el.textContent = dict[key];
    });
    countdown();
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key && dict[key]) el.setAttribute("aria-label", dict[key]);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    document.querySelectorAll("[data-lang-label]").forEach((el) => {
      el.textContent = langLabels[lang];
    });
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    document.querySelectorAll("[data-player]").forEach(syncPlayerLabels);
  }

  applyMotionClass();
  applyLang();
  motionQuery.addEventListener("change", () => {
    if (motionPref == null) applyMotionClass();
  });

  function showHeaderAfterIntro() {
    setTimeout(() => body.classList.add("header-in"), 1500);
  }

  function closeIntro() {
    if (!intro || intro.classList.contains("is-out")) return;
    showHeaderAfterIntro();
    intro.classList.add("is-out");
    body.classList.remove("is-intro");
    intro.setAttribute("aria-hidden", "true");
    const hide = () => intro.classList.add("is-gone");
    if (reduceOn()) hide();
    else setTimeout(hide, 2000);
  }

  function setupStarStroke() {
    const draw = intro && intro.querySelector(".star-draw");
    const spark = intro && intro.querySelector(".star-spark");
    if (!draw) return;
    const len = Math.ceil(draw.getTotalLength());
    draw.style.strokeDasharray = String(len);
    draw.style.strokeDashoffset = String(len);
    if (spark) spark.style.strokeDasharray = `14 ${len}`;
  }

  function imageReady(img, ms) {
    if (!img) return Promise.resolve();
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, ms);
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      }
    });
  }

  async function startIntro() {
    if (!intro) {
      body.classList.remove("is-intro");
      showHeaderAfterIntro();
      return;
    }
    setupStarStroke();
    if (introMode === "hold") return;
    if (introMode === "0" || introMode === "skip") {
      intro.classList.add("is-out", "is-gone");
      body.classList.remove("is-intro");
      showHeaderAfterIntro();
      return;
    }
    if (reduceOn()) {
      setTimeout(closeIntro, 400);
      return;
    }
    const started = performance.now();
    await imageReady(heroImage, 4000);
    const elapsed = performance.now() - started;
    setTimeout(closeIntro, Math.max(0, 2900 - elapsed));
    setTimeout(closeIntro, 8000);
  }

  startIntro();

  // Fade the header gradually with scroll distance; restore on upward scroll.
  const header = document.querySelector(".site-header");
  const banner = document.querySelector(".promo-banner");
  let previousY = Math.max(0, window.scrollY), hiddenDistance = 0, headerFrame = false;
  function updateHeader() {
    headerFrame = false;
    const y = Math.max(0, window.scrollY);
    hiddenDistance = y < 8 ? 0 : Math.max(0, Math.min(360, hiddenDistance + y - previousY));
    previousY = y;
    const p = reduceOn() ? 0 : hiddenDistance / 360;

  }
  window.addEventListener("scroll", () => {
    if (!headerFrame) { headerFrame = true; requestAnimationFrame(updateHeader); }
  }, {passive:true});


  const chrome = document.querySelectorAll("[data-chrome], .first-screen, main, .site-footer, #intro");

  function setChromeHidden(hidden) {
    chrome.forEach((el) => {
      if (el === menu || (menu && menu.contains(el))) return;
      if (hidden) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
    });
  }

  function focusables(rootEl) {
    return [...rootEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => {
      if (el.hasAttribute("hidden") || el.closest("[hidden]")) return false;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      return true;
    });
  }

  const closeTools = () => {
    document.querySelectorAll(".tool-toggle").forEach((btn) => btn.setAttribute("aria-expanded", "false"));
    document.querySelectorAll(".tool-menu").forEach((el) => {
      el.hidden = true;
    });
  };

  let lastFocus = null;

  const setMenu = (open) => {
    if (!menu || !navToggle) return;
    if (open) {
      lastFocus = document.activeElement;
      menu.hidden = false;
      menu.setAttribute("aria-hidden", "false");
    } else {
      closeTools();
    }
    requestAnimationFrame(() => {
      menu.classList.toggle("is-open", open);
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      body.classList.toggle("is-menu", open);
      setChromeHidden(open);
      if (open) {
        const closeBtn = menu.querySelector("[data-menu-close]");
        if (closeBtn) closeBtn.focus();
      } else {
        const hide = () => {
          if (!menu.classList.contains("is-open")) {
            menu.hidden = true;
            menu.setAttribute("aria-hidden", "true");
          }
        };
        if (reduceOn()) hide();
        else setTimeout(hide, 700);
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
        else navToggle.focus();
      }
    });
  };

  if (navToggle && menu) {
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    navToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    menu.querySelectorAll("[data-menu-close]").forEach((el) => {
      el.addEventListener("click", () => setMenu(false));
    });
    const art = menu.querySelector(".menu-art");
    if (art) {
      art.addEventListener("click", (e) => {
        if (e.target.closest("a, button, input, label")) return;
        setMenu(false);
      });
    }
    menu.addEventListener("click", (e) => {
      if (e.target === menu) setMenu(false);
    });
    menu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", (e) => {
        const url = new URL(a.href, location.href);
        const samePage = url.pathname.replace(/\/$/, "/") === location.pathname.replace(/\/$/, "/");
        if (samePage && url.hash) {
          const target = document.querySelector(url.hash);
          if (target) {
            e.preventDefault();
            setMenu(false);
            target.scrollIntoView({ behavior: reduceOn() ? "auto" : "smooth", block: "start" });
            history.pushState(null, "", url.hash);
          }
        } else {
          setMenu(false);
        }
      });
    });
    document.querySelectorAll(".tool-toggle").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wrap = btn.closest(".tool");
        const panel = wrap && wrap.querySelector(".tool-menu");
        if (!panel) return;
        const open = panel.hidden;
        closeTools();
        if (open) {
          panel.hidden = false;
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      lang = btn.getAttribute("data-lang") === "en" ? "en" : "es";
      try { localStorage.setItem("vii-lang", lang); } catch {}
      applyLang();
      closeTools();
    });
  });

  document.querySelectorAll("[data-motion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      motionPref = btn.getAttribute("data-motion") === "reduced" ? "reduced" : "full";
      try { localStorage.setItem("vii-motion", motionPref); } catch {}
      applyMotionClass();
      closeTools();
    });
  });

  if (poster && !reduceOn()) {
    let tickingPoster = false;
    const updatePoster = () => {
      tickingPoster = false;
      const y = window.scrollY;
      const h = Math.max(window.innerHeight, 1);
      const p = Math.min(1, Math.max(0, y / h));
      poster.style.setProperty("--poster-scale", (1 + p * 0.045).toFixed(4));
    };
    window.addEventListener("scroll", () => {
      if (tickingPoster) return;
      tickingPoster = true;
      requestAnimationFrame(updatePoster);
    }, { passive: true });
  }

  let tickingScene = false;
  const updateScenes = () => {
    tickingScene = false;
    if (reduceOn()) return;
    const vh = Math.max(window.innerHeight, 1);
    if (couple) {
      const rect = couple.getBoundingClientRect();
      const start = vh;
      const end = -rect.height;
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      couple.style.setProperty("--couple-scale", (1.18 - p * 0.18).toFixed(4));
    }
    if (city) {
      const rect = city.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      city.style.setProperty("--city-shift", `${((p - 0.5) * 80).toFixed(1)}px`);
    }
  };
  window.addEventListener("scroll", () => {
    if (tickingScene) return;
    tickingScene = true;
    requestAnimationFrame(updateScenes);
  }, { passive: true });
  updateScenes();

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
  const forceReveal = params.get("reveal") === "1" || reduceOn();
  document.querySelectorAll(".reveal").forEach((el) => {
    if (forceReveal) el.classList.add("is-in");
    else io.observe(el);
  });

  const lineIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        lineIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.55, rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll("[data-line]").forEach((el, i) => {
    if (forceReveal) el.classList.add("is-in");
    else {
      el.style.transitionDelay = `${i * 0.08}s`;
      lineIo.observe(el);
    }
  });

  const scrollTo = params.get("scroll") || location.hash || "";
  if (scrollTo && (introMode === "0" || !intro)) {
    const target = document.querySelector(scrollTo.startsWith("#") ? scrollTo : "#" + scrollTo);
    if (target) target.scrollIntoView({ block: "start" });
  }

  const toastEl = document.getElementById("toast");
  let toastTimer = 0;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastEl.classList.add("is-in");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-in");
      toastEl.hidden = true;
    }, 3200);
  }
  window.viiToast = toast;
  window.viiT = t;

  document.querySelectorAll("[data-soon]").forEach((el) => {
    const soon = (e) => {
      e.preventDefault();
      toast(t("soonToast"));
    };
    el.addEventListener("click", soon);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") soon(e);
    });
  });

  document.querySelectorAll("[data-open-dialog]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const dlg = document.getElementById(btn.getAttribute("data-open-dialog"));
      if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    });
  });
  document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dlg = btn.closest("dialog");
      if (dlg) dlg.close();
    });
  });

  function formatTime(s) {
    if (!Number.isFinite(s) || s < 0) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  function syncPlayerLabels(rootEl) {
    const video = rootEl.querySelector("video");
    const play = rootEl.querySelector("[data-play]");
    const mute = rootEl.querySelector("[data-mute]");
    if (play) play.setAttribute("aria-label", video && !video.paused && !video.ended ? t("pause") : t("play"));
    if (mute) mute.setAttribute("aria-label", video && video.muted ? t("unmute") : t("mute"));
    const progress = rootEl.querySelector("[data-progress]");
    if (progress) progress.setAttribute("aria-label", t("progress"));
  }

  function setupPlayer(rootEl) {
    const video = rootEl.querySelector("video");
    if (!video) return;
    const play = rootEl.querySelector("[data-play]");
    const mute = rootEl.querySelector("[data-mute]");
    const progress = rootEl.querySelector("[data-progress]");
    const time = rootEl.querySelector("[data-time]");
    const custom = video.getAttribute("data-src");
    if (custom) {
      const probe = new XMLHttpRequest();
      probe.open("HEAD", custom, true);
      probe.onload = () => {
        if (probe.status >= 200 && probe.status < 300) {
          video.querySelectorAll("source").forEach((s) => s.remove());
          video.src = custom;
          video.load();
        }
      };
      probe.send();
    }
    const update = () => {
      const dur = video.duration;
      const cur = video.currentTime || 0;
      if (progress && Number.isFinite(dur) && dur > 0 && !progress.matches(":active")) {
        progress.value = String(Math.round((cur / dur) * 1000));
      }
      if (time) {
        time.textContent = `${formatTime(cur)} / ${formatTime(Number.isFinite(dur) ? dur : 0)}`;
      }
      rootEl.classList.toggle("is-playing", !video.paused && !video.ended);
      if (play) {
        play.textContent = !video.paused && !video.ended ? "❚❚" : "▶";
      }
      if (mute) mute.textContent = video.muted || video.volume === 0 ? "🔇" : "🔊";
      syncPlayerLabels(rootEl);
    };
    if (play) {
      play.addEventListener("click", () => {
        if (video.paused || video.ended) video.play().catch(() => {});
        else video.pause();
      });
    }
    video.addEventListener("click", () => {
      if (video.paused || video.ended) video.play().catch(() => {});
      else video.pause();
    });
    if (mute) {
      mute.addEventListener("click", () => {
        video.muted = !video.muted;
        update();
      });
    }
    if (progress) {
      progress.addEventListener("input", () => {
        const dur = video.duration;
        if (!Number.isFinite(dur) || dur <= 0) return;
        video.currentTime = (Number(progress.value) / 1000) * dur;
      });
    }
    ["timeupdate", "play", "pause", "ended", "loadedmetadata", "volumechange"].forEach((ev) => {
      video.addEventListener(ev, update);
    });
    video.addEventListener("ended", () => {
      video.pause();
      update();
    });
    update();
  }

  document.querySelectorAll("[data-player]").forEach(setupPlayer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && menu && menu.classList.contains("is-open")) {
      const items = focusables(menu);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }
    if (e.key !== "Escape") return;
    const openDlg = document.querySelector("dialog[open]");
    if (openDlg) {
      openDlg.close();
      return;
    }
    const openTool = document.querySelector(".tool-menu:not([hidden])");
    if (openTool) {
      closeTools();
      return;
    }
    if (menu && menu.classList.contains("is-open")) setMenu(false);
  });

  function bindLocalForm(form, statusSel, key, messages) {
    const status = document.querySelector(statusSel);
    if (!form || !status) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nombre = String(data.get("nombre") || "").trim();
      const correo = String(data.get("correo") || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        status.textContent = lang === "en" ? "Enter a valid email." : "Escribe un correo válido.";
        return;
      }
      try {
        const prev = JSON.parse(localStorage.getItem(key) || "[]");
        prev.push({ nombre, correo, at: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(prev));
        form.reset();
        status.textContent = nombre
          ? messages.okName.replace("{name}", nombre)
          : messages.ok;
      } catch {
        status.textContent = messages.fail;
      }
    });
  }

  const waitlist = document.getElementById("lista-espera");
  let resendRequested = false;
  const resendButton = document.createElement("button");
  resendButton.type = "button";
  resendButton.hidden = true;
  resendButton.style.cssText = "margin-top:12px;display:none";
  waitlist?.append(resendButton);
  resendButton.addEventListener("click", () => {
    resendRequested = true;
    waitlist?.requestSubmit();
  });
  waitlist?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = waitlist.querySelector("button");
    if (button.disabled) return;
    const status = waitlist.querySelector('[role="status"]');
    const en = lang === "en";
    button.disabled = true;
    resendButton.disabled = true;
    const resend = resendRequested;
    resendRequested = false;
    resendButton.hidden = true;
    resendButton.style.display = "none";
    status.textContent = en ? "Submitting…" : "Enviando…";
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({...Object.fromEntries(new FormData(waitlist)), lang, resend}),
        signal: AbortSignal.timeout(50000)
      });
      if (response.status === 429) {
        status.textContent = en ? "Try again in a minute." : "Vuelve a intentarlo en un minuto.";
        return;
      }
      const result = await response.json();
      if (!response.ok || !result.ok || !result.registered) throw Error();
      if (result.emailStatus === "pending") {
        status.textContent = en ? "Your registration is saved. The confirmation email could not be sent. Try again to retry delivery; your place is kept." : "Tu registro está guardado. No pudimos enviar el correo de confirmación. Vuelve a intentarlo; conservas tu lugar.";
        return;
      }
      if (result.emailStatus === "already_sent") {
        status.textContent = en ? "Your registration is saved. The confirmation was previously accepted. If you did not receive it, request a resend." : "Tu registro está guardado. El envío anterior fue aceptado. Si no recibiste el correo, solicita un reenvío.";
        resendButton.textContent = en ? "Resend confirmation" : "Reenviar confirmación";
        resendButton.hidden = false;
        resendButton.style.display = "";
        return;
      }
      if (result.emailStatus === "resend_limit") {
        status.textContent = en ? "Your registration is saved. A resend was already accepted today. Check your inbox or spam." : "Tu registro está guardado. Ya se aceptó un reenvío hoy. Revisa tu correo o spam.";
        return;
      }
      waitlist.reset();
      status.textContent = en ? "Registration saved. The confirmation email was accepted for delivery." : "Registro guardado. El correo de confirmación fue aceptado para su envío.";
    } catch {
      status.textContent = en ? "Check your email address and try again." : "No pudimos confirmar tu solicitud. Revisa tu correo e inténtalo de nuevo.";
    } finally {
      button.disabled = false;
      resendButton.disabled = false;
    }
  });

  bindLocalForm(document.getElementById("news-form"), "[data-news-status]", "vii-the-game-noticias", {
    okName: lang === "en" ? "Done, {name}. We saved your email on this device." : "Listo, {name}. Guardamos tu correo en este dispositivo.",
    ok: lang === "en" ? "Done. We saved your email only on this device." : "Listo. Guardamos tu correo solo en este dispositivo.",
    fail: lang === "en" ? "Could not save on this device, but thank you for trying." : "No se pudo guardar en este dispositivo, pero gracias por intentarlo."
  });
})();
