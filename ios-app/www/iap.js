// ---------------------------------------------------------------------------
// Brick Nova: Cannon Smash — StoreKit 2 IAP Wrapper
//  * Native iOS: StoreKitPlugin.swift via window.Capacitor.Plugins.StoreKit
//  * Web / Playwright QA: preview fallback with exact catalog & USD prices
//  * All IAP descriptions strictly <= 55 characters for App Store Connect.
// ---------------------------------------------------------------------------

export const IAP_PRODUCTS = [
  {
    id: 'com.riverdevelopment.bricknova.starter_pack',
    type: 'non_consumable',
    name: 'Nova Starter Pack',
    badge: 'BEST VALUE',
    description: '600 Coins, 3 Splitters, 3 Mega-Novas & 3 Quakes.',
    fallbackPrice: '$2.99',
    art: 'starter',
    grant: { coins: 600, splitter: 3, mega: 3, quake: 3, starterPack: true },
  },
  {
    id: 'com.riverdevelopment.bricknova.remove_ads',
    type: 'non_consumable',
    name: 'Remove Ads',
    badge: 'FOREVER',
    description: 'Permanently removes all interstitial ads.',
    fallbackPrice: '$3.99',
    art: 'noads',
    grant: { adsRemoved: true },
  },
  {
    id: 'com.riverdevelopment.bricknova.coins_small',
    type: 'consumable',
    name: 'Crystal Pouch',
    badge: '',
    description: '250 Nova Coins for cannons, ammo and continues.',
    fallbackPrice: '$0.99',
    art: 'pouch',
    grant: { coins: 250 },
  },
  {
    id: 'com.riverdevelopment.bricknova.coins_medium',
    type: 'consumable',
    name: 'Foundry Chest',
    badge: 'POPULAR',
    description: '900 Nova Coins + 2 bonus Mega-Nova shots.',
    fallbackPrice: '$2.99',
    art: 'chest',
    grant: { coins: 900, mega: 2 },
  },
  {
    id: 'com.riverdevelopment.bricknova.coins_large',
    type: 'consumable',
    name: 'Nova Vault',
    badge: 'VAULT',
    description: '2,500 Coins, 4 Splitters, 4 Mega-Novas & 4 Quakes.',
    fallbackPrice: '$6.99',
    art: 'vault',
    grant: { coins: 2500, splitter: 4, mega: 4, quake: 4 },
  },
];

const getNativePlugin = () => {
  try {
    const c = window.Capacitor;
    if (c && c.isNativePlatform && c.isNativePlatform() && c.Plugins && c.Plugins.StoreKit) {
      return c.Plugins.StoreKit;
    }
  } catch {}
  return null;
};

class IAPManager {
  constructor() {
    this.prices = new Map(IAP_PRODUCTS.map((p) => [p.id, p.fallbackPrice]));
    this.entitlementListeners = [];
    this.initialized = false;
  }

  onEntitlement(fn) {
    this.entitlementListeners.push(fn);
  }

  getDisplayPrice(productId) {
    return this.prices.get(productId) || '$0.99';
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    const plugin = getNativePlugin();
    if (!plugin) return;

    try {
      const res = await plugin.getProducts({ productIds: IAP_PRODUCTS.map((p) => p.id) });
      if (res && Array.isArray(res.products)) {
        for (const p of res.products) {
          if (p.id && p.displayPrice) this.prices.set(p.id, p.displayPrice);
        }
      }
    } catch {}

    try {
      const ent = await plugin.getEntitlements();
      if (ent && Array.isArray(ent.entitlements)) {
        for (const pid of ent.entitlements) {
          this.entitlementListeners.forEach((fn) => fn(pid));
        }
      }
    } catch {}
  }

  async purchase(productId) {
    const product = IAP_PRODUCTS.find((p) => p.id === productId);
    if (!product) return { ok: false, error: 'Unknown product' };

    const plugin = getNativePlugin();
    if (!plugin) {
      // Web / Playwright QA preview
      this.entitlementListeners.forEach((fn) => fn(productId));
      return { ok: true, preview: true, product };
    }

    try {
      const res = await plugin.purchase({ productId });
      if (res && res.status === 'purchased') {
        this.entitlementListeners.forEach((fn) => fn(productId));
        return { ok: true, product };
      }
      return { ok: false, cancelled: res?.status === 'cancelled' };
    } catch (e) {
      return { ok: false, error: String(e?.message || e) };
    }
  }

  async restorePurchases() {
    const plugin = getNativePlugin();
    if (!plugin) {
      return { ok: true, preview: true, restored: [] };
    }
    try {
      const res = await plugin.restorePurchases();
      const restored = Array.isArray(res?.entitlements) ? res.entitlements : [];
      for (const pid of restored) {
        this.entitlementListeners.forEach((fn) => fn(pid));
      }
      return { ok: true, restored };
    } catch (e) {
      return { ok: false, error: String(e?.message || e) };
    }
  }
}

export const iap = new IAPManager();
