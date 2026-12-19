// ---------------------------------------------------------------------------
// Brick Nova: Cannon Smash — Main Game Controller, UI & State Machine
// Single authoritative returnToTitle() & guarded modal closing (no state traps).
// ---------------------------------------------------------------------------

import { ARENA, CAMPAIGN_LEVELS, CANNONS } from './levels.js';
import { BrickNovaEngine, FIXED_DT } from './engine.js';
import { BrickNovaRenderer } from './renderer.js';
import { sound } from './audio.js';
import { ads } from './ads.js';
import { iap, IAP_PRODUCTS } from './iap.js';

const STORAGE_KEY = 'brick_nova_save_v1';

const DEFAULT_SAVE = {
  coins: 150,
  highestStage: 0, // 0-based unlocked index
  starsByStage: {},
  endlessBest: 0,
  equippedCannon: 'nova_mk1',
  ownedCannons: ['nova_mk1'],
  powerups: { splitter: 2, mega: 1, quake: 1 },
  adsRemoved: false,
  starterPackOwned: false,
  tutorialSeen: false,
  muted: false,
};

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      powerups: { ...DEFAULT_SAVE.powerups, ...(parsed.powerups || {}) },
      starsByStage: { ...(parsed.starsByStage || {}) },
      ownedCannons: Array.isArray(parsed.ownedCannons) ? parsed.ownedCannons : ['nova_mk1'],
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

const save = loadSave();
function persistSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {}
}

// DOM Elements
const $ = (id) => document.getElementById(id);
const canvas = $('gameCanvas');
const hud = $('hud');
const powerTray = $('powerTray');
const titleScreen = $('titleScreen');
const coachBanner = $('coachBanner');
const coachText = $('coachText');
const flightActions = $('flightActions');
const splitNowBtn = $('splitNowBtn');
const fastForwardBtn = $('fastForwardBtn');

const pauseModal = $('pauseModal');
const clearModal = $('clearModal');
const gameOverModal = $('gameOverModal');
const helpModal = $('helpModal');
const armoryModal = $('armoryModal');
const shopModal = $('shopModal');
const ALL_MODALS = [pauseModal, clearModal, gameOverModal, helpModal, armoryModal, shopModal];

// Renderer & Engine
const renderer = new BrickNovaRenderer(canvas);
const engine = new BrickNovaEngine(window.Matter, {
  onSound: (name, combo) => sound.play(name, combo),
  onHaptic: (style) => sound.haptic(style),
  onStateChange: (state) => onEngineStateChange(state),
  onScoreChange: () => syncHud(),
  onStageClear: (info) => showStageClear(info),
  onGameOver: (info) => showGameOver(info),
});

let selectedMode = 'campaign';
let activePointerId = null;
let returnModalAfterOverlay = null; // Restores pause/clear/gameover when closing Shop/Armory/Help
let lastClearCoinsEarned = 0;
let doubledClearCoins = false;

// Apply saved settings & cannon power
sound.setMuted(save.muted);
ads.init(save.adsRemoved);
ads.onBusyChange((b) => sound.setAdPaused(b));
iap.init();
iap.onEntitlement((productId) => applyIapEntitlement(productId));

function applyEquippedCannonPower() {
  const c = CANNONS.find((x) => x.id === save.equippedCannon) || CANNONS[0];
  engine.setCannonPower(c.bonusPower);
}
applyEquippedCannonPower();

function applyIapEntitlement(productId) {
  const prod = IAP_PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const g = prod.grant || {};
  if (g.adsRemoved) {
    save.adsRemoved = true;
    ads.setAdsRemoved(true);
  }
  if (g.starterPack) save.starterPackOwned = true;
  if (g.coins) save.coins += g.coins;
  if (g.splitter) save.powerups.splitter += g.splitter;
  if (g.mega) save.powerups.mega += g.mega;
  if (g.quake) save.powerups.quake += g.quake;
  persistSave();
  syncAllUI();
}

function hideAllModals() {
  ALL_MODALS.forEach((m) => m.classList.add('hidden'));
}

function openOverlayModal(modalEl, returnTo = null) {
  engine.cancelAim();
  activePointerId = null;
  returnModalAfterOverlay = returnTo;
  hideAllModals();
  modalEl.classList.remove('hidden');
}

// Guarded modal close: NEVER leave a terminal state ('gameover'/'stageclear'/'paused') with no visible UI!
function closeOverlayModal() {
  hideAllModals();
  if (returnModalAfterOverlay) {
    const target = returnModalAfterOverlay;
    returnModalAfterOverlay = null;
    target.classList.remove('hidden');
    return;
  }
  if (engine.state === 'gameover') {
    gameOverModal.classList.remove('hidden');
  } else if (engine.state === 'stageclear') {
    clearModal.classList.remove('hidden');
  } else if (engine.state === 'paused') {
    engine.resume();
  }
}

// Single authoritative reset path to Title
function returnToTitle() {
  engine.cancelAim();
  activePointerId = null;
  returnModalAfterOverlay = null;
  hideAllModals();
  hud.classList.add('hidden');
  powerTray.classList.add('hidden');
  coachBanner.classList.add('hidden');
  flightActions.classList.add('hidden');
  engine.returnToTitle();
  engine.loadStage(
    selectedMode === 'campaign' ? Math.min(save.highestStage, CAMPAIGN_LEVELS.length - 1) : 0,
    selectedMode,
    { stayOnTitle: true }
  );
  titleScreen.classList.remove('hidden');
  syncTitleUI();
}

function startStage(stageIndex, mode = selectedMode, resetScore = false) {
  selectedMode = mode;
  engine.cancelAim();
  activePointerId = null;
  returnModalAfterOverlay = null;
  hideAllModals();
  titleScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  powerTray.classList.remove('hidden');
  applyEquippedCannonPower();
  engine.loadStage(stageIndex, mode, { resetScore });
  syncAllUI();
  updateCoachBanner();
}

function onEngineStateChange(state) {
  syncHud();
  syncPowerTray();
  updateFlightActions();
  updateCoachBanner();
}

function updateFlightActions() {
  if (engine.state === 'firing') {
    flightActions.classList.remove('hidden');
    const canSplit = engine.projectiles.some(
      (p) => p.projData && p.projData.ammo === 'splitter' && !p.projData.hasSplit
    );
    splitNowBtn.classList.toggle('hidden', !canSplit);
    fastForwardBtn.classList.toggle('active', engine.fastForward);
  } else {
    flightActions.classList.add('hidden');
  }
}

function updateCoachBanner() {
  if (engine.state !== 'aiming') {
    coachBanner.classList.add('hidden');
    return;
  }
  const tip = engine.levelData?.tip;
  if (engine.mode === 'campaign' && engine.stageIndex === 0 && !save.tutorialSeen) {
    coachText.textContent = 'Drag anywhere to aim, release to smash the TNT Core!';
    coachBanner.classList.remove('hidden');
  } else if (tip && engine.shotsLeft === engine.shotsTotal && engine.stageIndex <= 2) {
    coachText.textContent = tip;
    coachBanner.classList.remove('hidden');
  } else {
    coachBanner.classList.add('hidden');
  }
}

function syncHud() {
  const stageNum = engine.stageIndex + 1;
  $('stageLabel').textContent = engine.mode === 'endless' ? `WAVE ${stageNum}` : `STAGE ${stageNum}`;
  $('stageSub').textContent = engine.levelData?.name || '';
  $('demoPct').textContent = `${engine.demolitionPct}%`;
  $('demoFill').style.width = `${engine.demolitionPct}%`;
  $('hudCoins').textContent = String(save.coins);
  $('hudScore').textContent = String(engine.score);

  const dotsEl = $('shotsDots');
  let html = '';
  for (let i = 0; i < engine.shotsTotal; i++) {
    html += `<span class="shot-dot${i >= engine.shotsLeft ? ' used' : ''}"></span>`;
  }
  dotsEl.innerHTML = html;
}

function syncPowerTray() {
  $('pwSplitterCount').textContent = save.powerups.splitter > 0 ? String(save.powerups.splitter) : '40c';
  $('pwMegaCount').textContent = save.powerups.mega > 0 ? String(save.powerups.mega) : '60c';
  $('pwQuakeCount').textContent = save.powerups.quake > 0 ? String(save.powerups.quake) : '50c';

  $('pwSplitter').classList.toggle('selected', engine.activeAmmo === 'splitter');
  $('pwMega').classList.toggle('selected', engine.activeAmmo === 'mega');
}

function syncTitleUI() {
  $('titleCoins').textContent = String(save.coins);
  const totalStars = Object.values(save.starsByStage).reduce((a, b) => a + b, 0);
  $('statBestStage').textContent = `${Math.min(save.highestStage + 1, CAMPAIGN_LEVELS.length)} / ${CAMPAIGN_LEVELS.length}`;
  $('statStars').textContent = String(totalStars);
  $('statEndless').textContent = String(save.endlessBest);

  $('modeCampaignBtn').classList.toggle('active', selectedMode === 'campaign');
  $('modeEndlessBtn').classList.toggle('active', selectedMode === 'endless');
  $('playBtn').textContent =
    selectedMode === 'endless'
      ? 'PLAY ENDLESS'
      : `PLAY STAGE ${Math.min(save.highestStage + 1, CAMPAIGN_LEVELS.length)}`;
}

function syncAllUI() {
  syncHud();
  syncPowerTray();
  syncTitleUI();
}

function showStageClear(info) {
  sound.play('win');
  sound.haptic('success');

  const stageNum = info.stageIndex + 1;
  const coinsEarned = 35 + info.stars * 15;
  lastClearCoinsEarned = coinsEarned;
  doubledClearCoins = false;
  save.coins += coinsEarned;

  if (info.mode === 'campaign') {
    const prev = save.starsByStage[stageNum] || 0;
    if (info.stars > prev) save.starsByStage[stageNum] = info.stars;
    if (info.stageIndex + 1 > save.highestStage && info.stageIndex + 1 < CAMPAIGN_LEVELS.length) {
      save.highestStage = info.stageIndex + 1;
    }
  } else {
    if (info.score > save.endlessBest) save.endlessBest = info.score;
  }
  persistSave();
  syncAllUI();

  $('clearTitle').textContent = info.mode === 'endless' ? `WAVE ${stageNum} CLEAR` : `STAGE ${stageNum} CLEAR`;
  $('clearScore').textContent = String(info.stageScore);
  $('clearShots').textContent = String(info.shotsLeft);
  $('clearCoins').textContent = `+${coinsEarned}`;
  $('doubleCoinsBtn').classList.remove('hidden');
  $('nextStageBtn').textContent = info.mode === 'endless' ? `NEXT WAVE (${stageNum + 1})` : 'NEXT STAGE';

  const starsHtml = [1, 2, 3]
    .map((n) => {
      const lit = n <= info.stars;
      return `<svg viewBox="0 0 32 32"><polygon points="16,3 20,12 29,13 22,19 24,28 16,23 8,28 10,19 3,13 12,12" fill="${lit ? 'url(#bn-gold)' : 'rgba(255,255,255,0.16)'}" stroke="${lit ? '#FFF7CC' : 'rgba(255,255,255,0.25)'}" stroke-width="1.6"/></svg>`;
    })
    .join('');
  $('clearStars').innerHTML = starsHtml;

  hideAllModals();
  clearModal.classList.remove('hidden');
  ads.onRoundComplete();
}

function showGameOver(info) {
  if (info.mode === 'endless' && info.score > save.endlessBest) {
    save.endlessBest = info.score;
    persistSave();
  }
  const rem = info.remainingTargets;
  $('goTitle').textContent = rem <= 2 ? 'SO CLOSE!' : 'TOWER STANDS';
  $('goSummary').textContent = `${info.demolitionPct}% Smashed · ${rem} Target${rem === 1 ? '' : 's'} Left`;
  $('reviveCoinsBtn').textContent =
    save.coins >= 80 ? '+2 EXTRA SHOTS (80 COINS)' : '+2 EXTRA SHOTS (NEED 80 COINS)';
  hideAllModals();
  gameOverModal.classList.remove('hidden');
  ads.onRoundComplete();
}

function renderArmory() {
  const list = $('armoryList');
  list.innerHTML = CANNONS.map((c) => {
    const owned = save.ownedCannons.includes(c.id);
    const equipped = save.equippedCannon === c.id;
    const btnText = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `${c.cost} COINS`;
    return `
      <div class="item-card">
        <span class="item-ribbon">${c.rarity.toUpperCase()}</span>
        <div class="item-info">
          <h3>${c.name}</h3>
          <p>${c.desc}</p>
        </div>
        <button class="item-buy-btn ${equipped ? 'equipped' : ''}" data-cannon="${c.id}">${btnText}</button>
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-cannon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cannon;
      const c = CANNONS.find((x) => x.id === id);
      if (!c) return;
      sound.play('click');
      if (save.ownedCannons.includes(id)) {
        save.equippedCannon = id;
        persistSave();
        applyEquippedCannonPower();
        renderArmory();
      } else if (save.coins >= c.cost) {
        save.coins -= c.cost;
        save.ownedCannons.push(id);
        save.equippedCannon = id;
        persistSave();
        applyEquippedCannonPower();
        syncAllUI();
        renderArmory();
      } else {
        openOverlayModal(shopModal, armoryModal);
        renderShop();
      }
    });
  });
}

function renderShop() {
  const list = $('shopList');
  list.innerHTML = IAP_PRODUCTS.map((p) => {
    const ownedNonCons =
      (p.grant.adsRemoved && save.adsRemoved) || (p.grant.starterPack && save.starterPackOwned);
    const price = ownedNonCons ? 'OWNED' : iap.getDisplayPrice(p.id);
    return `
      <div class="item-card">
        ${p.badge ? `<span class="item-ribbon">${p.badge}</span>` : ''}
        <div class="item-info">
          <h3>${p.name}</h3>
          <p>${p.description}</p>
        </div>
        <button class="item-buy-btn ${ownedNonCons ? 'equipped' : ''}" data-iap="${p.id}" ${ownedNonCons ? 'disabled' : ''}>${price}</button>
      </div>
    `;
  }).join('');

  list.querySelectorAll('[data-iap]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.iap;
      sound.play('click');
      const res = await iap.purchase(pid);
      showShopToast(res.ok ? `Unlocked ${res.product?.name || 'Pack'}!` : res.cancelled ? 'Purchase cancelled.' : 'Store unavailable.');
      renderShop();
    });
  });
}

function showShopToast(msg) {
  const el = $('shopToast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

// ---------- POINTER INPUT (1:1 Drag-to-Aim + Mid-Air Split Tap) ----------
canvas.addEventListener('pointerdown', (e) => {
  if (engine.state === 'firing') {
    if (engine.triggerMidAirAction()) {
      updateFlightActions();
    }
    return;
  }
  if (engine.state !== 'aiming') return;
  activePointerId = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
  const pt = renderer.screenToArena(e.clientX, e.clientY);
  engine.updateAimFromPoint(pt.x, pt.y);
});

canvas.addEventListener('pointermove', (e) => {
  if (activePointerId !== e.pointerId || engine.state !== 'aiming') return;
  const pt = renderer.screenToArena(e.clientX, e.clientY);
  engine.updateAimFromPoint(pt.x, pt.y);
});

function releasePointer(e) {
  if (activePointerId !== e.pointerId) return;
  activePointerId = null;
  if (engine.state === 'aiming' && engine.isAiming) {
    const fired = engine.fireCurrentAim();
    if (fired && !save.tutorialSeen) {
      save.tutorialSeen = true;
      persistSave();
      updateCoachBanner();
    }
  }
}
canvas.addEventListener('pointerup', releasePointer);
canvas.addEventListener('pointercancel', () => {
  activePointerId = null;
  engine.cancelAim();
});

window.addEventListener('blur', () => {
  activePointerId = null;
  engine.cancelAim();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    activePointerId = null;
    engine.cancelAim();
  }
});

// ---------- BUTTON WIRING ----------
$('modeCampaignBtn').addEventListener('click', () => {
  sound.play('click');
  selectedMode = 'campaign';
  engine.loadStage(Math.min(save.highestStage, CAMPAIGN_LEVELS.length - 1), 'campaign', { stayOnTitle: true });
  syncTitleUI();
});
$('modeEndlessBtn').addEventListener('click', () => {
  sound.play('click');
  selectedMode = 'endless';
  engine.loadStage(0, 'endless', { stayOnTitle: true });
  syncTitleUI();
});

$('playBtn').addEventListener('click', () => {
  sound.play('click');
  const idx = selectedMode === 'campaign' ? Math.min(save.highestStage, CAMPAIGN_LEVELS.length - 1) : 0;
  startStage(idx, selectedMode, true);
});

$('armoryBtn').addEventListener('click', () => {
  sound.play('click');
  renderArmory();
  openOverlayModal(armoryModal, null);
});
$('shopBtn').addEventListener('click', () => {
  sound.play('click');
  renderShop();
  openOverlayModal(shopModal, null);
});
$('titleCoinsBtn').addEventListener('click', () => {
  sound.play('click');
  renderShop();
  openOverlayModal(shopModal, null);
});
$('titleHelpBtn').addEventListener('click', () => {
  sound.play('click');
  openOverlayModal(helpModal, null);
});

// HUD buttons
$('menuBtn').addEventListener('click', () => {
  sound.play('click');
  engine.pause();
  $('pauseMeta').textContent = `${engine.mode === 'endless' ? 'Wave' : 'Stage'} ${engine.stageIndex + 1} · ${engine.levelData?.name || ''}`;
  openOverlayModal(pauseModal, null);
});
$('hudCoinsBtn').addEventListener('click', () => {
  sound.play('click');
  if (engine.state === 'aiming' || engine.state === 'firing') engine.pause();
  renderShop();
  openOverlayModal(shopModal, null);
});
$('helpBtn').addEventListener('click', () => {
  sound.play('click');
  if (engine.state === 'aiming' || engine.state === 'firing') engine.pause();
  openOverlayModal(helpModal, null);
});
$('muteBtn').addEventListener('click', () => {
  save.muted = !save.muted;
  sound.setMuted(save.muted);
  persistSave();
  $('muteBtn').style.opacity = save.muted ? '0.55' : '1';
});

// Flight actions
splitNowBtn.addEventListener('click', () => {
  engine.triggerMidAirAction();
  updateFlightActions();
});
fastForwardBtn.addEventListener('click', () => {
  engine.fastForward = !engine.fastForward;
  fastForwardBtn.classList.toggle('active', engine.fastForward);
});

// Power-up tray
function usePowerUp(type, coinCost) {
  sound.play('click');
  if (type === 'quake') {
    if (save.powerups.quake > 0) {
      save.powerups.quake--;
    } else if (save.coins >= coinCost) {
      save.coins -= coinCost;
    } else {
      engine.pause();
      renderShop();
      openOverlayModal(shopModal, null);
      return;
    }
    persistSave();
    engine.triggerQuake();
    syncAllUI();
    return;
  }

  if (engine.state !== 'aiming') return;
  if (engine.activeAmmo === type) return; // already loaded

  if (save.powerups[type] > 0) {
    save.powerups[type]--;
  } else if (save.coins >= coinCost) {
    save.coins -= coinCost;
  } else {
    engine.pause();
    renderShop();
    openOverlayModal(shopModal, null);
    return;
  }
  persistSave();
  engine.selectAmmo(type);
  syncAllUI();
}

$('pwSplitter').addEventListener('click', () => usePowerUp('splitter', 40));
$('pwMega').addEventListener('click', () => usePowerUp('mega', 60));
$('pwQuake').addEventListener('click', () => usePowerUp('quake', 50));
$('restartQuickBtn').addEventListener('click', () => {
  sound.play('click');
  startStage(engine.stageIndex, engine.mode, false);
});

// Pause modal buttons
$('resumeBtn').addEventListener('click', () => {
  sound.play('click');
  hideAllModals();
  engine.resume();
});
$('pauseCloseBtn').addEventListener('click', () => {
  sound.play('click');
  hideAllModals();
  engine.resume();
});
$('pauseRestartBtn').addEventListener('click', () => {
  sound.play('click');
  startStage(engine.stageIndex, engine.mode, false);
});
$('pauseArmoryBtn').addEventListener('click', () => {
  sound.play('click');
  renderArmory();
  openOverlayModal(armoryModal, pauseModal);
});
$('pauseShopBtn').addEventListener('click', () => {
  sound.play('click');
  renderShop();
  openOverlayModal(shopModal, pauseModal);
});
$('pauseTitleBtn').addEventListener('click', () => {
  sound.play('click');
  returnToTitle();
});

// Stage Clear buttons
$('nextStageBtn').addEventListener('click', () => {
  sound.play('click');
  startStage(engine.stageIndex + 1, engine.mode, false);
});
$('doubleCoinsBtn').addEventListener('click', async () => {
  if (doubledClearCoins) return;
  sound.play('click');
  const ok = await ads.showRewarded('double_coins');
  if (ok) {
    doubledClearCoins = true;
    save.coins += lastClearCoinsEarned;
    persistSave();
    $('clearCoins').textContent = `+${lastClearCoinsEarned * 2}`;
    $('doubleCoinsBtn').classList.add('hidden');
    syncAllUI();
  }
});
$('clearReplayBtn').addEventListener('click', () => {
  sound.play('click');
  startStage(engine.stageIndex, engine.mode, false);
});
$('clearMenuBtn').addEventListener('click', () => {
  sound.play('click');
  returnToTitle();
});

// Game Over / Near-Miss Continue buttons
$('reviveAdBtn').addEventListener('click', async () => {
  sound.play('click');
  const ok = await ads.showRewarded('revive');
  if (ok) {
    hideAllModals();
    engine.addExtraShots(2);
    syncAllUI();
  }
});
$('reviveCoinsBtn').addEventListener('click', () => {
  sound.play('click');
  if (save.coins >= 80) {
    save.coins -= 80;
    persistSave();
    hideAllModals();
    engine.addExtraShots(2);
    syncAllUI();
  } else {
    renderShop();
    openOverlayModal(shopModal, gameOverModal);
  }
});
$('goRetryBtn').addEventListener('click', () => {
  sound.play('click');
  startStage(engine.stageIndex, engine.mode, false);
});
$('goShopBtn').addEventListener('click', () => {
  sound.play('click');
  renderShop();
  openOverlayModal(shopModal, gameOverModal);
});
$('goMenuBtn').addEventListener('click', () => {
  sound.play('click');
  returnToTitle();
});

// Help, Armory, Shop close buttons
$('helpCloseBtn').addEventListener('click', () => { sound.play('click'); closeOverlayModal(); });
$('helpGotItBtn').addEventListener('click', () => { sound.play('click'); closeOverlayModal(); });
$('armoryCloseBtn').addEventListener('click', () => { sound.play('click'); closeOverlayModal(); });
$('shopCloseBtn').addEventListener('click', () => { sound.play('click'); closeOverlayModal(); });

$('restoreBtn').addEventListener('click', async () => {
  sound.play('click');
  const res = await iap.restorePurchases();
  showShopToast(
    res.ok
      ? res.restored?.length
        ? `Restored ${res.restored.length} purchase(s)!`
        : 'Purchases restored (no prior items found).'
      : 'Restore failed. Try again.'
  );
  renderShop();
});

// Expose clean QA hook on window for Playwright automated verification
window.__brickNova = {
  engine,
  renderer,
  save,
  startStage,
  returnToTitle,
  getArenaPointScreen: (ax, ay) => renderer.arenaToScreen(ax, ay),
};

// ---------- RESIZE & 60FPS MAIN LOOP ----------
function handleResize() {
  renderer.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
}
window.addEventListener('resize', handleResize);
handleResize();

// Initial boot: show Title with live Stage 1 tower visible behind it
engine.loadStage(Math.min(save.highestStage, CAMPAIGN_LEVELS.length - 1), 'campaign', { stayOnTitle: true });
syncTitleUI();

let lastTs = performance.now();
let acc = 0;
function loop(ts) {
  const delta = Math.min(50, Math.max(0, ts - lastTs));
  lastTs = ts;
  acc += delta;
  while (acc >= FIXED_DT) {
    engine.step(FIXED_DT);
    acc -= FIXED_DT;
  }
  const showGuide =
    engine.state === 'aiming' &&
    engine.mode === 'campaign' &&
    engine.stageIndex === 0 &&
    !save.tutorialSeen;
  renderer.render(engine, save.equippedCannon, showGuide);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
