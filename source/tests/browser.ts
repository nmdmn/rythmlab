import { test as base, expect } from "@playwright/test";

/** Real Chromium graph/clock with no physical audio-device dependency or audible test output. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      const NativeAudioContext = window.AudioContext;
      window.AudioContext = class extends NativeAudioContext {
        constructor(options?: AudioContextOptions) {
          super({ ...options, sinkId: { type: "none" } } as AudioContextOptions);
        }
      };
    });
    await use(page);
  },
});
export { expect };
