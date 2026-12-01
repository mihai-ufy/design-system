import { describe, it, expect } from "vitest";
import { FONTS, familyStack, fontsourcePackage, googleFamilyParam, googleFontsUrl } from "../../src/docs/pages/fonts/fonts";

const family = (name: string) => FONTS.flatMap((f) => f.families).find((f) => f.name === name)!;

describe("font showcase data", () => {
  it("builds Google Fonts params for variable, static and single-weight families", () => {
    expect(googleFamilyParam(family("Inter"))).toBe("Inter:ital,wght@0,100..900;1,100..900");
    expect(googleFamilyParam(family("Silkscreen"))).toBe("Silkscreen:wght@400;700");
    expect(googleFamilyParam(family("VT323"))).toBe("VT323");
    expect(googleFamilyParam(family("IBM Plex Mono"))).toMatch(/^IBM\+Plex\+Mono:ital,wght@0,100;.*;0,700;1,100;.*;1,700$/);
  });
  it("joins families into one Google Fonts URL", () => {
    expect(googleFontsUrl([family("VT323"), family("Press Start 2P")]))
      .toBe("https://fonts.googleapis.com/css2?family=VT323&family=Press+Start+2P&display=swap");
  });
  it("names Fontsource packages and CSS stacks", () => {
    expect(fontsourcePackage(family("Source Sans 3"))).toBe("@fontsource/source-sans-3");
    expect(familyStack(FONTS[2], family("JetBrains Mono"))).toBe('"JetBrains Mono", ui-monospace, monospace');
  });
  it("gives every category several families with sorted weights", () => {
    for (const f of FONTS) {
      expect(f.families.length).toBeGreaterThan(1);
      for (const fam of f.families) expect([...fam.weights].sort((a, b) => a - b)).toEqual(fam.weights);
    }
  });
});
