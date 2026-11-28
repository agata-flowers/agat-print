import { describe, expect, it } from "vitest";
import { photoProfiles } from "./photo-services";

describe("Stage 17.7 photo service configuration", () => {
  it("defines seven extensible profiles with complete localization", () => {
    expect(photoProfiles).toHaveLength(7);
    expect(new Set(photoProfiles.map((profile) => profile.id)).size).toBe(7);
    for (const profile of photoProfiles) {
      expect(Object.keys(profile.title).sort()).toEqual(["en", "ru", "uz"]);
      expect(Object.keys(profile.subtitle).sort()).toEqual(["en", "ru", "uz"]);
      expect(Object.keys(profile.source).sort()).toEqual(["en", "ru", "uz"]);
      expect(profile.widthMm).toBeGreaterThan(0);
      expect(profile.heightMm).toBeGreaterThan(0);
      expect(profile.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("never marks demonstration document profiles as officially verified", () => {
    expect(photoProfiles.every((profile) => profile.verified === false)).toBe(
      true,
    );
    expect(
      photoProfiles
        .filter((profile) => ["visa", "green-card"].includes(profile.id))
        .every((profile) => profile.clothingAllowed === false),
    ).toBe(true);
  });
});
