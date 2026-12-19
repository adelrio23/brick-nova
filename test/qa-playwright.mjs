// ---------------------------------------------------------------------------
// Brick Nova: Cannon Smash — Playwright Visual & Regression QA + App Icon Gen
// Tests 6.9" iPhone (440x956 @3x = 1320x2868) & 13" iPad (1032x1376 @2x = 2064x2752)
// ---------------------------------------------------------------------------

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/workspace/tunnel-game/node_modules/playwright');

const ROOT = path.resolve(process.cwd(), 'src');
const SHOT_DIR = path.resolve(process.cwd(), 'qa-screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.join(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

// Generate full-bleed commercial 1024x1024 App Icon (zero emojis)
async function generateAppIcon(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(`
    <!DOCTYPE html><html><body style="margin:0;padding:0;width:1024px;height:1024px;overflow:hidden;background:#0f1d3e;">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
      <defs>
        <radialGradient id="bg" cx="55%" cy="42%" r="68%">
          <stop offset="0%" stop-color="#3B82F6"/>
          <stop offset="48%" stop-color="#1E3A8A"/>
          <stop offset="100%" stop-color="#0B132B"/>
        </radialGradient>
        <linearGradient id="crate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F5A6FF"/>
          <stop offset="50%" stop-color="#A855F7"/>
          <stop offset="100%" stop-color="#581C87"/>
        </linearGradient>
        <linearGradient id="tnt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF7849"/>
          <stop offset="55%" stop-color="#DC2626"/>
          <stop offset="100%" stop-color="#7F1D1D"/>
        </linearGradient>
        <radialGradient id="orb" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="42%" stop-color="#57F2FF"/>
          <stop offset="85%" stop-color="#0284C7"/>
          <stop offset="100%" stop-color="#1E1B4B"/>
        </radialGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFF2A6"/>
          <stop offset="50%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <linearGradient id="barrel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#64748B"/>
          <stop offset="55%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="1024" height="1024" fill="url(#bg)"/>
      <!-- Radial burst rays -->
      <g opacity="0.22" fill="#7DD3FC">
        <polygon points="560,460 120,0 320,0"/>
        <polygon points="560,460 760,0 980,0"/>
        <polygon points="560,460 1024,260 1024,480"/>
        <polygon points="560,460 1024,780 860,1024"/>
      </g>
      <!-- Shattering Crystal Crates & TNT Core on right -->
      <g transform="translate(655, 290) rotate(14)">
        <rect x="-110" y="-110" width="220" height="220" rx="28" fill="url(#crate)" stroke="#FCE7F3" stroke-width="14"/>
        <polygon points="0,-64 60,0 0,64 -60,0" fill="rgba(255,255,255,0.45)"/>
      </g>
      <g transform="translate(745, 575) rotate(-11)">
        <rect x="-105" y="-105" width="210" height="210" rx="26" fill="url(#tnt)" stroke="#FDE047" stroke-width="14"/>
        <circle cx="0" cy="0" r="54" fill="#FDE047" opacity="0.9"/>
        <polygon points="0,-42 12,-14 42,-12 18,8 26,38 0,20 -26,38 -18,8 -42,-12 -12,-14" fill="#DC2626"/>
      </g>
      <!-- Glowing Dotted Parabolic Arc -->
      <g fill="#57F2FF" stroke="#0F172A" stroke-width="5">
        <circle cx="330" cy="590" r="14"/>
        <circle cx="395" cy="525" r="16"/>
        <circle cx="470" cy="468" r="18"/>
      </g>
      <!-- Blazing Plasma Cannonball Impact -->
      <circle cx="568" cy="435" r="145" fill="#38BDF8" opacity="0.28"/>
      <circle cx="568" cy="435" r="98" fill="url(#orb)" stroke="#E0F2FE" stroke-width="10"/>
      <circle cx="536" cy="402" r="24" fill="#FFFFFF" opacity="0.9"/>
      <!-- Sparkling shards -->
      <polygon points="440,260 480,210 500,275" fill="#F0ABFC"/>
      <polygon points="840,390 915,360 885,435" fill="#67E8F9"/>
      <polygon points="590,690 640,745 565,755" fill="#FDE047"/>
      <polygon points="390,340 430,315 425,365" fill="#FFFFFF"/>
      <!-- Brass & Steel Nova Cannon on bottom-left -->
      <g transform="translate(230, 745) rotate(-36)">
        <rect x="-110" y="-76" width="295" height="152" rx="44" fill="url(#barrel)" stroke="#0F172A" stroke-width="12"/>
        <rect x="-80" y="-56" width="220" height="28" rx="14" fill="rgba(255,255,255,0.22)"/>
        <rect x="148" y="-88" width="52" height="176" rx="18" fill="url(#gold)" stroke="#FFF7CC" stroke-width="8"/>
        <rect x="-25" y="-26" width="108" height="52" rx="26" fill="#38BDF8" stroke="#E0F2FE" stroke-width="6"/>
      </g>
      <circle cx="220" cy="795" r="94" fill="#1E293B" stroke="url(#gold)" stroke-width="24"/>
      <circle cx="220" cy="795" r="32" fill="url(#gold)"/>
    </svg>
    </body></html>
  `);
  const iconOut = path.join(SHOT_DIR, 'app-icon-1024.png');
  await page.screenshot({ path: iconOut });
  const xcIcon = path.resolve(process.cwd(), 'ios-app/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
  if (fs.existsSync(path.dirname(xcIcon))) {
    fs.copyFileSync(iconOut, xcIcon);
  }
  await ctx.close();
  console.log('Generated 1024x1024 App Icon:', iconOut);
}

async function runDeviceQA(browser, url, device) {
  const { name, prefix, width, height, dpr } = device;
  console.log(`\n=== Playwright QA: ${name} (${width}x${height} @${dpr}x = ${width * dpr}x${height * dpr}) ===`);

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();

  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
  });
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(350);

  // Verify zero horizontal overflow & zero system emojis in visible text
  const layoutCheck = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth;
    const text = document.body.innerText || '';
    const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    return { overflow, hasEmoji: emojiRe.test(text) };
  });
  assert.equal(layoutCheck.overflow, false, `${name}: horizontal overflow detected`);
  assert.equal(layoutCheck.hasEmoji, false, `${name}: system emoji detected in UI`);

  // Verify Brick Brash display name (while keeping com.riverdevelopment.bricknova bundle ID)
  const branding = await page.evaluate(() => ({
    title: document.title,
    logo: document.querySelector('.game-logo')?.textContent?.trim(),
  }));
  assert.ok(branding.title.includes('Brick Brash'), `${name}: <title> must include Brick Brash, got ${branding.title}`);
  assert.equal(branding.logo, 'BRICK BRASH', `${name}: Title logo must be BRICK BRASH`);

  // 1. Title screen screenshot
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-01-title.png`) });

  // 2. Cold-start onboarding: Tap Play -> Stage 1
  await page.click('#playBtn');
  await page.waitForTimeout(250);
  const coachVisible = await page.isVisible('#coachBanner');
  const muteRect = await page.evaluate(() => {
    const r = document.getElementById('muteBtn').getBoundingClientRect();
    return { right: r.right, vw: window.innerWidth };
  });
  assert.ok(muteRect.right <= muteRect.vw - 4, `${name}: #muteBtn clipped on right edge (${muteRect.right} > ${muteRect.vw})`);
  assert.equal(coachVisible, true, `${name}: Stage 1 cold-start coach banner must be visible`);

  // Real 1:1 drag-to-aim toward the Stage 1 TNT Core (640, 445)
  const cannonScreen = await page.evaluate(() => window.__brickNova.getArenaPointScreen(82, 428));
  const aimScreen = await page.evaluate(() => window.__brickNova.getArenaPointScreen(370, 315));
  await page.mouse.move(cannonScreen.x + 20, cannonScreen.y - 20);
  await page.mouse.down();
  await page.mouse.move(aimScreen.x, aimScreen.y, { steps: 10 });
  await page.waitForTimeout(150);

  const noFlightOverlay = await page.evaluate(() => document.getElementById('flightActions') === null);
  assert.equal(noFlightOverlay, true, `${name}: giant blocking #flightActions must be deleted`);
  const tipDismissedOnTouch = await page.evaluate(() => localStorage.getItem('bricknova_tip_seen') === '1' && document.getElementById('coachBanner').classList.contains('hidden'));
  assert.equal(tipDismissedOnTouch, true, `${name}: once-ever tip must dismiss on first touch & persist bricknova_tip_seen=1`);
  const isAiming = await page.evaluate(() => window.__brickNova.engine.isAiming);
  assert.equal(isAiming, true, `${name}: drag-to-aim must activate trajectory preview`);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-02-stage1-aim.png`) });

  // 3. Release to fire & capture active smash!
  await page.mouse.up();
  await page.waitForTimeout(520);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-03-action-smash.png`) });

  // Wait for shot 1 to settle; fire a second shot if needed to clear Stage 1 cleanly
  for (let attempt = 0; attempt < 5; attempt++) {
    for (let w = 0; w < 35; w++) {
      const st = await page.evaluate(() => window.__brickNova.engine.state);
      if (st === 'stageclear' || st === 'aiming') break;
      await page.waitForTimeout(180);
    }
    const st = await page.evaluate(() => window.__brickNova.engine.state);
    if (st === 'stageclear') break;
    // Aim at remaining target
    const targetPt = await page.evaluate(() => {
      const eng = window.__brickNova.engine;
      const alive = eng.blocks.find((b) => b.gameBlock && !b.gameBlock.destroyed && b.gameBlock.isTarget);
      if (!alive) return null;
      return window.__brickNova.getArenaPointScreen(alive.position.x, alive.position.y - 80);
    });
    if (!targetPt) break;
    await page.mouse.move(cannonScreen.x + 30, cannonScreen.y - 30);
    await page.mouse.down();
    await page.mouse.move(targetPt.x, targetPt.y, { steps: 6 });
    await page.mouse.up();
  }

  // Ensure Stage Clear modal is visible
  await page.waitForSelector('#clearModal:not(.hidden)', { timeout: 6000 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-04-stage-clear.png`) });

  // Tap Next Stage -> Stage 2 loads cleanly with Splitter Prism ammo!
  await page.click('#nextStageBtn');
  await page.waitForTimeout(250);
  const stage2Check = await page.evaluate(() => ({
    stageIndex: window.__brickNova.engine.stageIndex,
    ammo: window.__brickNova.engine.activeAmmo,
    state: window.__brickNova.engine.state,
  }));
  assert.equal(stage2Check.stageIndex, 1, `${name}: Next Stage must load Stage 2`);
  assert.equal(stage2Check.ammo, 'splitter', `${name}: Stage 2 should load Splitter Prism ammo`);
  const noStage2Tip = await page.evaluate(() => document.getElementById('coachBanner').classList.contains('hidden'));
  assert.equal(noStage2Tip, true, `${name}: once-ever tip must NOT reappear on Stage 2`);

  // Fire Stage 2 Prism shot and tap anywhere on canvas mid-flight to trigger Prism Split x3!
  await page.mouse.move(cannonScreen.x + 25, cannonScreen.y - 25);
  await page.mouse.down();
  await page.mouse.move(aimScreen.x - 10, aimScreen.y - 35, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(95);
  // Tap middle of canvas to trigger Prism Split x3
  await page.mouse.click(width * 0.5, height * 0.45);
  await page.waitForTimeout(80);
  const splitCheck = await page.evaluate(() => ({
    projs: window.__brickNova.engine.projectiles.length,
    ffBtnVisible: !document.getElementById('fastForwardBtn').classList.contains('hidden'),
  }));
  assert.ok(splitCheck.projs >= 2, `${name}: tapping canvas mid-flight must trigger Prism Split x3`);
  assert.equal(splitCheck.ffBtnVisible, true, `${name}: compact top-HUD 2x button must be visible`);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-03-action-smash.png`) });
  // Reload Stage 2 cleanly before Menu->Resume check
  await page.evaluate(() => window.__brickNova.startStage(1, 'campaign', false));
  await page.waitForTimeout(150);

  // 4. MENU PAUSE & RESUME REGRESSION CHECK
  const beforeMenu = await page.evaluate(() => ({
    stageIndex: window.__brickNova.engine.stageIndex,
    shotsLeft: window.__brickNova.engine.shotsLeft,
    score: window.__brickNova.engine.score,
    blocks: window.__brickNova.engine.blocks.filter((b) => !b.gameBlock.destroyed).length,
  }));
  await page.click('#menuBtn');
  await page.waitForSelector('#pauseModal:not(.hidden)');
  const pausedState = await page.evaluate(() => window.__brickNova.engine.state);
  assert.equal(pausedState, 'paused', `${name}: Menu must pause engine`);

  await page.click('#resumeBtn');
  await page.waitForTimeout(180);
  const afterResume = await page.evaluate(() => ({
    state: window.__brickNova.engine.state,
    stageIndex: window.__brickNova.engine.stageIndex,
    shotsLeft: window.__brickNova.engine.shotsLeft,
    score: window.__brickNova.engine.score,
    blocks: window.__brickNova.engine.blocks.filter((b) => !b.gameBlock.destroyed).length,
  }));
  assert.equal(afterResume.state, 'aiming', `${name}: Resume must return to aiming`);
  assert.deepEqual(
    { stageIndex: afterResume.stageIndex, shotsLeft: afterResume.shotsLeft, score: afterResume.score, blocks: afterResume.blocks },
    beforeMenu,
    `${name}: Menu->Resume must preserve exact stage/shots/score/bricks`
  );

  // 5. MENU -> TITLE -> PLAY REGRESSION CHECK (Wing Pop Build 3 freeze guard)
  await page.click('#menuBtn');
  await page.waitForSelector('#pauseModal:not(.hidden)');
  await page.click('#pauseTitleBtn');
  await page.waitForSelector('#titleScreen:not(.hidden)');
  await page.click('#playBtn');
  await page.waitForTimeout(200);
  // Fire a real shot after returning from Title and verify projectile launches!
  await page.mouse.move(cannonScreen.x + 25, cannonScreen.y - 25);
  await page.mouse.down();
  await page.mouse.move(aimScreen.x, aimScreen.y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(150);
  const postMenuShot = await page.evaluate(() => ({
    state: window.__brickNova.engine.state,
    projCount: window.__brickNova.engine.projectiles.length,
  }));
  assert.equal(postMenuShot.state, 'firing', `${name}: Post-Menu Play must fire cleanly (not frozen)`);
  assert.ok(postMenuShot.projCount >= 1, `${name}: Post-Menu projectile must be active`);

  // Pause or reset to Stage 3 cleanly before testing Help/Shop/Armory overlays so a juicy 1-shot clear doesn't pop clearModal mid-test
  await page.evaluate(() => window.__brickNova.startStage(2, 'campaign', false));
  await page.waitForTimeout(150);

  // 5b. KB §15 Booster Shortfall "Declined This Run" Check (Mega-Nova has 0 stock & <90c coins)
  await page.click('#pwMega');
  await page.waitForSelector('#boosterAdModal:not(.hidden)');
  await page.click('#boosterAdCloseBtn');
  await page.waitForTimeout(120);
  const closedAfterDecline = await page.evaluate(() => document.getElementById('boosterAdModal').classList.contains('hidden'));
  assert.equal(closedAfterDecline, true, `${name}: closing shortfall sheet must hide it`);
  // Second tap on empty booster in SAME run must NOT reopen modal — only wiggle!
  await page.click('#pwMega');
  await page.waitForTimeout(120);
  const stayedClosedAndWiggled = await page.evaluate(() => ({
    modalHidden: document.getElementById('boosterAdModal').classList.contains('hidden'),
    hasWiggle: document.getElementById('pwMega').classList.contains('wiggle'),
  }));
  assert.equal(stayedClosedAndWiggled.modalHidden, true, `${name}: KB §15 second tap on empty booster must NOT reopen modal in same run`);
  assert.equal(stayedClosedAndWiggled.hasWiggle, true, `${name}: KB §15 second tap should trigger button wiggle`);

  // 6. Help (?) modal check
  await page.click('#helpBtn');
  await page.waitForSelector('#helpModal:not(.hidden)');
  await page.click('#helpGotItBtn');
  await page.waitForTimeout(150);

  // 7. Shop modal + Restore Purchases screenshot
  await page.click('#hudCoinsBtn');
  await page.waitForSelector('#shopModal:not(.hidden)');
  const shopAdText = await page.textContent('#shopFreeCoinsBtn');
  assert.ok(shopAdText && shopAdText.includes('+35'), `${name}: Shop ad button must show +35 COINS, got: ${shopAdText}`);
  const econSnap = await page.evaluate(() => ({
    starterCoins: window.__brickNova.ECONOMY.startingCoins,
    boosterCosts: window.__brickNova.ECONOMY.boosterCosts,
    reviveCost: window.__brickNova.ECONOMY.reviveCost,
    shopAdCoins: window.__brickNova.ECONOMY.shopAdCoins,
    adState: window.__brickNova.ads.getState(),
  }));
  assert.equal(econSnap.starterCoins, 15, `${name}: startingCoins must be 15`);
  assert.deepEqual(econSnap.boosterCosts, { splitter: 80, mega: 90, quake: 100 }, `${name}: boosterCosts must be 80/90/100`);
  assert.equal(econSnap.reviveCost, 130, `${name}: reviveCost must be 130`);
  assert.equal(econSnap.shopAdCoins, 35, `${name}: shopAdCoins must be 35`);
  assert.equal(econSnap.adState.interstitialsThisSession, 0, `${name}: §16 0 interstitials allowed during first-session grace`);
  await page.click('#restoreBtn');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-05-shop.png`) });
  await page.click('#shopCloseBtn');
  await page.waitForTimeout(150);

  // 8. Armory modal screenshot
  await page.click('#menuBtn');
  await page.waitForSelector('#pauseModal:not(.hidden)');
  await page.click('#pauseArmoryBtn');
  await page.waitForSelector('#armoryModal:not(.hidden)');
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-06-armory.png`) });
  await page.click('#armoryCloseBtn'); // returns to pauseModal
  await page.waitForSelector('#pauseModal:not(.hidden)');
  await page.click('#resumeBtn');

  // 9. Game Over / Near-Miss Continue + Shop-Close regression check
  await page.evaluate(() => {
    const eng = window.__brickNova.engine;
    eng.loadStage(4, 'campaign'); // Stage 5
    eng.shotsLeft = 0;
    eng.pendingEndState = 'gameover';
    eng.endSequenceTimer = 0.05;
  });
  await page.waitForSelector('#gameOverModal:not(.hidden)', { timeout: 3000 });
  // KB §13: 700ms Game Over input lockout check — click right after open (~60ms) must be ignored!
  await page.waitForTimeout(60);
  await page.evaluate(() => document.getElementById('goShopBtn').click());
  await page.waitForTimeout(80);
  const stillLocked = await page.evaluate(() => document.getElementById('shopModal').classList.contains('hidden'));
  assert.equal(stillLocked, true, `${name}: KB §13 Game Over buttons must ignore clicks during 700ms lockout`);
  await page.waitForTimeout(650);
  const goReviveText = await page.textContent('#reviveCoinsBtn');
  assert.ok(goReviveText && goReviveText.includes('130 COINS'), `${name}: Game Over revive button must show 130 COINS, got: ${goReviveText}`);
  const goInterstitials = await page.evaluate(() => window.__brickNova.ads.getState().interstitialsThisSession);
  assert.equal(goInterstitials, 0, `${name}: §16 0 interstitials may fire before Revive on Game Over`);
  await page.screenshot({ path: path.join(SHOT_DIR, `${prefix}-07-gameover.png`) });

  // Game Over -> Shop -> Close Shop must restore Game Over modal (never freeze!)
  await page.click('#goShopBtn');
  await page.waitForSelector('#shopModal:not(.hidden)');
  await page.click('#shopCloseBtn');
  await page.waitForSelector('#gameOverModal:not(.hidden)', { timeout: 2000 });

  // Persistence check across reload
  await page.reload({ waitUntil: 'networkidle' });
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('brick_nova_save_v2') || '{}'));
  assert.ok(persisted.highestStage >= 1, `${name}: Stage 2 unlock must persist across reload`);
  assert.equal(persisted.tutorialSeen, true, `${name}: tutorialSeen must persist across reload`);

  assert.equal(errors.length, 0, `${name}: Expected 0 console/page errors, got: ${errors.join('; ')}`);
  console.log(`  PASS: ${name} — 0 console/page errors, onboarding, drag-to-aim, Stage 1 clear, Menu->Resume, Menu->Title->Play, Shop/Restore, Armory, Game Over & persistence verified!`);
  await context.close();
}

const { server, url } = await startServer();
const browser = await chromium.launch({ headless: true, executablePath: '/home/box/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome' });
try {
  await generateAppIcon(browser);
  await runDeviceQA(browser, url, { name: '6.9" iPhone', prefix: 'iphone', width: 440, height: 956, dpr: 3 });
  await runDeviceQA(browser, url, { name: '13" iPad', prefix: 'ipad', width: 1032, height: 1376, dpr: 2 });
  console.log('\nALL PLAYWRIGHT QA GATES PASSED AT 6.9" iPHONE (1320x2868) & 13" iPAD (2064x2752)!');
} finally {
  await browser.close();
  server.close();
}
