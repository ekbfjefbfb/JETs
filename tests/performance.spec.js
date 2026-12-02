const { test, expect } = require('@playwright/test');

test.describe('presupuesto de rendimiento', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'CDP Network/CPU throttling solo está disponible en Chromium');

  test('móvil 4G con CPU 4× mantiene LCP, CLS, TBT y demo dentro de presupuesto', async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 50,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (0.75 * 1024 * 1024) / 8,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, longtasks: [] };
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length) window.__perf.lcp = entries[entries.length - 1].startTime;
      }).observe({ entryTypes: ['largest-contentful-paint'] });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__perf.cls += entry.value;
        }
      }).observe({ entryTypes: ['layout-shift'] });
      new PerformanceObserver((list) => {
        window.__perf.longtasks.push(...list.getEntries().map((entry) => ({
          startTime: entry.startTime,
          duration: entry.duration,
        })));
      }).observe({ entryTypes: ['longtask'] });
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2_500);
    const initial = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource');
      const longtasks = window.__perf.longtasks;
      const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0;
      return {
        fcp,
        lcp: window.__perf.lcp,
        cls: window.__perf.cls,
        transfer: resources.reduce((sum, entry) => sum + (entry.transferSize || 0), 0),
        tbt: longtasks.reduce((sum, task) => {
          const afterFcp = Math.max(0, task.startTime + task.duration - Math.max(task.startTime, fcp));
          return sum + Math.max(0, afterFcp - 50);
        }, 0),
        maxLongTask: Math.max(0, ...longtasks.map((task) => task.duration)),
      };
    });

    expect(initial.transfer, `transferencia inicial ${initial.transfer}`).toBeLessThanOrEqual(600 * 1024);
    expect(initial.lcp, `LCP ${initial.lcp}`).toBeLessThanOrEqual(2_500);
    expect(initial.cls, `CLS ${initial.cls}`).toBeLessThanOrEqual(0.1);
    expect(initial.tbt, `TBT ${initial.tbt}`).toBeLessThanOrEqual(200);

    await page.locator('[data-cinema]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('can-play'), { timeout: 30_000 });
    await page.locator('[data-cinema-play]').click();
    await page.waitForFunction(() => document.querySelector('[data-cinema]').classList.contains('is-demo-playing'));
    await page.evaluate(() => { window.__perf.longtasks = []; });
    await page.waitForFunction(() => !document.querySelector('[data-cinema]').classList.contains('is-demo-playing'), { timeout: 20_000 });
    const demo = await page.evaluate(() => ({
      longtasks: window.__perf.longtasks,
      maxLongTask: Math.max(0, ...window.__perf.longtasks.map((task) => task.duration)),
      progress: document.querySelector('[data-cinema-progress]').style.transform,
    }));
    expect(demo.maxLongTask, `long task del demo ${demo.maxLongTask}`).toBeLessThanOrEqual(200);
    expect(Number(demo.progress.match(/^scaleX\(([\d.]+)\)$/)?.[1] || 0) * 100).toBeGreaterThan(99);

    const report = { initial, demo };
    await testInfo.attach('performance-budget', { body: JSON.stringify(report, null, 2), contentType: 'application/json' });
  });
});
