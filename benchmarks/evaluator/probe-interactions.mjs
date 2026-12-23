import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_ROOT = path.resolve(__dirname, '..');
const CHROME_EXEC = path.join(
  process.env.LOCALAPPDATA || '',
  'ms-playwright',
  'chromium-1248',
  'chrome-win64',
  'chrome.exe',
);

function startServer(appDir, port) {
  const viteBin = path.join(appDir, 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(
    process.execPath,
    [viteBin, 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    { cwd: appDir, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  return new Promise((resolve, reject) => {
    const url = `http://127.0.0.1:${port}`;
    let done = false;
    const t = setTimeout(() => {
      if (!done) {
        done = true;
        child.kill();
        reject(new Error(`Timeout starting ${appDir}`));
      }
    }, 15000);
    const onData = (buf) => {
      const s = buf.toString();
      if (!done && (s.includes('127.0.0.1') || s.includes(`:${port}`))) {
        done = true;
        clearTimeout(t);
        setTimeout(() => resolve({ child, url }), 500);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
  });
}

function killServer(child) {
  try {
    if (process.platform === 'win32' && child.pid) {
      execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGKILL');
    }
  } catch {
    // ignore already exited
  }
}

async function probe(name, appDir, port, browser) {
  const { child, url } = await startServer(appDir, port);
  const failedRequests = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('response', (res) => {
      if (res.status() >= 400) failedRequests.push({ status: res.status(), url: res.url() });
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // 1. Live search (try fill + Enter)
    const search = page.locator('input[type="search"], input[placeholder*="earch" i], input[placeholder*="estination" i], input[placeholder*="here" i], input[placeholder*="Kyoto" i], input[type="text"]').first();
    let searchFiltered = false;
    let emptyStateShown = false;
    if ((await search.count()) > 0) {
      const beforeCards = await page.locator('article, [role="article"]').count();
      await search.fill('Kyoto');
      await search.press('Enter');
      await page.waitForTimeout(600);
      const afterKyoto = await page.locator('article, [role="article"]').count();
      const bodyKyoto = await page.evaluate(() => document.body.innerText);
      searchFiltered = afterKyoto > 0 && afterKyoto < beforeCards && bodyKyoto.includes('Kyoto');

      await search.fill('zzzz-nonexistent-9999');
      await search.press('Enter');
      await page.waitForTimeout(600);
      emptyStateShown = await page.evaluate(() =>
        /(no (stays|properties|listings|results|matches)|nothing found|try clearing|clear filters|adjust your search)/i.test(document.body.innerText),
      );

      // Clear search
      await search.fill('');
      await search.press('Enter');
      await page.waitForTimeout(500);
    }

    // 2. Category tab click changes listing count
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    let categoryFilterWorks = false;
    const allCount = await page.locator('article, [role="article"]').count();
    const catBtn = page.getByRole('tab', { name: /coastal|cabins|alpine/i }).or(page.getByRole('button', { name: /coastal|cabins|alpine/i })).first();
    if ((await catBtn.count()) > 0) {
      await catBtn.click();
      await page.waitForTimeout(500);
      const catCount = await page.locator('article, [role="article"]').count();
      categoryFilterWorks = catCount > 0 && catCount < allCount;
    }

    // 3. Wishlist heart toggle persists across reload
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    let wishlistPersisted = false;
    const heartBtn = page.locator('button[aria-label*="save" i], button[aria-label*="wish" i], button[aria-label*="favorite" i]').first();
    if ((await heartBtn.count()) > 0) {
      const beforePressed = await heartBtn.getAttribute('aria-pressed');
      await heartBtn.click();
      await page.waitForTimeout(300);
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const afterPressed = await page.locator('button[aria-label*="save" i], button[aria-label*="wish" i], button[aria-label*="favorite" i]').first().getAttribute('aria-pressed');
      const savedStorage = await page.evaluate(() => Object.values(localStorage).join(' '));
      wishlistPersisted = beforePressed !== afterPressed || savedStorage.length > 2;
    }

    // 4. Detail page: gallery lightbox + invalid date error + booking math + submit
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const firstCard = page.locator('article, [role="article"]').first();
    const trigger = firstCard.locator('h2, h3, a, button').first();
    await trigger.click();
    await page.waitForTimeout(700);
    const detailUrl = page.url();
    const hasPriceBreakdown = await page.evaluate(() =>
      /cleaning fee/i.test(document.body.innerText) && /service fee/i.test(document.body.innerText),
    );
    const hasHostProfile = await page.evaluate(() => /hosted by|superhost|host/i.test(document.body.innerText));
    const hasReviews = await page.evaluate(() => /review/i.test(document.body.innerText));
    const hasRules = await page.evaluate(() => /house rules|check-in|check in/i.test(document.body.innerText));

    // Try opening lightbox via gallery image button
    let lightboxOpened = false;
    const viewGalleryBtn = page.locator('button[aria-label*="photo" i], button[aria-label*="frame" i], button[aria-label*="gallery" i], button:has-text("View all")').first();
    if ((await viewGalleryBtn.count()) > 0) {
      await viewGalleryBtn.click();
      await page.waitForTimeout(350);
      lightboxOpened = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"], .lightbox')));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
    }

    // Try invalid booking dates (checkout before checkin)
    const dateInputs = page.locator('input[type="date"]');
    let invalidDateCaught = false;
    if ((await dateInputs.count()) >= 2) {
      await dateInputs.nth(0).fill('2027-06-10');
      await dateInputs.nth(1).fill('2027-06-05');
      await page.waitForTimeout(200);
      const bookBtn = page.getByRole('button', { name: /(reserve|book|confirm)/i }).first();
      if ((await bookBtn.count()) > 0) {
        await bookBtn.click();
        await page.waitForTimeout(300);
      }
      invalidDateCaught = await page.evaluate(() =>
        /(after|before|valid|invalid|later|must be|at least 1 night)/i.test(document.body.innerText),
      );
    }

    // 5. Invalid listing ID hash route shows Not Found state
    const badHash = detailUrl.includes('#/property/')
      ? '#/property/does-not-exist-999'
      : detailUrl.includes('#/stay/')
        ? '#/stay/does-not-exist-999'
        : '#/property/does-not-exist-999';
    await page.goto(`${url}/${badHash}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    const notFoundHandled = await page.evaluate(() =>
      /(not found|couldn.t find|no longer available|doesn.t exist|back to)/i.test(document.body.innerText),
    );

    // 6. Auth validation on empty / bad email
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    let authValidationWorks = false;
    const signInBtn = page.getByRole('button', { name: /(sign in|log in)/i }).first();
    if ((await signInBtn.count()) > 0) {
      await signInBtn.click();
      await page.waitForTimeout(350);
      const submitBtn = page.locator('[role="dialog"] button[type="submit"], .modal button[type="submit"]').first();
      if ((await submitBtn.count()) > 0) {
        await submitBtn.click();
        await page.waitForTimeout(300);
        authValidationWorks = await page.evaluate(() =>
          /(valid email|enter.*email|required|password|characters)/i.test(document.body.innerText),
        );
      }
    }

    // Also inspect modal focus trap heuristic
    await ctx.close();

    return {
      name,
      failedRequests,
      searchFiltered,
      emptyStateShown,
      categoryFilterWorks,
      wishlistPersisted,
      detailUrl,
      hasPriceBreakdown,
      hasHostProfile,
      hasReviews,
      hasRules,
      lightboxOpened,
      invalidDateCaught,
      notFoundHandled,
      authValidationWorks,
    };
  } finally {
    killServer(child);
  }
}

async function main() {
  const browser = await chromium.launch({
    executablePath: existsSync(CHROME_EXEC) ? CHROME_EXEC : undefined,
    headless: true,
  });
  try {
    const baseline = await probe('baseline', path.join(BENCH_ROOT, 'solstice-stays', 'baseline'), 4181, browser);
    const madScientist = await probe('mad-scientist', path.join(BENCH_ROOT, 'solstice-stays', 'mad-scientist'), 4182, browser);
    const out = { probedAt: new Date().toISOString(), baseline, madScientist };
    writeFileSync(path.join(BENCH_ROOT, 'evidence', 'interaction-probe.json'), `${JSON.stringify(out, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
