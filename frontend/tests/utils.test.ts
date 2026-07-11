import { describe, it, expect } from "vitest";
import { isLinkExpired, truncate, formatDate } from "../src/lib/utils";

describe("isLinkExpired", () => {
  it("returns false when expiresAt is null", () => {
    expect(isLinkExpired(null)).toBe(false);
  });

  it("returns true for a past date", () => {
    expect(isLinkExpired("2020-01-01T00:00:00.000Z")).toBe(true);
  });

  it("returns false for a future date", () => {
    const future = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
    expect(isLinkExpired(future)).toBe(false);
  });
});

describe("truncate", () => {
  it("leaves short strings unchanged", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("truncates long strings with an ellipsis", () => {
    expect(truncate("a".repeat(60), 10)).toBe("aaaaaaaaaa…");
  });
});

describe("formatDate", () => {
  it("returns an em dash for null", () => {
    expect(formatDate(null)).toBe("—");
  });
});
