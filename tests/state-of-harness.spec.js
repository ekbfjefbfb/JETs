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

const URL = `${BASE}/state-of-harness.html`;
const SOURCES = [
  'https://www.harness-hub.org/reports/state-of-harness-2026-10.pdf',
  'https://stackpulsar.com/blog/ai-coding-agent-observability-2026/',
  'https://dev.to/entelligence-ai/open-source-coding-agent-observability-compared-agentplay-agento11y-openlit-and-codingsh-30nh',
];
const BUDGET_DOC = 'https://github.com/ekbfjefbfb/JETs/blob/main/docs/PRESUPUESTO.md';

function parseRgb(color) {
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) throw new Error(`Color no reconocido: ${color}`);
  return match[1].split(/[,\s/]+/).filter(Boolean).slice(0, 3).map(Number);
}

function luminance(rgb) {
  const channels = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

async function openPage(page, locale = 'es-ES') {
  await page.setExtraHTTPHeaders({ 'Accept-Language': locale });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

async function settleReveals(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => window.innerHeight * 0.7);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((scrollY) => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
    }, y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    for (const element of document.querySelectorAll('[data-reveal]')) {
      element.classList.add('is-visible');
      element.style.transition = 'none';
      element.style.opacity = '1';
    }
    for (const element of document.querySelectorAll('[data-reveal][data-stagger] > *')) {
      element.style.animation = 'none';
      element.style.opacity = '1';
      element.style.transform = 'none';
    }
  });
  await page.waitForTimeout(80);
}

test('State of Harness: bilingüe, honesta y con uso real', async ({ page }) => {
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

  await openPage(page, 'es-ES');
  await expect(page).toHaveTitle('State of Harness | JET');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('h1')).toHaveText('State of Harness');

  const es = await page.evaluate(() => {
    const text = (selector) => (document.querySelector(selector)?.innerText || '').replace(/\s+/g, ' ').trim();
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    const localLinks = [...document.querySelectorAll('a[href^="#"]')].map((anchor) => anchor.getAttribute('href'));
    return {
      body: document.body.innerText,
      heroMeta: text('.soh-hero-meta'),
      statuses: [...document.querySelectorAll('.soh-status-pill')].map((element) => element.innerText.trim()),
      caption: text('.soh-preview-caption'),
      disclaimer: text('.soh-feature-disclaimer'),
      budget: text('#presupuesto'),
      start: text('#empezar'),
      sources: text('#fuentes'),
      final: text('.soh-final'),
      description: document.querySelector('meta[name="description"]')?.content || '',
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      missingAnchors: localLinks.filter((href) => href !== '#' && !document.getElementById(href.slice(1))),
      duplicatePills: [...document.querySelectorAll('.soh-status-pill')].length,
      copyLabel: text('.soh-command-card .copy-btn'),
      commands: text('#soh-commands'),
      sourceLinks: [...document.querySelectorAll('.soh-source-list h3 a')].map((link) => ({
        href: link.getAttribute('href'),
        target: link.target,
        rel: link.rel,
        label: link.getAttribute('aria-label') || '',
      })),
      budgetDoc: (() => {
        const link = document.querySelector('.soh-limits-link a');
        return link ? { target: link.target, rel: link.rel, label: link.getAttribute('aria-label') || '' } : null;
      })(),
      imagesWithoutAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
      buttonsWithoutType: [...document.querySelectorAll('button')].filter((button) => button.type !== 'button').length,
    };
  });

  expect(es.heroMeta).toContain('Presupuesto de agentes: disponible');
  expect(es.statuses).toEqual(['Disponible', 'Disponible en JET 0.1.56']);
  expect(es.caption).toContain('Mockup de Presupuesto de agentes con cifras de ejemplo');
  expect(es.caption).toContain('disponible en JET 0.1.56');
  expect(es.disclaimer).toContain('Disponible en JET 0.1.56');
  expect(es.disclaimer).toContain('ya está en la versión pública de JET');
  expect(es.body).not.toMatch(/En desarrollo|en desarrollo|In development|todavía no está en la versión pública|not in JET's public release yet/i);
  expect(es.final).toContain('incluido en JET 0.1.56');
  expect(es.duplicateIds).toEqual([]);
  expect(es.missingAnchors).toEqual([]);
  expect(es.duplicatePills).toBe(2);
  expect(es.copyLabel).toBe('Copiar');
  expect(es.commands).toContain('jet connect');
  expect(es.commands).toContain('jet budget');
  expect(es.commands).toContain('jet budget status --task JET-XXXX');
  expect(es.commands).toContain('jet budget export --format csv --out presupuesto.csv');
  expect(es.description.length).toBeGreaterThanOrEqual(80);
  expect(es.description.length).toBeLessThanOrEqual(160);
  expect(es.description).toContain('Presupuesto de agentes');
  expect(es.imagesWithoutAlt).toBe(0);
  expect(es.buttonsWithoutType).toBe(0);

  for (const fragment of [
    'Presupuesto de agentes', 'OpenCode', 'Claude Code', 'Codex', 'Cursor', 'SQLite', '.team/budget.db',
    '80 %', '100 %', 'tope duro mensual', 'interruptor de emergencia', 'tokens', '«—»',
    'jet budget', 'jet_budget', 'MCP', 'CSV', 'JSON', 'equipo',
  ]) {
    expect(es.budget, `#presupuesto debe mencionar ${fragment}`).toContain(fragment);
  }
  for (const fragment of [
    'Cuatro comandos, cero servidores', 'jet connect', 'jet budget', 'jet budget policy',
    'jet budget stop', 'resume', 'jet budget export', '.team/budget.db', '.team/state.json',
    'team-sync', 'Límites conocidos', 'No sustituye al proveedor', 'Hooks activos',
    'Leer la referencia completa de Presupuesto de agentes',
  ]) {
    expect(es.start, `#empezar debe mencionar ${fragment}`).toContain(fragment);
  }
  expect(es.sources).toContain('no una encuesta propia');
  expect(es.sources).toContain('Comparativa de observabilidad de agentes de código');
  expect(es.sources).not.toMatch(/open source|c[óo]digo abierto/i);
  expect(es.body).toContain('JET es el escritorio nativo para equipos que trabajan con agentes de IA');
  expect(es.sources).toContain('20 de diciembre de 2026');
  expect(es.sourceLinks.map((link) => link.href)).toEqual(SOURCES);
  for (const link of es.sourceLinks) {
    expect(link.target).toBe('_blank');
    expect(link.rel).toContain('noopener');
    expect(link.label).toMatch(/ abre en pestaña nueva$/);
  }
  expect(es.budgetDoc).toEqual({
    target: '_blank',
    rel: expect.stringContaining('noopener'),
    label: expect.stringMatching(/abre en pestaña nueva$/),
  });

  // El enlace a la referencia debe ser exactamente el documento publicado.
  await expect(page.locator(`.soh-limits-link a[href="${BUDGET_DOC}"]`)).toBeVisible();

  // Cambio a inglés sin recarga, metadatos y persistencia.
  await page.evaluate(() => { window.__sohMarker = true; });
  await page.locator('[data-lang-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const en = await page.evaluate(() => {
    const text = (selector) => (document.querySelector(selector)?.innerText || '').replace(/\s+/g, ' ').trim();
    return {
      marker: window.__sohMarker === true,
      title: document.title,
      h1: document.querySelector('h1').innerText.trim(),
      statuses: [...document.querySelectorAll('.soh-status-pill')].map((element) => element.innerText.trim()),
      caption: text('.soh-preview-caption'),
      disclaimer: text('.soh-feature-disclaimer'),
      budget: text('#presupuesto'),
      start: text('#empezar'),
      sources: text('#fuentes'),
      final: text('.soh-final'),
      copyLabel: text('.soh-command-card .copy-btn'),
      description: document.querySelector('meta[name="description"]')?.content || '',
      ogLocale: document.querySelector('meta[property="og:locale"]')?.content,
      toggle: document.querySelector('[data-lang-toggle]')?.getAttribute('aria-label'),
      externalLabels: [...document.querySelectorAll('a[target="_blank"]')].map((link) => link.getAttribute('aria-label') || ''),
      wrongLanguage: [...document.querySelectorAll('[data-lang]')]
        .filter((element) => element.getAttribute('data-lang') !== 'en' && element.getClientRects().length > 0).length,
    };
  });
  expect(en.marker).toBe(true);
  expect(en.title).toBe('State of Harness | JET');
  expect(en.h1).toBe('State of Harness');
  expect(en.statuses).toEqual(['Available', 'Available in JET 0.1.56']);
  expect(en.caption).toContain('available in JET 0.1.56');
  expect(en.disclaimer).toContain('Available in JET 0.1.56');
  expect(en.disclaimer).toContain("in JET's public release");
  expect(en.final).toContain('included in JET 0.1.56');
  expect(en.copyLabel).toBe('Copy');
  expect(en.description).toContain('what agents spend');
  expect(en.description.length).toBeGreaterThanOrEqual(80);
  expect(en.description.length).toBeLessThanOrEqual(160);
  expect(en.ogLocale).toBe('en_US');
  expect(en.toggle).toBe('Switch language to Spanish');
  expect(en.sources).toContain('December 20, 2026');
  expect(en.sources).toContain('Coding agent observability compared');
  expect(en.sources).not.toMatch(/open source|c[óo]digo abierto/i);
  expect(en.start).toContain('Four commands, zero servers');
  expect(en.start).toContain('Known limits');
  for (const fragment of [
    'Agent Budget', 'Local metering', 'OpenCode', 'Claude Code', 'Codex', 'Cursor', 'SQLite', '.team/budget.db',
    '80% warning', '100% cutoff', 'hard monthly cap', 'emergency switch', 'tokens', '“—”',
    'jet budget', 'jet_budget', 'MCP', 'CSV', 'JSON', 'team',
  ]) {
    expect(en.budget, `#presupuesto (EN) debe mencionar ${fragment}`).toContain(fragment);
  }
  expect(en.externalLabels.length).toBeGreaterThan(0);
  expect(en.externalLabels.every((label) => /opens in a new tab$/.test(label))).toBe(true);
  expect(en.wrongLanguage).toBe(0);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /what agents spend/);

  // El enlace del pie de landing y documentación sigue llevando a la página.
  const landing = await page.context().newPage();
  await landing.goto(`${BASE}/index.html`, { waitUntil: 'networkidle' });
  await expect(landing.locator('.foot-nav a[href="state-of-harness.html"]')).toBeVisible();
  const docs = await page.context().newPage();
  await docs.goto(`${BASE}/docs.html`, { waitUntil: 'networkidle' });
  await expect(docs.locator('a[href="state-of-harness.html"]').first()).toBeVisible();
  await landing.close();
  await docs.close();

  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test('State of Harness: copiar comandos, hover de enlaces y foco visibles', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'El permiso de portapapeles es específico de Chromium');
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-ES' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const page = await context.newPage();
  await openPage(page);
  await settleReveals(page);

  await page.locator('#soh-commands').scrollIntoViewIfNeeded();
  await page.locator('.soh-command-card .copy-btn').click();
  await expect(page.locator('.soh-command-card .copy-btn')).toHaveClass(/is-copied/);
  await expect(page.locator('.soh-command-card .copy-feedback')).toHaveText('Comando copiado al portapapeles');
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(await page.locator('#soh-commands').textContent());

  const link = page.locator('.soh-limits-link a');
  const baseColor = parseRgb(await link.evaluate((element) => getComputedStyle(element).color));
  await link.hover();
  await page.waitForTimeout(220);
  const hoverColor = parseRgb(await link.evaluate((element) => getComputedStyle(element).color));
  expect(hoverColor).toEqual([100, 181, 255]);
  expect(hoverColor).not.toEqual(baseColor);
  expect(contrastRatio(hoverColor, [0, 0, 0])).toBeGreaterThanOrEqual(4.5);

  const sourceLink = page.locator('.soh-source-list h3 a').first();
  await sourceLink.scrollIntoViewIfNeeded();
  await page.keyboard.press('Tab');
  await sourceLink.focus();
  await expect(sourceLink).toBeFocused();
  const focusStyle = await sourceLink.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      focusVisible: element.matches(':focus-visible'),
      width: style.outlineWidth,
      style: style.outlineStyle,
    };
  });
  expect(focusStyle.focusVisible).toBe(true);
  expect(parseFloat(focusStyle.width)).toBeGreaterThanOrEqual(2);
  expect(focusStyle.style).not.toBe('none');

  await context.close();
});

test('State of Harness: responsive, targets de 44 px y reduced-motion', async ({ browser }, testInfo) => {
  test.setTimeout(180_000);
  for (const lang of ['es', 'en']) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      locale: lang === 'es' ? 'es-ES' : 'en-US',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    for (const viewport of viewports) {
      if (lang === 'en' && !['320', '390', '1440'].includes(viewport.name)) continue;
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await openPage(page, lang === 'es' ? 'es-ES' : 'en-US');
      const state = await page.evaluate(() => {
        const brand = document.querySelector('.brand').getBoundingClientRect();
        const nav = document.querySelector('.site-nav').getBoundingClientRect();
        const boxes = [
          '.soh-window', '.soh-command-card', '.soh-command-code', '.soh-limits',
          '.soh-feature-grid > li', '.soh-source-list > li', '.soh-stats-list',
        ].flatMap((selector) => [...document.querySelectorAll(selector)])
          .filter((element) => element.getClientRects().length)
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return {
              selector: element.className || element.tagName,
              left: rect.left,
              right: rect.right,
              width: rect.width,
            };
          });
        const badBoxes = boxes.filter((box) => box.left < -1 || box.right > window.innerWidth + 1);
        const targets = [...document.querySelectorAll('.btn, .site-nav a, .foot-nav a, .lang-toggle, .soh-main a, .soh-main button')]
          .filter((element) => element.getClientRects().length)
          .map((element) => ({
            text: element.textContent.trim().replace(/\s+/g, ' ').slice(0, 28),
            height: element.getBoundingClientRect().height,
          }));
        const commandPre = document.querySelector('.soh-command-code');
        return {
          lang: document.documentElement.lang,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          navOverlap: brand.right > nav.left,
          navOutOfBounds: nav.right > window.innerWidth + 1,
          badBoxes,
          badTargets: targets.filter((target) => target.height < 43.9),
          sourceTargets: [...document.querySelectorAll('.soh-stat-source a, .soh-finding-source a, .soh-source-list h3 a, .soh-limits-link a')]
            .map((element) => Math.round(element.getBoundingClientRect().height)),
          commandScroll: commandPre ? commandPre.scrollWidth - commandPre.clientWidth : 0,
        };
      });
      const where = `${lang} ${viewport.name}`;
      expect(state.lang, where).toBe(lang);
      expect(state.overflowX, `overflowX ${where}`).toBe(false);
      expect(state.navOverlap, `nav superpuesto ${where}`).toBe(false);
      expect(state.navOutOfBounds, `nav fuera de pantalla ${where}`).toBe(false);
      expect(state.badBoxes, `cajas fuera de pantalla ${where}`).toEqual([]);
      expect(state.badTargets, `targets menores de 44 px ${where}`).toEqual([]);
      expect(state.sourceTargets.every((height) => height >= 44), `enlaces de fuente ${where}`).toBe(true);
      expect(state.commandScroll, `terminal con scroll horizontal ${where}`).toBeLessThanOrEqual(1);
      if (lang === 'es' && ['390', '1440'].includes(viewport.name)) {
        const shot = testInfo.outputPath(`state-of-harness-page-${viewport.name}.png`);
        await page.screenshot({ path: shot, fullPage: true });
        await testInfo.attach(`state-of-harness-page-${viewport.name}`, { path: shot, contentType: 'image/png' });
      }
    }
    expect(errors).toEqual([]);
    await context.close();
  }

  const reduced = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'es-ES',
    reducedMotion: 'reduce',
  });
  const page = await reduced.newPage();
  await openPage(page);
  const state = await page.evaluate(() => ({
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    revealed: [...document.querySelectorAll('[data-reveal]')].every((element) => element.classList.contains('is-visible')),
    opacity: getComputedStyle(document.querySelector('.soh-hero-copy')).opacity,
    glowAnimation: getComputedStyle(document.querySelector('.soh-glow')).animationName,
    barAnimation: getComputedStyle(document.querySelector('.soh-bar-fill')).animationName,
    barTransform: getComputedStyle(document.querySelector('.soh-bar-fill')).transform,
    cardTransition: getComputedStyle(document.querySelector('.soh-feature-grid > li')).transitionDuration,
  }));
  const { cardTransition, ...motion } = state;
  expect(motion).toEqual({
    reduced: true,
    revealed: true,
    opacity: '1',
    glowAnimation: 'none',
    barAnimation: 'none',
    barTransform: 'none',
  });
  expect(parseFloat(cardTransition)).toBeLessThan(0.001);
  await reduced.close();
});

test('State of Harness: axe WCAG 2.1 AA, metadatos y semántica', async ({ browser }) => {
  test.setTimeout(180_000);
  for (const config of [
    { width: 320, height: 568, locale: 'es-ES', lang: 'es' },
    { width: 390, height: 844, locale: 'es-ES', lang: 'es' },
    { width: 1440, height: 1000, locale: 'en-US', lang: 'en' },
  ]) {
    const page = await browser.newPage({
      viewport: { width: config.width, height: config.height },
      locale: config.locale,
    });
    await openPage(page, config.locale);
    await settleReveals(page);
    await page.addScriptTag({ path: axePath });
    const results = await page.evaluate(async () => await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    }));
    expect(results.violations.map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => node.target),
    }))).toEqual([]);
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
      }));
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
        bodyBackground: getComputedStyle(document.body).backgroundColor,
      };
    }, { lang: config.lang, suffix: config.lang === 'es' ? 'pestaña nueva' : 'opens in a new tab' });

    expect(state.lang).toBe(config.lang);
    expect(state.duplicateIds).toEqual([]);
    expect(state.missingAnchors).toEqual([]);
    expect(state.badExternal).toEqual([]);
    expect(state.externalCount).toBeGreaterThanOrEqual(5);
    expect(state.imagesWithoutAlt).toBe(0);
    expect(state.buttonsWithoutType).toBe(0);
    expect(state.headingSkips).toEqual([]);
    expect(state.wrongLanguageVisible).toBe(0);
    expect(state.title.length).toBeGreaterThan(20);
    expect(state.title.length).toBeLessThanOrEqual(60);
    expect(state.description.length).toBeGreaterThanOrEqual(80);
    expect(state.description.length).toBeLessThanOrEqual(160);
    expect(state.ogTitle).not.toBe('');
    expect(state.ogDescription).not.toBe('');
    expect(state.canonical).toBe('https://jets-f5zj.onrender.com/state-of-harness.html');
    expect(state.metaScheme).toBe('dark');
    expect(state.computedScheme).toBe(state.metaScheme);
    expect(state.metaTheme.toLowerCase()).toBe('#000000');
    await page.close();
  }
});
