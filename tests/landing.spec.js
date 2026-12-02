const { test: baseTest, expect } = require('@playwright/test');
const axePath = require.resolve('axe-core/axe.min.js');

const test = baseTest.extend({
  browser: async ({ playwright, browserName }, use) => {
    const browser = await playwright[browserName].launch({ headless: true });
    await use(browser);
    await browser.close();
  },
});

const viewports = [
  { width: 320, height: 568, name: '320' },
  { width: 390, height: 844, name: '390' },
  { width: 768, height: 1024, name: '768' },
  { width: 1024, height: 768, name: '1024' },
  { width: 1440, height: 1000, name: '1440' },
  { width: 844, height: 390, name: 'landscape' },
];

async function openLanding(page) {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

async function scrollInstant(page, y) {
  await page.evaluate((scrollY) => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, scrollY);
  }, y);
}

async function settleReveals(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => window.innerHeight * 0.7);
  for (let y = 0; y < height; y += step) {
    await scrollInstant(page, y);
    await page.waitForTimeout(70);
  }
  await scrollInstant(page, height);
  // La auditoría mide el estado final, no la animación de entrada. Fija los
  // reveals y sus hijos escalonados para que axe no lea una opacidad intermedia.
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-reveal]')) {
      el.classList.add('is-visible');
    }
    for (const el of document.querySelectorAll('[data-reveal][data-stagger] > *')) {
      el.style.animation = 'none';
      el.style.opacity = '1';
      el.style.transform = 'none';
    }
  });
  await page.waitForTimeout(120);
}

async function cinemaTrigger(page) {
  return page.evaluate(() => {
    const cinema = document.querySelector('[data-cinema]');
    const trigger = window.ScrollTrigger.getAll().find((item) => item.trigger === cinema);
    return trigger ? { start: trigger.start, end: trigger.end } : null;
  });
}

function cinemaProgressPercent(element) {
  const match = element.style.transform.match(/^scaleX\(([\d.]+)\)$/);
  return match ? Number(match[1]) * 100 : 0;
}

test('responsive, assets, navegación y targets de 44 px', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await openLanding(page);
    const state = await page.evaluate(() => {
      const brand = document.querySelector('.brand').getBoundingClientRect();
      const nav = document.querySelector('.site-nav').getBoundingClientRect();
      const buttons = [...document.querySelectorAll('.hero-actions .btn')].map((element) => {
        const rect = element.getBoundingClientRect();
        return { text: element.textContent.trim(), width: rect.width, height: rect.height, scrollWidth: element.scrollWidth, clientWidth: element.clientWidth };
      });
      const targets = [...document.querySelectorAll('.btn, .head-cta, .copy-btn, .install-tab, .download-card-link, .site-nav a, .foot-nav a')]
        .filter((element) => element.getClientRects().length)
        .map((element) => Math.round(element.getBoundingClientRect().height));
      return {
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        navOverlap: brand.right > nav.left,
        navOutOfBounds: nav.right > window.innerWidth + 1,
        buttons,
        targets,
      };
    });

    expect(state.overflowX, `overflowX en ${viewport.name}`).toBe(false);
    expect(state.navOverlap, `nav superpuesto en ${viewport.name}`).toBe(false);
    expect(state.navOutOfBounds, `nav fuera de pantalla en ${viewport.name}`).toBe(false);
    expect(state.targets.every((height) => height >= 44), `targets menores de 44 px en ${viewport.name}`).toBe(true);
    for (const button of state.buttons) {
      expect(button.height).toBeGreaterThanOrEqual(43.9);
      expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
    }

    await page.screenshot({ path: testInfo.outputPath(`landing-${viewport.name}.png`), fullPage: false });
    await testInfo.attach(`landing-${viewport.name}`, { path: testInfo.outputPath(`landing-${viewport.name}.png`), contentType: 'image/png' });
  }

  expect(errors).toEqual([]);
});

test('el fondo Canvas carga y se anima', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const response = await page.request.get('/background.js');
  expect(response.status()).toBe(200);
  await openLanding(page);
  const changed = await page.evaluate(async () => {
    const canvas = document.getElementById('bg-canvas');
    const context = canvas.getContext('2d');
    const sample = () => [...context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data];
    const first = sample();
    const started = performance.now();
    while (performance.now() - started < 2_000) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (sample().some((value, index) => value !== first[index])) return true;
    }
    return false;
  });
  expect(changed).toBe(true);
  expect(errors).toEqual([]);
});

test('el cinema recorre 01→04 y deja el frame final visible', async ({ browser }, testInfo) => {
  test.setTimeout(120_000);
  for (const viewport of viewports.filter((item) => item.name === '1440')) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    await page.route('**/background.js', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await openLanding(page);
    await page.waitForTimeout(500);
    await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
    const trigger = await cinemaTrigger(page);
    expect(trigger).not.toBeNull();

    for (const [fraction, title] of [[0, 'Tablero'], [0.3334, 'Chat'], [0.6667, 'Detalle'], [1, 'GitHub']]) {
      await scrollInstant(page, trigger.start + (trigger.end - trigger.start) * fraction);
      await page.waitForTimeout(1_400);
      await expect(page.locator('[data-cinema-title]')).toHaveText(title);
    }

    const finalState = await page.evaluate(() => {
      const stage = document.querySelector('.cinema-stage').getBoundingClientRect();
      const copy = document.querySelector('.cinema-copy').getBoundingClientRect();
      const progressTransform = document.querySelector('[data-cinema-progress]').style.transform;
      const progressScale = progressTransform.match(/^scaleX\(([\d.]+)\)$/);
      return {
        visibleHeight: Math.max(0, Math.min(stage.bottom, window.innerHeight) - Math.max(stage.top, 0)),
        copyVisible: copy.top >= 0 && copy.bottom <= window.innerHeight,
        progress: progressScale ? Number(progressScale[1]) * 100 : 0,
      };
    });
    expect(finalState.visibleHeight, `stage final invisible en ${viewport.name}`).toBeGreaterThan(100);
    expect(finalState.copyVisible).toBe(true);
    expect(finalState.progress).toBeGreaterThan(99);

    if (viewport.name === '1440') {
      await page.locator('.cinema-stage').screenshot({ path: testInfo.outputPath('cinema-final.png') });
      await testInfo.attach('cinema-final', { path: testInfo.outputPath('cinema-final.png'), contentType: 'image/png' });
    }
    await page.close();
  }
});

test('demo reproducible: play, pausa, repetir, teclado e interrupción por scroll', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.setViewportSize({ width: 1440, height: 1000 });
  let releaseAnchor;
  const anchorGate = new Promise((resolve) => { releaseAnchor = resolve; });
  const anchorRequest = page.waitForRequest('**/screenshots/sequence/frame-001.webp');
  await page.route('**/screenshots/sequence/frame-001.webp', async (route) => {
    await anchorGate;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.gsap && window.ScrollTrigger);
  await anchorRequest;
  await expect(page.locator('#hero-demo')).toContainText('Ver demo');

  try {
    await page.locator('#hero-demo').click();
    await page.waitForTimeout(900);
    expect(await page.locator('[data-cinema]').getAttribute('class')).not.toContain('is-demo-playing');
    releaseAnchor();
    await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));
  } finally {
    releaseAnchor();
  }
  await expect(page.locator('[data-cinema-play-label]')).toHaveText('Pausa');
  await expect(page.locator('[data-cinema-play]')).toHaveAttribute('aria-pressed', 'true');
  await page.waitForFunction(() => document.querySelector('[data-cinema-title]').textContent === 'GitHub' && !document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));
  await expect(page.locator('[data-cinema-play-label]')).toHaveText('Repetir');
  expect(await page.locator('[data-cinema-progress]').evaluate(cinemaProgressPercent)).toBeGreaterThan(99);

  const trigger = await cinemaTrigger(page);
  await scrollInstant(page, trigger.start + 80);
  await page.waitForTimeout(1_600);
  expect(await page.locator('[data-cinema-progress]').evaluate(cinemaProgressPercent)).toBeLessThan(90);

  await scrollInstant(page, trigger.start);
  await page.waitForTimeout(1_600);
  await page.locator('[data-cinema-play]').click();
  await expect(page.locator('[data-cinema]')).toHaveClass(/is-demo-playing/);
  await page.waitForTimeout(120);
  await page.locator('[data-cinema-play]').click();
  await expect(page.locator('[data-cinema-play-label]')).toHaveText('Continuar');
  await expect(page.locator('[data-cinema]')).not.toHaveClass(/is-demo-playing/);

  await page.locator('[data-cinema-play]').click();
  await page.waitForTimeout(220);
  await page.evaluate(() => window.scrollBy(0, 120));
  await expect(page.locator('[data-cinema]')).not.toHaveClass(/is-demo-playing/);

  await page.locator('[data-cinema-play]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-cinema]')).toHaveClass(/is-demo-playing/);
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-cinema]')).not.toHaveClass(/is-demo-playing/);

  await page.locator('.cinema-stage').screenshot({ path: testInfo.outputPath('demo-control.png') });
  await testInfo.attach('demo-control', { path: testInfo.outputPath('demo-control.png'), contentType: 'image/png' });
  expect(errors).toEqual([]);
});

test('la demo aprovecha los callbacks de 60 Hz sin un tope de 30 fps', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  // Evita depender de la frecuencia de pintado de SwiftShader en el entorno de CI.
  await page.addInitScript(() => {
    let nextId = 0;
    const timers = new Map();
    window.requestAnimationFrame = (callback) => {
      const id = ++nextId;
      timers.set(id, window.setTimeout(() => {
        timers.delete(id);
        callback(performance.now());
      }, 1000 / 60));
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      const timer = timers.get(id);
      if (timer !== undefined) { window.clearTimeout(timer); }
      timers.delete(id);
    };
  });
  await openLanding(page);
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  const trigger = await cinemaTrigger(page);
  await scrollInstant(page, trigger.start);
  await page.locator('[data-cinema-play]').click();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));

  const metrics = await page.evaluate(async () => {
    const progress = document.querySelector('[data-cinema-progress]');
    let previous = progress.style.transform;
    let changes = 0;
    let frames = 0;
    const start = performance.now();
    return new Promise((resolve) => {
      function sample(now) {
        frames += 1;
        const current = progress.style.transform;
        if (current !== previous) {
          changes += 1;
          previous = current;
        }
        if (now - start < 1_200) {
          requestAnimationFrame(sample);
        } else {
          resolve({ changes, frames });
        }
      }
      requestAnimationFrame(sample);
    });
  });

  // El mock usa temporizadores; el margen tolera jitter, pero no un limite de 30 fps.
  expect(metrics.frames, `callbacks de refresco en 1,2 s: ${metrics.frames}`).toBeGreaterThan(40);
  expect(metrics.changes, `actualizaciones de progreso: ${metrics.changes}; callbacks rAF: ${metrics.frames}`).toBeGreaterThan(metrics.frames * 0.9);
});

test('tabs por teclado, copia y foco de bloques de código', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'chromium') {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:4173' });
  }
  await openLanding(page);
  await page.locator('#instalar').scrollIntoViewIfNeeded();
  await page.locator('#tab-linux').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#tab-macos')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-macos')).toBeVisible();

  await page.locator('[data-copy-target="install-command"]').click();
  await expect(page.locator('[data-copy-feedback]')).toContainText('Comando copiado');
  await expect(page.locator('[data-copy-target="install-command"]')).toHaveClass(/is-copied/);

  await page.locator('#tab-linux').click();
  const code = page.locator('#panel-linux > pre');
  await code.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const focusState = await code.evaluate((element) => ({
    active: document.activeElement === element,
    tabIndex: element.tabIndex,
    role: element.getAttribute('role'),
    label: element.getAttribute('aria-label'),
    outlineStyle: getComputedStyle(element).outlineStyle,
  }));
  expect(focusState.active).toBe(true);
  expect(focusState.tabIndex).toBe(0);
  expect(focusState.role).toBe('region');
  expect(focusState.label).toContain('Linux');
  expect(focusState.outlineStyle).not.toBe('none');
});

test('detección de plataforma y comandos por sistema', async ({ browser }) => {
  const cases = [
    { name: 'linux', ua: 'Mozilla/5.0 (X11; Linux x86_64)', platform: 'Linux x86_64', touch: 0, file: 'jet-0.1.2-linux-x86_64.AppImage', command: 'curl -L https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-linux.sh' },
    { name: 'windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', touch: 0, file: 'JET-Setup-0.1.2.exe', command: 'JET-Setup.exe' },
    { name: 'macos', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', touch: 0, file: 'jet-macos.sh', command: 'sh jet-macos.sh' },
    { name: 'android', ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)', platform: 'Linux armv8l', touch: 5, file: null, command: null },
    { name: 'ipad-desktop', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', touch: 5, file: null, command: null },
  ];

  for (const item of cases) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, hasTouch: item.touch > 0 });
    await context.addInitScript(({ ua, platform, touch }) => {
      Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => ua });
      Object.defineProperty(navigator, 'platform', { configurable: true, get: () => platform });
      Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => touch });
    }, item);
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
    const state = await page.evaluate(() => ({
      label: document.getElementById('reco-label').textContent,
      href: document.getElementById('reco-download').getAttribute('href'),
      download: document.getElementById('reco-download').getAttribute('download'),
      command: document.getElementById('install-command').textContent,
    }));
    if (item.file) {
      expect(state.href, item.name).toBe(`https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/${item.file}?v=0.1.2`);
      expect(state.download, item.name).toBe(item.file);
      expect(state.command).toContain(item.command);
    }
    if (item.name === 'macos' || item.name === 'windows') expect(state.command).not.toContain('./scripts/install.sh');
    if (item.name === 'android' || item.name === 'ipad-desktop') expect(state.label).toBe('Aplicación de escritorio');
    await context.close();
  }
});

test('reduced-motion inicial y cambio en caliente detienen el motion', async ({ browser, page }) => {
  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const reduced = await reducedContext.newPage();
  await reduced.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await reduced.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await reduced.waitForTimeout(400);
  const reducedState = await reduced.evaluate(() => ({
    cta: document.getElementById('hero-demo').textContent.trim(),
    canPlay: document.querySelector('[data-cinema]').classList.contains('can-play'),
    buttonDisplay: getComputedStyle(document.querySelector('[data-cinema-play]')).display,
    visibleReveals: document.querySelectorAll('[data-reveal].is-visible').length,
    totalReveals: document.querySelectorAll('[data-reveal]').length,
  }));
  expect(reducedState.cta).toBe('Ver demo');
  expect(reducedState.canPlay).toBe(false);
  expect(reducedState.buttonDisplay).toBe('none');
  expect(reducedState.visibleReveals).toBe(reducedState.totalReveals);
  await reducedContext.close();

  await openLanding(page);
  const navigation = page.waitForNavigation({ waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await navigation;
  await page.waitForTimeout(250);
  const dynamicState = await page.evaluate(() => ({
    matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
    triggers: window.ScrollTrigger.getAll().length,
    liveAnimation: getComputedStyle(document.querySelector('.live-dot')).animationName,
  }));
  expect(dynamicState.matches).toBe(true);
  expect(dynamicState.triggers).toBe(0);
  expect(dynamicState.liveAnimation).toBe('none');
});

test('fallbacks sin GSAP, sin imágenes y sin JavaScript', async ({ browser }) => {
  const noGsapContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await noGsapContext.route('**/vendor/*.js', (route) => route.abort());
  const noGsap = await noGsapContext.newPage();
  await noGsap.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await noGsap.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await noGsap.waitForTimeout(500);
  const noGsapState = await noGsap.evaluate(() => ({
    cta: document.getElementById('hero-demo').textContent.trim(),
    canPlay: document.querySelector('[data-cinema]').classList.contains('can-play'),
    ready: document.querySelector('[data-cinema]').classList.contains('is-ready'),
  }));
  expect(noGsapState).toEqual({ cta: 'Ver demo', canPlay: false, ready: true });
  await noGsapContext.close();

  const noImagesContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await noImagesContext.route('**/screenshots/**/*.webp', (route) => route.abort());
  const noImages = await noImagesContext.newPage();
  await noImages.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  await noImages.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await noImages.waitForTimeout(700);
  const noImagesState = await noImages.evaluate(() => ({
    ready: document.querySelector('[data-cinema]').classList.contains('is-ready'),
    canvasOpacity: getComputedStyle(document.getElementById('cinema-canvas')).opacity,
    fallbackOpacity: getComputedStyle(document.querySelector('.cinema-fallback')).opacity,
    fallbackNaturalWidth: document.querySelector('.cinema-fallback').naturalWidth,
    cta: document.getElementById('hero-demo').textContent.trim(),
  }));
  expect(noImagesState.ready).toBe(false);
  expect(noImagesState.canvasOpacity).toBe('0');
  expect(noImagesState.fallbackOpacity).toBe('1');
  expect(noImagesState.fallbackNaturalWidth).toBeGreaterThan(0);
  expect(noImagesState.cta).toBe('Ver demo');
  await noImagesContext.close();

  const noJsContext = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const noJs = await noJsContext.newPage();
  await noJs.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
  const noJsState = await noJs.evaluate(() => ({
    heroOpacity: getComputedStyle(document.querySelector('.hero-copy')).opacity,
    tabsDisplay: getComputedStyle(document.querySelector('.install-tabs')).display,
    panels: [...document.querySelectorAll('.install-panel')].map((panel) => getComputedStyle(panel).display),
  }));
  expect(noJsState.heroOpacity).toBe('1');
  expect(noJsState.tabsDisplay).toBe('none');
  expect(noJsState.panels.every((display) => display !== 'none')).toBe(true);
  await noJsContext.close();
});

test('axe WCAG 2.1 AA sin violaciones', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    await page.route('**/background.js', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
    await openLanding(page);
    await settleReveals(page);
    await page.addScriptTag({ path: axePath });
    const results = await page.evaluate(async () => await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    }));
    expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
    expect(results.passes.length).toBeGreaterThan(0);
    await page.close();
  }
});

test('enlaces, headings, metadatos y semántica básica', async ({ page }) => {
  await openLanding(page);
  const state = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const internalLinks = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => anchor.getAttribute('href'));
    const externalLinks = [...document.querySelectorAll('a[target="_blank"]')].map((anchor) => ({ href: anchor.href, rel: anchor.rel, label: anchor.getAttribute('aria-label') || anchor.textContent.trim() }));
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => ({ level: Number(heading.tagName[1]), text: heading.textContent.trim() }));
    return {
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      missingAnchors: internalLinks.filter((href) => href !== '#' && !document.getElementById(href.slice(1))),
      badExternal: externalLinks.filter((link) => !link.rel.includes('noopener') || !link.label.includes('pestaña nueva')),
      imagesWithoutAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).map((image) => image.src),
      buttonsWithoutType: [...document.querySelectorAll('button')].filter((button) => button.type !== 'button').map((button) => button.textContent.trim()),
      headingSkips: headings.slice(1).filter((heading, index) => heading.level > headings[index].level + 1),
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
      ogDescription: document.querySelector('meta[property="og:description"]')?.content || '',
      externalCount: externalLinks.length,
    };
  });
  expect(state.duplicateIds).toEqual([]);
  expect(state.missingAnchors).toEqual([]);
  expect(state.badExternal).toEqual([]);
  expect(state.imagesWithoutAlt).toEqual([]);
  expect(state.buttonsWithoutType).toEqual([]);
  expect(state.headingSkips).toEqual([]);
  expect(state.title.length).toBeGreaterThan(20);
  expect(state.title.length).toBeLessThanOrEqual(60);
  expect(state.description.length).toBeGreaterThan(80);
  expect(state.description.length).toBeLessThanOrEqual(160);
  expect(state.ogTitle).not.toBe('');
  expect(state.ogDescription).not.toBe('');
  expect(state.externalCount).toBeGreaterThan(0);
});
