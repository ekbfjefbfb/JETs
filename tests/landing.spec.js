const { test: baseTest, expect } = require('@playwright/test');

const BASE = `http://127.0.0.1:${process.env.JET_LANDING_PORT || 4173}`;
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
      el.style.transition = 'none';
      el.style.opacity = '1';
    }
    for (const el of document.querySelectorAll('[data-reveal][data-stagger] > *')) {
      el.style.animation = 'none';
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.clipPath = 'none';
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
      const targets = [...document.querySelectorAll('.btn, .head-cta, .copy-btn, .install-tab, .download-card-link, .download-more summary, .verify-guide summary, .cinema-chapter, .text-link, .site-nav a, .foot-nav a')]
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

test('hero estático de producto, logos sin marquesina y movimiento reducido congelado', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'es-ES' });
  await openLanding(page);
  const live = await page.evaluate(() => {
    const css = (selector, prop) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el)[prop] : null;
    };
    const shot = document.querySelector('.hero-shot img');
    const preload = document.querySelector('link[rel="preload"][as="image"]');
    return {
      dots: /[·•]/.test(document.body.innerText),
      ambient: document.querySelector('.hero-ambient'),
      meta: document.querySelector('.hero-meta'),
      featureList: document.querySelector('.feature-list'),
      glowHidden: document.querySelector('.hero-glow')?.getAttribute('aria-hidden'),
      glowAnimation: css('.hero-glow', 'animationName'),
      shotSrc: shot?.getAttribute('src'),
      shotSrcset: shot?.getAttribute('srcset'),
      shotSizes: shot?.getAttribute('sizes'),
      shotWidth: shot?.getAttribute('width'),
      shotHeight: shot?.getAttribute('height'),
      shotFetchPriority: shot?.getAttribute('fetchpriority'),
      shotLoaded: Boolean(shot && shot.complete && shot.naturalWidth > 0),
      shotAnimation: css('.hero-shot', 'animationName'),
      preloadHref: preload?.getAttribute('href'),
      preloadSrcset: preload?.getAttribute('imagesrcset'),
      preloadSizes: preload?.getAttribute('imagesizes'),
    };
  });
  expect(live.dots).toBe(false);
  expect(live.ambient).toBeNull();
  expect(live.meta).toBeNull();
  expect(live.featureList).toBeNull();
  expect(live.glowHidden).toBe('true');
  expect(live.glowAnimation).toBe('none');
  expect(live.shotSrc).toBe('screenshots/tasks-2026-960.webp');
  expect(live.shotWidth).toBe('1440');
  expect(live.shotHeight).toBe('900');
  expect(live.shotFetchPriority).toBe('high');
  expect(live.shotLoaded).toBe(true);
  expect(live.shotAnimation).toBe('hero-settle');
  expect(live.preloadHref).toBe('screenshots/tasks-2026-960.webp');
  expect(live.preloadSrcset).toContain('screenshots/tasks-2026.webp 1440w');
  expect(live.preloadSrcset).toBe(live.shotSrcset);
  expect(live.preloadSizes).toBe(live.shotSizes);

  await scrollInstant(page, 240);
  await page.waitForTimeout(120);
  const scrolled = await page.evaluate(() => ({
    heroShift: document.querySelector('.hero').style.getPropertyValue('--hero-shift'),
    heroStyle: document.querySelector('.hero').getAttribute('style'),
    glowStyle: document.querySelector('.hero-glow').getAttribute('style'),
    shotStyle: document.querySelector('.hero-shot').getAttribute('style'),
  }));
  expect(scrolled.heroShift).toBe('');
  expect(scrolled.heroStyle).toBeNull();
  expect(scrolled.glowStyle).toBeNull();
  expect(scrolled.shotStyle).toBeNull();

  const reduced = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    locale: 'es-ES',
  });
  await openLanding(reduced);
  const frozen = await reduced.evaluate(() => {
    const css = (selector, prop) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el)[prop] : null;
    };
    return {
      glow: css('.hero-glow', 'animationName'),
      eyebrow: css('.hero-eyebrow', 'animationName'),
      title: css('#hero-title', 'animationName'),
      shot: css('.hero-shot', 'animationName'),
      shotOpacity: css('.hero-shot', 'opacity'),
    };
  });
  expect(frozen).toEqual({
    glow: 'none',
    eyebrow: 'none',
    title: 'none',
    shot: 'none',
    shotOpacity: '1',
  });
  await reduced.close();
  await page.close();
});

test('la landing explica qué es JET al escanear: contraste, pasos, producto y presupuesto', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  const es = await page.evaluate(() => {
    const firstFaq = document.querySelector('.faq-list details:first-child');
    if (firstFaq) firstFaq.open = true;
    const text = (selector) => document.querySelector(selector)?.innerText.replace(/\s+/g, ' ').trim() || '';
    const budgetImage = document.querySelector('#presupuesto .budget-shot img');
    return {
      category: text('.hero-eyebrow'),
      h1: text('#hero-title'),
      lede: text('.hero .lede'),
      proof: [...document.querySelectorAll('.hero-proof > span')].map((item) => item.innerText.trim()),
      contrastTitle: text('#contrast-title'),
      beforeSub: text('.contrast-before .contrast-sub'),
      afterSub: text('.contrast-after .contrast-sub'),
      beforeItems: document.querySelectorAll('.contrast-before .contrast-list li').length,
      afterItems: document.querySelectorAll('.contrast-after .contrast-list li').length,
      productTitle: text('#product-title'),
      steps: [...document.querySelectorAll('.flow-step h3')].map((heading) => heading.innerText.trim()),
      demoTitle: text('#demo-title'),
      features: [...document.querySelectorAll('.feature-card')].map((card) => ({
        label: card.querySelector('.feature-kicker').innerText.trim(),
        title: card.querySelector('h3').innerText.trim(),
      })),
      budgetTitle: text('#budget-title'),
      budgetPoints: document.querySelectorAll('#presupuesto .budget-points li').length,
      budgetHref: document.querySelector('#presupuesto .text-link')?.getAttribute('href'),
      budgetImage: budgetImage ? {
        src: budgetImage.getAttribute('src'),
        loading: budgetImage.getAttribute('loading'),
        alt: budgetImage.getAttribute('alt'),
      } : null,
      faqFirst: text('.faq-list details:first-child'),
      finalTitle: text('#final-title'),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      dots: /[·•]/.test(document.body.innerText),
      forbidden: /\bRust\b|c[óo]digo abierto|\bmacOS\b|\bopen source\b|\bMPL(?:\s*2|\s+license|-2)\b/i.test(document.body.innerText),
    };
  });
  expect(es.category).toBe('JET es el escritorio para equipos que trabajan con agentes de IA');
  expect(es.h1).toBe('Tu equipo y sus agentes de IA. En una sola ventana.');
  expect(es.lede).toContain('comparten estado en tiempo real');
  expect(es.proof).toEqual(['Gratis en beta pública', 'Linux y Windows', 'Sin cuenta']);
  expect(es.contrastTitle).toBe('De diez pestañas a una sola ventana');
  expect(es.beforeSub).toBe('El coste invisible de trabajar en pestañas');
  expect(es.afterSub).toBe('Una ventana, un solo estado compartido');
  expect(es.beforeItems).toBe(5);
  expect(es.afterItems).toBe(5);
  expect(es.productTitle).toBe('Tres pasos. Una sola ventana.');
  expect(es.steps).toEqual(['Abre tu repositorio', 'Asigna y lanza', 'Revisa y cierra']);
  expect(es.demoTitle).toBe('Así se ve por dentro');
  expect(es.features).toEqual([
    { label: 'Tablero', title: 'Cada tarea, con su rama y su agente.' },
    { label: 'Chat', title: 'El contexto vive junto al trabajo.' },
    { label: 'Agentes', title: 'Tu agente favorito, en una terminal real.' },
    { label: 'GitHub', title: 'Issues y cuenta, dentro del flujo.' },
  ]);
  expect(es.budgetTitle).toBe('Tus agentes gastan. Tú decides cuánto.');
  expect(es.budgetPoints).toBe(3);
  expect(es.budgetHref).toBe('docs.html#presupuesto');
  expect(es.budgetImage).toEqual({
    src: 'screenshots/budget-2026-960.webp',
    loading: 'lazy',
    alt: 'Panel de Presupuesto de agentes en JET con consumo por agente y modelo',
  });
  expect(es.faqFirst).toContain('¿Qué es JET, en una frase?');
  expect(es.faqFirst).toContain('escritorio nativo para equipos que trabajan con agentes de IA');
  expect(es.finalTitle).toBe('Tu próxima tarea empieza en una sola ventana.');
  expect(es.overflowX).toBe(false);
  expect(es.dots).toBe(false);
  expect(es.forbidden).toBe(false);

  await page.locator('#presupuesto').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const img = document.querySelector('#presupuesto .budget-shot img');
    return img && img.complete && img.naturalWidth > 0;
  });
  const budgetLoaded = await page.locator('#presupuesto .budget-shot img').evaluate((img) => ({
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
  }));
  expect(budgetLoaded).toEqual({ naturalWidth: 960, naturalHeight: 600 });

  await page.locator('[data-lang-toggle]').click();
  const en = await page.evaluate(() => {
    const text = (selector) => document.querySelector(selector)?.innerText.replace(/\s+/g, ' ').trim() || '';
    return {
      lang: document.documentElement.lang,
      category: text('.hero-eyebrow'),
      h1: text('#hero-title'),
      contrastTitle: text('#contrast-title'),
      productTitle: text('#product-title'),
      budgetTitle: text('#budget-title'),
      faqFirst: text('.faq-list details:first-child'),
      finalTitle: text('#final-title'),
      budgetAlt: document.querySelector('#presupuesto .budget-shot img').getAttribute('alt'),
      budgetCaption: text('.budget-shot figcaption'),
      budgetPoints: [...document.querySelectorAll('#presupuesto .budget-points strong')].map((item) => item.innerText.trim()),
      features: [...document.querySelectorAll('.feature-card')].map((card) => ({
        label: card.querySelector('.feature-kicker').innerText.trim(),
        title: card.querySelector('h3').innerText.trim(),
      })),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      dots: /[·•]/.test(document.body.innerText),
      spanishVisible: [...document.querySelectorAll('[data-lang="es"]')].some((el) => getComputedStyle(el).display !== 'none'),
    };
  });
  expect(en.lang).toBe('en');
  expect(en.category).toBe('JET is the desktop for teams working with AI agents');
  expect(en.h1).toBe('Your team and its AI agents. In one window.');
  expect(en.contrastTitle).toBe('From ten tabs to one window');
  expect(en.productTitle).toBe('Three steps. One window.');
  expect(en.budgetTitle).toBe('Your agents spend. You decide how much.');
  expect(en.faqFirst).toContain('What is JET, in one sentence?');
  expect(en.faqFirst).toContain('native desktop app for teams working with AI agents');
  expect(en.finalTitle).toBe('Your next task starts in a single window.');
  expect(en.budgetAlt).toBe('Agent Budget panel in JET with usage by agent and model');
  expect(en.budgetCaption).toBe('Agent Budget in JET 0.1.65');
  expect(en.budgetPoints).toEqual(['Real cost by task and agent', 'Warn at 80%. Cut off at 100%.', 'Your data, no account']);
  expect(en.features).toEqual([
    { label: 'Board', title: 'Each task, with its branch and agent.' },
    { label: 'Chat', title: 'Context lives next to the work.' },
    { label: 'Agents', title: 'Your favorite agent, in a real terminal.' },
    { label: 'GitHub', title: 'Issues and account, inside the flow.' },
  ]);
  expect(en.overflowX).toBe(false);
  expect(en.dots).toBe(false);
  expect(en.spanishVisible).toBe(false);

  await testInfo.attach('landing-explicativa', {
    body: JSON.stringify({ es, en }, null, 2),
    contentType: 'application/json',
  });
});

test('JET Security tiene sección propia y el contraste es simétrico', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  const es = await page.evaluate(() => {
    const text = (selector) => document.querySelector(selector)?.innerText.replace(/\s+/g, ' ').trim() || '';
    return {
      eyebrow: text('#seguridad .section-eyebrow'),
      title: text('#security-title'),
      lede: text('#seguridad .budget-lede'),
      points: [...document.querySelectorAll('#seguridad .budget-points strong')].map((item) => item.innerText.trim()),
      href: document.querySelector('#seguridad .text-link')?.getAttribute('href'),
      panel: text('.security-panel'),
      caption: text('#seguridad figcaption'),
      before: document.querySelectorAll('.contrast-before .contrast-list li').length,
      after: document.querySelectorAll('.contrast-after .contrast-list li').length,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(es.eyebrow).toBe('JET Security');
  expect(es.title).toBe('Conecta una vez. Protege continuamente.');
  expect(es.lede).toContain('GitHub, Vercel, Render, Supabase');
  expect(es.points).toEqual(['Detecta con evidencia', 'Responde solo con confirmación', 'Tokens fuera del repositorio']);
  expect(es.href).toBe('trust.html#guarantees');
  expect(es.panel).toContain('Cobertura honesta');
  expect(es.panel).toContain('Crítica');
  expect(es.caption).toContain('JET 0.1.65');
  expect(es.before).toBe(5);
  expect(es.after).toBe(5);
  expect(es.overflowX).toBe(false);

  await page.locator('[data-lang-toggle]').click();
  const en = await page.evaluate(() => {
    const text = (selector) => document.querySelector(selector)?.innerText.replace(/\s+/g, ' ').trim() || '';
    return {
      lang: document.documentElement.lang,
      title: text('#security-title'),
      points: [...document.querySelectorAll('#seguridad .budget-points strong')].map((item) => item.innerText.trim()),
      panel: text('.security-panel'),
      spanishVisible: [...document.querySelectorAll('[data-lang="es"]')].some((el) => getComputedStyle(el).display !== 'none'),
    };
  });
  expect(en.lang).toBe('en');
  expect(en.title).toBe('Connect once. Protect continuously.');
  expect(en.points).toEqual(['Detects with evidence', 'Responds only with confirmation', 'Tokens stay out of the repository']);
  expect(en.panel).toContain('Honest coverage');
  expect(en.spanishVisible).toBe(false);
});

test('tema oscuro editorial: negro, tinta clara, azul de acción y metadatos coherentes', async ({ page }) => {
  await openLanding(page);
  const landing = await page.evaluate(() => {
    const css = (selector, prop) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el)[prop] : null;
    };
    return {
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      htmlBg: css('html', 'backgroundColor'),
      metaScheme: document.querySelector('meta[name="color-scheme"]')?.content,
      metaTheme: document.querySelector('meta[name="theme-color"]')?.content,
      ink: css('#hero-title', 'color'),
      primaryBtnBg: css('#hero-download', 'backgroundColor'),
      primaryBtnColor: css('#hero-download', 'color'),
      headerBg: css('.site-head', 'backgroundColor'),
      productBg: css('.product', 'backgroundColor'),
      installBg: css('.install', 'backgroundColor'),
      finalBg: css('.final-cta', 'backgroundColor'),
      finalHeading: css('#final-title', 'color'),
      link: css('.site-nav a[href="docs.html"]', 'color'),
      footerBg: css('.site-foot', 'backgroundColor'),
    };
  });
  expect(landing).toEqual({
    colorScheme: 'dark',
    htmlBg: 'rgb(0, 0, 0)',
    metaScheme: 'dark',
    metaTheme: '#000000',
    ink: 'rgb(245, 245, 247)',
    primaryBtnBg: 'rgb(0, 113, 227)',
    primaryBtnColor: 'rgb(255, 255, 255)',
    headerBg: 'rgba(0, 0, 0, 0.66)',
    productBg: 'rgb(22, 22, 23)',
    installBg: 'rgb(22, 22, 23)',
    finalBg: 'rgb(0, 0, 0)',
    finalHeading: 'rgb(245, 245, 247)',
    link: 'rgb(210, 210, 215)',
    footerBg: 'rgb(22, 22, 23)',
  });

  await page.goto(`${BASE}/docs.html`, { waitUntil: 'networkidle' });
  const docs = await page.evaluate(() => {
    const card = document.querySelector('.docs-contact-card');
    return {
      metaScheme: document.querySelector('meta[name="color-scheme"]')?.content,
      metaTheme: document.querySelector('meta[name="theme-color"]')?.content,
      htmlBg: getComputedStyle(document.documentElement).backgroundColor,
      cardBg: card ? getComputedStyle(card).backgroundColor : null,
    };
  });
  expect(docs).toEqual({
    metaScheme: 'dark',
    metaTheme: '#000000',
    htmlBg: 'rgb(0, 0, 0)',
    cardBg: 'rgb(22, 22, 23)',
  });
});

test('inglés detectado por locale, cambio sin recarga y sin desbordes', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });
  const page = await context.newPage();
  await openLanding(page);
  const en = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    h1: document.getElementById('hero-title').innerText.trim(),
    demo: document.getElementById('hero-demo').innerText.trim(),
    description: document.querySelector('meta[name="description"]').content,
    reco: document.getElementById('reco-label').textContent,
    copyAria: document.querySelector('#panel-linux .copy-btn').getAttribute('aria-label'),
    copyText: document.querySelector('#panel-linux .copy-btn-text').textContent.trim(),
    recoBtn: document.getElementById('reco-download').textContent.trim(),
    navLabel: document.querySelector('.site-nav').getAttribute('aria-label'),
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    dots: /[·•]/.test(document.body.innerText),
    spanishVisible: [...document.querySelectorAll('[data-lang="es"]')].some((el) => getComputedStyle(el).display !== 'none'),
  }));
  expect(en.lang).toBe('en');
  expect(en.title).toBe('JET: your team and AI agents in one window');
  expect(en.h1).toBe('Your team and its AI agents. In one window.');
  expect(en.demo).toBe('Watch demo');
  expect(en.description).toContain('native desktop app');
  expect(en.description).not.toMatch(/Rust|MPL/i);
  expect(en.reco).toBe('Recommended for you');
  expect(en.copyAria).toBe('Copy Linux install commands');
  expect(en.copyText).toBe('Copy');
  expect(en.recoBtn).toBe('Download full JET');
  expect(en.navLabel).toBe('Main');
  expect(en.overflowX).toBe(false);
  expect(en.dots).toBe(false);
  expect(en.spanishVisible).toBe(false);

  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  await expect(page.locator('[data-cinema-title]')).toHaveText('Board');

  await page.evaluate(() => {
    window.__langMarker = true;
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForFunction(() => document.querySelector('[data-cinema-title]').textContent === 'GitHub');
  await page.locator('[data-lang-toggle]').click();
  const toggled = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    marker: window.__langMarker === true,
    h1: document.getElementById('hero-title').innerText.trim(),
    toggle: document.querySelector('[data-lang-toggle]').getAttribute('aria-label'),
    title: document.title,
    copyText: document.querySelector('#panel-linux .copy-btn-text').textContent.trim(),
    recoBtn: document.getElementById('reco-download').textContent.trim(),
    cinemaTitle: document.querySelector('[data-cinema-title]').textContent,
    cinemaCaption: document.querySelector('[data-cinema-caption]').textContent,
    scrollY: window.scrollY,
    maxScroll: Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
  }));
  expect(toggled.lang).toBe('es');
  expect(toggled.marker).toBe(true);
  expect(toggled.h1).toBe('Tu equipo y sus agentes de IA. En una sola ventana.');
  expect(toggled.toggle).toBe('Cambiar idioma a inglés');
  expect(toggled.title).toBe('JET: tu equipo y sus agentes en una ventana');
  expect(toggled.copyText).toBe('Copiar');
  expect(toggled.cinemaTitle).toBe('GitHub');
  expect(toggled.cinemaCaption).toBe('Cuenta e incidencias');
  expect(toggled.scrollY).toBeGreaterThan(toggled.maxScroll * 0.6);
  await page.reload({ waitUntil: 'networkidle' });
  expect(await page.evaluate(() => document.documentElement.lang)).toBe('es');
  await context.close();

  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const ctx = await browser.newContext({ viewport, locale: 'en-US' });
    const p = await ctx.newPage();
    await openLanding(p);
    const state = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      navOut: document.querySelector('.site-nav').getBoundingClientRect().right > window.innerWidth + 1,
      navOverlap: document.querySelector('.brand').getBoundingClientRect().right > document.querySelector('.site-nav').getBoundingClientRect().left,
      heroClip: document.getElementById('hero-title').getBoundingClientRect().right <= window.innerWidth + 1,
    }));
    expect(state).toEqual({ lang: 'en', overflowX: false, navOut: false, navOverlap: false, heroClip: true });
    await ctx.close();
  }
});

test('documentación enlazada desde hero y header, bilingüe y accesible', async ({ browser, browserName }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  const canGrantClipboard = browserName === 'chromium';
  if (canGrantClipboard) {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  }
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const headerDocs = page.locator('.site-nav a[href="docs.html"]');
  await expect(headerDocs).toHaveCount(1);
  await expect(headerDocs).toBeVisible();
  await headerDocs.click();
  await page.waitForURL('**/docs.html');
  // innerText depende del layout: esperar a que el documento nuevo pinte.
  await page.waitForFunction(() => {
    const h1 = document.getElementById('docs-title');
    return h1 && h1.innerText.trim().length > 0;
  });
  const es = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    title: document.title,
    h1: document.getElementById('docs-title').innerText.trim(),
    sections: [...document.querySelectorAll('.docs-section')].map((section) => section.id),
    toc: [...document.querySelectorAll('.docs-toc a')].map((link) => link.getAttribute('href')),
    missingToc: [...document.querySelectorAll('.docs-toc a')]
      .map((link) => link.getAttribute('href'))
      .filter((href) => !document.querySelector(href)),
    currentPage: document.querySelector('.site-nav a[aria-current="page"]')?.innerText.trim() || '',
    contact: document.querySelector('a[href^="mailto:"]').getAttribute('href'),
    githubRel: document.querySelector('.docs-contact-card[target="_blank"]').rel,
    copyAria: document.querySelector('[data-copy-target="docs-install"]').getAttribute('aria-label'),
    numbers: [...document.querySelectorAll('.docs-section h2 .docs-num')].map((num) => num.textContent.trim()),
    tocTargets: [...document.querySelectorAll('.docs-toc a')].map((link) => {
      const rect = link.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }),
    budget: {
      title: document.querySelector('#presupuesto-title').innerText.replace(/\s+/g, ' ').trim(),
      text: document.querySelector('#presupuesto').innerText.replace(/\s+/g, ' '),
      features: [...document.querySelectorAll('#presupuesto .docs-budget-grid h4')].map((item) => item.innerText.trim()),
      commands: document.querySelector('#docs-budget').textContent,
      limits: [...document.querySelectorAll('#presupuesto .docs-limits strong')].map((item) => item.innerText.trim()),
      links: [...document.querySelectorAll('#presupuesto .docs-budget-links a')].map((link) => ({
        href: link.getAttribute('href'),
        text: link.innerText.trim(),
        aria: link.getAttribute('aria-label') || '',
        target: link.getAttribute('target'),
        rel: link.rel,
      })),
      copyAria: document.querySelector('[data-copy-target="docs-budget"]').getAttribute('aria-label'),
      copyLabel: document.querySelector('[data-copy-target="docs-budget"] .copy-btn-text').textContent.trim(),
      targets: [...document.querySelectorAll('#presupuesto a, #presupuesto button')].map((el) => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    },
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    dots: /[·•]/.test(document.body.innerText),
    visibleEnglish: [...document.querySelectorAll('[data-lang="en"]')].filter((el) => getComputedStyle(el).display !== 'none').length,
  }));
  expect(es.lang).toBe('es');
  expect(es.title).toBe('JET Documentación: qué es y cómo funciona');
  expect(es.h1).toBe('JET: qué es y cómo funciona');
  expect(es.sections).toEqual(['que-es', 'como-funciona', 'presupuesto', 'integraciones', 'plataformas', 'privacidad', 'contacto']);
  expect(es.toc).toEqual(['#que-es', '#como-funciona', '#presupuesto', '#integraciones', '#plataformas', '#privacidad', '#contacto']);
  expect(es.missingToc).toEqual([]);
  expect(es.numbers).toEqual(['01', '02', '03', '04', '05', '06', '07']);
  expect(es.tocTargets.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
  expect(es.currentPage).toBe('Documentación');
  expect(es.contact).toBe('mailto:proyectosdenuevos@gmail.com');
  expect(es.githubRel).toContain('noopener');
  expect(es.copyAria).toBe('Copiar comandos de instalación');
  expect(es.budget.title).toBe('03 Presupuesto de agentes');
  expect(es.budget.features).toEqual(['Mide', 'Vigila', 'Corta', 'Deja rastro y comparte']);
  expect(es.budget.commands).toBe([
    'jet connect',
    'jet budget',
    'jet budget status --task JET-XXXX',
    'jet budget policy --task 5 --repo-limit 50 --monthly 100 --warn 80 --action suggest',
    'jet budget export --format csv --out presupuesto.csv',
  ].join('\n'));
  expect(es.budget.limits).toEqual(['No sustituye al proveedor', 'Precios estándar y fechados', 'Hooks activos', 'Sincronización de equipo']);
  expect(es.budget.links).toEqual([
    { href: 'state-of-harness.html', text: 'State of Harness: datos y método', aria: '', target: null, rel: '' },
    {
      href: 'https://github.com/ekbfjefbfb/JETs/blob/main/docs/PRESUPUESTO.md',
      text: 'Referencia completa de Presupuesto de agentes',
      aria: 'Referencia completa de Presupuesto de agentes abre en pestaña nueva',
      target: '_blank',
      rel: 'noopener',
    },
  ]);
  for (const fragment of ['JET 0.1.65', '.team/budget.db', '80 %', '100 %', 'team-sync', 'jet_budget', 'SQLite local']) {
    expect(es.budget.text).toContain(fragment);
  }
  expect(es.budget.copyAria).toBe('Copiar comandos de Presupuesto de agentes');
  expect(es.budget.copyLabel).toBe('Copiar');
  expect(es.budget.targets.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
  expect(es.overflowX).toBe(false);
  expect(es.dots).toBe(false);
  expect(es.visibleEnglish).toBe(0);

  // El índice sigue a la sección visible, incluida la nueva de Presupuesto.
  await page.locator('#presupuesto').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.docs-toc a[href="#presupuesto"]')?.classList.contains('is-current'));
  await page.locator('#integraciones').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.docs-toc a[href="#integraciones"]')?.classList.contains('is-current'));

  // Los comandos se copian de verdad donde el navegador lo permite.
  const installCopy = page.locator('[data-copy-target="docs-install"]');
  await expect(installCopy).toHaveText('Copiar');
  if (canGrantClipboard) {
    await installCopy.click();
    await expect(page.locator('[data-copy-feedback]').first()).toContainText('Comando copiado');
    const budgetCopy = page.locator('[data-copy-target="docs-budget"]');
    await expect(budgetCopy).toHaveText('Copiar');
    await budgetCopy.click();
    await expect(page.locator('.docs-budget-command [data-copy-feedback]')).toContainText('Comando copiado');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(es.budget.commands);
  }

  // La auditoría mide el estado final, no la entrada escalonada.
  await settleReveals(page);
  await page.addScriptTag({ path: axePath });
  const results = await page.evaluate(async () => await window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  }));
  expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);

  await page.locator('[data-lang-toggle]').click();
  const en = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    h1: document.getElementById('docs-title').innerText.trim(),
    title: document.title,
    copyAria: document.querySelector('[data-copy-target="docs-install"]').getAttribute('aria-label'),
    budgetTitle: document.querySelector('#presupuesto-title').innerText.replace(/\s+/g, ' ').trim(),
    budgetText: document.querySelector('#presupuesto').innerText.replace(/\s+/g, ' '),
    budgetFeatures: [...document.querySelectorAll('#presupuesto .docs-budget-grid h4')].map((item) => item.innerText.trim()),
    budgetLimits: [...document.querySelectorAll('#presupuesto .docs-limits strong')].map((item) => item.innerText.trim()),
    budgetLinks: [...document.querySelectorAll('#presupuesto .docs-budget-links a')].map((link) => ({
      text: link.innerText.trim(),
      aria: link.getAttribute('aria-label') || '',
    })),
    budgetCopyAria: document.querySelector('[data-copy-target="docs-budget"]').getAttribute('aria-label'),
    budgetCopyLabel: document.querySelector('[data-copy-target="docs-budget"] .copy-btn-text').textContent.trim(),
    budgetVisibleSpanish: [...document.querySelectorAll('#presupuesto [data-lang="es"]')].filter((el) => getComputedStyle(el).display !== 'none').length,
  }));
  expect(en).toEqual({
    lang: 'en',
    h1: 'JET: what it is and how it works',
    title: 'JET Docs: what it is and how it works',
    copyAria: 'Copy install commands',
    budgetTitle: '03 Agent Budget',
    budgetText: expect.stringContaining('Agent Budget is a native JET capability'),
    budgetFeatures: ['Measures', 'Watches', 'Cuts off', 'Logs and shares it'],
    budgetLimits: ['Does not replace your provider', 'Standard, dated prices', 'Active hooks', 'Team sync'],
    budgetLinks: [
      { text: 'State of Harness: data and method', aria: '' },
      { text: 'Full Agent Budget reference', aria: 'Full Agent Budget reference opens in a new tab' },
    ],
    budgetCopyAria: 'Copy Agent Budget commands',
    budgetCopyLabel: 'Copy',
    budgetVisibleSpanish: 0,
  });
  for (const fragment of ['available in JET 0.1.65', '.team/budget.db', '80%', '100%', 'team-sync', 'jet_budget', 'local SQLite']) {
    expect(en.budgetText).toContain(fragment);
  }
  await context.close();

  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const ctx = await browser.newContext({ viewport, locale: 'en-US' });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/docs.html`, { waitUntil: 'networkidle' });
    const state = await p.evaluate(() => {
      const budget = document.getElementById('presupuesto');
      const pre = budget.querySelector('pre');
      const budgetTargets = [...budget.querySelectorAll('a, button')].map((el) => {
        const rect = el.getBoundingClientRect();
        return Math.min(rect.width, rect.height);
      });
      return {
        lang: document.documentElement.lang,
        h1: document.getElementById('docs-title').innerText.trim(),
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        navOut: document.querySelector('.site-nav').getBoundingClientRect().right > window.innerWidth + 1,
        navOverlap: document.querySelector('.brand').getBoundingClientRect().right > document.querySelector('.site-nav').getBoundingClientRect().left,
        budgetTitle: budget.querySelector('h2').innerText.replace(/\s+/g, ' ').trim(),
        budgetOverflowX: budget.scrollWidth > budget.clientWidth + 1,
        budgetPreX: pre.scrollWidth > pre.clientWidth + 1,
        budgetTargets: budgetTargets.every((size) => size >= 44),
        budgetSpanish: [...budget.querySelectorAll('[data-lang="es"]')].filter((el) => getComputedStyle(el).display !== 'none').length,
      };
    });
    expect(state, `${viewport.width}x${viewport.height}`).toEqual({
      lang: 'en',
      h1: 'JET: what it is and how it works',
      overflowX: false,
      navOut: false,
      navOverlap: false,
      budgetTitle: '03 Agent Budget',
      budgetOverflowX: false,
      budgetPreX: false,
      budgetTargets: true,
      budgetSpanish: 0,
    });
    await ctx.close();
  }
});

test('el cinema recorre 01→04 y deja el frame final visible', async ({ browser }, testInfo) => {
  test.setTimeout(120_000);
  for (const viewport of viewports.filter((item) => item.name === '1440')) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, locale: 'es-ES' });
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
  // Los fotogramas son perezosos: solo se piden cuando el cinema entra en
  // pantalla. La prueba es sobre la carrera de la demo, no sobre el prefetch.
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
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
  // El smooth scroll puede terminar justo en start + 80: fuerza un desplazamiento
  // real para que el navegador emita scroll y la demo reconstruya el scrub.
  const currentY = await page.evaluate(() => window.scrollY);
  const resumeTarget = Math.abs(currentY - (trigger.start + 80)) < 1 ? trigger.start + 160 : trigger.start + 80;
  await scrollInstant(page, resumeTarget);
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
  await page.locator('[data-cinema-play]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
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
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  }
  await openLanding(page);
  await page.locator('#instalar').scrollIntoViewIfNeeded();
  await page.locator('#tab-linux').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#tab-windows')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-windows')).toBeVisible();

  await page.locator('#panel-windows [data-copy-target="install-windows"]').click();
  await expect(page.locator('#panel-windows [data-copy-feedback]')).toContainText('Comando copiado');
  await expect(page.locator('#panel-windows [data-copy-target="install-windows"]')).toHaveClass(/is-copied/);

  await page.locator('#tab-linux').click();
  const code = page.locator('#panel-linux > .panel-command > pre');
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

test('detección de plataforma, descarga y pestaña de instalación por sistema', async ({ browser }) => {
  // La versión se lee del propio index: fijarla aquí la desincroniza en
  // cuanto se publica una release nueva.
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const version = html.match(/data-version="([^"]+)"/)?.[1];
  const windowsVersion = html.match(/data-windows-version="([^"]+)"/)?.[1] || version;
  expect(version).toBeTruthy();
  const cases = [
    { name: 'linux', ua: 'Mozilla/5.0 (X11; Linux x86_64)', platform: 'Linux x86_64', touch: 0, file: `jet-${version}-linux-x86_64.AppImage`, query: version },
    { name: 'windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', touch: 0, file: `JET-Setup-${windowsVersion}.exe`, query: windowsVersion },
    { name: 'android', ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)', platform: 'Linux armv8l', touch: 5, file: null },
    { name: 'ipad-desktop', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', touch: 5, file: null },
  ];

  for (const item of cases) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, hasTouch: item.touch > 0, locale: 'es-ES' });
    await context.addInitScript(({ ua, platform, touch }) => {
      Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => ua });
      Object.defineProperty(navigator, 'platform', { configurable: true, get: () => platform });
      Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, get: () => touch });
    }, item);
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    const state = await page.evaluate(() => ({
      label: document.getElementById('reco-label').textContent,
      href: document.getElementById('reco-download').getAttribute('href'),
      download: document.getElementById('reco-download').getAttribute('download'),
      heroHref: document.getElementById('hero-download').getAttribute('href'),
      selectedTab: document.querySelector('.install-tab[aria-selected="true"]')?.getAttribute('data-platform'),
      visiblePanel: [...document.querySelectorAll('.install-panel')].find((panel) => !panel.hidden)?.getAttribute('data-panel'),
      badgeVisible: (() => {
        const badge = document.querySelector('.download-card.is-recommended .download-card-badge');
        return badge ? !badge.hidden : false;
      })(),
    }));
    if (item.file) {
      expect(state.href, item.name).toBe(`https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/${item.file}?v=${item.query}`);
      expect(state.download, item.name).toBe(item.file);
      expect(state.heroHref, item.name).toBe(state.href);
      expect(state.selectedTab, item.name).toBe(item.name);
      expect(state.visiblePanel, item.name).toBe(item.name);
      expect(state.badgeVisible, item.name).toBe(true);
    }
    if (item.name === 'android' || item.name === 'ipad-desktop') {
      expect(state.label).toBe('Aplicación de escritorio');
      expect(state.heroHref).toBe('#descargar');
    }
    await context.close();
  }
});

test('Windows explica el aviso de SmartScreen sin prometer que no ocurrirá', async ({ page }) => {
  await openLanding(page);
  const card = page.locator('[data-platform-card="windows"]');
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('.download-card-caveat')).toContainText('Authenticode');
  await page.locator('#tab-windows').click();
  const caveat = page.locator('#panel-windows .install-caveat');
  await expect(caveat).toBeVisible();
  await expect(caveat).toContainText('SHA256SUMS');
  await expect(caveat).toContainText('Ejecutar de todos modos');
  await expect(caveat).not.toContainText('no avisará');
});

test('versión única y actual: enlaces, data-version y downloads/VERSION coinciden', async ({ page }) => {
  // El espejo público no siempre tiene downloads/VERSION al lado: si existe,
  // la versión debe coincidir con la del producto; si no, basta el formato.
  let expectedVersion = null;
  try {
    const published = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'downloads', 'VERSION'), 'utf8').trim();
    expectedVersion = published.match(/^\d+\.\d+\.\d+$/)?.[0] || null;
  } catch (_) {
    expectedVersion = null;
  }
  await openLanding(page);
  const state = await page.evaluate(() => {
    const html = document.documentElement;
    const version = html.getAttribute('data-version');
    const windowsVersion = html.getAttribute('data-windows-version') || version;
    const links = [...document.querySelectorAll('a[href*="/downloads/"]')].map((anchor) => {
      const href = anchor.getAttribute('href');
      const windows = Boolean(
        anchor.closest('[data-platform-card="windows"]')
        || anchor.closest('#panel-windows')
        || /JET-Setup-|windows-x86_64|jet-windows\./.test(href),
      );
      return { href, expected: windows ? windowsVersion : version };
    });
    return {
      version,
      windowsVersion,
      count: links.length,
      wrongQuery: links.filter(({ href, expected }) => !href.includes('?v=' + expected)),
      wrongFileVersion: links
        .map(({ href, expected }) => ({
          found: (href.match(/(?:JET-Setup-|jet-|jet_|team-)(\d+\.\d+\.\d+)/) || [])[1],
          expected,
        }))
        .filter(({ found, expected }) => found && found !== expected),
    };
  });
  if (expectedVersion) { expect(state.version).toBe(expectedVersion); }
  expect(state.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(state.windowsVersion).toMatch(/^\d+\.\d+\.\d+$/);
  expect(state.count).toBeGreaterThan(5);
  expect(state.wrongQuery).toEqual([]);
  expect(state.wrongFileVersion).toEqual([]);
});

test('las opciones avanzadas de descarga se revelan bajo demanda', async ({ page }) => {
  await openLanding(page);
  const card = page.locator('[data-platform-card="windows"]');
  await card.scrollIntoViewIfNeeded();
  const details = card.locator('details');
  await expect(details).not.toHaveAttribute('open', '');
  await expect(card.locator('.download-card-alt').first()).toBeHidden();
  await card.locator('summary').click();
  await expect(details).toHaveAttribute('open', '');
  await expect(card.locator('.download-card-alt').first()).toBeVisible();
});

test('la verificación de firma se explica bajo demanda', async ({ page }) => {
  await openLanding(page);
  const guide = page.locator('.verify-guide');
  await guide.scrollIntoViewIfNeeded();
  await expect(guide).not.toHaveAttribute('open', '');
  await guide.locator('summary').click();
  await expect(guide).toHaveAttribute('open', '');
  await expect(guide.locator('.verify-guide-body')).toContainText('gpg --verify');
  await expect(guide.locator('.verify-guide-body')).toContainText('6692 5857');
});

test('los capítulos de la demo llevan a su parte de la secuencia', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  await page.locator('.cinema-chapter[data-chapter="2"]').click();
  await page.waitForFunction(() => document.querySelector('[data-cinema-title]').textContent === 'Detalle');
  await expect(page.locator('.cinema-chapter[data-chapter="2"]')).toHaveAttribute('aria-current', 'step');
});

test('la última elección durante la carga manda sobre demo y scrub', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  const page = await context.newPage();
  let releaseAnchor;
  const anchorGate = new Promise((resolve) => { releaseAnchor = resolve; });
  const anchorRequest = page.waitForRequest('**/screenshots/sequence/frame-001.webp');
  await page.route('**/screenshots/sequence/frame-001.webp', async (route) => {
    await anchorGate;
    await route.continue();
  });
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.gsap && window.ScrollTrigger);
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await anchorRequest;
  await page.locator('#hero-demo').click();
  await page.locator('.cinema-chapter[data-chapter="2"]').click();
  releaseAnchor();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  await page.waitForTimeout(700);
  await expect(page.locator('[data-cinema-title]')).toHaveText('Detalle');
  await expect(page.locator('[data-cinema]')).not.toHaveClass(/is-demo-playing/);
  await context.close();

  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', locale: 'es-ES' });
  const reduced = await reducedContext.newPage();
  let releaseReduced;
  const reducedGate = new Promise((resolve) => { releaseReduced = resolve; });
  const reducedRequest = reduced.waitForRequest('**/screenshots/sequence/frame-001.webp');
  await reduced.route('**/screenshots/sequence/frame-001.webp', async (route) => {
    await reducedGate;
    await route.continue();
  });
  await reduced.goto(BASE, { waitUntil: 'domcontentloaded' });
  await reduced.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await reducedRequest;
  await reduced.locator('.cinema-chapter[data-chapter="2"]').click();
  releaseReduced();
  await reduced.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-ready'));
  await expect(reduced.locator('[data-cinema-title]')).toHaveText('Detalle');
  await expect(reduced.locator('[data-cinema]')).not.toHaveClass(/can-play/);
  await reducedContext.close();
});

test('el teclado lleva el foco al destino visible de demo y capítulos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  await page.locator('#hero-demo').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));
  const playFocus = await page.evaluate(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    return { isPlay: el.hasAttribute('data-cinema-play'), visible: r.top >= 0 && r.bottom <= window.innerHeight };
  });
  expect(playFocus).toEqual({ isPlay: true, visible: true });

  await page.locator('.cinema-chapter[data-chapter="2"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(650);
  const chapterFocus = await page.evaluate(() => {
    const el = document.activeElement;
    const r = el.getBoundingClientRect();
    return { isTitle: el.hasAttribute('data-cinema-title'), visible: r.top >= 0 && r.bottom <= window.innerHeight };
  });
  expect(chapterFocus).toEqual({ isTitle: true, visible: true });
});

test('el fallback de copiado conserva foco y etiqueta accesible original', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    document.execCommand = (command) => command === 'copy';
  });
  await openLanding(page);
  const copy = page.locator('[data-copy-target="auth-command"]');
  await copy.scrollIntoViewIfNeeded();
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.auth-guide [data-copy-feedback]')).toContainText('Comando copiado');
  expect(await copy.evaluate((el) => document.activeElement === el)).toBe(true);
  await page.waitForTimeout(1_900);
  await expect(copy).toHaveAttribute('aria-label', 'Copiar comando de conexión');

  await page.evaluate(() => { document.execCommand = () => false; });
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.auth-guide [data-copy-feedback]')).toContainText('No se pudo copiar');
  expect(await copy.evaluate((el) => document.activeElement === el)).toBe(true);
  await page.waitForTimeout(1_900);
  await expect(copy).toHaveAttribute('aria-label', 'Copiar comando de conexión');
});

test('reduced-motion inicial y cambio en caliente detienen el motion', async ({ browser, page }) => {
  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', locale: 'es-ES' });
  const reduced = await reducedContext.newPage();
  await reduced.goto(BASE, { waitUntil: 'networkidle' });
  await reduced.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await reduced.waitForTimeout(400);
  const reducedState = await reduced.evaluate(() => ({
    cta: document.getElementById('hero-demo').innerText.trim(),
    canPlay: document.querySelector('[data-cinema]').classList.contains('can-play'),
    buttonDisplay: getComputedStyle(document.querySelector('[data-cinema-play]')).display,
    visibleReveals: document.querySelectorAll('[data-reveal].is-visible').length,
    totalReveals: document.querySelectorAll('[data-reveal]').length,
  }));
  expect(reducedState.cta).toBe('Ver demo');
  expect(reducedState.canPlay).toBe(false);
  expect(reducedState.buttonDisplay).toBe('none');
  expect(reducedState.visibleReveals).toBe(reducedState.totalReveals);
  // Sin scrub, los capítulos siguen siendo control real: salto directo.
  await reduced.locator('.cinema-chapter[data-chapter="3"]').click();
  await expect(reduced.locator('[data-cinema-title]')).toHaveText('GitHub');
  await reducedContext.close();

  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  await page.locator('.cinema-chapter[data-chapter="2"]').click();
  await page.waitForFunction(() => document.querySelector('[data-cinema-title]').textContent === 'Detalle');
  // Clic DOM con foco preventScroll: reproduce la transición capítulo → Play
  // sin que el auto-scroll de Playwright cambie la escena por nosotros.
  await page.evaluate(() => {
    const play = document.querySelector('[data-cinema-play]');
    play.focus({ preventScroll: true });
    play.click();
  });
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));
  await page.waitForTimeout(250);
  await expect(page.locator('[data-cinema]')).toHaveClass(/is-demo-playing/);
  const before = await page.evaluate(() => ({ scrollY: window.scrollY }));
  let navigations = 0;
  page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) navigations += 1; });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => window.ScrollTrigger.getAll().length === 0);
  await page.waitForFunction(() => document.activeElement && document.activeElement.hasAttribute('data-cinema-title'));
  await page.waitForTimeout(100);
  const dynamicState = await page.evaluate(() => ({
    matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
    triggers: window.ScrollTrigger.getAll().length,
    scrollY: window.scrollY,
    focusTitle: document.activeElement?.hasAttribute('data-cinema-title') ? document.activeElement.textContent : null,
    focusVisible: (() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; })(),
    canPlay: document.querySelector('[data-cinema]').classList.contains('can-play'),
    playing: document.querySelector('[data-cinema]').classList.contains('is-demo-playing'),
    title: document.querySelector('[data-cinema-title]').textContent,
    progress: Number(document.querySelector('[data-cinema-progress]').style.transform.match(/scaleX\(([\d.]+)\)/)?.[1] || 0),
  }));
  expect(dynamicState.matches).toBe(true);
  expect(dynamicState.triggers).toBe(0);
  expect(dynamicState.canPlay).toBe(false);
  expect(dynamicState.playing).toBe(false);
  expect(dynamicState.focusTitle).toBe(dynamicState.title);
  expect(dynamicState.focusVisible).toBe(true);
  expect(Math.abs(dynamicState.scrollY - before.scrollY)).toBeLessThanOrEqual(24);
  expect(navigations).toBe(0);

  // Volver a activar motion tampoco recarga ni reinicia la reproducción.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  const restored = await page.evaluate(() => ({
    triggers: window.ScrollTrigger.getAll().length,
    scrollY: window.scrollY,
    focusTitle: document.activeElement?.hasAttribute('data-cinema-title') ? document.activeElement.textContent : null,
    focusVisible: (() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; })(),
    playing: document.querySelector('[data-cinema]').classList.contains('is-demo-playing'),
    title: document.querySelector('[data-cinema-title]').textContent,
    progress: Number(document.querySelector('[data-cinema-progress]').style.transform.match(/scaleX\(([\d.]+)\)/)?.[1] || 0),
  }));
  expect(restored.triggers).toBeGreaterThan(0);
  expect(restored.playing).toBe(false);
  expect(restored.focusTitle).toBe(dynamicState.title);
  expect(restored.focusVisible).toBe(true);
  expect(restored.title).toBe(dynamicState.title);
  expect(Math.abs(restored.progress - dynamicState.progress)).toBeLessThanOrEqual(0.03);
  expect(navigations).toBe(0);
});

test('clics rápidos mantienen coherentes capítulos, demo y pestañas', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));

  for (const chapter of [1, 3, 0, 2, 1, 3]) {
    await page.locator(`.cinema-chapter[data-chapter="${chapter}"]`).click();
  }
  await expect(page.locator('[data-cinema-title]')).toHaveText('GitHub');
  await expect(page.locator('.cinema-chapter[data-chapter="3"]')).toHaveAttribute('aria-current', 'step');

  for (let i = 0; i < 6; i += 1) {
    await page.locator('[data-cinema-play]').click();
  }
  const demo = await page.evaluate(() => ({
    pressed: document.querySelector('[data-cinema-play]').getAttribute('aria-pressed'),
    playing: document.querySelector('[data-cinema]').classList.contains('is-demo-playing'),
  }));
  expect(demo.pressed === 'true').toBe(demo.playing);

  for (const platform of ['windows', 'linux', 'windows']) {
    await page.locator(`#tab-${platform}`).click();
  }
  await expect(page.locator('#tab-windows')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-windows')).toBeVisible();
  await expect(page.locator('.install-panel:visible')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('fallbacks sin GSAP, sin imágenes y sin JavaScript', async ({ browser }) => {
  const noGsapContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  await noGsapContext.route('**/vendor/*.js', (route) => route.abort());
  const noGsap = await noGsapContext.newPage();
  await noGsap.goto(BASE, { waitUntil: 'networkidle' });
  await noGsap.locator('[data-cinema]').scrollIntoViewIfNeeded();
  // La escena está lista cuando cargan los anclajes: esperar la señal real
  // evita que un Firefox lento convierta una carga válida en un falso fallo.
  await noGsap.waitForFunction(
    () => document.querySelector('[data-cinema]').classList.contains('is-ready'),
    null,
    { timeout: 15_000 },
  );
  const noGsapState = await noGsap.evaluate(() => ({
    cta: document.getElementById('hero-demo').innerText.trim(),
    canPlay: document.querySelector('[data-cinema]').classList.contains('can-play'),
    ready: document.querySelector('[data-cinema]').classList.contains('is-ready'),
  }));
  expect(noGsapState).toEqual({ cta: 'Ver demo', canPlay: false, ready: true });
  await noGsapContext.close();

  const noImagesContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  await noImagesContext.route('**/screenshots/**/*.webp', (route) => route.abort());
  const noImages = await noImagesContext.newPage();
  await noImages.goto(BASE, { waitUntil: 'networkidle' });
  await noImages.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await noImages.waitForTimeout(700);
  const noImagesState = await noImages.evaluate(() => ({
    ready: document.querySelector('[data-cinema]').classList.contains('is-ready'),
    canvasOpacity: getComputedStyle(document.getElementById('cinema-canvas')).opacity,
    fallbackOpacity: getComputedStyle(document.querySelector('.cinema-fallback')).opacity,
    fallbackNaturalWidth: document.querySelector('.cinema-fallback').naturalWidth,
    cta: document.getElementById('hero-demo').innerText.trim(),
  }));
  expect(noImagesState.ready).toBe(false);
  expect(noImagesState.canvasOpacity).toBe('0');
  expect(noImagesState.fallbackOpacity).toBe('1');
  expect(noImagesState.fallbackNaturalWidth).toBeGreaterThan(0);
  expect(noImagesState.cta).toBe('Ver demo');
  await expect(noImages.locator('.cinema-chapters')).toBeHidden();
  await expect(noImages.locator('[data-cinema-title]')).toHaveText('Tablero');
  await expect(noImages.locator('.cinema-fallback')).not.toHaveAttribute('aria-hidden', 'true');
  await noImages.emulateMedia({ reducedMotion: 'reduce' });
  await noImages.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(noImages.locator('[data-cinema]')).not.toHaveClass(/can-play/);
  await expect(noImages.locator('[data-cinema]')).toHaveClass(/demo-disabled/);
  await expect(noImages.locator('.cinema-chapters')).toBeHidden();
  await noImagesContext.close();

  const noJsContext = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, locale: 'es-ES' });
  const noJs = await noJsContext.newPage();
  await noJs.goto(BASE, { waitUntil: 'networkidle' });
  const noJsState = await noJs.evaluate(() => ({
    heroOpacity: getComputedStyle(document.querySelector('.hero-copy')).opacity,
    heroHref: document.getElementById('hero-download').getAttribute('href'),
    tabsDisplay: getComputedStyle(document.querySelector('.install-tabs')).display,
    panels: [...document.querySelectorAll('.install-panel')].map((panel) => getComputedStyle(panel).display),
    copyButtons: [...document.querySelectorAll('.copy-btn')].map((button) => getComputedStyle(button).display),
  }));
  expect(noJsState.heroOpacity).toBe('1');
  expect(noJsState.heroHref).toBe('#descargar');
  expect(noJsState.tabsDisplay).toBe('none');
  expect(noJsState.panels.every((display) => display !== 'none')).toBe(true);
  expect(noJsState.copyButtons.every((display) => display === 'none')).toBe(true);
  await noJsContext.close();
});

test('un frame ausente no invalida los demás ni la reproducción', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  await context.route('**/screenshots/sequence/frame-002.webp', (route) => route.abort());
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'));
  await page.evaluate(() => document.querySelector('[data-cinema-play]').click());
  await page.waitForFunction(() => document.querySelector('[data-cinema-title]').textContent === 'GitHub' && !document.querySelector('[data-cinema]').classList.contains('is-demo-playing'), null, { timeout: 20_000 });
  await expect(page.locator('[data-cinema]')).toHaveClass(/is-ready/);
  await expect(page.locator('[data-cinema]')).not.toHaveClass(/demo-disabled/);
  await expect(page.locator('.cinema-chapters')).toBeVisible();
  await context.close();
});

test('el vídeo de cierre muestra el póster hasta que reproduce y se disuelve sin hueco negro', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'es-ES' });
  const page = await context.newPage();
  const videoRequests = [];
  page.on('request', (request) => {
    if (/\/assets\/jet-loop\.(mp4|webm)(?:$|\?)/.test(request.url())) videoRequests.push(request.url());
  });
  await openLanding(page);
  expect(videoRequests).toEqual([]);
  const initial = await page.evaluate(() => {
    const media = document.querySelector('.final-cta-media');
    const poster = document.querySelector('.final-cta-poster');
    const video = document.querySelector('.final-cta-video');
    const box = media.getBoundingClientRect();
    return {
      playing: media.classList.contains('is-playing'),
      mediaRatio: box.width / box.height,
      posterRatio: Number(poster.getAttribute('width')) / Number(poster.getAttribute('height')),
      border: getComputedStyle(media).borderTopWidth,
      posterOpacity: getComputedStyle(poster).opacity,
      posterZ: Number(getComputedStyle(poster).zIndex),
      videoZ: Number(getComputedStyle(video).zIndex),
      preload: video.getAttribute('preload'),
      loop: video.loop,
      muted: video.muted,
      playsInline: video.hasAttribute('playsinline'),
    };
  });
  expect(initial.playing).toBe(false);
  // Mismo encuadre que el vídeo (1440x900) y sin línea de marco: nada salta al reproducir.
  expect(initial.mediaRatio).toBeCloseTo(16 / 10, 2);
  expect(initial.posterRatio).toBeCloseTo(16 / 10, 2);
  expect(initial.border).toBe('0px');
  expect(initial.posterOpacity).toBe('1');
  expect(initial.posterZ).toBeGreaterThan(initial.videoZ);
  expect(initial.preload).toBe('none');
  expect(initial.loop).toBe(true);
  expect(initial.muted).toBe(true);
  expect(initial.playsInline).toBe(true);

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelector('.final-cta').scrollIntoView({ block: 'center' });
  });
  await expect(page.locator('.final-cta-media')).toHaveClass(/is-playing/, { timeout: 15_000 });
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector('.final-cta-poster')).opacity))).toBeLessThan(0.05);
  const playing = await page.evaluate(() => {
    const video = document.querySelector('.final-cta-video');
    return { paused: video.paused, loop: video.loop, readyState: video.readyState };
  });
  expect(playing.paused).toBe(false);
  expect(playing.loop).toBe(true);
  expect(videoRequests.length).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.final-cta-media')).not.toHaveClass(/is-playing/);
  await expect(page.locator('.final-cta-video')).toBeHidden();
  await expect(page.locator('.final-cta-poster')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Number(getComputedStyle(document.querySelector('.final-cta-poster')).opacity))).toBeGreaterThan(0.95);
  await context.close();
});

test('confianza: bilingüe, verificación GPG/SHA-256 y axe AA', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'El permiso de portapapeles es específico de Chromium');
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`${BASE}/trust.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveTitle('JET: confianza y verificación de releases');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect(await page.locator('#trust-title').innerText()).toBe('No confíes en nosotros: compruébalo.');
  const es = await page.evaluate(() => {
    const text = (selector) => (document.querySelector(selector)?.innerText || '').replace(/\s+/g, ' ').trim();
    return {
      category: text('.hero-eyebrow'),
      lede: text('.hero .lede'),
      h2: [...document.querySelectorAll('main h2')].map((el) => el.innerText.replace(/\s+/g, ' ').trim()),
      fingerprint: text('.trust-fingerprint'),
      commands: document.getElementById('trust-commands').textContent,
      copyLabel: text('.trust-copy-btn'),
      copyAria: document.querySelector('[data-copy-target="trust-commands"]').getAttribute('aria-label'),
      sections: [...document.querySelectorAll('main section[id], nav.trust-jump a')].map((el) => el.id || el.getAttribute('href')),
      external: [...document.querySelectorAll('a[target="_blank"]')].map((a) => ({ rel: a.rel, label: a.getAttribute('aria-label') || '' })),
      body: document.body.innerText,
      description: document.querySelector('meta[name="description"]')?.content || '',
      dots: /[·•]/.test(document.body.innerText),
      forbidden: /\bRust\b|c[óo]digo abierto|\bmacOS\b|\bopen source\b|\bMPL(?:\s*2|\s+license|-2)\b/i.test(document.body.innerText),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      wrongLanguage: [...document.querySelectorAll('[data-lang]')].filter((el) => el.getAttribute('data-lang') !== 'es' && el.getClientRects().length > 0).length,
      targets: [...document.querySelectorAll('a, button')].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect().height),
    };
  });
  expect(es.category).toBe('Confianza verificable, código privado');
  expect(es.lede).toContain('escritorio nativo para equipos que trabajan con agentes de IA');
  expect(es.h2).toEqual(['Lo que JET garantiza', 'Comprueba un binario', 'Lo que no garantizamos', 'Auditoría e integridad del build', 'La confianza se comprueba, no se pide']);
  expect(es.fingerprint).toBe('6692 5857 0178 97D5 D782 D037 9D43 5B04 C343 3AAC');
  expect(es.commands).toContain('gpg --import jet-signing-key.asc');
  expect(es.commands).toContain('gpg --verify SHA256SUMS.asc SHA256SUMS');
  expect(es.commands).toContain('sha256sum -c SHA256SUMS');
  expect(es.copyLabel.toLowerCase()).toBe('copiar');
  expect(es.copyAria).toBe('Copiar comandos de verificación de firma');
  expect(es.sections).toEqual(['#guarantees', '#verify', '#limits', '#reproducibility', 'guarantees', 'verify', 'limits', 'reproducibility']);
  expect(es.external.every((link) => link.rel.includes('noopener') && link.label.includes('pestaña nueva'))).toBe(true);
  for (const fragment of ['GPG', 'SHA-256', 'SBOM', 'fail-closed', 'no se publica', '0600', 'escritorio nativo para equipos que trabajan con agentes de IA']) {
    expect(es.body).toContain(fragment);
  }
  expect(es.body.toLowerCase()).toContain('sin servidor');
  expect(es.body.toLowerCase()).toContain('sin telemetría');
  expect(es.description.length).toBeGreaterThanOrEqual(80);
  expect(es.description.length).toBeLessThanOrEqual(160);
  expect(es.description).toContain('escritorio nativo');
  expect(es.dots).toBe(false);
  expect(es.forbidden).toBe(false);
  expect(es.overflowX).toBe(false);
  expect(es.wrongLanguage).toBe(0);
  expect(es.targets.every((height) => height >= 43.9)).toBe(true);

  await page.locator('[data-copy-target="trust-commands"]').click();
  await expect(page.locator('.trust-copy-btn')).toHaveClass(/is-copied/);
  await expect(page.locator('.trust-terminal [data-copy-feedback]')).toHaveText('Comando copiado al portapapeles');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(es.commands);

  await page.addScriptTag({ path: axePath });
  const results = await page.evaluate(async () => await window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  }));
  expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);

  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('JET: trust and release verification');
  expect(await page.locator('#trust-title').innerText()).toBe("Don't trust us: verify us.");
  const en = await page.evaluate(() => {
    const text = (selector) => (document.querySelector(selector)?.innerText || '').replace(/\s+/g, ' ').trim();
    return {
      h2: [...document.querySelectorAll('main h2')].map((el) => el.innerText.replace(/\s+/g, ' ').trim()),
      lede: text('.hero .lede'),
      description: document.querySelector('meta[name="description"]')?.content || '',
      locale: document.querySelector('meta[property="og:locale"]')?.content,
      copyLabel: text('.trust-copy-btn'),
      copyAria: document.querySelector('[data-copy-target="trust-commands"]').getAttribute('aria-label'),
      external: [...document.querySelectorAll('a[target="_blank"]')].map((a) => a.getAttribute('aria-label') || ''),
      forbidden: /\bRust\b|c[óo]digo abierto|\bmacOS\b|\bopen source\b|\bMPL(?:\s*2|\s+license|-2)\b/i.test(document.body.innerText),
      wrongLanguage: [...document.querySelectorAll('[data-lang]')].filter((el) => el.getAttribute('data-lang') !== 'en' && el.getClientRects().length > 0).length,
    };
  });
  expect(en.h2).toEqual(['What JET guarantees', 'Check a binary', "What we don't guarantee", 'Auditing and build integrity', 'Trust is checked, not requested']);
  expect(en.lede).toContain('native desktop app for teams working with AI agents');
  expect(en.description).toContain('native desktop app');
  expect(en.locale).toBe('en_US');
  expect(en.copyLabel.toLowerCase()).toBe('copy');
  expect(en.copyAria).toBe('Copy signature verification commands');
  expect(en.external.length).toBeGreaterThan(0);
  expect(en.external.every((label) => /opens in a new tab$/.test(label))).toBe(true);
  expect(en.forbidden).toBe(false);
  expect(en.wrongLanguage).toBe(0);
  expect(errors).toEqual([]);
  await context.close();

  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const ctx = await browser.newContext({ viewport, locale: 'es-ES' });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/trust.html`, { waitUntil: 'networkidle' });
    const state = await p.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      badBoxes: [...document.querySelectorAll('.trust-card, .trust-item, .trust-terminal, .trust-repro article, .trust-jump')]
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect())
        .filter((rect) => rect.left < -1 || rect.right > window.innerWidth + 1).length,
      preScroll: (() => {
        const pre = document.querySelector('.trust-terminal pre');
        return pre.scrollWidth > pre.clientWidth + 1;
      })(),
    }));
    expect(state, `${viewport.width}x${viewport.height}`).toEqual({
      overflowX: false,
      badBoxes: 0,
      preScroll: false,
    });
    await ctx.close();
  }
});

test('equipos: bilingüe, formulario de solicitud y axe AA', async ({ page }) => {
  await page.goto('/teams.html', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const esDots = await page.evaluate(() => /[·•]/.test(document.body.innerText));
  expect(esDots).toBe(false);
  await expect(page).toHaveTitle('JET para equipos: agentes de IA bajo control');
  await expect(page.locator('#teams-title')).toContainText('Tu equipo entero');
  await expect(page.locator('.hero .lede')).toContainText('JET es el escritorio nativo');
  await expect(page.locator('#solicitud-title')).toContainText('Solicita acceso');

  await page.locator('input[name="company"]').fill('Acme');
  await page.locator('input[name="name"]').fill('Ada');
  await page.locator('input[name="email"]').fill('ada@example.com');
  const mailto = await page.evaluate(() => window.__jetTeamsMailto(new FormData(document.querySelector('[data-teams-form]'))));
  expect(mailto.startsWith('mailto:proyectosdenuevos@gmail.com?')).toBe(true);
  const decoded = decodeURIComponent(mailto);
  expect(decoded).toContain('JET equipos: Acme');
  expect(decoded).toContain('ada@example.com');

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await page.locator('[data-copy-text="proyectosdenuevos@gmail.com"]').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('proyectosdenuevos@gmail.com');
  await expect(page.locator('[data-copy-text="proyectosdenuevos@gmail.com"]')).toContainText('Copiado');
  await expect(page.locator('.teams-contact a[href="https://wa.me/50497247740"]')).toBeVisible();
  await expect(page.locator('.teams-contact')).not.toContainText('9724');

  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('JET for teams: AI agents under control');
  await expect(page.locator('#teams-title')).toContainText('Your whole team');
  await expect(page.locator('.hero .lede')).toContainText('JET is the native desktop app');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /JET is the desktop for teams working with AI agents/);
  await expect(page.locator('.teams-faq details').first().locator('summary')).toContainText('What exactly is JET?');
  expect(await page.evaluate(() => ([...document.querySelectorAll('[data-lang="es"]')]
    .filter((el) => getComputedStyle(el).display !== 'none').length))).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

  await page.addScriptTag({ path: axePath });
  const results = await page.evaluate(async () => await window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  }));
  expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
});

test('axe WCAG 2.1 AA sin violaciones', async ({ browser }) => {
  test.setTimeout(120_000);
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 1000 }]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height }, locale: 'es-ES' });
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

test('State of Harness: enlazada, bilingüe, honesta y con fuentes citadas', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  const remote = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    const url = request.url();
    if (/^https?:\/\//.test(url) && !url.startsWith(BASE)) remote.push(url);
  });

  await openLanding(page);
  const landingLink = page.locator('.foot-nav a[href="state-of-harness.html"]');
  await expect(landingLink).toBeVisible();
  await Promise.all([page.waitForURL('**/state-of-harness.html'), landingLink.click()]);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveTitle('State of Harness | JET');
  await expect(page.locator('h1')).toHaveText('State of Harness');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect((await page.locator('meta[name="description"]').getAttribute('content')).length).toBeGreaterThan(80);
  await expect(page.locator('.soh-hero-meta')).toContainText('Presupuesto de agentes: disponible');
  expect(await page.locator('.soh-status-pill').allInnerTexts()).toEqual(['Disponible', 'Disponible en JET 0.1.65']);
  await expect(page.locator('.soh-preview-caption')).toContainText('Mockup de Presupuesto de agentes con cifras de ejemplo');
  await expect(page.locator('.soh-preview-caption')).toContainText('disponible en JET 0.1.65');
  await expect(page.locator('.soh-feature-disclaimer')).toContainText('Disponible en JET 0.1.65');
  await expect(page.locator('.soh-feature-disclaimer')).toContainText('ya está en la versión pública de JET');
  expect((await page.locator('.soh-metrics dt').allInnerTexts()).map((text) => text.toLowerCase())).toEqual(['hoy', 'tarea actual', 'restante del límite']);
  expect(await page.locator('.soh-metric-value').allInnerTexts()).toEqual(['$4.82', '$1.20', '$18.40']);
  const breakdown = (await page.locator('.soh-breakdown-list li').allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim());
  expect(breakdown).toEqual(['OpenCode $2.40', 'Claude Code $1.75', 'Codex $0.67', 'Cursor 1.2M tokens, —']);

  const featureText = (await page.locator('#presupuesto').innerText()).replace(/\s+/g, ' ');
  for (const fragment of [
    'Presupuesto de agentes', 'OpenCode', 'Claude Code', 'Codex', 'Cursor', 'SQLite',
    '80 %', '100 %', 'tope duro mensual', 'interruptor de emergencia', 'tokens', '«—»',
    'jet budget', 'MCP', 'CSV', 'JSON', 'equipo',
  ]) {
    expect(featureText).toContain(fragment);
  }
  const sourcesText = (await page.locator('#fuentes').innerText()).replace(/\s+/g, ' ');
  expect(sourcesText).toContain('no una encuesta propia');
  expect(sourcesText).toContain('20 de diciembre de 2026');
  expect(sourcesText).toContain('Comparativa de observabilidad de agentes de código');
  expect(sourcesText).not.toMatch(/open source|c[óo]digo abierto/i);
  expect((await page.locator('.soh-lede').innerText()).replace(/\s+/g, ' ')).toContain('JET es el escritorio nativo para equipos que trabajan con agentes de IA');
  expect((await page.locator('.soh-lede').innerText()).replace(/\s+/g, ' ')).toContain('Presupuesto de agentes es su respuesta local-first');
  expect(await page.locator('.foot-brand').innerText()).toContain('JET equipo y agentes');

  const expectedSources = [
    'https://www.harness-hub.org/reports/state-of-harness-2026-10.pdf',
    'https://stackpulsar.com/blog/ai-coding-agent-observability-2026/',
    'https://dev.to/entelligence-ai/open-source-coding-agent-observability-compared-agentplay-agento11y-openlit-and-codingsh-30nh',
  ];
  const sourceLinks = await page.locator('.soh-source-list h3 a').evaluateAll((links) => links.map((link) => ({
    href: link.getAttribute('href'),
    target: link.target,
    rel: link.rel,
    label: link.getAttribute('aria-label') || '',
  })));
  expect(sourceLinks.map((link) => link.href)).toEqual(expectedSources);
  for (const link of sourceLinks) {
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.label).toMatch(/ abre en pestaña nueva$/);
  }

  const anchors = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const localLinks = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => anchor.getAttribute('href'));
    return {
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      missingAnchors: localLinks.filter((href) => href !== '#' && !document.getElementById(href.slice(1))),
      imagesWithoutAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
      current: document.querySelector('.foot-nav a[href="state-of-harness.html"]')?.getAttribute('aria-current'),
    };
  });
  expect(anchors).toEqual({ duplicateIds: [], missingAnchors: [], imagesWithoutAlt: 0, current: 'page' });
  await expect(page.locator('.site-nav a[href="docs.html"]')).toBeVisible();
  await expect(page.locator('.foot-nav a[href="docs.html"]')).toBeVisible();

  const docsPage = await page.context().newPage();
  await docsPage.goto(`${BASE}/docs.html`, { waitUntil: 'networkidle' });
  const docsLink = docsPage.locator('.foot-nav a[href="state-of-harness.html"]');
  await expect(docsLink).toBeVisible();
  await Promise.all([docsPage.waitForURL('**/state-of-harness.html'), docsLink.click()]);
  expect(docsPage.url()).toContain('/state-of-harness.html');
  await docsPage.close();

  await page.evaluate(() => { window.__sohMarker = true; });
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const en = await page.evaluate(() => ({
    marker: window.__sohMarker === true,
    title: document.title,
    h1: document.querySelector('h1').innerText.trim(),
    statuses: [...document.querySelectorAll('.soh-status-pill')].map((element) => element.innerText.trim()),
    disclaimer: document.querySelector('.soh-feature-disclaimer').innerText.replace(/\s+/g, ' '),
    description: document.querySelector('meta[name="description"]').content,
    ogLocale: document.querySelector('meta[property="og:locale"]').content,
    toggle: document.querySelector('[data-lang-toggle]').getAttribute('aria-label'),
    caption: document.querySelector('.soh-preview-caption').innerText,
    sources: document.querySelector('#fuentes').innerText.replace(/\s+/g, ' '),
    feature: document.querySelector('#presupuesto').innerText.replace(/\s+/g, ' '),
    externalLabels: [...document.querySelectorAll('a[target="_blank"]')].map((link) => link.getAttribute('aria-label') || ''),
    spanishVisible: [...document.querySelectorAll('[data-lang="es"]')].some((element) => getComputedStyle(element).display !== 'none'),
  }));
  expect(en.marker).toBe(true);
  expect(en.title).toBe('State of Harness | JET');
  expect(en.h1).toBe('State of Harness');
  expect(en.statuses).toEqual(['Available', 'Available in JET 0.1.65']);
  expect(en.description).toContain('what agents spend');
  expect(en.ogLocale).toBe('en_US');
  expect(en.toggle).toBe('Switch language to Spanish');
  expect(en.disclaimer).toContain('Available in JET 0.1.65');
  expect(en.disclaimer).toContain("in JET's public release");
  expect(en.caption).toContain('mockup with sample figures');
  expect(en.caption).toContain('available in JET 0.1.65');
  expect(en.sources).toContain('December 20, 2026');
  expect(en.sources).toContain('Coding agent observability compared');
  expect(en.sources).not.toMatch(/open source|c[óo]digo abierto/i);
  expect(en.externalLabels.every((label) => !/open source|c[óo]digo abierto/i.test(label))).toBe(true);
  for (const fragment of [
    'Agent Budget', 'Local metering', 'OpenCode', 'Claude Code', 'Codex', 'Cursor', 'SQLite',
    '80% warning', '100% cutoff', 'hard monthly cap', 'emergency switch', 'tokens', '“—”',
    'jet budget', 'MCP', 'CSV', 'JSON', 'team',
  ]) {
    expect(en.feature).toContain(fragment);
  }
  expect(en.externalLabels.length).toBeGreaterThan(0);
  expect(en.externalLabels.every((label) => /opens in a new tab$/.test(label))).toBe(true);
  expect(en.spanishVisible).toBe(false);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /what agents spend/);
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test('State of Harness: responsive, targets de 44 px y reduced-motion', async ({ browser }, testInfo) => {
  test.setTimeout(150_000);
  for (const lang of ['es', 'en']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: lang === 'es' ? 'es-ES' : 'en-US' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const viewport of viewports) {
      if (lang === 'en' && !['320', '390', '1440'].includes(viewport.name)) continue;
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`${BASE}/state-of-harness.html`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const state = await page.evaluate(() => {
        const brand = document.querySelector('.brand').getBoundingClientRect();
        const nav = document.querySelector('.site-nav').getBoundingClientRect();
        const windowRect = document.querySelector('.soh-window').getBoundingClientRect();
        const targets = [...document.querySelectorAll('.btn, .site-nav a, .foot-nav a, .lang-toggle')]
          .filter((element) => element.getClientRects().length)
          .map((element) => ({ text: element.textContent.trim().slice(0, 24), height: element.getBoundingClientRect().height }));
        return {
          lang: document.documentElement.lang,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          navOverlap: brand.right > nav.left,
          navOutOfBounds: nav.right > window.innerWidth + 1,
          mockupOutOfBounds: windowRect.left < -1 || windowRect.right > window.innerWidth + 1,
          badTargets: targets.filter((target) => target.height < 43.9),
        };
      });
      expect(state.lang, `${lang} ${viewport.name}`).toBe(lang);
      expect(state.overflowX, `overflowX ${lang} ${viewport.name}`).toBe(false);
      expect(state.navOverlap, `nav superpuesto ${lang} ${viewport.name}`).toBe(false);
      expect(state.navOutOfBounds, `nav fuera de pantalla ${lang} ${viewport.name}`).toBe(false);
      expect(state.mockupOutOfBounds, `mockup fuera de pantalla ${lang} ${viewport.name}`).toBe(false);
      expect(state.badTargets, `targets menores de 44 px ${lang} ${viewport.name}`).toEqual([]);
      if (lang === 'es' && ['390', '1440'].includes(viewport.name)) {
        const shot = testInfo.outputPath(`state-of-harness-${viewport.name}.png`);
        await page.screenshot({ path: shot, fullPage: true });
        await testInfo.attach(`state-of-harness-${viewport.name}`, { path: shot, contentType: 'image/png' });
      }
    }
    expect(errors).toEqual([]);
    await context.close();
  }

  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', reducedMotion: 'reduce' });
  const page = await reduced.newPage();
  await page.goto(`${BASE}/state-of-harness.html`, { waitUntil: 'networkidle' });
  const state = await page.evaluate(() => ({
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    revealed: [...document.querySelectorAll('[data-reveal]')].every((element) => element.classList.contains('is-visible')),
    opacity: getComputedStyle(document.querySelector('.soh-hero-copy')).opacity,
    glowAnimation: getComputedStyle(document.querySelector('.soh-glow')).animationName,
  }));
  expect(state).toEqual({ reduced: true, revealed: true, opacity: '1', glowAnimation: 'none' });
  await reduced.close();
});

test('State of Harness: axe WCAG 2.1 AA, metadatos y semántica', async ({ browser }) => {
  test.setTimeout(150_000);
  for (const config of [
    { width: 320, height: 568, locale: 'es-ES', lang: 'es' },
    { width: 390, height: 844, locale: 'es-ES', lang: 'es' },
    { width: 1440, height: 1000, locale: 'en-US', lang: 'en' },
  ]) {
    const page = await browser.newPage({ viewport: { width: config.width, height: config.height }, locale: config.locale });
    await page.goto(`${BASE}/state-of-harness.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await settleReveals(page);
    await page.addScriptTag({ path: axePath });
    const results = await page.evaluate(async () => await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    }));
    expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
    expect(results.passes.length).toBeGreaterThan(0);

    const state = await page.evaluate(({ lang, suffix }) => {
      const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
      const internalLinks = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => anchor.getAttribute('href'));
      const externalLinks = [...document.querySelectorAll('a[target="_blank"]')].map((anchor) => ({
        href: anchor.href,
        rel: anchor.rel,
        label: anchor.getAttribute('aria-label') || anchor.textContent.trim(),
      }));
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => ({
        level: Number(heading.tagName[1]),
        text: heading.textContent.trim(),
      }));
      const color = getComputedStyle(document.documentElement).backgroundColor.match(/\d+/g).slice(0, 3).map(Number);
      const htmlHex = `#${color.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
      return {
        lang: document.documentElement.lang,
        duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
        missingAnchors: internalLinks.filter((href) => href !== '#' && !document.getElementById(href.slice(1))),
        badExternal: externalLinks.filter((link) => !link.rel.includes('noopener') || !link.label.includes(suffix)),
        externalCount: externalLinks.length,
        imagesWithoutAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
        buttonsWithoutType: [...document.querySelectorAll('button')].filter((button) => button.type !== 'button').length,
        headingSkips: headings.slice(1).filter((heading, index) => heading.level > headings[index].level + 1),
        wrongLanguageVisible: [...document.querySelectorAll('[data-lang]')]
          .filter((element) => element.getAttribute('data-lang') !== lang && element.getClientRects().length > 0).length,
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || '',
        ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
        ogDescription: document.querySelector('meta[property="og:description"]')?.content || '',
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        metaScheme: document.querySelector('meta[name="color-scheme"]')?.content,
        computedScheme: getComputedStyle(document.documentElement).colorScheme,
        metaTheme: document.querySelector('meta[name="theme-color"]')?.content || '',
        htmlHex,
      };
    }, { lang: config.lang, suffix: config.lang === 'es' ? 'pestaña nueva' : 'opens in a new tab' });

    expect(state.lang).toBe(config.lang);
    expect(state.metaScheme).toBe(state.computedScheme);
    expect(state.metaTheme.toLowerCase()).toBe(state.htmlHex);
    expect(state.duplicateIds).toEqual([]);
    expect(state.missingAnchors).toEqual([]);
    expect(state.badExternal).toEqual([]);
    expect(state.externalCount).toBeGreaterThanOrEqual(3);
    expect(state.imagesWithoutAlt).toBe(0);
    expect(state.buttonsWithoutType).toBe(0);
    expect(state.headingSkips).toEqual([]);
    expect(state.wrongLanguageVisible).toBe(0);
    expect(state.title.length).toBeGreaterThan(20);
    expect(state.title.length).toBeLessThanOrEqual(60);
    expect(state.description.length).toBeGreaterThan(80);
    expect(state.description.length).toBeLessThanOrEqual(160);
    expect(state.ogTitle).not.toBe('');
    expect(state.ogDescription).not.toBe('');
    expect(state.canonical).toBe('https://jets-f5zj.onrender.com/state-of-harness.html');
    await page.close();
  }
});

function parseCssColor(color) {
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) throw new Error(`Color no reconocido: ${color}`);
  const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return { rgb: parts.slice(0, 3), alpha: parts.length > 3 ? parts[3] : 1 };
}

function compositeOver(foreground, background) {
  return foreground.rgb.map((channel, index) => channel * foreground.alpha + background.rgb[index] * (1 - foreground.alpha));
}

function contrastRatio(first, second) {
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((value) => {
      const channel = value / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test('acabado visual: superficies oscuras, contraste compuesto y hover con tokens de enlace', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  const surfaces = await page.evaluate(() => {
    const css = (selector, prop) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el)[prop] : null;
    };
    const badge = document.querySelector('.download-card-badge:not([hidden])');
    return {
      installBg: css('.install', 'backgroundColor'),
      panelPreBg: css('#panel-linux pre', 'backgroundColor'),
      panelPreBorder: css('#panel-linux pre', 'borderTopColor'),
      authBg: css('.copy-field-code', 'backgroundColor'),
      authBorder: css('.copy-field-code', 'borderTopColor'),
      caveatBg: css('.install-caveat', 'backgroundColor'),
      cinemaTrack: css('.cinema-progress', 'backgroundColor'),
      chaptersBorder: css('.cinema-chapters', 'borderTopColor'),
      tabsBorder: css('.install-tabs', 'borderTopColor'),
      cardBg: css('[data-platform-card="windows"]', 'backgroundColor'),
      cardShadow: css('[data-platform-card="windows"]', 'boxShadow'),
      recoShadow: css('.download-reco', 'boxShadow'),
      recoCardBg: css('.download-card.is-recommended', 'backgroundColor'),
      recoCardShadow: css('.download-card.is-recommended', 'boxShadow'),
      cardLinkColor: css('.download-card:not(.is-recommended) .download-card-link', 'color'),
      badgeBg: badge ? getComputedStyle(badge).backgroundColor : null,
      badgeColor: badge ? getComputedStyle(badge).color : null,
      badgeCardBg: badge ? getComputedStyle(badge.closest('.download-card')).backgroundColor : null,
    };
  });
  expect(surfaces.installBg).toBe('rgb(22, 22, 23)');
  expect(surfaces.panelPreBg).toBe('rgb(11, 11, 13)');
  expect(surfaces.panelPreBorder).toBe('rgba(255, 255, 255, 0.08)');
  expect(surfaces.authBg).toBe('rgb(11, 11, 13)');
  expect(surfaces.authBorder).toBe('rgba(255, 255, 255, 0.08)');
  expect(surfaces.caveatBg).toBe('rgb(29, 29, 31)');
  expect(surfaces.cinemaTrack).toBe('rgba(255, 255, 255, 0.16)');
  expect(surfaces.chaptersBorder).toBe('rgba(255, 255, 255, 0.08)');
  expect(surfaces.tabsBorder).toBe('rgba(255, 255, 255, 0.08)');
  expect(surfaces.cardBg).toBe('rgb(22, 22, 23)');
  expect(surfaces.cardShadow).toContain('inset');
  expect(surfaces.cardShadow).toContain('0.08');
  expect(surfaces.recoShadow).toContain('inset');
  expect(surfaces.recoShadow).toContain('0.08');
  expect(surfaces.recoCardBg).toBe('rgb(13, 26, 43)');
  expect(surfaces.recoCardShadow).toMatch(/41,\s*151,\s*255/);
  expect(surfaces.cardLinkColor).toBe('rgb(41, 151, 255)');

  // El fondo del badge es translúcido: se compone sobre la tarjeta antes de medir.
  expect(surfaces.badgeBg).toBe('rgba(41, 151, 255, 0.18)');
  expect(surfaces.badgeColor).toBe('rgb(138, 200, 255)');
  const badgeBackground = compositeOver(parseCssColor(surfaces.badgeBg), parseCssColor(surfaces.badgeCardBg));
  expect(contrastRatio(parseCssColor(surfaces.badgeColor).rgb, badgeBackground)).toBeGreaterThanOrEqual(7);

  await page.locator('#hero-demo').hover();
  await page.waitForTimeout(250);
  expect(await page.locator('#hero-demo').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(100, 181, 255)');

  const installCta = page.locator('.install-cta a').first();
  await installCta.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const el = document.querySelector('.install-cta');
    if (!el.classList.contains('is-visible')) return false;
    const styles = getComputedStyle(el);
    return styles.opacity === '1' && styles.transform === 'none';
  });
  await installCta.hover();
  await page.waitForTimeout(300);
  const ctaHover = await installCta.evaluate((el) => ({
    color: getComputedStyle(el).color,
    decoration: getComputedStyle(el).textDecorationColor,
    background: getComputedStyle(el.closest('section')).backgroundColor,
  }));
  expect(ctaHover.color).toBe('rgb(100, 181, 255)');
  expect(ctaHover.decoration).toBe('rgb(100, 181, 255)');
  expect(contrastRatio(parseCssColor(ctaHover.color).rgb, parseCssColor(ctaHover.background).rgb)).toBeGreaterThanOrEqual(7);

  const windowsCard = page.locator('[data-platform-card="windows"]');
  await windowsCard.scrollIntoViewIfNeeded();
  await windowsCard.locator('summary').click();
  const alt = windowsCard.locator('.download-card-alt').first();
  await expect(alt).toBeVisible();
  expect(await windowsCard.locator('.download-more').evaluate((el) => getComputedStyle(el.querySelector('.download-card-alt')).animationName)).toBe('details-in');
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-platform-card="windows"] .download-card-alt');
    return el && el.getAnimations().length > 0 && el.getAnimations().every((animation) => animation.playState === 'finished');
  });
  await alt.hover();
  await page.waitForTimeout(300);
  const altHover = await alt.evaluate((el) => ({
    color: getComputedStyle(el).color,
    decoration: getComputedStyle(el).textDecorationColor,
  }));
  expect(altHover.color).toBe('rgb(100, 181, 255)');
  expect(altHover.decoration).toBe('rgb(100, 181, 255)');

  const hasHover = await page.evaluate(() => matchMedia('(hover: hover)').matches);
  if (hasHover) {
    const recoCard = page.locator('.download-card.is-recommended');
    await page.mouse.move(0, 0);
    await recoCard.scrollIntoViewIfNeeded();
    await recoCard.hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.download-card.is-recommended')).transform === 'matrix(1, 0, 0, 1, 0, -2)');
    expect(await recoCard.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(17, 36, 60)');

    await page.mouse.move(0, 0);
    await windowsCard.hover();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-platform-card="windows"]')).transform === 'matrix(1, 0, 0, 1, 0, -2)');
    expect(await windowsCard.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(44, 44, 46)');
  }
});

test('pulido de movimiento: nav sin salto, paneles, copy y barra de progreso sincronizada', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openLanding(page);

  const navBefore = await page.evaluate(() => [...document.querySelectorAll('.site-nav a')].map((link) => link.getBoundingClientRect().width));
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelector('#producto').scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await page.waitForFunction(() => document.querySelector('.site-nav a[href="#producto"]').classList.contains('is-current'));
  await page.waitForTimeout(450);
  const navAfter = await page.evaluate(() => {
    const links = [...document.querySelectorAll('.site-nav a')];
    const active = document.querySelector('.site-nav a[href="#producto"]');
    const pseudo = getComputedStyle(active, '::after');
    return {
      widths: links.map((link) => link.getBoundingClientRect().width),
      color: getComputedStyle(active).color,
      weight: getComputedStyle(active).fontWeight,
      indicatorOpacity: pseudo.opacity,
      indicatorTransform: pseudo.transform,
    };
  });
  expect(navAfter.widths).toHaveLength(navBefore.length);
  navAfter.widths.forEach((width, index) => expect(Math.abs(width - navBefore[index])).toBeLessThan(0.1));
  expect(navAfter.color).toBe('rgb(245, 245, 247)');
  expect(navAfter.weight).toBe('500');
  expect(navAfter.indicatorOpacity).toBe('1');
  expect(navAfter.indicatorTransform).toBe('matrix(1, 0, 0, 1, 0, 0)');

  await page.goto(`${BASE}/docs.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(450);
  const docsNav = await page.evaluate(() => {
    const current = document.querySelector('.site-nav a[aria-current="page"]');
    if (!current) return null;
    const pseudo = getComputedStyle(current, '::after');
    return {
      href: current.getAttribute('href'),
      opacity: pseudo.opacity,
      transform: pseudo.transform,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(docsNav).toEqual({ href: 'docs.html', opacity: '1', transform: 'matrix(1, 0, 0, 1, 0, 0)', overflowX: false });

  await openLanding(page);
  await page.locator('#instalar').scrollIntoViewIfNeeded();
  const tabsBase = await page.evaluate(() => [...document.querySelectorAll('.install-tab')].map((tab) => ({
    width: tab.getBoundingClientRect().width,
    weight: getComputedStyle(tab).fontWeight,
  })));
  expect(tabsBase.every((tab) => tab.weight === '500')).toBe(true);

  for (const platform of ['windows', 'linux']) {
    await page.locator(`#tab-${platform}`).click();
    await page.waitForFunction((name) => document.querySelector('.install-tab[aria-selected="true"]').dataset.platform === name, platform);
    const step = await page.evaluate(() => ({
      widths: [...document.querySelectorAll('.install-tab')].map((tab) => tab.getBoundingClientRect().width),
      weights: [...document.querySelectorAll('.install-tab')].map((tab) => getComputedStyle(tab).fontWeight),
      visible: [...document.querySelectorAll('.install-panel')].filter((panel) => !panel.hidden).map((panel) => panel.dataset.panel),
      animation: getComputedStyle(document.querySelector('.install-panel:not([hidden])')).animationName,
    }));
    expect(step.visible).toEqual([platform]);
    expect(step.weights).toEqual(['500', '500']);
    step.widths.forEach((width, index) => expect(Math.abs(width - tabsBase[index].width)).toBeLessThan(0.2));
    expect(step.animation).toBe('panel-in');
  }

  const copyStability = await page.evaluate(() => {
    const button = document.querySelector('#panel-linux .copy-btn');
    const label = button.querySelector('.copy-btn-text');
    const before = button.getBoundingClientRect().width;
    const original = label.innerHTML;
    label.textContent = 'Reintenta';
    const retry = button.getBoundingClientRect().width;
    label.innerHTML = original;
    const after = button.getBoundingClientRect().width;
    return { before, retry, after, minWidth: getComputedStyle(button).minWidth };
  });
  expect(copyStability.before).toBeGreaterThanOrEqual(96);
  expect(parseFloat(copyStability.minWidth)).toBeGreaterThanOrEqual(96);
  expect(Math.abs(copyStability.retry - copyStability.before)).toBeLessThan(0.2);
  expect(Math.abs(copyStability.after - copyStability.before)).toBeLessThan(0.2);

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 700);
  });
  // El navegador serializa scaleX(0.1480) como scaleX(0.148): se compara el
  // número, no el texto.
  await page.waitForFunction(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const expected = Math.min(1, Math.max(0, window.scrollY / max));
    const match = document.querySelector('.scroll-progress').style.transform.match(/^scaleX\(([\d.]+)\)$/);
    return window.scrollY === 700 && match && Math.abs(Number(match[1]) - expected) < 0.0002;
  });
  const beforeProgress = await page.evaluate(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const transform = document.querySelector('.scroll-progress').style.transform;
    return {
      height: document.documentElement.scrollHeight,
      value: Number(transform.match(/scaleX\(([\d.]+)\)/)?.[1]),
      expectedValue: Math.min(1, Math.max(0, window.scrollY / max)),
    };
  });
  expect(Math.abs(beforeProgress.value - beforeProgress.expectedValue)).toBeLessThan(0.0002);
  await page.evaluate(() => { document.querySelector('.verify-guide').open = true; });
  await page.waitForFunction((heightBefore) => {
    const height = document.documentElement.scrollHeight;
    if (height <= heightBefore) return false;
    const max = Math.max(1, height - window.innerHeight);
    const expected = Math.min(1, Math.max(0, window.scrollY / max));
    const match = document.querySelector('.scroll-progress').style.transform.match(/^scaleX\(([\d.]+)\)$/);
    return match && Math.abs(Number(match[1]) - expected) < 0.0002;
  }, beforeProgress.height);
  const afterProgress = await page.evaluate(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const transform = document.querySelector('.scroll-progress').style.transform;
    const value = Number(transform.match(/scaleX\(([\d.]+)\)/)?.[1]);
    return {
      height: document.documentElement.scrollHeight,
      value,
      expectedValue: Math.min(1, Math.max(0, window.scrollY / max)),
    };
  });
  expect(afterProgress.height).toBeGreaterThan(beforeProgress.height);
  expect(Math.abs(afterProgress.value - afterProgress.expectedValue)).toBeLessThan(0.0002);

  const reducedContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', locale: 'es-ES' });
  const reduced = await reducedContext.newPage();
  await reduced.goto(BASE, { waitUntil: 'networkidle' });
  await reduced.evaluate(() => document.fonts.ready);
  await reduced.locator('.verify-guide summary').click();
  await reduced.locator('[data-platform-card="linux"] summary').click();
  const reducedMotionState = await reduced.evaluate(() => ({
    panel: getComputedStyle(document.querySelector('.install-panel:not([hidden])')).animationName,
    verify: getComputedStyle(document.querySelector('.verify-guide-body')).animationName,
    details: getComputedStyle(document.querySelector('[data-platform-card="linux"] .download-card-alt')).animationName,
  }));
  expect(reducedMotionState).toEqual({ panel: 'none', verify: 'none', details: 'none' });

  const reducedReco = reduced.locator('.download-card.is-recommended');
  await reduced.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await reducedReco.scrollIntoViewIfNeeded();
  await reducedReco.hover();
  await reduced.waitForTimeout(350);
  const reducedHover = await reducedReco.evaluate((el) => ({
    background: getComputedStyle(el).backgroundColor,
    transform: getComputedStyle(el).transform,
  }));
  const reducedHoverCapable = await reduced.evaluate(() => matchMedia('(hover: hover)').matches);
  expect(reducedHover).toEqual({
    background: reducedHoverCapable ? 'rgb(17, 36, 60)' : 'rgb(13, 26, 43)',
    transform: 'none',
  });
  await reducedContext.close();
});
