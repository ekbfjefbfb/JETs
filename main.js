/* JET — Landing interactions
   Scrollytelling con IntersectionObserver · Tabs accesibles ·
   Descarga con detección de SO · Copia de comando con feedback. Sin dependencias. */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;
  var hero = document.querySelector(".hero");
  var heroAmbientInner = document.querySelector(".hero-ambient-inner");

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

  function syncScrollUI() {
    scrollFrame = 0;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (head) { head.classList.toggle("is-scrolled", y > 24); }
    if (scrollBar) {
      var root = document.documentElement;
      var max = Math.max(1, root.scrollHeight - window.innerHeight);
      var p = Math.max(0, Math.min(1, y / max));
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

  if (hero && heroAmbientInner && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (event) {
      if (reduceMotion) { return; }
      var rect = hero.getBoundingClientRect();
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
      lazyVideos.forEach(function (video) { video.pause(); });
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
    lazyVideos.forEach(function (video) { videoObserver.observe(video); });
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
    linux: {
      name: "JET para Linux",
      hint: "AppImage precompilado para Linux x86_64",
      file: "jet-" + VERSION + "-linux-x86_64.AppImage",
    },
    macos: {
      name: "JET para macOS",
      hint: "Apple Silicon e Intel; fuente verificada si no hay binario",
      file: "jet-macos.sh",
    },
    windows: {
      name: "JET para Windows",
      hint: "Instalador completo: jet.exe + team.exe",
      file: "JET-Setup-" + VERSION + ".exe",
    },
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
  if (platform && PLATFORMS[platform] && VERSION) {
    var info = PLATFORMS[platform];
    if (recoName) { recoName.textContent = info.name; }
    if (recoHint) { recoHint.textContent = info.hint; }
    if (recoLabel) { recoLabel.textContent = "Recomendado para ti"; }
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
    // Continuidad: la pestaña de instalación por terminal arranca en el SO
    // detectado, sin robar el foco al visitante.
    var installTab = document.querySelector('.install-tab[data-platform="' + platform + '"]');
    if (installTab) { activate(installTab, false); }
  } else {
    if (recoLabel) { recoLabel.textContent = "Aplicación de escritorio"; }
    if (recoName) { recoName.textContent = "JET para Windows, macOS y Linux"; }
    if (recoHint) { recoHint.textContent = "Ábrela desde un equipo de escritorio"; }
    // En un móvil o tablet no se ofrece un binario de escritorio: se ven las
    // versiones disponibles sin fingir que hay algo instalable.
    if (recoDownload) {
      recoDownload.setAttribute("href", "https://github.com/ekbfjefbfb/JETs/tree/main/downloads");
      recoDownload.removeAttribute("download");
      recoDownload.textContent = "Ver versiones";
    }
  }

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

  function showFeedback(el, ok) {
    // El aviso vive junto al botón que lo provocó: con varios bloques
    // copiables en la página, un único aviso global mentiría de contexto.
    var scope = (el && el.closest(".copy-field, .panel-command")) || document;
    var feedback = scope.querySelector("[data-copy-feedback]");
    if (feedback) {
      feedback.textContent = ok ? "Comando copiado al portapapeles" : "No se pudo copiar. Selecciona el comando y cópialo a mano";
      feedback.classList.add("is-visible");
      window.clearTimeout(feedback._t);
      feedback._t = window.setTimeout(function () {
        feedback.classList.remove("is-visible");
      }, 2400);
    }
    if (el) {
      var label = el.querySelector(".copy-btn-text");
      el.classList.toggle("is-copied", ok);
      if (label) { label.textContent = ok ? "Copiado" : "Reintenta"; }
      el.setAttribute("aria-label", ok ? "Comando copiado" : "No se pudo copiar. Reintenta");
      window.clearTimeout(el._t);
      el._t = window.setTimeout(function () {
        el.classList.remove("is-copied");
        if (label) { label.textContent = "Copiar"; }
        el.setAttribute("aria-label", el.getAttribute("data-copy-original-label") || "Copiar");
      }, 1800);
    }
  }

  var copyBtns = document.querySelectorAll("[data-copy-target]");
  copyBtns.forEach(function (btn) {
    btn.setAttribute("data-copy-original-label", btn.getAttribute("aria-label") || "Copiar");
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
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
    var label = (a.getAttribute("aria-label") || a.textContent || "").trim();
    if (label) { a.setAttribute("aria-label", label + " abre en pestaña nueva"); }
  });
})();