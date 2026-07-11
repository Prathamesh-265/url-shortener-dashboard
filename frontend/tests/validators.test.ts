import { describe, it, expect } from "vitest";
import { createLinkFormSchema, loginFormSchema } from "../src/lib/validators";

describe("createLinkFormSchema", () => {
  it("accepts a valid payload without an alias", () => {
    const result = createLinkFormSchema.safeParse({
      title: "Campaign",
      originalUrl: "https://example.com",
      customAlias: "",
      expiresAt: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid URL", () => {
    const result = createLinkFormSchema.safeParse({
      title: "Campaign",
      originalUrl: "not-a-url",
      customAlias: "",
      expiresAt: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an alias that is too short", () => {
    const result = createLinkFormSchema.safeParse({
      title: "Campaign",
      originalUrl: "https://example.com",
      customAlias: "ab",
      expiresAt: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginFormSchema", () => {
  it("requires a valid email and a 6+ char password", () => {
    expect(loginFormSchema.safeParse({ email: "bad", password: "123" }).success).toBe(false);
    expect(
      loginFormSchema.safeParse({ email: "a@b.com", password: "123456" }).success
    ).toBe(true);
  });
});
