import { describe, expect, test } from "bun:test";
import { applySiteTheme } from "../src/lib/siteTheme";

describe("site theme", () => {
  test("the palette, switch and browser chrome agree across both portrait variants", () => {
    const attributes = new Set<string>();
    const meta = { content: "", setAttribute(_name: string, value: string) { this.content = value; } };
    const button = { hidden: true, dataset: { light: "false" } };
    const target = {
      documentElement: {
        toggleAttribute(name: string, enabled: boolean) {
          if (enabled) attributes.add(name);
          else attributes.delete(name);
        },
      },
      querySelector(selector: string) {
        return selector === "[data-theme-toggle]" ? button : meta;
      },
    } as unknown as Document;

    for (const [light, claimed, color] of [
      [false, true, "#0d0906"],
      [true, true, "#f3eade"],
      [true, false, "#eeedf0"],
      [false, false, "#0a0710"],
    ] as const) {
      applySiteTheme(target, light, claimed);
      expect(attributes.has("data-light")).toBe(light);
      expect(attributes.has("data-portrait")).toBe(claimed);
      expect(button.hidden).toBe(false);
      expect(button.dataset.light).toBe(String(light));
      expect(meta.content).toBe(color);
    }
  });
});
