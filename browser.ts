import type { Page } from "playwright";
import { assertTargetDomain } from "./policy";

export type BrowserFillOptions = { targetUrl: string; expectedDomain: string; autoSubmit: boolean; submitSelector?: string };
/** Fills only the currently focused input. It never writes the OTP to a URL, log, or clipboard. */
export async function fillActiveOtp(page: Page, code: string, options: BrowserFillOptions): Promise<void> {
  assertTargetDomain(options.targetUrl, options.expectedDomain);
  await page.bringToFront();
  const active = page.locator(":focus");
  if ((await active.count()) !== 1) throw new Error("No unique active browser field");
  const tag = await active.evaluate((el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el.tagName : "");
  if (!tag) throw new Error("Active element is not a text input");
  await active.fill(code);
  if (options.autoSubmit) {
    if (!options.submitSelector) throw new Error("Submit requires an explicit selector and opt-in");
    await page.locator(options.submitSelector).click();
  }
}
