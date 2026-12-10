/* JET — Escena cinematográfica de producto
   Frames reales + CSS compositing + GSAP ScrollTrigger scrub
   Luz de estudio / Crossfade / Scale sutil / Sin rebotes
   Responsive / DPR-aware / prefers-reduced-motion / Fallback sin GSAP */
(function () {
  "use strict";

  var cinema = document.querySelector("[data-cinema]");
  var canvas = document.getElementById("cinema-canvas");
  var stage = cinema && cinema.querySelector(".cinema-stage");
  if (!cinema || !canvas || !stage) { return; }

  var frameLayer = document.createElement("div");
  var frameWindow = document.createElement("div");
  frameLayer.className = "cinema-frame-layer";
  frameLayer.id = "cinema-frames";
  frameLayer.setAttribute("aria-hidden", "true");
  frameWindow.className = "cinema-frame-window";
  frameLayer.appendChild(frameWindow);
  frameLayer.style.display = "none";
  canvas.style.display = "none";
  stage.insertBefore(frameLayer, canvas.nextSibling);

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsapReady = window.gsap && window.ScrollTrigger;
  var indexEl = cinema.querySelector("[data-cinema-index]");
  var titleEl = cinema.querySelector("[data-cinema-title]");
  var captionEl = cinema.querySelector("[data-cinema-caption]");
  var progressEl = cinema.querySelector("[data-cinema-progress]");
  var chapterEls = document.querySelectorAll(".cinema-chapters li");
  var chapterButtons = document.querySelectorAll(".cinema-chapter");
  var playButton = cinema.querySelector("[data-cinema-play]");
  var playLabel = cinema.querySelector("[data-cinema-play-label]");
  var fallback = cinema.querySelector(".cinema-fallback");
  if (playButton) { playButton.setAttribute("aria-controls", frameLayer.id); }
  if (fallback) {
    fallback.addEventListener("error", function () {
      if (/\.webp(?:$|\?)/.test(fallback.src)) { fallback.src = "screenshots/tasks.png"; }
    }, { once: true });
    if (fallback.complete && !fallback.naturalWidth) { fallback.src = "screenshots/tasks.png"; }
  }

  // Secuencia de 40 fotogramas: 10 por vista, mezclados en capas CSS.
  var FRAME_COUNT = 40;
  var PER_SEGMENT = 10;
  var frames = [
    { title: "Tablero",  caption: "Bandeja enfocada" },
    { title: "Chat",     caption: "Presencia en directo" },
    { title: "Detalle",  caption: "Inspector lateral" },
    { title: "GitHub",   caption: "Cuenta e incidencias" },
  ];

  var images = [];
  var frameNodes = [null, null];
  var loaded = 0;
  var failed = 0;
  var anchors = [];
  for (var ai = 0; ai < FRAME_COUNT; ai += 8) { anchors.push(ai); }
  if (anchors[anchors.length - 1] !== FRAME_COUNT - 1) { anchors.push(FRAME_COUNT - 1); }
  var anchorDone = 0;
  var anchorFailed = 0;
  var anchorsReady = false;
  var restStarted = false;
  var progress = 0;
  var W = 0, H = 0;
  var frameRect = { x: 0, y: 0, w: 0, h: 0 };
  var lastLabel = -1;
  var copyTimer = 0;
  var bloomFired = false;
  var bloomTimer = 0;
  var resizeFrame = 0;
  var scrollTween = null;
  var scrollState = { p: 0 };
  var scrollSuspended = false;
  var demoTween = null;
  var demoActive = false;
  var pendingDemo = false;
  var demoStartTimer = 0;
  var demoStartedAt = 0;
  var resumeScrollFrame = 0;

  function resize() {
    var rect = stage.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);

    var side = Math.max(28, Math.min(W * 0.075, 100));
    var top = Math.max(42, H * 0.09);
    var bottom = Math.max(72, H * 0.15);
    var maxW = W - side * 2;
    var maxH = H - top - bottom;
    var frameW = Math.min(maxW, maxH * 1.6);
    var frameH = frameW / 1.6;
    frameRect = {
      x: (W - frameW) / 2,
      y: top + (maxH - frameH) / 2,
      w: frameW,
      h: frameH,
    };
    frameWindow.style.width = frameRect.w + "px";
    frameWindow.style.height = frameRect.h + "px";
    frameWindow.style.left = frameRect.x + "px";
    frameWindow.style.top = frameRect.y + "px";
    render(progress);
  }

  function nearestLoaded(index) {
    if (images[index] && images[index].complete && images[index].naturalWidth) { return images[index]; }
    for (var offset = 1; offset < FRAME_COUNT; offset += 1) {
      var before = images[index - offset];
      var after = images[index + offset];
      if (before && before.complete && before.naturalWidth) { return before; }
      if (after && after.complete && after.naturalWidth) { return after; }
    }
    return null;
  }

  function presentFrames(first, second, blend, scale, pan) {
    if (frameNodes[0] !== first || frameNodes[1] !== second) {
      frameWindow.replaceChildren();
      frameNodes = [first, second];
      frameNodes.forEach(function (image) {
        if (!image) { return; }
        image.className = "cinema-frame";
        image.alt = "";
        image.setAttribute("aria-hidden", "true");
        image.draggable = false;
        frameWindow.appendChild(image);
      });
    }

    var transform = "translate3d(" + pan.toFixed(2) + "px, 0, 0) scale(" + scale.toFixed(4) + ")";
    if (first) {
      first.style.opacity = "1";
      first.style.transform = transform;
    }
    if (second) {
      second.style.opacity = blend.toFixed(4);
      second.style.transform = transform;
    }
  }

  function setLabel(index) {
    if (index === lastLabel || !frames[index]) { return; }
    lastLabel = index;
    if (indexEl) { indexEl.textContent = String(index + 1).padStart(2, "0") + " / " + String(frames.length).padStart(2, "0"); }
    if (titleEl) { titleEl.textContent = frames[index].title; }
    if (captionEl) { captionEl.textContent = frames[index].caption; }
    chapterEls.forEach(function (el, i) {
      var active = i === index;
      el.classList.toggle("is-active", active);
      var button = el.querySelector(".cinema-chapter");
      if (button) {
        if (active) { button.setAttribute("aria-current", "step"); }
        else { button.removeAttribute("aria-current"); }
      }
    });
    if (!reduceMotion && cinema.classList.contains("is-ready")) {
      cinema.classList.remove("is-changing");
      void cinema.offsetWidth; // reinicia la animación de entrada
      cinema.classList.add("is-changing");
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(function () {
        cinema.classList.remove("is-changing");
      }, 520);
    }
  }

  function render(p) {
    if (!W || !H) { return; }
    p = Math.max(0, Math.min(1, p));
    var scaled = p * (FRAME_COUNT - 1);
    var frameIndex = Math.floor(scaled);
    var nextFrameIndex = Math.min(FRAME_COUNT - 1, frameIndex + 1);
    var blend = scaled - frameIndex;

    var breath = Math.sin(p * Math.PI) * 0.01;
    var scale = 1.03 - p * 0.03 + breath;
    var pan = Math.sin(p * Math.PI) * 10;
    var currentFrame = nearestLoaded(frameIndex);
    var nextFrame = nearestLoaded(nextFrameIndex);
    var firstFrame = currentFrame || nextFrame;
    var secondFrame = currentFrame && nextFrame !== currentFrame ? nextFrame : null;
    presentFrames(firstFrame, secondFrame, blend, scale, pan);

    var chapter = Math.min(frames.length - 1, Math.floor(scaled / PER_SEGMENT));

    setLabel(chapter);
    if (progressEl) { progressEl.style.transform = "scaleX(" + p.toFixed(4) + ")"; }

    // Liberación única al cerrar la secuencia: el movimiento desemboca en la descarga.
    if (!reduceMotion) {
      if (p > 0.92 && !bloomFired) {
        bloomFired = true;
        cinema.classList.add("is-blooming");
        window.clearTimeout(bloomTimer);
        bloomTimer = window.setTimeout(function () {
          cinema.classList.remove("is-blooming");
        }, 720);
      } else if (p < 0.6 && bloomFired) {
        bloomFired = false;
      }
    }
  }

  function renderMotion(p) {
    progress = p;
    render(progress);
  }

  function setPlayUI(mode) {
    if (!playButton) { return; }
    var label = "Demo";
    var aria = "Reproducir demo";
    if (mode === "playing") {
      label = "Pausa";
      aria = "Pausar demo";
    } else if (mode === "complete") {
      label = "Repetir";
      aria = "Repetir demo";
    } else if (mode === "paused" || (progress > 0.02 && progress < 0.98)) {
      label = "Continuar";
      aria = "Continuar demo";
    }
    playButton.classList.toggle("is-playing", mode === "playing");
    playButton.setAttribute("aria-label", aria);
    playButton.setAttribute("aria-pressed", mode === "playing" ? "true" : "false");
    if (playLabel) { playLabel.textContent = label; }
  }

  function disableDemo() {
    cinema.classList.remove("can-play");
    cinema.classList.add("demo-disabled");
    pendingDemo = false;
    window.clearTimeout(demoStartTimer);
    if (scrollTween && scrollSuspended) { resumeScroll(); }
    var trigger = document.querySelector("[data-demo-trigger]");
    if (trigger) {
      trigger.textContent = "Ver demo";
      trigger.removeAttribute("data-demo-trigger");
    }
  }

  function stopDemo(restoreScroll) {
    if (demoTween) {
      demoTween.kill();
      demoTween = null;
    }
    demoActive = false;
    cinema.classList.remove("is-demo-playing");
    setPlayUI(restoreScroll ? "idle" : "paused");
    if (restoreScroll && scrollTween) { scheduleScrollResume(); }
  }

  function startDemo() {
    if (!scrollTween || reduceMotion) { return; }
    pendingDemo = false;
    window.clearTimeout(demoStartTimer);
    if (resumeScrollFrame) {
      window.cancelAnimationFrame(resumeScrollFrame);
      resumeScrollFrame = 0;
    }
    if (demoActive) {
      stopDemo(false);
      return;
    }
    if (progress >= 0.995) { progress = 0; }
    scrollTween.pause();
    scrollSuspended = true;
    demoActive = true;
    demoStartedAt = performance.now();
    cinema.classList.add("is-demo-playing");
    setPlayUI("playing");
    var playState = { p: progress };
    demoTween = window.gsap.to(playState, {
      p: 1,
      duration: Math.max(2.4, (1 - progress) * 5.6),
      ease: "none",
      onUpdate: function () {
        renderMotion(playState.p);
      },
      onComplete: function () {
        demoTween = null;
        demoActive = false;
        progress = 1;
        render(1);
        cinema.classList.remove("is-demo-playing");
        setPlayUI("complete");
      },
    });
  }

  function scheduleDemoStart(delay) {
    window.clearTimeout(demoStartTimer);
    demoStartTimer = window.setTimeout(function () {
      if (!pendingDemo) { return; }
      startDemo();
    }, delay);
  }

  function createScrollTween() {
    scrollState.p = progress;
    return window.gsap.to(scrollState, {
      p: 1,
      ease: "none",
      scrollTrigger: {
        trigger: cinema,
        start: "top top+=72",
        end: "+=75%",
        scrub: 0.15,
        invalidateOnRefresh: true,
        onScrubComplete: function () {
          progress = scrollState.p;
          render(progress);
        },
      },
      onUpdate: function () {
        renderMotion(scrollState.p);
      },
    });
  }

  function resumeScroll() {
    if (!scrollTween) { return; }
    if (scrollTween.scrollTrigger) { scrollTween.scrollTrigger.kill(); }
    scrollTween.kill();
    scrollSuspended = false;
    scrollTween = createScrollTween();
    if (scrollTween.scrollTrigger) {
      progress = scrollTween.scrollTrigger.progress;
      render(progress);
    }
  }

  function scheduleScrollResume() {
    if (resumeScrollFrame || !scrollSuspended) { return; }
    resumeScrollFrame = window.requestAnimationFrame(function () {
      resumeScrollFrame = 0;
      if (!demoActive) { resumeScroll(); }
    });
  }

  function requestDemo() {
    if (!gsapReady || reduceMotion || cinema.classList.contains("demo-disabled")) { return; }
    loadFrames();
    cinema.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    pendingDemo = true;
    scheduleDemoStart(700);
  }

  // Los capítulos no son decoración: llevan a esa parte de la secuencia.
  function jumpToChapter(chapter) {
    loadFrames();
    var fraction = (chapter + 0.5) / frames.length;
    if (!scrollTween || !scrollTween.scrollTrigger) {
      // Sin scrub (movimiento reducido o sin GSAP) el salto es directo.
      progress = fraction;
      render(fraction);
      return;
    }
    pendingDemo = false;
    window.clearTimeout(demoStartTimer);
    if (demoActive) { stopDemo(false); }
    if (scrollSuspended) { resumeScroll(); }
    var trigger = scrollTween.scrollTrigger;
    var target = trigger.start + (trigger.end - trigger.start) * fraction;
    window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
  }
  chapterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      jumpToChapter(Number(button.getAttribute("data-chapter")) || 0);
    });
  });

  if (playButton) { playButton.addEventListener("click", startDemo); }
  document.querySelectorAll("[data-demo-trigger]").forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      if (!gsapReady || reduceMotion || cinema.classList.contains("demo-disabled")) { return; }
      event.preventDefault();
      requestDemo();
    });
  });
  window.addEventListener("scroll", function () {
    if (pendingDemo) {
      scheduleDemoStart(180);
      return;
    }
    if (demoActive) {
      if (performance.now() - demoStartedAt > 120) { stopDemo(true); }
    } else if (scrollSuspended && scrollTween) {
      setPlayUI("idle");
      scheduleScrollResume();
    }
  }, { passive: true });

  function setup() {
    // Ocultar fallback cuando las capas de imágenes están listas.
    cinema.classList.add("is-ready");
    frameLayer.style.display = "block";
    if (fallback) { fallback.setAttribute("aria-hidden", "true"); }
    resize();

    if (reduceMotion || !gsapReady) {
      disableDemo();
      render(0); // frame estático, sin pin ni scrub
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);
    scrollTween = createScrollTween();
    cinema.classList.add("can-play");
    setPlayUI("idle");
    if (pendingDemo) { scheduleDemoStart(180); }
  }

  function scheduleResize() {
    if (resizeFrame) { return; }
    resizeFrame = window.requestAnimationFrame(function () {
      resizeFrame = 0;
      resize();
      if (window.ScrollTrigger) { window.ScrollTrigger.refresh(); }
    });
  }

  window.addEventListener("resize", scheduleResize, { passive: true });

  // Precarga por pasadas: primero los anclas (cada 8 fotogramas) para que
  // el scrubbing arranque enseguida, y el resto en segundo plano y baja
  // prioridad. Mientras falta un frame se dibuja el vecino ya decodificado.
  var framesStarted = false;
  function isAnchor(index) { return anchors.indexOf(index) !== -1; }
  function keepFallback() {
    cinema.classList.remove("is-ready");
    frameLayer.style.display = "none";
    frameWindow.replaceChildren();
    frameNodes = [null, null];
    disableDemo();
  }
  function finishFallbackCheck() {
    if (loaded === FRAME_COUNT && failed > 0) { keepFallback(); }
  }
  function loadRest() {
    if (restStarted) { return; }
    restStarted = true;
    for (var i = 0; i < FRAME_COUNT; i += 1) {
      if (!isAnchor(i)) { requestFrame(i, "low"); }
    }
  }
  function anchorDoneNow() {
    anchorDone += 1;
    if (anchorDone !== anchors.length || anchorsReady) { return; }
    if (anchorFailed === anchors.length) { keepFallback(); return; }
    anchorsReady = true;
    setup();
    loadRest();
  }
  function requestFrame(index, priority) {
    var img = new Image();
    img.decoding = "async";
    if (priority && img.fetchPriority !== undefined) { img.fetchPriority = priority; }
    img.onload = function () {
      images[index] = img;
      loaded += 1;
      if (!anchorsReady && isAnchor(index)) { anchorDoneNow(); }
      finishFallbackCheck();
    };
    img.onerror = function () {
      failed += 1;
      loaded += 1;
      if (!anchorsReady && isAnchor(index)) { anchorFailed += 1; anchorDoneNow(); }
      finishFallbackCheck();
    };
    img.src = "screenshots/sequence/frame-" + String(index + 1).padStart(3, "0") + ".webp";
    images[index] = img;
  }
  function loadFrames() {
    if (framesStarted) { return; }
    framesStarted = true;
    anchors.forEach(function (index) { requestFrame(index, "high"); });
  }

  if ("IntersectionObserver" in window) {
    // El hero compacto puede dejar el cinema dentro del primer viewport móvil.
    // En ese caso la portada estática basta hasta que hay intención real de
    // recorrerlo; así no descargamos varios MB de fotogramas durante el LCP.
    var cinemaInView = false;
    var frameObserver = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) { return; }
      cinemaInView = true;
      if (window.scrollY || document.documentElement.scrollTop) {
        loadFrames();
        frameObserver.disconnect();
      }
    }, { rootMargin: "0px" });
    frameObserver.observe(cinema);
    window.addEventListener("scroll", function () {
      if (!cinemaInView || framesStarted) { return; }
      loadFrames();
      frameObserver.disconnect();
    }, { passive: true });
  } else {
    loadFrames();
  }
})();