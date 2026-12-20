/* JET — Landing interactions
   Scrollytelling con IntersectionObserver · Tabs accesibles ·
   Descarga con detección de SO · Copia de comando con feedback. Sin dependencias. */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;
  var hero = document.querySelector(".hero");
  var heroAmbientInner = document.querySelector(".hero-ambient-inner");

  /* ── Idioma: detección en <head> (español para es-*, inglés para el resto) ── */
  var I18N = {
    es: {
      copy: "Copiar",
      copied: "Copiado",
      retry: "Reintenta",
      copiedFeedback: "Comando copiado al portapapeles",
      failedFeedback: "No se pudo copiar. Selecciona el comando y cópialo a mano",
      copiedAria: "Comando copiado",
      retryAria: "No se pudo copiar. Reintenta",
      opensNewTab: "abre en pestaña nueva",
      switchLang: "Cambiar idioma a inglés",
      copyAria: {
        "install-linux": "Copiar comandos de instalación en Linux",
        "install-macos": "Copiar comandos de instalación en macOS",
        "install-windows": "Copiar comandos de instalación en Windows",
        "auth-command": "Copiar comando de conexión",
        "docs-install": "Copiar comandos de instalación",
      },
      reco: {
        recommended: "Recomendado para ti",
        full: "Descargar JET completo",
        desktopLabel: "Aplicación de escritorio",
        desktopName: "JET para Windows, macOS y Linux",
        desktopHint: "Ábrela desde un equipo de escritorio",
        versions: "Ver versiones",
        platforms: {
          linux: { name: "JET para Linux", hint: "AppImage precompilado para Linux x86_64" },
          macos: { name: "JET para macOS", hint: "Apple Silicon e Intel; fuente verificada si no hay binario" },
          windows: { name: "JET para Windows", hint: "Instalador completo: jet.exe + team.exe" },
        },
      },
    },
    en: {
      copy: "Copy",
      copied: "Copied",
      retry: "Retry",
      copiedFeedback: "Command copied to clipboard",
      failedFeedback: "Could not copy. Select the command and copy it manually",
      copiedAria: "Command copied",
      retryAria: "Could not copy. Try again",
      opensNewTab: "opens in a new tab",
      switchLang: "Switch language to Spanish",
      copyAria: {
        "install-linux": "Copy Linux install commands",
        "install-macos": "Copy macOS install commands",
        "install-windows": "Copy Windows install commands",
        "auth-command": "Copy connection command",
        "docs-install": "Copy install commands",
      },
      reco: {
        recommended: "Recommended for you",
        full: "Download full JET",
        desktopLabel: "Desktop application",
        desktopName: "JET for Windows, macOS, and Linux",
        desktopHint: "Open it on a desktop computer",
        versions: "View releases",
        platforms: {
          linux: { name: "JET for Linux", hint: "Prebuilt AppImage for Linux x86_64" },
          macos: { name: "JET for macOS", hint: "Apple Silicon and Intel; verified source if no binary" },
          windows: { name: "JET for Windows", hint: "Complete installer: jet.exe + team.exe" },
        },
      },
    },
  };

  function currentLang() { return document.documentElement.lang === "en" ? "en" : "es"; }
  function t() { return I18N[currentLang()]; }

  function applyStaticLanguage() {
    var lang = currentLang();
    document.querySelectorAll("[data-aria-en]").forEach(function (el) {
      var value = el.getAttribute(lang === "en" ? "data-aria-en" : "data-aria-es");
      if (value) { el.setAttribute("aria-label", value); }
    });
    document.querySelectorAll("[data-alt-en]").forEach(function (el) {
      var value = el.getAttribute(lang === "en" ? "data-alt-en" : "data-alt-es");
      if (value) { el.setAttribute("alt", value); }
    });
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", t().switchLang);
    });
  }
  applyStaticLanguage();

  /* ── Reveals escalonados: el índice lo consume CSS, sin releer layout ── */
  document.querySelectorAll("[data-reveal][data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, index) {
      child.style.setProperty("--stagger-index", index);
    });
  });

  /* ── Header y progreso de scroll: una sola pasada por frame ── */
  var head = document.querySelector(".site-head");
  var scrollBar = document.querySelector(".scroll-progress");
  var scrollFrame = 0;

  // La altura del documento se mide cuando cambia, no en cada frame de scroll:
  // leer scrollHeight por frame fuerza layout dentro del gesto.
  var scrollMax = 1;
  function measureScroll() {
    scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }
  measureScroll();
  if ("ResizeObserver" in window) {
    new ResizeObserver(measureScroll).observe(document.body);
  }
  window.addEventListener("resize", measureScroll, { passive: true });
  window.addEventListener("load", measureScroll);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(measureScroll); }

  function syncScrollUI() {
    scrollFrame = 0;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (head) { head.classList.toggle("is-scrolled", y > 24); }
    if (scrollBar) {
      var p = Math.max(0, Math.min(1, y / scrollMax));
      scrollBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    if (hero && !reduceMotion) {
      // Parallax suave del fondo: el planeta se queda atrás mientras el
      // contenido sube. Solo una variable CSS, sin recalcular layout.
      var shift = Math.min(y, window.innerHeight * 1.2) * 0.08;
      hero.style.setProperty("--hero-shift", shift.toFixed(1) + "px");
    }
  }

  function requestScrollUI() {
    if (!scrollFrame) { scrollFrame = window.requestAnimationFrame(syncScrollUI); }
  }

  window.requestAnimationFrame(syncScrollUI);
  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI, { passive: true });

  /* ── Fondo del hero: parallax de puntero con interpolación suave ── */
  var pointerTargetX = 0;
  var pointerTargetY = 0;
  var pointerX = 0;
  var pointerY = 0;
  var pointerFrame = 0;

  function stepHeroPointer() {
    pointerFrame = 0;
    if (reduceMotion || !heroAmbientInner) {
      pointerX = 0;
      pointerY = 0;
      pointerTargetX = 0;
      pointerTargetY = 0;
      if (heroAmbientInner) { heroAmbientInner.style.transform = ""; }
      return;
    }
    pointerX += (pointerTargetX - pointerX) * 0.12;
    pointerY += (pointerTargetY - pointerY) * 0.12;
    heroAmbientInner.style.transform =
      "translate3d(" + pointerX.toFixed(2) + "px," + pointerY.toFixed(2) + "px,0)";
    if (Math.abs(pointerTargetX - pointerX) > 0.05 || Math.abs(pointerTargetY - pointerY) > 0.05) {
      pointerFrame = window.requestAnimationFrame(stepHeroPointer);
    }
  }

  function requestHeroPointer() {
    if (!pointerFrame) { pointerFrame = window.requestAnimationFrame(stepHeroPointer); }
  }

  var heroRect = null;
  function measureHeroRect() { heroRect = hero ? hero.getBoundingClientRect() : null; }
  window.addEventListener("scroll", function () { heroRect = null; }, { passive: true });
  window.addEventListener("resize", function () { heroRect = null; }, { passive: true });

  if (hero && heroAmbientInner && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointerenter", measureHeroRect);
    hero.addEventListener("pointermove", function (event) {
      if (reduceMotion) { return; }
      var rect = heroRect || hero.getBoundingClientRect();
      if (!rect.width || !rect.height) { return; }
      var nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      var ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      pointerTargetX = Math.max(-1, Math.min(1, nx)) * 14;
      pointerTargetY = Math.max(-1, Math.min(1, ny)) * 10;
      requestHeroPointer();
    });
    hero.addEventListener("pointerleave", function () {
      pointerTargetX = 0;
      pointerTargetY = 0;
      requestHeroPointer();
    });
  }

  /* ── Reveal al hacer scroll (control milimétrico del usuario) ── */
  var revealEls = document.querySelectorAll("[data-reveal]");
  var revealObserver = null;

  function setupReveals() {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealObserver = observer;
    revealEls.forEach(function (el) {
      if (!el.classList.contains("is-visible")) { revealObserver.observe(el); }
    });
  }
  setupReveals();

  /* ── Sección visible en la navegación: subrayado que sigue al scroll ── */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a:not(.head-cta)[href^="#"]'));
  if (navLinks.length && "IntersectionObserver" in window) {
    var navPairs = [];
    navLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) { navPairs.push({ link: link, section: section }); }
    });
    var navObserver = new IntersectionObserver(function (entries) {
      var active = null;
      entries.forEach(function (entry) {
        var pair = null;
        for (var i = 0; i < navPairs.length; i += 1) {
          if (navPairs[i].section === entry.target) { pair = navPairs[i]; break; }
        }
        if (!pair) { return; }
        if (entry.isIntersecting) {
          active = pair;
        } else if (pair.link.classList.contains("is-current")) {
          pair.link.classList.remove("is-current");
          pair.link.removeAttribute("aria-current");
        }
      });
      if (active) {
        navPairs.forEach(function (pair) {
          var on = pair === active;
          pair.link.classList.toggle("is-current", on);
          if (on) { pair.link.setAttribute("aria-current", "location"); }
          else { pair.link.removeAttribute("aria-current"); }
        });
      }
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    navPairs.forEach(function (pair) { navObserver.observe(pair.section); });
  }

  /* ── Índice del artículo: la sección visible marca su entrada ── */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.docs-toc a[href^="#"]'));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var tocPairs = [];
    tocLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) { tocPairs.push({ link: link, section: section }); }
    });
    var tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var pair = null;
        for (var i = 0; i < tocPairs.length; i += 1) {
          if (tocPairs[i].section === entry.target) { pair = tocPairs[i]; break; }
        }
        if (!pair) { return; }
        if (entry.isIntersecting) {
          tocPairs.forEach(function (item) {
            var on = item === pair;
            item.link.classList.toggle("is-current", on);
            if (on) { item.link.setAttribute("aria-current", "location"); }
            else { item.link.removeAttribute("aria-current"); }
          });
        } else if (pair.link.classList.contains("is-current")) {
          pair.link.classList.remove("is-current");
          pair.link.removeAttribute("aria-current");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    tocPairs.forEach(function (pair) { tocObserver.observe(pair.section); });
  }

  // Cambio en caliente: no recargar ni perder scroll, foco o estado. Los
  // reveals se recalculan; el cinema desmonta su propio scrub por su lado.
  function onMotionChange() {
    reduceMotion = motionQuery.matches;
    setupReveals();
    if (reduceMotion) {
      pointerX = 0;
      pointerY = 0;
      pointerTargetX = 0;
      pointerTargetY = 0;
      if (pointerFrame) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = 0;
      }
      if (heroAmbientInner) { heroAmbientInner.style.transform = ""; }
      if (hero) { hero.style.setProperty("--hero-shift", "0px"); }
      lazyVideos.forEach(function (video) {
        video.pause();
        var card = video.closest(".final-cta-media");
        if (card) { card.classList.remove("is-playing"); }
      });
    } else {
      lazyVideos.forEach(function (video) {
        if (video._inView) {
          var promise = video.play();
          if (promise && typeof promise.catch === "function") { promise.catch(function () {}); }
        }
      });
    }
  }
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", onMotionChange);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(onMotionChange);
  }

  /* ── Vídeo de cierre: se descarga y reproduce solo a la vista ──
     Un autoplay permanente cuesta 1,2 MB en la carga inicial y CPU en bucle;
     con IntersectionObserver el póster es gratis y el vídeo vive cuando se ve. */
  var lazyVideos = document.querySelectorAll("video[data-lazy-video]");
  if (lazyVideos.length && "IntersectionObserver" in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        video._inView = entry.isIntersecting;
        if (entry.isIntersecting && !reduceMotion) {
          var promise = video.play();
          if (promise && typeof promise.catch === "function") { promise.catch(function () {}); }
        } else {
          video.pause();
        }
      });
    }, { rootMargin: "200px 0px" });
    lazyVideos.forEach(function (video) {
      video.addEventListener("playing", function () {
        var card = video.closest(".final-cta-media");
        if (card) { card.classList.add("is-playing"); }
      });
      videoObserver.observe(video);
    });
  }

  /* ── Tabs de instalación (patrón WAI-ARIA) ── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".install-tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".install-panel"));

  function activate(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== tab.getAttribute("data-platform");
    });
    if (focus) { tab.focus(); }
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { activate(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") { next = tabs[(i + 1) % tabs.length]; }
      else if (e.key === "ArrowLeft") { next = tabs[(i - 1 + tabs.length) % tabs.length]; }
      else if (e.key === "Home") { next = tabs[0]; }
      else if (e.key === "End") { next = tabs[tabs.length - 1]; }
      if (next) { e.preventDefault(); activate(next, true); }
    });
  });

  var VERSION = document.documentElement.getAttribute("data-version") || "";
  var RELEASE = "https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/";

  /* ── Detección de sistema para la descarga recomendada ── */
  var PLATFORMS = {
    linux: { file: "jet-" + VERSION + "-linux-x86_64.AppImage" },
    macos: { file: "jet-macos.sh" },
    windows: { file: "JET-Setup-" + VERSION + ".exe" },
  };

  function detectPlatform() {
    var ua = (navigator.userAgent || "").toLowerCase();
    var plat = (navigator.userAgentData && navigator.userAgentData.platform
      ? navigator.userAgentData.platform
      : navigator.platform || "").toLowerCase();
    if (/android|iphone|ipad|ipod/.test(ua)) { return null; }
    if (/win/.test(plat) || /windows/.test(ua)) { return "windows"; }
    // iPadOS en modo escritorio usa UA y plataforma de macOS, pero conserva
    // varios puntos táctiles. No recomendar un binario de escritorio.
    if (navigator.maxTouchPoints > 1 && /macintosh|mac os x/.test(ua)) { return null; }
    if (/mac/.test(plat) || /macintosh|mac os x/.test(ua)) { return "macos"; }
    if (/linux/.test(plat) || /linux|x11|wayland/.test(ua)) { return "linux"; }
    return null;
  }

  var recoName = document.getElementById("reco-name");
  var recoHint = document.getElementById("reco-hint");
  var recoLabel = document.getElementById("reco-label");
  var recoDownload = document.getElementById("reco-download");
  var heroDownload = document.getElementById("hero-download");
  var platform = detectPlatform();

  function applyPlatformUI(initial) {
    var copy = t();
    var info = platform && PLATFORMS[platform] && VERSION ? PLATFORMS[platform] : null;
    if (info) {
      var localized = copy.reco.platforms[platform];
      if (recoName) { recoName.textContent = localized.name; }
      if (recoHint) { recoHint.textContent = localized.hint; }
      if (recoLabel) { recoLabel.textContent = copy.reco.recommended; }
      if (initial) {
        [recoDownload, heroDownload].forEach(function (el) {
          if (!el) { return; }
          el.setAttribute("href", RELEASE + info.file + "?v=" + VERSION);
          el.setAttribute("download", info.file);
        });
        var card = document.querySelector('[data-platform-card="' + platform + '"]');
        if (card) {
          card.classList.add("is-recommended");
          var badge = card.querySelector(".download-card-badge");
          if (badge) { badge.hidden = false; }
        }
        // Continuidad: la pestaña de instalación arranca en el SO detectado,
        // sin robar el foco al visitante.
        var installTab = document.querySelector('.install-tab[data-platform="' + platform + '"]');
        if (installTab) { activate(installTab, false); }
      }
    } else {
      if (recoLabel) { recoLabel.textContent = copy.reco.desktopLabel; }
      if (recoName) { recoName.textContent = copy.reco.desktopName; }
      if (recoHint) { recoHint.textContent = copy.reco.desktopHint; }
      // En un móvil o tablet no se ofrece un binario de escritorio: se ven las
      // versiones disponibles sin fingir que hay algo instalable.
      if (initial && recoDownload) {
        recoDownload.setAttribute("href", "https://github.com/ekbfjefbfb/JETs/tree/main/downloads");
        recoDownload.removeAttribute("download");
      }
    }
    if (recoDownload) { recoDownload.textContent = info ? copy.reco.full : copy.reco.versions; }
  }
  applyPlatformUI(true);

  /* ── Copiar comando con feedback y fallback ── */
  function legacyCopy(text) {
    var previousFocus = document.activeElement;
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    // Seleccionar el textarea desplaza el foco; devolverlo al mismo botón
    // evita que el fallback deje al teclista al inicio del documento.
    if (previousFocus && typeof previousFocus.focus === "function") {
      try { previousFocus.focus({ preventScroll: true }); } catch (_) { previousFocus.focus(); }
    }
    return ok;
  }

  function copyAriaFor(btn) {
    var copy = t();
    return copy.copyAria[btn.getAttribute("data-copy-target")] || copy.copy;
  }

  function setCopyRest(btn) {
    btn.classList.remove("is-copied");
    var label = btn.querySelector(".copy-btn-text");
    if (label) { label.textContent = t().copy; }
    btn.setAttribute("aria-label", copyAriaFor(btn));
    btn.setAttribute("data-copy-original-label", copyAriaFor(btn));
  }

  function showFeedback(el, ok) {
    // El aviso vive junto al botón que lo provocó: con varios bloques
    // copiables en la página, un único aviso global mentiría de contexto.
    var copy = t();
    var scope = (el && el.closest(".copy-field, .panel-command")) || document;
    var feedback = scope.querySelector("[data-copy-feedback]");
    if (feedback) {
      feedback.textContent = ok ? copy.copiedFeedback : copy.failedFeedback;
      feedback.classList.add("is-visible");
      window.clearTimeout(feedback._t);
      feedback._t = window.setTimeout(function () {
        feedback.classList.remove("is-visible");
      }, 2400);
    }
    if (el) {
      var label = el.querySelector(".copy-btn-text");
      el.classList.toggle("is-copied", ok);
      if (label) { label.textContent = ok ? copy.copied : copy.retry; }
      el.setAttribute("aria-label", ok ? copy.copiedAria : copy.retryAria);
      window.clearTimeout(el._t);
      el._t = window.setTimeout(function () {
        el.classList.remove("is-copied");
        var fresh = t();
        if (label) { label.textContent = fresh.copy; }
        el.setAttribute("aria-label", copyAriaFor(el));
      }, 1800);
    }
  }

  var copyBtns = document.querySelectorAll("[data-copy-target]");
  copyBtns.forEach(function (btn) {
    setCopyRest(btn);
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!target) { return; }
      var text = target.textContent || "";
      var done;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showFeedback(btn, true);
        }).catch(function () {
          done = legacyCopy(text);
          showFeedback(btn, done);
        });
      } else {
        done = legacyCopy(text);
        showFeedback(btn, done);
      }
    });
  });

  /* ── Enlaces externos: se anuncia que abren pestaña nueva ── */
  function visibleLabel(el) {
    var lang = currentLang();
    var spans = el.querySelectorAll("[data-lang]");
    for (var i = 0; i < spans.length; i += 1) {
      if (spans[i].getAttribute("data-lang") === lang) {
        return (spans[i].textContent || "").trim();
      }
    }
    return (el.innerText || el.textContent || "").trim();
  }

  function applyExternalLabels() {
    var suffix = t().opensNewTab;
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var label = visibleLabel(a);
      if (label) { a.setAttribute("aria-label", label + " " + suffix); }
    });
  }
  applyExternalLabels();

  /* ── Cambio de idioma sin recarga: conserva scroll, foco y estado ── */
  function resetCopyUI() {
    copyBtns.forEach(function (btn) {
      window.clearTimeout(btn._t);
      setCopyRest(btn);
      var scope = btn.closest(".copy-field, .panel-command") || document;
      var feedback = scope.querySelector("[data-copy-feedback]");
      if (feedback) {
        window.clearTimeout(feedback._t);
        feedback.textContent = "";
        feedback.classList.remove("is-visible");
      }
    });
  }

  function setLanguage(next, persist, trigger) {
    var lang = next === "en" ? "en" : "es";
    var before = trigger ? trigger.getBoundingClientRect().top : 0;
    var applied = typeof window.__jetSetLang === "function" ? window.__jetSetLang(lang) : lang;
    if (applied !== "es" && applied !== "en") {
      applied = lang;
      document.documentElement.lang = applied;
    }
    if (persist) {
      try { window.localStorage.setItem("jet-lang", applied); } catch (_) {}
    }
    applyStaticLanguage();
    applyPlatformUI(false);
    resetCopyUI();
    applyExternalLabels();
    if (trigger) {
      // El control pulsado no debe saltar bajo el puntero al reflowar el texto.
      var after = trigger.getBoundingClientRect().top;
      if (Math.abs(after - before) > 0.5) { window.scrollBy(0, after - before); }
    }
    document.dispatchEvent(new CustomEvent("jet:langchange", { detail: { lang: applied } }));
    return applied;
  }

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLanguage(currentLang() === "es" ? "en" : "es", true, btn);
    });
  });
})();