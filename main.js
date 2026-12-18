/* JET — Landing interactions
   Scrollytelling con IntersectionObserver · Tabs accesibles ·
   Descarga con detección de SO · Copia de comando con feedback. Sin dependencias. */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;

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
  }

  function requestScrollUI() {
    if (!scrollFrame) { scrollFrame = window.requestAnimationFrame(syncScrollUI); }
  }

  window.requestAnimationFrame(syncScrollUI);
  window.addEventListener("scroll", requestScrollUI, { passive: true });
  window.addEventListener("resize", requestScrollUI, { passive: true });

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

  /* ── Coreografía de página: una sola señal suavizada para todas las secciones ──
     La interpolación usa tiempo real para responder igual a 60 y 120 Hz. */
  var scenes = Array.prototype.map.call(document.querySelectorAll("[data-scene]"), function (el) {
    return { el: el, target: 0, current: 0 };
  });
  var sceneFrame = 0;
  var lastSceneFrame = 0;

  function sceneProgress(el) {
    var r = el.getBoundingClientRect();
    var total = Math.max(1, r.height - window.innerHeight * 0.5);
    return Math.min(1, Math.max(0, -r.top / total));
  }

  function stopScenes() {
    if (sceneFrame) { window.cancelAnimationFrame(sceneFrame); }
    sceneFrame = 0;
    lastSceneFrame = 0;
    scenes.forEach(function (scene) {
      scene.current = 0;
      scene.target = 0;
      scene.el.style.setProperty("--scene-drift", "0px");
      scene.el.style.setProperty("--scene-progress", "0");
    });
  }

  function tickScenes(now) {
    if (reduceMotion) { stopScenes(); return; }
    var elapsed = lastSceneFrame ? Math.min(now - lastSceneFrame, 50) : 1000 / 60;
    lastSceneFrame = now;
    var easing = 1 - Math.exp(-elapsed / 80);
    var moving = false;
    scenes.forEach(function (scene) {
      scene.current += (scene.target - scene.current) * easing;
      if (Math.abs(scene.target - scene.current) < 0.001) { scene.current = scene.target; }
      else { moving = true; }
      var p = scene.current;
      var t = p * p * (3 - 2 * p); // smoothstep
      scene.el.style.setProperty("--scene-drift", ((1 - t) * 18 - t * 18).toFixed(2) + "px");
      scene.el.style.setProperty("--scene-progress", p.toFixed(4));
    });
    if (moving) {
      sceneFrame = window.requestAnimationFrame(tickScenes);
    } else {
      sceneFrame = 0;
      lastSceneFrame = 0;
    }
  }

  function updateScenes() {
    if (reduceMotion) { return; }
    scenes.forEach(function (scene) { scene.target = sceneProgress(scene.el); });
    if (!sceneFrame) { sceneFrame = window.requestAnimationFrame(tickScenes); }
  }

  if (!reduceMotion && (window.scrollY || document.documentElement.scrollTop)) {
    window.requestAnimationFrame(updateScenes);
  }
  window.addEventListener("scroll", updateScenes, { passive: true });
  window.addEventListener("resize", updateScenes, { passive: true });

  // Cambio en caliente: no recargar ni perder scroll, foco o estado. El CSS
  // detiene las transiciones y el cinema desmonta su propio scrub por su lado.
  function onMotionChange() {
    reduceMotion = motionQuery.matches;
    setupReveals();
    if (reduceMotion) { stopScenes(); } else { updateScenes(); }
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
      feedback.textContent = ok ? "Comando copiado al portapapeles" : "No se pudo copiar · Selecciona el comando y cópialo a mano";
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
      el.setAttribute("aria-label", ok ? "Comando copiado" : "No se pudo copiar · Reintenta");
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