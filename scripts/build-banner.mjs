import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../benchmarks/evaluator/node_modules/playwright-core/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const outPng = path.join(repoRoot, 'docs', 'assets', 'banner.png');

const CHROME_EXEC =
  process.env.PLAYWRIGHT_CHROME ||
  path.join(
    process.env.LOCALAPPDATA || '',
    'ms-playwright',
    'chromium-1248',
    'chrome-win64',
    'chrome.exe',
  );

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 340px;
    overflow: hidden;
    background: #ffffff;
    font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  }
  .banner {
    position: relative;
    width: 1200px;
    height: 340px;
    border-radius: 20px;
    overflow: hidden;
    border: 1.5px solid #cbd5e1;
    background:
      radial-gradient(circle at 80% 48%, rgba(56, 189, 248, 0.24) 0%, rgba(16, 185, 129, 0.10) 32%, rgba(255, 255, 255, 0) 62%),
      radial-gradient(circle at 14% 18%, rgba(14, 165, 233, 0.08) 0%, rgba(255, 255, 255, 0) 48%),
      linear-gradient(125deg, #ffffff 0%, #f4faff 52%, #ecfdf8 100%);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 56px 0 72px;
  }
  .grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(148, 163, 184, 0.16) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(148, 163, 184, 0.16) 1px, transparent 1px);
    background-size: 38px 38px;
    mask-image: linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.9) 70%, rgba(0,0,0,0.5) 100%);
    pointer-events: none;
  }
  .left {
    position: relative;
    z-index: 2;
    max-width: 720px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .title {
    font-size: 74px;
    font-weight: 850;
    line-height: 0.98;
    letter-spacing: -1.5px;
    color: #0f172a;
  }
  .title .accent {
    background: linear-gradient(92deg, #0284c7 0%, #0ea5e9 46%, #0d9488 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .tagline {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 14.5px;
    font-weight: 700;
    letter-spacing: 1.9px;
    color: #334155;
    margin-top: 2px;
  }
  .rule {
    width: 112px;
    height: 3.5px;
    border-radius: 4px;
    background: linear-gradient(90deg, #0284c7 0%, #14b8a6 100%);
    margin: 4px 0 2px;
  }
  .subtitle {
    font-size: 16.5px;
    font-weight: 500;
    color: #475569;
    letter-spacing: 0.1px;
  }
  .subtitle strong {
    color: #0369a1;
    font-weight: 700;
  }
  .right {
    position: relative;
    z-index: 2;
    width: 340px;
    height: 340px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin-right: 4px;
  }
</style>
</head>
<body>
  <div class="banner">
    <div class="grid"></div>
    <div class="left">
      <h1 class="title">MAD <span class="accent">SCIENTIST</span></h1>
      <div class="rule"></div>
      <p class="tagline">QUESTION EVERYTHING.&nbsp; EXPERIMENT RELENTLESSLY.&nbsp; PROVE YOUR DISCOVERIES.</p>
      <p class="subtitle">AI Agent Skill (<strong>SKILL.md</strong>) &nbsp;·&nbsp; 5 Intelligence Engines &nbsp;·&nbsp; 10 Engineering Protocols</p>
    </div>

    <div class="right">
      <!-- Custom editorial vector illustration: pearl-white AI robotic mad scientist -->
      <svg viewBox="0 0 360 350" width="350" height="340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI robotic mad scientist illustration">
        <defs>
          <linearGradient id="haloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.22"/>
          </linearGradient>
          <linearGradient id="metalHead" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="58%" stop-color="#e8f1f8"/>
            <stop offset="100%" stop-color="#cbdce9"/>
          </linearGradient>
          <linearGradient id="coatBody" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="68%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#d7e3ee"/>
          </linearGradient>
          <linearGradient id="lapelShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e2edf6"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
          <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#0ea5e9"/>
            <stop offset="100%" stop-color="#0f766e"/>
          </linearGradient>
          <linearGradient id="goggleFrame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#64748b"/>
            <stop offset="50%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <radialGradient id="lensGlowL" cx="42%" cy="38%" r="62%">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="45%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </radialGradient>
          <radialGradient id="lensGlowR" cx="40%" cy="38%" r="62%">
            <stop offset="0%" stop-color="#ccfbf1"/>
            <stop offset="48%" stop-color="#2dd4bf"/>
            <stop offset="100%" stop-color="#0d9488"/>
          </radialGradient>
          <linearGradient id="hairFiber1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="60%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#7dd3fc"/>
          </linearGradient>
          <linearGradient id="hairFiber2" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0d9488"/>
            <stop offset="60%" stop-color="#2dd4bf"/>
            <stop offset="100%" stop-color="#99f6e4"/>
          </linearGradient>
          <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#10b981" stop-opacity="0.92"/>
          </linearGradient>
          <linearGradient id="flaskGlass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.42"/>
          </linearGradient>
          <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#0f172a" flood-opacity="0.10"/>
          </filter>
        </defs>

        <!-- Ambient orbital rings -->
        <g transform="translate(185, 160)">
          <circle cx="0" cy="0" r="134" fill="url(#haloGrad)" opacity="0.45"/>
          <circle cx="0" cy="0" r="144" fill="none" stroke="#7dd3fc" stroke-width="1.3" stroke-dasharray="5 9" opacity="0.65"/>
          <ellipse cx="0" cy="0" rx="154" ry="48" transform="rotate(-18)" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.38"/>
          <ellipse cx="0" cy="0" rx="150" ry="42" transform="rotate(14)" fill="none" stroke="#2dd4bf" stroke-width="1.2" opacity="0.34"/>
          <circle cx="-132" cy="-38" r="4" fill="#0ea5e9"/>
          <circle cx="136" cy="18" r="3.5" fill="#14b8a6"/>
          <circle cx="96" cy="-108" r="3" fill="#38bdf8"/>
        </g>

        <!-- Wild electric fiber-optic scientist hair -->
        <g stroke-linecap="round" fill="none" filter="url(#softGlow)" opacity="0.92">
          <!-- Left spiky energy strands -->
          <path d="M132,126 C92,110 74,80 68,54" stroke="url(#hairFiber1)" stroke-width="6"/>
          <path d="M136,112 C96,86 88,52 98,28" stroke="url(#hairFiber2)" stroke-width="4.5"/>
          <path d="M148,100 C124,62 128,36 142,18" stroke="url(#hairFiber1)" stroke-width="5"/>
          <path d="M130,146 C86,144 64,126 52,102" stroke="#bae6fd" stroke-width="4"/>
          <!-- Crown & swept-right strands -->
          <path d="M170,92 C164,54 176,26 196,12" stroke="url(#hairFiber1)" stroke-width="5.5"/>
          <path d="M196,92 C210,50 232,26 254,18" stroke="url(#hairFiber2)" stroke-width="5"/>
          <path d="M218,104 C244,72 276,58 296,56" stroke="url(#hairFiber1)" stroke-width="6"/>
          <path d="M234,124 C268,104 294,102 312,110" stroke="url(#hairFiber2)" stroke-width="4"/>
          <path d="M238,144 C266,140 286,146 298,158" stroke="#7dd3fc" stroke-width="3.5"/>
          <!-- Glowing node tips -->
          <circle cx="68" cy="54" r="4" fill="#38bdf8"/>
          <circle cx="98" cy="28" r="3.5" fill="#2dd4bf"/>
          <circle cx="142" cy="18" r="3.5" fill="#0ea5e9"/>
          <circle cx="196" cy="12" r="4" fill="#38bdf8"/>
          <circle cx="254" cy="18" r="4" fill="#14b8a6"/>
          <circle cx="296" cy="56" r="4.5" fill="#0ea5e9"/>
          <circle cx="312" cy="110" r="3.5" fill="#2dd4bf"/>
        </g>

        <!-- Torso & Crisp White Lab Coat -->
        <g filter="url(#drop)">
          <!-- Inner shoulders & coat silhouette -->
          <path d="M84,352 C88,284 114,244 156,232 L222,232 C264,244 290,284 296,352 Z" fill="url(#coatBody)" stroke="#94a3b8" stroke-width="2"/>
          <!-- Smart teal-cyan inner shirt -->
          <path d="M164,230 L214,230 L204,352 L174,352 Z" fill="url(#shirtGrad)"/>
          <!-- Glowing core chest node / bowtie-circuit -->
          <path d="M174,250 L189,240 L204,250 L189,262 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
          <circle cx="189" cy="251" r="4.5" fill="#22d3ee" filter="url(#softGlow)"/>
          <!-- Neck cylinder -->
          <rect x="169" y="206" width="40" height="32" rx="12" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.6"/>
          <line x1="172" y1="218" x2="206" y2="218" stroke="#94a3b8" stroke-width="1.4"/>
          <line x1="174" y1="226" x2="204" y2="226" stroke="#94a3b8" stroke-width="1.4"/>
          <!-- Crisp Coat Collar & Lapels -->
          <path d="M164,226 L138,248 L156,274 L146,288 L175,342 L179,262 Z" fill="url(#lapelShade)" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M214,226 L240,248 L222,274 L232,288 L203,342 L199,262 Z" fill="url(#lapelShade)" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/>
          <!-- Coat seam & breast pocket with stylus -->
          <line x1="218" y1="296" x2="258" y2="296" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round"/>
          <rect x="220" y="296" width="38" height="34" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.3"/>
          <rect x="228" y="280" width="5" height="20" rx="2" fill="#0284c7"/>
          <rect x="237" y="284" width="5" height="16" rx="2" fill="#0d9488"/>
          <line x1="214" y1="308" x2="214" y2="348" stroke="#cbd5e1" stroke-width="1.5"/>
          <circle cx="206" cy="316" r="3" fill="#64748b"/>
          <circle cx="206" cy="336" r="3" fill="#64748b"/>
        </g>

        <!-- Robotic Head (angled slightly left toward title) -->
        <g transform="translate(186, 152) rotate(-4)" filter="url(#drop)">
          <!-- Ear audio sensor pods -->
          <rect x="-66" y="-12" width="18" height="44" rx="9" fill="#cbd5e1" stroke="#64748b" stroke-width="1.8"/>
          <rect x="-62" y="-3" width="6" height="26" rx="3" fill="#38bdf8"/>
          <rect x="48" y="-12" width="18" height="44" rx="9" fill="#cbd5e1" stroke="#64748b" stroke-width="1.8"/>
          <rect x="56" y="-3" width="6" height="26" rx="3" fill="#2dd4bf"/>

          <!-- Pearl-white porcelain cranium -->
          <rect x="-56" y="-58" width="112" height="118" rx="46" fill="url(#metalHead)" stroke="#94a3b8" stroke-width="2"/>
          <!-- Forehead analytical seam -->
          <path d="M-24,-55 Q0,-46 24,-55" fill="none" stroke="#94a3b8" stroke-width="1.4" opacity="0.7"/>
          <circle cx="0" cy="-42" r="3.5" fill="#0ea5e9"/>

          <!-- Subtle glass faceplate visor recess -->
          <rect x="-46" y="-20" width="92" height="44" rx="20" fill="#e2eff8" stroke="#94a3b8" stroke-width="1.4"/>

          <!-- Expressive Analytical Goggles (distinctive mad scientist silhouette) -->
          <line x1="-54" y1="-2" x2="54" y2="-2" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
          <!-- Left goggle (slightly larger, curious raised lens) -->
          <circle cx="-22" cy="-2" r="24" fill="url(#goggleFrame)" stroke="#1e293b" stroke-width="1.5"/>
          <circle cx="-22" cy="-2" r="19" fill="url(#lensGlowL)"/>
          <circle cx="-24" cy="-2" r="7.5" fill="#0c4a6e"/>
          <circle cx="-27" cy="-6" r="3.5" fill="#ffffff"/>
          <circle cx="-18" cy="4" r="1.8" fill="#e0f2fe"/>
          <!-- HUD arc -->
          <path d="M-36,-10 A16,16 0 0,1 -14,-16" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>

          <!-- Right goggle (teal analytical lens with crosshair ring) -->
          <circle cx="24" cy="0" r="21" fill="url(#goggleFrame)" stroke="#1e293b" stroke-width="1.5"/>
          <circle cx="24" cy="0" r="16.5" fill="url(#lensGlowR)"/>
          <circle cx="22" cy="0" r="6.5" fill="#134e4a"/>
          <circle cx="19" cy="-3.5" r="3" fill="#ffffff"/>
          <circle cx="24" cy="0" r="11" fill="none" stroke="#ccfbf1" stroke-width="1" stroke-dasharray="3 3" opacity="0.85"/>
          <path d="M12,-8 A13,13 0 0,1 30,-11" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>

          <!-- Bridge clamp -->
          <rect x="-4" y="-6" width="11" height="9" rx="3" fill="#475569"/>

          <!-- Curious confident robotic smile / voice equalizer -->
          <path d="M-18,36 Q-2,47 16,33" fill="none" stroke="#0f766e" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="-12" cy="39" r="1.5" fill="#0ea5e9"/>
          <circle cx="-1" cy="42" r="1.5" fill="#14b8a6"/>
          <circle cx="10" cy="37" r="1.5" fill="#0ea5e9"/>
          <!-- Side cheek micro-vents -->
          <line x1="-38" y1="30" x2="-30" y2="30" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="28" y1="30" x2="36" y2="30" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
        </g>

        <!-- Robotic Hand holding luminous cyan-emerald glass flask -->
        <g transform="translate(86, 206)" filter="url(#drop)">
          <!-- Floating molecular vapor bubbles above flask -->
          <g fill="none" stroke-linecap="round">
            <circle cx="12" cy="-34" r="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.6"/>
            <circle cx="30" cy="-50" r="4.5" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4"/>
            <circle cx="-6" cy="-54" r="5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.4"/>
            <line x1="12" y1="-34" x2="30" y2="-50" stroke="#38bdf8" stroke-width="1.2" opacity="0.7"/>
            <line x1="12" y1="-34" x2="-6" y2="-54" stroke="#2dd4bf" stroke-width="1.2" opacity="0.7"/>
            <circle cx="14" cy="-16" r="3" fill="#22d3ee" opacity="0.8"/>
          </g>

          <!-- Erlenmeyer Flask -->
          <path d="M2,0 L22,0 M6,0 L6,26 L-18,74 Q-22,84 -10,84 L34,84 Q46,84 42,74 L18,26 L18,0" fill="url(#flaskGlass)" stroke="#0284c7" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Glowing liquid inside -->
          <path d="M-8,54 Q12,44 32,54 L40,73 Q43,81 33,81 L-9,81 Q-19,81 -16,73 Z" fill="url(#liquidGrad)"/>
          <circle cx="2" cy="68" r="3.2" fill="#e0f2fe" opacity="0.85"/>
          <circle cx="18" cy="72" r="2.4" fill="#ccfbf1" opacity="0.85"/>
          <circle cx="12" cy="61" r="2" fill="#ffffff" opacity="0.9"/>
          <!-- Specular glass shine -->
          <path d="M1,32 L-10,60" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>

          <!-- Sleek white robotic forearm & articulated fingers -->
          <path d="M-12,92 C-8,78 6,72 22,74 L30,86 C18,92 6,102 2,118" fill="#ffffff" stroke="#64748b" stroke-width="1.8" stroke-linejoin="round"/>
          <rect x="2" y="56" width="12" height="7" rx="3.5" fill="#e2eff8" stroke="#64748b" stroke-width="1.5"/>
          <rect x="24" y="56" width="14" height="7" rx="3.5" fill="#e2eff8" stroke="#64748b" stroke-width="1.5"/>
          <rect x="26" y="65" width="14" height="7" rx="3.5" fill="#f1f5f9" stroke="#64748b" stroke-width="1.5"/>
          <circle cx="8" cy="96" r="4" fill="#0ea5e9"/>
        </g>
      </svg>
    </div>
  </div>
</body>
</html>`;

async function main() {
  const browser = await chromium.launch({
    executablePath: existsSync(CHROME_EXEC) ? CHROME_EXEC : undefined,
    headless: true,
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 340 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    await page.screenshot({ path: outPng, omitBackground: false });
    console.log(`Generated banner: ${outPng}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
