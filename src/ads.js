// ---------------------------------------------------------------------------
// Brick Nova: Cannon Smash — Ads Module (Capacitor 9 Google AdMob ^9.1.0)
//  * Publisher account: pub-8642308061772821.
//  * Defaults to Google's official iOS test unit IDs until Brick Nova's own
//    AdMob App ID & Ad Units are provisioned in AdMob Console (NEVER reuse a
//    sibling app's unit IDs). Swap LIVE_AD_UNITS + USE_LIVE_ADS = true once created.
//  * NEVER show HTML placeholder ads on native iOS; if not ready, skip cleanly.
// ---------------------------------------------------------------------------

export const TEST_AD_UNITS = {
  interstitial: 'ca-app-pub-3940256099942544/4411468910',
  rewarded: 'ca-app-pub-3940256099942544/1712485313',
  isTesting: true,
};

// Fill with Brick Nova's dedicated AdMob iOS unit IDs under pub-8642308061772821 before App Store release.
export const LIVE_AD_UNITS = {
  interstitial: 'ca-app-pub-8642308061772821/BRICKNOVA_INTERSTITIAL_PENDING',
  rewarded: 'ca-app-pub-8642308061772821/BRICKNOVA_REWARDED_PENDING',
  isTesting: false,
};

export const USE_LIVE_ADS = false;

export const ADMOB_IOS = {
  ...(USE_LIVE_ADS ? LIVE_AD_UNITS : TEST_AD_UNITS),
  maxAdContentRating: 'ParentalGuidance',
};

export const AD_PACING = {
  interstitialEveryNRuns: 3,
  minSecondsBetweenInterstitials: 45,
  adFreeFirstNRuns: 2,
  adFreeOnboardingSec: 75,
  nativeLoadTimeoutMs: 15000,
  nativeShowTimeoutMs: 180000,
};

export function shouldShowInterstitial({
  adsRemoved,
  completedRuns,
  runsSinceLastInterstitial,
  sessionElapsedSec,
  secSinceLastAd,
}) {
  if (adsRemoved) return false;
  if (completedRuns <= AD_PACING.adFreeFirstNRuns) return false;
  if (sessionElapsedSec < AD_PACING.adFreeOnboardingSec) return false;
  if (runsSinceLastInterstitial < AD_PACING.interstitialEveryNRuns) return false;
  if (secSinceLastAd < AD_PACING.minSecondsBetweenInterstitials) return false;
  return true;
}

let completedRuns = 0;
let runsSinceLastInterstitial = 0;
const sessionStartedAt = Date.now();
let lastAdAt = -1e9;
let busy = false;
let adsRemoved = false;
const busyListeners = [];
const setBusy = (b) => {
  busy = b;
  busyListeners.forEach((fn) => fn(b));
};

const cap = () => (typeof window !== 'undefined' ? window.Capacitor : undefined);
const isNative = () => {
  try {
    const c = cap();
    return !!(c && c.isNativePlatform && c.isNativePlatform());
  } catch {
    return false;
  }
};
const admob = () => cap()?.Plugins?.AdMob;

const withTimeout = (p, ms, label) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(label + ' timed out')), ms);
    Promise.resolve(p).then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });

const native = {
  initialized: false,
  interstitialReady: false,
  rewardedReady: false,

  async init() {
    if (this.initialized) return;
    const A = admob();
    if (!A) return;
    this.initialized = true;
    try {
      const consent = await A.requestConsentInfo().catch(() => null);
      if (consent?.isConsentFormAvailable) {
        await A.showConsentForm().catch(() => {});
      }
      await A.requestTrackingAuthorization().catch(() => {});
      await A.initialize({
        initializeForTesting: ADMOB_IOS.isTesting,
        maxAdContentRating: ADMOB_IOS.maxAdContentRating,
      });
      this.preloadInterstitial();
      this.preloadRewarded();
    } catch {}
  },

  async preloadInterstitial() {
    const A = admob();
    if (!A || adsRemoved) return;
    try {
      await withTimeout(
        A.prepareInterstitial({ adId: ADMOB_IOS.interstitial, isTesting: ADMOB_IOS.isTesting }),
        AD_PACING.nativeLoadTimeoutMs,
        'prepareInterstitial'
      );
      this.interstitialReady = true;
    } catch {
      this.interstitialReady = false;
    }
  },

  async preloadRewarded() {
    const A = admob();
    if (!A) return;
    try {
      await withTimeout(
        A.prepareRewardVideoAd({ adId: ADMOB_IOS.rewarded, isTesting: ADMOB_IOS.isTesting }),
        AD_PACING.nativeLoadTimeoutMs,
        'prepareRewardVideoAd'
      );
      this.rewardedReady = true;
    } catch {
      this.rewardedReady = false;
    }
  },
};

export const ads = {
  init(removed = false) {
    adsRemoved = !!removed;
    if (isNative()) native.init();
  },
  setAdsRemoved(removed) {
    adsRemoved = !!removed;
  },
  onBusyChange(fn) {
    busyListeners.push(fn);
  },
  isBusy() {
    return busy;
  },
  async onRoundComplete() {
    completedRuns++;
    runsSinceLastInterstitial++;
    const ok = shouldShowInterstitial({
      adsRemoved,
      completedRuns,
      runsSinceLastInterstitial,
      sessionElapsedSec: (Date.now() - sessionStartedAt) / 1000,
      secSinceLastAd: (Date.now() - lastAdAt) / 1000,
    });
    if (!ok || !isNative() || !native.interstitialReady || busy) return false;
    const A = admob();
    if (!A) return false;
    setBusy(true);
    try {
      await withTimeout(A.showInterstitial(), AD_PACING.nativeShowTimeoutMs, 'showInterstitial');
      runsSinceLastInterstitial = 0;
      lastAdAt = Date.now();
      return true;
    } catch {
      return false;
    } finally {
      native.interstitialReady = false;
      setBusy(false);
      native.preloadInterstitial();
    }
  },
  async showRewarded(placement = 'revive') {
    if (busy) return false;
    if (!isNative()) {
      // Web / Playwright QA preview grants reward immediately (never shown on native iOS)
      lastAdAt = Date.now();
      runsSinceLastInterstitial = 0;
      return true;
    }
    const A = admob();
    if (!A) return false;
    setBusy(true);
    try {
      if (!native.rewardedReady) {
        await native.preloadRewarded();
      }
      if (!native.rewardedReady) return false;
      const res = await withTimeout(A.showRewardVideoAd(), AD_PACING.nativeShowTimeoutMs, 'showRewardVideoAd');
      lastAdAt = Date.now();
      runsSinceLastInterstitial = 0;
      return !!(res && (res.amount > 0 || res.type));
    } catch {
      return false;
    } finally {
      native.rewardedReady = false;
      setBusy(false);
      native.preloadRewarded();
    }
  },
};
