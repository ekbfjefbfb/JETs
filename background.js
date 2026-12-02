/* JET — Fondo vivo (canvas)
   Movimiento constante y fluido: geometría áurea + Vitruvio + campo de partículas.
   Nada estático. Parallax de scroll y puntero. Un solo requestAnimationFrame.
   Pausa solo en prefers-reduced-motion o pestaña oculta. Consciente de DPR.
   Sin dependencias. */
(function () {
  "use strict";

  var canvas = document.getElementById("bg-canvas");
  if (!canvas) { return; }
  var ctx = null;
  try { ctx = canvas.getContext("2d", { alpha: false }); } catch (e) { ctx = null; }
  if (!ctx) { return; }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PHI = 1.6180339887;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 0, H = 0, cx = 0, cy = 0, base = 0;

  var scrollY = window.scrollY || 0;
  var pointerX = 0, pointerY = 0;
  var smoothPX = 0, smoothPY = 0, smoothScroll = 0;

  // Campo de partículas que orbita lentamente
  var N = 32;
  var particles = [];
  for (var i = 0; i < N; i++) {
    particles.push({
      ring: 0.35 + Math.random() * 0.95,   // radio relativo
      speed: 0.00002 + Math.random() * 0.00005,
      phase: Math.random() * Math.PI * 2,
      size: 0.7 + Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
      orbitTilt: (Math.random() - 0.5) * 0.5,
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    base = Math.min(W, H) / PHI;
    if (reduceMotion) { draw(0); }
  }

  function drawBackground(t) {
    var breathe = reduceMotion ? 0.5 : Math.sin(t * 0.00035) * 0.5 + 0.5;
    var wave = reduceMotion ? 0 : Math.sin(t * 0.0002) * 0.5 + 0.5;
    var ox = smoothPX * base * 0.18 + Math.cos(t * 0.00016) * base * 0.05;
    var oy = smoothPY * base * 0.18 + smoothScroll * 0.04 + Math.sin(t * 0.00014) * base * 0.05;
    var g = ctx.createRadialGradient(
      cx + ox, cy + oy, base * 0.08,
      cx, cy, base * (1.5 + wave * 0.25)
    );
    g.addColorStop(0, "rgba(28, 30, 35, " + (0.92 + breathe * 0.06).toFixed(3) + ")");
    g.addColorStop(0.5, "rgba(14, 15, 18, 0.98)");
    g.addColorStop(1, "rgba(8, 9, 11, 1)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function drawGeometry(t) {
    var rot = reduceMotion ? 0.3 : t * 0.00005;
    var ox = smoothPX * 22 + Math.cos(t * 0.00015) * 7;
    var oy = smoothPY * 22 + smoothScroll * 0.05 + Math.sin(t * 0.00013) * 7;

    ctx.save();
    ctx.translate(cx + ox, cy + oy);
    ctx.rotate(rot);

    ctx.lineWidth = 1;
    for (var i = 0; i < 5; i++) {
      var r = base * Math.pow(PHI, i - 1.5);
      var pulse = reduceMotion ? 1 : 1 + Math.sin(t * 0.0006 + i) * 0.012;
      ctx.beginPath();
      ctx.arc(0, 0, r * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(245, 246, 248, " + (0.05 - i * 0.007).toFixed(3) + ")";
      ctx.stroke();
    }

    // Espiral áurea de Fibonacci
    ctx.beginPath();
    var a = 0, radius = base * 0.05;
    ctx.moveTo(0, 0);
    for (var q = 0; q < 10; q++) {
      var ccx = Math.cos(a) * radius;
      var ccy = Math.sin(a) * radius;
      ctx.arc(ccx, ccy, radius, a + Math.PI, a + Math.PI + Math.PI / 2);
      a += Math.PI / 2;
      radius = radius * PHI;
    }
    ctx.strokeStyle = "rgba(245, 246, 248, 0.10)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Cuadrado + círculo vitruvianos
    var s = base * 0.9 * (reduceMotion ? 1 : 1 + Math.sin(t * 0.0004) * 0.01);
    ctx.strokeStyle = "rgba(245, 246, 248, 0.06)";
    ctx.lineWidth = 1;
    ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.beginPath();
    ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(245, 246, 248, 0.05)";
    ctx.stroke();

    ctx.restore();
  }

  function drawParticles(t) {
    var ox = smoothPX * 30 + smoothScroll * 0.02;
    var oy = smoothPY * 30 + smoothScroll * 0.06;
    ctx.save();
    ctx.translate(cx + ox, cy + oy);
    for (var i = 0; i < N; i++) {
      var p = particles[i];
      var ang = p.phase + (reduceMotion ? 0 : t * p.speed);
      var rr = base * p.ring;
      var x = Math.cos(ang) * rr;
      var y = Math.sin(ang) * rr * (1 + p.orbitTilt) + Math.sin(ang * 2 + p.twinkle) * base * 0.02;
      var tw = reduceMotion ? 0.6 : Math.sin(t * 0.0016 + p.twinkle) * 0.5 + 0.5;
      var alpha = 0.05 + tw * 0.13;
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 246, 248, " + alpha.toFixed(3) + ")";
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(t) {
    drawBackground(t);
    drawGeometry(t);
    drawParticles(t);
  }

  var rafId = null;
  var running = false;
  var last = 0;
  var resizeFrame = 0;
  var frameInterval = 1000 / 24;

  function frame(now) {
    if (!running) { return; }
    rafId = window.requestAnimationFrame(frame);
    if (now - last < frameInterval) { return; }
    var dt = last ? Math.min(now - last, 64) : 16;
    last = now;
    var k = 1 - Math.pow(0.001, dt / 1000); // suavizado independiente del framerate
    smoothPX += (pointerX - smoothPX) * k;
    smoothPY += (pointerY - smoothPY) * k;
    smoothScroll += (scrollY - smoothScroll) * Math.min(1, k * 2);
    draw(now);
  }

  function start() {
    if (running || reduceMotion) { return; }
    running = true;
    last = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function startWhenIdle() {
    var startIfVisible = function () {
      if (!document.hidden && !cinemaVisible) { start(); }
    };
    if (window.requestIdleCallback) {
      window.requestIdleCallback(startIfVisible, { timeout: 1000 });
    } else {
      window.setTimeout(startIfVisible, 100);
    }
  }

  function stop() {
    running = false;
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = null; }
  }

  function scheduleResize() {
    if (resizeFrame) { return; }
    resizeFrame = window.requestAnimationFrame(function () {
      resizeFrame = 0;
      resize();
    });
  }

  window.addEventListener("resize", scheduleResize, { passive: true });
  window.addEventListener("scroll", function () { scrollY = window.scrollY || 0; }, { passive: true });
  window.addEventListener("pointermove", function (e) {
    pointerX = (e.clientX / Math.max(W, 1)) * 2 - 1;
    pointerY = (e.clientY / Math.max(H, 1)) * 2 - 1;
  }, { passive: true });
  var cinemaVisible = false;
  var cinema = document.querySelector("[data-cinema]");
  if (cinema && "IntersectionObserver" in window) {
    var cinemaObserver = new IntersectionObserver(function (entries) {
      cinemaVisible = entries[0].isIntersecting;
      if (cinemaVisible) { stop(); }
      else if (!document.hidden && !reduceMotion) { start(); }
    }, { rootMargin: "80px 0px" });
    cinemaObserver.observe(cinema);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden || cinemaVisible) { stop(); } else { start(); }
  });

  resize();
  if (reduceMotion) { draw(0); } else { startWhenIdle(); }
})();