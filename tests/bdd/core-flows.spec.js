import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const subject = (page) => page.getByLabel('Keyword, domain or name');
const message = (page) => page.locator('#input-message');
const queryText = (page, id) => page.locator(`#query-${id}`);
const categoryHeadings = (page) => page.locator('.category-title');

const enter = async (page, value) => {
  await subject(page).fill(value);
  await expect(page.locator('.query').first()).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Queries appear while the analyst types', async ({ page }) => {
  await subject(page).pressSequentially('example.com', { delay: 20 });
  await expect(queryText(page, 'filetype-pdf')).toHaveText('site:example.com filetype:pdf');
  await expect(categoryHeadings(page)).toHaveCount(6);
  await expect(page.locator('#methodology-steps')).toContainText('example.com');
});

test('Copying a query', async ({ page, context, browserName }) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await enter(page, 'example.com');
  await page.getByRole('button', { name: 'Copy query: PDF files' }).click();
  await expect(page.locator('#copy-status')).toHaveText('Query copied.');
  if (browserName !== 'chromium') return;
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe('site:example.com filetype:pdf');
});

test('Opening a query in a search engine', async ({ page }) => {
  await enter(page, 'Acme Corporation');
  const link = page.getByRole('link', { name: 'Open in Google, new tab: PDF files' });
  const url = new URL(await link.getAttribute('href'));
  expect(url.origin + url.pathname).toBe('https://www.google.com/search');
  expect(url.searchParams.get('q')).toBe('"Acme Corporation" filetype:pdf');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link).toHaveAttribute('target', '_blank');
});

test('Filters persist across visits', async ({ page }) => {
  await enter(page, 'example.com');
  const panel = page.locator('#filters');
  if (!(await panel.evaluate((node) => node.open))) await panel.locator('summary').click();
  await page.locator('input[value="filetype"][data-group="categories"]').check();
  await page.reload();
  await enter(page, 'example.com');
  await expect(categoryHeadings(page)).toHaveText(['File types']);
  const stored = await page.evaluate(() => JSON.stringify(Object.entries(localStorage)));
  expect(stored).toContain('filetype');
  expect(stored).not.toContain('example');
});

test('Unsafe input is refused and then throttled', async ({ page }) => {
  await subject(page).fill('<img src=x onerror=alert(1)>');
  await expect(message(page)).toContainText('looks like code');
  await subject(page).fill('<script>alert(1)</script>');
  await expect(message(page)).toContainText('stricter');
  await expect(page.locator('.query')).toHaveCount(0);
  await expect(page.locator('img, body script')).toHaveCount(0);
});

test('Keyboard-only use', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  await expect(page.getByRole('link', { name: 'Skip to queries' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(subject(page)).toBeFocused();
  await page.keyboard.type('example.com');
  await expect(page.locator('.query').first()).toBeVisible();
  await page.getByRole('link', { name: 'Skip to queries' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press(tab);
  const firstCopy = page.locator('[data-copy]').first();
  await expect(firstCopy).toBeFocused();
  const outline = await firstCopy.evaluate((node) => getComputedStyle(node).outlineStyle);
  expect(outline).toBe('solid');
  await page.keyboard.press('Enter');
  await expect(page.locator('#copy-status')).not.toBeEmpty();
});

test('The content security policy holds', async ({ page }) => {
  const outcome = await page.evaluate(async () => {
    const violations = [];
    document.addEventListener('securitypolicyviolation', (event) =>
      violations.push(event.effectiveDirective),
    );
    const script = document.createElement('script');
    let inlineRan = false;
    globalThis.markInline = () => {
      inlineRan = true;
    };
    try {
      script.textContent = 'globalThis.markInline()';
      document.body.append(script);
    } catch (error) {
      violations.push(error.name);
    }
    const request = await fetch('https://example.com/').then(
      () => 'sent',
      () => 'blocked',
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    return { inlineRan, request, violations, trustedTypes: 'trustedTypes' in globalThis };
  });
  expect(outcome.inlineRan).toBe(false);
  expect(outcome.request).toBe('blocked');
  expect(outcome.violations).toContain('connect-src');
  if (!outcome.trustedTypes) return;
  const assignment = page.evaluate(() => {
    document.body.innerHTML = '<p>x</p>';
  });
  await expect(assignment).rejects.toThrow();
});

test('The page loads without policy violations or third-party requests', async ({ page }) => {
  const problems = [];
  const origins = new Set();
  page.on('console', (entry) => entry.type() === 'error' && problems.push(entry.text()));
  page.on('pageerror', (error) => problems.push(error.name));
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  await page.reload();
  await enter(page, 'example.com');
  expect(problems).toEqual([]);
  expect([...origins]).toEqual(['http://localhost:4173']);
});

for (const colorScheme of ['light', 'dark']) {
  test(`No accessibility violations are detected in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const empty = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    await enter(page, 'example.com');
    const filled = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect([...empty.violations, ...filled.violations]).toEqual([]);
  });
}

test('The page fits a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await enter(
    page,
    'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft',
  );
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
