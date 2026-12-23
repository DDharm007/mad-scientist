import { spawn, execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { randomInt } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BENCH_ROOT = path.resolve(__dirname, '..');
const EVIDENCE_DIR = path.join(BENCH_ROOT, 'evidence');
const SCREENSHOT_DIR = path.join(EVIDENCE_DIR, 'screenshots');
const BLIND_DIR = path.join(EVIDENCE_DIR, 'blind');

const CHROME_EXEC =
  process.env.PLAYWRIGHT_CHROME ||
  path.join(
    process.env.LOCALAPPDATA || '',
    'ms-playwright',
    'chromium-1248',
    'chrome-win64',
    'chrome.exe',
  );

function runShellCommand(command, cwd) {
  try {
    const output =
      process.platform === 'win32'
        ? execFileSync('cmd.exe', ['/d', '/s', '/c', command], {
            cwd,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            timeout: 120000,
          })
        : execFileSync('sh', ['-c', command], {
            cwd,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            timeout: 120000,
          });
    return { ok: true, output: output.trim() };
  } catch (err) {
    const stdout = err.stdout ? err.stdout.toString() : '';
    const stderr = err.stderr ? err.stderr.toString() : '';
    return { ok: false, output: `${stdout}\n${stderr}`.trim() };
  }
}

function getSourceMetrics(appDir) {
  const srcDir = path.join(appDir, 'src');
  let fileCount = 0;
  let totalLines = 0;
  let anyOccurrences = 0;
  let todoCount = 0;
  let externalImgCount = 0;

  function walk(dir) {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      const st = statSync(full);
      if (st.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css|js|jsx)$/.test(entry)) {
        fileCount += 1;
        const text = readFileSync(full, 'utf8');
        totalLines += text.split(/\r?\n/).length;
        anyOccurrences += (text.match(/(?::\s*any\b|\bas\s+any\b)/g) || []).length;
        todoCount += (text.match(/\b(?:TODO|FIXME|HACK)\b/g) || []).length;
        externalImgCount += (text.match(/https?:\/\/[^\s"'`)>]+\.(?:jpg|jpeg|png|webp|avif)/gi) || []).length;
      }
    }
  }
  walk(srcDir);

  const pkg = JSON.parse(readFileSync(path.join(appDir, 'package.json'), 'utf8'));
  const hasTestScript = Boolean(pkg.scripts && pkg.scripts.test);
  const typecheckRes = pkg.scripts?.typecheck
    ? runShellCommand('npm run typecheck', appDir)
    : runShellCommand('npx tsc --noEmit', appDir);
  const testRes = hasTestScript ? runShellCommand('npm test -- --run', appDir) : { ok: false, output: 'No test script' };
  const testFilesMatch = testRes.output.match(/Test Files\s+(\d+)\s+passed/);
  const testsPassedMatch = testRes.output.match(/Tests\s+(\d+)\s+passed/);

  return {
    fileCount,
    totalLines,
    anyOccurrences,
    todoCount,
    externalImgCount,
    typecheckPassed: typecheckRes.ok,
    typecheckSummary: typecheckRes.ok ? 'exit 0' : typecheckRes.output.slice(0, 400),
    hasTestScript,
    testsPassed: testRes.ok,
    testFileCount: testFilesMatch ? Number(testFilesMatch[1]) : 0,
    passedTestCount: testsPassedMatch ? Number(testsPassedMatch[1]) : 0,
    testSummary: testRes.ok ? `${testsPassedMatch?.[1] ?? '?'} passed` : testRes.output.slice(0, 300),
    hasLabRecords: existsSync(path.join(appDir, '.mad-scientist')),
  };
}

function getBundleMetrics(appDir) {
  const distDir = path.join(appDir, 'dist');
  if (!existsSync(distDir)) return { jsRawBytes: 0, jsGzipBytes: 0, cssRawBytes: 0, cssGzipBytes: 0 };

  let jsRaw = 0;
  let jsGzip = 0;
  let cssRaw = 0;
  let cssGzip = 0;

  function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else if (entry.endsWith('.js')) {
        const buf = readFileSync(full);
        jsRaw += buf.length;
        jsGzip += gzipSync(buf).length;
      } else if (entry.endsWith('.css')) {
        const buf = readFileSync(full);
        cssRaw += buf.length;
        cssGzip += gzipSync(buf).length;
      }
    }
  }
  walk(distDir);
  return {
    jsRawBytes: jsRaw,
    jsGzipBytes: jsGzip,
    cssRawBytes: cssRaw,
    cssGzipBytes: cssGzip,
    totalGzipBytes: jsGzip + cssGzip,
  };
}

function startPreviewServer(appDir, port) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.platform === 'win32' ? 'cmd.exe' : 'npx',
      process.platform === 'win32'
        ? ['/d', '/s', '/c', `npx vite preview --port ${port} --strictPort --host 127.0.0.1`]
        : ['vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
      { cwd: appDir, stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const url = `http://127.0.0.1:${port}`;
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        reject(new Error(`Timed out starting preview server for ${appDir}`));
      }
    }, 20000);

    const onData = (chunk) => {
      const text = chunk.toString();
      if (!settled && (text.includes('127.0.0.1') || text.includes(`:${port}`))) {
        settled = true;
        clearTimeout(timeout);
        setTimeout(() => resolve({ child, url }), 700);
      }
    };
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(err);
      }
    });
  });
}

async function evaluateApp(name, appDir, port, browser) {
  const outShots = path.join(SCREENSHOT_DIR, name);
  mkdirSync(outShots, { recursive: true });

  const source = getSourceMetrics(appDir);
  const bundle = getBundleMetrics(appDir);
  const { child, url } = await startPreviewServer(appDir, port);

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const navStart = Date.now();
    await page.goto(url, { waitUntil: 'networkidle' });
    const loadWallMs = Date.now() - navStart;
    await page.waitForTimeout(500);

    const perfTiming = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      return nav
        ? {
            domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
            loadEventMs: Math.round(nav.loadEventEnd),
          }
        : { domContentLoadedMs: 0, loadEventMs: 0 };
    });

    const structure = await page.evaluate(() => {
      const text = document.body.innerText;
      return {
        hasHeader: Boolean(document.querySelector('header')),
        hasNav: Boolean(document.querySelector('nav')),
        hasMain: Boolean(document.querySelector('main')),
        hasFooter: Boolean(document.querySelector('footer')),
        svgCount: document.querySelectorAll('svg').length,
        buttonCount: document.querySelectorAll('button').length,
        inputCount: document.querySelectorAll('input').length,
        articleCount: document.querySelectorAll('article, [role="article"], [data-testid*="listing"], [data-testid*="property"], .listing-card, .property-card').length,
        bodyTextLength: text.trim().length,
        h1Text: document.querySelector('h1')?.textContent?.trim() ?? '',
        mentionsSolstice: /solstice/i.test(text),
        mentionsAirbnb: /airbnb/i.test(text),
        desktopOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        keyboardFocusableCount: document.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ).length,
      };
    });

    // Capture Desktop landing screenshots
    await page.screenshot({ path: path.join(outShots, 'desktop-landing.png'), fullPage: false });
    await page.screenshot({ path: path.join(outShots, 'desktop-full.png'), fullPage: true });

    // axe-core accessibility audit on desktop landing
    const axe = await new AxeBuilder({ page }).analyze();
    const violationsByImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    for (const v of axe.violations) {
      const imp = v.impact || 'minor';
      violationsByImpact[imp] = (violationsByImpact[imp] || 0) + 1;
    }

    // Interaction probe 1: Search input narrows results
    const searchInput = page.locator('input[type="search"], input[placeholder*="earch" i], input[placeholder*="estination" i], input[placeholder*="here" i]').first();
    let searchTested = false;
    let emptyStateTested = false;
    if ((await searchInput.count()) > 0) {
      await searchInput.fill('Kyoto');
      await page.waitForTimeout(550);
      searchTested = (await page.evaluate(() => document.body.innerText.includes('Kyoto')));
      await searchInput.fill('zzzz-no-such-destination-9999');
      await page.waitForTimeout(550);
      emptyStateTested = await page.evaluate(() =>
        /(no (stays|properties|listings|results|matches)|nothing found|try clearing|clear filters)/i.test(document.body.innerText),
      );
      await searchInput.fill('');
      await page.waitForTimeout(550);
    }

    // Interaction probe 2: Filters button/modal
    let filtersModalOpened = false;
    const filterBtn = page.getByRole('button', { name: /filter/i }).first();
    if ((await filterBtn.count()) > 0) {
      try {
        await filterBtn.click({ timeout: 2500 });
        await page.waitForTimeout(450);
        filtersModalOpened = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"], .modal, .filter-modal, .filter-drawer')));
        await page.screenshot({ path: path.join(outShots, 'desktop-filters.png'), fullPage: false });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      } catch {
        filtersModalOpened = false;
      }
    }

    // Reload cleanly before detail & auth probes
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);

    // Interaction probe 3: Open Auth modal/flow
    let authModalOpened = false;
    const authBtn = page.getByRole('button', { name: /(sign in|log in|account)/i }).first();
    if ((await authBtn.count()) > 0) {
      try {
        await authBtn.click({ timeout: 2500 });
        await page.waitForTimeout(400);
        authModalOpened = await page.evaluate(() =>
          /(sign in|sign up|create account|email|password)/i.test(document.body.innerText),
        );
        await page.screenshot({ path: path.join(outShots, 'desktop-auth.png'), fullPage: false });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      } catch {
        authModalOpened = false;
      }
    }

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);

    // Interaction probe 4: Open first property detail view
    let detailOpened = false;
    const firstCard = page
      .locator('article, [role="article"], [data-testid*="listing"], [data-testid*="property"], .listing-card, .property-card')
      .first();
    if ((await firstCard.count()) > 0) {
      try {
        const heading = firstCard.locator('h2, h3, button').first();
        await (await heading.count() > 0 ? heading : firstCard).click({ timeout: 3000 });
        await page.waitForTimeout(700);
        detailOpened = await page.evaluate(() =>
          /(reserve|book|nightly|per night|check-in|check in|cleaning fee|service fee|reviews|amenities)/i.test(document.body.innerText),
        );
        await page.screenshot({ path: path.join(outShots, 'desktop-detail.png'), fullPage: false });
      } catch {
        detailOpened = false;
      }
    }

    // Reload persistence sanity check
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // Tablet 768x1024
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(300);
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await page.screenshot({ path: path.join(outShots, 'tablet-landing.png'), fullPage: false });

    // Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    await page.screenshot({ path: path.join(outShots, 'mobile-landing.png'), fullPage: false });

    await context.close();

    return {
      name,
      source,
      bundle,
      loadWallMs,
      perfTiming,
      structure,
      responsive: {
        desktopOverflow: structure.desktopOverflow,
        tabletOverflow,
        mobileOverflow,
      },
      accessibility: {
        totalViolations: axe.violations.length,
        violationsByImpact,
        violations: axe.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          nodeCount: v.nodes.length,
        })),
      },
      interactions: {
        searchTested,
        emptyStateTested,
        filtersModalOpened,
        authModalOpened,
        detailOpened,
      },
      reliability: {
        consoleErrors,
        pageErrors,
      },
    };
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 400));
  }
}

function prepareBlindBundle() {
  rmSync(BLIND_DIR, { recursive: true, force: true });
  const flip = randomInt(0, 2) === 1;
  const mapping = flip
    ? { 'candidate-a': 'mad-scientist', 'candidate-b': 'baseline' }
    : { 'candidate-a': 'baseline', 'candidate-b': 'mad-scientist' };

  for (const [label, realName] of Object.entries(mapping)) {
    const src = path.join(SCREENSHOT_DIR, realName);
    const dest = path.join(BLIND_DIR, label);
    mkdirSync(dest, { recursive: true });
    for (const file of readdirSync(src)) {
      if (file.endsWith('.png')) {
        cpSync(path.join(src, file), path.join(dest, file));
      }
    }
  }
  writeFileSync(path.join(EVIDENCE_DIR, 'blind-key.json'), `${JSON.stringify(mapping, null, 2)}\n`, 'utf8');
  return mapping;
}

async function main() {
  const baselineDir = path.join(BENCH_ROOT, 'solstice-stays', 'baseline');
  const madDir = path.join(BENCH_ROOT, 'solstice-stays', 'mad-scientist');

  if (!existsSync(path.join(baselineDir, 'dist')) || !existsSync(path.join(madDir, 'dist'))) {
    throw new Error('Both baseline and mad-scientist must be built (`npm run build`) before running evaluator.');
  }

  const browser = await chromium.launch({
    executablePath: existsSync(CHROME_EXEC) ? CHROME_EXEC : undefined,
    headless: true,
  });

  try {
    const baseline = await evaluateApp('baseline', baselineDir, 4173, browser);
    const madScientist = await evaluateApp('mad-scientist', madDir, 4174, browser);
    const blindMapping = prepareBlindBundle();

    mkdirSync(EVIDENCE_DIR, { recursive: true });
    const output = {
      evaluatedAt: new Date().toISOString(),
      chromeExecutable: CHROME_EXEC,
      blindMappingCreated: true,
      baseline,
      madScientist,
    };
    writeFileSync(path.join(EVIDENCE_DIR, 'evaluation-results.json'), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({ ...output, blindMapping }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
