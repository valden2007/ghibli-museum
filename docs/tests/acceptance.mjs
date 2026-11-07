import { test, expect } from '@playwright/test';

const SHOTS = 'docs/tests/shots';

test.describe('acceptance', () => {
  test('template renders', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const failed = [];
    page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url()); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('http://127.0.0.1:8000/tests/template.html');
    await page.waitForLoadState('load');
    await page.screenshot({ path: `${SHOTS}/template-1440.png`, fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${SHOTS}/template-390.png`, fullPage: true });
    expect(errors, 'console errors').toEqual([]);
    expect(failed, 'failed requests').toEqual([]);
  });

  test('index renders', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    const failed = [];
    page.on('response', (r) => { if (r.status() >= 400) failed.push(r.url()); });
    await page.goto('http://127.0.0.1:8000/');
    await page.waitForLoadState('load');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: `${SHOTS}/index-1440.png`, fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${SHOTS}/index-390.png`, fullPage: true });
    expect(errors, 'console errors').toEqual([]);
    expect(failed, 'failed requests').toEqual([]);
  });
});