import { describe, expect, it } from "vitest";
import { buildSharePayload, clipboardText } from "./share";

describe("share", () => {
  it("sin VITE_SHARE_URL no manda URL", () => {
    for (const shareUrl of [undefined, "", "   "]) {
      const payload = buildSharePayload("Hice 10 puntos", shareUrl);
      expect(payload).toEqual({ title: "gravitU", text: "Hice 10 puntos" });
      expect("url" in payload).toBe(false);
      expect(clipboardText(payload)).toBe("Hice 10 puntos");
    }
  });

  it("con VITE_SHARE_URL la usa tal cual (recortada)", () => {
    const payload = buildSharePayload("I scored 10", " https://example.org/gravitu ");
    expect(payload.url).toBe("https://example.org/gravitu");
    expect(payload.url).not.toContain("localhost");
    expect(clipboardText(payload)).toBe("I scored 10 https://example.org/gravitu");
  });
});
