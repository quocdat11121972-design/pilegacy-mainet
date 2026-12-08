"use client";

import { createPiSDK } from "@swetate/core";
import { authPlugin } from "@swetate/auth";
import { userStatePlugin } from "@swetate/user-state";
import { PI_NETWORK_CONFIG } from "@/lib/system-config";
import type { RestoreOptions, SDKLiteInstance, UserStateRecord } from "@/lib/sdklite-types";

interface PiUser {
  uid: string;
  username: string;
}

interface PiAuthApi {
  login: (scopes?: string[]) => Promise<PiUser>;
  getUser: () => PiUser | null;
  isLoggedIn: () => boolean;
}

interface PiUserStateApi {
  get: (key: string) => Promise<UserStateRecord | null>;
  set: (key: string, blob: Record<string, unknown>) => Promise<void>;
  delete: (key: string) => Promise<void>;
  keys: () => Promise<string[]>;
}

export interface PiSdk {
  auth: PiAuthApi;
  userState: PiUserStateApi;
}

const STORAGE_PREFIX = "pilegacy_state_";

export function buildPiSdk(): PiSdk {
  let basePi: PiSdk | null = null;
  try {
    const rawPi = createPiSDK({ backendUrl: PI_NETWORK_CONFIG.BACKEND_URL });
    rawPi.use(authPlugin());
    rawPi.use(userStatePlugin());
    basePi = rawPi as unknown as PiSdk;
  } catch {
    basePi = null;
  }

  let currentUser: PiUser | null = null;

  return {
    auth: {
      login: async (scopes?: string[]) => {
        const win = window as unknown as {
          Pi?: {
            authenticate: (
              s: string[],
              onIncomplete: (payment: unknown) => void
            ) => Promise<{ user: PiUser; accessToken: string }>;
          };
        };
        if (win.Pi?.authenticate) {
          const authResult = await win.Pi.authenticate(
            scopes && scopes.length > 0 ? scopes : ["username", "payments"],
            () => {}
          );
          currentUser = authResult.user;
          return authResult.user;
        }
        if (basePi) {
          const user = await basePi.auth.login(scopes);
          currentUser = user;
          return user;
        }
        throw new Error("Please open this app inside Pi Browser.");
      },
      getUser: () => currentUser,
      isLoggedIn: () => currentUser !== null,
    },
    userState: {
      get: async (key: string) => {
        try {
          if (basePi) return await basePi.userState.get(key);
        } catch {
          // Dùng bộ nhớ cục bộ nếu máy chủ cũ không phản hồi
        }
        const saved = window.localStorage.getItem(STORAGE_PREFIX + key);
        return saved ? (JSON.parse(saved) as UserStateRecord) : null;
      },
      set: async (key: string, blob: Record<string, unknown>) => {
        window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ key, blob }));
        try {
          if (basePi) await basePi.userState.set(key, blob);
        } catch {
          // Bỏ qua lỗi 404 từ máy chủ cũ
        }
      },
      delete: async (key: string) => {
        window.localStorage.removeItem(STORAGE_PREFIX + key);
        try {
          if (basePi) await basePi.userState.delete(key);
        } catch {
          // Bỏ qua lỗi 404
        }
      },
      keys: async () => {
        try {
          if (basePi) return await basePi.userState.keys();
        } catch {
          // Dùng bộ nhớ cục bộ nếu máy chủ cũ không phản hồi
        }
        const result: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX)) {
            result.push(k.slice(STORAGE_PREFIX.length));
          }
        }
        return result;
      },
    },
  };
}

export function createSdk(sdkLite: SDKLiteInstance, pi: PiSdk): SDKLiteInstance {
  const sdkLiteMethods = {
    makePurchase: (productId: string) => sdkLite.makePurchase(productId),
    isAdNetworkSupported: () => sdkLite.isAdNetworkSupported(),
    showInterstitial: () => sdkLite.showInterstitial(),
    showRewarded: (productId: string) => sdkLite.showRewarded(productId),
  };

  const sdkLiteStateMethods = {
    products: () => sdkLite.state.products(),
    purchases: () => sdkLite.state.purchases(),
    consume: (productId: string, quantity?: number) => sdkLite.state.consume(productId, quantity),
    restore: (options?: RestoreOptions) => sdkLite.state.restore(options),
  };

  return {
    ...sdkLiteMethods,
    login: async () => {
      await pi.auth.login();
      return sdkLite.login();
    },
    state: {
      ...sdkLiteStateMethods,
      get: (key: string) => pi.userState.get(key),
      set: (key: string, blob: Record<string, unknown>) => pi.userState.set(key, blob),
    },
  };
}
