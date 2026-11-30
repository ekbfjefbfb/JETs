/* JET — Escena cinematográfica de producto
   Canvas + frames reales + GSAP ScrollTrigger scrub
   Luz de estudio / Crossfade / Scale sutil / Sin rebotes
   Responsive / DPR-aware / prefers-reduced-motion / Fallback sin GSAP */
(function () {
  "use strict";

  var cinema = document.querySelector("[data-cinema]");
  var canvas = document.getElementById("cinema-canvas");
  if (!cinema || !canvas) { return; }

  var ctx = null;
  try { ctx = canvas.getContext("2d"); } catch (e) { ctx = null; }
  if (!ctx) { return; }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsapReady = window.gsap && window.ScrollTrigger;
  var stage = cinema.querySelector(".cinema-stage");
  var indexEl = cinema.querySelector("[data-cinema-index]");
  var titleEl = cinema.querySelector("[data-cinema-title]");
  var captionEl = cinema.querySelector("[data-cinema-caption]");
  var progressEl = cinema.querySelector("[data-cinema-progress]");
  var chapterEls = document.querySelectorAll(".cinema-chapters li");
  var playButton = cinema.querySelector("[data-cinema-play]");
  var playLabel = cinema.querySelector("[data-cinema-play-label]");
  var fallback = cinema.querySelector(".cinema-fallback");
  if (fallback) {
    fallback.addEventListener("error", function () {
      if (/\.webp(?:$|\?)/.test(fallback.src)) { fallback.src = "screenshots/tasks.png"; }
    }, { once: true });
    if (fallback.complete && !fallback.naturalWidth) { fallback.src = "screenshots/tasks.png"; }
  }

  // Secuencia de 40 fotogramas: 10 por vista, con barrido y crossfade
  // horneados para que el scroll se lea como vídeo, no como diapositivas.
  var FRAME_COUNT = 40;
  var PER_SEGMENT = 10;
  var frames = [
    { title: "Tablero",  caption: "Bandeja enfocada" },
    { title: "Chat",     caption: "Presencia en directo" },
    { title: "Detalle",  caption: "Inspector lateral" },
    { title: "GitHub",   caption: "Cuenta e incidencias" },
  ];

  var images = [];
  var studioLayer = document.createElement("canvas");
  var vignetteLayer = document.createElement("canvas");
  var studioCtx = studioLayer.getContext("2d");
  var vignetteCtx = vignetteLayer.getContext("2d");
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
  var W = 0, H = 0, dpr = 1;
  var frameRect = { x: 0, y: 0, w: 0, h: 0 };
  var lastLabel = -1;
  var copyTimer = 0;
  var bloomFired = false;
  var bloomTimer = 0;
  var resizeFrame = 0;
  var lastMotionRender = 0;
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
    dpr = Math.min(window.devicePixelRatio || 1, W < 640 ? 1.25 : 1.75);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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
    buildLayers();
    render(progress);
  }

  function cover(img, rect) {
    var scale = Math.max(rect.w / img.naturalWidth, rect.h / img.naturalHeight);
    var sw = rect.w / scale;
    var sh = rect.h / scale;
    var sx = (img.naturalWidth - sw) / 2;
    var sy = (img.naturalHeight - sh) / 2;
    return { sx: sx, sy: sy, sw: sw, sh: sh, dx: rect.x, dy: rect.y, dw: rect.w, dh: rect.h };
  }

  function roundedRect(context, r, radius) {
    context.beginPath();
    context.moveTo(r.x + radius, r.y);
    context.arcTo(r.x + r.w, r.y, r.x + r.w, r.y + r.h, radius);
    context.arcTo(r.x + r.w, r.y + r.h, r.x, r.y + r.h, radius);
    context.arcTo(r.x, r.y + r.h, r.x, r.y, radius);
    context.arcTo(r.x, r.y, r.x + r.w, r.y, radius);
    context.closePath();
  }

  function sizeLayer(layer, context) {
    layer.width = canvas.width;
    layer.height = canvas.height;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, W, H);
  }

  function buildLayers() {
    if (!studioCtx || !vignetteCtx) { return; }
    sizeLayer(studioLayer, studioCtx);
    sizeLayer(vignetteLayer, vignetteCtx);

    // Fondo y halo: se calculan una vez por resize, no en cada frame.
    var bg = studioCtx.createRadialGradient(W * 0.5, H * 0.15, 0, W * 0.5, H * 0.5, W * 0.75);
    bg.addColorStop(0, "#202329");
    bg.addColorStop(0.55, "#0f1115");
    bg.addColorStop(1, "#08090b");
    studioCtx.fillStyle = bg;
    studioCtx.fillRect(0, 0, W, H);

    var halo = studioCtx.createRadialGradient(W * 0.5, H * 0.18, 0, W * 0.5, H * 0.18, W * 0.6);
    halo.addColorStop(0, "rgba(245,246,248,0.08)");
    halo.addColorStop(1, "rgba(245,246,248,0)");
    studioCtx.fillStyle = halo;
    studioCtx.fillRect(0, 0, W, H);

    // La sombra difusa es la operación más costosa del canvas: se precache
    // junto al fondo para usar una sola capa de estudio.
    studioCtx.shadowColor = "rgba(0,0,0,0.72)";
    studioCtx.shadowBlur = 42;
    studioCtx.shadowOffsetY = 22;
    roundedRect(studioCtx, frameRect, 14);
    studioCtx.fillStyle = "#000";
    studioCtx.fill();

    var vignette = vignetteCtx.createLinearGradient(0, 0, 0, H);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(0.75, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.55)");
    vignetteCtx.fillStyle = vignette;
    vignetteCtx.fillRect(0, 0, W, H);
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

  function drawFrame(img, alpha, rect, scale, lightSweep, pan) {
    if (!img || !img.complete || !img.naturalWidth) { return; }
    ctx.save();
    ctx.globalAlpha = alpha;

    // Marco con recorte redondeado
    ctx.save();
    roundedRect(ctx, rect, 14);
    ctx.clip();
    var c = cover(img, rect);

    // Scale + pan sutil (sin rebotes)
    ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
    ctx.scale(scale, scale);
    if (pan) { ctx.translate(pan, 0); }
    ctx.translate(-(rect.x + rect.w / 2), -(rect.y + rect.h / 2));
    ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, c.dx, c.dy, c.dw, c.dh);

    // Barrido de luz de estudio
    var lx = rect.x + rect.w * (lightSweep * 1.8 - 0.4);
    var lg = ctx.createLinearGradient(lx - rect.w * 0.25, 0, lx + rect.w * 0.25, 0);
    lg.addColorStop(0, "rgba(255,255,255,0)");
    lg.addColorStop(0.5, "rgba(255,255,255,0.055)");
    lg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = lg;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
    ctx.restore();
  }

  function setLabel(index) {
    if (index === lastLabel || !frames[index]) { return; }
    lastLabel = index;
    if (indexEl) { indexEl.textContent = String(index + 1).padStart(2, "0") + " / " + String(frames.length).padStart(2, "0"); }
    if (titleEl) { titleEl.textContent = frames[index].title; }
    if (captionEl) { captionEl.textContent = frames[index].caption; }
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
    var frameIndex = Math.round(scaled);

    // Capa de estudio precalculada: fondo, halo y sombra.
    ctx.clearRect(0, 0, W, H);
    if (studioCtx) { ctx.drawImage(studioLayer, 0, 0, W, H); }

    var rect = frameRect;
    var breath = Math.sin(p * Math.PI) * 0.01;
    var scale = 1.03 - p * 0.03 + breath;
    var pan = Math.sin(p * Math.PI) * 10;
    var sweep = p * 1.4;
    drawFrame(nearestLoaded(frameIndex), 1, rect, scale, sweep, pan);

    // Color de capítulo: la luz del estudio cambia con cada vista y
    // conduce la mirada hacia la descarga al cerrar la secuencia.
    var chapter = Math.min(frames.length - 1, Math.floor(scaled / PER_SEGMENT));
    var tints = ["200,212,228", "214,203,230", "230,214,194", "224,190,150"];
    var glow = ctx.createRadialGradient(W * 0.5, H * 0.12, 0, W * 0.5, H * 0.3, W * 0.7);
    glow.addColorStop(0, "rgba(" + tints[chapter] + ",0.06)");
    glow.addColorStop(1, "rgba(" + tints[chapter] + ",0)");
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    if (vignetteCtx) { ctx.drawImage(vignetteLayer, 0, 0, W, H); }

    setLabel(chapter);
    chapterEls.forEach(function (el, i) { el.classList.toggle("is-active", i === chapter); });
    if (progressEl) { progressEl.style.width = (p * 100).toFixed(2) + "%"; }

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
    var now = performance.now();
    if (now - lastMotionRender < 1000 / 30) { return; }
    lastMotionRender = now;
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
      pendingDemo = false;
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
        scrub: 0.45,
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
    cinema.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    pendingDemo = true;
    scheduleDemoStart(700);
  }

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
    // Ocultar fallback cuando el canvas está listo
    cinema.classList.add("is-ready");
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
    var frameObserver = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        loadFrames();
        frameObserver.disconnect();
      }
    }, { rootMargin: "300px 0px" });
    frameObserver.observe(cinema);
  } else {
    loadFrames();
  }
})();