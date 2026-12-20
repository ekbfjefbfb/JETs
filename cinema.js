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

  var sweepEl = document.createElement("div");
  sweepEl.className = "cinema-sweep";
  sweepEl.setAttribute("aria-hidden", "true");
  stage.appendChild(sweepEl);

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

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;
  function currentLang() { return document.documentElement.lang === "en" ? "en" : "es"; }
  var UI_TEXT = {
    es: {
      play: "Demo", pause: "Pausa", resume: "Continuar", repeat: "Repetir",
      playAria: "Reproducir demo", pauseAria: "Pausar demo", resumeAria: "Continuar demo", repeatAria: "Repetir demo",
    },
    en: {
      play: "Demo", pause: "Pause", resume: "Resume", repeat: "Replay",
      playAria: "Play demo", pauseAria: "Pause demo", resumeAria: "Resume demo", repeatAria: "Replay demo",
    },
  };
  var playMode = "idle";
  var gsapReady = window.gsap && window.ScrollTrigger;
  var indexEl = cinema.querySelector("[data-cinema-index]");
  var titleEl = cinema.querySelector("[data-cinema-title]");
  var captionEl = cinema.querySelector("[data-cinema-caption]");
  var progressEl = cinema.querySelector("[data-cinema-progress]");
  var chapterEls = document.querySelectorAll(".cinema-chapters li");
  var chapterButtons = document.querySelectorAll(".cinema-chapter");
  var chapterList = document.querySelector(".cinema-chapters");
  var playButton = cinema.querySelector("[data-cinema-play]");
  var playLabel = cinema.querySelector("[data-cinema-play-label]");
  var fallback = cinema.querySelector(".cinema-fallback");
  if (titleEl) { titleEl.setAttribute("tabindex", "-1"); }
  if (playButton) { playButton.setAttribute("aria-controls", frameLayer.id); }
  if (fallback) {
    fallback.addEventListener("error", function () {
      if (/\.webp(?:$|\?)/.test(fallback.src)) {
        fallback.removeAttribute("srcset");
        fallback.removeAttribute("sizes");
        fallback.src = "screenshots/tasks.png";
      }
    }, { once: true });
    if (fallback.complete && !fallback.naturalWidth) {
      fallback.removeAttribute("srcset");
      fallback.removeAttribute("sizes");
      fallback.src = "screenshots/tasks.png";
    }
  }

  // Secuencia de 40 fotogramas: 10 por vista, mezclados en capas CSS.
  var FRAME_COUNT = 40;
  var PER_SEGMENT = 10;
  var frames = [
    { es: { title: "Tablero", caption: "Bandeja enfocada" }, en: { title: "Board", caption: "Focused inbox" } },
    { es: { title: "Chat", caption: "Presencia en directo" }, en: { title: "Chat", caption: "Live presence" } },
    { es: { title: "Detalle", caption: "Inspector lateral" }, en: { title: "Detail", caption: "Side inspector" } },
    { es: { title: "GitHub", caption: "Cuenta e incidencias" }, en: { title: "GitHub", caption: "Account and issues" } },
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
  var resizeFrame = 0;
  var scrollTween = null;
  var scrollState = { p: 0 };
  var scrollSuspended = false;
  var demoTween = null;
  var demoActive = false;
  var pendingDemo = false;
  var pendingChapter = null;
  var pendingDemoFocus = false;
  var chapterFocusTimer = 0;
  var playHadFocus = false;
  var programmaticScrollUntil = 0;
  var motionRestoreProgress = null;
  var scrubRestoreGuardUntil = 0;
  var frameFailure = false;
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

  var shownIndex = -1;
  function loadedFrame(index) {
    var img = images[index];
    return img && img.complete && img.naturalWidth ? img : null;
  }

  function frameAtOrHold(index) {
    var img = loadedFrame(index);
    if (img) { shownIndex = index; return img; }
    var held = shownIndex >= 0 ? loadedFrame(shownIndex) : null;
    return held || nearestLoaded(index);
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

  function presentFrames(first, second, blend) {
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

    if (first) { first.style.opacity = "1"; }
    if (second) { second.style.opacity = blend.toFixed(4); }
  }

  function setLabel(index, force) {
    if ((!force && index === lastLabel) || !frames[index]) { return; }
    lastLabel = index;
    var copy = frames[index][currentLang()] || frames[index].es;
    if (indexEl) { indexEl.textContent = String(index + 1).padStart(2, "0") + " / " + String(frames.length).padStart(2, "0"); }
    if (titleEl) { titleEl.textContent = copy.title; }
    if (captionEl) { captionEl.textContent = copy.caption; }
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
    // La luz recorre la escena y la ventana se abre con el scroll: solo
    // transform directo, sin invalidar estilo del subtree con variables.
    sweepEl.style.transform = "translate3d(" + ((p * 282) - 100).toFixed(1) + "%, 0, 0)";
    frameWindow.style.transform = "scale(" + (0.955 + Math.min(1, p / 0.3) * 0.045).toFixed(4) + ")";
    var scaled = p * (FRAME_COUNT - 1);
    var frameIndex = Math.floor(scaled);
    var nextFrameIndex = Math.min(FRAME_COUNT - 1, frameIndex + 1);
    var blend = scaled - frameIndex;

    // Sin saltos hacia atrás: si el frame pedido aún no está, se conserva el
    // último pintado. El crossfade solo ocurre entre vecinos reales.
    var currentFrame = frameAtOrHold(frameIndex);
    var nextFrame = loadedFrame(nextFrameIndex);
    presentFrames(currentFrame, nextFrame && nextFrame !== currentFrame ? nextFrame : null, blend);

    var chapter = Math.min(frames.length - 1, Math.floor(scaled / PER_SEGMENT));

    setLabel(chapter);
    if (progressEl) { progressEl.style.transform = "scaleX(" + p.toFixed(4) + ")"; }
  }

  function renderMotion(p) {
    progress = p;
    render(progress);
  }

  function setPlayUI(mode) {
    if (!playButton) { return; }
    playMode = mode;
    var copy = UI_TEXT[currentLang()];
    var label = copy.play;
    var aria = copy.playAria;
    if (mode === "playing") {
      label = copy.pause;
      aria = copy.pauseAria;
    } else if (mode === "complete") {
      label = copy.repeat;
      aria = copy.repeatAria;
    } else if (mode === "paused" || (progress > 0.02 && progress < 0.98)) {
      label = copy.resume;
      aria = copy.resumeAria;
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
    // El enlace del hero conserva su ancla a #producto: desactivar la
    // reproducción no debe convertir un control útil en texto muerto ni
    // destruir su icono. Al volver el motion, el mismo control se reactiva.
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
    window.clearTimeout(chapterFocusTimer);
    if (resumeScrollFrame) {
      window.cancelAnimationFrame(resumeScrollFrame);
      resumeScrollFrame = 0;
    }
    if (demoActive) {
      stopDemo(false);
      return;
    }
    if (progress >= 0.995) { progress = 0; }
    // Un capítulo puede haber iniciado un smooth scroll. Lo cancelamos en la
    // posición actual: sus eventos restantes no deben parecer una
    // interrupción manual de la última orden, que es Reproducir.
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
    programmaticScrollUntil = performance.now() + 400;
    scrollTween.pause();
    scrollSuspended = true;
    demoActive = true;
    demoStartedAt = performance.now();
    cinema.classList.add("is-demo-playing");
    setPlayUI("playing");
    if (playButton && pendingDemoFocus) {
      pendingDemoFocus = false;
      focusPlayButton();
    }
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
    // p es progreso ABSOLUTO de la escena (0→1), no un valor relativo desde
    // la posición actual. Inicializarlo en `progress` hacía que GSAP
    // interpolara de nuevo y convirtiera, por ejemplo, 0,625 en 0,859.
    scrollState.p = 0;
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
        // Tras restaurar motion, el scrub tiene ~150 ms de suavizado interno.
        // Se ignora ese tramo para no pintar capítulos intermedios falsos.
        if (performance.now() < scrubRestoreGuardUntil) { return; }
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

  function focusChapterTitle(delay) {
    if (!titleEl) { return; }
    window.clearTimeout(chapterFocusTimer);
    function applyFocus() {
      try { titleEl.focus({ preventScroll: true }); } catch (_) { titleEl.focus(); }
      var rect = titleEl.getBoundingClientRect();
      if (rect.top < 72 || rect.bottom > window.innerHeight) {
        // En Firefox el smooth scroll puede seguir en curso: foco invisible no
        // es una entrega válida. Centramos el destino y conservamos el foco.
        titleEl.scrollIntoView({ behavior: "instant", block: "center" });
        programmaticScrollUntil = performance.now() + 250;
        try { titleEl.focus({ preventScroll: true }); } catch (_) { titleEl.focus(); }
      }
    }
    if (delay > 0) { chapterFocusTimer = window.setTimeout(applyFocus, delay); }
    else { applyFocus(); }
  }

  function focusPlayButton() {
    if (!playButton) { return; }
    try { playButton.focus({ preventScroll: true }); } catch (_) { playButton.focus(); }
    var rect = playButton.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      // En máquinas lentas el smooth scroll puede seguir en curso cuando la
      // demo arranca: el foco de teclado nunca debe quedar fuera de pantalla.
      playButton.scrollIntoView({ behavior: "instant", block: "center" });
      programmaticScrollUntil = performance.now() + 250;
      try { playButton.focus({ preventScroll: true }); } catch (_) { playButton.focus(); }
    }
  }

  function requestDemo(fromKeyboard) {
    if (!gsapReady || reduceMotion || cinema.classList.contains("demo-disabled")) { return; }
    window.clearTimeout(chapterFocusTimer);
    loadFrames();
    pendingDemoFocus = fromKeyboard === true;
    programmaticScrollUntil = performance.now() + 900;
    cinema.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    pendingDemo = true;
    scheduleDemoStart(700);
  }

  // Los capítulos no son decoración: llevan a esa parte de la secuencia.
  function jumpToChapter(chapter, fromKeyboard) {
    if (frameFailure) { return; }
    window.clearTimeout(chapterFocusTimer);
    // Cancela un scrollIntoView anterior (por ejemplo, Ver demo) antes de
    // aplicar el capítulo: el desplazamiento viejo no puede ganar al nuevo.
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
    programmaticScrollUntil = performance.now() + 250;
    loadFrames();
    pendingChapter = chapter;
    // La última intención manda también si los frames aún están cargando.
    pendingDemo = false;
    pendingDemoFocus = false;
    window.clearTimeout(demoStartTimer);
    if (resumeScrollFrame) {
      window.cancelAnimationFrame(resumeScrollFrame);
      resumeScrollFrame = 0;
    }
    if (demoActive) { stopDemo(false); }
    var fraction = (chapter + 0.5) / frames.length;
    if (!scrollTween || !scrollTween.scrollTrigger) {
      // Sin scrub (movimiento reducido, sin GSAP o frames cargando), el salto
      // es directo. setup() aplicará pendingChapter cuando lleguen los datos.
      progress = fraction;
      render(fraction);
      if (!gsapReady || reduceMotion) { pendingChapter = null; }
      if (fromKeyboard) { focusChapterTitle(0); }
      return;
    }
    pendingChapter = null;
    if (scrollSuspended) { resumeScroll(); }
    var trigger = scrollTween.scrollTrigger;
    var target = trigger.start + (trigger.end - trigger.start) * fraction;
    window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
    if (!reduceMotion) { programmaticScrollUntil = performance.now() + 900; }
    if (fromKeyboard) { focusChapterTitle(reduceMotion ? 0 : 500); }
  }
  var keyboardActivation = false;
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") { keyboardActivation = true; }
    if (["PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"].indexOf(event.key) !== -1) {
      programmaticScrollUntil = 0;
    }
  });
  document.addEventListener("pointerdown", function () { keyboardActivation = false; });
  function isKeyboardActivation(event) {
    // Firefox puede emitir click.detail=1 también al activar con Enter.
    var keyboard = keyboardActivation || event.detail === 0;
    keyboardActivation = false;
    return keyboard;
  }
  chapterButtons.forEach(function (button) {
    button.addEventListener("click", function (event) {
      jumpToChapter(Number(button.getAttribute("data-chapter")) || 0, isKeyboardActivation(event));
    });
  });

  if (playButton) { playButton.addEventListener("click", startDemo); }
  document.addEventListener("focusin", function (event) {
    // El navegador puede ocultar Play antes de emitir motionchange. Recordar
    // el último foco visible permite devolverlo al capítulo correcto.
    playHadFocus = event.target === playButton;
  });
  document.querySelectorAll("[data-demo-trigger]").forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      if (!gsapReady || reduceMotion || cinema.classList.contains("demo-disabled")) { return; }
      event.preventDefault();
      requestDemo(isKeyboardActivation(event));
    });
  });
  window.addEventListener("scroll", function () {
    if (pendingDemo) {
      scheduleDemoStart(180);
      return;
    }
    if (demoActive) {
      if (performance.now() > programmaticScrollUntil && performance.now() - demoStartedAt > 120) {
        stopDemo(true);
      }
    } else if (scrollSuspended && scrollTween) {
      setPlayUI("idle");
      scheduleScrollResume();
    }
  }, { passive: true });
  function manualScrollIntent() {
    // Rueda, trackpad y touch son intención explícita: interrumpen al instante
    // aunque todavía exista un smooth scroll programático en curso.
    programmaticScrollUntil = 0;
    if (demoActive) { stopDemo(true); }
  }
  window.addEventListener("wheel", manualScrollIntent, { passive: true });
  window.addEventListener("touchmove", manualScrollIntent, { passive: true });

  function setup() {
    if (frameFailure) { return; }
    // Ocultar fallback cuando las capas de imágenes están listas.
    cinema.classList.add("is-ready");
    frameLayer.style.display = "block";
    if (fallback) { fallback.setAttribute("aria-hidden", "true"); }
    resize();

    var chapterToRestore = pendingChapter;
    var progressToRestore = motionRestoreProgress;
    pendingChapter = null;
    motionRestoreProgress = null;
    if (reduceMotion || !gsapReady) {
      disableDemo();
      if (progressToRestore !== null) { progress = progressToRestore; }
      else if (chapterToRestore !== null) { progress = (chapterToRestore + 0.5) / frames.length; }
      render(progress); // estático, conservando la elección del usuario
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);
    scrollTween = createScrollTween();
    cinema.classList.add("can-play");
    setPlayUI("idle");
    if (progressToRestore !== null && scrollTween.scrollTrigger) {
      // La demo avanza sin mover el scroll. Al volver el motion, alinear el
      // scrub con el frame visible evita que el capítulo salte hacia atrás.
      var restoreTrigger = scrollTween.scrollTrigger;
      window.scrollTo({
        top: restoreTrigger.start + (restoreTrigger.end - restoreTrigger.start) * progressToRestore,
        behavior: "instant",
      });
      programmaticScrollUntil = performance.now() + 250;
      // Sincroniza el tween en el mismo frame: sin esto el scrub interpolaba
      // desde 0 y la escena parpadeaba por Tablero/Chat antes de asentarse.
      scrollTween.progress(restoreTrigger.progress);
      scrollState.p = restoreTrigger.progress;
      progress = progressToRestore;
      render(progress);
      scrubRestoreGuardUntil = performance.now() + 250;
    } else if (chapterToRestore !== null && scrollTween.scrollTrigger) {
      var fraction = (chapterToRestore + 0.5) / frames.length;
      var trigger = scrollTween.scrollTrigger;
      window.scrollTo({
        top: trigger.start + (trigger.end - trigger.start) * fraction,
        behavior: "smooth",
      });
      programmaticScrollUntil = performance.now() + 900;
    } else if (pendingDemo) {
      scheduleDemoStart(180);
    }
  }

  function handleMotionChange() {
    reduceMotion = motionQuery.matches;
    if (frameFailure) { return; }
    if (reduceMotion) {
      pendingDemo = false;
      pendingDemoFocus = false;
      window.clearTimeout(demoStartTimer);
      window.clearTimeout(chapterFocusTimer);
      // Si el foco estaba en Reproducir, ese botón desaparece: lo llevamos al
      // título visible, no a un capítulo que puede quedar fuera de pantalla.
      var activeElement = document.activeElement;
      var playLostFocus = activeElement === playButton || activeElement === document.body || activeElement === document.documentElement;
      if (playButton && playHadFocus && playLostFocus) { focusChapterTitle(0); }
      if (resumeScrollFrame) {
        window.cancelAnimationFrame(resumeScrollFrame);
        resumeScrollFrame = 0;
      }
      motionRestoreProgress = progress;
      stopDemo(false);
      if (scrollTween) {
        if (scrollTween.scrollTrigger) { scrollTween.scrollTrigger.kill(); }
        scrollTween.kill();
        scrollTween = null;
      }
      scrollSuspended = false;
      cinema.classList.remove("is-changing");
      disableDemo();
      render(progress); // mismo capítulo y scroll; solo se detiene el movimiento
      return;
    }
    if (!gsapReady) { return; }
    cinema.classList.remove("demo-disabled");
    if (anchorsReady) { setup(); }
  }
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", handleMotionChange);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(handleMotionChange);
  }
  document.addEventListener("jet:langchange", function () {
    if (lastLabel >= 0) { setLabel(lastLabel, true); }
    if (playButton) { setPlayUI(playMode); }
  });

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
    if (frameFailure) { return; }
    frameFailure = true;
    pendingDemo = false;
    pendingChapter = null;
    pendingDemoFocus = false;
    window.clearTimeout(demoStartTimer);
    window.clearTimeout(chapterFocusTimer);
    stopDemo(false);
    if (scrollTween) {
      if (scrollTween.scrollTrigger) { scrollTween.scrollTrigger.kill(); }
      scrollTween.kill();
      scrollTween = null;
    }
    scrollSuspended = false;
    cinema.classList.remove("is-ready", "is-changing");
    frameLayer.style.display = "none";
    frameWindow.replaceChildren();
    frameNodes = [null, null];
    if (fallback) { fallback.removeAttribute("aria-hidden"); }
    progress = 0;
    lastLabel = -1;
    setLabel(0, true);
    render(0);
    if (chapterList) { chapterList.hidden = true; }
    chapterButtons.forEach(function (button) { button.disabled = true; });
    disableDemo();
  }
  function finishFallbackCheck() {
    // Un frame ausente ya se resuelve con nearestLoaded(). Solo el fallo
    // total cambia al modo estático; nunca descartamos frames válidos.
    if (loaded === FRAME_COUNT && failed === FRAME_COUNT) { keepFallback(); }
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
      // Decodificar en tiempo libre: el scroll nunca paga la decodificación.
      if (img.decode) {
        var run = function () { img.decode().catch(function () {}); };
        if (window.requestIdleCallback) { window.requestIdleCallback(run, { timeout: 1200 }); }
        else { window.setTimeout(run, 120); }
      }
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