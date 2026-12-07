import type { Page } from "@playwright/test";
import { Buffer } from "node:buffer";
import { expect } from "./browser";
import { fourLayerFixture } from "./four-layer-fixture";
import { storageKey } from "../src/ui/persistence";

export async function checkDefaults(page: Page): Promise<void> {
  await page.goto("/");
  const checkPair = async () => {
    await expect(page.locator(".layer-ring")).toHaveCount(2);
    await expect(page.locator(".spoke")).toHaveCount(16);
    await expect(page.locator(".grid-cell")).toHaveCount(40);
    await expect(page.getByLabel("Steps", { exact: true })).toHaveValue("20");
    for (const hits of [5, 4]) {
      await page.getByRole("button", { name: `Select Melodic ${hits}`, exact: true }).click();
      await expect(page.getByLabel("Layer type", { exact: true })).toHaveValue("melodic");
      await expect(page.getByLabel("Hits", { exact: true })).toHaveValue(String(hits));
    }
  };
  await checkPair();
  const old = fourLayerFixture();
  await page.getByLabel("Import JSON", { exact: true }).setInputFiles({
    name: "historical.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(old)),
  });
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)).toEqual(old);
  await page.reload();
  await expect(page.locator(".layer-ring")).toHaveCount(4);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), storageKey)).toEqual(old);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Reset defaults", exact: true }).click();
  await checkPair();
  await page.reload();
  await checkPair();
}
